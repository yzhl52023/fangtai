# Implementation Plan

- [x] 1. 修改 extractDailyPricesFromTableMeituan() 函数返回年份



  - 修改函数返回值结构，从数组改为对象 `{ year, dailyPrices }`
  - 从底价构成的第一个日期中提取年份
  - 如果没有提取到年份，返回 null
  - 确保向后兼容：如果调用方只需要价格列表，仍能正常工作
  - _Requirements: 1.1, 1.2_

- [ ]\* 1.1 为 extractDailyPricesFromTableMeituan() 编写属性测试

  - **Property 1: Year extraction from price table**
  - **Validates: Requirements 1.1, 1.2**


- [ ] 2. 修改 extractDatesMeituan() 函数接收年份参数

  - 添加 `yearFromPriceTable` 参数（可选）
  - 优先使用传入的年份，如果为空则使用当前年份
  - 更新日期解析逻辑，使用正确的年份
  - 添加日志记录使用的年份来源
  - _Requirements: 1.3_

- [ ]\* 2.1 为 extractDatesMeituan() 编写属性测试

  - **Property 2: Date correction using price table year**

  - **Validates: Requirements 1.3**

- [ ] 3. 修改 extractFieldsMeituan() 调整函数调用顺序

  - 先调用 `extractDailyPricesFromTableMeituan()` 获取年份和价格
  - 将提取的年份传递给 `extractDatesMeituan()`
  - 更新后续逻辑使用新的数据结构

  - 添加日志记录年份传递过程
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 4. 修改 allocateDailyPricesMeituan() 使用一致的年份

  - 移除从 checkInDate 提取年份的逻辑
  - 直接使用 dailyPrices 中已包含的完整年份
  - 确保日期匹配时年份一致
  - 添加日志记录匹配过程
  - _Requirements: 2.1, 2.2_

- [ ]\* 4.1 为 allocateDailyPricesMeituan() 编写属性测试

  - **Property 3: Daily price date completeness**
  - **Validates: Requirements 2.1**

- [ ]\* 4.2 编写价格-日期映射属性测试

  - **Property 4: Price-date one-to-one mapping**
  - **Validates: Requirements 2.2**

- [x]\* 4.3 编写价格数量验证属性测试


  - **Property 5: Price count matches stay duration**
  - **Validates: Requirements 2.3**

- [ ] 5. 增强价格识别逻辑

  - 确保实际价格（较小值）被正确识别
  - 确保原价（较大值）被正确识别
  - 默认使用实际价格进行分配
  - 添加价格选择的日志记录
  - _Requirements: 3.1, 3.2, 3.3_

- [ ]\* 5.1 编写价格识别属性测试


  - **Property 6: Actual price is minimum**
  - **Property 7: Original price is maximum**
  - **Property 8: Default price is actual price**
  - **Validates: Requirements 3.1, 3.2, 3.3**

- [ ] 6. 增强总价排除逻辑

  - 在 extractDailyPricesFromTableMeituan() 中添加关键词检查
  - 排除包含"底价总额"的行
  - 排除包含"预计结算金额"的行
  - 排除超过 2000 元的价格
  - 添加排除原因的日志记录
  - _Requirements: 4.1, 4.2, 4.3_


- [ ]\* 6.1 编写总价排除属性测试

  - **Property 9: Total price keyword exclusion**
  - **Property 10: Price range validation**
  - **Validates: Requirements 4.1, 4.2, 4.3**

- [ ] 7. 增强日志输出

  - 在 extractDailyPricesFromTableMeituan() 中记录提取的年份
  - 在 extractDatesMeituan() 中记录使用的年份来源
  - 在 allocateDailyPricesMeituan() 中记录匹配结果
  - 输出最终的日期-价格映射表
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 8. 编写单元测试



  - 测试年份提取功能
  - 测试日期修正功能
  - 测试价格匹配功能
  - 测试边界条件（单天、跨年、价格缺失）
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3_



- [ ] 9. 使用真实订单数据进行集成测试

  - 准备测试用的美团订单截图
  - 测试完整的 OCR 识别流程
  - 验证年份、日期、价格的正确提取
  - 对比修复前后的结果
  - 记录测试结果和发现的问题
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3_

- [ ] 10. Checkpoint - 确保所有测试通过
  - 确保所有测试通过，如有问题请询问用户
