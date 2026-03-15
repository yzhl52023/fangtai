# Design Document

## Overview

本设计文档描述如何扩展房态页面（index.vue）的日期加载范围，从默认 22 天改为 26 天可视范围，并实现前后各 7 天的数据缓冲区（总共 40 天），以提升用户体验和减少数据加载延迟。

核心设计思路：

- **可视层（View Layer）**：用户看到 26 天的日期列表
- **数据层（Data Layer）**：实际加载 40 天的订单数据（26 + 7 + 7）
- **缓存层（Cache Layer）**：基于 40 天范围的缓存键，智能复用已加载数据

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        用户界面层                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  可视日期范围：26天（dateList）                         │   │
│  │  [Day 1] [Day 2] ... [Day 26]                        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                        数据加载层                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  实际加载范围：40天                                      │   │
│  │  [Buffer -7] ... [Day 1] ... [Day 26] ... [Buffer +7]│   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                        缓存管理层                              │
│  ordersCache: Map<dateRangeKey, orders[]>                   │
│  dateRangeKey = "startDate_endDate" (基于40天范围)           │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                        后端服务层                              │
│  fangtai-manage.getOrderData(date_range: 40天字符串)        │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. 日期管理组件

#### 1.1 常量定义

```javascript
// 新增常量
const VISIBLE_DAYS = 26 // 可视日期天数
const BUFFER_DAYS = 7 // 前后缓冲天数
const TOTAL_LOAD_DAYS = VISIBLE_DAYS + BUFFER_DAYS * 2 // 40天
const NAVIGATION_STEP = 5 // 箭头导航步长
```

#### 1.2 日期列表生成方法

**方法签名**：

```javascript
initDateList((startDate = new Date()), (visibleDays = VISIBLE_DAYS))
```

**功能**：生成可视日期列表（26 天）

**输入**：

- `startDate`: Date - 起始日期（默认今天）
- `visibleDays`: Number - 可视天数（默认 26）

**输出**：

- 更新 `this.dateList` 数组，包含 26 个日期对象

**逻辑**：

```javascript
initDateList(startDate = new Date(), visibleDays = VISIBLE_DAYS) {
  const today = new Date();
  this.dateList = Array.from({ length: visibleDays }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    return {
      date: date,
      day: date.getDate(),
      month: date.getMonth() + 1,
      week: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()],
      isToday: this.isSameDay(date, today),
      isSelected: i === 0,
    };
  });
  this.saveDateRange();
}
```

#### 1.3 缓冲区范围计算方法

**方法签名**：

```javascript
calculateLoadRange(visibleStartDate, visibleEndDate)
```

**功能**：基于可视范围计算实际加载范围（含缓冲区）

**输入**：

- `visibleStartDate`: Date - 可视起始日期
- `visibleEndDate`: Date - 可视结束日期

**输出**：

```javascript
{
  loadStartDate: Date,  // 实际加载起始日期（可视起始 - 7天）
  loadEndDate: Date,    // 实际加载结束日期（可视结束 + 7天）
  dateRangeStr: String  // 后端查询用的日期字符串
}
```

**逻辑**：

```javascript
calculateLoadRange(visibleStartDate, visibleEndDate) {
  const loadStartDate = new Date(visibleStartDate);
  loadStartDate.setDate(loadStartDate.getDate() - BUFFER_DAYS);

  const loadEndDate = new Date(visibleEndDate);
  loadEndDate.setDate(loadEndDate.getDate() + BUFFER_DAYS);

  // 生成40天的日期字符串
  const dateRangeStr = [];
  const currentDate = new Date(loadStartDate);
  while (currentDate <= loadEndDate) {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    dateRangeStr.push(dateStr);
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return {
    loadStartDate,
    loadEndDate,
    dateRangeStr: dateRangeStr.join(',')
  };
}
```

### 2. 数据加载组件

#### 2.1 订单数据加载方法（重构）

**方法签名**：

```javascript
async loadOrderData()
```

**功能**：加载 40 天范围的订单数据

**修改要点**：

