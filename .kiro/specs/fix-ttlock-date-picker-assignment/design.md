# Design Document

## Overview

本设计文档旨在修复通通锁密码管理页面中日期选择器的赋值问题。经过代码分析，问题的根本原因是 `hideOtherPickers` 方法通过直接操作 DOM 来隐藏旧的日期选择器弹窗，这种方式可能导致以下问题：

1. **DOM 操作破坏 Vue 事件绑定**：直接修改 DOM 元素的 style 属性可能导致 Vue 的事件监听器失效或混乱
2. **选择器弹窗重叠**：多个日期选择器弹窗可能同时存在于 DOM 中，用户点击"开始时间"选择器时，实际操作的可能是被隐藏的"结束时间"选择器
3. **事件冒泡和捕获问题**：隐藏的选择器虽然不可见，但其事件监听器可能仍然活跃

## Architecture

### 当前架构问题

```
用户点击"开始时间" → onDatePickerShow('randomStart')
                    ↓
              hideOtherPickers()
                    ↓
          通过 DOM 操作隐藏其他选择器
                    ↓
          【问题】可能破坏 Vue 事件绑定
                    ↓
          用户选择日期 → @change 事件触发
                    ↓
          【问题】可能触发错误的处理函数
                    ↓
          onRandomEndDateChange 被调用（错误！）
```

### 改进架构

```
用户点击"开始时间" → onDatePickerShow('randomStart')
                    ↓
              记录当前打开的选择器
                    ↓
              使用 Vue 方式关闭其他选择器
                    ↓
              确保事件绑定正确
                    ↓
          用户选择日期 → @change 事件触发
                    ↓
          onRandomStartDateChange 被调用（正确！）
```

## Components and Interfaces

### 1. 日期选择器管理器

**职责**：管理多个日期选择器的显示状态，确保同时只有一个选择器可见

**接口**：

```javascript
{
  // 当前打开的选择器标识
  currentOpenPicker: string | null,

  // 打开选择器
  openDatePicker(pickerName: string): void,

  // 关闭选择器
  closeDatePicker(pickerName: string): void,

  // 关闭所有其他选择器
  closeOtherPickers(currentPicker: string): void
}
```

### 2. 日期选择器组件增强

**改进方案**：为每个 `uni-datetime-picker` 添加唯一标识和控制属性

**模板结构**：

```vue
<uni-datetime-picker
  ref="uniqueRef"
  :key="uniqueKey"
  v-model="formField"
  @change="specificHandler"
  @show="() => onDatePickerShow('uniqueName')"
  @hide="onDatePickerHide"
  :disabled="shouldDisable"
/>
```

### 3. 事件处理函数隔离

**确保每个处理函数独立**：

- `onRandomStartDateChange` → 只修改 `randomForm.startDate`
- `onRandomEndDateChange` → 只修改 `randomForm.endDate`
- `onAddStartDateChange` → 只修改 `addForm.startDate`
- `onAddEndDateChange` → 只修改 `addForm.endDate`
- `onEditStartDateChange` → 只修改 `editForm.startDate`
- `onEditEndDateChange` → 只修改 `editForm.endDate`

## Data Models

### 日期选择器状态模型

