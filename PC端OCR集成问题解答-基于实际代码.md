# PC 端 OCR 集成问题解答（基于实际代码）

> 本文档基于移动端实际代码分析，回答 PC 端 AI 关于 OCR 集成的 5 个核心问题

## 问题 1：房型匹配偏好存储

### 实际情况

根据代码分析，移动端已经实现了房型匹配偏好功能：

**数据库表：** `hotel_room_spec`（已存在的表）

**新增字段：** `pianhao_str`（偏好字符串）

```json
{
  "pianhao_str": {
    "bsonType": "string",
    "description": "用户偏好的客房名称列表，逗号分隔，最新的在前",
    "title": "偏好字符串",
    "default": ""
  }
}
```

### 工作原理

1. **存储格式**：逗号分隔的字符串，最新选择的房型名称在最前面

   ```
   示例："豪华大床房,标准大床房,经济大床房"
   ```

2. **更新逻辑**（来自 `ocr-preview.uvue`）：

   ```javascript
   updatePreferenceString(currentStr, newRoomName) {
     // 解析现有字符串为数组
     let preferences = currentStr ? currentStr.split(',').map(s => s.trim()).filter(s => s) : []

     // 移除已存在的相同客房名称（去重）
     preferences = preferences.filter(name => name !== newRoomName)

     // 将新选择添加到最前面
     preferences.unshift(newRoomName)

     // 重新组合为字符串
     return preferences.join(',')
   }
   ```

3. **自动匹配逻辑**（来自 `ocr-preview.uvue`）：

   ```javascript
   getPreferredSpecId(roomName) {
     let bestSpec = null
     let bestPosition = -1

     // 遍历所有规格，找到包含该客房名称且位置最靠前的
     this.hotelRoomSpecs.forEach((spec) => {
       const pianhaoStr = spec.pianhao_str || ''
       if (!pianhaoStr) return

       const preferences = pianhaoStr.split(',').map(s => s.trim())
       const position = preferences.indexOf(roomName)

       if (position !== -1 && (bestPosition === -1 || position < bestPosition)) {
         bestPosition = position
         bestSpec = spec
       }
     })

     return bestSpec ? bestSpec.hotel_spec_id : ''
   }
   ```

### PC 端建议

**不需要创建新表**，直接使用现有的 `hotel_room_spec` 表和 `pianhao_str` 字段即可。

**实现步骤**：

1. 用户选择房型规格后，调用数据库更新 `pianhao_str` 字段
2. 下次识别相同房型名称时，查询 `pianhao_str` 字段自动匹配
3. 按位置优先级推荐（越靠前优先级越高）

---

## 问题 2：OCR 识别必填字段确认

### 实际情况

根据 `ocr-preview.uvue` 的验证逻辑，实际的必填字段如下：

### P0 核心必填（必须验证）

| 字段             | 说明     | 验证逻辑                                     |
| ---------------- | -------- | -------------------------------------------- |
| `tenant_name`    | 客人姓名 | 不能为空，不能是无效值（如"联系"、"更多"等） |
| `room_name`      | 客房名称 | 每个房间必须有                               |
| `check_in_date`  | 入住日期 | 每个房间必须有                               |
| `check_out_date` | 离店日期 | 每个房间必须有                               |

### P1 重要可选（建议显示）

| 字段           | 说明     | 默认行为                   |
| -------------- | -------- | -------------------------- |
| `phone_no`     | 联系号码 | 可以为空（已移除格式验证） |
| `ord_from`     | 订单来源 | 自动识别，用于模板匹配     |
| `ord_pay_type` | 付款方式 | OTA 订单自动设为"全额预付" |
| `daily_prices` | 每日价格 | 自动分配，可手动调整       |

### P2 辅助字段（可折叠显示）

