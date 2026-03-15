# Design Document

## Overview

本设计文档描述了 PC 端 H5 网页版 OTA 订单截图识别功能的改进设计。该功能通过 OCR 技术自动识别订单截图中的信息，并以可选择的内容块形式展示给用户，用户可以灵活选择需要的信息来快速创建订单。

### 核心改进点

1. **内容块选择机制** - 识别结果以可点击的内容块形式展示，用户主动选择需要的信息
2. **房型智能匹配** - 自动匹配房型并绑定到 hotel_room 表的正确字段
3. **客人姓名准确识别** - 优先识别图片中明确标注的客人姓名字段
4. **间夜价格精确计算** - 根据每日价格和总价进行验证和计算
5. **付款方式智能默认** - OTA 平台订单自动设置为"全额预付"
6. **界面优化** - 合理的按钮宽度和滚动条支持

## Architecture

### 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层 (Vue.js)                        │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ index.vue    │  │ new-order.vue│  │ocr-preview.vue│     │
│  │ (房态页)     │  │ (新增预订)   │  │ (OCR预览)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
├────────────────────────────┼─────────────────────────────────┤
│                     云函数层 (uniCloud)                       │
├────────────────────────────┼─────────────────────────────────┤
│                   ┌────────▼────────┐                        │
│                   │ ocr-manage-pc   │                        │
│                   │   云函数         │                        │
│                   └────────┬────────┘                        │
│                            │                                 │
│         ┌──────────────────┼──────────────────┐             │
│         │                  │                  │             │
│  ┌──────▼──────┐  ┌────────▼────────┐  ┌─────▼─────┐      │
│  │ 百度 OCR API │  │ 阿里云 OCR API  │  │ 字段提取  │      │
│  └─────────────┘  └─────────────────┘  └───────────┘      │
├─────────────────────────────────────────────────────────────┤
│                      数据库层 (MongoDB)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ ocr_accounts │  │hotel_room_spec│  │ fangtai_ord  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │ hotel_room   │  │ ocr_templates│                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

### 数据流

1. **图片上传流程**

   ```
   用户 → 粘贴/上传图片 → ocr-preview.vue → 显示预览
   ```

2. **OCR 识别流程**

   ```
   ocr-preview.vue → ocr-manage-pc 云函数 → OCR API → 返回识别结果
   ```

3. **内容块选择流程**

   ```
   识别结果 → 渲染内容块 → 用户点击选择 → 填充表单字段
   ```

4. **订单创建流程**
   ```
   确认结果 → 传递数据 → new-order.vue → 自动填充 → 创建订单
   ```

## Components and Interfaces

### 前端组件

#### 1. ocr-preview.vue (OCR 预览页面)

**职责**:

- 图片上传和预览
- 调用 OCR 识别
- 展示识别结果为可选择的内容块
- 处理用户选择和表单填充
- 数据验证和传递

**主要方法**:

```javascript
// 读取剪贴板
async readClipboard()

// 手动上传图片
uploadImage()

// 处理粘贴事件 (Ctrl+V)
handlePaste(event)

// 移除图片
removeImage(index)

// 开始识别
async startRecognize()

// 渲染内容块
renderContentBlocks(ocrResult)

// 处理内容块点击
handleBlockClick(field, value)

// 验证表单
validateForm()

// 确认结果
confirmResult()

// 重置表单
resetForm()
```

**数据结构**:

```javascript
{
  currentTab: 'ctrip',  // 当前 Tab
  uploadedImages: [],   // 上传的图片数组
  ocrResult: {          // OCR 识别结果
    extractedFields: {}, // 提取的字段
    contentBlocks: []    // 内容块数组
  },
  selectedBlocks: {},   // 用户选择的内容块
  formData: {}          // 表单数据
}
```

#### 2. new-order.vue (新增预订页面)

**职责**:

- 接收 OCR 识别结果
- 自动填充表单字段
- 处理订单创建

