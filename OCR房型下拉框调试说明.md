# OCR 房型下拉框调试说明

## 🔧 已修复的问题

### 1. 下拉框图层优先级问题

**问题**：下拉框被其他元素遮挡，无法显示

**解决方案**：

- ✅ 提高 z-index 到 9999
- ✅ 使用独立的 `.select-dropdown-spec` 类名
- ✅ 添加 `!important` 确保优先级
- ✅ 使用 `position: absolute` 确保浮动显示

### 2. 数据加载状态显示

**问题**：无法判断是否有数据

**解决方案**：

- ✅ 在选择器中显示数据数量：`(X个)`
- ✅ 加载中显示"正在加载..."
- ✅ 无数据时点击提示"暂无房间规格数据"
- ✅ 添加详细的控制台日志

## 🎨 UI 改进

### 修改前

```
匹配客房类型  [请选择房间规格 ▼]
```

### 修改后

```
匹配客房类型  [请选择房间规格 ▼ (5个)]
                ↑ 显示数据数量
```

### 加载中

```
匹配客房类型  [正在加载... ▼]
```

### 下拉框展开

```
匹配客房类型  [豪华大床房 ▼ (5个)]
              ┌─────────────────────────────┐
              │ 豪华大床房 | 1张床 | 35㎡    │ ← 高亮
              │ 标准双床房 | 2张床 | 28㎡    │
              │ 行政套房 | 2张床 | 50㎡      │
              └─────────────────────────────┘
              ↑ z-index: 99999
```

## 🔍 调试步骤

### 1. 打开浏览器开发者工具

```
F12 → Console 标签
```

### 2. 刷新页面

```
Ctrl + F5 强制刷新
```

### 3. 查看加载日志

应该看到：

```
🔍 [OCR] 开始加载房间规格...
🔍 [OCR] 酒店信息: { hotel_id: "xxx", ... }
🔍 [OCR] 酒店ID: xxx
🔍 [OCR] 数据库查询结果: { data: [...], affectedDocs: 0 }
✅ [OCR] 房间规格加载成功，数量: 5
✅ [OCR] 房间规格列表: [...]
```

### 4. 点击下拉框

应该看到：

```
🔍 [OCR] 切换规格选择器
🔍 [OCR] 当前状态: false
🔍 [OCR] 房间规格数量: 5
🔍 [OCR] 房间规格列表: [...]
🔍 [OCR] 新状态: true
```

### 5. 检查下拉框是否显示

- ✅ 下拉框应该浮动在其他元素上方
- ✅ 应该显示所有房间规格
- ✅ 鼠标悬停时高亮显示
- ✅ 点击选项后下拉框关闭

## 📊 数据检查

### 检查数据库中是否有数据

在 uniCloud Web 控制台执行：

```javascript
// 查询所有房间规格
db.collection('hotel_room_spec')
  .get()
  .then((res) => {
    console.log('总数:', res.data.length)
    console.table(res.data)
  })

// 查询特定酒店的房间规格
db.collection('hotel_room_spec')
  .where({ hotel_id: 'YOUR_HOTEL_ID' })
  .get()
  .then((res) => {
    console.log('该酒店的房间规格数量:', res.data.length)
    console.table(res.data)
  })
```

### 检查数据结构

每条记录应该包含：

```json
{
  "_id": "...",
  "hotel_spec_id": "spec_001",
  "hotel_spec_name": "豪华大床房",
  "hotel_id": "hotel_xxx",
  "beds_num": "1",
  "area": "35",
  "retail_price": 588,
  "sort_order": 0,
  "pianhao_str": "",
  "pianhao_str_meituan": ""
}
```

## ❓ 常见问题排查

### Q1: 下拉框还是不显示？

**检查步骤**：

1. 打开开发者工具 → Elements 标签
2. 找到 `.select-dropdown-spec` 元素
3. 检查 CSS 样式：
   - `display` 应该不是 `none`
   - `z-index` 应该是 `99999`
   - `position` 应该是 `absolute`
   - `visibility` 应该不是 `hidden`

**可能原因**：

- `v-if="showSpecSelect"` 条件不满足
- CSS 被其他样式覆盖
- 父元素设置了 `overflow: hidden`

### Q2: 点击下拉框没有反应？

**检查步骤**：

1. 查看控制台是否有日志输出
2. 检查 `toggleSpecSelect` 方法是否被调用
3. 检查 `hotelRoomSpecs.length` 是否大于 0

**可能原因**：

- 数据没有加载成功
- 事件绑定失败
- JavaScript 错误

### Q3: 显示"正在加载..."但一直不变？

**检查步骤**：

1. 查看控制台是否有错误日志
2. 检查 `loadHotelRoomSpecs` 方法是否执行
3. 检查数据库查询是否成功

**可能原因**：

- 数据库连接失败
- 权限配置问题
- `hotel_id` 为空或错误
- 数据库中没有数据

### Q4: 下拉框显示但是空的？

**检查步骤**：

1. 查看控制台日志中的 `hotelRoomSpecs` 数组
2. 检查数据库中是否有该酒店的房间规格
3. 检查 `hotel_id` 是否正确

**可能原因**：

- 数据库中没有该酒店的房间规格
- `hotel_id` 不匹配
- 数据查询条件错误

## 🔧 手动测试

### 测试 1：检查数据加载

```javascript
// 在浏览器控制台执行
console.log('酒店信息:', this.hotelInfo)
console.log('房间规格:', this.hotelRoomSpecs)
```

### 测试 2：手动触发加载

```javascript
// 在浏览器控制台执行
this.loadHotelRoomSpecs()
```

### 测试 3：手动打开下拉框

```javascript
// 在浏览器控制台执行
this.showSpecSelect = true
```

### 测试 4：检查 z-index

```javascript
// 在浏览器控制台执行
const dropdown = document.querySelector('.select-dropdown-spec')
if (dropdown) {
  console.log('z-index:', window.getComputedStyle(dropdown).zIndex)
  console.log('position:', window.getComputedStyle(dropdown).position)
  console.log('display:', window.getComputedStyle(dropdown).display)
}
```

## 📝 CSS 关键样式

```scss
.spec-selector-inline {
  position: relative;
  z-index: 10; // 基础层级

  .spec-select-wrapper {
    position: relative; // 为下拉框提供定位参考
  }

  .select-dropdown-spec {
    position: absolute;
    top: calc(100% + 4px); // 在选择器下方 4px
    left: 0;
    min-width: 400px;
    max-height: 300px;
    z-index: 99999 !important; // 最高优先级
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2); // 阴影效果
  }

  &:has(.select-dropdown-spec) {
    z-index: 9999 !important; // 展开时提升父元素层级
  }
}
```

## 🎯 验收标准

- [ ] 页面加载时显示"正在加载..."
- [ ] 加载完成后显示数据数量 `(X个)`
- [ ] 点击下拉框能正常展开
- [ ] 下拉框浮动在其他元素上方
- [ ] 显示所有房间规格
- [ ] 鼠标悬停时高亮显示
- [ ] 点击选项后下拉框关闭
- [ ] 选中的选项显示在选择器中
- [ ] 无数据时提示"暂无房间规格数据"
- [ ] 控制台有详细的调试日志

---

**更新时间**: 2024-12-16
**状态**: ✅ 已修复，待测试