| 字段               | 说明       | 用途                       |
| ------------------ | ---------- | -------------------------- |
| `price_candidates` | 价格候选项 | 供用户切换价格             |
| `room_count`       | 房间数量   | 自动识别，决定创建几个房间 |
| `total_price`      | 总价       | 用于验证每日价格总和       |

### 验证代码（来自 `ocr-preview.uvue`）

```javascript
async onConfirm() {
  // 验证客人姓名
  if (!this.orderFields.tenant_name) {
    uni.showToast({ title: '请选择客人姓名', icon: 'none' })
    return
  }

  // 检查客人姓名是否是无效值
  const invalidNames = ['联系', '更多', '查看', '详情', '编辑', ...]
  if (invalidNames.includes(this.orderFields.tenant_name)) {
    uni.showToast({ title: '请重新选择客人姓名', icon: 'none' })
    return
  }

  // 验证房间列表
  if (this.rooms.length === 0) {
    uni.showToast({ title: '请至少添加一个房间', icon: 'none' })
    return
  }

  // 验证每个房间
  for (let i = 0; i < this.rooms.length; i++) {
    const room = this.rooms[i]
    if (!room.room_name) {
      uni.showToast({ title: `房间${i+1}：请选择客房名称`, icon: 'none' })
      return
    }
    if (!room.check_in_date || !room.check_out_date) {
      uni.showToast({ title: `房间${i+1}：请选择入住和离店日期`, icon: 'none' })
      return
    }
  }
}
```

### PC 端建议

**预览页面布局**：

```
┌─────────────────────────────────┐
│ 📋 订单信息（必填）              │
│  ✓ 客人姓名: 张三                │
│  ○ 联系号码: 13812345678         │
│  ✓ 订单来源: 携程                │
│  ✓ 付款方式: 全额预付            │
└─────────────────────────────────┘
┌─────────────────────────────────┐
│ 🏠 房间列表（必填）              │
│  房间1:                          │
│   ✓ 客房名称: 豪华大床房         │
│   ✓ 入住日期: 2024-12-15         │
│   ✓ 离店日期: 2024-12-17         │
│   ✓ 每日价格: 2天 ¥598          │
│      [展开价格明细 ▼]            │
└─────────────────────────────────┘
```

---

## 问题 3：OCR 账号配置状态

### 实际情况

根据 `ocr-manage/index.js` 的账号管理逻辑：

### 账号存储

**数据库表：** `ocr_accounts`

**字段结构**：

```javascript
{
  provider: 'baidu' | 'aliyun',  // OCR服务商
  account_name: '账号名称',
  api_key: 'API密钥',
  secret_key: '密钥',
  region: 'cn-hangzhou',  // 阿里云区域
  daily_limit: 500,  // 每日限额
  monthly_limit: 0,  // 每月限额（阿里云）
  status: 'active',  // 状态
  priority: 10,  // 优先级（数字越小优先级越高）
  hotel_id: '',  // 酒店ID（当前为空，所有酒店共享）
  notes: '备注'
}
```

### 账号选择逻辑（来自 `ocr-manage/index.js`）

```javascript
async function selectBestAccount(hotel_id) {
  // 1. 查询所有active状态的账号
  const accountsRes = await db
    .collection('ocr_accounts')
    .where({ status: 'active' })
    .orderBy('priority', 'asc') // 按优先级排序
    .get()

  // 2. 查询今日使用统计
  const statsRes = await db
    .collection('ocr_usage_stats')
    .where({ date: today })
    .get()

  // 3. 选择第一个未超限的账号
  for (const account of accountsRes.data) {
    const stat = statsMap[account._id]
    const dailyUsed = stat ? stat.daily_count : 0

    // 检查每日限额
    if (account.daily_limit > 0 && dailyUsed >= account.daily_limit) {
      continue // 跳过已超限的账号
    }

    return account // 返回第一个可用账号
  }

  return null // 没有可用账号
}
```

### PC 端调用方式

**调用云函数**：

