# Requirements Document

## Introduction

修复 index.vue 页面打开 ocr-preview.vue 弹窗时出现的层级混乱问题。当前问题是由于页面中多个元素的 z-index 设置不当，导致某些元素（如右键菜单、订单悬浮层、加载提示等）覆盖在 OCR 弹窗之上。

## Glossary

- **Index_Page**: pages/fangtai/index.vue 房态管理主页面
- **OCR_Modal**: ocr-preview.vue OCR 识别预览弹窗组件
- **Context_Menu**: 右键菜单组件
- **Order_Tooltip**: 订单详情悬浮层
- **Loading_Overlay**: 页面加载提示遮罩层
- **Z_Index**: CSS 层级属性，控制元素的堆叠顺序

## Requirements

### Requirement 1: 建立统一的 z-index 层级规范

**User Story:** 作为开发者，我希望有一个清晰的 z-index 层级规范，以便所有弹窗和浮层元素按正确顺序显示。

#### Acceptance Criteria

1. THE System SHALL 定义以下 z-index 层级范围：

   - 基础内容层：1-99
   - 固定定位元素（sticky header）：100-999
   - 下拉菜单、tooltip：1000-4999
   - 右键菜单：5000-5999
   - 模态弹窗（modal）：6000-9999
   - 全局提示（toast/loading）：10000+

2. THE System SHALL 在代码注释中记录每个 z-index 值的用途

3. THE System SHALL 确保同类元素使用相近的 z-index 值

### Requirement 2: 修复 OCR 弹窗被覆盖问题

**User Story:** 作为用户，当我打开 OCR 识别弹窗时，我希望弹窗完整显示在最上层，不被其他元素遮挡。

#### Acceptance Criteria

1. WHEN OCR_Modal 打开时，THEN THE System SHALL 确保 OCR_Modal 的 z-index 高于 Context_Menu

2. WHEN OCR_Modal 打开时，THEN THE System SHALL 确保 OCR_Modal 的 z-index 高于 Order_Tooltip

3. WHEN OCR_Modal 打开时，THEN THE System SHALL 确保 OCR_Modal 的 z-index 高于 Loading_Overlay

4. WHEN OCR_Modal 打开时，THEN THE System SHALL 隐藏或禁用可能干扰的浮层元素（如 Order_Tooltip）

### Requirement 3: 优化弹窗打开时的状态管理

**User Story:** 作为开发者，我希望在打开模态弹窗时自动清理可能冲突的浮层元素，以避免层级问题。

#### Acceptance Criteria

1. WHEN 任何模态弹窗打开时，THEN THE System SHALL 自动隐藏 Order_Tooltip

2. WHEN 任何模态弹窗打开时，THEN THE System SHALL 自动关闭 Context_Menu

3. WHEN 模态弹窗关闭时，THEN THE System SHALL 恢复正常的交互状态

### Requirement 4: 调整现有元素的 z-index 值

**User Story:** 作为开发者，我希望调整现有元素的 z-index 值，使其符合新的层级规范。

#### Acceptance Criteria

1. THE System SHALL 将 Context_Menu 的 z-index 设置为 5000-5999 范围内

2. THE System SHALL 将 Order_Tooltip 的 z-index 设置为 4000-4999 范围内

3. THE System SHALL 将所有 uni-popup 模态弹窗的 z-index 设置为 8000-8999 范围内

4. THE System SHALL 将 Loading_Overlay 的 z-index 设置为 10000+ 范围内

5. THE System SHALL 确保 OCR_Modal 的遮罩层和内容层 z-index 正确设置

### Requirement 5: 验证修复效果

**User Story:** 作为测试人员，我希望验证层级问题已完全解决，所有弹窗和浮层都能正确显示。

#### Acceptance Criteria

1. WHEN 打开 OCR_Modal 时，THEN THE System SHALL 确保弹窗完整显示且不被遮挡

2. WHEN OCR_Modal 打开时右键点击背景，THEN THE System SHALL 不显示 Context_Menu

3. WHEN OCR_Modal 打开时鼠标悬停在背景订单上，THEN THE System SHALL 不显示 Order_Tooltip

4. WHEN 同时存在多个弹窗时，THEN THE System SHALL 按正确的层级顺序显示

5. WHEN 关闭 OCR_Modal 后，THEN THE System SHALL 恢复 Context_Menu 和 Order_Tooltip 的正常功能
