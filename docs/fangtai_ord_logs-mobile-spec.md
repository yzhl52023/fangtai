# fangtai_ord_logs 表在订单详情页的业务逻辑需求文档（移动端）

## 1. 概述

本文档描述 `fangtai_ord_logs` 表在订单详情页中的**数据展示和解析逻辑**，供移动端开发参考。

**重要说明**：
- 本文档**不涉及具体的前端页面文件和云函数实现**
- 专注于说明**如何展示日志数据**、**如何解析日志内容**、**如何生成用户可读的文案**
- 移动端可根据自己的技术栈（如 React Native、Flutter、uni-app 等）实现相同的展示逻辑

---

## 2. 数据表结构

### 2.1 fangtai_ord_logs 表关键字段

```javascript
{
  _id: String,                    // 日志唯一标识
  ord_id: String,                 // 订单ID（关联 fangtai_ord 表）
  action: String,                 // 操作类型
  action_time: Date,              // 操作时间（时间戳）
  action_time_str: String,        // 操作时间（字符串格式）
  operater_id: String,            // 操作员ID
  operater_name: String,          // 操作员姓名
  desc: String,                   // 操作描述（后端生成的默认描述）
  detail: Object,                 // 详细信息（JSON 对象，包含前后对比数据）
  hotel_id: String                // 酒店ID
}
```

### 2.2 detail 字段结构

`detail` 字段是一个 JSON 对象，包含操作的详细信息，主要用于前后对比：

```javascript
{
  before: {                       // 操作前的数据
    order_status: String,         // 订单状态（或 status/ord_status）
    rooms: Array,                 // 房间信息数组
    fangtai_ord: Object,          // 订单主表信息
    payments_removed: Array       // 移除的收款记录
  },
  after: {                        // 操作后的数据
    order_status: String,         // 订单状态（或 status/ord_status）
    rooms: Array,                 // 房间信息数组
    fangtai_ord: Object,          // 订单主表信息
    payments_added: Array         // 新增的收款记录
  },
  remark: String                  // 备注信息
}
```

---

## 3. 数据加载逻辑

### 3.1 数据获取

**调用云函数**：`fangtai-manage.getOrderDetail`

**请求参数**：
```javascript
{
  action: 'getOrderDetail',
  ord_id: '订单ID'
}
```

**返回数据**：
```javascript
{
  code: 0,
  data: {
    orderInfo: Object,      // 订单基本信息
    roomOrders: Array,      // 房间订单信息
    paymentOrders: Array,   // 收款记录
    orderLogs: Array        // 订单日志（fangtai_ord_logs 表数据）
  }
}
```

**前端赋值示例**：
```javascript
// 将云函数返回的日志数据赋值给本地变量
this.orderLogs = result.result.data.orderLogs || [];
```

---

## 4. 数据展示逻辑

### 4.1 UI 结构

**展示区域**：订单日志卡片

**UI 层级**：
```
订单日志卡片
├── 卡片头部
│   ├── 标题："订单日志"
│   └── 日志数量："共 X 条记录"
└── 卡片内容
    ├── 空状态："暂无操作日志"（当 orderLogs.length === 0）
    └── 日志列表（logs-list）
        └── 日志项（log-item）× N
            ├── 日志头部（log-header）
            │   ├── 操作类型（log-action）+ 样式类
            │   └── 操作时间（log-time）
            └── 日志内容（log-content）
                ├── 操作描述（log-desc）
                └── 操作人信息（log-meta）
```

### 4.2 日志排序

**排序规则**：按操作时间**倒序**（最新的在最上面）

**实现逻辑示例**：
```javascript
sortedOrderLogs() {
  try {
    const logs = Array.isArray(this.orderLogs) ? [...this.orderLogs] : []
    // 支持 action_time_str 或 action_time
    logs.sort((a, b) => {
      const ta = a && (a.action_time || a.action_time_str)
      const tb = b && (b.action_time || b.action_time_str)
      const pa = ta ? new Date(ta).getTime() : 0
      const pb = tb ? new Date(tb).getTime() : 0
      return pb - pa // 倒序
    })
    return logs
  } catch (e) { 
    return this.orderLogs || [] 
  }
}
```

