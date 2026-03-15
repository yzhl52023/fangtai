# 实施计划

- [x] 1. 修改 new-order.vue 创建维修房订单时保存 operator_id

  - 在 `createMaintenanceOrder` 方法中从 session 获取 `operater_id`
  - 将 `operator_id` 添加到传递给云函数的订单数据中
  - _需求: 1.1, 1.2, 1.3_

- [x] 2. 修改 index.vue 显示维修房订单时显示操作员姓名

  - 在获取订单数据时确保包含操作员信息（通过 lookup 或其他方式）
  - 修改显示逻辑，当订单是维修房时，显示 `operator_id` 对应的操作员姓名而不是"前台"
  - 在悬浮提示（tooltip）中也显示操作员姓名
  - 支持集团管理员：当 `operator_id` 以 `"GROUP_ADMIN_"` 开头时，显示集团名称
  - _需求: 2.1, 2.2, 2.3, 2.5_

- [x] 3. 添加错误处理

  - 当 operator_id 不存在时显示"未知操作员"
  - 当集团管理员的集团信息不存在时显示"未知集团"
  - _需求: 2.4_
