# Design Document

## Overview

本设计文档定义了修复 OCR 预览弹窗层级混乱问题的技术方案。通过建立统一的 z-index 层级体系、优化状态管理机制、改进弹窗打开流程，确保 OCR 预览弹窗及其内部下拉菜单能够正确显示在所有其他元素之上。

## Architecture

### Z-Index 层级体系

建立清晰的 z-index 层级规范，避免层级冲突：

```
层级范围划分：
├── 10000+ : 全局加载遮罩层 (page-loading-overlay)
├── 9000-9999 : uni-popup 弹窗容器
│   ├── 9000 : uni-popup__mask (遮罩层)
│   ├── 9001 : uni-popup__wrapper (弹窗内容容器)
│   └── 9500 : 弹窗内下拉菜单 (select-dropdown)
├── 7000-7999 : 订单悬浮层 (order-tooltip)
├── 6000-6999 : 上下文菜单 (context-menu)
├── 5000-5999 : 日历选择器 (calendar-dropdown)
├── 100-999 : 页面内浮层元素
└── 1-99 : 页面基础元素
```

### 状态管理架构

```
index.vue (父组件)
├── showOcrPreviewModal: boolean          // OCR 弹窗显示状态
├── showContextMenu: boolean              // 上下文菜单状态
├── showOrderTooltip: boolean             // 订单悬浮层状态
├── showCalendar: boolean                 // 日历选择器状态
├── isPageLoading: boolean                // 页面加载状态
└── openOcrPreviewFromHeader()            // 统一的弹窗打开方法
    ├── 清理冲突状态
    ├── 设置弹窗状态
    └── 打开弹窗

ocr-preview.vue (子组件)
├── showOrdFromSelect: boolean            // 订单来源下拉状态
├── showPayTypeSelect: boolean            // 付款方式下拉状态
├── showSpecSelect: boolean               // 房间规格下拉状态
└── 下拉菜单互斥逻辑
    └── 打开一个时关闭其他
```

## Component Design

### 1. index.vue 改进

#### 1.1 openOcrPreviewFromHeader 方法优化

**当前实现问题：**

- 只关闭了部分冲突状态（showContextMenu, showOrderTooltip）
- 未关闭日历选择器（showCalendar）
- 未清理可能存在的定时器
- 缺少调试日志

**改进方案：**

```javascript
openOcrPreviewFromHeader() {
  console.log('🔍 [Index] 打开 OCR 预览弹窗')
  console.log('🔍 [Index] 当前状态:', {
    showOcrPreviewModal: this.showOcrPreviewModal,
    showContextMenu: this.showContextMenu,
    showOrderTooltip: this.showOrderTooltip,
    showCalendar: this.showCalendar,
    isPageLoading: this.isPageLoading
  })

  // 1. 关闭所有可能冲突的浮层元素
  this.showContextMenu = false        // 关闭上下文菜单
  this.showOrderTooltip = false       // 关闭订单悬浮层
  this.showCalendar = false           // 关闭日历选择器
  this.closeLoadingOverlay()          // 关闭页面加载遮罩

  // 2. 清理定时器
  if (this.tooltipTimer) {
    clearTimeout(this.tooltipTimer)
    this.tooltipTimer = null
  }

  // 3. 设置 OCR 弹窗状态
  this.showOcrPreviewModal = true

  console.log('✅ [Index] 状态清理完成，准备打开弹窗')

  // 4. 下一帧打开弹窗
  this.$nextTick(() => {
    try {
      if (this.$refs.ocrPreviewPopup) {
        this.$refs.ocrPreviewPopup.open()
        console.log('✅ [Index] OCR 弹窗已打开')
      } else {
        console.error('❌ [Index] ocrPreviewPopup ref 不存在')
      }
    } catch (e) {
      console.error('❌ [Index] 打开 OCR 弹窗失败:', e)
    }
  })
}
```

#### 1.2 closeOcrPreviewModal 方法优化

**改进方案：**

```javascript
closeOcrPreviewModal() {
  console.log('🔍 [Index] 关闭 OCR 预览弹窗')

  this.showOcrPreviewModal = false

  try {
    if (this.$refs.ocrPreviewPopup) {
      this.$refs.ocrPreviewPopup.close()
      console.log('✅ [Index] OCR 弹窗已关闭')
    }
  } catch (e) {
    console.error('❌ [Index] 关闭 OCR 弹窗失败:', e)
  }
}
```

#### 1.3 CSS 层级规范

**修改位置：** `<style lang="scss" scoped>` 部分

