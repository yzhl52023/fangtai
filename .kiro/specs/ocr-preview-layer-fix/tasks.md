# Tasks

## Task Breakdown

本文档将 OCR 预览弹窗层级修复工作分解为可执行的任务列表。

---

## Task 1: 修改 index.vue 的 openOcrPreviewFromHeader 方法

**优先级：** 高  
**预计时间：** 15 分钟  
**依赖：** 无

### 描述

优化 `openOcrPreviewFromHeader` 方法，确保打开 OCR 弹窗前清理所有可能冲突的状态。

### 实施步骤

1. 定位 `pages/fangtai/index.vue` 文件中的 `openOcrPreviewFromHeader` 方法（约第 3689 行）
2. 添加 `showCalendar = false` 状态清理
3. 添加定时器清理逻辑（清理 `tooltipTimer`）
4. 优化日志输出，添加状态快照日志
5. 添加错误处理和用户友好的错误提示

### 验收标准

- [ ] 方法中包含所有冲突状态的清理：`showContextMenu`, `showOrderTooltip`, `showCalendar`, `isPageLoading`
- [ ] 清理 `tooltipTimer` 定时器
- [ ] 添加详细的调试日志
- [ ] 添加 try-catch 错误处理
- [ ] 代码通过语法检查

### 代码位置

- 文件：`pages/fangtai/index.vue`
- 方法：`openOcrPreviewFromHeader()`
- 行号：约 3689-3723

---

## Task 2: 修改 index.vue 的 closeOcrPreviewModal 方法

**优先级：** 中  
**预计时间：** 10 分钟  
**依赖：** 无

### 描述

优化 `closeOcrPreviewModal` 方法，添加日志和错误处理。

### 实施步骤

1. 定位 `pages/fangtai/index.vue` 文件中的 `closeOcrPreviewModal` 方法（约第 3726 行）
2. 添加日志输出
3. 优化错误处理逻辑

### 验收标准

- [ ] 添加关闭弹窗的日志输出
- [ ] 添加 try-catch 错误处理
- [ ] 代码通过语法检查

### 代码位置

- 文件：`pages/fangtai/index.vue`
- 方法：`closeOcrPreviewModal()`
- 行号：约 3726-3731

---

## Task 3: 修改 index.vue 的 CSS z-index 层级

**优先级：** 高  
**预计时间：** 20 分钟  
**依赖：** 无

### 描述

统一 `index.vue` 中所有浮层元素的 z-index 层级，建立清晰的层级体系。

### 实施步骤

1. 定位 `pages/fangtai/index.vue` 文件的 `<style>` 部分
2. 修改 `.page-loading-overlay` 的 z-index 为 10000
3. 修改 `::v-deep .uni-popup` 的 z-index 为 9000
4. 修改 `::v-deep .uni-popup__mask` 的 z-index 为 9000
5. 修改 `::v-deep .uni-popup__wrapper` 的 z-index 为 9001
6. 修改 `.order-tooltip` 的 z-index 为 7000
7. 修改 `.context-menu` 的 z-index 为 6000
8. 修改 `.calendar-dropdown` 的 z-index 为 5000
9. 添加注释说明层级范围

### 验收标准

- [ ] 所有浮层元素的 z-index 符合设计文档中的层级体系
- [ ] 添加清晰的注释说明每个层级的用途
- [ ] CSS 通过语法检查
- [ ] 不影响现有样式布局

### 代码位置

- 文件：`pages/fangtai/index.vue`
- 部分：`<style lang="scss" scoped>`
- 行号：约 4600-6500

### 层级规范参考

```
10000+ : 全局加载遮罩层
9000-9999 : uni-popup 弹窗
7000-7999 : 订单悬浮层
6000-6999 : 上下文菜单
5000-5999 : 日历选择器
```

---

## Task 4: 在 ocr-preview.vue 中添加 closeAllDropdowns 方法

**优先级：** 高  
**预计时间：** 10 分钟  
**依赖：** 无

### 描述

