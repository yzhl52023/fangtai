# 审核订单业务逻辑文档

## 1. 概述

审核订单功能用于将清扫订单从"待确认"状态批量转换为"未完成"状态，是清扫任务流程中的关键环节。该功能支持手动批量审核和自动审核两种模式。

---

## 2. 核心数据结构

### 2.1 hotel_order 表（清扫订单主表）

```javascript
{
  _id: ObjectId,              // MongoDB 文档ID
  order_id: String,           // 订单唯一标识（业务ID）
  hotel_id: String,           // 酒店ID
  product_id: String,         // 清扫任务产品ID
  status: String,             // 订单状态：待确认/未完成/已完成/已取消
  create_time: Number,        // 创建时间戳
  order_date: Number,         // 订单日期时间戳
  order_date_str: String,     // 订单日期字符串（yyyy-MM-dd）
  total_price: Number,        // 清扫价格（保留字段）
  total_labor_price: Number,  // 用工总价
  remark: String              // 备注
}
```

### 2.2 hotel 表（酒店配置）

```javascript
{
  hotel_id: String,           // 酒店ID
  auto_shenhe_clean: Boolean, // 自动审核清洁任务开关
  // ... 其他字段
}
```

### 2.3 hotel_order_logs 表（订单日志）

```javascript
{
  order_logs_id: String,      // 日志ID
  order_id: String,           // 订单ID
  hotel_id: String,           // 酒店ID
  action: String,             // 操作类型（如"确认订单"）
  desc: String,               // 操作描述
  account_id: String,         // 操作账号ID
  account_type: String,       // 账号类型（hotel/admin等）
  action_time: Number         // 操作时间戳
}
```

### 2.4 hotel_operater_logs 表（操作员日志）

```javascript
{
  logs_id: String,            // 日志ID（HLOG_前缀）
  logs_time: Date,            // 日志时间
  logs_time_str: String,      // 日志时间字符串
  operater_id: String,        // 操作员ID
  hotel_id: String,           // 酒店ID
  action: String,             // 操作类型（如"审核清扫订单"）
  detail: Object              // 详细信息
}
```

---

## 3. 业务流程

### 3.1 前端页面（fangtai-clean-index.vue）

#### 3.1.1 页面结构

- **筛选区域**：
  - 日期范围选择（快捷选项：今日/三天/本周/本月）
  - 订单时间范围（开始日期 - 结束日期）
  - 订单编号搜索
  - 订单状态多选（待确认/未完成/已完成/已取消）
  - 搜索/重置按钮

- **操作区域**：
  - **"审核选中的所有订单"按钮**：批量审核功能入口

- **订单列表**：
  - 全选复选框
  - 每行订单复选框
  - 订单详情展示（订单编号、状态、日期、酒店名、商品名称、区域、用工总价等）
  - 操作按钮（详细、分配）

#### 3.1.2 数据管理

```javascript
data() {
  return {
    searchForm: {
      s_order_id: '',           // 订单编号搜索
      s_order_date: ['', ''],   // 订单日期范围
      s_order_status: []        // 订单状态数组
    },
    selectedOrderIds: [],       // 已选订单ID数组
    selectAll: false,           // 全选状态
    orderList: [],              // 订单列表
    currentPage: 1,             // 当前页码
    pageSize: 20,               // 每页大小
    total: 0                    // 总记录数
  }
}
```

#### 3.1.3 核心方法

**1. 加载订单列表（loadOrderList）**

```javascript
async loadOrderList() {
  this.loading = true;
  const hotel = uni.getStorageSync('fangtai_hotel') || {};
  
  const payload = {
    action: 'order_get_list',
    hotel_id: hotel.hotel_id,
    ...this.searchForm,
    page: this.currentPage,
    pageSize: this.pageSize
  };
  
  // 添加日期字符串范围
  if (this.dateFormat.startDate && this.dateFormat.endDate) {
    payload.s_order_date_str = [this.dateFormat.startDate, this.dateFormat.endDate];
  }
  
  const { result } = await uniCloud.callFunction({
    name: 'fangtai_cleaner_manage',
    data: payload
  });
  
  if (result && result.code === 0) {
    this.orderList = result.data || [];
    this.total = Number(result.total || 0);
    // 列表刷新后重置选择
    this.selectedOrderIds = [];
    this.selectAll = false;
  }
  
  this.loading = false;
}
```

**2. 行选择切换（toggleRow）**

