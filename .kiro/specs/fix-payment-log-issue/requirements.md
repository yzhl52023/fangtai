# 修复办理入住和办理退房日志中的收款记录显示问题

## 问题描述

在办理入住和办理退房时，日志中错误地显示"删除了历史收款记录"，但实际上：

- ✅ **历史收款记录是只读的**，不会被删除
- ✅ **只会新增收款记录**

## 问题根源

### 当前错误的实现

**办理入住**（`checkInOrder`，第 8399-8404 行）和**办理退房**（`checkOutOrder`，第 8702-8707 行）使用了 `diffPayments()` 函数：

```javascript
// ❌ 错误的逻辑
const { removed: removedPayments, added: addedPayments } = diffPayments(
  (originalPayments && originalPayments.data) || [], // 所有历史记录（10条）
  paymentOrdersData || [] // 本次新增记录（1条）
)
```

`diffPayments()` 函数会比较两个列表，认为：

- `removed`: 原来的 10 条记录都"被删除"了
- `added`: 新增了 1 条记录

### 正确的实现（参考取消入住和取消退房）

**取消入住**（`cancelCheckIn`，第 8913-8960 行）和**取消退房**（`cancelCheckOut`，第 9146-9193 行）的日志逻辑是正确的：

```javascript
// ✅ 正确的逻辑
// before: 原有的支付记录
if (
  originalPayments &&
  originalPayments.data &&
  originalPayments.data.length > 0
) {
  beforeDetail.payment_orders = originalPayments.data.map((p) => ({
    ord_payments_id: p.ord_payments_id,
    pay_action: p.pay_action,
    pay_type: p.pay_type,
    pay_amount: p.pay_amount,
    pay_remark: p.pay_remark || '',
  }))
}

if (paymentOrdersData.length > 0) {
  // after: 原有的 + 新增的支付记录
  const allPaymentsAfter = [
    ...((originalPayments && originalPayments.data) || []),
    ...paymentOrdersData,
  ]
  afterDetail.payment_orders = allPaymentsAfter.map((p) => ({
    ord_payments_id: p.ord_payments_id,
    pay_action: p.pay_action,
    pay_type: p.pay_type,
    pay_amount: p.pay_amount,
    pay_remark: p.pay_remark || '',
  }))

  // 额外标记新增的支付记录
  afterDetail.payments_added = paymentOrdersData.map((p) => ({
    pay_action: p.pay_action,
    pay_type: p.pay_type,
    pay_amount: p.pay_amount,
    pay_remark: p.pay_remark || '',
  }))
} else if (
  originalPayments &&
  originalPayments.data &&
  originalPayments.data.length > 0
) {
  // 如果没有新增，after 和 before 一样
  afterDetail.payment_orders = beforeDetail.payment_orders
}
```

## 需求

### Requirement 1: 修复办理入住的日志记录

**User Story:** 作为系统管理员，我希望办理入住的日志能够正确记录收款信息的变更，而不是错误地显示"删除了历史记录"。

#### Acceptance Criteria

1. WHEN 办理入住时有历史收款记录 THEN 系统 SHALL 在日志的 before 中记录所有历史收款记录
2. WHEN 办理入住时新增收款记录 THEN 系统 SHALL 在日志的 after 中记录原有的 + 新增的所有收款记录
3. WHEN 办理入住时新增收款记录 THEN 系统 SHALL 在日志的 after.payments_added 中单独标记本次新增的收款记录
4. WHEN 办理入住时没有新增收款记录 THEN 系统 SHALL 在日志的 after 中记录与 before 相同的收款记录
5. WHEN 办理入住时 THEN 系统 SHALL NOT 在日志中显示 payments_removed 字段

### Requirement 2: 修复办理退房的日志记录

**User Story:** 作为系统管理员，我希望办理退房的日志能够正确记录收款信息的变更，而不是错误地显示"删除了历史记录"。

#### Acceptance Criteria

