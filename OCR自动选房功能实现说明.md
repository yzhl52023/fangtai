# OCR 自动选房功能实现说明

## 功能概述

当用户在 `ocr-preview.vue` 中完成 OCR 识别并选择了匹配的客房类型后，系统会自动查找该房型下的可用房间，并将房间 ID 传递给 `new-order.vue`，实现自动选房功能。

## 实现流程

```
用户在 ocr-preview.vue 中：
1. 上传 OTA 截图
2. OCR 识别客房信息
3. 选择匹配的客房类型（spec_id）
4. 点击"确认并创建订单"
   ↓
5. 调用云函数 findAvailableRoomBySpec
   - 输入：spec_id, check_in_date, check_out_date, hotel_id
   - 查询该房型下的所有房间
   - 逐个检查房间是否有日期冲突
   - 返回第一个可用房间的 room_id
   ↓
6. 如果找到可用房间：
   - 将 room_id 添加到 orderData 中
   - 传递给 new-order.vue
   ↓
7. new-order.vue 接收数据：
   - handleOcrSuccess 方法处理 OCR 数据
   - 根据 room_id 自动选择房间
   - 填充房间信息（房间号、价格等）
   - 初始化每日价格
   ↓
8. 用户核对信息并提交订单
```

## 修改的文件

### 1. `uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js`

**新增 action：`findAvailableRoomBySpec`**

**功能：**

- 根据房型 ID（spec_id）查找可用房间
- 检查日期范围内是否有冲突
- 返回第一个可用房间的 room_id

**输入参数：**

```javascript
{
  action: 'findAvailableRoomBySpec',
  spec_id: 'xxx',           // 客房类型ID
  check_in_date: '2024-06-01',  // 入住日期（yyyy-MM-dd）
  check_out_date: '2024-06-03', // 离店日期（yyyy-MM-dd）
  hotel_id: 'xxx'           // 酒店ID
}
```

**返回数据：**

```javascript
// 成功找到可用房间
{
  code: 0,
  message: '找到可用房间',
  data: {
    room_id: 'xxx'
  }
}

// 该房型已订满
{
  code: 1,
  message: '该房型已订满，暂无可用房间，请选择其他房型'
}

// 错误
{
  code: -1 或 -2,
  message: '错误信息'
}
```

**日期冲突判断规则：**

- 与 `checkRoomTimeConflict` 相同
- 只比较日期，不比较时间
- 退房当天不算占用
- 重叠条件：订单 1 入住日 < 订单 2 退房日 AND 订单 1 退房日 > 订单 2 入住日
- 只检查 `is_assigned=true` 且状态不是"已取消"或"已退房"的订单

**查询逻辑：**

1. 根据 `spec_id` 查询 `hotel_room` 表，获取该房型的所有房间
   - 条件：`hotel_room.hotel_room_spec_id = spec_id`
2. 获取系统设置的入住/退房时间（默认 14:00/12:00）
3. 将日期字符串转换为完整的时间戳
4. 逐个检查每个房间：
   - 查询 `fangtai_ord_room` 表，获取该房间的所有订单
   - 关联 `fangtai_ord` 表，过滤掉已取消和已退房的订单
   - 检查是否有日期冲突
5. 返回第一个没有冲突的房间

### 2. `pages/fangtai/ocr-preview.vue`

**修改方法：`confirmResult()`**

**新增功能：**

- 在提交订单数据前，调用云函数查找可用房间
- 显示加载提示："正在查找可用房间..."
- 如果找到可用房间，将 `room_id` 添加到 `orderData.rooms[0]` 中
- 如果该房型已订满，弹窗提示用户选择其他房型
- 如果查找失败，显示错误提示

**关键代码：**

```javascript
// 自动查找可用房间（如果选择了房型）
let selectedRoomId = ''
if (
  this.formData.spec_id &&
  this.formData.check_in_date &&
  this.formData.check_out_date
) {
  const { result } = await uniCloud.callFunction({
    name: 'fangtai-manage',
    data: {
      action: 'findAvailableRoomBySpec',
      spec_id: this.formData.spec_id,
      check_in_date: this.formData.check_in_date,
      check_out_date: this.formData.check_out_date,
      hotel_id: this.hotelInfo.hotel_id,
    },
  })

  if (result.code === 0 && result.data && result.data.room_id) {
    selectedRoomId = result.data.room_id
  } else if (result.code === 1) {
    // 该房型已订满，提示用户
    uni.showModal({
      title: '提示',
      content: result.message,
      showCancel: false,
    })
    return
  }
}

// 将 room_id 添加到订单数据中
const orderData = {
  rooms: [
    {
      room_id: selectedRoomId || '',
      // ... 其他字段
    },
  ],
}
```

### 3. `pages/fangtai/new-order.vue`

**修改方法：`handleOcrSuccess(ocrData)`**

**新增功能：**

- 接收 OCR 数据中的 `room_id`
- 如果有 `room_id`，从 `availableRooms` 中查找对应的房间信息
- 自动填充房间号（`room_number`）和价格（`room_night_price`）
- 调用 `initDailyPrices()` 初始化每日价格

**关键代码：**