---

## 5. 操作类型样式映射

### 5.1 操作类型（action）分类

| 操作类型 | CSS 类名 | 颜色/样式 |
|---------|---------|----------|
| 创建订单 | `action-create` | 绿色 |
| 修改订单 | `action-update` | 蓝色 |
| 取消订单 | `action-cancel` | 红色 |
| 办理入住 | `action-checkin` | 紫色 |
| 办理退房 | `action-checkout` | 橙色 |
| 取消入住 | `action-cancel-checkin` | 灰色 |
| 取消分房 | `action-cancel-room` | 黄色 |
| 开票 | `action-invoice` | 青色 |
| 添加收款/修改收款/删除收款 | `action-payment` | 粉色 |
| 其他 | `action-default` | 默认灰色 |

**样式绑定逻辑**：
```vue
<view class="log-action" :class="{
  'action-create': log.action === '创建订单',
  'action-update': log.action === '修改订单',
  'action-cancel': log.action === '取消订单',
  'action-checkin': log.action === '办理入住',
  'action-checkout': log.action === '办理退房',
  'action-cancel-checkin': log.action === '取消入住',
  'action-cancel-room': log.action === '取消分房',
  'action-invoice': log.action === '开票',
  'action-payment': ['添加收款', '修改收款', '删除收款'].includes(log.action),
  'action-default': !['创建订单', '修改订单', '取消订单', '办理入住', '办理退房', '取消入住', '取消分房', '开票', '添加收款', '修改收款', '删除收款'].includes(log.action)
}">
  {{log.action}}
</view>
```

---

## 6. 日志详情文案生成逻辑

### 6.1 核心逻辑

**处理优先级**：
1. **优先**：根据 `detail.before` 和 `detail.after` 进行前后对比
2. **次优**：使用后端生成的 `desc` 字段
3. **兜底**：使用 `detail.remark` 字段

### 6.2 处理流程

```
开始
  ↓
检查 log 是否存在？
  ├─ 否 → 返回空字符串
  └─ 是 → 继续
       ↓
检查 detail 是否存在且为对象？
  ├─ 否 → 返回 log.desc
  └─ 是 → 继续
       ↓
是否为"修改订单"操作？
  ├─ 是 → 执行"修改订单"专用逻辑（6.3）
  └─ 否 → 执行通用 diff 逻辑（6.4）
       ↓
是否生成了有效的变更文案？
  ├─ 是 → 返回变更文案
  └─ 否 → 返回 log.desc 或 detail.remark
```

### 6.3 "修改订单"专用逻辑

**适用操作**：`action === '修改订单'`

**监控字段**：
```javascript
[
  { key: 'total_price', label: '总价' },
  { key: 'net_paid', label: '已收' },
  { key: 'arrears_amount', label: '欠款' },
  { key: 'room_count', label: '房间数' },
  { key: 'tenant_name', label: '客人' },
  { key: 'phone_no', label: '手机号' },
  { key: 'ord_from', label: '来源' },
  { key: 'ord_pay_type', label: '支付方式' },
  { key: 'ord_label', label: '标记' },
  { key: 'check_in_time_str', label: '入住日期' },
  { key: 'check_out_time_str', label: '离店日期' },
  { key: 'remark', label: '备注' }
]
```

**取值逻辑**：
- 优先从 `detail.before[key]` 或 `detail.after[key]` 取值
- 如果不存在，尝试从 `detail.before.fangtai_ord[key]` 或 `detail.after.fangtai_ord[key]` 取值

**输出格式**：
```
修改订单：总价 1000 → 1200，客人 张三 → 李四，手机号 - → 13800138000
```

