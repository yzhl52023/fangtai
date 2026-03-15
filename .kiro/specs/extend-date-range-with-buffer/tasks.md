# Implementation Plan: 扩展日期范围与缓冲区

## Overview

本实现计划将房态页面的默认日期范围从 22 天扩展到 26 天，并实现前后各 7 天的数据缓冲区（总共 40 天），以提升用户体验和减少数据加载延迟。

实现策略：

1. 先定义常量和辅助方法
2. 重构日期初始化逻辑
3. 修改数据加载方法以支持缓冲区
4. 更新导航交互方法
5. 添加测试验证

## Tasks

- [x] 1. 添加常量定义和辅助方法

  - [x] 在 data() 中添加常量：VISIBLE_DAYS=26, BUFFER_DAYS=7, TOTAL_LOAD_DAYS=40, NAVIGATION_STEP=5
  - [x] 实现 calculateLoadRange() 方法，计算包含缓冲区的实际加载范围
  - [x] 实现 isSameDay() 辅助方法，用于日期比较
  - _Requirements: 1.1, 2.1, 2.2_

- [x] 2. 重构日期列表初始化方法

  - [x] 2.1 修改 initDateList() 方法

    - [x] 将默认天数从 22 改为使用 VISIBLE_DAYS 常量（26 天）
    - [x] 接受 startDate 和 visibleDays 参数
    - [x] 生成 26 个日期对象并填充 dateList 数组
    - _Requirements: 1.1, 1.2_

  - [ ] 2.2 编写 initDateList() 的单元测试
    - 测试默认生成 26 个日期对象
    - 测试自定义起始日期
    - 测试日期对象结构完整性
    - _Requirements: 1.1_

- [x] 3. 实现缓冲区范围计算方法

  - [x] 3.1 实现 calculateLoadRange() 方法

    - [x] 计算 loadStartDate = visibleStartDate - 7 天
    - [x] 计算 loadEndDate = visibleEndDate + 7 天
    - [x] 生成 40 天的日期字符串数组
    - [x] 返回包含 loadStartDate, loadEndDate, dateRangeStr 的对象
    - _Requirements: 2.1, 2.2, 2.3_

  - [ ] 3.2 编写 calculateLoadRange() 的属性测试

    - **Property 2: 缓冲区范围计算正确性**
    - **Validates: Requirements 2.1, 2.2**

  - [ ] 3.3 编写 calculateLoadRange() 的属性测试
    - **Property 3: 日期字符串生成完整性**
    - \*\*Validates: Requirements 2.3\_

- [x] 4. 重构订单数据加载方法

  - [x] 4.1 修改 loadOrderData() 方法

    - [x] 获取可视范围的起止日期
    - [x] 调用 calculateLoadRange() 计算实际加载范围
    - [x] 基于 40 天范围生成缓存键
    - [x] 检查缓存，命中则直接使用
    - [x] 未命中则调用云函数加载 40 天数据
    - [x] 将加载的数据保存到缓存
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 5.1_

  - [ ] 4.2 编写 loadOrderData() 的集成测试
    - 测试首次加载 40 天数据
    - 测试缓存命中场景
    - 测试数据正确映射到 ordersMap
    - _Requirements: 2.4, 5.1_

- [x] 5. 修改日历选择器方法

  - [x] 5.1 修改 selectStartDate() 方法

    - [x] 使用 initDateList() 生成 26 天可视列表
    - [x] 调用 loadOrderData() 加载 40 天数据
    - [x] 保存新的日期范围到本地存储
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ] 5.2 编写 selectStartDate() 的集成测试
    - 测试选择新日期后生成 26 天列表
    - 测试触发 40 天数据加载
    - 测试本地存储更新
    - _Requirements: 3.1, 3.3, 3.4_

- [x] 6. 修改箭头导航方法

  - [x] 6.1 修改 changeDate() 方法

    - [x] 使用 NAVIGATION_STEP 常量（5 天）作为移动步长
    - [x] 计算新的起始日期
    - [x] 使用 initDateList() 生成 26 天可视列表
    - [x] 调用 loadOrderData() 加载 40 天数据
    - [x] 保存新的日期范围到本地存储
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ] 6.2 编写 changeDate() 的单元测试

    - 测试向前移动 5 天
    - 测试向后移动 5 天
    - 测试日期列表正确更新
    - _Requirements: 4.1, 4.2_

  - [ ] 6.3 编写箭头导航的属性测试
    - **Property 7: 箭头导航步长一致性**
    - \*\*Validates: Requirements 4.1, 4.2\_

