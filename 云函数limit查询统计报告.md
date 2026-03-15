# 云函数 limit 查询统计报告

## 概述

本报告统计了 `pages/fangtai` 目录下所有页面相关的云函数中使用 `limit` 查询限制的情况。

---

## 一、核心业务云函数（有 limit 限制）

### 1. **fangtai_cleaner_manage** (清洁工管理)

**文件**: `uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js`

| 行号 | limit 值                   | 用途说明                 |
| ---- | -------------------------- | ------------------------ |
| 361  | `.limit(1)`                | 查询价格日历（单条记录） |
| 371  | `.limit(1)`                | 查询产品规格（单条记录） |
| 509  | `.limit(Number(pageSize))` | 分页查询清洁工列表       |
| 592  | `.limit(5)`                | 获取最近 5 条记录        |
| 950  | `.limit(1)`                | 检查区域优先级是否存在   |
| 1085 | `.limit(Number(pageSize))` | 分页查询余额记录         |
| 1219 | `.limit(1)`                | 查询价格日历（单条记录） |
| 1227 | `.limit(1)`                | 查询产品规格（单条记录） |
| 1558 | `.limit(Number(pageSize))` | 分页查询房间规格         |
| 1741 | `.limit(1)`                | 检查价格日历重叠         |
| 1758 | `.limit(1)`                | 检查价格日历是否存在     |
| 1941 | `.limit(Number(pageSize))` | 分页查询价格日历列表     |

**总计**: 12 处 limit 使用

---

### 2. **operater-manage** (操作员管理)

**文件**: `uniCloud-aliyun/cloudfunctions/operater-manage/index.js`

| 行号 | limit 值           | 用途说明           |
| ---- | ------------------ | ------------------ |
| 533  | `.limit(pageSize)` | 分页查询操作员日志 |
| 751  | `.limit(pageSize)` | 分页查询操作员列表 |

**总计**: 2 处 limit 使用

---

### 3. **get-cleaner-orders** (获取清洁工订单)

**文件**: `uniCloud-aliyun/cloudfunctions/get-cleaner-orders/index.js`

| 行号 | limit 值           | 用途说明               |
| ---- | ------------------ | ---------------------- |
| 248  | `.limit(pageSize)` | 分页查询清洁工订单列表 |

**总计**: 1 处 limit 使用

---

### 4. **get-hotel-orders** (获取酒店订单)

**文件**: `uniCloud-aliyun/cloudfunctions/get-hotel-orders/index.js`

| 行号 | limit 值           | 用途说明             |
| ---- | ------------------ | -------------------- |
| 132  | `.limit(pageSize)` | 分页查询酒店订单列表 |

**总计**: 1 处 limit 使用

---

### 5. **get-hotel-list** (获取酒店列表)

**文件**: `uniCloud-aliyun/cloudfunctions/get-hotel-list/index.js`

| 行号 | limit 值       | 用途说明         |
| ---- | -------------- | ---------------- |
| 70   | `.limit(size)` | 分页查询酒店列表 |

**总计**: 1 处 limit 使用

---

### 6. **get-hotel-room-list** (获取酒店房间列表)

**文件**: `uniCloud-aliyun/cloudfunctions/get-hotel-room-list/index.js`

| 行号 | limit 值       | 用途说明         |
| ---- | -------------- | ---------------- |
| 69   | `.limit(size)` | 分页查询房间列表 |

**总计**: 1 处 limit 使用

---

### 7. **get-hotel-rooms-list** (获取酒店房间列表-另一版本)

**文件**: `uniCloud-aliyun/cloudfunctions/get-hotel-rooms-list/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 39   | `.limit(pageSize)` | 分页查询房间列表 |

**总计**: 1 处 limit 使用

---

### 8. **get-deposit-records** (获取押金记录)

**文件**: `uniCloud-aliyun/cloudfunctions/get-deposit-records/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 209  | `.limit(pageSize)` | 分页查询押金记录 |