创建统一的下拉菜单关闭方法，简化下拉菜单管理逻辑。

### 实施步骤

1. 定位 `pages/fangtai/ocr-preview.vue` 文件的 `methods` 部分
2. 添加 `closeAllDropdowns` 方法
3. 在方法中关闭所有下拉菜单状态
4. 添加日志输出

### 验收标准

- [ ] 创建 `closeAllDropdowns` 方法
- [ ] 方法中设置 `showOrdFromSelect = false`
- [ ] 方法中设置 `showPayTypeSelect = false`
- [ ] 方法中设置 `showSpecSelect = false`
- [ ] 添加日志输出
- [ ] 代码通过语法检查

### 代码示例

```javascript
closeAllDropdowns() {
  console.log('🔍 [OCR] 关闭所有下拉菜单')
  this.showOrdFromSelect = false
  this.showPayTypeSelect = false
  this.showSpecSelect = false
},
```

### 代码位置

- 文件：`pages/fangtai/ocr-preview.vue`
- 部分：`methods`
- 插入位置：在现有 toggle 方法之前

---

## Task 5: 优化 ocr-preview.vue 的下拉菜单 toggle 方法

**优先级：** 高  
**预计时间：** 15 分钟  
**依赖：** Task 4

### 描述

重构 `toggleOrdFromSelect`, `togglePayTypeSelect`, `toggleSpecSelect` 方法，使用统一的 `closeAllDropdowns` 方法。

### 实施步骤

1. 定位 `pages/fangtai/ocr-preview.vue` 文件中的三个 toggle 方法
2. 修改 `toggleOrdFromSelect` 方法（约第 1541 行）
3. 修改 `togglePayTypeSelect` 方法（约第 1549 行）
4. 修改 `toggleSpecSelect` 方法（约第 1502 行）
5. 每个方法中先调用 `closeAllDropdowns()`，再设置当前状态

### 验收标准

- [ ] `toggleOrdFromSelect` 方法使用 `closeAllDropdowns()`
- [ ] `togglePayTypeSelect` 方法使用 `closeAllDropdowns()`
- [ ] `toggleSpecSelect` 方法使用 `closeAllDropdowns()`
- [ ] 移除手动关闭其他下拉的代码
- [ ] 保留日志输出
- [ ] 代码通过语法检查

### 代码位置

- 文件：`pages/fangtai/ocr-preview.vue`
- 方法：`toggleOrdFromSelect()` (约第 1541 行)
- 方法：`togglePayTypeSelect()` (约第 1549 行)
- 方法：`toggleSpecSelect()` (约第 1502 行)

---

## Task 6: 优化 ocr-preview.vue 的 goBack 方法

**优先级：** 中  
**预计时间：** 10 分钟  
**依赖：** Task 4

### 描述

在 `goBack` 方法中添加状态清理逻辑，确保关闭弹窗时清理所有下拉菜单状态。

### 实施步骤

1. 定位 `pages/fangtai/ocr-preview.vue` 文件中的 `goBack` 方法
2. 在触发 `@close` 事件前调用 `closeAllDropdowns()`
3. 添加日志输出

### 验收标准

- [ ] `goBack` 方法中调用 `closeAllDropdowns()`
- [ ] 添加日志输出
- [ ] 不影响现有关闭逻辑
- [ ] 代码通过语法检查

### 代码位置

- 文件：`pages/fangtai/ocr-preview.vue`
- 方法：`goBack()`
- 需要搜索定位该方法

---

## Task 7: 修改 ocr-preview.vue 的 CSS z-index 层级

**优先级：** 高  
**预计时间：** 20 分钟  
**依赖：** 无

### 描述

统一 `ocr-preview.vue` 中下拉菜单的 z-index 层级，确保下拉菜单显示在弹窗内容之上。

### 实施步骤

