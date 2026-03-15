# 云函数 limit 查询代码位置详解

## 📍 一、fangtai_cleaner_manage（清洁工管理）- 12 处

### 1️⃣ 查询价格日历（行 361）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:361
const calRes = await db
  .collection('task_product_price_calendar')
  .where({
    task_product_id: pid,
    hotel_id,
    hotel_room_spec_id: hotelRoomSpecId,
    start_date: dbCmd.lte(orderDateTs),
    end_date: dbCmd.gte(orderDateTs),
    status: '生效',
  })
  .orderBy('update_time', 'desc')
  .limit(1) // ⚠️ 只取最新的一条价格日历
  .get()
```

**用途**: 获取房间的最新价格日历配置

---

### 2️⃣ 查询产品规格（行 371）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:371
const specRes = await db
  .collection('task_product_spec')
  .where({
    product_id: pid,
    hotel_id,
    hotel_room_spec_id: hotelRoomSpecId,
  })
  .limit(1) // ⚠️ 只取一条规格配置
  .get()
```

**用途**: 获取房间的默认规格价格

---

### 3️⃣ 清洁工列表分页（行 509）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:509
.sort({ create_time: -1 })
.skip(skip)
.limit(Number(pageSize))  // ⚠️ 分页查询，动态pageSize
.end();
```

**用途**: 分页显示清洁工列表
**参数**: pageSize（通常为 10-20）

---

### 4️⃣ 最近 5 条余额记录（行 592）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:592
.sort({ create_time: -1 })
.limit(5)  // ⚠️ 固定获取最近5条
.end();
```

**用途**: 在清洁工详情页显示最近的余额变动记录

---

### 5️⃣ 检查区域优先级（行 950）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:950
const exist = await col
  .where({
    cleaner_id,
    area_id,
  })
  .limit(1)
  .get() // ⚠️ 检查是否存在
```

**用途**: 检查清洁工在某区域的优先级配置是否已存在

---

### 6️⃣ 余额记录分页（行 1085）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1085
.sort({ create_time: -1 })
.skip(skip)
.limit(Number(pageSize))  // ⚠️ 分页查询余额记录
.end();
```

**用途**: 分页显示清洁工的所有余额记录

---

### 7️⃣ 查询价格日历（行 1219）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1219
.where(calWhere)
.orderBy('update_time', 'desc')
.limit(1)  // ⚠️ 获取最新价格日历
.get();
```

**用途**: 计算订单价格时查询价格日历

---

### 8️⃣ 查询产品规格（行 1227）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1227
const specRes = await db
  .collection('task_product_spec')
  .where({
    hotel_id: hotelId,
    hotel_room_spec_id: specId,
    product_id: taskProductId,
  })
  .limit(1) // ⚠️ 获取规格配置
  .get()
```

**用途**: 获取默认规格价格配置

---

### 9️⃣ 房间规格列表分页（行 1558）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1558
.sort({ sort_order: 1, hotel_spec_name: 1 })
.skip(skip)
.limit(Number(pageSize))  // ⚠️ 分页查询房间规格
.end();
```

**用途**: 分页显示酒店的房间规格列表

---

### 🔟 检查价格日历重叠（行 1741）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1741
const overlapCheck = await db
  .collection('task_product_price_calendar')
  .where({
    hotel_id,
    hotel_room_spec_id,
    start_date,
    end_date,
  })
  .limit(1) // ⚠️ 检查是否有重叠的日历
  .get()
```

**用途**: 添加价格日历前检查时间段是否重叠

---

### 1️⃣1️⃣ 检查价格日历存在（行 1758）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1758
const existRes = await col
  .where({
    hotel_id,
    hotel_room_spec_id,
    task_product_id: pid,
    start_date,
    end_date,
  })
  .limit(1)
  .get() // ⚠️ 检查是否已存在
```

**用途**: 批量添加价格日历时检查是否已存在

---

### 1️⃣2️⃣ 价格日历列表分页（行 1941）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js:1941
.sort({ create_time: -1 })
.skip(skip)
.limit(Number(pageSize))  // ⚠️ 分页查询价格日历
.end();
```