```scss
// 全局加载遮罩层 - 最高层级
.page-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000; // 全局加载层级：10000+
  backdrop-filter: blur(2px);
}

// uni-popup 弹窗层级
::v-deep .uni-popup {
  z-index: 9000; // 弹窗层级：9000-9999

  .uni-popup__mask {
    background-color: rgba(44, 62, 80, 0.4);
    backdrop-filter: blur(3px);
    z-index: 9000; // 遮罩层
  }

  .uni-popup__wrapper {
    position: fixed;
    z-index: 9001; // 弹窗内容层级
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

// 订单悬浮层
.order-tooltip {
  position: fixed;
  z-index: 7000; // 悬浮提示层级：7000-7999
  pointer-events: auto;
  transform: translate(-50%, -100%);
}

// 上下文菜单
.context-menu {
  position: fixed;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  z-index: 6000; // 右键菜单层级：6000-6999
  min-width: 120px;
  padding: 6px 0;
}

// 日历选择器
.calendar-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 5000; // 日历层级：5000-5999
  padding: 12px;
}
```

### 2. ocr-preview.vue 改进

#### 2.1 下拉菜单互斥逻辑优化

**当前实现：** 每个 toggle 方法中手动关闭其他下拉

**改进方案：** 统一的下拉菜单管理

```javascript
// 添加统一的下拉菜单关闭方法
closeAllDropdowns() {
  console.log('🔍 [OCR] 关闭所有下拉菜单')
  this.showOrdFromSelect = false
  this.showPayTypeSelect = false
  this.showSpecSelect = false
},

// 优化 toggle 方法
toggleOrdFromSelect() {
  console.log('🔍 [OCR] 切换订单来源下拉')
  const newState = !this.showOrdFromSelect
  this.closeAllDropdowns()
  this.showOrdFromSelect = newState
  console.log('✅ [OCR] 订单来源下拉状态:', this.showOrdFromSelect)
},

togglePayTypeSelect() {
  console.log('🔍 [OCR] 切换付款方式下拉')
  const newState = !this.showPayTypeSelect
  this.closeAllDropdowns()
  this.showPayTypeSelect = newState
  console.log('✅ [OCR] 付款方式下拉状态:', this.showPayTypeSelect)
},

toggleSpecSelect() {
  console.log('🔍 [OCR] 切换房间规格下拉')
  const newState = !this.showSpecSelect
  this.closeAllDropdowns()
  this.showSpecSelect = newState
  console.log('✅ [OCR] 房间规格下拉状态:', this.showSpecSelect)
},
```

#### 2.2 组件关闭时清理状态

```javascript
// 在 goBack 方法中添加状态清理
goBack() {
  console.log('🔍 [OCR] 关闭 OCR 预览组件')

  // 关闭所有下拉菜单
  this.closeAllDropdowns()

  // 触发父组件的关闭事件
  this.$emit('close')

  console.log('✅ [OCR] OCR 预览组件已关闭')
},
```

#### 2.3 CSS 层级规范

**修改位置：** `<style lang="scss" scoped>` 部分

```scss
// OCR 预览容器
.ocr-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  position: relative;
  z-index: 1; // 基础层级
}

// 下拉菜单容器
.select-dropdown,
.select-dropdown-spec {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9500; // 弹窗内下拉菜单层级：9500
  max-height: 300px;
  overflow-y: auto;
  margin-top: 4px;
}

// 自定义选择器
.custom-select {
  position: relative;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: #409eff;
  }
}

// 选择器包装器
.select-wrapper {
  position: relative;
  z-index: 1; // 基础层级
}
```

#### 2.4 添加全局点击关闭下拉菜单

```javascript
mounted() {
  // 监听全局点击事件，关闭下拉菜单
  document.addEventListener('click', this.handleGlobalClick)

  // 其他初始化逻辑...
},

beforeDestroy() {
  // 移除全局点击监听
  document.removeEventListener('click', this.handleGlobalClick)
},

methods: {
  // 全局点击处理
  handleGlobalClick(e) {
    // 如果点击的不是下拉菜单相关元素，关闭所有下拉
    const target = e.target
    const isSelectClick = target.closest('.custom-select') ||
                          target.closest('.select-dropdown') ||
                          target.closest('.select-dropdown-spec')

    if (!isSelectClick) {
      this.closeAllDropdowns()
    }
  },

  // ... 其他方法
}
```

## Data Flow

### 弹窗打开流程

```
用户点击 Header 中的 OCR 按钮
    ↓
FangtaiNavHeader 触发 @open-ocr-preview 事件
    ↓
index.vue 接收事件，调用 openOcrPreviewFromHeader()
    ↓
清理冲突状态：
  - showContextMenu = false
  - showOrderTooltip = false
  - showCalendar = false
  - closeLoadingOverlay()
  - 清理 tooltipTimer
    ↓
设置弹窗状态：
  - showOcrPreviewModal = true
    ↓
$nextTick 后打开弹窗：
  - this.$refs.ocrPreviewPopup.open()
    ↓
OCR 预览弹窗显示（z-index: 9001）
```