1. 定位 `pages/fangtai/ocr-preview.vue` 文件的 `<style>` 部分
2. 查找 `.select-dropdown` 和 `.select-dropdown-spec` 样式
3. 设置 z-index 为 9500
4. 确保 `.custom-select` 的 position 为 relative
5. 确保 `.select-wrapper` 的 position 为 relative
6. 添加注释说明层级

### 验收标准

- [ ] `.select-dropdown` 的 z-index 为 9500
- [ ] `.select-dropdown-spec` 的 z-index 为 9500
- [ ] `.custom-select` 的 position 为 relative
- [ ] `.select-wrapper` 的 position 为 relative
- [ ] 添加清晰的注释
- [ ] CSS 通过语法检查
- [ ] 不影响现有样式布局

### 代码位置

- 文件：`pages/fangtai/ocr-preview.vue`
- 部分：`<style lang="scss" scoped>`
- 需要搜索定位相关样式

---

## Task 8: 添加全局点击关闭下拉菜单功能（可选）

**优先级：** 低  
**预计时间：** 20 分钟  
**依赖：** Task 4

### 描述

添加全局点击事件监听，当用户点击下拉菜单外部区域时自动关闭下拉菜单。

### 实施步骤

1. 在 `ocr-preview.vue` 的 `mounted` 生命周期中添加全局点击监听
2. 在 `beforeDestroy` 生命周期中移除监听
3. 创建 `handleGlobalClick` 方法处理全局点击
4. 判断点击目标是否为下拉菜单相关元素
5. 如果不是，调用 `closeAllDropdowns()`

### 验收标准

- [ ] 在 `mounted` 中添加事件监听
- [ ] 在 `beforeDestroy` 中移除事件监听
- [ ] 创建 `handleGlobalClick` 方法
- [ ] 正确判断点击目标
- [ ] 不影响下拉菜单内部点击
- [ ] 代码通过语法检查

### 代码位置

- 文件：`pages/fangtai/ocr-preview.vue`
- 部分：`mounted`, `beforeDestroy`, `methods`

### 注意事项

此任务为可选任务，可以提升用户体验，但不是必需的。如果时间紧张，可以跳过此任务。

---

## Task 9: 本地测试 - 基本功能测试

**优先级：** 高  
**预计时间：** 15 分钟  
**依赖：** Task 1-7

### 描述

执行基本功能测试，验证 OCR 弹窗的打开、关闭和下拉菜单交互。

### 测试场景

#### 场景 1：基本打开关闭

1. 启动应用，进入房态管理页面
2. 点击 Header 中的 OCR 按钮
3. **验证：** OCR 弹窗正确显示在最上层
4. **验证：** 弹窗内容完整显示，无遮挡
5. 点击关闭按钮
6. **验证：** 弹窗正确关闭
7. **验证：** 页面状态正常

#### 场景 2：下拉菜单交互

1. 打开 OCR 弹窗
2. 点击"订单来源"下拉
3. **验证：** 下拉菜单显示在输入框下方
4. **验证：** 下拉菜单不被其他元素遮挡
5. 选择一个选项
6. **验证：** 下拉菜单关闭，选项正确填充
7. 点击"付款方式"下拉
8. **验证：** "付款方式"下拉正确显示
9. 点击"房间规格"下拉
10. **验证：** "房间规格"下拉正确显示
11. **验证：** 只有一个下拉菜单处于展开状态

### 验收标准

- [ ] 所有测试场景通过
- [ ] 无控制台错误
- [ ] 无样式异常
- [ ] 交互流畅

---

## Task 10: 本地测试 - 层级冲突测试

**优先级：** 高  
**预计时间：** 15 分钟  
**依赖：** Task 1-7

### 描述

测试 OCR 弹窗与其他浮层元素的层级关系，确保无冲突。

### 测试场景

#### 场景 1：日历选择器冲突

1. 在房态管理页面，点击日期选择器
2. **验证：** 日历选择器正确显示
3. 点击 Header 中的 OCR 按钮
4. **验证：** 日历选择器自动关闭
5. **验证：** OCR 弹窗正确显示在最上层

#### 场景 2：上下文菜单冲突

