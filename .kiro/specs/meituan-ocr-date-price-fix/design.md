# Design Document

## Overview

本设计文档描述了美团 OCR 订单识别系统中日期和每日价格提取功能的修复方案。当前系统存在三个核心问题：

1. **年份错误**：入离日期使用当前年份（`new Date().getFullYear()`）而非底价构成中的实际年份
2. **价格匹配错误**：每日价格与日期的对应关系出现偏移
3. **日期偏移**：每日价格整体向后偏移一天，导致第一天价格被总价覆盖，最后一天价格丢失

修复方案的核心思路是：

- 优先从底价构成中提取完整日期（包含年份）
- 使用底价构成中的年份来修正入离日期
- 确保每日价格与日期的一一对应关系
- 正确区分实际价格和原价

## Architecture

### 当前架构问题

```
extractDatesMeituan()
  ↓ 提取入离日期（只有月-日，使用当前年份）
  ↓
extractDailyPricesFromTableMeituan()
  ↓ 提取每日价格（包含完整年-月-日）
  ↓
allocateDailyPricesMeituan()
  ↓ 尝试匹配价格到日期
  ✗ 年份不匹配导致匹配失败
```

### 修复后架构

```
extractDailyPricesFromTableMeituan()
  ↓ 优先提取底价构成（包含完整年-月-日和价格）
  ↓ 返回：年份 + 每日价格列表
  ↓
extractDatesMeituan()
  ↓ 提取入离日期（月-日）
  ↓ 使用底价构成中的年份进行修正
  ↓ 返回：完整的入离日期（年-月-日）
  ↓
allocateDailyPricesMeituan()
  ↓ 使用修正后的年份匹配价格
  ✓ 年份一致，匹配成功
```

## Components and Interfaces

### 1. extractDailyPricesFromTableMeituan()

**修改前：**

```javascript
function extractDailyPricesFromTableMeituan(words) {
  // 返回：[{ year, month, day, actualPrice, originalPrice }]
}
```

**修改后：**

```javascript
function extractDailyPricesFromTableMeituan(words) {
  // 返回：{
  //   year: string,  // 从底价构成提取的年份
  //   dailyPrices: [{ year, month, day, actualPrice, originalPrice }]
  // }
}
```

**变更说明：**

- 新增返回年份字段，供其他函数使用
- 保持原有的每日价格列表结构

### 2. extractDatesMeituan()

**修改前：**

```javascript
function extractDatesMeituan(words) {
  // 使用 new Date().getFullYear() 作为年份
  const currentYear = new Date().getFullYear()
  const startDate = parseDate(`${currentYear}-${startMonth}-${startDay}`)
}
```

**修改后：**

```javascript
function extractDatesMeituan(words, yearFromPriceTable) {
  // 优先使用底价构成中的年份
  const year = yearFromPriceTable || new Date().getFullYear()
  const startDate = parseDate(`${year}-${startMonth}-${startDay}`)
}
```

**变更说明：**

- 新增 `yearFromPriceTable` 参数
- 优先使用传入的年份，如果没有则回退到当前年份

### 3. extractFieldsMeituan()

**修改前：**

```javascript
function extractFieldsMeituan(allWords) {
  const { checkInDates, checkOutDates } = extractDatesMeituan(allWords);
  // ...
  const dailyPricesResult = allocateDailyPricesMeituan(...);
}
```

**修改后：**

```javascript
function extractFieldsMeituan(allWords) {
  // 1. 先提取底价构成（获取年份）
  const priceTableResult = extractDailyPricesFromTableMeituan(allWords);
  const yearFromPriceTable = priceTableResult.year;

  // 2. 使用年份提取入离日期
  const { checkInDates, checkOutDates } = extractDatesMeituan(allWords, yearFromPriceTable);

  // 3. 分配每日价格
  const dailyPricesResult = allocateDailyPricesMeituan(...);
}
```

