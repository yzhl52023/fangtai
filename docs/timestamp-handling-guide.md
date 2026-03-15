# 酒店清扫管理系统 - 时间戳处理指南

为了统一项目中的时间处理方式，所有日期字段已经统一更新为标准的13位毫秒级时间戳格式（如："1744139417432"）。本文档提供了在项目不同组件中正确处理时间戳的方法指南。

## 目录

1. [时间戳标准](#时间戳标准)
2. [数据库中的时间字段](#数据库中的时间字段)
3. [后端云函数处理](#后端云函数处理)
4. [前端页面处理](#前端页面处理)
5. [常见使用场景](#常见使用场景)
6. [时间戳转换工具](#时间戳转换工具)

## 时间戳标准

项目中所有时间相关字段需使用以下标准：

- **格式**：13位毫秒级时间戳（JavaScript 标准时间戳）
- **类型**：Number 类型
- **示例**：`1644139417432`（表示2022年2月6日12:30:17.432）

10位秒级时间戳（如Unix时间戳 `1644139417`）**不再使用**，所有时间字段已统一转换为13位毫秒级时间戳。

## 数据库中的时间字段

系统数据库中的主要时间字段包括：

| 集合 | 时间字段 |
|-----|--------|
| hotel_order | create_time, order_date, complete_time, cancel_time |
| hotel_order_room | complete_time |
| hotel | register_time |
| cleaner | create_time |
| person | join_time |
| recharge_record | create_time |
| deposit_record | create_time |
| admin | create_time |
| admin_log | create_time |
| announcement | create_time |
| cleaner_area_priority | create_time, update_time |
| cleaner_balance_record | create_time |
| system_settings | update_time |
| task_product | add_time, update_time |

## 后端云函数处理

在云函数中处理时间戳，统一使用 `common/timestamp-utils.js` 提供的工具函数：

```javascript
// 导入时间戳处理工具
const { 
    ensureTimestamp,      // 确保是13位毫秒级时间戳
    formatTimestamp,      // 格式化时间戳为字符串
    processDateRange,     // 处理日期范围数组
    getCurrentTimestamp,  // 获取当前时间戳
    getTimestampFromDateStr // 从日期字符串获取时间戳
} = require('../common/timestamp-utils');

// 使用示例
// 1. 确保是13位毫秒级时间戳
const timestamp = ensureTimestamp('1644139417'); // 输出：1644139417000

// 2. 获取当前时间戳
const now = getCurrentTimestamp();

// 3. 处理日期范围查询
const [startTime, endTime] = processDateRange(event.date_range);

// 4. 在查询条件中使用
const queryCondition = {
    create_time: db.command.gte(startTime).lte(endTime)
};
```

## 前端页面处理

前端页面统一使用全局混入的 `timestamp-handler.js` 提供的方法处理时间戳：

```javascript
// 在Vue组件中可直接使用的方法：

// 1. 格式化时间戳为指定格式
this.formatTimestamp(timestamp, 'YYYY-MM-DD HH:mm:ss');

// 2. 确保是毫秒级时间戳
this.ensureTimestamp(timestamp);

// 3. 获取日期范围的开始和结束时间戳
const [startTime, endTime] = this.getDateRangeTimestamps(startDateStr, endDateStr);

// 4. 获取日期开始的时间戳
const dayStart = this.getStartOfDay(dateStr);

// 5. 获取日期结束的时间戳
const dayEnd = this.getEndOfDay(dateStr);
```

### 日期选择器与时间戳转换

使用日期选择器时，需要在页面方法中转换日期字符串和时间戳：

```javascript
// 日期选择器改变事件
handleDateChange(e) {
  const dateStr = e.detail.value; // 格式：'YYYY-MM-DD'
  
  // 转换为时间戳（日期开始时间）
  const timestamp = this.getStartOfDay(dateStr);
  
  // 用于搜索条件
  this.searchParams.date = timestamp;
}

// 处理日期范围查询
handleDateRangeSelect() {
  const [startTimestamp, endTimestamp] = this.getDateRangeTimestamps(
    this.startDateStr, 
    this.endDateStr
  );
  
  // 用于搜索条件
  this.searchParams.date_range = [startTimestamp, endTimestamp];
}
```

## 常见使用场景

### 1. 数据表格中显示格式化时间

```html
<view class="table-row" v-for="(item, index) in dataList" :key="index">
  <!-- 其他字段... -->
  <view class="td">{{formatTimestamp(item.create_time, 'YYYY-MM-DD HH:mm')}}</view>
</view>
```

### 2. 查询特定时间范围的数据

```javascript
// 云函数中查询一周内的数据
async getWeeklyData() {
  // 获取当前时间
  const now = getCurrentTimestamp();
  
  // 获取一周前的时间戳
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  oneWeekAgo.setHours(0, 0, 0, 0);
  const oneWeekAgoTimestamp = ensureTimestamp(oneWeekAgo);
  
  // 查询条件
  const where = {
    create_time: db.command.gt(oneWeekAgoTimestamp).lte(now)
  };
  
  // 执行查询
  const result = await db.collection('hotel_order')
    .where(where)
    .get();
    
  return result;
}
```

### 3. 前端日期范围选择器

```javascript
// 处理日期范围选择
handleDateRangeChange(type) {
  const now = new Date();
  let startDate, endDate;
  
  switch (type) {
    case 'today':
      // 今日
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
      break;
    case 'month':
      // 本月
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      break;
    // 其他范围...
  }
  
  // 转换为格式化的日期字符串用于显示
  this.dateRange.startDate = this.formatTimestamp(startDate, 'YYYY-MM-DD');
  this.dateRange.endDate = this.formatTimestamp(endDate, 'YYYY-MM-DD');
  
  // 获取时间戳用于查询
  this.searchParams.timeRange = [
    this.ensureTimestamp(startDate),
    this.ensureTimestamp(endDate)
  ];
}
```

## 时间戳转换工具

为了方便开发和调试，系统提供了时间戳转换云函数 `updateAllDateFields`，可以执行该云函数将数据库中所有时间字段批量转换为标准格式。

运行方式：

```javascript
// 在云函数调试控制台执行
uniCloud.callFunction({
  name: 'updateAllDateFields'
}).then(result => {
  console.log('转换结果:', result);
});
```

此外，开发中遇到时间戳问题可以借助以下在线工具：

- 时间戳转换工具：https://tool.lu/timestamp/
- 日期格式化参考：https://momentjs.com/docs/#/displaying/format/

---

如有任何关于时间处理的疑问，请联系系统开发团队。 