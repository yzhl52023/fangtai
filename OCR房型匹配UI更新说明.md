# OCR 房型匹配 UI 更新说明

## 📝 更新内容

### 1. 文字修改

- ✅ "匹配规格" → "匹配客房类型"
- ✅ 文字颜色改为红色（#f5576c）

### 2. 布局修改

- ✅ Label 和 Combobox 在同一行显示（不换行）
- ✅ 使用 `flex-direction: row` 实现内联布局

### 3. 数据加载修复

- ✅ 修复了房型没有加载的问题
- ✅ 原因：`hotel_room_spec` 表中没有 `hotel_id` 字段
- ✅ 解决：去掉 `where` 条件，加载所有房间规格

## 🎨 UI 效果

### 修改前

```
┌─────────────────────────────────────┐
│ 匹配规格                             │  ← 黑色文字，独占一行
├─────────────────────────────────────┤
│ 请选择房间规格                  ▼   │  ← Combobox 在下一行
└─────────────────────────────────────┘
```

### 修改后

```
┌─────────────────────────────────────────────────────┐
│ 匹配客房类型  请选择房间规格              ▼         │
│ ↑ 红色文字    ↑ Combobox 在同一行                   │
└─────────────────────────────────────────────────────┘
```

## 🔧 技术实现

### 1. HTML 结构修改

**修改前**：

```vue
<view class="field-section select-wrapper">
  <text class="field-label">匹配规格</text>
  <view class="field-content">
    <view class="custom-select">...</view>
  </view>
</view>
```

**修改后**：

```vue
<view class="field-section spec-selector-inline">
  <text class="field-label-red">匹配客房类型</text>
  <view class="custom-select">...</view>
</view>
```

### 2. CSS 样式新增

**新增红色 Label 样式**：

```scss
.field-label-red {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #f5576c; // 红色
  min-width: 120px;
  padding-top: 10px;
  flex-shrink: 0;
}
```

**新增内联布局样式**：

```scss
&.spec-selector-inline {
  position: relative;
  z-index: 1;
  flex-direction: row; // 横向排列
  align-items: center; // 垂直居中
  gap: 15px; // 间距

  .field-label-red {
    padding-top: 0;
  }

  .custom-select {
    flex: 0 0 auto;
  }

  .select-dropdown {
    left: 120px; // label 宽度 + gap
  }
}
```

### 3. 数据加载修复

**修改前**（有问题）：

```javascript
async loadHotelRoomSpecs() {
  const db = uniCloud.database()
  const res = await db
    .collection('hotel_room_spec')
    .where({ hotel_id: this.hotelInfo.hotel_id })  // ❌ 表中没有这个字段
    .get()

  this.hotelRoomSpecs = res.data || []
}
```

**修改后**（已修复）：

```javascript
async loadHotelRoomSpecs() {
  const db = uniCloud.database()
  const res = await db
    .collection('hotel_room_spec')
    .get()  // ✅ 加载所有房间规格

  this.hotelRoomSpecs = res.data || []
  console.log('✅ [OCR] 房间规格加载成功，数量:', this.hotelRoomSpecs.length)
}
```

## 🔍 调试信息

### 控制台日志

修改后会输出以下日志：

```
🔍 [OCR] 开始加载房间规格...
🔍 [OCR] 数据库查询结果: { data: [...], affectedDocs: 0 }
✅ [OCR] 房间规格加载成功，数量: 5
✅ [OCR] 房间规格列表: [
  { hotel_spec_id: 'spec_001', hotel_spec_name: '豪华大床房', ... },
  { hotel_spec_id: 'spec_002', hotel_spec_name: '标准双床房', ... },
  ...
]
```

### 如果加载失败

```
❌ [OCR] 加载房间规格失败: Error: ...
❌ [OCR] 错误详情: 权限不足 / 网络错误 / ...
```

## 📊 数据库表结构

### hotel_room_spec 表

**字段列表**：

- `_id`: Document ID（自动生成）
- `hotel_spec_id`: 房间规格 ID（如 "spec_001"）
- `hotel_spec_name`: 房间规格名称（如 "豪华大床房"）
- `beds_num`: 床位数（如 "1"）
- `area`: 面积（如 "35"）
- `retail_price`: 零售价（如 588）
- `pianhao_str`: 通用平台偏好字符串（新增）
- `pianhao_str_meituan`: 美团平台偏好字符串（新增）

**注意**：

- ❌ 表中没有 `hotel_id` 字段
- ✅ 这是一个全局的房间规格表
- ✅ 所有酒店共享相同的规格列表

## 🧪 测试步骤

### 1. 清除浏览器缓存

```
Ctrl + Shift + Delete
或
Ctrl + F5 强制刷新
```

### 2. 打开 OCR 识别页面

```
pages/fangtai/ocr-preview.vue
```

### 3. 打开浏览器开发者工具

```
F12 → Console 标签
```

### 4. 查看日志

```
应该看到：
✅ [OCR] 房间规格加载成功，数量: X
```

### 5. 上传图片并识别

```
识别完成后，应该看到：
- "匹配客房类型"（红色文字）
- Combobox 在同一行
- 点击下拉框，显示所有房间规格
```

## ❓ 常见问题

### Q1: 为什么文字还是黑色的？

**A**: 请检查：

1. 浏览器缓存是否已清除（Ctrl + F5）
2. 样式是否正确应用（F12 → Elements → 检查元素）
3. CSS 类名是否正确（应该是 `field-label-red`）

### Q2: 为什么 Combobox 还是在下一行？

**A**: 请检查：

1. HTML 结构是否正确（应该是 `spec-selector-inline`）
2. CSS 样式是否正确（`flex-direction: row`）
3. 浏览器是否支持 Flexbox

### Q3: 为什么房间规格还是没有加载？

**A**: 请检查：

1. 控制台是否有错误日志
2. 数据库中是否有数据（uniCloud Web 控制台）
3. 数据库权限是否正确配置
4. 网络连接是否正常

### Q4: 下拉列表位置不对？

**A**: 调整 CSS 中的 `left` 值：

```scss
.select-dropdown {
  left: 120px; // 根据实际 label 宽度调整
}
```

## 📝 相关文件

- **主文件**: `pages/fangtai/ocr-preview.vue`
- **数据库 Schema**: `uniCloud-aliyun/database/hotel_room_spec.schema.json`
- **测试指南**: `PC端OCR房型匹配测试指南.md`
- **实现状态**: `.kiro/specs/pc-ocr-room-preference-and-template/IMPLEMENTATION_STATUS.md`

---

**更新时间**: 2024-12-16
**更新内容**: UI 布局优化 + 数据加载修复
**状态**: ✅ 已完成