```javascript
async loadOrderData() {
  try {
    const visibleStartDate = this.dateList[0].date;
    const visibleEndDate = this.dateList[this.dateList.length - 1].date;

    // 计算实际加载范围（含缓冲区）
    const { loadStartDate, loadEndDate, dateRangeStr } =
      this.calculateLoadRange(visibleStartDate, visibleEndDate);

    // 生成缓存键（基于40天范围）
    const dateRangeKey = this.generateDateRangeKey(loadStartDate, loadEndDate);

    // 检查缓存
    if (this.hasDateRangeCache(dateRangeKey)) {
      console.log('使用缓存数据（40天范围）');
      const cached = this.getOrdersFromCache(dateRangeKey) || [];
      this.processOrderData(cached);
      return;
    }

    // 加载数据
    this.isOrderLoading = true;
    const res = await uniCloud.callFunction({
      name: 'fangtai-manage',
      data: {
        action: 'getOrderData',
        hotel_id: this.hotelInfo.hotel_id,
        date_range: dateRangeStr  // 40天的日期字符串
      },
    });

    if (res.result.code === 0) {
      console.log(`从后端获取到订单数据: ${res.result.data.length} 条记录（40天范围）`);
      this.saveOrdersToCache(dateRangeKey, res.result.data);
      this.processOrderData(res.result.data);
    } else {
      uni.showToast({
        title: res.result.message || '加载订单数据失败',
        icon: 'none',
      });
    }
  } catch (e) {
    console.error(e);
    uni.showToast({
      title: '加载订单数据失败',
      icon: 'none',
    });
  } finally {
    this.isOrderLoading = false;
  }
}
```

### 3. 导航交互组件

#### 3.1 日历选择方法（修改）

**方法签名**：

```javascript
selectStartDate(day)
```

**修改要点**：

```javascript
selectStartDate(day) {
  const selectedDate = day.date;

  // 生成26天可视列表
  this.initDateList(selectedDate, VISIBLE_DAYS);

  this.showCalendar = false;
  this.saveDateRange();

  // 加载40天数据（含缓冲区）
  this.loadOrderData();
}
```

#### 3.2 箭头导航方法（修改）

**方法签名**：

```javascript
changeDate(direction)
```

**修改要点**：

```javascript
changeDate(direction) {
  const firstDate = new Date(this.dateList[0].date);
  const offset = direction === 'prev' ? -NAVIGATION_STEP : NAVIGATION_STEP;
  firstDate.setDate(firstDate.getDate() + offset);

  // 生成26天可视列表
  this.initDateList(firstDate, VISIBLE_DAYS);

  this.saveDateRange();

  // 加载40天数据（含缓冲区）
  this.loadOrderData();
}
```

### 4. 缓存管理组件

#### 4.1 缓存键生成（保持不变）

**方法签名**：

```javascript
generateDateRangeKey(startDate, endDate)
```

**功能**：基于实际加载范围（40 天）生成缓存键

**逻辑**：

```javascript
generateDateRangeKey(startDate, endDate) {
  return `${startDate.toISOString().split('T')[0]}_${endDate.toISOString().split('T')[0]}`;
}
```

#### 4.2 缓存优化策略

**智能缓存复用**：

- 当新请求范围完全在已缓存范围内时，直接使用缓存
- 当新请求范围部分重叠时，考虑是否需要扩展缓存（未来优化）
- 当前实现：简单的完全匹配策略

## Data Models

### 日期对象模型

```javascript
{
  date: Date,           // 日期对象
  day: Number,          // 日（1-31）
  month: Number,        // 月（1-12）
  week: String,         // 星期（'日'-'六'）
  isToday: Boolean,     // 是否今天
  isSelected: Boolean   // 是否选中
}
```

### 加载范围模型

```javascript
{
  loadStartDate: Date,      // 实际加载起始日期
  loadEndDate: Date,        // 实际加载结束日期
  dateRangeStr: String,     // 后端查询字符串（逗号分隔的40个日期）
  visibleStartDate: Date,   // 可视起始日期
  visibleEndDate: Date      // 可视结束日期
}
```

### 缓存条目模型

