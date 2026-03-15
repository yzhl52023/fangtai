# 设计文档

## 概述

本文档描述了修复 op-order.vue 页面中房间类型显示问题的设计方案。当前问题是房间信息卡片中的房间类型（spec_name）字段显示为"未知房型"，而不是实际的房间类型名称。

通过代码分析发现，云函数 `fangtai-manage` 的 `getOrderDetail` 操作已经实现了房间规格数据的查询逻辑，但可能存在以下问题：

1. `hotel_room` 表中的 `spec_id` 字段可能为空或不正确
2. `hotel_room_spec` 表中可能缺少对应的规格数据
3. 字段名称可能不匹配（`spec_id` vs `hotel_spec_id`）

## 架构

### 当前数据流

```
op-order.vue (前端)
    ↓ 调用云函数
fangtai-manage.getOrderDetail
    ↓ 查询订单
fangtai_ord (订单表)
    ↓ 查询房间订单
fangtai_ord_room (房间订单表)
    ↓ 查询房间信息
hotel_room (房间表)
    ↓ 查询房间规格
hotel_room_spec (房间规格表)
    ↓ 返回数据
op-order.vue 显示
```

### 问题定位

当前代码在 `getOrderDetail` 中的查询逻辑：

```javascript
// 查询房间信息
const roomResult = await db
  .collection('hotel_room')
  .where({
    room_id: roomOrder.room_id,
  })
  .get()

// 查询房间规格信息
if (roomInfo.spec_id) {
  const specResult = await db
    .collection('hotel_room_spec')
    .where({
      hotel_spec_id: roomInfo.spec_id,
    })
    .get()

  if (specResult.data && specResult.data.length > 0) {
    specInfo = specResult.data[0]
  }
}

// 返回数据
spec_name: specInfo.hotel_spec_name || ''
```

可能的问题：

1. `roomInfo.spec_id` 为空
2. `hotel_room_spec` 表中没有匹配的记录
3. `hotel_spec_name` 字段为空

## 组件和接口

### 数据库表结构

#### hotel_room (房间表)

- `room_id`: 房间 ID (主键)
- `room_number`: 房间号
- `spec_id`: 房间规格 ID (外键，关联 hotel_room_spec.hotel_spec_id)
- `room_status`: 房间状态

#### hotel_room_spec (房间规格表)

- `hotel_spec_id`: 房间规格 ID (主键)
- `hotel_spec_name`: 房间规格名称
- `hotel_id`: 酒店 ID

#### fangtai_ord_room (房间订单表)

- `ord_room_id`: 房间订单 ID (主键)
- `ord_id`: 订单 ID (外键)
- `room_id`: 房间 ID (外键)
- `check_in_time_str`: 入住时间
- `check_out_time_str`: 退房时间

### 云函数接口

#### getOrderDetail

**输入参数:**

```javascript
{
  ord_id: string // 订单ID
}
```

**输出数据:**

```javascript
{
    code: 0,
    message: '查询成功',
    data: {
        orderInfo: {...},
        roomOrders: [
            {
                ord_room_id: string,
                room_id: string,
                room_number: string,
                spec_name: string,  // 房间类型名称
                ...
            }
        ],
        paymentOrders: [...],
        orderLogs: [...]
    }
}
```

## 数据模型

### RoomOrder 数据模型

```javascript
{
    ord_room_id: string,        // 房间订单ID
    room_id: string,            // 房间ID
    room_number: string,        // 房间号
    spec_name: string,          // 房间类型名称 ⭐ 关键字段
    check_in_time: number,      // 入住时间戳
    check_in_time_str: string,  // 入住时间字符串
    check_out_time: number,     // 退房时间戳
    check_out_time_str: string, // 退房时间字符串
    room_night_price: number,   // 房间价格
    daily_prices: object,       // 每日价格明细
    room_status: string,        // 房间状态
    is_assigned: boolean,       // 是否已分配
    hotel_room: object          // 完整房间信息
}
```

## 正确性属性

_属性是应该在系统的所有有效执行中保持为真的特征或行为——本质上是关于系统应该做什么的正式陈述。属性充当人类可读规范和机器可验证的正确性保证之间的桥梁。_

### 验收标准测试预分析

#### 需求 1.1: WHEN 系统检索订单详情 THEN 系统 SHALL 从数据库中获取每个房间的 spec_name 字段

思考: 这是关于所有订单的通用规则，不是特定示例。我们可以生成随机订单，调用 getOrderDetail，然后检查返回的每个房间是否都有 spec_name 字段（即使值为空字符串也应该存在该字段）
可测试性: yes - property

#### 需求 1.2: WHEN 系统显示房间信息 THEN 系统 SHALL 显示实际的房间类型名称而不是"未知房型"