**接口**:

```javascript
// 接收 OCR 数据
@success="handleOcrSuccess"

// OCR 数据结构
{
  tenant_name: string,
  phone_no: string,
  ord_from: string,
  ord_pay_type: string,
  rooms: [{
    room_name: string,
    check_in_date: string,
    check_out_date: string,
    daily_prices: object
  }]
}
```

### 云函数接口

#### ocr-manage-pc 云函数

**请求参数**:

```javascript
{
  action: 'recognize',
  data: {
    images: string[],      // Base64 图片数组
    hotel_id: string,      // 酒店 ID
    template_id?: string   // 可选模板 ID
  }
}
```

**响应数据**:

```javascript
{
  code: 0,
  message: '识别成功',
  data: {
    extractedFields: {
      tenant_name: [{ value, confidence, imageIndex }],
      phone_no: [{ value, confidence, imageIndex }],
      ord_from: [{ value, confidence, imageIndex }],
      ord_pay_type: [{ value, confidence, imageIndex }],
      check_in_date: [{ value, confidence, imageIndex }],
      check_out_date: [{ value, confidence, imageIndex }],
      room_name: [{ value, confidence, imageIndex }],
      daily_prices: [{ value, confidence, imageIndex }],
      total_price: [{ value, confidence, imageIndex }]
    }
  }
}
```

## Data Models

### 内容块数据模型

```javascript
{
  id: string,           // 唯一标识
  field: string,        // 字段名称
  label: string,        // 显示标签
  value: any,           // 字段值
  confidence: number,   // 置信度 (0-1)
  selected: boolean,    // 是否被选中
  imageIndex: number,   // 来源图片索引
  type: string          // 字段类型: text|date|price|enum
}
```

### OCR 识别结果模型

```javascript
{
  extractedFields: {
    [fieldName]: [{
      value: any,
      confidence: number,
      imageIndex: number
    }]
  },
  contentBlocks: ContentBlock[],
  stats: {
    total: number,
    success: number,
    fail: number
  }
}
```

### 房型匹配模型

```javascript
{
  hotel_room_spec_id: string,  // 房型规格 ID
  hotel_spec_name: string,     // 房型名称
  pianhao_str: string,         // 匹配偏好字符串
  matched: boolean,            // 是否匹配成功
  confidence: number           // 匹配置信度
}
```

### 每日价格模型