```javascript
{
  // 当前打开的选择器名称
  currentOpenPicker: string | null,

  // 选择器可见性控制（新增）
  pickerVisibility: {
    randomStart: boolean,
    randomEnd: boolean,
    addStart: boolean,
    addEnd: boolean,
    editStart: boolean,
    editEnd: boolean
  },

  // 选择器引用映射
  pickerRefs: {
    randomStart: 'randomStartPicker',
    randomEnd: 'randomEndPicker',
    addStart: 'addStartPicker',
    addEnd: 'addEndPicker',
    editStart: 'editStartPicker',
    editEnd: 'editEndPicker'
  }
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: 日期选择器事件绑定正确性

_For any_ 日期选择器组件，当用户选择日期并触发 @change 事件时，该事件应该且只应该调用与该选择器对应的事件处理函数

**Validates: Requirements 1.3, 1.7**

### Property 2: 表单字段赋值正确性

_For any_ 日期选择操作，选择的日期值应该赋值给正确的表单字段（开始时间选择器 → startDate，结束时间选择器 → endDate）

**Validates: Requirements 1.3, 1.4**

### Property 3: 选择器显示唯一性

_For any_ 时刻，页面中最多只有一个日期选择器弹窗处于可见和可交互状态

**Validates: Requirements 1.1, 1.2, 1.5**

### Property 4: DOM 操作不破坏事件绑定

_For any_ 对日期选择器 DOM 的操作（包括隐藏、显示、层级调整），Vue 的事件绑定机制应该保持完整和正确

**Validates: Requirements 1.6, 2.2, 2.3, 2.5**

### Property 5: 输入框显示一致性

_For any_ 日期选择完成后，对应输入框中显示的日期值应该与表单数据模型中的值一致

**Validates: Requirements 1.8**

## Error Handling

### 1. 事件处理函数防御性编程

```javascript
onRandomStartDateChange(e) {
  // 验证事件来源
  if (!e || typeof e !== 'string') {
    console.error('Invalid date value:', e)
    return
  }

  // 验证当前打开的选择器
  if (this.currentOpenPicker !== 'randomStart') {
    console.warn('Event triggered from wrong picker:', this.currentOpenPicker)
    // 仍然处理，但记录警告
  }

  // 正常处理
  this.randomForm.startDateStr = e
  this.randomForm.startDate = this.dateStrToTimestamp(e)
}
```

### 2. 选择器状态异常恢复

```javascript
onDatePickerShow(pickerName) {
  // 如果检测到异常状态，重置所有选择器
  if (this.currentOpenPicker && this.currentOpenPicker !== pickerName) {
    console.warn('Multiple pickers open, resetting...')
    this.resetAllPickers()
  }

  this.currentOpenPicker = pickerName
  this.closeOtherPickers(pickerName)
}
```

### 3. DOM 操作失败处理

```javascript
closeOtherPickers(currentPicker) {
  try {
    // DOM 操作
    const containers = document.querySelectorAll('.uni-date-picker__container')
    // ... 操作逻辑
  } catch (error) {
    console.error('Failed to close other pickers:', error)
    // 降级方案：使用 Vue 方式关闭
    this.closePickersVueWay(currentPicker)
  }
}
```

## Testing Strategy

### Unit Tests

1. **事件处理函数测试**

   - 测试每个 `onXxxDateChange` 函数是否正确修改对应的表单字段
   - 测试事件参数验证逻辑
   - 测试异常输入的处理

2. **选择器状态管理测试**

   - 测试 `onDatePickerShow` 是否正确设置 `currentOpenPicker`
   - 测试 `onDatePickerHide` 是否正确清空 `currentOpenPicker`
   - 测试状态异常时的恢复逻辑

3. **DOM 操作测试**
   - 测试 `closeOtherPickers` 是否正确隐藏其他选择器
   - 测试 DOM 操作失败时的降级方案
   - 测试 z-index 调整逻辑

### Integration Tests

1. **完整流程测试**

   - 打开"获取随机密码"弹窗 → 选择开始时间 → 验证 `randomForm.startDate` 正确
   - 打开"获取随机密码"弹窗 → 选择结束时间 → 验证 `randomForm.endDate` 正确
   - 打开"添加自定义密码"弹窗 → 选择开始时间 → 验证 `addForm.startDate` 正确
   - 打开"添加自定义密码"弹窗 → 选择结束时间 → 验证 `addForm.endDate` 正确

2. **多选择器交互测试**

   - 打开开始时间选择器 → 不选择 → 打开结束时间选择器 → 验证只有结束时间选择器可见
   - 快速切换多个选择器 → 验证状态正确
   - 打开选择器后关闭弹窗 → 验证选择器状态被清理

3. **边界情况测试**
   - 在选择器打开时关闭弹窗 → 验证不会出现残留的选择器
   - 快速连续点击同一个选择器 → 验证不会出现重复的选择器
   - 在选择器动画过程中切换 → 验证状态正确

### Manual Testing Checklist

1. **基本功能验证**

   - [ ] 打开"获取随机密码"弹窗，点击"开始时间"，选择日期，验证开始时间字段正确
   - [ ] 打开"获取随机密码"弹窗，点击"结束时间"，选择日期，验证结束时间字段正确
   - [ ] 打开"添加自定义密码"弹窗，点击"开始时间"，选择日期，验证开始时间字段正确
   - [ ] 打开"添加自定义密码"弹窗，点击"结束时间"，选择日期，验证结束时间字段正确
   - [ ] 打开"修改密码"弹窗，点击"开始时间"，选择日期，验证开始时间字段正确
   - [ ] 打开"修改密码"弹窗，点击"结束时间"，选择日期，验证结束时间字段正确

2. **选择器显示验证**

   - [ ] 打开开始时间选择器，验证只有一个选择器弹窗可见
   - [ ] 打开开始时间选择器后，再打开结束时间选择器，验证旧的选择器被隐藏
   - [ ] 验证选择器的 z-index 正确，不会被其他元素遮挡

3. **控制台日志验证**
   - [ ] 打开开始时间选择器，查看控制台日志，验证 `onDatePickerShow('randomStart')` 被调用
   - [ ] 选择开始时间，查看控制台日志，验证 `onRandomStartDateChange` 被调用
   - [ ] 验证没有错误或警告日志

## Implementation Notes

### 解决方案 1：移除 DOM 操作，使用 Vue 响应式控制（推荐）

**优点**：

- 完全符合 Vue 的设计理念
- 不会破坏事件绑定
- 代码更清晰易维护

**实现**：

1. 移除 `hideOtherPickers` 方法中的 DOM 操作
2. 为每个选择器添加 `v-if` 或 `:disabled` 控制
3. 使用 `pickerVisibility` 数据模型控制显示

**缺点**：

- 需要修改模板结构
- 可能需要调整 z-index 控制逻辑

### 解决方案 2：保留 DOM 操作，但确保不破坏事件绑定（备选）

**优点**：

- 改动较小
- 保持现有的 z-index 控制逻辑

**实现**：

1. 在 `hideOtherPickers` 中只修改 `visibility` 和 `pointer-events`，不修改 `display`
2. 确保不移除或替换 DOM 元素
3. 在事件处理函数中添加验证逻辑

**缺点**：

- 仍然依赖 DOM 操作
- 可能存在潜在的兼容性问题

### 解决方案 3：使用 uni-datetime-picker 的 API 控制（最佳）

**优点**：

- 使用组件提供的官方 API
- 最稳定可靠
- 不会破坏内部逻辑

**实现**：

1. 研究 `uni-datetime-picker` 组件的 API
2. 使用 `ref` 调用组件的 `open()` 和 `close()` 方法
3. 在 `onDatePickerShow` 中关闭其他选择器

**缺点**：

- 需要查阅组件文档
- 可能需要升级组件版本

## Recommended Solution

**推荐使用解决方案 3 + 解决方案 1 的组合**：

1. **主要方案**：使用 `uni-datetime-picker` 的 API 控制选择器的打开和关闭
2. **辅助方案**：添加 Vue 响应式控制作为备份
3. **防御性编程**：在事件处理函数中添加验证逻辑

这种组合方案既能确保稳定性，又能提供多层保护，避免问题复发。
