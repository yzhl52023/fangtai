# Implementation Plan: 修复通通锁日期选择器赋值问题

## Overview

本实施计划旨在修复 `tt_lock_pwd_list.vue` 中日期选择器的赋值错误问题。采用三层防护方案：使用组件 API 控制、Vue 响应式控制、以及防御性编程。

## Tasks

- [x] 1. 调查 uni-datetime-picker 组件 API

  - 查阅 uni-datetime-picker 组件文档，确认是否提供 `open()` 和 `close()` 方法
  - 测试通过 ref 调用组件方法的可行性
  - 记录组件的事件触发机制和生命周期
  - _Requirements: 2.1, 2.4_

- [ ] 2. 实现选择器状态管理

  - [ ] 2.1 添加 pickerVisibility 数据模型

    - 在 data() 中添加 `pickerVisibility` 对象，包含所有 6 个选择器的可见性状态
    - 初始化所有状态为 false
    - _Requirements: 2.1_

  - [ ] 2.2 添加 pickerRefs 映射

    - 在 data() 中添加 `pickerRefs` 对象，映射选择器名称到 ref 名称
    - 确保映射关系正确
    - _Requirements: 2.1_

  - [ ] 2.3 实现 closeOtherPickersVueWay 方法
    - 创建新方法使用 Vue 响应式方式关闭其他选择器
    - 遍历 pickerRefs，调用对应 ref 的 close() 方法（如果存在）
    - 更新 pickerVisibility 状态
    - _Requirements: 2.2, 2.3_

- [x] 3. 重构 onDatePickerShow 方法

  - [x] 3.1 添加状态验证

    - 检查 currentOpenPicker 是否已有值
    - 如果有值且不等于当前选择器，记录警告日志
    - _Requirements: 1.6_

  - [x] 3.2 优先使用组件 API 关闭其他选择器

    - 调用 closeOtherPickersVueWay 方法
    - 如果组件 API 不可用，降级使用 DOM 操作
    - _Requirements: 2.2, 2.3, 2.5_

  - [x] 3.3 更新选择器状态
    - 设置 currentOpenPicker 为当前选择器名称
    - 更新 pickerVisibility 状态
    - _Requirements: 1.1, 1.2_

- [ ] 4. 增强事件处理函数

  - [ ] 4.1 添加事件来源验证

    - 在每个 onXxxDateChange 方法开头添加参数验证
    - 验证 currentOpenPicker 是否与预期一致
    - 如果不一致，记录警告但仍然处理
    - _Requirements: 1.6, 1.7, 2.4_

  - [ ] 4.2 添加调试日志
    - 在每个事件处理函数中添加详细的调试日志
    - 记录事件参数、当前选择器状态、表单字段变化
    - _Requirements: 1.3, 1.4_

- [x] 5. 优化 hideOtherPickers 方法

  - [x] 5.1 添加错误处理

    - 使用 try-catch 包裹 DOM 操作
    - 如果 DOM 操作失败，调用 closeOtherPickersVueWay 作为降级方案
    - _Requirements: 2.2, 2.5_

  - [x] 5.2 优化 DOM 操作逻辑
    - 只修改 visibility 和 pointer-events，避免修改 display
    - 确保不移除或替换 DOM 元素
    - 添加操作前的状态检查
    - _Requirements: 1.5, 1.6, 2.5_

- [ ] 6. 添加选择器重置方法

  - 创建 resetAllPickers 方法
  - 关闭所有打开的选择器
  - 重置 currentOpenPicker 和 pickerVisibility 状态
  - 在异常情况下调用此方法恢复状态
  - _Requirements: 2.3_

- [ ] 7. 测试和验证

  - [ ]\* 7.1 单元测试 - 事件处理函数

    - 测试 onRandomStartDateChange 正确修改 randomForm.startDate
    - 测试 onRandomEndDateChange 正确修改 randomForm.endDate
    - 测试 onAddStartDateChange 正确修改 addForm.startDate
    - 测试 onAddEndDateChange 正确修改 addForm.endDate
    - 测试事件参数验证逻辑
    - _Requirements: 1.3, 1.4_

  - [ ]\* 7.2 单元测试 - 状态管理

    - 测试 onDatePickerShow 正确设置 currentOpenPicker
    - 测试 onDatePickerHide 正确清空 currentOpenPicker
    - 测试 closeOtherPickersVueWay 正确关闭其他选择器
    - 测试 resetAllPickers 正确重置所有状态
    - _Requirements: 1.1, 1.2, 2.3_

  - [ ]\* 7.3 集成测试 - 完整流程

    - 测试"获取随机密码"弹窗的开始时间选择流程
    - 测试"获取随机密码"弹窗的结束时间选择流程
    - 测试"添加自定义密码"弹窗的开始时间选择流程
    - 测试"添加自定义密码"弹窗的结束时间选择流程
    - 测试"修改密码"弹窗的开始时间选择流程
    - 测试"修改密码"弹窗的结束时间选择流程
    - _Requirements: 1.3, 1.4, 1.8_

  - [ ]\* 7.4 集成测试 - 多选择器交互
    - 测试快速切换多个选择器的情况
    - 测试打开选择器后关闭弹窗的情况
    - 测试选择器动画过程中切换的情况
    - _Requirements: 1.5, 2.3_

- [x] 8. 手动测试验证

  - 按照设计文档中的 Manual Testing Checklist 进行完整测试
  - 验证所有 6 个选择器（3 个弹窗 × 2 个时间字段）的功能正常
  - 验证控制台日志输出正确
  - 验证选择器显示层级正确
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.8, 3.1, 3.2, 3.3_

- [ ] 9. 代码清理和文档更新
  - 移除不必要的调试日志（保留关键日志）
  - 添加代码注释说明修复逻辑
  - 更新相关文档（如果有）
  - _Requirements: All_

## Notes

- 任务标记 `*` 的为可选测试任务，可以根据项目需求决定是否执行
- 建议按顺序执行任务，确保每个任务完成后再进行下一个
- 任务 1 的结果将决定后续实现策略（优先使用组件 API 还是 Vue 响应式控制）
- 任务 7 和 8 的测试应该覆盖所有边界情况和异常场景
- 如果在实施过程中发现新问题，应该及时更新设计文档和任务列表
