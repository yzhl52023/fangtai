# 美团携程 OCR 代码独立重构方案

## 📋 重构目标

将美团和携程的 OCR 识别代码完全独立，在同一个云函数中但逻辑完全分离，只共享最基础的工具函数。

## 🏗️ 重构架构

```
ocr-manage-pc/index.js
├── 共享部分（基础设施）
│   ├── 常量定义（正则、关键词）
│   ├── 工具函数（日期解析、格式化）
│   ├── OCR服务调用（百度/阿里云）
│   ├── 账号管理（选择、统计）
│   └── 其他管理功能（账号、统计、模板）
│
├── 携程平台独立逻辑
│   ├── extractFieldsCtrip() - 携程字段提取主函数
│   ├── extractTenantNameCtrip() - 提取客人姓名
│   ├── extractPhoneNoCtrip() - 提取手机号
│   ├── extractOrdFromCtrip() - 提取订单来源
│   ├── extractPayTypeCtrip() - 提取付款方式
│   ├── extractDatesCtrip() - 提取日期
│   ├── extractRoomNameCtrip() - 提取客房名称
│   ├── extractRoomCountCtrip() - 提取房间数量
│   ├── extractPricesCtrip() - 提取价格
│   ├── extractTotalPriceCtrip() - 提取总价
│   ├── extractDailyPricesFromTableCtrip() - 从表格提取每日价格
│   └── allocateDailyPricesCtrip() - 分配每日价格
│
└── 美团平台独立逻辑
    ├── extractFieldsMeituan() - 美团字段提取主函数
    ├── extractTenantNameMeituan() - 提取客人姓名
    ├── extractPhoneNoMeituan() - 提取手机号
    ├── extractPayTypeMeituan() - 提取付款方式
    ├── extractDatesMeituan() - 提取日期
    ├── extractRoomNameMeituan() - 提取客房名称
    ├── extractRoomCountMeituan() - 提取房间数量
    ├── extractPricesMeituan() - 提取价格
    ├── extractTotalPriceMeituan() - 提取总价
    ├── extractDailyPricesFromTableMeituan() - 从表格提取每日价格
    └── allocateDailyPricesMeituan() - 分配每日价格
```

## 🔄 重构步骤

### 步骤 1：重命名携程函数（添加 Ctrip 后缀）

将所有原有的提取函数重命名为带 `Ctrip` 后缀的版本：

```javascript
// 原函数名 → 新函数名
extractTenantName() → extractTenantNameCtrip()
extractPhoneNo() → extractPhoneNoCtrip()
extractOrdFrom() → extractOrdFromCtrip()
extractPayType() → extractPayTypeCtrip()
extractDates() → extractDatesCtrip()
extractRoomName() → extractRoomNameCtrip()
extractRoomCount() → extractRoomCountCtrip()
extractPrices() → extractPricesCtrip()
extractTotalPrice() → extractTotalPriceCtrip()
extractDailyPricesFromTable() → extractDailyPricesFromTableCtrip()
allocateDailyPrices() → allocateDailyPricesCtrip()
```

### 步骤 2：创建携程主函数

```javascript
/**
 * 携程平台字段提取主函数
 * 完全独立的携程处理逻辑
 */
function extractFieldsCtrip(allWords) {
  console.log('🔵 [携程] 开始提取字段...')

  // 1. 提取基础字段
  const extractedFields = {
    tenant_name: extractTenantNameCtrip(allWords),
    phone_no: extractPhoneNoCtrip(allWords),
    ord_from: extractOrdFromCtrip(allWords),
    ord_pay_type: extractPayTypeCtrip(allWords),
    room_name: extractRoomNameCtrip(allWords),
    room_count: extractRoomCountCtrip(allWords),
    price_candidates: extractPricesCtrip(allWords),
    total_price: extractTotalPriceCtrip(allWords),
  }

  // 2. 提取日期
  const { checkInDates, checkOutDates } = extractDatesCtrip(allWords)
  extractedFields.check_in_date = checkInDates
  extractedFields.check_out_date = checkOutDates

  // 3. 自动选择入住和离店日期
  const allDates = [...checkInDates, ...checkOutDates]
    .map((d) => d.value)
    .sort()

  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null
  const finalCheckOutDate =
    allDates.length > 0 ? allDates[allDates.length - 1] : null

  // 4. 分配每日价格
  if (finalCheckInDate && finalCheckOutDate) {
    const totalPriceValue =
      extractedFields.total_price.length > 0
        ? extractedFields.total_price[0].value
        : null

    const dailyPricesResult = allocateDailyPricesCtrip(
      finalCheckInDate,
      finalCheckOutDate,
      extractedFields.price_candidates,
      allWords,
      totalPriceValue
    )

    extractedFields.daily_prices = [dailyPricesResult]
  } else {
    extractedFields.daily_prices = []
  }

  console.log('✅ [携程] 字段提取完成')
  return extractedFields
}
```

### 步骤 3：创建美团主函数