```javascript
const res = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'recognize',
    data: {
      images: [base64Image1, base64Image2], // 图片数组
      hotel_id: 'hotel_123', // 可选，当前不影响账号选择
    },
  },
})
```

**返回结果**：

```javascript
{
  code: 0,
  message: '识别成功',
  data: {
    extractedFields: { ... },  // 提取的字段
    usedAccount: {
      provider: 'baidu',
      name: '百度OCR账号1'
    },
    stats: {
      total: 2,
      success: 2,
      fail: 0
    }
  }
}
```

### 错误处理

**没有可用账号**：

```javascript
{
  code: -1,
  message: '暂无可用的OCR账号，请先添加账号'
}
```

### PC 端建议

1. **不需要传递 hotel_id**（当前所有酒店共享账号池）
2. **云函数自动选择账号**（按优先级和限额）
3. **错误提示**：

   - 如果返回 `code: -1` 且 message 包含"暂无可用"，提示管理员配置账号
   - 普通用户看到友好提示："OCR 服务暂时不可用，请联系管理员"

4. **管理员配置入口**（可选）：

   ```javascript
   // 查询账号列表
   const res = await uniCloud.callFunction({
     name: 'ocr-manage',
     data: {
       action: 'account',
       method: 'list',
       data: {},
     },
   })

   // 添加账号
   const res = await uniCloud.callFunction({
     name: 'ocr-manage',
     data: {
       action: 'account',
       method: 'add',
       data: {
         provider: 'baidu',
         account_name: '百度OCR账号1',
         api_key: 'xxx',
         secret_key: 'xxx',
         daily_limit: 500,
       },
     },
   })
   ```

---

## 问题 4：房型匹配的交互流程

### 实际流程（来自 `ocr-preview.uvue`）

```
用户上传图片
    ↓
OCR识别（云函数自动处理）
    ↓
识别出房型名称（如"豪华大床房"）
    ↓
加载酒店房间规格列表（hotel_room_spec）
    ↓
查询历史偏好（pianhao_str字段）
    ↓
┌─────────────────────────────────┐
│ 有历史偏好？                     │
├─────────────────────────────────┤
│ YES → 自动选中偏好规格           │
│ NO  → 显示所有规格供用户选择     │
└─────────────────────────────────┘
    ↓
用户确认或修改选择
    ↓
保存偏好到数据库（异步，不阻塞）
    ↓
跳转到新订单页面
```

### 核心代码分析

#### 1. 自动匹配偏好规格

```javascript
// 来自 ocr-preview.uvue
autoSelectRoomSpec(roomIndex, roomName) {
  if (!roomName || this.hotelRoomSpecs.length === 0) {
    return
  }

  const preferredSpecId = this.getPreferredSpecId(roomName)

  if (preferredSpecId) {
    const index = this.hotelRoomSpecs.findIndex(s => s.hotel_spec_id === preferredSpecId)

    if (index !== -1 && roomIndex < this.rooms.length) {
      this.rooms[roomIndex].room_spec_id = preferredSpecId
      this.rooms[roomIndex].spec_index = index
    }
  }
}
```

#### 2. 用户选择规格后保存偏好

```javascript
// 来自 ocr-preview.uvue
async onRoomSpecChange(e, roomIndex) {
  const index = e.detail.value
  if (index >= 0 && index < this.hotelRoomSpecs.length) {
    const spec = this.hotelRoomSpecs[index]
    const room = this.rooms[roomIndex]

    // 更新房间的规格信息
    room.room_spec_id = spec.hotel_spec_id
    room.spec_index = index

    // 保存偏好到数据库（异步）
    if (room.room_name && spec.hotel_spec_id) {
      await this.saveRoomPreference(room.room_name, spec.hotel_spec_id)
    }
  }
}

async saveRoomPreference(roomName, specId) {
  try {
    const spec = this.hotelRoomSpecs.find(s => s.hotel_spec_id === specId)
    if (!spec) return

    // 更新偏好字符串
    const currentPianhaoStr = spec.pianhao_str || ''
    const newPianhaoStr = this.updatePreferenceString(currentPianhaoStr, roomName)

    // 更新数据库
    const db = uniCloud.database()
    await db.collection('hotel_room_spec')
      .where({ hotel_spec_id: specId })
      .update({ pianhao_str: newPianhaoStr })
  } catch (e) {
    console.error('保存偏好失败', e)
    // 静默失败，不影响用户流程
  }
}
```

