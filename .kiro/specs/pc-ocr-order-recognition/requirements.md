# Requirements Document

## Introduction

本需求文档描述了 PC 端 H5 网页版的 OTA 订单截图识别功能的改进需求。该功能允许用户通过上传或粘贴 OTA 平台（携程、美团等）的订单截图，自动识别订单信息并快速创建预订。本次改进重点优化识别结果的展示方式、房型匹配、客人姓名识别、价格计算准确性、付款方式默认值、界面布局和滚动条支持。

## Glossary

- **OTA**: Online Travel Agency，在线旅游代理平台（如携程、美团、飞猪等）
- **OCR**: Optical Character Recognition，光学字符识别技术
- **房态页**: 显示酒店房间状态和预订情况的页面（index.vue）
- **新增预订页**: 用于创建新订单的页面（new-order.vue）
- **OCR 预览页**: 显示 OCR 识别结果并允许用户确认修改的页面（ocr-preview.vue）
- **房型匹配**: 将 OCR 识别出的房型名称与数据库中的房型规格进行关联
- **匹配偏好**: 系统记住用户的房型匹配选择，下次自动应用
- **uni-popup**: uniapp 的弹窗组件，用于在当前页面上层显示模态窗口，通过 ref 引用控制打开/关闭
- **弹窗打开方式**: 在父组件模板中定义 `<uni-popup ref="xxx">` 容器，内嵌子组件，通过 `this.$refs.xxx.open()` 打开
- **hotel_room_spec**: 数据库中存储酒店房型规格的表
- **hotel_room**: 数据库中存储酒店房间信息的表，包含 room_number（房间号）字段
- **pianhao_str**: hotel_room_spec 表中存储房型匹配偏好的字段
- **内容块**: OCR 识别结果以可选择的区块形式展示，用户可点击选择需要的信息
- **combox**: 下拉选择框组件，用于选择枚举值

## Requirements

### Requirement 1

**User Story:** 作为酒店前台操作员，我希望在导航栏快速访问新增房态功能，以便快速创建新订单。

#### Acceptance Criteria

1. WHEN 用户查看导航栏 THEN 系统 SHALL 在记账按钮旁边显示"新增房态"按钮
2. WHEN 用户点击"新增房态"按钮 THEN 系统 SHALL 通过 `this.$refs.newOrderPopup.open()` 打开新增预订弹窗
3. WHEN 新增预订页面打开 THEN 系统 SHALL 使用 uni-popup 组件以 type="center" 方式显示，保持当前页面状态
4. WHEN 新增预订弹窗显示 THEN 系统 SHALL 在弹窗容器内渲染 new-order.vue 组件并传递 isModal="true" 属性

### Requirement 2

**User Story:** 作为酒店前台操作员，我希望在新增预订页面使用 OCR 识别功能，以便快速录入 OTA 订单信息。

#### Acceptance Criteria

1. WHEN 用户查看新增预订页面 THEN 系统 SHALL 在确认预约按钮左侧显示"OTA 截图添加预约"按钮，两按钮间距至少 20px
2. WHEN 用户点击"OTA 截图添加预约"按钮 THEN 系统 SHALL 通过 `this.$refs.ocrPreviewPopup.open()` 打开 OCR 预览弹窗
3. WHEN OCR 预览弹窗打开 THEN 系统 SHALL 使用 uni-popup 组件以 type="center" 方式显示
4. WHEN OCR 预览弹窗显示 THEN 系统 SHALL 在弹窗容器内渲染 ocr-preview.vue 组件并传递 isModal="true" 属性
5. WHEN OCR 预览页面显示 THEN 系统 SHALL 提供携程和美团两个平台的 Tab 页选项

### Requirement 3

**User Story:** 作为酒店前台操作员，我希望通过多种方式上传订单截图，以便灵活使用 OCR 功能。

#### Acceptance Criteria

1. WHEN 用户打开 OCR 预览页面 THEN 系统 SHALL 自动尝试读取系统剪贴板中的图片
2. WHEN 剪贴板中存在图片 THEN 系统 SHALL 自动显示该图片的预览
3. WHEN 用户点击"上传截图"按钮 THEN 系统 SHALL 打开文件选择对话框
4. WHEN 用户选择图片文件 THEN 系统 SHALL 显示所选图片的预览
5. WHEN 用户上传或粘贴图片 THEN 系统 SHALL 验证图片格式为 JPEG 或 PNG

### Requirement 4

**User Story:** 作为酒店前台操作员，我希望 OCR 识别结果以可选择的内容块形式展示，以便我可以灵活选择需要的信息。

#### Acceptance Criteria