**示例代码**：
```javascript
if (action === '修改订单') {
  var pickValueAmount = function (obj, key) {
    if (!obj || typeof obj !== 'object') return null
    if (obj[key] != null) return obj[key]
    if (obj.fangtai_ord && obj.fangtai_ord[key] != null) return obj.fangtai_ord[key]
    return null
  }
  
  var changesAmount = []
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i]
    var beforeVal = pickValueAmount(before, f.key)
    var afterVal = pickValueAmount(after, f.key)
    
    // 跳过两者都为空的情况
    if ((beforeVal === null || beforeVal === undefined || beforeVal === '') &&
        (afterVal === null || afterVal === undefined || afterVal === '')) {
      continue
    }
    
    // 跳过值相同的情况
    if (beforeVal != null && afterVal != null && ('' + beforeVal) === ('' + afterVal)) {
      continue
    }
    
    changesAmount.push(f.label + ' ' + fmt(beforeVal) + ' → ' + fmt(afterVal))
  }
  
  if (changesAmount.length > 0) {
    return '修改订单：' + changesAmount.join('，')
  }
}
```

### 6.4 通用 diff 逻辑

**适用操作**：所有带 `detail` 的操作

**监控内容**：

#### 6.4.1 订单状态变更

**字段兼容**：`order_status` / `status` / `ord_status`

**输出格式**：
```
订单状态 已预订 → 已入住
```

**代码**：
```javascript
var pickStatus = function (obj) {
  if (!obj || typeof obj !== 'object') return null
  if (obj.order_status != null) return obj.order_status
  if (obj.status != null) return obj.status
  if (obj.ord_status != null) return obj.ord_status
  return null
}
var statusBefore = pickStatus(before)
var statusAfter = pickStatus(after)
if (statusBefore != null || statusAfter != null) {
  if (statusBefore == null || statusAfter == null || ('' + statusBefore) !== ('' + statusAfter)) {
    segments.push('订单状态 ' + fmt(statusBefore) + ' → ' + fmt(statusAfter))
  }
}
```

#### 6.4.2 房间状态变更

**数据来源**：`detail.before.rooms` 和 `detail.after.rooms`

**匹配规则**：通过 `ord_room_id` / `_id` / `room_id` 匹配同一房间

**输出格式**：
```
房间 3820 状态 已预订 → 已入住，房间 3934 状态 已入住 → 已退房
```

**代码**：
```javascript
var roomsBefore = Array.isArray(before.rooms) ? before.rooms : null
var roomsAfter = Array.isArray(after.rooms) ? after.rooms : null
if (roomsBefore || roomsAfter) {
  var buildRoomMap = function (arr) {
    var map = {}
    if (!arr) return map
    for (var i2 = 0; i2 < arr.length; i2++) {
      var r = arr[i2] || {}
      var key = '' + (r.ord_room_id || r._id || r.room_id || '')
      if (!key) continue
      map[key] = r
    }
    return map
  }
  var beforeMap = buildRoomMap(roomsBefore)
  var afterMap = buildRoomMap(roomsAfter)
  var keyObj = {}
  for (var kb in beforeMap) { keyObj[kb] = true }
  for (var ka in afterMap) { keyObj[ka] = true }
  var allKeys = Object.keys(keyObj)
  for (var j = 0; j < allKeys.length; j++) {
    var k = allKeys[j]
    var br = beforeMap[k] || {}
    var ar = afterMap[k] || {}
    var sb = br.room_status
    var sa = ar.room_status
    if (sb == null && sa == null) continue
    if (sb != null && sa != null && ('' + sb) === ('' + sa)) continue
    var roomNo = ar.room_number || br.room_number || ar.room_id || br.room_id || k
    segments.push('房间 ' + roomNo + ' 状态 ' + fmt(sb) + ' → ' + fmt(sa))
  }
}
```

#### 6.4.3 收款记录变更

**移除收款**：`detail.before.payments_removed`

**新增收款**：`detail.after.payments_added`

