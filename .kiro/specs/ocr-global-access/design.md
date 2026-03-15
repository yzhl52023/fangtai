# 设计文档：OTA 截图全局访问

## 概述

将 OCR 预览弹窗集成到 `FangtaiNavHeader` 组件内部，使其在所有页面都能独立工作，无需父组件监听事件。

## 架构

### 当前实现（仅在 index.vue 有效）

```
FangtaiNavHeader (触发事件)
    ↓ $emit('open-ocr-preview')
index.vue (监听事件并打开弹窗)
    ↓ 打开 OcrPreview 弹窗
```

### 新设计（所有页面都有效）

```
FangtaiNavHeader (自己管理弹窗)
    ↓ 直接打开内部的 OcrPreview 弹窗
    ↓ OCR识别成功后
    ↓ 跳转到 new-order 页面并传递数据
```

## 组件设计

### FangtaiNavHeader 组件改动

**新增数据**:

```javascript
data() {
  return {
    // ... 现有数据
    showOcrPreviewModal: false,  // 控制OCR弹窗显示
  }
}
```

**修改方法**:

```javascript
methods: {
  // 修改：直接打开弹窗，不再触发事件
  handleOpenOcrPreview() {
    this.showOcrPreviewModal = true
    this.$nextTick(() => {
      this.$refs.ocrPreviewPopup?.open()
    })
  },

  // 新增：关闭OCR弹窗
  closeOcrPreviewModal() {
    this.$refs.ocrPreviewPopup?.close()
    this.showOcrPreviewModal = false
  },

  // 新增：OCR识别成功回调
  handleOcrPreviewSuccess(ocrData) {
    this.closeOcrPreviewModal()
    // 跳转到新增订单页面并传递OCR数据
    uni.navigateTo({
      url: '/pages/fangtai/new-order?fromOcr=true&ocrData=' + encodeURIComponent(JSON.stringify(ocrData))
    })
  }
}
```

**新增模板**:

```vue
<template>
  <view class="nav-root">
    <!-- 现有导航栏内容 -->
    <view class="nav-header">...</view>

    <!-- 现有记账本弹窗 -->
    <view v-if="showAccBook">...</view>

    <!-- 新增：OCR预览弹窗 -->
    <uni-popup
      ref="ocrPreviewPopup"
      type="center"
      :mask-click="false"
      v-if="showOcrPreviewModal"
    >
      <view
        style="width: 1167px; max-width: 98vw; height: 92vh; background: #fff; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;"
      >
        <view style="flex: 1; overflow: hidden; height: 100%;">
          <OcrPreview
            :isModal="true"
            @close="closeOcrPreviewModal"
            @success="handleOcrPreviewSuccess"
          />
        </view>
      </view>
    </uni-popup>
  </view>
</template>
```

**新增组件引入**:

```javascript
import OcrPreview from '@/pages/fangtai/ocr-preview.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'

export default {
  components: {
    uniDatetimePicker: () => import('...'),
    OcrPreview,
    uniPopup,
  },
}
```

### index.vue 改动（向后兼容）

保持现有代码不变，但 `@open-ocr-preview` 事件监听器将不再被触发（因为 FangtaiNavHeader 不再触发该事件）。

可选：移除 `@open-ocr-preview="openOcrPreviewFromHeader"` 监听器（清理代码）。

## 数据流

1. 用户在任意页面点击"OTA 截图添加预约"按钮
2. `FangtaiNavHeader.handleOpenOcrPreview()` 打开内部的 OCR 弹窗
3. 用户上传图片，OCR 识别完成
4. `OcrPreview` 组件触发 `@success` 事件，传递识别数据
5. `FangtaiNavHeader.handleOcrPreviewSuccess()` 接收数据
6. 跳转到 `new-order` 页面，通过 URL 参数传递 OCR 数据
7. `new-order` 页面接收参数并填充表单

## 错误处理

- OCR 识别失败：由 `OcrPreview` 组件内部处理，显示错误提示
- 网络错误：由 `OcrPreview` 组件内部处理
- 跳转失败：使用 `uni.navigateTo` 的失败回调显示提示

## 测试策略

### 单元测试

- 测试 `handleOpenOcrPreview` 方法能正确打开弹窗
- 测试 `closeOcrPreviewModal` 方法能正确关闭弹窗
- 测试 `handleOcrPreviewSuccess` 方法能正确跳转并传递数据

### 集成测试

- 在房态页测试 OCR 功能（向后兼容性）
- 在订单列表页测试 OCR 功能
- 在报表页测试 OCR 功能
- 在清扫页测试 OCR 功能
- 在设置页测试 OCR 功能

## 正确性属性

_属性是关于系统行为的形式化陈述，应该在所有有效执行中保持为真。_

### Property 1: OCR 按钮全局可用性

*对于任何*包含 `FangtaiNavHeader` 组件的页面，点击"OTA 截图添加预约"按钮应该打开 OCR 预览弹窗。
**验证：需求 1.1**

### Property 2: OCR 数据传递完整性

*对于任何*成功的 OCR 识别结果，传递到 `new-order` 页面的数据应该与识别结果完全一致。
**验证：需求 1.2**

### Property 3: 向后兼容性

*对于*房态页（index.vue），OCR 功能的行为应该与修改前保持一致。
**验证：需求 1.3**
