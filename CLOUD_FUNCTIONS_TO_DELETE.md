# 云函数删除清单

## ⚠️ 重要提示

**在删除这些云函数之前，请确保：**

1. ✅ 已创建并部署 `old_hou_manage` 云函数
2. ✅ 已将所有功能整合到 `old_hou_manage` 中
3. ✅ 已更新所有前端代码的调用方式
4. ✅ 已完成全面测试，确保所有功能正常

---

## 📋 需要删除的云函数列表（共 44 个）

### ✅ 可以删除的云函数

| 序号 | 云函数名称                      | 功能说明         | 使用页面                                           |
| ---- | ------------------------------- | ---------------- | -------------------------------------------------- |
| 1    | `admin-login`                   | 管理员登录       | pages/old/login/login.vue                          |
| 2    | `get-dashboard-statistics`      | 获取仪表盘统计   | pages/old/index/index.vue                          |
| 3    | `get-system-settings`           | 获取系统设置     | pages/old/index/index.vue                          |
| 4    | `update-system-setting`         | 更新系统设置     | pages/old/index/index.vue                          |
| 5    | `get-hotel-list`                | 获取酒店列表     | pages/old/hotel/hotel.vue                          |
| 6    | `get-hotel-detail`              | 获取酒店详情     | pages/old/hotel/edit.vue, balance.vue, deposit.vue |
| 7    | `add-hotel`                     | 添加酒店         | pages/old/hotel/add.vue                            |
| 8    | `update-hotel`                  | 更新酒店         | pages/old/hotel/edit.vue                           |
| 9    | `delete-hotel`                  | 删除酒店         | pages/old/hotel/hotel.vue                          |
| 10   | `get-area-list`                 | 获取区域列表     | pages/old/hotel/edit.vue, add.vue                  |
| 11   | `get-marketer-list`             | 获取市场负责人   | pages/old/hotel/edit.vue, add.vue                  |
| 12   | `get-hotel-room-list`           | 获取房间列表     | pages/old/hotel/rooms.vue                          |
| 13   | `delete-hotel-room`             | 删除房间         | pages/old/hotel/rooms.vue                          |
| 14   | `get-room-specs`                | 获取房间规格     | pages/old/hotel/room-edit.vue                      |
| 15   | `get-room-detail`               | 获取房间详情     | pages/old/hotel/room-edit.vue                      |
| 16   | `update-hotel-room`             | 更新房间         | pages/old/hotel/room-edit.vue                      |
| 17   | `add-hotel-room`                | 添加房间         | pages/old/hotel/room-edit.vue                      |
| 18   | `get-recharge-records`          | 获取充值记录     | pages/old/hotel/balance.vue                        |
| 19   | `update-hotel-balance`          | 更新余额         | pages/old/hotel/balance.vue                        |
| 20   | `get-deposit-records`           | 获取押金记录     | pages/old/hotel/deposit.vue                        |
| 21   | `update-hotel-deposit`          | 更新押金         | pages/old/hotel/deposit.vue                        |
| 22   | `getOrderList`                  | 获取订单列表     | pages/old/order/order.vue                          |
| 23   | `getAreaList`                   | 获取区域列表(旧) | pages/old/order/order.vue                          |
| 24   | `auto_audit_order`              | 自动审核订单     | pages/old/order/order.vue                          |
| 25   | `getOrderDetail`                | 获取订单详情     | pages/old/order/order-detail.vue                   |
| 26   | `getOrderRoomDetails`           | 获取订单房间详情 | pages/old/order/assign-cleaner.vue                 |
| 27   | `saveRoomAssignments`           | 保存房间分配     | pages/old/order/assign-cleaner.vue                 |
| 28   | `getCleanerDailyStats2`         | 获取清洁工统计   | pages/old/order/assign-cleaner.vue                 |
| 29   | `getPersonList`                 | 获取人员列表     | pages/old/person/person.vue                        |
| 30   | `deletePerson`                  | 删除人员         | pages/old/person/person.vue                        |
| 31   | `getPersonDetail`               | 获取人员详情     | pages/old/person/edit.vue                          |
| 32   | `updatePerson`                  | 更新人员         | pages/old/person/edit.vue                          |
| 33   | `addPerson`                     | 添加人员         | pages/old/person/add.vue                           |
| 34   | `get-task-product-list`         | 获取商品列表     | pages/old/product/product.vue                      |
| 35   | `delete-task-product`           | 删除商品         | pages/old/product/product.vue                      |
| 36   | `get-product-specs`             | 获取商品规格     | pages/old/product/product-pricing.vue              |
| 37   | `save-product-specs`            | 保存商品规格     | pages/old/product/product-pricing.vue              |
| 38   | `get-task-product-detail`       | 获取商品详情     | pages/old/product/editProduct.vue                  |
| 39   | `getRoomSpecs`                  | 获取房间规格     | pages/old/room-spec/room-spec.vue                  |
| 40   | `deleteRoomSpec`                | 删除房间规格     | pages/old/room-spec/room-spec.vue                  |
| 41   | `getRoomSpecDetail`             | 获取规格详情     | pages/old/room-spec/edit.vue                       |
| 42   | `updateRoomSpec`                | 更新房间规格     | pages/old/room-spec/edit.vue                       |
| 43   | `addRoomSpec`                   | 添加房间规格     | pages/old/room-spec/add.vue                        |
| 44   | `fix-duplicate-balance-records` | 修复重复记录     | pages/old/test/fix-duplicate-test.vue              |