```javascript
{
  key: String,              // 缓存键："startDate_endDate"
  value: Array<Order>,      // 订单数据数组
  loadedAt: Number,         // 加载时间戳
  range: {
    start: Date,
    end: Date,
    days: 40
  }
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: 可视日期列表长度一致性

_For any_ 页面加载或日期切换操作，生成的 dateList 数组长度应始终等于 VISIBLE_DAYS（26 天）

**Validates: Requirements 1.1, 1.2**

### Property 2: 缓冲区范围计算正确性

_For any_ 可视日期范围，计算出的实际加载范围应满足：loadStartDate = visibleStartDate - 7 天，loadEndDate = visibleEndDate + 7 天

**Validates: Requirements 2.1, 2.2**

### Property 3: 日期字符串生成完整性

_For any_ 加载范围计算，生成的 dateRangeStr 应包含恰好 TOTAL_LOAD_DAYS（40）个日期字符串

**Validates: Requirements 2.3**

### Property 4: 缓存键唯一性

_For any_ 两个不同的 40 天加载范围，生成的 dateRangeKey 应不相同

**Validates: Requirements 5.4**

### Property 5: 数据映射完整性

_For any_ 加载的 40 天订单数据，processOrderData 方法应将所有订单正确映射到 ordersMap 中对应的日期-房间键

**Validates: Requirements 8.4, 8.5**

### Property 6: 可视范围内数据可用性

_For any_ 可视范围内的 26 天日期，每个日期的订单数据应在 ordersMap 中可查询（即使为空）

**Validates: Requirements 2.5**

### Property 7: 箭头导航步长一致性

_For any_ 箭头按钮点击，可视起始日期应向前或向后移动恰好 NAVIGATION_STEP（5）天

**Validates: Requirements 4.1, 4.2**

### Property 8: 缓存失效正确性

_For any_ 订单数据变更操作（新增/编辑/取消），ordersCache 应被完全清空

**Validates: Requirements 8.1, 8.2**

## Error Handling

### 1. 后端数据不足

**场景**：后端返回的数据少于请求的 40 天
**处理**：

```javascript
if (res.result.data.length < expectedCount) {
  console.warn(
    `数据不完整：期望${expectedCount}条，实际${res.result.data.length}条`
  )
  // 继续处理可用数据，不中断流程
}
```

### 2. 日期参数无效

**场景**：从 URL 或本地存储恢复的日期参数无效
**处理**：

```javascript
try {
  const startDate = new Date(params.startDate)
  if (isNaN(startDate.getTime())) {
    throw new Error('Invalid date')
  }
} catch (e) {
  console.warn('日期参数无效，使用默认值')
  this.initDateList() // 使用默认的今天起26天
}
```

### 3. 缓存数据损坏

**场景**：缓存中的数据结构不完整或损坏
**处理**：

```javascript
try {
  const cached = this.getOrdersFromCache(dateRangeKey)
  if (!Array.isArray(cached)) {
    throw new Error('Invalid cache data')
  }
  this.processOrderData(cached)
} catch (e) {
  console.error('缓存数据损坏，重新加载', e)
  this.ordersCache.delete(dateRangeKey)
  // 重新从后端加载
}
```

### 4. 网络请求超时

**场景**：加载 40 天数据时网络超时
**处理**：

```javascript
try {
  const res = await Promise.race([
    uniCloud.callFunction({...}),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), 10000)
    )
  ]);
} catch (e) {
  if (e.message === 'Timeout') {
    uni.showToast({
      title: '加载超时，请重试',
      icon: 'none'
    });
  }
}
```

## Testing Strategy

### 单元测试（Unit Tests）

#### 测试 1：日期列表生成

```javascript
test('initDateList应生成26个日期对象', () => {
  const component = createComponent()
  component.initDateList(new Date('2025-01-01'))
  expect(component.dateList.length).toBe(26)
  expect(component.dateList[0].date.toISOString().split('T')[0]).toBe(
    '2025-01-01'
  )
  expect(component.dateList[25].date.toISOString().split('T')[0]).toBe(
    '2025-01-26'
  )
})
```

#### 测试 2：缓冲区范围计算

```javascript
test('calculateLoadRange应正确计算40天范围', () => {
  const component = createComponent()
  const visibleStart = new Date('2025-01-08')
  const visibleEnd = new Date('2025-02-02')
  const result = component.calculateLoadRange(visibleStart, visibleEnd)

  expect(result.loadStartDate.toISOString().split('T')[0]).toBe('2025-01-01')
  expect(result.loadEndDate.toISOString().split('T')[0]).toBe('2025-02-09')
  expect(result.dateRangeStr.split(',').length).toBe(40)
})
```

#### 测试 3：箭头导航步长

```javascript
test('changeDate应移动5天', () => {
  const component = createComponent()
  component.initDateList(new Date('2025-01-01'))
  const originalStart = component.dateList[0].date.getTime()

  component.changeDate('next')
  const newStart = component.dateList[0].date.getTime()

  const daysDiff = (newStart - originalStart) / (1000 * 60 * 60 * 24)
  expect(daysDiff).toBe(5)
})
```

### 属性测试（Property-Based Tests）

#### 属性测试 1：可视日期列表长度一致性

```javascript
// 使用 fast-check 库
fc.assert(
  fc.property(fc.date(), (startDate) => {
    const component = createComponent()
    component.initDateList(startDate)
    return component.dateList.length === 26
  }),
  { numRuns: 100 }
)
```

**Feature: extend-date-range-with-buffer, Property 1: 可视日期列表长度一致性**

#### 属性测试 2：缓冲区范围计算正确性

```javascript
fc.assert(
  fc.property(fc.date(), fc.date(), (start, end) => {
    if (start > end) [start, end] = [end, start]
    const component = createComponent()
    const result = component.calculateLoadRange(start, end)

    const expectedStart = new Date(start)
    expectedStart.setDate(expectedStart.getDate() - 7)
    const expectedEnd = new Date(end)
    expectedEnd.setDate(expectedEnd.getDate() + 7)

    return (
      result.loadStartDate.getTime() === expectedStart.getTime() &&
      result.loadEndDate.getTime() === expectedEnd.getTime()
    )
  }),
  { numRuns: 100 }
)
```

**Feature: extend-date-range-with-buffer, Property 2: 缓冲区范围计算正确性**

#### 属性测试 3：日期字符串生成完整性

```javascript
fc.assert(
  fc.property(fc.date(), fc.date(), (start, end) => {
    if (start > end) [start, end] = [end, start]
    const component = createComponent()
    const result = component.calculateLoadRange(start, end)

    return result.dateRangeStr.split(',').length === 40
  }),
  { numRuns: 100 }
)
```

**Feature: extend-date-range-with-buffer, Property 3: 日期字符串生成完整性**

### 集成测试

#### 集成测试 1：完整日期切换流程

```javascript
test('日历选择应触发40天数据加载', async () => {
  const component = createComponent()
  const mockLoadOrderData = jest.spyOn(component, 'loadOrderData')

  await component.selectStartDate({ date: new Date('2025-02-01') })

  expect(mockLoadOrderData).toHaveBeenCalled()
  expect(component.dateList.length).toBe(26)
  expect(component.dateList[0].date.toISOString().split('T')[0]).toBe(
    '2025-02-01'
  )
})
```

#### 集成测试 2：缓存命中场景

```javascript
test('相同范围应使用缓存数据', async () => {
  const component = createComponent()
  const mockCloudFunction = jest.spyOn(uniCloud, 'callFunction')

  // 第一次加载
  await component.loadOrderData()
  expect(mockCloudFunction).toHaveBeenCalledTimes(1)

  // 第二次加载相同范围
  await component.loadOrderData()
  expect(mockCloudFunction).toHaveBeenCalledTimes(1) // 未增加调用次数
})
```

### 性能测试

#### 性能测试 1：40 天数据加载时间

```javascript
test('40天数据应在3秒内加载完成', async () => {
  const component = createComponent()
  const startTime = Date.now()

  await component.loadOrderData()

  const endTime = Date.now()
  expect(endTime - startTime).toBeLessThan(3000)
})
```

#### 性能测试 2：缓存命中响应时间

```javascript
test('缓存命中应在500毫秒内完成', async () => {
  const component = createComponent()
  await component.loadOrderData() // 预加载缓存

  const startTime = Date.now()
  await component.loadOrderData() // 使用缓存
  const endTime = Date.now()

  expect(endTime - startTime).toBeLessThan(500)
})
```