1. WHEN 用户上传订单截图 THEN 系统 SHALL 调用 ocr-manage-pc 云函数进行识别
2. WHEN OCR 识别完成 THEN 系统 SHALL 提取客人姓名、联系号码、入住日期、离店日期、房型名称、每日价格、订单来源、付款方式等字段
3. WHEN OCR 识别失败 THEN 系统 SHALL 显示错误提示并允许用户重新上传
4. WHEN OCR 识别成功 THEN 系统 SHALL 将每个识别字段以独立的可点击内容块形式展示
5. WHEN 用户点击某个内容块 THEN 系统 SHALL 高亮该内容块并将其值填充到对应的表单字段
6. WHEN 用户未点击内容块 THEN 系统 SHALL 不自动填充该字段，保持表单字段为空或默认值

### Requirement 5

**User Story:** 作为酒店前台操作员，我希望系统准确识别客人姓名，以便快速完成订单录入。

#### Acceptance Criteria

1. WHEN OCR 识别订单截图 THEN 系统 SHALL 优先识别图片中明确标注为"客人姓名"或"姓名"的字段
2. WHEN 识别到客人姓名字段 THEN 系统 SHALL 提取该字段的文本值作为客人姓名
3. WHEN 客人姓名包含中文字符 THEN 系统 SHALL 正确识别并保留所有中文字符
4. WHEN 客人姓名识别成功 THEN 系统 SHALL 在内容块中显示识别出的姓名
5. WHEN 客人姓名识别失败或置信度低 THEN 系统 SHALL 在内容块中显示"未识别"并允许用户手动输入

### Requirement 6

**User Story:** 作为酒店前台操作员，我希望系统准确识别和计算间夜价格，以便确保订单金额正确。

#### Acceptance Criteria

1. WHEN OCR 识别订单截图 THEN 系统 SHALL 识别图片中标注的每日价格明细
2. WHEN 识别到每日价格 THEN 系统 SHALL 将每日价格与对应日期关联
3. WHEN 识别到总价 THEN 系统 SHALL 使用总价验证每日价格的准确性
4. WHEN 每日价格总和与总价不一致 THEN 系统 SHALL 根据总价和天数计算缺失日期的价格
5. WHEN 所有日期的价格都已识别 THEN 系统 SHALL 验证价格总和是否等于总价
6. WHEN 价格验证失败 THEN 系统 SHALL 在内容块中标注价格异常并允许用户手动调整

### Requirement 7

**User Story:** 作为酒店前台操作员，我希望系统自动匹配房型并绑定到正确的数据库字段，以便快速完成房间分配。

#### Acceptance Criteria

1. WHEN OCR 识别出房型名称 THEN 系统 SHALL 查询 hotel_room_spec 表中的 pianhao_str 字段
2. WHEN pianhao_str 字段包含该房型名称 THEN 系统 SHALL 自动选中对应的房型规格
3. WHEN pianhao_str 字段不包含该房型名称 THEN 系统 SHALL 显示所有可用房型供用户选择
4. WHEN 用户手动选择房型规格 THEN 系统 SHALL 更新该规格的 pianhao_str 字段，将新房型名称添加到最前面
5. WHEN 房型匹配成功 THEN 系统 SHALL 将匹配结果绑定到 hotel_room 表的对应字段
6. WHEN 保存匹配偏好 THEN 系统 SHALL 异步执行，不阻塞用户操作

### Requirement 8

**User Story:** 作为酒店前台操作员，我希望系统根据订单来源自动设置付款方式，以便减少手动选择操作。

#### Acceptance Criteria

1. WHEN OCR 识别出订单来源为 OTA 平台 THEN 系统 SHALL 自动将付款方式设置为"全额预付"
2. WHEN 付款方式字段显示 THEN 系统 SHALL 使用 combox 组件展示所有可选的付款方式枚举值
3. WHEN 用户查看付款方式选项 THEN 系统 SHALL 从 schema.json 中读取 fangtai_ord 表的 ord_pay_type 字段的枚举值
4. WHEN 用户需要修改付款方式 THEN 系统 SHALL 允许用户从下拉列表中选择其他付款方式
5. WHEN 订单来源不是 OTA 平台 THEN 系统 SHALL 不自动设置付款方式，保持字段为空

### Requirement 9

**User Story:** 作为酒店前台操作员，我希望 OCR 预览页面的按钮宽度合理，以便获得更好的视觉体验。

#### Acceptance Criteria

1. WHEN OCR 预览页面显示按钮 THEN 系统 SHALL 使用固定宽度而非窗口宽度
2. WHEN 按钮宽度设置 THEN 系统 SHALL 确保按钮宽度在 120px 到 200px 之间
3. WHEN 多个按钮并排显示 THEN 系统 SHALL 在按钮之间保持至少 16px 的间距
4. WHEN 按钮文字较长 THEN 系统 SHALL 自动调整按钮宽度以适应文字长度
5. WHEN 按钮宽度调整 THEN 系统 SHALL 保持按钮的视觉一致性和对齐方式