---

## ❌ 不要删除的云函数

以下云函数被 `pages/fangtai/` 使用，**不要删除**：

| 云函数名称               | 功能说明       | 使用情况         |
| ------------------------ | -------------- | ---------------- |
| `fangtai-manage`         | 房态管理主函数 | fangtai 系统核心 |
| `fangtai_cleaner_manage` | 清洁工管理     | fangtai 清扫管理 |
| `ttlock-manager`         | 通通锁管理     | fangtai 门锁系统 |
| `operater-manage`        | 操作员管理     | fangtai 权限系统 |

---

## 🔧 删除步骤

### 1. 备份云函数代码

```bash
# 在删除前，建议备份所有云函数代码
# 可以将云函数代码复制到 backup 目录
```

### 2. 逐个删除云函数

在 uniCloud 控制台中：

1. 进入云函数列表
2. 找到对应的云函数
3. 点击删除按钮
4. 确认删除

### 3. 验证删除结果

删除后，检查：

- ✅ 前端功能是否正常
- ✅ 是否有报错
- ✅ 数据是否完整

---

## 📝 删除进度跟踪

使用以下清单跟踪删除进度：

```
登录模块：
[ ] admin-login

仪表盘模块：
[ ] get-dashboard-statistics
[ ] get-system-settings
[ ] update-system-setting

酒店管理模块：
[ ] get-hotel-list
[ ] get-hotel-detail
[ ] add-hotel
[ ] update-hotel
[ ] delete-hotel
[ ] get-area-list
[ ] get-marketer-list

房间管理模块：
[ ] get-hotel-room-list
[ ] delete-hotel-room
[ ] get-room-specs
[ ] get-room-detail
[ ] update-hotel-room
[ ] add-hotel-room

财务管理模块：
[ ] get-recharge-records
[ ] update-hotel-balance
[ ] get-deposit-records
[ ] update-hotel-deposit

订单管理模块：
[ ] getOrderList
[ ] getAreaList
[ ] auto_audit_order
[ ] getOrderDetail
[ ] getOrderRoomDetails
[ ] saveRoomAssignments
[ ] getCleanerDailyStats2

人员管理模块：
[ ] getPersonList
[ ] deletePerson
[ ] getPersonDetail
[ ] updatePerson
[ ] addPerson

商品管理模块：
[ ] get-task-product-list
[ ] delete-task-product
[ ] get-product-specs
[ ] save-product-specs
[ ] get-task-product-detail

房间规格模块：
[ ] getRoomSpecs
[ ] deleteRoomSpec
[ ] getRoomSpecDetail
[ ] updateRoomSpec
[ ] addRoomSpec

测试模块：
[ ] fix-duplicate-balance-records
```

---

**创建时间：** 2024-12-20  
**状态：** 等待整合完成后执行删除
