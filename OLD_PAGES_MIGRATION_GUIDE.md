# 旧页面迁移指南

## 📁 目录结构变更

所有非 fangtai 的旧页面已经移动到 `pages/old/` 目录下。

### 移动的目录列表

```
pages/old/
├── announcement/      # 公告管理
├── area/             # 区域管理
├── cleaner/          # 清扫人员管理
├── common/           # 公共页面
├── gateway/          # 网关
├── hotel/            # 酒店管理
├── index/            # 首页
├── login/            # 登录
├── order/            # 订单管理
├── person/           # 人员管理
├── product/          # 商品管理
├── room-spec/        # 房间规格管理
└── test/             # 测试页面
```

### 保留的目录

```
pages/fangtai/        # 房态管理系统（新系统）
```

---

## 🔄 pages.json 更新

所有旧页面的路径已更新为 `pages/old/` 前缀：

**更新前：**

```json
"path": "pages/login/login"
```

**更新后：**

```json
"path": "pages/old/login/login"
```

---

## 📋 需要整合的云函数列表

以下 44 个云函数需要整合到新的 `old_hou_manage` 云函数中：

### 登录模块

1. `admin-login` - 管理员登录

### 仪表盘模块

2. `get-dashboard-statistics` - 获取仪表盘统计数据
3. `get-system-settings` - 获取系统设置
4. `update-system-setting` - 更新系统设置

### 酒店管理模块

5. `get-hotel-list` - 获取酒店列表
6. `get-hotel-detail` - 获取酒店详情
7. `add-hotel` - 添加酒店
8. `update-hotel` - 更新酒店信息
9. `delete-hotel` - 删除酒店
10. `get-area-list` - 获取区域列表
11. `get-marketer-list` - 获取市场负责人列表

### 房间管理模块

12. `get-hotel-room-list` - 获取酒店房间列表
13. `delete-hotel-room` - 删除酒店房间
14. `get-room-specs` - 获取房间规格列表
15. `get-room-detail` - 获取房间详情
16. `update-hotel-room` - 更新酒店房间
17. `add-hotel-room` - 添加酒店房间

### 财务管理模块

18. `get-recharge-records` - 获取充值记录（余额）
19. `update-hotel-balance` - 更新酒店余额
20. `get-deposit-records` - 获取押金记录
21. `update-hotel-deposit` - 更新酒店押金

### 订单管理模块

22. `getOrderList` - 获取订单列表
23. `getAreaList` - 获取区域列表（旧版）
24. `auto_audit_order` - 自动审核订单
25. `getOrderDetail` - 获取订单详情
26. `getOrderRoomDetails` - 获取订单房间详情
27. `saveRoomAssignments` - 保存房间分配
28. `getCleanerDailyStats2` - 获取清洁工每日统计

### 人员管理模块

29. `getPersonList` - 获取人员列表
30. `deletePerson` - 删除人员
31. `getPersonDetail` - 获取人员详情
32. `updatePerson` - 更新人员信息
33. `addPerson` - 添加人员

### 商品管理模块

34. `get-task-product-list` - 获取任务商品列表
35. `delete-task-product` - 删除任务商品
36. `get-product-specs` - 获取商品规格
37. `save-product-specs` - 保存商品规格
38. `get-task-product-detail` - 获取任务商品详情

### 房间规格模块

39. `getRoomSpecs` - 获取房间规格
40. `deleteRoomSpec` - 删除房间规格
41. `getRoomSpecDetail` - 获取房间规格详情
42. `updateRoomSpec` - 更新房间规格
43. `addRoomSpec` - 添加房间规格

### 测试模块

44. `fix-duplicate-balance-records` - 修复重复余额记录

---

## ⚠️ 注意事项

1. **不要删除 fangtai 相关的云函数**：

   - `fangtai-manage`
   - `fangtai_cleaner_manage`
   - `ttlock-manager`
   - `operater-manage`

2. **整合完成后需要删除的云函数**：

   - 上述列出的 44 个云函数在整合到 `old_hou_manage` 后可以删除

3. **前端代码需要更新**：
   - 所有调用旧云函数的地方需要改为调用 `old_hou_manage`
   - 需要添加 `action` 参数来指定具体操作

---

## 🔧 云函数整合示例

### 整合前

```javascript
// 调用单独的云函数
const result = await uniCloud.callFunction({
  name: 'get-hotel-list',
  data: {
    hotel_name: 'xxx',
    page: 1,
    pageSize: 20,
  },
})
```

### 整合后

```javascript
// 调用统一的云函数
const result = await uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: 'get-hotel-list', // 指定操作
    hotel_name: 'xxx',
    page: 1,
    pageSize: 20,
  },
})
```

---

## 📝 后续工作

1. ✅ 移动页面到 `pages/old/` 目录
2. ✅ 更新 `pages.json` 配置
3. ⏳ 创建 `old_hou_manage` 云函数
4. ⏳ 整合 44 个云函数到 `old_hou_manage`
5. ⏳ 更新前端代码调用方式
6. ⏳ 测试所有功能
7. ⏳ 删除旧的云函数

---

**更新时间：** 2024-12-20
**状态：** 页面迁移完成，等待云函数整合
