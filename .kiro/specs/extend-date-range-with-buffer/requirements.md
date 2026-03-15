# Requirements Document

## Introduction

扩展房态页面的日期加载范围，从默认 22 天改为 26 天可视范围，并在实际数据加载时前后各多加载 7 天作为缓冲区，以提升用户体验和减少频繁的数据请求。

## Glossary

- **System**: 房态管理页面（index.vue）
- **Visible_Range**: 用户在页面上可见的日期范围（26 天）
- **Buffer_Range**: 可视范围前后各额外加载的日期范围（各 7 天）
- **Total_Load_Range**: 实际从后端加载的总日期范围（40 天 = 7 + 26 + 7）
- **Date_Selector**: 日期选择器（日历弹窗）
- **Navigation_Buttons**: 左右箭头导航按钮

## Requirements

### Requirement 1: 默认可视日期范围调整

**User Story:** 作为酒店管理员，我希望默认能看到 26 天的房态信息，而不是 22 天，这样我可以更好地规划未来的房间安排。

#### Acceptance Criteria

1. WHEN 页面首次加载时，THE System SHALL 显示从今天开始的连续 26 天日期列表
2. WHEN 页面首次加载时，THE System SHALL 在 dateList 数组中生成 26 个日期对象
3. WHEN 用户从其他页面返回时，THE System SHALL 优先恢复上次保存的日期范围（如果存在）
4. WHEN 恢复的日期范围天数不足 26 天时，THE System SHALL 自动扩展到 26 天

### Requirement 2: 数据加载缓冲区实现

**User Story:** 作为酒店管理员，我希望在切换日期时能快速看到数据，而不需要等待加载，系统应该提前加载周边日期的数据。

#### Acceptance Criteria

1. WHEN 系统加载订单数据时，THE System SHALL 在可视范围起始日期前加载额外 7 天的数据
2. WHEN 系统加载订单数据时，THE System SHALL 在可视范围结束日期后加载额外 7 天的数据
3. WHEN 构建后端查询参数时，THE System SHALL 计算总共 40 天的日期范围字符串
4. WHEN 缓冲区数据加载完成后，THE System SHALL 将所有数据存储在 ordersMap 中
5. WHEN 用户滚动或查看页面时，THE System SHALL 仅显示可视范围内的 26 天数据

### Requirement 3: 日历选择器日期切换

**User Story:** 作为酒店管理员，当我通过日历选择新的起始日期时，系统应该自动加载新日期范围及其缓冲区的数据。

#### Acceptance Criteria

1. WHEN 用户在日历中选择新日期时，THE System SHALL 以该日期为起点生成 26 天的可视日期列表
2. WHEN 日历选择触发日期更新时，THE System SHALL 计算包含前后 7 天缓冲区的总范围（40 天）
3. WHEN 新日期范围确定后，THE System SHALL 调用 loadOrderData 方法加载 40 天的订单数据
4. WHEN 数据加载完成后，THE System SHALL 保存新的日期范围到本地存储
5. WHEN 日历弹窗关闭时，THE System SHALL 更新页面显示为新的 26 天可视范围

### Requirement 4: 左右箭头导航切换

**User Story:** 作为酒店管理员，当我点击左右箭头按钮切换日期时，系统应该平滑地移动日期范围并加载必要的缓冲数据。

#### Acceptance Criteria

1. WHEN 用户点击左箭头（向前）时，THE System SHALL 将可视起始日期向前移动 5 天
2. WHEN 用户点击右箭头（向后）时，THE System SHALL 将可视起始日期向后移动 5 天
3. WHEN 箭头导航触发日期更新时，THE System SHALL 重新计算包含前后 7 天缓冲区的总范围
4. WHEN 新范围计算完成后，THE System SHALL 调用 loadOrderData 加载 40 天的订单数据
5. WHEN 数据加载完成后，THE System SHALL 保存新的日期范围到本地存储

### Requirement 5: 缓存策略优化

**User Story:** 作为酒店管理员，我希望系统能智能地利用已加载的缓冲数据，避免重复加载相同日期范围的数据。

#### Acceptance Criteria

1. WHEN 新请求的日期范围完全在已缓存的范围内时，THE System SHALL 直接使用缓存数据而不发起新请求
2. WHEN 新请求的日期范围部分重叠已缓存范围时，THE System SHALL 仅请求缺失的日期数据
3. WHEN 用户在缓冲区范围内小幅度移动时，THE System SHALL 优先使用已加载的缓冲数据
4. WHEN 缓存的 dateRangeKey 生成时，THE System SHALL 基于实际加载的 40 天范围而非可视的 26 天
5. WHEN 清空缓存时，THE System SHALL 同时清空 ordersCache 和 dateAmountMap

### Requirement 6: 性能与用户体验

**User Story:** 作为酒店管理员，我希望日期切换操作流畅快速，不会因为加载更多数据而变慢。

#### Acceptance Criteria

1. WHEN 系统加载 40 天数据时，THE System SHALL 在 3 秒内完成数据获取和渲染
2. WHEN 用户快速连续点击箭头按钮时，THE System SHALL 防抖处理避免重复请求
3. WHEN 数据加载过程中，THE System SHALL 显示加载提示但不阻塞页面交互
4. WHEN 缓冲数据已存在时，THE System SHALL 在 500 毫秒内完成日期切换
5. WHEN 页面滚动到边缘时，THE System SHALL 平滑显示缓冲区数据而无明显加载延迟

### Requirement 7: 边界情况处理

**User Story:** 作为酒店管理员，即使在特殊情况下（如历史日期、远期日期），系统也应该正确处理日期范围和缓冲区。

#### Acceptance Criteria

1. WHEN 起始日期在今天之前时，THE System SHALL 正确计算包含历史日期的 40 天范围
2. WHEN 结束日期超过一年后时，THE System SHALL 正常加载数据不做限制
3. WHEN 从 URL 参数恢复日期范围时，THE System SHALL 验证参数有效性并应用缓冲区策略
4. WHEN 本地存储的日期范围过期（超过 7 天前）时，THE System SHALL 重置为默认的今天起 26 天
5. IF 后端返回的数据少于请求的 40 天时，THEN THE System SHALL 正常处理并显示可用数据

### Requirement 8: 数据一致性保障

**User Story:** 作为酒店管理员，我需要确保缓冲区数据与可视区数据保持一致，不会出现数据不同步的情况。

#### Acceptance Criteria

1. WHEN 订单数据更新（新增/编辑/取消）后，THE System SHALL 清空整个 40 天范围的缓存
2. WHEN 房间状态变更后，THE System SHALL 重新加载当前 40 天范围的数据
3. WHEN 多个弹窗操作完成后，THE System SHALL 统一刷新整个加载范围的数据
4. WHEN processOrderData 处理数据时，THE System SHALL 同时处理可视范围和缓冲区的订单
5. WHEN ordersMap 更新时，THE System SHALL 确保所有 40 天的数据都正确映射到单元格