```javascript
toggleRow(orderId) {
  if (!orderId) return;
  
  const idx = this.selectedOrderIds.indexOf(orderId);
  if (idx === -1) {
    this.selectedOrderIds.push(orderId);  // 添加选中
  } else {
    this.selectedOrderIds.splice(idx, 1); // 取消选中
  }
  
  // 维护全选状态
  this.selectAll = this.orderList.length > 0 && 
                   this.selectedOrderIds.length === this.orderList.length;
}
```

**3. 全选切换（toggleSelectAll）**

```javascript
toggleSelectAll() {
  const target = !this.selectAll;
  this.selectAll = target;
  
  if (target) {
    // 全选：选中当前页所有订单
    this.selectedOrderIds = this.orderList.map(x => x.order_id);
  } else {
    // 取消全选
    this.selectedOrderIds = [];
  }
}
```

**4. 批量审核订单（handleAuditSelected）**

```javascript
async handleAuditSelected() {
  try {
    const ids = this.selectedOrderIds.slice(); // 拷贝选中的订单ID
    
    // 校验：必须选择至少一个订单
    if (!ids.length) {
      uni.showToast({ title: '请先选择订单', icon: 'none' });
      return;
    }
    
    const hotel = uni.getStorageSync('fangtai_hotel') || {};
    
    // 调用云函数审核订单
    const { result } = await uniCloud.callFunction({
      name: 'fangtai_cleaner_manage',
      data: {
        action: 'audit_orders',
        hotel_id: hotel.hotel_id,
        order_ids: ids
      }
    });
    
    if (result && result.code === 0) {
      uni.showToast({ title: '已审核', icon: 'success' });
      this.loadOrderList(); // 刷新列表
    } else {
      uni.showToast({
        title: (result && result.message) || '审核失败',
        icon: 'none'
      });
    }
  } catch (e) {
    uni.showToast({ title: '网络错误', icon: 'none' });
  }
}
```

---

### 3.2 后端云函数（fangtai_cleaner_manage/index.js）

#### 3.2.1 入口分发

```javascript
exports.main = async (event, context) => {
  const db = uniCloud.database();
  const $ = db.command.aggregate;
  const dbCmd = db.command;
  const { action = '', hotel_id = '' } = event;
  
  switch (action) {
    case 'audit_orders':
      return await auditOrders(event, db, $, dbCmd);
    // ... 其他 action
  }
};
```

#### 3.2.2 批量审核订单（auditOrders）

**函数签名**：
```javascript
async function auditOrders(event, db, $, dbCmd)
```

**参数说明**：
- `event.hotel_id`：酒店ID（必填）
- `event.order_ids`：订单ID数组（必填）
- `event.account_id`：操作账号ID（可选）
- `event.account_type`：账号类型（可选，默认'hotel'）

**业务逻辑**：

```javascript
async function auditOrders(event, db, $, dbCmd) {
  try {
    const { hotel_id, order_ids = [], account_id, account_type } = event;
    
    // 1. 参数校验
    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' };
    if (!Array.isArray(order_ids) || order_ids.length === 0) {
      return { code: -1, message: 'order_ids 不能为空' };
    }
    
    // 2. 事务外预读目标订单
    const res = await db.collection('hotel_order')
      .where({ hotel_id, order_id: dbCmd.in(order_ids) })
      .get();
    
    const list = res.data || [];
    if (list.length === 0) {
      return { code: -1, message: '未找到订单' };
    }
    
    // 3. 过滤：仅审核状态为"待确认"的订单
    const toAudit = list.filter(o => o && o.status === '待确认');
    const skipIds = list.filter(o => o && o.status !== '待确认')
                        .map(o => o.order_id);
    
    // 4. 开启事务
    const t = await db.startTransaction();
    
    try {
      const nowTs = Date.now();
      let updated = 0;
      
      // 5. 遍历待审核订单，更新状态
      for (const o of toAudit) {
        // 5.1 更新订单状态：待确认 -> 未完成
        await t.collection('hotel_order')
          .doc(o._id)
          .update({ status: '未完成' });
        
        updated += 1;
        
        // 5.2 写入订单日志
        await t.collection('hotel_order_logs').add({
          order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
          order_id: o.order_id,
          hotel_id,
          action: '确认订单',
          desc: '审核订单：状态 从 "待确认" -> "未完成"',
          account_id: account_id || hotel_id,
          account_type: account_type || 'hotel',
          action_time: nowTs
        });
      }
      
      // 6. 写入操作员日志
      if (toAudit.length > 0) {
        const operaterId = resolveOperaterId(event) || account_id || '';
        const now = new Date();
        
        await t.collection('hotel_operater_logs').add({
          logs_id: genId('HLOG'),
          logs_time: now,
          logs_time_str: fmtTimeStr(now),
          operater_id: operaterId,
          hotel_id,
          action: '审核清扫订单',
          detail: {
            order_ids: toAudit.map(o => o.order_id),
            count: toAudit.length,
            before_status: '待确认',
            after_status: '未完成',
            remark: `批量审核${toAudit.length}个清扫订单`
          }
        });
      }
      
      // 7. 提交事务
      await t.commit();
      
      return {
        code: 0,
        message: 'ok',
        data: {
          total: list.length,      // 总共查询到的订单数
          audited: updated,        // 成功审核的订单数
          skipped: skipIds         // 跳过的订单ID（非待确认状态）
        }
      };
      
    } catch (err) {
      // 8. 事务回滚
      try { await t.rollback(); } catch (e2) { }
      throw err;
    }
    
  } catch (e) {
    console.error('[Order][audit_orders] error:', e && e.message, e && e.stack);
    return { code: -1, message: '审核失败：' + e.message };
  }
}
```

