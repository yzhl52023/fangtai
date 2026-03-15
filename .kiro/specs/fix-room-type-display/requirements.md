# 需求文档

## 简介

本文档规定了修复 op-order.vue 页面中房间类型显示问题的需求。目前，房间信息部分显示房间号，但房间类型（spec_name）字段未显示，而是显示"未知房型"。

## 术语表

- **op-order.vue**: 订单详情页面组件，显示包括房间详情在内的综合订单信息
- **spec_name**: 房间类型/规格名称字段，用于标识房间类别（例如"标准间"、"豪华套房"）
- **fangtai_ord_room**: 存储订单房间分配详情的数据库集合
- **hotel_room_spec**: 存储房间类型规格的数据库集合
- **fangtai-manage**: 处理订单相关操作（包括获取订单详情）的云函数

## 需求

### 需求 1

**用户故事:** 作为酒店运营人员，我希望在订单详情中看到每个房间的房间类型，以便快速识别订单中包含哪些类型的房间。

#### 验收标准

1. WHEN 系统检索订单详情 THEN 系统 SHALL 从数据库中获取每个房间的 spec_name 字段
2. WHEN 系统显示房间信息 THEN 系统 SHALL 显示实际的房间类型名称而不是"未知房型"
3. WHEN 房间在数据库中有有效的 spec_name THEN 系统 SHALL 在房间信息卡片中显示该 spec_name
4. WHEN 房间在数据库中没有 spec_name THEN 系统 SHALL 显示"未知房型"作为后备
5. WHEN 云函数返回房间数据 THEN 系统 SHALL 在响应负载中包含 spec_name 字段

### 需求 2

**用户故事:** 作为开发人员，我希望云函数正确关联房间规格数据，以便前端接收包括房间类型在内的完整房间信息。

#### 验收标准

1. WHEN 调用 getOrderDetail 操作 THEN 云函数 SHALL 执行数据库关联或查找以检索 spec_name
2. WHEN 查询 fangtai_ord_room 记录 THEN 云函数 SHALL 包含相关的 hotel_room_spec 数据
3. WHEN 房间有 spec_id 引用 THEN 云函数 SHALL 将 spec_id 解析为实际的 spec_name
4. WHEN 构建响应负载 THEN 云函数 SHALL 在每个房间对象中包含 spec_name
5. WHEN 数据库查询完成 THEN 云函数 SHALL 返回填充了所有必需字段的房间数据