1. WHEN 办理退房时有历史收款记录 THEN 系统 SHALL 在日志的 before 中记录所有历史收款记录
2. WHEN 办理退房时新增收款记录 THEN 系统 SHALL 在日志的 after 中记录原有的 + 新增的所有收款记录
3. WHEN 办理退房时新增收款记录 THEN 系统 SHALL 在日志的 after.payments_added 中单独标记本次新增的收款记录
4. WHEN 办理退房时没有新增收款记录 THEN 系统 SHALL 在日志的 after 中记录与 before 相同的收款记录
5. WHEN 办理退房时 THEN 系统 SHALL NOT 在日志中显示 payments_removed 字段

### Requirement 3: 确保取消入住和取消退房的日志记录保持不变

**User Story:** 作为系统管理员，我希望取消入住和取消退房的日志记录逻辑保持不变，因为它们已经是正确的。

#### Acceptance Criteria

1. WHEN 取消入住时 THEN 系统 SHALL 继续使用现有的日志记录逻辑（不做修改）
2. WHEN 取消退房时 THEN 系统 SHALL 继续使用现有的日志记录逻辑（不做修改）

## 影响范围

### 修改文件

- `uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js`

### 修改位置

1. **办理入住**（`checkInOrder`）：第 8399-8425 行
2. **办理退房**（`checkOutOrder`）：第 8702-8728 行

### 不修改的部分

1. **取消入住**（`cancelCheckIn`）：第 8913-8960 行（已正确）
2. **取消退房**（`cancelCheckOut`）：第 9146-9193 行（已正确）

## 预期效果

修复后，办理入住和办理退房的日志将：

1. ✅ **正确记录历史收款记录**：在 before 中显示所有原有记录
2. ✅ **正确记录新增收款记录**：在 after 中显示原有 + 新增的记录
3. ✅ **不显示删除记录**：不会出现 payments_removed 字段
4. ✅ **与取消入住/取消退房的日志格式保持一致**

## 日志格式示例

### 修复前（错误）

```javascript
{
  before: {
    order_status: "待入住",
    rooms: [...],
    payments_removed: [  // ❌ 错误：显示删除了历史记录
      { pay_action: "收款", pay_type: "现金", pay_amount: 500 },
      { pay_action: "收押金", pay_type: "微信", pay_amount: 200 }
    ]
  },
  after: {
    order_status: "已入住",
    rooms: [...],
    payments_added: [
      { pay_action: "收款", pay_type: "支付宝", pay_amount: 300 }
    ]
  }
}
```

### 修复后（正确）

```javascript
{
  before: {
    order_status: "待入住",
    rooms: [...],
    payment_orders: [  // ✅ 正确：显示原有的所有记录
      { ord_payments_id: "pay_xxx", pay_action: "收款", pay_type: "现金", pay_amount: 500 },
      { ord_payments_id: "pay_yyy", pay_action: "收押金", pay_type: "微信", pay_amount: 200 }
    ]
  },
  after: {
    order_status: "已入住",
    rooms: [...],
    payment_orders: [  // ✅ 正确：显示原有 + 新增的所有记录
      { ord_payments_id: "pay_xxx", pay_action: "收款", pay_type: "现金", pay_amount: 500 },
      { ord_payments_id: "pay_yyy", pay_action: "收押金", pay_type: "微信", pay_amount: 200 },
      { ord_payments_id: "pay_zzz", pay_action: "收款", pay_type: "支付宝", pay_amount: 300 }
    ],
    payments_added: [  // ✅ 正确：单独标记本次新增的记录
      { pay_action: "收款", pay_type: "支付宝", pay_amount: 300 }
    ]
  }
}
```

## 测试建议

1. 创建一个订单并添加收款记录（如：收款 500 元）
2. 办理入住，并新增一条收款记录（如：收押金 200 元）
3. 查看日志，确认：
   - before.payment_orders 包含原有的 500 元收款记录
   - after.payment_orders 包含 500 元 + 200 元两条记录
   - after.payments_added 只包含 200 元的新增记录
   - 没有 payments_removed 字段
4. 办理退房，并新增一条收款记录（如：退押金 200 元）
5. 查看日志，确认格式与办理入住一致

## 相关文档

- `取消入住退房收款信息修复说明.md`：取消入住和取消退房的收款信息处理（已正确实现）
- `新增订单日志收款信息记录说明.md`：订单日志的收款信息记录规范
