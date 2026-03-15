# SQL 过滤条件对比分析

## 问题：左侧统计和右侧列表数量不一致

根据截图，你点击了"今日已入住"，左侧显示(1)，但右侧列表显示了 6 条数据。

---

## 左侧统计（getOrderStatistics）

### 今日未入住

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND check_in_time_str LIKE '2025-12-18%'  // 正则匹配：^2025-12-18
  AND room_status = '已预订'
```

### 今日已入住

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND check_in_time_str LIKE '2025-12-18%'  // 正则匹配：^2025-12-18
  AND room_status IN ('已入住', '已退房')
```

### 今日未离店

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND check_out_time_str LIKE '2025-12-18%'  // 正则匹配：^2025-12-18
  AND room_status != '已退房'
```

### 今日已离店

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND check_out_time_str LIKE '2025-12-18%'  // 正则匹配：^2025-12-18
  AND room_status = '已退房'
```

### 当前在店

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND room_status = '已入住'
```

### 当前欠款

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND order.arrears_amount > 0
```

### 所有取消

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND (room_status = '已取消' OR order.ord_status = '已取消')
```

---

## 右侧查询（queryOrders - 快捷筛选模式）

### 前端发送的参数（点击"今日已入住"时）

```javascript
{
  action: 'queryOrders',
  hotel_id: 'xxx',
  timeType: 'planned',           // ← 前端设置了这个
  dateA: '2025-12-18',           // ← 前端设置了这个
  dateB: '2025-12-18',           // ← 前端设置了这个
  room_statuses: ['已入住', '已退房'],
  quick: 'today_checked_in',
  page: 1,
  pageSize: 20
}
```

### 后端实际执行的查询

**第一步：快捷筛选**

```javascript
if (quick === 'today_checked_in') {
  // 今日已入住：check_in_time_str = 当日，且 room_status IN ("已入住", "已退房")
  a = a.match({
    check_in_time_str: new RegExp('^2025-12-18'),
    room_status: dbCmd.in(['已入住', '已退房']),
  })
}
```

**第二步：时间范围筛选（❌ 这里是问题！）**

```javascript
// 时间范围筛选（仅在非快捷筛选模式下生效）
if (timeType && !hasQuickFilter) {
  // ← hasQuickFilter = true，所以这段不执行
  // ...
}
```

**第三步：房间状态筛选（❌ 这里又是问题！）**

```javascript
// 房间状态筛选
if (roomStatuses.length > 0) {
  a = a.match({ room_status: dbCmd.in(roomStatuses) }) // ← 这里又加了一次房间状态筛选！
}
```

### 实际执行的 SQL（合并后）

```javascript
WHERE order.hotel_id = hotelId
  AND order.tenant_name != '维修房'
  AND check_in_time_str LIKE '2025-12-18%'     // 来自快捷筛选
  AND room_status IN ('已入住', '已退房')      // 来自快捷筛选
  AND room_status IN ('已入住', '已退房')      // ❌ 来自房间状态筛选（重复了！）
```

---

## 问题根源

### 问题 1：重复的房间状态筛选

后端在 `applyMatches` 函数中：

1. 先应用快捷筛选（已经包含了 `room_status` 条件）
2. 然后又应用了 `roomStatuses` 参数的筛选（再次添加 `room_status` 条件）

虽然两次条件相同，但这是不必要的重复。

### 问题 2：前端不应该设置 roomStatuses

当使用快捷筛选时，前端不应该再设置 `roomStatuses`、`dateA`、`dateB`、`timeType` 这些参数，因为：

- 后端的快捷筛选已经包含了所有必要的条件
- 前端设置这些参数会导致重复筛选

### 问题 3：后端逻辑混乱

后端在快捷筛选模式下，应该：

- **只使用快捷筛选的条件**
- **忽略 roomStatuses、dateA、dateB、timeType 等参数**

但目前的代码是：

- 先应用快捷筛选
- 然后还会应用 roomStatuses（如果有的话）
- 时间范围筛选虽然被 `!hasQuickFilter` 阻止了，但 roomStatuses 没有被阻止

---

## 解决方案

### 方案 1：前端不设置额外参数（推荐）

修改前端 `handleQuick` 方法，在快捷筛选模式下**不设置** `roomStatuses`、`dateA`、`dateB`、`timeType`：

```javascript
handleQuick(code) {
  this.quick = code
  this.page = 1

  // 清空所有筛选条件
  this.timeTypeIndex = 0
  this.dateA = ''
  this.dateB = ''
  this.roomStatuses = []
  this.tempRoomStatuses = []
  this.channels = []
  this.tempChannels = []
  this.specIds = []
  this.tempSpecIds = []
  this.payTypes = []
  this.tempPayTypes = []
  this.showArrear = false
  this.keyword = ''

  // 快捷筛选模式下，不需要设置任何额外参数
  // 后端会根据 quick 参数自动应用正确的筛选条件

  // 自动触发查询
  this.fetch()
}
```

### 方案 2：后端忽略额外参数

修改后端 `applyMatches` 函数，在快捷筛选模式下忽略 `roomStatuses` 等参数：

```javascript
const applyMatches = (aggInst) => {
  let a = aggInst

  // 快捷筛选优先
  const hasQuickFilter = [
    'today_not_checkin',
    'today_checked_in',
    'today_not_checkout',
    'today_checked_out',
    'current_inhouse',
    'all_cancelled',
    'current_arrears',
  ].includes(quick)

  if (hasQuickFilter) {
    // 快捷筛选模式：只应用快捷筛选条件，忽略其他参数
    // ... 快捷筛选逻辑 ...

    // ❌ 不要再应用 roomStatuses、dateA、dateB 等参数
    return a
  }

  // 非快捷筛选模式：应用所有参数
  if (roomStatuses.length > 0)
    a = a.match({ room_status: dbCmd.in(roomStatuses) })
  // ... 其他筛选条件 ...

  return a
}
```

---

## 推荐方案：方案 1（前端修改）

因为：

1. 前端修改更简单，只需要清空参数即可
2. 后端的快捷筛选逻辑已经完整，不需要额外参数
3. 避免了前后端逻辑的混乱

---

## 验证方法

修改后，检查以下场景：

1. **点击"今日未入住"**

   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：预计今天入住 + 已预订状态

2. **点击"今日已入住"**

   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：预计今天入住 + (已入住或已退房)状态

3. **点击"今日未离店"**

   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：预计今天离店 + 非已退房状态

4. **点击"今日已离店"**

   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：预计今天离店 + 已退房状态

5. **点击"当前在店"**

   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：已入住状态（不限日期）

6. **点击"当前欠款"**

   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：欠款金额 > 0（不限日期）

7. **点击"所有取消"**
   - 左侧数字 = 右侧列表数量
   - 右侧列表只显示：已取消状态（不限日期）