```javascript
/**
 * 美团平台字段提取主函数
 * 完全独立的美团处理逻辑
 */
function extractFieldsMeituan(allWords) {
  console.log('🟠 [美团] 开始提取字段...')

  // 1. 提取基础字段
  const extractedFields = {
    tenant_name: extractTenantNameMeituan(allWords),
    phone_no: extractPhoneNoMeituan(allWords),
    ord_from: [{ value: '美团', confidence: 1.0, imageIndex: 0, imageId: '' }], // 固定为美团
    ord_pay_type: extractPayTypeMeituan(allWords),
    room_name: extractRoomNameMeituan(allWords),
    room_count: extractRoomCountMeituan(allWords),
    price_candidates: extractPricesMeituan(allWords),
    total_price: extractTotalPriceMeituan(allWords),
  }

  // 2. 提取日期
  const { checkInDates, checkOutDates } = extractDatesMeituan(allWords)
  extractedFields.check_in_date = checkInDates
  extractedFields.check_out_date = checkOutDates

  // 3. 自动选择入住和离店日期
  const allDates = [...checkInDates, ...checkOutDates]
    .map((d) => d.value)
    .sort()

  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null
  const finalCheckOutDate =
    allDates.length > 0 ? allDates[allDates.length - 1] : null

  // 4. 分配每日价格
  if (finalCheckInDate && finalCheckOutDate) {
    const totalPriceValue =
      extractedFields.total_price.length > 0
        ? extractedFields.total_price[0].value
        : null

    const dailyPricesResult = allocateDailyPricesMeituan(
      finalCheckInDate,
      finalCheckOutDate,
      extractedFields.price_candidates,
      allWords,
      totalPriceValue
    )

    extractedFields.daily_prices = [dailyPricesResult]
  } else {
    extractedFields.daily_prices = []
  }

  console.log('✅ [美团] 字段提取完成')
  return extractedFields
}
```

### 步骤 4：修改主识别函数

```javascript
// 在 recognizeImage() 函数中
// 3. 提取字段（根据平台选择不同的提取逻辑）
let extractedFields

if (recognizePlatform === 'meituan') {
  // ==================== 美团平台处理逻辑 ====================
  extractedFields = extractFieldsMeituan(allWords)
} else {
  // ==================== 携程平台处理逻辑 ====================
  extractedFields = extractFieldsCtrip(allWords)
}
```

## 📝 重构后的代码结构

### 文件组织

```javascript
// ==================== 共享基础设施 ====================
// 常量定义
// 工具函数
// OCR服务调用
// 账号管理

// ==================== 携程平台完整逻辑 ====================
// extractFieldsCtrip() - 主函数
// extractTenantNameCtrip()
// extractPhoneNoCtrip()
// extractOrdFromCtrip()
// extractPayTypeCtrip()
// extractDatesCtrip()
// extractRoomNameCtrip()
// extractRoomCountCtrip()
// extractPricesCtrip()
// extractTotalPriceCtrip()
// extractDailyPricesFromTableCtrip()
// allocateDailyPricesCtrip()

// ==================== 美团平台完整逻辑 ====================
// extractFieldsMeituan() - 主函数
// extractTenantNameMeituan()
// extractPhoneNoMeituan()
// extractPayTypeMeituan()
// extractDatesMeituan()
// extractRoomNameMeituan()
// extractRoomCountMeituan()
// extractPricesMeituan()
// extractTotalPriceMeituan()
// extractDailyPricesFromTableMeituan()
// allocateDailyPricesMeituan()
```

## ✅ 重构优势

1. **完全独立**：美团和携程的业务逻辑完全分离
2. **易于维护**：修改一个平台不影响另一个平台
3. **清晰的边界**：每个平台有自己的函数命名空间
4. **代码复用**：共享基础设施代码（OCR 调用、账号管理）
5. **易于扩展**：添加新平台只需添加新的函数集合

## 🔧 实施建议

由于文件较大（2098 行），建议分步骤实施：

1. **第一步**：重命名所有携程函数（添加 Ctrip 后缀）
2. **第二步**：创建 `extractFieldsCtrip()` 主函数
3. **第三步**：创建 `extractFieldsMeituan()` 主函数
4. **第四步**：修改 `recognizeImage()` 函数调用
5. **第五步**：测试验证

## 📋 需要修改的函数列表

### 携程函数（需要重命名）

- [ ] extractTenantName → extractTenantNameCtrip
- [ ] extractPhoneNo → extractPhoneNoCtrip
- [ ] extractOrdFrom → extractOrdFromCtrip
- [ ] extractPayType → extractPayTypeCtrip
- [ ] extractDates → extractDatesCtrip
- [ ] extractRoomName → extractRoomNameCtrip
- [ ] extractRoomCount → extractRoomCountCtrip
- [ ] extractPrices → extractPricesCtrip
- [ ] extractTotalPrice → extractTotalPriceCtrip
- [ ] extractDailyPricesFromTable → extractDailyPricesFromTableCtrip
- [ ] allocateDailyPrices → allocateDailyPricesCtrip

### 美团函数（已存在，保持不变）

- [x] extractTenantNameMeituan
- [x] extractPhoneNoMeituan
- [x] extractPayTypeMeituan
- [x] extractDatesMeituan
- [x] extractRoomNameMeituan
- [x] extractRoomCountMeituan
- [x] extractPricesMeituan
- [x] extractTotalPriceMeituan
- [x] extractDailyPricesFromTableMeituan

### 需要新增的函数

- [ ] extractFieldsCtrip() - 携程主函数
- [ ] extractFieldsMeituan() - 美团主函数
- [ ] allocateDailyPricesMeituan() - 美团每日价格分配

## 🎯 预期效果

重构后，代码结构将更加清晰：

```javascript
// 调用示例
if (platform === 'meituan') {
  // 美团完全独立的处理流程
  const fields = extractFieldsMeituan(words)
} else {
  // 携程完全独立的处理流程
  const fields = extractFieldsCtrip(words)
}
```

每个平台的所有逻辑都在自己的函数集合中，互不干扰。

## 📞 下一步

是否需要我帮你执行这个重构方案？我可以：

1. 逐步修改代码
2. 创建一个完整的重构后的文件
3. 提供详细的修改指导

请告诉我你希望如何进行！
