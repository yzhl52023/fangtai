# 时间戳处理指南

为了统一项目中的时间戳处理，所有日期相关字段已统一更新为13位毫秒级时间戳格式（如："1744139417432"）。本指南提供了如何在项目的各个部分正确处理时间戳的方法。

## 目录

1. [后端云函数时间戳处理](#后端云函数时间戳处理)
2. [前端页面时间戳处理](#前端页面时间戳处理)
3. [常见使用场景](#常见使用场景)
4. [注意事项](#注意事项)

## 后端云函数时间戳处理

在后端云函数中，我们提供了 `timestamp-utils.js` 工具函数库来统一处理时间戳：

### 导入时间戳工具

```javascript
// 在云函数开头导入工具函数
const { 
    ensureTimestamp, 
    formatTimestamp, 
    processDateRange, 
    getCurrentTimestamp,
    getTimestampFromDateStr 
} = require('../common/timestamp-utils');
```

### 主要函数说明

1. **ensureTimestamp(timestamp)**：确保输入值是13位毫秒级时间戳
   - 参数：任何时间值（时间戳、Date对象、日期字符串等）
   - 返回：标准化的13位毫秒级时间戳

2. **formatTimestamp(timestamp, format)**：将时间戳格式化为日期字符串
   - 参数：时间戳、格式化模板（默认'YYYY-MM-DD'）
   - 返回：格式化后的日期字符串

3. **processDateRange(dateRange)**：处理时间范围数组
   - 参数：日期范围数组 [startDate, endDate]
   - 返回：处理后的毫秒级时间戳范围 [startTimestamp, endTimestamp]

4. **getCurrentTimestamp()**：获取当前时间的毫秒级时间戳
   - 返回：当前时间的毫秒级时间戳

5. **getTimestampFromDateStr(dateStr, endOfDay)**：从日期字符串获取时间戳
   - 参数：日期字符串'YYYY-MM-DD'、是否获取当天结束时间
   - 返回：对应的时间戳

### 示例用法

```javascript
// 确保时间戳是13位毫秒级
const timestamp = ensureTimestamp('1644139417');  // 结果: 1644139417000

// 格式化时间戳为日期字符串
const dateStr = formatTimestamp(1644139417000, 'YYYY-MM-DD HH:mm:ss');  // 结果: "2022-02-06 12:30:17"

// 处理日期范围
const [startTime, endTime] = processDateRange(['2022-02-01', '2022-02-28']);

// 获取当前时间戳
const now = getCurrentTimestamp();

// 从日期字符串获取当天开始的时间戳
const dayStart = getTimestampFromDateStr('2022-02-06', false);

// 从日期字符串获取当天结束的时间戳
const dayEnd = getTimestampFromDateStr('2022-02-06', true);
```

## 前端页面时间戳处理

在前端页面中，我们已经通过全局mixin提供了统一的时间戳处理方法：

### 可用方法

所有Vue组件中都可以直接使用以下方法：

1. **this.ensureTimestamp(timestamp)**：确保是13位毫秒级时间戳

2. **this.formatTimestamp(timestamp, format)**：格式化时间戳为日期字符串

3. **this.getStartOfDay(dateStr)**：获取指定日期开始的时间戳

4. **this.getEndOfDay(dateStr)**：获取指定日期结束的时间戳

5. **this.getDateRangeTimestamps(startDateStr, endDateStr)**：获取日期范围的时间戳数组

6. **this.formatDate(date)**：将日期对象格式化为日期字符串

7. **this.formatDateTime(date)**：将日期对象格式化为日期时间字符串

### 示例用法

```html
<template>
  <view>
    <text>日期：{{ formatTimestamp(orderData.create_time) }}</text>
    <text>时间：{{ formatTimestamp(orderData.create_time, 'YYYY-MM-DD HH:mm:ss') }}</text>
  </view>
</template>

<script>
export default {
  data() {
    return {
      orderData: {
        create_time: 1644139417000
      }
    }
  },
  methods: {
    searchByDateRange() {
      // 获取日期范围时间戳
      const [startTime, endTime] = this.getDateRangeTimestamps(
        this.startDate, 
        this.endDate
      );
      
      // 使用时间戳范围进行搜索
      this.searchParams.timeRange = [startTime, endTime];
    }
  }
}
</script>
```

## 常见使用场景

### 1. 日期筛选

```javascript
// 日期范围选择后的处理
handleDateRangeSelect() {
  if (!this.startDate || !this.endDate) return;
  
  const [startTime, endTime] = this.getDateRangeTimestamps(this.startDate, this.endDate);
  
  // 准备请求参数
  const params = {
    s_order_date: [startTime, endTime]
  };
  
  // 调用云函数
  uniCloud.callFunction({
    name: 'getOrderList',
    data: params
  });
}
```

### 2. 数据显示

```html
<template>
  <view class="order-item" v-for="order in orderList" :key="order.order_id">
    <text class="order-id">{{ order.order_id }}</text>
    <text class="order-date">{{ formatTimestamp(order.create_time, 'YYYY-MM-DD HH:mm') }}</text>
    <text class="order-status">{{ order.status }}</text>
  </view>
</template>
```

### 3. 时间比较

```javascript
checkIfExpired(timestamp) {
  const now = Date.now();
  // 确保是13位时间戳
  timestamp = this.ensureTimestamp(timestamp);
  return now > timestamp;
}
```

## 注意事项

1. **统一使用时间戳格式**：
   - 所有数据库中的日期字段已统一为数字类型的13位毫秒级时间戳
   - 在云函数中返回数据时，不要将时间戳转换为字符串格式

2. **前端格式化**：
   - 在前端页面中进行时间的格式化显示，而不是在后端
   - 使用提供的全局mixin中的方法处理时间戳

3. **时间范围查询**：
   - 在构建查询条件时，始终使用时间戳进行范围查询
   - 使用 `processDateRange` 或 `getDateRangeTimestamps` 处理日期范围数组

4. **日期输入处理**：
   - 用户输入的日期应转换为时间戳后再传递给云函数
   - 使用 `getTimestampFromDateStr` 或 `getStartOfDay`/`getEndOfDay` 方法

通过遵循本指南，可以确保项目中所有时间戳的处理方式保持一致，避免因为时间格式不一致导致的问题。 