### 下拉菜单交互流程

```
用户点击下拉选择器
    ↓
调用对应的 toggle 方法
    ↓
closeAllDropdowns() 关闭所有下拉
    ↓
设置当前下拉状态为 true
    ↓
下拉菜单显示（z-index: 9500）
    ↓
用户选择选项或点击其他区域
    ↓
关闭下拉菜单
```

### 弹窗关闭流程

```
用户点击关闭按钮
    ↓
ocr-preview.vue 调用 goBack()
    ↓
closeAllDropdowns() 关闭所有下拉
    ↓
触发 @close 事件
    ↓
index.vue 接收事件，调用 closeOcrPreviewModal()
    ↓
设置状态：
  - showOcrPreviewModal = false
    ↓
关闭弹窗：
  - this.$refs.ocrPreviewPopup.close()
```

## Error Handling

### 1. 弹窗引用不存在

**场景：** `this.$refs.ocrPreviewPopup` 为 undefined

**处理：**

```javascript
if (this.$refs.ocrPreviewPopup) {
  this.$refs.ocrPreviewPopup.open()
} else {
  console.error('❌ [Index] ocrPreviewPopup ref 不存在')
  // 可选：显示用户友好的错误提示
  uni.showToast({
    title: '弹窗打开失败，请刷新页面重试',
    icon: 'none',
  })
}
```

### 2. 弹窗打开/关闭异常

**场景：** uni-popup 组件方法调用失败

**处理：**

```javascript
try {
  this.$refs.ocrPreviewPopup.open()
  console.log('✅ [Index] OCR 弹窗已打开')
} catch (e) {
  console.error('❌ [Index] 打开 OCR 弹窗失败:', e)
  // 可选：回退方案
  this.showOcrPreviewModal = false
}
```

### 3. 状态清理失败

**场景：** 清理状态时某个操作失败

**处理：**

```javascript
try {
  this.closeLoadingOverlay()
} catch (e) {
  console.error('❌ [Index] 关闭加载遮罩失败:', e)
  // 继续执行其他清理操作，不中断流程
}
```

## Performance Considerations

### 1. 避免频繁的 DOM 操作

- 使用 `v-if` 控制弹窗显示，而不是 `v-show`
- 下拉菜单使用 `v-if` 条件渲染，未展开时不渲染 DOM

### 2. 事件监听优化

- 全局点击事件使用事件委托
- 组件销毁时及时移除事件监听器

### 3. 状态更新批处理

- 使用 `$nextTick` 确保 DOM 更新完成后再操作
- 避免在同一帧内多次修改同一状态

### 4. 日志输出控制

- 生产环境可通过配置关闭调试日志
- 使用条件编译或环境变量控制日志输出

```javascript
const DEBUG = process.env.NODE_ENV === 'development'

if (DEBUG) {
  console.log('🔍 [Index] 打开 OCR 预览弹窗')
}
```

## Testing Strategy

### 1. 单元测试

- 测试 `openOcrPreviewFromHeader` 方法是否正确清理状态
- 测试 `closeAllDropdowns` 方法是否关闭所有下拉
- 测试状态变化是否触发正确的 UI 更新

### 2. 集成测试

- 测试从 Header 打开 OCR 弹窗的完整流程
- 测试弹窗内下拉菜单的交互
- 测试弹窗关闭后状态是否正确恢复

### 3. 手动测试场景

#### 场景 1：基本打开关闭

1. 点击 Header 中的 OCR 按钮
2. 验证 OCR 弹窗正确显示在最上层
3. 点击关闭按钮
4. 验证弹窗正确关闭

#### 场景 2：下拉菜单交互

1. 打开 OCR 弹窗
2. 点击"订单来源"下拉
3. 验证下拉菜单显示在输入框下方
4. 点击"付款方式"下拉
5. 验证"订单来源"下拉自动关闭
6. 验证"付款方式"下拉正确显示

#### 场景 3：层级冲突测试

1. 打开日历选择器
2. 点击 Header 中的 OCR 按钮
3. 验证日历选择器自动关闭
4. 验证 OCR 弹窗正确显示

#### 场景 4：多个弹窗切换

1. 打开 OCR 弹窗
2. 关闭 OCR 弹窗
3. 右键点击房间格子，打开上下文菜单
4. 验证上下文菜单正确显示
5. 再次打开 OCR 弹窗
6. 验证上下文菜单自动关闭