**输出格式**：
```
移除收款：预付款(现金) 500元；押金(微信) 300元
新增收款：预付款(支付宝) 800元
```

**代码**：
```javascript
if (Array.isArray(before.payments_removed) && before.payments_removed.length > 0) {
  var removedTexts = before.payments_removed.map(function (p) {
    return (p.pay_action || '-') + '(' + fmt(p.pay_type) + ') ' + fmt(p.pay_amount) + '元'
  })
  segments.push('移除收款：' + removedTexts.join('；'))
}
if (Array.isArray(after.payments_added) && after.payments_added.length > 0) {
  var addedTexts = after.payments_added.map(function (p) {
    return (p.pay_action || '-') + '(' + fmt(p.pay_type) + ') ' + fmt(p.pay_amount) + '元'
  })
  segments.push('新增收款：' + addedTexts.join('；'))
}
```

### 6.5 格式化辅助函数

**空值格式化**：
```javascript
var fmt = function (v) {
  if (v === null || v === undefined || v === '') return '-'
  return v
}
```

**最终输出**：
```javascript
if (segments.length > 0) {
  return (action ? (action + '：') : '') + segments.join('，')
}

// 无可识别 diff 时退回后端描述或 remark
return log.desc || detail.remark || ''
```

---

## 7. 时间格式化

**输入**：时间字符串（如 `"2025-11-28 14:30:00"`）

**输出**：格式化后的时间字符串（根据移动端需求自定义格式）

**使用场景**：显示操作时间

**建议格式**：
- 当天：`今天 14:30`
- 昨天：`昨天 14:30`
- 其他：`2025-11-28 14:30`

---

## 8. 样式规范

### 8.1 日志卡片样式参考

**说明**：以下样式仅供参考，移动端可根据自己的设计规范调整

```scss
/* 订单日志卡片 */
.order-logs-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 24px;
  margin-top: 24px;
}

/* 日志列表 */
.logs-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 日志项 */
.log-item {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 12px;
  border-left: 4px solid #e0e0e0;
}

/* 操作类型样式 */
.log-action {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
}

.action-create { background: #e8f5e9; color: #2e7d32; }
.action-update { background: #e3f2fd; color: #1976d2; }
.action-cancel { background: #ffebee; color: #c62828; }
.action-checkin { background: #f3e5f5; color: #7b1fa2; }
.action-checkout { background: #fff3e0; color: #e65100; }
.action-cancel-checkin { background: #f5f5f5; color: #616161; }
.action-cancel-room { background: #fffde7; color: #f57f17; }
.action-invoice { background: #e0f7fa; color: #00838f; }
.action-payment { background: #fce4ec; color: #c2185b; }
.action-default { background: #f5f5f5; color: #757575; }
```

---

## 9. 数据刷新时机

订单日志应在以下操作后自动刷新：

1. **页面加载**：进入订单详情页时加载日志
2. **办理入住成功**：刷新日志以显示入住记录
3. **办理退房成功**：刷新日志以显示退房记录
4. **取消分房成功**：刷新日志以显示取消分房记录
5. **修改订单成功**：刷新日志以显示修改记录
6. **取消订单成功**：刷新日志以显示取消记录
7. **其他订单操作**：如添加收款、开票等

**刷新建议**：
- 操作成功后延迟 300-500ms 再刷新，确保后端数据已更新
- 使用下拉刷新功能让用户主动刷新日志
- 考虑使用 WebSocket 或轮询实时更新日志（可选）

---

## 10. 错误处理

### 10.1 空状态处理

**场景**：`orderLogs.length === 0`

**展示**：
```vue
<view v-if="orderLogs.length === 0" class="empty-state">
  <text class="empty-text">暂无操作日志</text>
</view>
```

### 10.2 异常处理

**场景**：日志解析失败

**处理**：
```javascript
try {
  // 日志解析逻辑
} catch (e) {
  return (log && log.desc) || ''
}
```

---

## 11. 移动端开发注意事项

### 11.1 数据兼容性