```javascript
// 如果有 room_id，从 availableRooms 中查找对应的房间信息
let roomNumber = room.room_number || ''
let roomNightPrice = room.room_night_price || 0

if (room.room_id && this.availableRooms && this.availableRooms.length > 0) {
  const foundRoom = this.availableRooms.find((r) => r.room_id === room.room_id)
  if (foundRoom) {
    roomNumber = foundRoom.room_number
    roomNightPrice = foundRoom.price || 0
    console.log(
      '✅ [OCR] 自动选择房间:',
      foundRoom.room_number,
      '价格:',
      roomNightPrice
    )
  }
}

return {
  room_id: room.room_id || '',
  room_number: roomNumber,
  check_in_time: checkInTime.getTime(),
  check_out_time: checkOutTime.getTime(),
  room_night_price: roomNightPrice,
  daily_prices: room.daily_prices || {},
  estimated_dates: room.estimated_dates || [],
}
```

## 用户体验流程

1. **用户上传 OTA 截图**

   - 在 `ocr-preview.vue` 中上传携程等 OTA 平台的订单截图

2. **OCR 识别**

   - 系统自动识别客人姓名、联系方式、房型名称、入住/离店日期、价格等信息

3. **选择匹配的客房类型**

   - 用户在"匹配客房类型"下拉框中选择对应的房型
   - 系统会根据房型名称自动匹配（如果之前保存过偏好）

4. **点击"确认并创建订单"**

   - 系统显示"正在查找可用房间..."
   - 云函数自动查找该房型下的可用房间

5. **两种结果：**

   **情况 A：找到可用房间**

   - 系统自动选择该房间
   - 跳转到 `new-order.vue`
   - 房间下拉框已自动选中
   - 房间价格已自动填充
   - 用户只需核对信息并提交

   **情况 B：该房型已订满**

   - 弹窗提示："该房型已订满，暂无可用房间，请选择其他房型"
   - 用户返回重新选择其他房型
   - 或者手动跳转到 `new-order.vue` 手动选择房间

## 数据库关系

```
hotel_room_spec (房间规格表)
  ├─ hotel_spec_id (主键)
  └─ hotel_spec_name (房型名称)

hotel_room (房间表)
  ├─ room_id (主键)
  ├─ hotel_room_spec_id (外键 → hotel_room_spec.hotel_spec_id)
  ├─ room_number (房间号)
  └─ price (价格)

fangtai_ord_room (订单房间表)
  ├─ ord_room_id (主键)
  ├─ ord_id (外键 → fangtai_ord.ord_id)
  ├─ room_id (外键 → hotel_room.room_id)
  ├─ is_assigned (是否已分配)
  ├─ check_in_time (入住时间)
  └─ check_out_time (离店时间)

fangtai_ord (订单表)
  ├─ ord_id (主键)
  └─ ord_status (订单状态)
```

## 错误处理

1. **缺少必要参数**

   - 返回 `code: -1`，提示缺少参数

2. **该房型没有配置房间**

   - 返回 `code: 1`，提示"该房型暂无配置房间，请联系管理员"

3. **该房型所有房间都已订满**

   - 返回 `code: 1`，提示"该房型已订满，暂无可用房间，请选择其他房型"

4. **云函数执行失败**

   - 返回 `code: -2`，提示具体错误信息

5. **前端调用失败**
   - 显示 Toast 提示："查找房间失败"
   - 用户可以返回重试或手动选择房间

## 测试建议

### 测试场景 1：正常流程

1. 上传 OTA 截图
2. 选择一个有空房的房型
3. 确认订单
4. 验证：房间已自动选中，信息正确

### 测试场景 2：房型已订满

1. 上传 OTA 截图
2. 选择一个所有房间都已预订的房型
3. 确认订单
4. 验证：弹窗提示"该房型已订满"

### 测试场景 3：日期冲突边界

1. 测试退房当天入住（不应冲突）
2. 测试部分日期重叠（应冲突）
3. 测试完全包含（应冲突）

### 测试场景 4：未选择房型

1. 上传 OTA 截图
2. 不选择房型
3. 确认订单
4. 验证：跳过自动选房，正常跳转到 new-order.vue

## 日志输出

云函数日志：

```
[findAvailableRoomBySpec] 查找可用房间: { spec_id, check_in_date, check_out_date, hotel_id }
[findAvailableRoomBySpec] 找到房间数量: X
[findAvailableRoomBySpec] 时间范围: { checkInDateTimeStr, checkOutDateTimeStr, ... }
[findAvailableRoomBySpec] 检查房间: room_id, room_number
[findAvailableRoomBySpec] 房间 XXX 的订单数量: X
[findAvailableRoomBySpec] 房间 XXX 有冲突，订单: ord_id
[findAvailableRoomBySpec] 找到可用房间: room_number
[findAvailableRoomBySpec] 该房型所有房间都已订满
```

前端日志：

```
📋 [OCR] 开始查找可用房间...
📋 [OCR] 查找房间结果: { code, message, data }
✅ [OCR] 找到可用房间: room_id
⚠️ [OCR] 查找房间失败: message
❌ [OCR] 查找房间异常: error
✅ [OCR] 自动选择房间: room_number, 价格: price
```

## 注意事项

1. **房间选择优先级**：同一房型的房间没有优先级，选择第一个可用的

2. **日期格式**：

   - 输入：`yyyy-MM-dd`（如 `2024-06-01`）
   - 内部转换为完整时间戳（加上系统设置的入住/退房时间）

3. **时间冲突规则**：

   - 与现有的 `checkRoomTimeConflict` 完全一致
   - 退房当天不算占用

4. **性能考虑**：

   - 逐个检查房间，找到第一个可用的就返回
   - 不会检查所有房间

5. **兼容性**：
   - 如果未选择房型，跳过自动选房
   - 如果查找失败，用户可以手动选择房间
   - 不影响现有的手动选房流程

## 实现日期

2024 年 12 月 18 日