思考: 这是关于 UI 显示的规则。对于有有效 spec_name 的房间，UI 不应该显示"未知房型"。这是一个可以通过检查渲染输出来验证的属性
可测试性: yes - property

#### 需求 1.3: WHEN 房间在数据库中有有效的 spec_name THEN 系统 SHALL 在房间信息卡片中显示该 spec_name

思考: 这是关于数据传递的规则。如果数据库中有 spec_name，那么它应该出现在最终的显示中。这是一个数据完整性属性
可测试性: yes - property

#### 需求 1.4: WHEN 房间在数据库中没有 spec_name THEN 系统 SHALL 显示"未知房型"作为后备

思考: 这是边缘情况处理。当 spec_name 为空时，应该显示默认值
可测试性: edge-case

#### 需求 1.5: WHEN 云函数返回房间数据 THEN 系统 SHALL 在响应负载中包含 spec_name 字段

思考: 这是关于 API 响应结构的规则。所有房间对象都应该有 spec_name 字段
可测试性: yes - property

#### 需求 2.1: WHEN 调用 getOrderDetail 操作 THEN 云函数 SHALL 执行数据库关联或查找以检索 spec_name

思考: 这是关于实现细节的要求，不是功能性需求。我们无法直接测试是否执行了关联查询
可测试性: no

#### 需求 2.2: WHEN 查询 fangtai_ord_room 记录 THEN 云函数 SHALL 包含相关的 hotel_room_spec 数据

思考: 这是关于数据关联的要求。最终结果应该包含规格数据，但我们不需要测试具体的查询方式
可测试性: no

#### 需求 2.3: WHEN 房间有 spec_id 引用 THEN 云函数 SHALL 将 spec_id 解析为实际的 spec_name

思考: 这是关于数据转换的规则。如果房间有 spec_id，那么应该能够解析出 spec_name。这是一个可测试的属性
可测试性: yes - property

#### 需求 2.4: WHEN 构建响应负载 THEN 云函数 SHALL 在每个房间对象中包含 spec_name

思考: 这与 1.5 重复，都是关于响应结构
可测试性: yes - property (与 1.5 重复)

#### 需求 2.5: WHEN 数据库查询完成 THEN 云函数 SHALL 返回填充了所有必需字段的房间数据

思考: 这是一个总体要求，过于宽泛
可测试性: no

### 属性反思

审查所有标记为可测试的属性，识别冗余：

- 属性 1.5 和 2.4 是重复的，都测试响应中是否包含 spec_name 字段
- 属性 1.1 和 1.5 部分重复，1.5 更具体
- 属性 1.2 和 1.3 可以合并为一个综合属性：当有有效 spec_name 时显示它，否则显示"未知房型"

简化后的属性列表：

1. 响应结构完整性（合并 1.1, 1.5, 2.4）
2. 数据显示正确性（合并 1.2, 1.3, 1.4）
3. spec_id 解析正确性（2.3）

### 正确性属性

#### 属性 1: 响应数据结构完整性

_对于任何_ 有效的订单 ID，调用 getOrderDetail 应该返回包含 roomOrders 数组的响应，且每个房间对象都应该有 spec_name 字段（字符串类型，可以为空）
**验证需求: 1.1, 1.5, 2.4**

#### 属性 2: 房间类型显示正确性

_对于任何_ 房间订单数据，如果 spec_name 非空，则 UI 应该显示该 spec_name；如果 spec_name 为空，则 UI 应该显示"未知房型"
**验证需求: 1.2, 1.3, 1.4**

#### 属性 3: spec_id 解析一致性

_对于任何_ 有 spec_id 的房间，如果 hotel_room_spec 表中存在对应的记录，则返回的 spec_name 应该等于该记录的 hotel_spec_name
**验证需求: 2.3**

## 错误处理

### 数据库查询失败

- 如果查询 hotel_room 失败，应该记录错误日志，但继续处理其他房间
- 如果查询 hotel_room_spec 失败，spec_name 应该设置为空字符串

### 数据不存在

- 如果 hotel_room 表中没有对应的房间记录，room_number 和 spec_name 都应该为空字符串
- 如果 hotel_room_spec 表中没有对应的规格记录，spec_name 应该为空字符串

### 字段为空

- 如果 spec_id 为空，跳过规格查询，spec_name 设置为空字符串
- 如果 hotel_spec_name 为空，spec_name 设置为空字符串

## 测试策略

### 单元测试

单元测试将验证特定示例和边缘情况：