**用途**: 分页显示价格日历列表

---

## 📍 二、login（登录）- 3 处

### 1️⃣ 验证数据库连接（行 26）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/login/index.js:26
await db.collection('hotel').limit(1).get()
```

**用途**: 启动时验证数据库是否可连接

---

### 2️⃣ 查询酒店账号（行 42）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/login/index.js:42
const hotelRes = await db
  .collection('hotel')
  .where({ account: account })
  .limit(1) // ⚠️ 只需要一条匹配记录
  .get()
```

**用途**: 登录时在酒店表中查找账号

---

### 3️⃣ 查询清洁工账号（行 53）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/login/index.js:53
const cleanerRes = await db
  .collection('cleaner')
  .where({ account: account })
  .limit(1) // ⚠️ 只需要一条匹配记录
  .get()
```

**用途**: 如果不是酒店账号，在清洁工表中查找

---

## 📍 三、operater-manage（操作员管理）- 2 处

### 1️⃣ 操作员日志分页（行 533）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/operater-manage/index.js:533
const listRes = await db
  .collection(collName)
  .where(finalWhere)
  .orderBy('logs_time_str', 'desc')
  .orderBy('logs_time', 'desc')
  .skip((page - 1) * pageSize)
  .limit(pageSize) // ⚠️ 分页查询日志
  .get()
```

**用途**: 分页显示操作员的操作日志

---

### 2️⃣ 操作员列表分页（行 751）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/operater-manage/index.js:751
.orderBy('operater_id', 'desc')
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询操作员
.get();
```

**用途**: 分页显示操作员列表

---

## 📍 四、订单相关云函数 - 3 处

### 1️⃣ getOrderList - 订单列表（行 141）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getOrderList/index.js:141
.sort({ create_time: -1 })
.skip(skipCount)
.limit(pageSize)  // ⚠️ 分页查询订单
.end()
```

**用途**: 分页显示订单列表

---

### 2️⃣ get-hotel-orders - 酒店订单（行 132）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-hotel-orders/index.js:132
.sort({ create_time: -1 })
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询酒店订单
.end();
```

**用途**: 分页显示酒店的订单列表

---

### 3️⃣ get-cleaner-orders - 清洁工订单（行 248）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-cleaner-orders/index.js:248
.skip(skip)
.limit(pageSize)  // ⚠️ 分页查询清洁工订单
```

**用途**: 分页显示清洁工的订单列表

---

## 📍 五、财务记录相关 - 3 处

### 1️⃣ get-deposit-records - 押金记录（行 209）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-deposit-records/index.js:209
.orderBy('create_time', 'desc')
.skip(skip)
.limit(pageSize)  // ⚠️ 分页查询押金记录
.get();
```

**用途**: 分页显示押金记录

---

### 2️⃣ get-recharge-records - 充值记录（行 157）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-recharge-records/index.js:157
.orderBy('create_time', 'desc')
.skip(skip)
.limit(pageSize)  // ⚠️ 分页查询充值记录
.get();
```

**用途**: 分页显示充值记录

---

### 3️⃣ get-consumption-records - 消费记录（行 95）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-consumption-records/index.js:95
.orderBy('create_time', 'desc')
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询消费记录
.get();
```

**用途**: 分页显示消费记录

---

## 📍 六、酒店/房间管理 - 4 处

### 1️⃣ get-hotel-list - 酒店列表（行 70）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-hotel-list/index.js:70
.skip(skip)
.limit(size)  // ⚠️ 分页查询酒店
.end();
```

**用途**: 分页显示酒店列表

---

### 2️⃣ get-hotel-room-list - 房间列表（行 69）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-hotel-room-list/index.js:69
.skip(skip)
.limit(size)  // ⚠️ 分页查询房间
.end();
```

**用途**: 分页显示房间列表

---

### 3️⃣ get-hotel-rooms-list - 房间列表 v2（行 39）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-hotel-rooms-list/index.js:39
.orderBy('room_number', 'asc')
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询房间
.get();
```