```javascript
{
  [date: string]: number  // 日期 -> 价格映射
  // 例如: { '2024-12-15': 299, '2024-12-16': 299 }
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: OCR 字段提取完整性

_For any_ OCR 识别结果，系统应该提取所有必需的字段（客人姓名、联系号码、入住日期、离店日期、房型名称、每日价格、订单来源、付款方式）
**Validates: Requirements 4.2**

### Property 2: 内容块渲染一致性

_For any_ 成功的 OCR 识别结果，每个识别字段应该被渲染为一个独立的可点击内容块
**Validates: Requirements 4.4**

### Property 3: 内容块选择行为

_For any_ 内容块，当用户点击时，该内容块应该被高亮显示，并且其值应该被填充到对应的表单字段
**Validates: Requirements 4.5**

### Property 4: 未选择字段默认状态

_For any_ 未被点击的内容块，对应的表单字段应该保持为空或默认值
**Validates: Requirements 4.6**

### Property 5: 客人姓名提取准确性

_For any_ 包含明确标注的客人姓名字段的 OCR 结果，系统应该正确提取该字段的文本值
**Validates: Requirements 5.2**

### Property 6: 客人姓名显示

_For any_ 成功识别的客人姓名，系统应该在内容块中显示该姓名
**Validates: Requirements 5.4**

### Property 7: 每日价格提取

_For any_ 订单截图，系统应该识别并提取图片中标注的每日价格明细
**Validates: Requirements 6.1**

### Property 8: 价格日期关联

_For any_ 识别到的每日价格，系统应该将价格与对应的日期正确关联
**Validates: Requirements 6.2**

### Property 9: 价格验证

_For any_ 识别到的总价和每日价格，系统应该使用总价验证每日价格的准确性
**Validates: Requirements 6.3**

### Property 10: 价格计算

_For any_ 每日价格总和与总价不一致的情况，系统应该根据总价和天数计算缺失日期的价格
**Validates: Requirements 6.4**

### Property 11: 价格总和验证

_For any_ 完整的每日价格数据，价格总和应该等于总价（允许 1 元误差）
**Validates: Requirements 6.5**

### Property 12: 房型数据库查询

_For any_ 识别出的房型名称，系统应该查询 hotel_room_spec 表中的 pianhao_str 字段
**Validates: Requirements 7.1**

### Property 13: 房型自动选择

_For any_ pianhao_str 字段包含的房型名称，系统应该自动选中对应的房型规格
**Validates: Requirements 7.2**

### Property 14: 房型偏好学习

_For any_ 用户手动选择的房型规格，系统应该更新该规格的 pianhao_str 字段，将新房型名称添加到最前面
**Validates: Requirements 7.4**

### Property 15: 房型数据绑定

_For any_ 成功匹配的房型，系统应该将匹配结果绑定到 hotel_room 表的对应字段
**Validates: Requirements 7.5**

### Property 16: OTA 付款方式默认值

_For any_ 识别出订单来源为 OTA 平台的订单，系统应该自动将付款方式设置为"全额预付"
**Validates: Requirements 8.1**

### Property 17: 非 OTA 付款方式

_For any_ 订单来源不是 OTA 平台的订单，系统应该不自动设置付款方式，保持字段为空
**Validates: Requirements 8.5**

### Property 18: 实时预览更新

_For any_ 用户修改的字段值，系统应该实时更新预览显示
**Validates: Requirements 11.2**

### Property 19: 总价自动计算

_For any_ 用户修改的每日价格，系统应该自动重新计算总价
**Validates: Requirements 11.3**

### Property 20: 价格列表重新生成

_For any_ 用户修改的入住或离店日期，系统应该自动重新生成每日价格列表
**Validates: Requirements 11.4**

### Property 21: 房型匹配重新触发

_For any_ 用户修改的房型名称，系统应该重新触发房型匹配逻辑
**Validates: Requirements 11.5**

### Property 22: 必填字段验证

_For any_ 表单状态，当用户点击"确认并创建订单"按钮时，系统应该验证所有必填字段已填写
**Validates: Requirements 12.1**

### Property 23: 数据传递完整性

_For any_ OCR 识别结果，当数据传递到新增预订页面时，所有识别出的字段应该被正确填充
**Validates: Requirements 12.4**

## Error Handling

### 错误类型

#### 1. OCR 识别错误

- **场景**: OCR API 调用失败或返回错误
- **处理**: 显示错误提示，允许用户重新上传图片
- **用户提示**: "识别失败，请重新上传清晰的订单截图"

#### 2. 字段识别失败

- **场景**: 某些字段无法识别或置信度过低
- **处理**: 在内容块中显示"未识别"，允许用户手动输入
- **用户提示**: "该字段未能识别，请手动输入"

#### 3. 价格验证失败

- **场景**: 每日价格总和与总价不一致
- **处理**: 在内容块中标注价格异常，允许用户手动调整
- **用户提示**: "价格异常，请检查并手动调整"

#### 4. 房型匹配失败

- **场景**: pianhao_str 字段不包含识别出的房型名称
- **处理**: 显示所有可用房型供用户选择
- **用户提示**: "未找到匹配的房型，请手动选择"

#### 5. 必填字段缺失

- **场景**: 用户未填写所有必填字段就点击确认
- **处理**: 显示错误提示并高亮缺失字段
- **用户提示**: "请填写所有必填字段"

#### 6. 网络错误

- **场景**: 云函数调用失败或超时
- **处理**: 显示网络错误提示，允许用户重试
- **用户提示**: "网络错误，请检查网络连接后重试"

### 错误处理策略

```javascript
try {
  // OCR 识别
  const result = await callOcrFunction()

  if (result.code !== 0) {
    // 处理业务错误
    handleBusinessError(result)
  } else {
    // 处理成功结果
    handleSuccess(result)
  }
} catch (error) {
  // 处理系统错误
  handleSystemError(error)
}
```

### 错误恢复机制

1. **自动重试**: 网络错误自动重试 1 次
2. **降级处理**: OCR 失败时允许用户手动输入所有字段
3. **部分成功**: 即使部分字段识别失败，也展示成功识别的字段
4. **用户反馈**: 所有错误都提供清晰的用户提示和操作建议

## Testing Strategy

### 单元测试

#### 测试框架

- **框架**: Jest
- **覆盖率目标**: 80%+

#### 测试范围

1. **内容块渲染测试**

   - 测试内容块是否正确渲染
   - 测试内容块点击事件
   - 测试内容块高亮状态

2. **表单验证测试**

   - 测试必填字段验证
   - 测试字段格式验证
   - 测试错误提示显示

3. **价格计算测试**

   - 测试每日价格总和计算
   - 测试价格验证逻辑
   - 测试缺失价格计算

4. **房型匹配测试**

   - 测试房型查询逻辑
   - 测试自动选择逻辑
   - 测试偏好保存逻辑

5. **数据传递测试**
   - 测试 OCR 结果传递
   - 测试表单数据传递
   - 测试数据格式转换

### 属性测试 (Property-Based Testing)

#### 测试框架

- **框架**: fast-check (JavaScript 属性测试库)
- **迭代次数**: 每个属性测试至少 100 次

#### 测试属性

每个属性测试必须使用以下格式标注：

```javascript
// **Feature: pc-ocr-order-recognition, Property 1: OCR 字段提取完整性**
```

**Property 1: OCR 字段提取完整性**

- 生成随机 OCR 结果
- 验证所有必需字段都存在

**Property 2: 内容块渲染一致性**

- 生成随机 OCR 结果
- 验证每个字段都有对应的内容块

**Property 3: 内容块选择行为**

- 生成随机内容块
- 模拟点击事件
- 验证高亮状态和表单填充

**Property 8: 价格日期关联**

- 生成随机日期和价格
- 验证关联关系正确

**Property 11: 价格总和验证**

- 生成随机每日价格
- 计算总和
- 验证与总价的差异在允许范围内

**Property 16: OTA 付款方式默认值**

- 生成随机订单来源
- 验证 OTA 平台订单的付款方式为"全额预付"

**Property 19: 总价自动计算**

- 生成随机每日价格
- 修改其中一个价格
- 验证总价重新计算正确

**Property 22: 必填字段验证**

- 生成随机表单状态
- 验证必填字段检查逻辑

### 集成测试

#### 测试场景

1. **完整 OCR 流程测试**

   - 上传图片 → OCR 识别 → 展示结果 → 选择内容块 → 创建订单

2. **房型匹配流程测试**

   - OCR 识别房型 → 查询数据库 → 自动选择 → 保存偏好

3. **价格计算流程测试**

   - OCR 识别价格 → 验证总价 → 计算缺失价格 → 显示结果

4. **错误处理流程测试**
   - OCR 失败 → 显示错误 → 允许重试
   - 字段缺失 → 显示提示 → 允许手动输入

### 端到端测试

#### 测试工具

- **框架**: Playwright

#### 测试用例

1. **携程订单识别**

   - 上传携程订单截图
   - 验证所有字段正确识别
   - 验证付款方式自动设置为"全额预付"

2. **内容块交互**

   - 点击内容块
   - 验证高亮状态
   - 验证表单填充

3. **订单创建**
   - 完成 OCR 识别
   - 点击确认按钮
   - 验证数据传递到新增预订页面