1. **时间字段兼容**：同时支持 `action_time` 和 `action_time_str`
2. **状态字段兼容**：同时支持 `order_status`、`status`、`ord_status`
3. **房间标识兼容**：同时支持 `ord_room_id`、`_id`、`room_id`

### 11.2 性能优化

1. **日志排序**：使用计算属性 `sortedOrderLogs`，避免重复排序
2. **数组拷贝**：排序前先拷贝数组，避免修改原始数据
3. **异常捕获**：所有解析逻辑都包含 try-catch，确保不会因为单条日志错误导致整个列表崩溃

### 11.3 UI 适配

1. **响应式布局**：使用 flex 布局，适配不同屏幕尺寸
2. **颜色区分**：不同操作类型使用不同颜色，提升可读性
3. **时间倒序**：最新操作在最上面，符合用户习惯

---

## 12. 完整示例

### 12.1 日志数据示例

```javascript
{
  _id: "log_123456",
  ord_id: "ord_789012",
  action: "修改订单",
  action_time: "2025-11-28T06:30:00.000Z",
  action_time_str: "2025-11-28 14:30:00",
  operater_id: "op_001",
  operater_name: "张三",
  desc: "修改订单信息",
  detail: {
    before: {
      fangtai_ord: {
        total_price: 1000,
        tenant_name: "李四",
        phone_no: ""
      }
    },
    after: {
      fangtai_ord: {
        total_price: 1200,
        tenant_name: "王五",
        phone_no: "13800138000"
      }
    }
  },
  hotel_id: "hotel_001"
}
```

### 12.2 解析后的展示文案

```
修改订单：总价 1000 → 1200，客人 李四 → 王五，手机号 - → 13800138000
```

### 12.3 UI 展示效果

```
┌─────────────────────────────────────┐
│ 订单日志                  共 5 条记录 │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ [修改订单] 2025-11-28 14:30:00  │ │
│ │ 修改订单：总价 1000 → 1200，     │ │
│ │ 客人 李四 → 王五，               │ │
│ │ 手机号 - → 13800138000          │ │
│ │ 操作人: 张三                     │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [办理入住] 2025-11-28 10:00:00  │ │
│ │ 房间 3820 状态 已预订 → 已入住   │ │
│ │ 操作人: 李四                     │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

---

## 13. 总结

### 13.1 核心展示逻辑

1. **数据来源**：通过云函数 `fangtai-manage.getOrderDetail` 获取订单日志数组
2. **排序规则**：按时间倒序（最新的在最上面），支持 `action_time` 和 `action_time_str` 两种字段
3. **文案生成**：
   - **优先**：解析 `detail.before/after` 生成前后对比文案
   - **兜底**：使用后端 `desc` 字段或 `detail.remark`
4. **样式区分**：10 种操作类型，每种对应不同颜色（绿/蓝/红/紫/橙/灰/黄/青/粉）
5. **异常处理**：所有解析逻辑包含 try-catch，确保单条日志错误不影响整体展示

### 13.2 移动端实现要点

1. **数据处理**：
   - 获取日志数组后进行排序（倒序）
   - 解析每条日志的 `detail` 字段生成可读文案
   - 根据 `action` 字段映射对应的样式类

2. **UI 展示**：
   - 空状态：显示"暂无操作日志"
   - 日志列表：每条日志包含操作类型、时间、描述、操作人
   - 操作类型：使用不同颜色标签区分

3. **性能优化**：
   - 使用虚拟滚动或分页（日志数量多时）
   - 缓存已加载的日志数据
   - 避免频繁调用云函数

4. **用户体验**：
   - 支持下拉刷新
   - 时间格式化（今天/昨天/具体日期）
   - 长文案支持展开/收起

---

## 附录：数据表

- **数据表名称**：`fangtai_ord_logs`
- **数据库类型**：uniCloud 云数据库
- **关联表**：`fangtai_ord`（通过 `ord_id` 字段关联）