### 匹配策略

#### 完全匹配

如果 OCR 识别的房型名称在 `pianhao_str` 中存在，直接匹配：

```javascript
// 示例
OCR识别: "豪华大床房"
pianhao_str: "豪华大床房,标准大床房"
结果: 自动选中该规格 ✅
```

#### 无匹配

如果没有历史偏好，显示所有规格供用户选择：

```javascript
// 示例
OCR识别: "行政套房"
pianhao_str: ""（或不包含"行政套房"）
结果: 显示所有规格，用户手动选择
```

#### 多次匹配处理

**重要**：系统不会覆盖历史记录，而是调整优先级：

```javascript
// 第1次选择
OCR识别: '豪华大床房'
用户选择: 规格A
pianhao_str: '豪华大床房'

// 第2次选择（相同房型名称，不同规格）
OCR识别: '豪华大床房'
用户选择: 规格B
pianhao_str: '豪华大床房' // 规格B的pianhao_str

// 结果：规格A和规格B都保留了"豪华大床房"的偏好
// 下次识别时，按最近使用时间或使用频率推荐
```

### 友好提示

移动端在用户未选择规格时会友好提示：

```javascript
// 来自 ocr-preview.uvue
if (hasUnmatchedRoom) {
  uni.showModal({
    title: '提示',
    content:
      '检测到有房间未选择房间规格，选择规格可以为下次识别提供便利，并自动分配可用房间。是否返回选择？',
    confirmText: '返回选择',
    cancelText: '继续提交',
    success: (res) => {
      if (res.confirm) {
        return // 用户选择返回
      } else {
        this.proceedWithConfirm() // 用户选择继续
      }
    },
  })
}
```

### PC 端建议

**UI 设计**：

```
┌─────────────────────────────────────────┐
│ 房间1                                    │
├─────────────────────────────────────────┤
│ 客房名称: 豪华大床房                     │
│                                          │
│ 匹配规格: [下拉选择]                     │
│  ✓ 豪华房 | 1张床 | 35㎡  ← 推荐         │
│    标准房 | 1张床 | 28㎡                 │
│    经济房 | 1张床 | 20㎡                 │
│                                          │
│ 💡 提示：选择规格后，下次识别会自动匹配  │
└─────────────────────────────────────────┘
```

**实现要点**：

1. 有偏好时，自动选中并标记"推荐"
2. 用户可以随时修改选择
3. 保存偏好是异步的，不阻塞用户操作
4. 允许用户不选择规格，直接提交（但给出友好提示）

---

## 问题 5：价格候选项的处理

### 实际情况（来自 `ocr-manage/index.js` 和 `ocr-preview.uvue`）

### 三个价格字段的区别

| 字段               | 说明               | 来源               | 优先级      |
| ------------------ | ------------------ | ------------------ | ----------- |
| `dailyPricesAuto`  | 模板自动选择的价格 | 模板价格偏好规则   | 最高 ⭐⭐⭐ |
| `daily_prices`     | 系统自动分配的价格 | 基于置信度排序     | 中等 ⭐⭐   |
| `price_candidates` | 所有价格候选项     | OCR 识别的所有价格 | 供切换 ⭐   |

### 价格提取逻辑（来自 `ocr-manage/index.js`）

#### 1. 提取价格候选项