**总计**: 1 处 limit 使用

---

### 9. **get-recharge-records** (获取充值记录)

**文件**: `uniCloud-aliyun/cloudfunctions/get-recharge-records/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 157  | `.limit(pageSize)` | 分页查询充值记录 |

**总计**: 1 处 limit 使用

---

### 10. **get-consumption-records** (获取消费记录)

**文件**: `uniCloud-aliyun/cloudfunctions/get-consumption-records/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 95   | `.limit(pageSize)` | 分页查询消费记录 |

**总计**: 1 处 limit 使用

---

### 11. **getCleanerList** (获取清洁工列表)

**文件**: `uniCloud-aliyun/cloudfunctions/getCleanerList/index.js`

| 行号 | limit 值           | 用途说明           |
| ---- | ------------------ | ------------------ |
| 97   | `.limit(pageSize)` | 分页查询清洁工列表 |

**总计**: 1 处 limit 使用

---

### 12. **getCleanerDetail** (获取清洁工详情)

**文件**: `uniCloud-aliyun/cloudfunctions/getCleanerDetail/index.js`

| 行号 | limit 值    | 用途说明              |
| ---- | ----------- | --------------------- |
| 89   | `.limit(1)` | 检查余额记录是否存在  |
| 116  | `.limit(5)` | 获取最近 5 条余额记录 |

**总计**: 2 处 limit 使用

---

### 13. **getCleanerBalanceRecords** (获取清洁工余额记录)

**文件**: `uniCloud-aliyun/cloudfunctions/getCleanerBalanceRecords/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 62   | `.limit(pageSize)` | 分页查询余额记录 |

**总计**: 1 处 limit 使用

---

### 14. **getOrderList** (获取订单列表)

**文件**: `uniCloud-aliyun/cloudfunctions/getOrderList/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 141  | `.limit(pageSize)` | 分页查询订单列表 |

**总计**: 1 处 limit 使用

---

### 15. **getPersonList** (获取人员列表)

**文件**: `uniCloud-aliyun/cloudfunctions/getPersonList/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 48   | `.limit(pageSize)` | 分页查询人员列表 |

**总计**: 1 处 limit 使用

---

### 16. **getRoomSpecs** (获取房间规格)

**文件**: `uniCloud-aliyun/cloudfunctions/getRoomSpecs/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 30   | `.limit(pageSize)` | 分页查询房间规格 |

**总计**: 1 处 limit 使用

---

### 17. **getAreas** (获取区域列表)

**文件**: `uniCloud-aliyun/cloudfunctions/getAreas/index.js`

| 行号 | limit 值           | 用途说明         |
| ---- | ------------------ | ---------------- |
| 29   | `.limit(pageSize)` | 分页查询区域列表 |

**总计**: 1 处 limit 使用

---

### 18. **get-task-product-list** (获取任务产品列表)

**文件**: `uniCloud-aliyun/cloudfunctions/get-task-product-list/index.js`

| 行号 | limit 值           | 用途说明             |
| ---- | ------------------ | -------------------- |
| 57   | `.limit(pageSize)` | 分页查询任务产品列表 |

**总计**: 1 处 limit 使用

---

### 19. **get-task-product-detail** (获取任务产品详情)

**文件**: `uniCloud-aliyun/cloudfunctions/get-task-product-detail/index.js`

| 行号 | limit 值    | 用途说明         |
| ---- | ----------- | ---------------- |
| 26   | `.limit(1)` | 查询单个产品详情 |

**总计**: 1 处 limit 使用

---

## 二、辅助功能云函数（有 limit 限制）

### 20. **ttlock-manager** (通通锁管理)