- [ ] 7. 修改从参数初始化日期列表方法

  - [ ] 7.1 修改 initDateListFromParams() 方法

    - 验证参数有效性
    - 计算日期范围天数，确保至少 26 天
    - 使用 initDateList() 生成可视列表
    - 调用 loadOrderData() 加载 40 天数据
    - _Requirements: 1.3, 7.3_

  - [ ] 7.2 编写 initDateListFromParams() 的单元测试
    - 测试有效参数场景
    - 测试无效参数回退到默认值
    - 测试天数不足自动扩展到 26 天
    - _Requirements: 1.3, 1.4, 7.3_

- [ ] 8. 更新缓存管理逻辑

  - [ ] 8.1 确认 generateDateRangeKey() 方法

    - 验证基于 40 天范围生成缓存键
    - 确保不同范围生成不同键
    - _Requirements: 5.4_

  - [ ] 8.2 修改数据变更后的缓存清理

    - 在 handleNewOrderSuccess() 中清空缓存
    - 在 handleEditOrderSuccess() 中清空缓存
    - 在 handleCancelOrderSuccess() 中清空缓存
    - 在 handleRoomStatusClick() 中清空缓存
    - _Requirements: 8.1, 8.2, 8.3_

  - [ ] 8.3 编写缓存清理的属性测试
    - **Property 8: 缓存失效正确性**
    - \*\*Validates: Requirements 8.1, 8.2\_

- [ ] 9. 添加错误处理和边界情况

  - [ ] 9.1 添加日期参数验证

    - 在 initDateListFromParams() 中添加 try-catch
    - 验证日期对象有效性
    - 无效时回退到默认值
    - _Requirements: 7.3, 7.4_

  - [ ] 9.2 添加后端数据不足处理

    - 在 loadOrderData() 中检查返回数据量
    - 数据不足时记录警告但继续处理
    - _Requirements: 7.5_

  - [ ] 9.3 添加缓存数据验证
    - 在使用缓存前验证数据结构
    - 数据损坏时清除缓存并重新加载
    - _Requirements: 8.3_

- [x] 10. 更新样式和 UI 适配

  - [x] 10.1 检查表格宽度计算

    - [x] 验证 status-columns 的 min-width 和 width 是否需要调整
    - [x] 当前是 1980px（22 天 × 90px），26 天应为 2340px
    - [x] 更新相关样式定义
    - _Requirements: 1.1_

  - [x] 10.2 测试横向滚动条行为
    - [x] 验证 26 天显示时滚动条正常工作
    - [x] 测试不同屏幕尺寸下的显示效果
    - _Requirements: 6.4_

- [ ] 11. 性能优化和测试

  - [ ]\* 11.1 编写性能测试

    - 测试 40 天数据加载时间（应<3 秒）
    - 测试缓存命中响应时间（应<500ms）
    - 测试快速连续点击箭头的防抖效果
    - _Requirements: 6.1, 6.2, 6.4_

  - [ ] 11.2 添加加载状态优化
    - 确保 isPageLoading 和 loadingText 正确显示
    - 加载过程中不阻塞页面交互
    - _Requirements: 6.3_

- [ ] 12. 最终验证和文档更新

  - [ ] 12.1 端到端测试

    - 测试页面首次加载显示 26 天
    - 测试日历选择切换日期
    - 测试箭头按钮导航
    - 测试从其他页面返回恢复日期范围
    - 测试缓存机制工作正常
    - _Requirements: 1.1, 1.2, 1.3, 3.1-3.5, 4.1-4.5, 5.1-5.4_

  - [ ]\* 12.2 编写综合属性测试

    - **Property 1: 可视日期列表长度一致性**
    - **Validates: Requirements 1.1, 1.2**

  - [ ]\* 12.3 编写综合属性测试

    - **Property 4: 缓存键唯一性**
    - **Validates: Requirements 5.4**

  - [ ]\* 12.4 编写综合属性测试

    - **Property 5: 数据映射完整性**
    - **Validates: Requirements 8.4, 8.5**

  - [ ]\* 12.5 编写综合属性测试

    - **Property 6: 可视范围内数据可用性**
    - **Validates: Requirements 2.5**

  - [ ] 12.6 更新代码注释
    - 为新增的常量添加注释
    - 为修改的方法添加功能说明
    - 标注缓冲区相关的关键逻辑
    - _Requirements: All_

## Notes

- 任务标记 `*` 的为可选测试任务，可根据项目进度决定是否实施
- 每个任务都引用了对应的需求编号，便于追溯
- 属性测试使用 fast-check 或类似的 PBT 库
- 建议按顺序执行任务，确保每个阶段都经过验证
- 关键任务（1-8）必须完成，测试任务（标记\*）可根据时间安排
- 性能测试（11.1）建议在真实环境中执行，以获得准确数据