**关键点**：

1. **状态过滤**：只审核状态为"待确认"的订单，其他状态的订单会被跳过
2. **事务保证**：使用数据库事务确保订单状态更新、订单日志、操作员日志的原子性
3. **日志记录**：
   - 每个订单记录一条 `hotel_order_logs`
   - 整个批量操作记录一条 `hotel_operater_logs`
4. **返回信息**：返回总数、成功数、跳过的订单ID，便于前端展示结果

---

## 4. 自动审核机制

### 4.1 自动审核配置

**配置位置**：`hotel` 表的 `auto_shenhe_clean` 字段

**配置方式**：
- 通过设置页面（setting.vue）配置
- 云函数：`update_auto_shenhe_clean`

```javascript
// 更新自动审核开关
async function updateAutoShenheClean(event, db) {
  const { hotel_id, value } = event;
  const nextVal = !!(value === true || value === 'true' || value === 1 || value === '1');
  
  await db.collection('hotel')
    .where({ hotel_id })
    .update({ auto_shenhe_clean: nextVal });
  
  return { code: 0, message: 'ok', data: { auto_shenhe_clean: nextVal } };
}
```

### 4.2 自动审核触发时机

**触发点**：创建清扫订单时（`arrangeCleaning` 函数）

**逻辑流程**：

```javascript
async function arrangeCleaning(event, db, $, dbCmd) {
  const { hotel_id, ord_id, clean_date_str, auto_shenhe_clean, assignments } = event;
  
  // 1. 读取数据库中的自动审核配置（用于调试）
  let dbAutoAudit = null;
  try {
    const hotelRes = await db.collection('hotel')
      .where({ hotel_id })
      .field({ auto_shenhe_clean: true })
      .get();
    const hdoc = (hotelRes.data || [])[0] || {};
    dbAutoAudit = !!hdoc.auto_shenhe_clean;
  } catch (e) { }
  
  // 2. 规范化布尔值：兼容 true/'true'/1/'1'
  const autoAuditBool = (
    auto_shenhe_clean === true || 
    auto_shenhe_clean === 'true' || 
    auto_shenhe_clean === 1 || 
    auto_shenhe_clean === '1'
  );
  
  // 3. 根据自动审核开关决定订单初始状态
  const statusVal = autoAuditBool ? '未完成' : '待确认';
  
  // 4. 创建订单时使用该状态
  await db.collection('hotel_order').add({
    order_id,
    hotel_id,
    product_id: pid,
    status: statusVal,  // 关键：自动审核时直接为"未完成"
    create_time: now,
    order_date: orderDateTs,
    // ... 其他字段
  });
  
  return { code: 0, message: 'ok', data: { created_count, created } };
}
```

**状态决策规则**：

| auto_shenhe_clean | 订单初始状态 | 说明 |
|-------------------|-------------|------|
| `true` / `'true'` / `1` / `'1'` | 未完成 | 自动审核，跳过"待确认"状态 |
| `false` / `'false'` / `0` / `'0'` / 其他 | 待确认 | 需要手动审核 |

---

## 5. 订单状态流转

### 5.1 状态定义

```javascript
const ORDER_STATUS = {
  PENDING: '待确认',      // 订单已创建，等待审核
  IN_PROGRESS: '未完成',  // 订单已审核，清洁员可接单
  COMPLETED: '已完成',    // 所有房间清扫完成
  CANCELLED: '已取消'     // 订单已取消
};
```