### Requirement 10

**User Story:** 作为酒店前台操作员，我希望 OCR 预览页面支持滚动，以便查看所有识别结果和操作按钮。

#### Acceptance Criteria

1. WHEN OCR 预览页面内容超出可视区域 THEN 系统 SHALL 显示垂直滚动条
2. WHEN 用户滚动页面 THEN 系统 SHALL 平滑滚动并显示所有内容
3. WHEN 滚动条样式设置 THEN 系统 SHALL 参考 op-order.vue 页面的滚动条实现
4. WHEN 页面底部有操作按钮 THEN 系统 SHALL 确保用户可以滚动到底部看到所有按钮
5. WHEN 滚动条显示 THEN 系统 SHALL 使用与现有页面一致的滚动条样式

### Requirement 11

**User Story:** 作为酒店前台操作员，我希望能够修改 OCR 识别结果，以便纠正识别错误。

#### Acceptance Criteria

1. WHEN 用户查看识别结果 THEN 系统 SHALL 允许用户点击任意字段进行编辑
2. WHEN 用户修改字段值 THEN 系统 SHALL 实时更新预览显示
3. WHEN 用户修改每日价格 THEN 系统 SHALL 自动重新计算总价
4. WHEN 用户修改入住或离店日期 THEN 系统 SHALL 自动重新生成每日价格列表
5. WHEN 用户修改房型名称 THEN 系统 SHALL 重新触发房型匹配逻辑

### Requirement 12

**User Story:** 作为酒店前台操作员，我希望确认识别结果后快速创建订单，以便完成预订流程。

#### Acceptance Criteria

1. WHEN 用户点击"确认并创建订单"按钮 THEN 系统 SHALL 验证所有必填字段已填写
2. WHEN 必填字段缺失 THEN 系统 SHALL 显示错误提示并高亮缺失字段
3. WHEN 所有必填字段已填写 THEN 系统 SHALL 关闭 OCR 预览页面并将数据传递给新增预订页面
4. WHEN 数据传递完成 THEN 新增预订页面 SHALL 自动填充所有识别出的字段
5. WHEN 用户点击"取消"按钮 THEN 系统 SHALL 关闭 OCR 预览页面并丢弃识别结果

### Requirement 13

**User Story:** 作为系统管理员，我希望 OCR 功能使用独立的云函数，以便于维护和扩展。

#### Acceptance Criteria

1. WHEN 系统需要调用 OCR 服务 THEN 系统 SHALL 使用 ocr-manage-pc 云函数
2. WHEN ocr-manage-pc 云函数接收请求 THEN 云函数 SHALL 验证请求参数的完整性
3. WHEN 云函数调用 OCR 服务 THEN 云函数 SHALL 使用现有的 ocr_accounts 表中配置的账号
4. WHEN OCR 服务返回结果 THEN 云函数 SHALL 按照统一格式返回给前端
5. WHEN OCR 服务调用失败 THEN 云函数 SHALL 返回明确的错误信息和错误码

### Requirement 14

**User Story:** 作为酒店前台操作员，我希望 OCR 预览页面的样式与现有页面一致，以便获得统一的用户体验。

#### Acceptance Criteria

1. WHEN OCR 预览页面显示 THEN 系统 SHALL 使用与 new-order.vue 一致的颜色方案
2. WHEN 显示表单元素 THEN 系统 SHALL 使用与 index.vue 一致的输入框样式
3. WHEN 显示按钮 THEN 系统 SHALL 使用与 fangtai-report-index.vue 一致的按钮样式
4. WHEN 显示弹窗 THEN 系统 SHALL 使用 uni-popup 组件并保持与其他弹窗一致的动画效果
5. WHEN 页面布局 THEN 系统 SHALL 采用响应式设计，适配不同屏幕尺寸

### Requirement 15

**User Story:** 作为酒店前台操作员，我希望系统只实现携程平台的 OCR 识别，以便先验证功能可行性。

#### Acceptance Criteria

1. WHEN 用户打开 OCR 预览页面 THEN 系统 SHALL 显示携程和美团两个 Tab 页
2. WHEN 用户点击携程 Tab THEN 系统 SHALL 显示携程订单的 OCR 识别功能
3. WHEN 用户点击美团 Tab THEN 系统 SHALL 显示"功能开发中"的提示信息
4. WHEN 用户在携程 Tab 上传截图 THEN 系统 SHALL 使用携程订单的识别规则
5. WHEN 识别携程订单 THEN 系统 SHALL 自动设置订单来源为"携程"
