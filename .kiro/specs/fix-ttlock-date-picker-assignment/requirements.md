# Requirements Document

## Introduction

修复通通锁密码管理页面中日期选择器的问题。当用户在"获取随机密码"或"添加自定义密码"弹窗中选择"开始时间"后，发现选择的日期出现在了"结束时间"字段中。问题可能是由于：

1. 日期选择器的事件绑定错误，导致赋值到错误的字段
2. 开始时间和结束时间的日期选择器弹窗重叠，用户实际操作的是错误的选择器

需要诊断根本原因并修复。

## Glossary

- **Date_Picker**: uni-datetime-picker 组件，用于选择日期和时间
- **Random_Password_Dialog**: 获取随机密码的弹窗
- **Custom_Password_Dialog**: 添加自定义密码的弹窗
- **Start_Time_Field**: 开始时间字段（startDate/startDateStr）
- **End_Time_Field**: 结束时间字段（endDate/endDateStr）

## Requirements

### Requirement 1: 诊断并修复日期选择器问题

**User Story:** 作为酒店管理员，当我在密码弹窗中选择开始时间时，我希望选择的日期正确赋值给开始时间字段，而不是结束时间字段，这样我才能正确设置密码的有效期。

#### Acceptance Criteria

1. WHEN 用户点击"开始时间"的日期选择器 THEN THE System SHALL 只显示开始时间的日期选择器弹窗
2. WHEN 用户点击"结束时间"的日期选择器 THEN THE System SHALL 只显示结束时间的日期选择器弹窗
3. WHEN 用户在开始时间选择器中选择日期 THEN THE System SHALL 将选择的日期赋值给对应表单的 startDate 和 startDateStr 字段
4. WHEN 用户在结束时间选择器中选择日期 THEN THE System SHALL 将选择的日期赋值给对应表单的 endDate 和 endDateStr 字段
5. WHEN 存在多个日期选择器弹窗重叠显示时 THEN THE System SHALL 隐藏旧的弹窗，只保留最新打开的弹窗
6. WHEN hideOtherPickers 方法执行时 THEN THE System SHALL 不破坏日期选择器的事件绑定
7. WHEN 日期选择器的 @change 事件触发时 THEN THE System SHALL 确保事件参数传递给正确的处理函数
8. WHEN 用户完成日期选择后 THEN THE System SHALL 在对应的输入框中显示正确的日期值

### Requirement 2: 确保日期选择器的正确隔离

**User Story:** 作为开发人员，我需要确保每个日期选择器组件都是独立的，不会因为 DOM 操作而相互干扰，这样才能避免事件混淆和赋值错误。

#### Acceptance Criteria

1. WHEN 页面中存在多个 uni-datetime-picker 组件 THEN THE System SHALL 为每个组件分配唯一的 ref 引用
2. WHEN hideOtherPickers 方法通过 DOM 操作隐藏选择器时 THEN THE System SHALL 不修改或移除事件监听器
3. WHEN 日期选择器弹窗被隐藏后重新显示 THEN THE System SHALL 保持其事件绑定的完整性
4. WHEN 用户与某个日期选择器交互时 THEN THE System SHALL 只触发该选择器对应的 @change 事件处理函数
5. WHEN DOM 层级调整导致选择器容器被操作时 THEN THE System SHALL 确保 Vue 的事件绑定机制不受影响

### Requirement 3: 保持 DOM 层级调整的有效性

**User Story:** 作为用户，我希望在修复赋值错误的同时，日期选择器的显示层级问题也能保持解决，这样我才能正常使用所有功能。

#### Acceptance Criteria

1. WHEN 用户打开任意日期选择器 THEN THE System SHALL 确保该选择器显示在最上层
2. WHEN 存在多个日期选择器同时打开的情况 THEN THE System SHALL 隐藏旧的选择器，只显示最新打开的
3. WHEN 日期选择器显示时 THEN THE System SHALL 确保遮罩层和选择器容器的 z-index 正确设置
4. WHEN 修复赋值错误后 THEN THE System SHALL 保持 onDatePickerShow 和 hideOtherPickers 方法的功能正常