1. 右键点击房间格子
2. **验证：** 上下文菜单正确显示
3. 点击 Header 中的 OCR 按钮
4. **验证：** 上下文菜单自动关闭
5. **验证：** OCR 弹窗正确显示

#### 场景 3：订单悬浮层冲突

1. 鼠标悬停在订单格子上
2. **验证：** 订单悬浮层正确显示
3. 点击 Header 中的 OCR 按钮
4. **验证：** 订单悬浮层自动关闭
5. **验证：** OCR 弹窗正确显示

#### 场景 4：加载遮罩冲突

1. 触发页面加载（如刷新数据）
2. **验证：** 加载遮罩正确显示
3. 在加载过程中点击 Header 中的 OCR 按钮
4. **验证：** 加载遮罩自动关闭
5. **验证：** OCR 弹窗正确显示

### 验收标准

- [ ] 所有测试场景通过
- [ ] OCR 弹窗始终显示在最上层
- [ ] 其他浮层元素正确关闭
- [ ] 无控制台错误

---

## Task 11: 本地测试 - 多弹窗切换测试

**优先级：** 中  
**预计时间：** 10 分钟  
**依赖：** Task 1-7

### 描述

测试 OCR 弹窗与其他弹窗（新增订单、编辑订单等）的切换。

### 测试场景

#### 场景 1：OCR 弹窗 → 新增订单弹窗

1. 打开 OCR 弹窗
2. 上传图片并识别
3. 点击"确认并创建订单"
4. **验证：** OCR 弹窗关闭
5. **验证：** 新增订单弹窗正确打开
6. **验证：** OCR 数据正确传递到新增订单弹窗

#### 场景 2：OCR 弹窗 → 关闭 → 其他弹窗

1. 打开 OCR 弹窗
2. 关闭 OCR 弹窗
3. 右键点击订单格子，选择"查看订单"
4. **验证：** 订单详情弹窗正确打开
5. **验证：** 无样式异常

### 验收标准

- [ ] 所有测试场景通过
- [ ] 弹窗切换流畅
- [ ] 数据正确传递
- [ ] 无控制台错误

---

## Task 12: 浏览器兼容性测试

**优先级：** 中  
**预计时间：** 15 分钟  
**依赖：** Task 1-7

### 描述

在不同浏览器中测试 OCR 弹窗功能，确保兼容性。

### 测试浏览器

- [ ] Chrome（最新版本）
- [ ] Edge（最新版本）
- [ ] Firefox（最新版本）
- [ ] Safari（如果可用）

### 测试内容

1. 打开/关闭 OCR 弹窗
2. 下拉菜单交互
3. 层级显示
4. 样式布局

### 验收标准

- [ ] 所有浏览器中功能正常
- [ ] 样式一致
- [ ] 无兼容性错误

---

## Task 13: 代码审查和优化

**优先级：** 中  
**预计时间：** 15 分钟  
**依赖：** Task 1-7

### 描述

审查修改的代码，确保代码质量和一致性。

### 审查内容

1. **代码风格：** 确保符合项目代码规范
2. **注释：** 确保关键逻辑有清晰的注释
3. **日志：** 确保日志输出一致且有意义
4. **错误处理：** 确保所有可能的错误都有处理
5. **性能：** 确保没有性能问题（如内存泄漏）

### 验收标准

- [ ] 代码风格一致
- [ ] 注释清晰完整
- [ ] 日志输出规范
- [ ] 错误处理完善
- [ ] 无性能问题

---

## Task 14: 文档更新

**优先级：** 低  
**预计时间：** 10 分钟  
**依赖：** Task 1-13

### 描述

更新相关文档，记录本次修复的内容。

### 更新内容

1. 在项目根目录创建或更新 `OCR功能优化总结.md`
2. 记录本次修复的问题和解决方案
3. 记录 z-index 层级规范
4. 记录测试结果

### 验收标准

- [ ] 文档内容完整
- [ ] 描述清晰准确
- [ ] 包含关键代码示例
- [ ] 包含测试结果