**用途**: 分页显示房间列表（另一版本）

---

### 4️⃣ getRoomSpecs - 房间规格（行 30）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getRoomSpecs/index.js:30
.orderBy('bed_count', 'asc')
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询房间规格
.get();
```

**用途**: 分页显示房间规格

---

## 📍 七、其他云函数

### 1️⃣ getCleanerList - 清洁工列表（行 97）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getCleanerList/index.js:97
.skip(skip)
.limit(pageSize)  // ⚠️ 分页查询清洁工
.end();
```

---

### 2️⃣ getCleanerDetail - 清洁工详情（2 处）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getCleanerDetail/index.js:89
.limit(1)  // ⚠️ 检查余额记录是否存在

// 位置：uniCloud-aliyun/cloudfunctions/getCleanerDetail/index.js:116
.limit(5)  // ⚠️ 获取最近5条余额记录
```

---

### 3️⃣ getCleanerBalanceRecords - 余额记录（行 62）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getCleanerBalanceRecords/index.js:62
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询余额记录
```

---

### 4️⃣ getPersonList - 人员列表（行 48）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getPersonList/index.js:48
.orderBy('join_time', 'desc')
.skip(skip)
.limit(pageSize)  // ⚠️ 分页查询人员
.get();
```

---

### 5️⃣ getAreas - 区域列表（行 29）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/getAreas/index.js:29
.skip((page - 1) * pageSize)
.limit(pageSize)  // ⚠️ 分页查询区域
.get();
```

---

### 6️⃣ get-task-product-list - 任务产品列表（行 57）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-task-product-list/index.js:57
.skip(skipCount)
.limit(pageSize)  // ⚠️ 分页查询任务产品
.end();
```

---

### 7️⃣ get-task-product-detail - 产品详情（行 26）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-task-product-detail/index.js:26
.where({ product_id: product_id })
.limit(1)  // ⚠️ 查询单个产品
.get();
```

---

### 8️⃣ ttlock-manager - 通通锁管理（行 103）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/ttlock-manager/index.js:103
const res = await db
  .collection('ttlock_setting')
  .where({ hotel_id: String(hotelId), status: 'enabled' })
  .limit(1) // ⚠️ 获取通通锁配置
  .get()
```

---

### 9️⃣ get-dashboard-statistics - 仪表板统计（行 30）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/get-dashboard-statistics/index.js:30
.skip(i * MAX_LIMIT)
.limit(MAX_LIMIT)  // ⚠️ 批量查询统计数据
.get();
```

---

### 🔟 migrate-timestamps - 数据迁移（行 59）

```javascript
// 位置：uniCloud-aliyun/cloudfunctions/migrate-timestamps/index.js:59
const res = await coll.skip(skip).limit(pageSize).get()
```

**用途**: 分批迁移数据

---

## 🎯 关键发现总结

### 📊 使用模式分类

| 模式         | 数量  | 典型场景                         |
| ------------ | ----- | -------------------------------- |
| **分页查询** | 22 处 | 列表展示（订单、清洁工、房间等） |
| **单条查询** | 14 处 | 配置查询、存在性检查、登录验证   |
| **固定数量** | 2 处  | 最近记录展示（5 条）             |

### ⚠️ 需要注意的地方

1. **fangtai_cleaner_manage** 使用最频繁（12 处），是性能优化的重点
2. **登录流程** 有 3 处 limit 查询，影响登录速度
3. **价格计算** 涉及多次 limit(1)查询，可能需要缓存优化
4. 大部分分页查询使用动态 `pageSize`，建议统一默认值和上限

### 💡 优化建议

1. **添加索引**: 为高频查询字段（hotel_id, cleaner_id, product_id 等）添加索引
2. **缓存配置**: 对配置类的 limit(1)查询添加缓存
3. **批量查询**: 考虑将多次 limit(1)合并为一次查询
4. **统一规范**: 统一 pageSize 参数名称和默认值

---

**生成时间**: 2024-12-19
**文件路径**: `uniCloud-aliyun/cloudfunctions/`
