# 🎯 页面与云函数整合总结

## ✅ 已完成的工作

### 1. 页面目录重组

- ✅ 创建 `pages/old/` 目录
- ✅ 移动 13 个旧系统目录到 `pages/old/`
- ✅ 保留 `pages/fangtai/` 目录（新系统）
- ✅ 更新 `pages.json` 配置文件

### 2. 文档创建

- ✅ `OLD_PAGES_MIGRATION_GUIDE.md` - 迁移指南
- ✅ `CLOUD_FUNCTIONS_TO_DELETE.md` - 云函数删除清单
- ✅ `MIGRATION_SUMMARY.md` - 本总结文档

---

## 📊 统计数据

### 页面统计

- **旧系统页面数量：** 约 60+ 个 Vue 文件
- **新系统页面数量：** 约 40+ 个 Vue 文件（fangtai）
- **移动的目录数量：** 13 个

### 云函数统计

- **需要整合的云函数：** 44 个
- **保留的云函数：** 4 个（fangtai 相关）
- **新云函数名称：** `old_hou_manage`

---

## 📁 目录结构

```
pages/
├── old/                    # 旧系统页面（已移动）
│   ├── announcement/       # 公告管理
│   ├── area/              # 区域管理
│   ├── cleaner/           # 清扫人员管理
│   ├── common/            # 公共页面
│   ├── gateway/           # 网关
│   ├── hotel/             # 酒店管理
│   ├── index/             # 首页
│   ├── login/             # 登录
│   ├── order/             # 订单管理
│   ├── person/            # 人员管理
│   ├── product/           # 商品管理
│   ├── room-spec/         # 房间规格管理
│   └── test/              # 测试页面
│
└── fangtai/               # 新系统页面（保留）
    ├── index.vue          # 房态首页
    ├── login.vue          # 房态登录
    ├── new-order.vue      # 新建订单
    ├── edit-order.vue     # 编辑订单
    ├── booking-order.vue  # 预定订单
    ├── cancel-order.vue   # 取消订单
    ├── op-order.vue       # 订单操作
    ├── room_manage.vue    # 房间管理
    ├── setting.vue        # 系统设置
    ├── operater-manage.vue # 操作员管理
    ├── fangtai-order-index.vue # 订单列表
    ├── fangtai-clean-index.vue # 清扫首页
    ├── fangtai-cleaner-lst.vue # 清扫人员列表
    ├── fangtai-finance-accbook.vue # 记账管理
    ├── fangtai-finance-order.vue # 财务收支记录
    ├── fangtai-report-index.vue # 运营报表
    ├── tt_locks_index.vue # 通通锁
    ├── tt_lock_detail.vue # 通通锁配置
    └── ... (其他 fangtai 页面)
```

---

## 🔄 云函数整合方案

### 需要整合的 44 个云函数

#### 登录模块（1 个）

1. `admin-login`

#### 仪表盘模块（3 个）

2. `get-dashboard-statistics`
3. `get-system-settings`
4. `update-system-setting`

#### 酒店管理模块（7 个）

5. `get-hotel-list`
6. `get-hotel-detail`
7. `add-hotel`
8. `update-hotel`
9. `delete-hotel`
10. `get-area-list`
11. `get-marketer-list`

#### 房间管理模块（6 个）

12. `get-hotel-room-list`
13. `delete-hotel-room`
14. `get-room-specs`
15. `get-room-detail`
16. `update-hotel-room`
17. `add-hotel-room`

#### 财务管理模块（4 个）

18. `get-recharge-records`
19. `update-hotel-balance`
20. `get-deposit-records`
21. `update-hotel-deposit`

#### 订单管理模块（7 个）

22. `getOrderList`
23. `getAreaList`
24. `auto_audit_order`
25. `getOrderDetail`
26. `getOrderRoomDetails`
27. `saveRoomAssignments`
28. `getCleanerDailyStats2`

#### 人员管理模块（5 个）

29. `getPersonList`
30. `deletePerson`
31. `getPersonDetail`
32. `updatePerson`
33. `addPerson`

#### 商品管理模块（5 个）

34. `get-task-product-list`
35. `delete-task-product`
36. `get-product-specs`
37. `save-product-specs`
38. `get-task-product-detail`

#### 房间规格模块（5 个）

39. `getRoomSpecs`
40. `deleteRoomSpec`
41. `getRoomSpecDetail`
42. `updateRoomSpec`
43. `addRoomSpec`

#### 测试模块（1 个）

44. `fix-duplicate-balance-records`

### 保留的云函数（不要删除）

- `fangtai-manage` - 房态管理主函数
- `fangtai_cleaner_manage` - 清洁工管理
- `ttlock-manager` - 通通锁管理
- `operater-manage` - 操作员管理

---

## 📝 后续工作清单

### 阶段一：云函数整合（待完成）

- [ ] 1. 创建 `old_hou_manage` 云函数
- [ ] 2. 实现统一的 action 路由机制
- [ ] 3. 逐个整合 44 个云函数的功能
- [ ] 4. 添加错误处理和日志记录
- [ ] 5. 部署到云端测试

### 阶段二：前端代码更新（待完成）

- [ ] 1. 更新所有 `pages/old/` 下的页面
- [ ] 2. 将云函数调用改为 `old_hou_manage`
- [ ] 3. 添加 `action` 参数
- [ ] 4. 测试每个页面的功能

### 阶段三：测试验证（待完成）

- [ ] 1. 登录功能测试
- [ ] 2. 酒店管理功能测试
- [ ] 3. 订单管理功能测试
- [ ] 4. 人员管理功能测试
- [ ] 5. 财务管理功能测试
- [ ] 6. 其他功能测试

### 阶段四：清理工作（待完成）

- [ ] 1. 备份旧云函数代码
- [ ] 2. 删除 44 个旧云函数
- [ ] 3. 清理无用的代码和文件
- [ ] 4. 更新项目文档

---

## 🎯 预期收益

### 1. 代码组织更清晰

- 新旧系统分离，便于维护
- 目录结构更加合理

### 2. 云函数管理更简单

- 从 48 个云函数减少到 5 个
- 减少 90% 的云函数数量
- 降低维护成本

### 3. 开发效率提升

- 统一的调用方式
- 更容易定位问题
- 便于后续扩展

---

## ⚠️ 注意事项

1. **不要删除 fangtai 相关的云函数**

   - 这些是新系统正在使用的核心功能

2. **整合前做好备份**

   - 备份所有云函数代码
   - 备份数据库（如有必要）

3. **分步骤进行测试**

   - 每整合一个模块就测试一次
   - 确保功能正常后再继续

4. **保持文档更新**
   - 记录遇到的问题和解决方案
   - 更新相关文档

---

## 📞 联系方式

如有问题，请参考以下文档：

- `OLD_PAGES_MIGRATION_GUIDE.md` - 详细的迁移指南
- `CLOUD_FUNCTIONS_TO_DELETE.md` - 云函数删除清单

---

**创建时间：** 2024-12-20  
**当前状态：** 页面迁移完成，等待云函数整合  
**下一步：** 创建 `old_hou_manage` 云函数