**变更说明：**

- 调整函数调用顺序：先提取底价构成，再提取入离日期
- 将底价构成中的年份传递给日期提取函数

### 4. allocateDailyPricesMeituan()

**修改前：**

```javascript
const checkInYear = new Date(checkInDate).getFullYear()
const fullDate = `${checkInYear}-${item.month.padStart(
  2,
  '0'
)}-${item.day.padStart(2, '0')}`
```

**修改后：**

```javascript
// 使用底价构成中已经包含的完整年份
const fullDate = `${item.year}-${item.month.padStart(
  2,
  '0'
)}-${item.day.padStart(2, '0')}`
```

**变更说明：**

- 直接使用底价构成中的年份，不再从 checkInDate 中提取
- 确保年份一致性

## Data Models

### PriceTableResult

```javascript
{
  year: string,           // 从底价构成提取的年份，如 "2026"
  dailyPrices: [          // 每日价格列表
    {
      year: string,       // 年份，如 "2026"
      month: string,      // 月份，如 "01"
      day: string,        // 日期，如 "09"
      actualPrice: number,    // 实际价格（较小值），如 114.91
      originalPrice: number,  // 原价（较大值），如 287.30
      confidence: number,     // 置信度，如 0.95
      sourceText: string      // 原始文本
    }
  ]
}
```

### DateExtractionResult

