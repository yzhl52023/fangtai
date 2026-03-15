# 实施计划：OTA 截图全局访问

## 概述

让"OTA 截图添加预约"按钮在所有页面都能正常工作，通过将 OCR 弹窗集成到 `FangtaiNavHeader` 组件内部实现。

## 任务

- [x] 1. 修改 FangtaiNavHeader 组件

  - [x] 1.1 引入 OcrPreview 和 uniPopup 组件
  - [x] 1.2 添加 showOcrPreviewModal 数据字段
  - [x] 1.3 修改 handleOpenOcrPreview 方法，直接打开弹窗
  - [x] 1.4 添加 closeOcrPreviewModal 方法
  - [x] 1.5 添加 handleOcrPreviewSuccess 方法，处理识别成功后的跳转
  - [x] 1.6 在模板中添加 OCR 预览弹窗

- [ ] 2. 测试功能
  - [ ] 2.1 在房态页测试 OCR 功能（验证向后兼容性）
  - [ ] 2.2 在订单列表页测试 OCR 功能
  - [ ] 2.3 在报表页测试 OCR 功能
  - [ ] 2.4 在清扫页测试 OCR 功能
  - [ ] 2.5 在设置页测试 OCR 功能

## 注意事项

- 所有引用了 `FangtaiNavHeader` 的页面都会自动获得 OCR 功能
- 房态页（index.vue）的 `@open-ocr-preview` 事件监听器不再被触发，但不影响功能
- OCR 识别成功后会跳转到 `new-order` 页面，通过 URL 参数传递数据