```javascript
// 识别价格时，根据上下文判断价格类型
let priceContext = ''
if (index > 0) {
  priceContext = mergedWords[index - 1].text
}

if (priceContext.includes('折后底价')) {
  confidence = 0.95 // 折后底价，最高置信度
  priceType = '折后底价'
} else if (priceContext.includes('折前底价')) {
  confidence = 0.3 // 折前底价，低置信度
  priceType = '折前底价'
}

fields.daily_prices.push({
  price: price,
  confidence: confidence,
  imageId: word.imageId,
  imageIndex: word.imageIndex,
  sourceText: text, // 原始文本，如"折后底价 299"
  priceType: priceType,
})
```

#### 2. 自动分配每日价格

```javascript
// 按置信度排序价格候选
const sortedPrices = fields.daily_prices
  .sort((a, b) => b.confidence - a.confidence)
  .map((item) => item.price)

// 生成每一天的日期，并分配价格
for (let i = 0; i < daysDiff; i++) {
  const currentDate = new Date(checkIn)
  currentDate.setDate(currentDate.getDate() + i)
  const dateKey = currentDate.toISOString().split('T')[0]
  dailyPricesObj[dateKey] = sortedPrices[i] // 第1天用第1个价格，第2天用第2个价格
}
```

#### 3. 模板价格偏好（日期锚定）

如果使用了模板，且模板有价格偏好规则：

```javascript
// 来自 ocr-manage/index.js
if (
  template.template_rules.daily_prices &&
  template.template_rules.daily_prices.price_preference
) {
  dailyPricesAuto = applyPricePreference(
    dates, // 日期列表
    extractedFields.price_candidates, // 价格候选项
    ocrWords, // OCR文字块
    template.template_rules.daily_prices.price_preference // 价格偏好规则
  )
}
```

**价格偏好规则示例**：

```javascript
{
  text_pattern: "折后底价 XXX",  // 文本模式
  price_type: "折后底价",  // 价格类型
  selection_rule: "first_after_date",  // 选择规则：日期后第一个匹配
  max_distance: 10,  // 最大查找距离
  confidence_weight: 0.9  // 置信度权重
}
```

### 前端展示逻辑（来自 `ocr-preview.uvue`）

#### 1. 合并价格

```javascript
// 初始化房间时，合并OCR识别的价格和模板自动选择的价格
let dailyPrices = {}

// 先使用OCR识别的价格作为基础
if (dailyPricesList.length > 0) {
  dailyPrices = JSON.parse(JSON.stringify(dailyPricesList[0].value))
}

// 如果有模板自动选择的价格，用它覆盖
if (this.dailyPricesAuto && Object.keys(this.dailyPricesAuto).length > 0) {
  dailyPrices = { ...dailyPrices, ...this.dailyPricesAuto }
}
```

#### 2. 显示价格候选项

```vue
<!-- 来自 ocr-preview.uvue -->
<view class="daily-price-item-with-candidates">
  <!-- 当前价格 -->
  <view class="daily-price-row">
    <text class="price-date">2024-12-15</text>
    <text class="price-value">¥299</text>
  </view>

  <!-- 价格候选项 -->
  <view class="price-candidates">
    <text class="candidates-label">其他候选：</text>
    <view class="candidates-chips">
      <view
        v-for="candidate in priceCandidates"
        class="price-candidate-chip"
        @tap="selectDailyPrice(roomIndex, date, candidate.price)"
      >
        <text class="candidate-price">¥{{ candidate.price }}</text>
        <text class="candidate-source">图{{ candidate.imageIndex + 1 }}</text>
      </view>
    </view>
  </view>
</view>
```

#### 3. 切换价格

```javascript
// 用户点击候选项时，更新该日期的价格
selectDailyPrice(roomIndex, date, price) {
  if (roomIndex >= 0 && roomIndex < this.rooms.length) {
    const room = this.rooms[roomIndex]
    if (room.daily_prices && room.daily_prices[date] !== undefined) {
      room.daily_prices[date] = price  // 更新该日期的价格
    }
  }
}
```

