# OCR 弹窗层级问题 - 根本原因修复

## 问题诊断

经过 5 个方案的尝试（z-index 调整、状态管理优化、超高层级、强制关闭等），发现所有方案都无效。

**关键线索**：用户报告"没有看到 [Index] 方面的日志输出"

## 根本原因

`FangtaiNavHeader` 组件的 `handleOpenOcrPreview()` 方法**没有触发事件传递给父组件**，而是直接管理自己的弹窗状态：

```javascript
// ❌ 错误的实现（旧代码）
handleOpenOcrPreview() {
  this.showOcrPreviewModal = true
  this.$nextTick(() => {
    this.$refs.ocrPreviewPopup?.open()
  })
}
```

这导致：

- `index.vue` 的 `openOcrPreviewFromHeader()` 方法从未被调用
- 所有关闭其他弹窗的逻辑都没有执行
- OCR 弹窗与其他页面元素产生层级冲突

## 修复方案

### 1. 修改 `FangtaiNavHeader.vue`

**移除**：

- `showOcrPreviewModal` 状态
- `OcrPreview` 组件引用
- OCR 弹窗的 `<uni-popup>` 模板
- `closeOcrPreviewModal()` 方法
- `handleOcrPreviewSuccess()` 方法

**修改**：

```javascript
// ✅ 正确的实现（新代码）
handleOpenOcrPreview() {
  console.log('🔍 [FangtaiNavHeader] 按钮被点击，触发事件')
  // 触发事件，让父组件 index.vue 处理弹窗打开逻辑
  this.$emit('open-ocr-preview')
}
```

### 2. 保持 `index.vue` 不变

`index.vue` 已经正确实现了：

- 事件监听：`@open-ocr-preview="openOcrPreviewFromHeader"`
- 完整的弹窗管理逻辑（关闭所有其他弹窗、清理状态、延迟打开等）

## 修复效果

现在点击 OCR 按钮后：

1. ✅ `FangtaiNavHeader` 触发 `open-ocr-preview` 事件
2. ✅ `index.vue` 的 `openOcrPreviewFromHeader()` 被调用
3. ✅ 所有其他弹窗被正确关闭
4. ✅ 日历、tooltip、上下文菜单等浮层被清理
5. ✅ OCR 弹窗在干净的环境中打开
6. ✅ 控制台输出 `🔍 [Index] 打开 OCR 预览弹窗` 日志

## 测试验证

请测试以下场景：

1. 从 `index.vue` 点击顶部导航栏的 OCR 按钮
2. 确认控制台输出 `🔍 [Index] 打开 OCR 预览弹窗` 日志
3. 确认 OCR 弹窗正确显示，没有被其他元素覆盖
4. 确认所有下拉菜单、日历选择器等都已关闭

## 总结

这是一个典型的**事件传递问题**，而不是 z-index 或样式问题。子组件应该通过事件通知父组件，而不是自己管理全局状态。

**教训**：当遇到复杂的 UI 问题时，首先检查事件流和数据流是否正确，而不是盲目调整样式。