### 5.2 状态流转图

```
创建订单
   ↓
[待确认] ──审核订单──→ [未完成] ──完成清扫──→ [已完成]
   ↓                      ↓
   └──────取消订单────────┴──────────→ [已取消]

注：如果开启自动审核，订单直接创建为"未完成"状态
```

### 5.3 状态流转规则

| 当前状态 | 可执行操作 | 目标状态 | 操作方式 |
|---------|-----------|---------|---------|
| 待确认 | 审核订单 | 未完成 | 手动批量审核 / 自动审核 |
| 待确认 | 取消订单 | 已取消 | 订单详情页操作 |
| 未完成 | 完成清扫 | 已完成 | 清洁员完成所有房间 |
| 未完成 | 取消订单 | 已取消 | 订单详情页操作 |
| 已完成 | 回滚状态 | 未完成 | 订单详情页操作 |

---

## 6. 日志记录

### 6.1 订单日志（hotel_order_logs）

**记录时机**：每个订单状态变更时

**日志内容**：
```javascript
{
  order_logs_id: "1701234567890_abc123",
  order_id: "ORD_20231129001",
  hotel_id: "HOTEL_001",
  action: "确认订单",
  desc: "审核订单：状态 从 \"待确认\" -> \"未完成\"",
  account_id: "HOTEL_001",
  account_type: "hotel",
  action_time: 1701234567890
}
```

### 6.2 操作员日志（hotel_operater_logs）

**记录时机**：批量审核操作完成时

**日志内容**：
```javascript
{
  logs_id: "HLOG_1701234567890_1234",
  logs_time: Date("2023-11-29T10:30:00.000Z"),
  logs_time_str: "2023-11-29 18:30:00",
  operater_id: "OPERATOR_001",
  hotel_id: "HOTEL_001",
  action: "审核清扫订单",
  detail: {
    order_ids: ["ORD_001", "ORD_002", "ORD_003"],
    count: 3,
    before_status: "待确认",
    after_status: "未完成",
    remark: "批量审核3个清扫订单"
  }
}
```

---

## 7. 错误处理

### 7.1 前端错误处理

```javascript
async handleAuditSelected() {
  try {
    const ids = this.selectedOrderIds.slice();
    
    // 1. 参数校验
    if (!ids.length) {
      uni.showToast({ title: '请先选择订单', icon: 'none' });
      return;
    }
    
    // 2. 调用云函数
    const { result } = await uniCloud.callFunction({
      name: 'fangtai_cleaner_manage',
      data: { action: 'audit_orders', hotel_id, order_ids: ids }
    });
    
    // 3. 结果处理
    if (result && result.code === 0) {
      uni.showToast({ title: '已审核', icon: 'success' });
      this.loadOrderList();
    } else {
      uni.showToast({
        title: (result && result.message) || '审核失败',
        icon: 'none'
      });
    }
  } catch (e) {
    // 4. 网络异常
    uni.showToast({ title: '网络错误', icon: 'none' });
  }
}
```

### 7.2 后端错误处理

```javascript
async function auditOrders(event, db, $, dbCmd) {
  try {
    // 1. 参数校验
    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' };
    if (!Array.isArray(order_ids) || order_ids.length === 0) {
      return { code: -1, message: 'order_ids 不能为空' };
    }
    
    // 2. 数据查询
    const res = await db.collection('hotel_order')
      .where({ hotel_id, order_id: dbCmd.in(order_ids) })
      .get();
    
    if (list.length === 0) {
      return { code: -1, message: '未找到订单' };
    }
    
    // 3. 事务处理
    const t = await db.startTransaction();
    try {
      // ... 业务逻辑
      await t.commit();
      return { code: 0, message: 'ok', data: { ... } };
    } catch (err) {
      // 4. 事务回滚
      try { await t.rollback(); } catch (e2) { }
      throw err;
    }
    
  } catch (e) {
    // 5. 异常捕获
    console.error('[Order][audit_orders] error:', e && e.message, e && e.stack);
    return { code: -1, message: '审核失败：' + e.message };
  }
}
```

### 7.3 常见错误码

| 错误码 | 错误信息 | 原因 | 解决方案 |
|-------|---------|------|---------|
| -1 | hotel_id 缺失 | 未传递酒店ID | 检查前端是否正确获取酒店信息 |
| -1 | order_ids 不能为空 | 订单ID数组为空 | 前端必须选择至少一个订单 |
| -1 | 未找到订单 | 数据库中不存在指定订单 | 检查订单是否已被删除 |
| -1 | 审核失败：[具体错误] | 数据库操作失败 | 查看后端日志，检查数据库连接 |