```javascript
{
  checkInDates: [
    {
      value: string,      // 完整日期，如 "2026-01-09"
      confidence: number,
      imageIndex: number,
      imageId: string
    }
  ],
  checkOutDates: [
    {
      value: string,      // 完整日期，如 "2026-01-12"
      confidence: number,
      imageIndex: number,
      imageId: string
    }
  ]
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Year extraction from price table

_For any_ 美团订单文本包含底价构成部分，当系统提取底价构成时，返回的年份应该与底价构成中的年份一致
**Validates: Requirements 1.1, 1.2**

### Property 2: Date correction using price table year

_For any_ 美团订单文本，当入离日期部分没有年份但底价构成有年份时，系统提取的入离日期应该使用底价构成中的年份
**Validates: Requirements 1.3**

### Property 3: Daily price date completeness

_For any_ 底价构成数据，系统提取的每个每日价格都应该包含完整的日期（年-月-日）
**Validates: Requirements 2.1**

### Property 4: Price-date one-to-one mapping

_For any_ 日期范围和每日价格列表，分配后的结果应该确保每个日期有且仅有一个对应的价格
**Validates: Requirements 2.2**

### Property 5: Price count matches stay duration

_For any_ 订单数据，提取的每日价格数量应该等于入住天数（离店日期 - 入住日期）
**Validates: Requirements 2.3**

### Property 6: Actual price is minimum

_For any_ 底价构成中包含两个价格的条目，系统识别的实际价格应该是两个价格中的较小值
**Validates: Requirements 3.1**

### Property 7: Original price is maximum

_For any_ 底价构成中包含两个价格的条目，系统识别的原价应该是两个价格中的较大值
**Validates: Requirements 3.2**

### Property 8: Default price is actual price

_For any_ 价格分配操作，当底价构成包含实际价格和原价时，系统默认使用实际价格（较小值）
**Validates: Requirements 3.3**

### Property 9: Total price keyword exclusion

_For any_ 包含"底价总额"或"预计结算金额"关键词的文本行，系统不应将其识别为每日价格
**Validates: Requirements 4.1, 4.2**

### Property 10: Price range validation

_For any_ 提取的价格，如果价格超过 2000 元，系统应该将其排除不作为每日价格
**Validates: Requirements 4.3**

## Error Handling

### 1. 底价构成缺失

**场景：** 订单截图不包含底价构成部分

**处理：**

- 回退到当前年份
- 使用简单策略分配价格
- 记录警告日志

### 2. 年份不一致

**场景：** 底价构成中的年份与入离日期推断的年份不一致

**处理：**

- 优先使用底价构成中的年份
- 记录警告日志，提示可能的数据异常

### 3. 价格数量不匹配

**场景：** 提取的每日价格数量与入住天数不一致

**处理：**

- 如果价格数量 < 天数：使用总价计算缺失价格
- 如果价格数量 > 天数：只使用前 N 个价格
- 记录警告日志

### 4. 价格异常

**场景：** 提取的价格超过合理范围或为负数

**处理：**

- 排除异常价格
- 如果所有价格都异常，返回空结果
- 记录错误日志

## Testing Strategy

### Unit Testing

单元测试将覆盖以下场景：

1. **年份提取测试**

   - 测试从底价构成正确提取年份
   - 测试底价构成缺失时的回退逻辑

2. **日期修正测试**

   - 测试使用底价构成年份修正入离日期
   - 测试年份参数传递的正确性

3. **价格匹配测试**

   - 测试每日价格与日期的正确匹配
   - 测试价格数量与天数的一致性

4. **边界条件测试**
   - 测试单天订单
   - 测试跨年订单
   - 测试价格缺失的情况

### Property-Based Testing

使用 **fast-check** 库进行属性测试，每个测试运行至少 100 次迭代。

属性测试将验证以下通用规则：

1. **年份一致性属性**

   - 生成随机订单数据
   - 验证提取的年份与底价构成中的年份一致

2. **价格-日期映射属性**

   - 生成随机日期范围和价格列表
   - 验证每个日期都有唯一对应的价格

3. **价格选择属性**

   - 生成随机价格对
   - 验证系统总是选择较小值作为实际价格

4. **总价排除属性**

   - 生成包含总价关键词的文本
   - 验证系统不会将总价作为每日价格

5. **价格范围属性**
   - 生成各种价格值
   - 验证超过 2000 元的价格被排除

### Integration Testing

集成测试将使用真实的美团订单截图：

1. 测试完整的 OCR 识别流程
2. 验证年份、日期、价格的正确提取
3. 对比修复前后的结果差异

### Test Data

测试数据包括：

1. **正常订单**：包含完整底价构成的订单
2. **跨年订单**：入住和离店日期跨越年份
3. **多天订单**：3-7 天的订单
4. **单天订单**：只住一晚的订单
5. **异常订单**：缺少底价构成或价格异常的订单

## Implementation Notes

### 关键修改点

1. **extractDailyPricesFromTableMeituan()**

   - 在返回值中添加 `year` 字段
   - 确保每个每日价格都包含完整的年份

2. **extractDatesMeituan()**

   - 添加 `yearFromPriceTable` 参数
   - 优先使用传入的年份

3. **extractFieldsMeituan()**

   - 调整函数调用顺序
   - 先提取底价构成，再提取入离日期
   - 传递年份参数

4. **allocateDailyPricesMeituan()**
   - 使用底价构成中的年份，不再从 checkInDate 提取
   - 确保年份一致性

### 向后兼容性

- 如果底价构成缺失，系统回退到当前年份（保持原有行为）
- 如果 `yearFromPriceTable` 参数为空，使用当前年份（保持原有行为）
- 不影响携程等其他平台的处理逻辑

### 性能考虑

- 修改不会增加额外的 OCR 调用
- 只是调整了数据提取和处理的顺序
- 性能影响可忽略不计

## Deployment Considerations

### 部署步骤

1. 更新云函数代码
2. 运行单元测试和属性测试
3. 使用测试订单验证功能
4. 部署到生产环境
5. 监控日志，确认修复效果

### 回滚计划

如果修复后出现问题：

1. 保留原有代码作为备份（index_backup.js）
2. 可以快速回滚到修复前的版本
3. 分析日志，定位问题原因

### 监控指标

- OCR 识别成功率
- 年份匹配准确率
- 价格-日期匹配准确率
- 异常订单数量
