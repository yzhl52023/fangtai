# 前端代码更新指南

## 📋 需要更新的文件列表

以下是所有需要更新云函数调用的文件：

### 登录模块

- ✅ `pages/old/login/login.vue` - 已更新

### 首页/仪表盘

- ⏳ `pages/old/index/index.vue` - 待更新（3 处）

### 酒店管理

- ✅ `pages/old/hotel/hotel.vue` - 已更新（2 处）
- ⏳ `pages/old/hotel/rooms.vue` - 待更新（2 处）
- ⏳ `pages/old/hotel/room-edit.vue` - 待更新（5 处）
- ⏳ `pages/old/hotel/balance.vue` - 待更新
- ⏳ `pages/old/hotel/deposit.vue` - 待更新
- ⏳ `pages/old/hotel/edit.vue` - 待更新
- ⏳ `pages/old/hotel/add.vue` - 待更新

### 订单管理

- ⏳ `pages/old/order/order.vue` - 待更新（3 处）
- ⏳ `pages/old/order/order-detail.vue` - 待更新（3 处）
- ⏳ `pages/old/order/assign-cleaner.vue` - 待更新（3 处）

### 人员管理

- ⏳ `pages/old/person/person.vue` - 待更新（2 处）
- ⏳ `pages/old/person/edit.vue` - 待更新（2 处）
- ⏳ `pages/old/person/add.vue` - 待更新（1 处）

### 商品管理

- ⏳ `pages/old/product/product.vue` - 待更新（2 处）
- ⏳ `pages/old/product/product-pricing.vue` - 待更新（4 处）
- ⏳ `pages/old/product/editProduct.vue` - 待更新（2 处）

### 房间规格

- ⏳ `pages/old/room-spec/room-spec.vue` - 待更新（2 处）
- ⏳ `pages/old/room-spec/edit.vue` - 待更新（2 处）
- ⏳ `pages/old/room-spec/add.vue` - 待更新（1 处）

### 测试页面

- ⏳ `pages/old/test/fix-duplicate-test.vue` - 待更新（2 处）
- ⏳ `pages/old/test/balance-test.vue` - 待更新（1 处）

## 🔄 更新方法

### 方法 1：查找替换（推荐）

在每个文件中，将云函数调用从：

```javascript
// 旧方式
const result = await uniCloud.callFunction({
  name: '云函数名',
  data: {
    参数1: 值1,
    参数2: 值2,
  },
})
```

改为：

```javascript
// 新方式
const result = await uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: '云函数名', // 添加这一行
    参数1: 值1,
    参数2: 值2,
  },
})
```

### 方法 2：使用编辑器批量替换

#### 步骤 1：替换 name 参数

在 `pages/old/` 目录下，使用正则表达式查找替换：

**查找：** `name:\s*['"]([^'"]+)['"]`  
**替换为：** `name: 'old_hou_manage'`

#### 步骤 2：添加 action 参数

需要手动在每个 `data: {` 后面添加 `action: '原云函数名',`

## 📝 具体更新示例

### 示例 1：登录页面（已完成）

**文件：** `pages/old/login/login.vue`

**更新前：**

```javascript
const result = await uniCloud.callFunction({
  name: 'admin-login',
  data: {
    account: this.formData.account,
    password: this.formData.password,
  },
})
```

**更新后：**

```javascript
const result = await uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: 'admin-login',
    account: this.formData.account,
    password: this.formData.password,
  },
})
```

### 示例 2：酒店列表（已完成）

**文件：** `pages/old/hotel/hotel.vue`

**更新前：**

```javascript
const result = await uniCloud.callFunction({
  name: 'get-hotel-list',
  data: {
    hotel_name: this.searchKeyword,
    page: this.currentPage,
    pageSize: this.pageSize,
  },
})
```

**更新后：**

```javascript
const result = await uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: 'get-hotel-list',
    hotel_name: this.searchKeyword,
    page: this.currentPage,
    pageSize: this.pageSize,
  },
})
```

### 示例 3：首页仪表盘

**文件：** `pages/old/index/index.vue`

**更新前：**

```javascript
const result = await uniCloud.callFunction({
  name: 'get-dashboard-statistics',
})
```

**更新后：**

```javascript
const result = await uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: 'get-dashboard-statistics',
  },
})
```

### 示例 4：订单列表

**文件：** `pages/old/order/order.vue`

**更新前：**

```javascript
const { result } = await uniCloud.callFunction({
  name: 'getOrderList',
  data: {
    keyword: this.searchKeyword,
    status: this.filterStatus,
    page: this.currentPage,
    pageSize: this.pageSize,
  },
})
```

**更新后：**

```javascript
const { result } = await uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: 'getOrderList',
    keyword: this.searchKeyword,
    status: this.filterStatus,
    page: this.currentPage,
    pageSize: this.pageSize,
  },
})
```

## 🔍 需要更新的云函数名称清单

### 登录模块（1 个）

- `admin-login`

### 仪表盘模块（3 个）

- `get-dashboard-statistics`
- `get-system-settings`
- `update-system-setting`

### 酒店管理模块（7 个）

- `get-hotel-list`
- `get-hotel-detail`
- `add-hotel`
- `update-hotel`
- `delete-hotel`
- `get-area-list`
- `get-marketer-list`

### 房间管理模块（6 个）

- `get-hotel-room-list`
- `delete-hotel-room`
- `get-room-specs`
- `get-room-detail`
- `update-hotel-room`
- `add-hotel-room`

### 财务管理模块（4 个）

- `get-recharge-records`
- `update-hotel-balance`
- `get-deposit-records`
- `update-hotel-deposit`

### 订单管理模块（7 个）

- `getOrderList`
- `getAreaList`
- `auto_audit_order`
- `getOrderDetail`
- `getOrderRoomDetails`
- `saveRoomAssignments`
- `getCleanerDailyStats2`

### 人员管理模块（5 个）

- `getPersonList`
- `deletePerson`
- `getPersonDetail`
- `updatePerson`
- `addPerson`

### 商品管理模块（5 个）

- `get-task-product-list`
- `delete-task-product`
- `get-product-specs`
- `save-product-specs`
- `get-task-product-detail`

### 房间规格模块（5 个）

- `getRoomSpecs`
- `deleteRoomSpec`
- `getRoomSpecDetail`
- `updateRoomSpec`
- `addRoomSpec`

### 测试模块（1 个）

- `fix-duplicate-balance-records`

## ⚠️ 注意事项

### 1. 不要更新的云函数

以下云函数调用**不要修改**（它们属于 fangtai 新系统）：

- `fangtai-manage`
- `fangtai_cleaner_manage`
- `ttlock-manager`
- `operater-manage`

### 2. 保持参数不变

只需要：

1. 将 `name` 改为 `'old_hou_manage'`
2. 在 `data` 对象中添加 `action` 参数
3. 其他参数保持不变

### 3. 测试每个页面

更新后务必测试：

- 页面能否正常加载
- 数据能否正确显示
- 操作能否正常执行
- 错误提示是否正常

## 📊 更新进度

- ✅ 已完成：2 个文件
- ⏳ 待完成：约 30 个文件
- 📝 预计工作量：2-3 小时

## 🚀 快速更新步骤

1. **打开文件**
2. **Ctrl+F 查找** `uniCloud.callFunction`
3. **逐个检查**云函数名称
4. **添加 action 参数**
5. **修改 name 为** `'old_hou_manage'`
6. **保存文件**
7. **测试功能**

---

**创建时间：** 2024-12-20  
**更新状态：** 进行中  
**下一步：** 继续更新剩余文件