1. **测试有效房间类型**: 创建一个有完整 spec_id 和对应 hotel_room_spec 记录的房间订单，验证返回的 spec_name 正确
2. **测试空 spec_id**: 创建一个 spec_id 为空的房间订单，验证 spec_name 为空字符串
3. **测试不存在的规格**: 创建一个 spec_id 指向不存在记录的房间订单，验证 spec_name 为空字符串
4. **测试 UI 后备显示**: 验证当 spec_name 为空时，UI 显示"未知房型"

### 属性测试

属性测试将验证跨所有输入的通用属性：

使用 JavaScript 的属性测试库（如 fast-check）来验证正确性属性。

**属性测试配置**:

- 每个属性测试应该运行至少 100 次迭代
- 使用智能生成器来创建有效的测试数据

**属性 1 测试**: 响应数据结构完整性

```javascript
// Feature: fix-room-type-display, Property 1: 响应数据结构完整性
// 生成随机订单ID，调用 getOrderDetail，验证所有房间都有 spec_name 字段
```

**属性 2 测试**: 房间类型显示正确性

```javascript
// Feature: fix-room-type-display, Property 2: 房间类型显示正确性
// 生成随机房间数据（有些有 spec_name，有些没有），验证UI显示逻辑
```

**属性 3 测试**: spec_id 解析一致性

```javascript
// Feature: fix-room-type-display, Property 3: spec_id 解析一致性
// 生成随机房间和规格数据，验证 spec_id 正确解析为 spec_name
```

### 集成测试

集成测试将验证完整的数据流：

1. 创建测试订单、房间和规格数据
2. 调用 getOrderDetail 云函数
3. 验证返回的数据包含正确的 spec_name
4. 在前端渲染并验证显示正确

## 实现方案

### 方案 1: 修复现有查询逻辑（推荐）

**优点**:

- 最小改动
- 保持现有架构
- 风险低

**实现步骤**:

1. 添加详细的日志记录，诊断为什么 spec_name 为空
2. 检查 hotel_room 表中的 spec_id 字段是否正确填充
3. 检查 hotel_room_spec 表中是否有对应的记录
4. 如果数据缺失，添加数据修复脚本
5. 如果字段名不匹配，修正查询条件

### 方案 2: 使用聚合查询优化性能

**优点**:

- 减少数据库查询次数
- 提高性能
- 代码更简洁

**缺点**:

- 需要重构现有代码
- 风险较高

**实现步骤**:

1. 使用 aggregate + lookup 一次性关联所有表
2. 减少循环查询
3. 优化数据处理逻辑

### 推荐方案

采用**方案 1**，因为：

1. 现有代码逻辑正确，只需要诊断数据问题
2. 改动最小，风险最低
3. 可以快速修复问题

## 实现细节

### 诊断步骤

1. **添加详细日志**

```javascript
console.log('[getOrderDetail] 房间信息:', roomInfo)
console.log('[getOrderDetail] spec_id:', roomInfo.spec_id)
console.log('[getOrderDetail] 规格查询结果:', specResult)
console.log('[getOrderDetail] spec_name:', specInfo.hotel_spec_name)
```

2. **检查数据完整性**

- 查询 hotel_room 表，检查 spec_id 字段
- 查询 hotel_room_spec 表，检查是否有对应记录
- 检查字段名是否匹配

3. **修复数据或代码**

- 如果是数据问题，运行数据修复脚本
- 如果是代码问题，修正查询逻辑

### 代码改进

在 `getOrderDetail` 中添加更健壮的错误处理：

```javascript
// 查询房间规格信息
let specInfo = {}
if (roomInfo.spec_id) {
  console.log('[getOrderDetail] 查询规格，spec_id:', roomInfo.spec_id)

  const specResult = await db
    .collection('hotel_room_spec')
    .where({
      hotel_spec_id: roomInfo.spec_id,
    })
    .get()

  console.log('[getOrderDetail] 规格查询结果:', specResult)

  if (specResult.data && specResult.data.length > 0) {
    specInfo = specResult.data[0]
    console.log('[getOrderDetail] 找到规格:', specInfo.hotel_spec_name)
  } else {
    console.warn('[getOrderDetail] 未找到规格，spec_id:', roomInfo.spec_id)
  }
} else {
  console.warn('[getOrderDetail] 房间没有 spec_id，room_id:', roomInfo.room_id)
}

// 确保 spec_name 始终是字符串
const specName = (specInfo && specInfo.hotel_spec_name) || ''
console.log('[getOrderDetail] 最终 spec_name:', specName)
```

### 前端改进

在 op-order.vue 中添加调试信息：

```javascript
// 在 loadOrderDetail 方法中
console.log('[OpOrder] 房间数据:', this.roomOrders)
this.roomOrders.forEach((room) => {
  console.log(
    '[OpOrder] 房间号:',
    room.room_number,
    'spec_name:',
    room.spec_name
  )
})
```