### 价格验证

系统会验证每日价格总和是否与总价匹配：

```javascript
const dailySum = Object.values(dailyPricesObj).reduce(
  (sum, price) => sum + price,
  0
)
const expectedTotal =
  fields.total_price.length > 0 ? fields.total_price[0].value : 0

let priceConfidence = 0.7
if (dailySum > 0 && expectedTotal > 0) {
  const diff = Math.abs(dailySum - expectedTotal)
  if (diff < 1) {
    priceConfidence = 0.95 // 完全匹配
  } else if (diff < expectedTotal * 0.05) {
    priceConfidence = 0.85 // 误差小于5%
  }
}
```

### 用户修改价格后的处理

移动端会自动更新模板规则：

```javascript
// 来自 ocr-preview.uvue
async proceedWithConfirm() {
  // 如果使用了模板，检查是否有修改
  if (this.usedTemplateId && this.autoTemplateSource) {
    const hasModifications =
      JSON.stringify(this.originalOrderFields) !== JSON.stringify(this.orderFields) ||
      JSON.stringify(this.originalRooms) !== JSON.stringify(this.rooms)

    if (hasModifications) {
      console.log('检测到修改，自动更新模板')
      await this.updateTemplateRules()  // 静默更新模板
    }
  }
}
```

### PC 端建议

**价格展示方案**：

```
┌─────────────────────────────────────────┐
│ 每日价格                                 │
├─────────────────────────────────────────┤
│ 2024-12-15  ¥299  ← 模板推荐            │
│   其他候选: [¥350] [¥280] [¥299]        │
│                                          │
│ 2024-12-16  ¥299                        │
│   其他候选: [¥350] [¥280]               │
│                                          │
│ 总计: ¥598 (共2天)                      │
└─────────────────────────────────────────┘
```

**最佳实践**：

1. **优先使用 `dailyPricesAuto`**（如果有）

   - 这是模板学习后的智能推荐
   - 准确率最高

2. **显示候选项供切换**

   - 从 `price_candidates` 获取所有候选
   - 过滤掉当前已选择的价格
   - 按置信度或图片顺序排序

3. **允许手动输入**

   - 如果所有候选都不对，允许用户手动输入
   - 输入后验证价格合理性（50-5000 元）

4. **验证价格合理性**

   ```javascript
   // 验证每日价格总和
   const dailySum = Object.values(dailyPrices).reduce((sum, p) => sum + p, 0)
   const expectedTotal = extractedFields.total_price[0]?.value || 0

   if (Math.abs(dailySum - expectedTotal) > expectedTotal * 0.1) {
     // 警告：价格总和与总价差异超过10%
     showWarning('价格总和与总价不符，请检查')
   }
   ```

5. **保存用户偏好**
   - 用户修改价格后，系统会自动更新模板
   - 下次识别相同订单来源时，会应用新的价格偏好
   - 这是一个渐进式学习的过程

---

## 总结

### 关键要点

1. **房型匹配**：使用现有的 `hotel_room_spec.pianhao_str` 字段，不需要新建表
2. **必填字段**：只有 4 个核心必填（姓名、房型、入住日期、离店日期）
3. **OCR 账号**：云函数自动选择，PC 端不需要关心账号管理
4. **房型匹配流程**：自动匹配 → 用户确认 → 异步保存偏好
5. **价格处理**：优先使用模板推荐，显示候选项供切换，允许手动输入

### 与移动端的一致性

PC 端应该遵循移动端的设计思路：

- 使用相同的数据库表和字段
- 调用相同的云函数接口
- 实现相同的验证逻辑
- 保持相同的用户体验

### 实施建议

1. **第一阶段**：实现基本的 OCR 识别和字段展示
2. **第二阶段**：实现房型匹配偏好功能
3. **第三阶段**：实现价格候选项切换和模板学习

这样可以逐步完善功能，同时保持与移动端的一致性。