#### 场景 5：订单悬浮层冲突

1. 鼠标悬停在订单格子上，显示订单悬浮层
2. 点击 Header 中的 OCR 按钮
3. 验证订单悬浮层自动关闭
4. 验证 OCR 弹窗正确显示

## Security Considerations

本次修改主要涉及 UI 层级和状态管理，不涉及安全敏感操作。但需要注意：

1. **XSS 防护：** 确保所有用户输入都经过适当的转义和验证
2. **事件监听清理：** 防止内存泄漏，确保组件销毁时移除所有事件监听器
3. **状态一致性：** 确保状态变化不会导致意外的 UI 行为

## Deployment Plan

### 阶段 1：代码修改（预计 1 小时）

1. 修改 `index.vue` 的 `openOcrPreviewFromHeader` 方法
2. 修改 `index.vue` 的 CSS z-index 层级
3. 修改 `ocr-preview.vue` 的下拉菜单逻辑
4. 修改 `ocr-preview.vue` 的 CSS z-index 层级

### 阶段 2：本地测试（预计 30 分钟）

1. 执行所有手动测试场景
2. 验证不同浏览器的兼容性
3. 验证移动端显示效果

### 阶段 3：部署上线（预计 15 分钟）

1. 提交代码到版本控制系统
2. 部署到测试环境
3. 执行冒烟测试
4. 部署到生产环境

### 阶段 4：监控观察（持续 1 周）

1. 监控用户反馈
2. 检查错误日志
3. 收集性能数据

## Rollback Plan

如果部署后发现严重问题，执行以下回滚步骤：

1. **立即回滚：** 恢复到上一个稳定版本
2. **问题分析：** 分析日志和用户反馈，定位问题原因
3. **修复方案：** 制定修复方案并在测试环境验证
4. **重新部署：** 修复后重新部署

## Future Enhancements

### 1. 弹窗管理器

创建一个统一的弹窗管理器，集中管理所有弹窗的打开、关闭和层级：

```javascript
// utils/modal-manager.js
class ModalManager {
  constructor() {
    this.modals = []
    this.zIndexBase = 9000
  }

  open(modalName) {
    this.closeAll()
    this.modals.push({
      name: modalName,
      zIndex: this.zIndexBase + this.modals.length,
    })
  }

  close(modalName) {
    this.modals = this.modals.filter((m) => m.name !== modalName)
  }

  closeAll() {
    this.modals = []
  }

  getZIndex(modalName) {
    const modal = this.modals.find((m) => m.name === modalName)
    return modal ? modal.zIndex : this.zIndexBase
  }
}

export default new ModalManager()
```

### 2. 响应式层级调整

根据屏幕尺寸动态调整弹窗大小和位置：

```javascript
computed: {
  modalStyle() {
    const width = window.innerWidth
    const height = window.innerHeight

    return {
      width: width < 1200 ? '98vw' : '1167px',
      height: height < 800 ? '92vh' : '92vh',
      maxWidth: '98vw',
      maxHeight: '92vh'
    }
  }
}
```

### 3. 键盘快捷键支持

添加键盘快捷键支持，提升用户体验：

```javascript
mounted() {
  document.addEventListener('keydown', this.handleKeydown)
},

methods: {
  handleKeydown(e) {
    // ESC 关闭弹窗
    if (e.key === 'Escape' && this.showOcrPreviewModal) {
      this.closeOcrPreviewModal()
    }

    // Ctrl+V 粘贴剪贴板图片
    if (e.ctrlKey && e.key === 'v' && this.showOcrPreviewModal) {
      // 触发粘贴逻辑
    }
  }
}
```

### 4. 动画优化

添加流畅的打开/关闭动画：

```scss
.uni-popup {
  transition: opacity 0.3s ease;

  &.show {
    opacity: 1;
  }

  &.hide {
    opacity: 0;
  }
}

.select-dropdown {
  animation: slideDown 0.2s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

## Conclusion

本设计文档提供了完整的技术方案来解决 OCR 预览弹窗的层级混乱问题。通过建立清晰的 z-index 层级体系、优化状态管理机制、改进弹窗打开流程，确保用户能够正常使用 OCR 功能。

关键改进点：

1. **统一的 z-index 层级规范** - 避免层级冲突
2. **完善的状态清理机制** - 确保弹窗打开前清理所有冲突状态
3. **优化的下拉菜单管理** - 确保下拉菜单正确显示
4. **详细的调试日志** - 便于问题诊断
5. **完善的错误处理** - 提升系统稳定性

下一步将根据本设计文档创建详细的任务列表，并逐步实施修复方案。