---

## 8. 性能优化

### 8.1 批量操作

- **批量查询**：使用 `dbCmd.in(order_ids)` 一次查询多个订单
- **批量更新**：在事务中逐个更新，保证原子性
- **批量日志**：一次操作记录一条操作员日志，减少写入次数

### 8.2 事务使用

- **事务范围**：仅包含必要的数据库操作
- **事务时长**：尽量缩短事务持续时间
- **错误回滚**：确保异常时正确回滚

### 8.3 前端优化

- **分页加载**：避免一次加载大量订单
- **状态缓存**：选中状态在内存中维护，减少DOM操作
- **防抖处理**：搜索输入可添加防抖，减少请求次数

---

## 9. 安全性考虑

### 9.1 权限控制

- **酒店隔离**：通过 `hotel_id` 确保只能操作本酒店订单
- **操作记录**：所有操作记录操作员ID，可追溯
- **状态校验**：只允许"待确认"状态的订单被审核

### 9.2 数据一致性

- **事务保证**：使用数据库事务确保数据一致性
- **状态流转**：严格控制状态流转规则
- **日志完整**：确保每次操作都有完整的日志记录

### 9.3 异常处理

- **参数校验**：严格校验所有输入参数
- **错误捕获**：捕获所有可能的异常
- **友好提示**：向用户展示清晰的错误信息

---

## 10. 测试用例

### 10.1 正常流程测试

| 测试场景 | 前置条件 | 操作步骤 | 预期结果 |
|---------|---------|---------|---------|
| 单个订单审核 | 存在1个"待确认"订单 | 1. 选中订单<br>2. 点击"审核选中的所有订单" | 订单状态变为"未完成"，提示"已审核" |
| 批量订单审核 | 存在多个"待确认"订单 | 1. 全选订单<br>2. 点击"审核选中的所有订单" | 所有订单状态变为"未完成"，提示"已审核" |
| 自动审核 | 开启自动审核开关 | 创建新订单 | 订单直接创建为"未完成"状态 |

### 10.2 异常流程测试

| 测试场景 | 前置条件 | 操作步骤 | 预期结果 |
|---------|---------|---------|---------|
| 未选择订单 | 订单列表不为空 | 直接点击"审核选中的所有订单" | 提示"请先选择订单" |
| 审核非待确认订单 | 选中"未完成"状态订单 | 点击"审核选中的所有订单" | 该订单被跳过，返回跳过的订单ID |
| 网络异常 | 网络断开 | 点击"审核选中的所有订单" | 提示"网络错误" |
| 订单不存在 | 订单已被删除 | 审核已删除的订单 | 提示"未找到订单" |

### 10.3 边界条件测试

| 测试场景 | 前置条件 | 操作步骤 | 预期结果 |
|---------|---------|---------|---------|
| 大批量审核 | 选中100+个订单 | 点击"审核选中的所有订单" | 成功审核所有订单，性能可接受 |
| 并发审核 | 多个操作员同时审核 | 同时点击审核按钮 | 事务保证数据一致性 |
| 跨页选择 | 翻页后选择订单 | 翻页后选择状态重置 | 选择状态正确重置 |

---

## 11. 相关文件清单

### 11.1 前端文件

- `pages/fangtai/fangtai-clean-index.vue`：清扫订单列表页面
- `pages/fangtai/cleaner_order_detail.vue`：订单详情组件
- `pages/fangtai/cleaner-assign-detail.vue`：任务分配组件
- `pages/fangtai/setting.vue`：酒店设置页面（自动审核开关）

### 11.2 后端文件

- `uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js`：清扫管理云函数

### 11.3 数据库集合

- `hotel_order`：清扫订单主表
- `hotel_order_room`：订单房间明细表
- `hotel_order_logs`：订单日志表
- `hotel_operater_logs`：操作员日志表
- `hotel`：酒店配置表

---

## 12. 总结

审核订单功能是清扫管理系统的核心环节，主要特点：

1. **灵活性**：支持手动批量审核和自动审核两种模式
2. **可靠性**：使用数据库事务保证数据一致性
3. **可追溯**：完整的日志记录，支持操作审计
4. **易用性**：简洁的UI交互，清晰的状态展示
5. **安全性**：严格的权限控制和参数校验

通过合理的状态流转设计和完善的错误处理，确保了订单审核流程的稳定可靠。