---

## Task 15: 部署准备

**优先级：** 高  
**预计时间：** 10 分钟  
**依赖：** Task 1-14

### 描述

准备部署所需的材料和检查清单。

### 准备内容

1. 确认所有代码已提交到版本控制系统
2. 准备部署说明文档
3. 准备回滚方案
4. 通知相关人员

### 验收标准

- [ ] 代码已提交
- [ ] 部署说明完整
- [ ] 回滚方案明确
- [ ] 相关人员已通知

---

## Progress Tracking

### 总体进度

- **总任务数：** 15
- **已完成：** 0
- **进行中：** 0
- **待开始：** 15

### 任务状态

| 任务 ID | 任务名称                           | 优先级 | 状态   | 负责人 | 完成时间 |
| ------- | ---------------------------------- | ------ | ------ | ------ | -------- |
| Task 1  | 修改 openOcrPreviewFromHeader 方法 | 高     | 待开始 | -      | -        |
| Task 2  | 修改 closeOcrPreviewModal 方法     | 中     | 待开始 | -      | -        |
| Task 3  | 修改 index.vue CSS z-index         | 高     | 待开始 | -      | -        |
| Task 4  | 添加 closeAllDropdowns 方法        | 高     | 待开始 | -      | -        |
| Task 5  | 优化下拉菜单 toggle 方法           | 高     | 待开始 | -      | -        |
| Task 6  | 优化 goBack 方法                   | 中     | 待开始 | -      | -        |
| Task 7  | 修改 ocr-preview.vue CSS z-index   | 高     | 待开始 | -      | -        |
| Task 8  | 添加全局点击关闭功能（可选）       | 低     | 待开始 | -      | -        |
| Task 9  | 基本功能测试                       | 高     | 待开始 | -      | -        |
| Task 10 | 层级冲突测试                       | 高     | 待开始 | -      | -        |
| Task 11 | 多弹窗切换测试                     | 中     | 待开始 | -      | -        |
| Task 12 | 浏览器兼容性测试                   | 中     | 待开始 | -      | -        |
| Task 13 | 代码审查和优化                     | 中     | 待开始 | -      | -        |
| Task 14 | 文档更新                           | 低     | 待开始 | -      | -        |
| Task 15 | 部署准备                           | 高     | 待开始 | -      | -        |

### 里程碑

- **M1: 代码修改完成** - Task 1-7 完成
- **M2: 测试完成** - Task 9-12 完成
- **M3: 准备部署** - Task 13-15 完成

---

## Notes

### 实施顺序建议

**第一阶段（核心功能）：**

1. Task 1: 修改 openOcrPreviewFromHeader 方法
2. Task 4: 添加 closeAllDropdowns 方法
3. Task 5: 优化下拉菜单 toggle 方法
4. Task 3: 修改 index.vue CSS z-index
5. Task 7: 修改 ocr-preview.vue CSS z-index

**第二阶段（完善功能）：** 6. Task 2: 修改 closeOcrPreviewModal 方法 7. Task 6: 优化 goBack 方法

**第三阶段（测试验证）：** 8. Task 9: 基本功能测试 9. Task 10: 层级冲突测试 10. Task 11: 多弹窗切换测试

**第四阶段（收尾工作）：** 11. Task 12: 浏览器兼容性测试 12. Task 13: 代码审查和优化 13. Task 14: 文档更新 14. Task 15: 部署准备

**可选任务：**

- Task 8: 添加全局点击关闭功能（时间充裕时实施）

### 风险提示

1. **CSS 层级修改可能影响其他功能** - 建议在测试环境充分测试
2. **uni-popup 组件行为可能因版本而异** - 注意检查组件版本
3. **浏览器兼容性问题** - 特别注意 Safari 和 Firefox 的表现

### 时间估算

- **核心开发时间：** 约 2 小时
- **测试时间：** 约 1 小时
- **总计：** 约 3 小时

实际时间可能因具体情况而有所不同。
