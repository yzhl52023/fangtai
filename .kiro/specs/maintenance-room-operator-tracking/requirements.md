# 需求文档

## 简介

本功能增强维修房订单系统,以正确跟踪和显示创建每个维修房订单的操作员。目前,维修房订单不存储操作员信息,显示时显示通用的"前台"信息,而不是实际创建订单的操作员。

## 术语表

- **维修房订单**: 一种特殊类型的订单,用于将房间标记为维修中,租客姓名为"维修房"
- **操作员**: 有权访问系统并可以创建订单的酒店工作人员(hotel_operater)
- **operator_id**: 存储在 hotel_operater 集合中的操作员唯一标识符
- **Session**: 包含已登录操作员信息的存储身份验证上下文
- **fangtai_ord**: 存储所有酒店订单(包括维修房订单)的数据库集合
- **new-order.vue**: 用于创建新订单(包括维修房订单)的 Vue 组件页面
- **index.vue**: 显示房间状态网格和订单信息的 Vue 组件页面

## 需求

### 需求 1

**用户故事:** 作为酒店管理员,我想知道哪个操作员创建了每个维修房订单,以便我可以跟踪责任并审计维修房使用情况。

#### 验收标准

1. WHEN 操作员创建维修房订单 THEN 系统 SHALL 将 session 中的 operator_id 存储到 fangtai_ord.operator_id 字段
2. WHEN 从 session 检索 operator_id THEN 系统 SHALL 在存储之前验证 operator_id 存在且不为空
3. WHEN 创建维修房订单 THEN 系统 SHALL 将 operator_id 与所有其他订单数据一起持久化
4. WHEN 无法从 session 检索 operator_id THEN 系统 SHALL 记录错误并阻止订单创建

### 需求 2

**用户故事:** 作为酒店操作员,我想在房间状态网格上看到哪个操作员创建了每个维修房订单,以便我可以快速识别谁负责将房间标记为维修中。

#### 验收标准

1. WHEN 在房间状态网格中显示维修房订单 THEN 系统 SHALL 显示操作员姓名而不是通用的前台信息
2. WHEN 检索维修房订单数据 THEN 系统 SHALL 使用 operator_id 字段查找操作员信息
3. WHEN 显示操作员姓名 THEN 系统 SHALL 在之前显示"前台"的位置显示它
4. WHEN operator_id 与任何操作员记录不匹配 THEN 系统 SHALL 显示后备值,例如"未知操作员"
5. WHEN 鼠标悬停在维修房订单单元格上 THEN 系统 SHALL 在工具提示信息中包含操作员姓名

### 需求 3

**用户故事:** 作为酒店管理员,我想让维修房订单在房间状态网格上只显示必要的信息(租客名称和操作员),以便界面更简洁清晰,避免显示不相关的订单字段。

#### 验收标准

1. WHEN 在房间状态网格中显示维修房订单 THEN 系统 SHALL 只显示 tenant_name 字段和 operator_name 字段
2. WHEN 显示维修房订单 THEN 系统 SHALL 隐藏订单标签字段
3. WHEN 显示维修房订单 THEN 系统 SHALL 隐藏支付类型字段
4. WHEN 显示维修房订单 THEN 系统 SHALL 隐藏欠款标记字段
5. WHEN 显示维修房订单 THEN 系统 SHALL 隐藏所有其他非必要的订单业务字段