**文件**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/index.js`

| 行号 | limit 值    | 用途说明                   |
| ---- | ----------- | -------------------------- |
| 103  | `.limit(1)` | 查询通通锁设置（单条记录） |

**总计**: 1 处 limit 使用

---

### 21. **login** (登录)

**文件**: `uniCloud-aliyun/cloudfunctions/login/index.js`

| 行号 | limit 值    | 用途说明       |
| ---- | ----------- | -------------- |
| 26   | `.limit(1)` | 验证数据库连接 |
| 42   | `.limit(1)` | 查询酒店账号   |
| 53   | `.limit(1)` | 查询清洁工账号 |

**总计**: 3 处 limit 使用

---

### 22. **get-dashboard-statistics** (获取仪表板统计)

**文件**: `uniCloud-aliyun/cloudfunctions/get-dashboard-statistics/index.js`

| 行号 | limit 值            | 用途说明         |
| ---- | ------------------- | ---------------- |
| 30   | `.limit(MAX_LIMIT)` | 批量查询统计数据 |

**总计**: 1 处 limit 使用

---

### 23. **migrate-timestamps** (迁移时间戳)

**文件**: `uniCloud-aliyun/cloudfunctions/migrate-timestamps/index.js`

| 行号 | limit 值           | 用途说明     |
| ---- | ------------------ | ------------ |
| 59   | `.limit(pageSize)` | 分页迁移数据 |

**总计**: 1 处 limit 使用

---

## 三、统计汇总

### 按云函数分类统计

| 云函数名称             | limit 使用次数 | 主要用途           |
| ---------------------- | -------------- | ------------------ |
| fangtai_cleaner_manage | 12             | 清洁工管理（最多） |
| login                  | 3              | 登录验证           |
| operater-manage        | 2              | 操作员管理         |
| getCleanerDetail       | 2              | 清洁工详情         |
| 其他 18 个云函数       | 各 1 次        | 各类列表查询       |

**总计**: 23 个云函数，共 38 处 limit 使用

---

### 按 limit 类型分类

| limit 类型                           | 数量 | 占比  | 说明                     |
| ------------------------------------ | ---- | ----- | ------------------------ |
| `.limit(pageSize)` 或 `.limit(size)` | 22   | 57.9% | 分页查询（动态值）       |
| `.limit(1)`                          | 14   | 36.8% | 单条记录查询             |
| `.limit(5)`                          | 2    | 5.3%  | 固定数量查询（最近记录） |

---

### 按功能模块分类

| 功能模块      | 云函数数量 | limit 使用次数 |
| ------------- | ---------- | -------------- |
| 清洁工管理    | 4          | 16             |
| 订单管理      | 3          | 3              |
| 酒店/房间管理 | 4          | 4              |
| 财务记录      | 3          | 3              |
| 操作员管理    | 1          | 2              |
| 通通锁管理    | 1          | 1              |
| 登录认证      | 1          | 3              |
| 其他          | 6          | 6              |

---

## 四、重点关注项

### 1. 高频使用的云函数

- **fangtai_cleaner_manage**: 12 处 limit，建议重点优化性能
- **login**: 3 处 limit，登录流程关键

### 2. 分页查询模式

大部分云函数使用 `pageSize` 参数进行分页，建议：

- 统一 pageSize 默认值（建议 10-20）
- 添加最大 pageSize 限制（建议不超过 100）
- 考虑添加游标分页支持大数据量场景

### 3. 单条查询优化

14 处使用 `.limit(1)` 的场景，建议：

- 确保查询字段有索引
- 考虑使用 `.doc()` 方法替代 `.where().limit(1)`

---

## 五、建议

1. **性能优化**

   - 为高频查询字段添加数据库索引
   - 统一分页参数规范
   - 添加查询结果缓存机制

2. **代码规范**

   - 统一 limit 参数命名（pageSize vs size）
   - 添加 limit 上限保护
   - 完善错误处理

3. **监控建议**
   - 监控慢查询
   - 统计各接口的平均响应时间
   - 记录大数据量查询日志

---

**生成时间**: 2024-12-19
**统计范围**: `pages/fangtai` 相关的所有云函数
**数据来源**: `uniCloud-aliyun/cloudfunctions/` 目录
