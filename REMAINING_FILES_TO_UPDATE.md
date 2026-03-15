# 剩余需要更新的文件清单

## 📋 还需要更新的模块

### 1. Hotel 模块（部分文件）

- ✅ pages/old/hotel/hotel.vue - delete-hotel (已更新)
- ⏳ pages/old/hotel/edit.vue - get-area-list, get-marketer-list, update-hotel
- ⏳ pages/old/hotel/deposit.vue - get-deposit-records (2 处), update-hotel-deposit
- ⏳ pages/old/hotel/balance.vue - get-recharge-records (2 处), update-hotel-balance
- ⏳ pages/old/hotel/add.vue - get-marketer-list, add-hotel (2 处)

### 2. Area 模块（3 个文件）

- ⏳ pages/old/area/area.vue - getAreas, deleteArea
- ⏳ pages/old/area/edit.vue - getAreaDetail, updateArea
- ⏳ pages/old/area/add.vue - addArea

### 3. Cleaner 模块（7 个文件）

- ⏳ pages/old/cleaner/cleaner.vue - cleaner-manage (list, delete)
- ⏳ pages/old/cleaner/edit.vue - cleaner-manage (area-list, detail, update)
- ⏳ pages/old/cleaner/add.vue - cleaner-manage (area-list, available-persons, add)
- ⏳ pages/old/cleaner/c_detail.vue - cleaner-manage (dashboard-statistics)
- ⏳ pages/old/cleaner/balance-records.vue - cleaner-manage (detail, balance-records)
- ⏳ pages/old/cleaner/balance-operation.vue - cleaner-manage (balance-operate)
- ⏳ pages/old/cleaner/area-priority.vue - cleaner-manage (area-priority-list, area-priority-save)

### 4. Announcement 模块（2 个文件）

- ⏳ pages/old/announcement/announcement.vue - announcement-manage (list, delete)
- ⏳ pages/old/announcement/create.vue - announcement-manage (create/update, detail)

### 5. 其他模块

- ⏳ pages/old/common/no-permission.vue - operater-manage (getOperaterPermissions)

### 6. 测试文件（不需要更新）

- ❌ pages/old/test/ttlock-test.vue - ttlock-manager (独立模块，不需要迁移)
- ❌ pages/old/test/date-continuity-test.vue - fangtai-manage (独立模块，不需要迁移)

---

## 📊 统计

### 已完成

- 24 个文件已完全更新
- 约 70 处云函数调用已迁移

### 待完成

- Hotel 模块：4 个文件，约 10 处调用
- Area 模块：3 个文件，约 6 处调用
- Cleaner 模块：7 个文件，约 15 处调用
- Announcement 模块：2 个文件，约 4 处调用
- 其他：1 个文件，1 处调用

**总计待完成：17 个文件，约 36 处调用**

---

## 🎯 建议

这些模块可能属于不同的业务域：

1. **Hotel 模块** - 应该迁移到 `old_hou_manage`
2. **Area 模块** - 应该迁移到 `old_hou_manage`
3. **Cleaner 模块** - 可能需要独立的 `cleaner-manage` 云函数
4. **Announcement 模块** - 可能需要独立的 `announcement-manage` 云函数

建议先确认这些模块是否都应该迁移到 `old_hou_manage`，还是保持独立的云函数。
