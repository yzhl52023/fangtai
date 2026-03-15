# 报表页面下拉框无法选中问题 - 解决方案

## 问题描述

8 个报表页面中的单选/多选下拉框(combox)可以显示,但无法选中选项。

## 根本原因

uni-app 的 `<checkbox>` 组件在某些情况下(特别是在弹窗或下拉面板中)无法正常触发点击事件,导致无法选中。

## 成功案例

`pages/fangtai/tt_lock_pwd_list.vue` 页面中的 combox 可以正常工作,因为它使用了以下方案:

- **H5 平台**: 使用原生 `<select>` 标签 (通过 `#ifdef H5` 条件编译)
- **其他平台**: 使用 uni-app 的 `<picker>` 组件

## 解决方案

### 方案 1: 完全自定义 checkbox (推荐)

**优点**: 跨平台兼容,完全可控
**缺点**: 需要自己实现样式

**实现步骤**:

1. 移除 `<checkbox-group>` 和 `<checkbox>` 组件
2. 使用 `<view>` 元素模拟 checkbox
3. 使用 `@click` 事件处理选中状态
4. 添加自定义样式

**示例代码**:

```vue
<template>
  <view
    v-for="option in options"
    :key="option.value"
    class="checkbox-item"
    @click="toggleItem(option.value)"
  >
    <view
      :class="[
        'custom-checkbox',
        selected.includes(option.value) ? 'checked' : '',
      ]"
    >
      <text v-if="selected.includes(option.value)" class="check-icon">✓</text>
    </view>
    <text class="checkbox-label">{{ option.text }}</text>
  </view>
</template>

<style scoped>
.checkbox-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  user-select: none;
}

.custom-checkbox {
  width: 18px;
  height: 18px;
  border: 2px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
  background: #fff;
}

.custom-checkbox.checked {
  background: #3498db;
  border-color: #3498db;
}

.check-icon {
  color: #fff;
  font-size: 12px;
  font-weight: bold;
}

.checkbox-label {
  margin-left: 10px;
  pointer-events: none;
}
</style>
```

### 方案 2: 条件编译 (参考 tt_lock_pwd_list.vue)

**优点**: 利用原生控件,更符合平台规范
**缺点**: 需要维护两套代码

**实现步骤**:

```vue
<!-- H5 平台使用原生 select -->
<!-- #ifdef H5 -->
<select v-model="selectedIndex" @change="onChange">
  <option v-for="(item, index) in options" :key="index" :value="index">
    {{ item.label }}
  </option>
</select>
<!-- #endif -->

<!-- 其他平台使用 picker -->
<!-- #ifndef H5 -->
<picker
  mode="selector"
  :range="options"
  range-key="label"
  :value="selectedIndex"
  @change="onChange"
>
  <view class="picker-value">{{ options[selectedIndex].label }}</view>
</picker>
<!-- #endif -->
```

## 已修复页面

✅ `pages/fangtai/fangtai-finance-order.vue` - 使用方案 1(完全自定义 checkbox)

## 待修复页面列表

### 1. pages/fangtai/fangtai-finance-accbook.vue

- **问题**: 记账本页面的操作人多选下拉框
- **修复方案**: 应用方案 1

### 2. pages/fangtai/fangtai-report-index.vue

- **问题**: 运营数据报表的筛选下拉框
- **修复方案**: 应用方案 1

### 3. pages/fangtai/fangtai-report-room.vue

- **问题**: 客房销售报表的筛选下拉框
- **修复方案**: 应用方案 1

### 4. pages/fangtai/fangtai-report-chuzulv.vue

- **问题**: 出租率统计报表的筛选下拉框
- **修复方案**: 应用方案 1

### 5. pages/fangtai/fangtai-report-cfrom.vue

- **问题**: 客源统计报表的筛选下拉框
- **修复方案**: 应用方案 1

### 6. pages/fangtai/clean-order-report.vue

- **问题**: 清扫任务统计报表的筛选下拉框
- **修复方案**: 应用方案 1

### 7. pages/fangtai/clean-staff-performance.vue

- **问题**: 人员清扫绩效报表的筛选下拉框
- **修复方案**: 应用方案 1

## 修复步骤模板

对于每个待修复页面,按以下步骤操作:

1. **定位问题代码**

   - 搜索 `<checkbox-group>` 和 `<checkbox>` 标签
   - 找到无法选中的下拉框/多选框

2. **替换为自定义实现**

   ```vue
   <!-- 旧代码 -->
   <checkbox-group>
     <label v-for="item in items" :key="item.id">
       <checkbox :value="item.id" :checked="selected.includes(item.id)" />
       <text>{{ item.name }}</text>
     </label>
   </checkbox-group>

   <!-- 新代码 -->
   <view
     v-for="item in items"
     :key="item.id"
     class="checkbox-item"
     @click="toggleItem(item.id)"
   >
     <view :class="['custom-checkbox', selected.includes(item.id) ? 'checked' : '']">
       <text v-if="selected.includes(item.id)" class="check-icon">✓</text>
     </view>
     <text class="checkbox-label">{{ item.name }}</text>
   </view>
   ```

3. **添加切换方法**

   ```javascript
   toggleItem(id) {
     const index = this.selected.indexOf(id)
     if (index > -1) {
       this.selected.splice(index, 1)
     } else {
       this.selected.push(id)
     }
   }
   ```

4. **添加样式** (复制上面的 CSS 样式)

5. **测试验证**
   - 打开页面
   - 点击下拉框
   - 尝试选中/取消选中选项
   - 确认状态正确更新

## 注意事项

1. **不要使用 `@click.stop`**: 在自定义实现中,不需要阻止事件冒泡
2. **添加 `user-select: none`**: 防止文本被选中
3. **添加 `pointer-events: none` 到文本**: 确保点击事件只在容器上触发
4. **保持数据响应式**: 使用 `splice` 而不是直接修改数组
5. **添加过渡动画**: 使用 `transition: all 0.2s` 提升用户体验

## 测试清单

修复完成后,对每个页面进行以下测试:

- [ ] 下拉框可以正常打开
- [ ] 可以点击选中选项
- [ ] 可以点击取消选中
- [ ] 选中状态正确显示(勾选图标)
- [ ] 确定按钮可以保存选择
- [ ] 取消按钮可以放弃更改
- [ ] 选中的选项正确显示在主界面
- [ ] 刷新页面后状态保持

## 相关文件

- ✅ 成功案例: `pages/fangtai/tt_lock_pwd_list.vue`
- ✅ 已修复: `pages/fangtai/fangtai-finance-order.vue`
- ✅ 测试页面: `pages/fangtai/test-checkbox.vue`
- 📝 参考文档: `operater-manage.vue` (toggleHotel 方法)
