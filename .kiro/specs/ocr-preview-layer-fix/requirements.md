# Requirements Document

## Introduction

修复从 `pages/fangtai/index.vue` 打开 `pages/fangtai/ocr-preview.vue` 时出现的层级混乱问题。该问题导致 OCR 预览弹窗被其他页面元素覆盖或显示异常。

## Glossary

- **Index_Page**: 房态管理主页面 (`pages/fangtai/index.vue`)
- **OCR_Preview_Modal**: OCR 预览弹窗组件 (`pages/fangtai/ocr-preview.vue`)
- **Overlay_Element**: 浮层元素（包括弹窗、下拉菜单、悬浮层等）
- **Z_Index**: CSS 层叠顺序属性
- **Modal_State**: 弹窗显示状态的布尔值

## Requirements

### Requirement 1: 弹窗层级管理

**User Story:** 作为用户，我希望打开 OCR 预览弹窗时，它能正确显示在所有其他元素之上，以便我能正常使用 OCR 功能。

#### Acceptance Criteria

1. WHEN OCR 预览弹窗打开时，THE System SHALL 确保其 z-index 高于所有其他浮层元素
2. WHEN OCR 预览弹窗打开时，THE System SHALL 关闭所有其他已打开的弹窗和浮层
3. WHEN OCR 预览弹窗内的下拉菜单展开时，THE System SHALL 确保下拉菜单显示在弹窗内容之上
4. THE System SHALL 为不同类型的浮层元素定义明确的 z-index 层级体系

### Requirement 2: 状态清理机制

**User Story:** 作为开发者，我需要在打开 OCR 预览弹窗前清理所有可能冲突的状态，以确保弹窗正常显示。

#### Acceptance Criteria

1. WHEN 打开 OCR 预览弹窗前，THE System SHALL 关闭页面加载遮罩层
2. WHEN 打开 OCR 预览弹窗前，THE System SHALL 关闭所有订单悬浮层
3. WHEN 打开 OCR 预览弹窗前，THE System SHALL 关闭右键上下文菜单
4. WHEN 打开 OCR 预览弹窗前，THE System SHALL 关闭日历选择器
5. WHEN 打开 OCR 预览弹窗前，THE System SHALL 清除所有延迟定时器

### Requirement 3: OCR 弹窗内部层级

**User Story:** 作为用户，我希望在 OCR 预览弹窗内操作下拉菜单时，下拉选项能正确显示，不被其他元素遮挡。

#### Acceptance Criteria

1. WHEN OCR 弹窗内的订单来源下拉菜单展开时，THE System SHALL 确保下拉列表显示在输入框下方
2. WHEN OCR 弹窗内的付款方式下拉菜单展开时，THE System SHALL 确保下拉列表显示在输入框下方
3. WHEN OCR 弹窗内的房间规格下拉菜单展开时，THE System SHALL 确保下拉列表显示在输入框下方
4. WHEN 多个下拉菜单同时存在时，THE System SHALL 确保只有一个下拉菜单处于展开状态

### Requirement 4: 弹窗打开方法优化

**User Story:** 作为开发者，我需要一个统一的方法来打开 OCR 预览弹窗，该方法应处理所有必要的状态清理和层级设置。

#### Acceptance Criteria

1. THE System SHALL 提供一个 `openOcrPreviewFromHeader` 方法用于打开 OCR 预览弹窗
2. WHEN `openOcrPreviewFromHeader` 被调用时，THE System SHALL 执行所有必要的状态清理操作
3. WHEN `openOcrPreviewFromHeader` 被调用时，THE System SHALL 设置正确的弹窗层级
4. WHEN `openOcrPreviewFromHeader` 被调用时，THE System SHALL 确保弹窗引用正确初始化

### Requirement 5: CSS 层级规范

**User Story:** 作为开发者，我需要一个清晰的 CSS z-index 层级规范，以避免层级冲突。

#### Acceptance Criteria

1. THE System SHALL 定义页面加载遮罩层的 z-index 为 10000
2. THE System SHALL 定义 uni-popup 弹窗的 z-index 为 9000
3. THE System SHALL 定义弹窗内下拉菜单的 z-index 为 8500
4. THE System SHALL 定义订单悬浮层的 z-index 为 7000
5. THE System SHALL 定义上下文菜单的 z-index 为 6000
6. THE System SHALL 定义日历选择器的 z-index 为 5000

### Requirement 6: 弹窗关闭清理

**User Story:** 作为用户，我希望关闭 OCR 预览弹窗后，页面状态能正确恢复，不影响后续操作。

#### Acceptance Criteria

1. WHEN OCR 预览弹窗关闭时，THE System SHALL 重置所有弹窗相关状态
2. WHEN OCR 预览弹窗关闭时，THE System SHALL 清除所有事件监听器
3. WHEN OCR 预览弹窗关闭时，THE System SHALL 恢复页面滚动状态
4. WHEN OCR 预览弹窗关闭时，THE System SHALL 触发父组件的关闭回调

### Requirement 7: 响应式布局兼容

**User Story:** 作为用户，我希望 OCR 预览弹窗在不同屏幕尺寸下都能正确显示。

#### Acceptance Criteria

1. WHEN 屏幕宽度小于弹窗宽度时，THE System SHALL 自动调整弹窗宽度为 98vw
2. WHEN 屏幕高度小于弹窗高度时，THE System SHALL 自动调整弹窗高度为 92vh
3. THE System SHALL 确保弹窗内容区域可滚动
4. THE System SHALL 确保弹窗在视口中居中显示

### Requirement 8: 调试和日志

**User Story:** 作为开发者，我需要详细的日志输出来诊断层级问题。

#### Acceptance Criteria

1. WHEN 打开 OCR 预览弹窗时，THE System SHALL 输出当前所有浮层元素的状态
2. WHEN 打开 OCR 预览弹窗时，THE System SHALL 输出 z-index 设置信息
3. WHEN 发生层级冲突时，THE System SHALL 输出警告日志
4. THE System SHALL 提供一个调试模式开关来控制日志输出
