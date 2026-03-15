# OCR 从 index 页面跳转到 new-order 功能说明

## 功能概述

实现了从 `index.vue` 页面打开 OCR 预览，识别完成后自动打开 `new-order.vue` 页面并填充表单的功能。

## 实现方案

### 1. 修改 `index.vue`

#### 1.1 添加 OCR 数据字段

在 `newOrderModalParams` 中添加 `ocrData` 字段：

```javascript
newOrderModalParams: {
  cells: [],
  startDate: '',
  endDate: '',
  ocrData: null, // 新增：OCR 识别数据
}
```

#### 1.2 实现 OCR 成功回调

修改 `handleOcrPreviewSuccess` 方法，调用新方法打开订单弹窗：

```javascript
handleOcrPreviewSuccess(ocrData) {
  console.log('[Index] OCR 识别成功，数据:', ocrData)
  this.closeOcrPreviewModal()

  // 打开新增订单弹窗并传递 OCR 数据
  this.openNewOrderModalWithOcrData(ocrData)
}
```

#### 1.3 新增方法：使用 OCR 数据打开订单弹窗

```javascript
openNewOrderModalWithOcrData(ocrData) {
  console.log('[Index] 使用 OCR 数据打开新增订单弹窗')

  this.newOrderModalParams = {
    cells: [],
    startDate: '',
    endDate: '',
    ocrData: ocrData, // 传递 OCR 数据
  }

  this.showNewOrderModal = true

  this.$nextTick(() => {
    try {
      if (this.$refs.newOrderPopup) {
        this.$refs.newOrderPopup.open()
      }
    } catch (e) {
      console.error('[Index] 打开新增订单弹窗失败:', e)
    }
  })
}
```

#### 1.4 更新 NewOrder 组件绑定

在模板中添加 `ocrData` 属性绑定：

```vue
<NewOrder
  :isModal="true"
  :initialCells="newOrderModalParams.cells"
  :startDate="newOrderModalParams.startDate"
  :endDate="newOrderModalParams.endDate"
  :ocrData="newOrderModalParams.ocrData"
  @close="closeNewOrderModal"
  @success="handleNewOrderSuccess"
/>
```

### 2. 修改 `new-order.vue`

#### 2.1 添加 ocrData prop

```javascript
props: {
  isModal: { type: Boolean, default: false },
  initialCells: { type: Array, default: () => [] },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  ocrData: { type: Object, default: null }, // 新增
}
```

#### 2.2 修改 initFromProps 方法

在页面初始化完成后处理 OCR 数据：

```javascript
initFromProps() {
  try {
    if (!this.checkLoginStatus()) return

    this.initialSelectedCells = Array.isArray(this.initialCells)
      ? JSON.parse(JSON.stringify(this.initialCells))
      : []

    if (this.startDate && this.endDate) {
      this.dateRangeParams = {
        startDate: this.startDate,
        endDate: this.endDate,
      }
    }

    // 页面初始化完成后，如果有 OCR 数据，则填充表单
    this.initPageData().then(() => {
      if (this.ocrData) {
        console.log('[NewOrder] 检测到 OCR 数据，开始填充表单')
        this.handleOcrSuccess(this.ocrData)
      }
    })
  } catch (e) {
    /* 忽略异常 */
  }
}
```

## 工作流程

1. 用户在 `index.vue` 页面点击 "OTA 截图识别" 按钮
2. 打开 `ocr-preview.vue` 弹窗
3. 用户上传图片并识别
4. 用户确认识别结果，点击 "确认并创建订单"
5. `ocr-preview.vue` 触发 `@success` 事件，传递 OCR 数据
6. `index.vue` 的 `handleOcrPreviewSuccess` 接收数据
7. 关闭 OCR 预览弹窗
8. 调用 `openNewOrderModalWithOcrData` 打开新增订单弹窗
9. `new-order.vue` 接收 `ocrData` prop
10. 页面初始化完成后，调用 `handleOcrSuccess` 填充表单
11. 用户可以继续编辑并提交订单

## 数据流

```
ocr-preview.vue (确认结果)
  ↓ @success 事件
index.vue (handleOcrPreviewSuccess)
  ↓ 设置 newOrderModalParams.ocrData
index.vue (openNewOrderModalWithOcrData)
  ↓ 打开弹窗
new-order.vue (接收 ocrData prop)
  ↓ initFromProps → initPageData
new-order.vue (handleOcrSuccess)
  ↓ 填充表单
用户编辑并提交
```

## 测试步骤

1. 打开 `index.vue` 页面
2. 点击顶部导航栏的 "OTA 截图识别" 按钮
3. 上传携程订单截图
4. 点击 "开始识别"
5. 确认识别结果，点击 "确认并创建订单"
6. 验证：
   - OCR 预览弹窗关闭
   - 新增订单弹窗打开
   - 表单自动填充了 OCR 识别的数据（姓名、电话、订单来源、付款方式、房间信息、日期、价格等）
7. 继续编辑订单信息并提交

## 注意事项

1. OCR 数据只在从 `index.vue` 打开时传递，从房间格子或 Header 打开时 `ocrData` 为 `null`
2. `handleOcrSuccess` 方法会在页面初始化完成后才执行，确保房间列表等数据已加载
3. OCR 数据的格式与从 `new-order.vue` 内部打开 OCR 时相同，复用了现有的 `handleOcrSuccess` 方法
