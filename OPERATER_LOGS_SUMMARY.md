# 操作员日志记录汇总

本文档总结了系统中所有需要记录 `hotel_operater_logs` 日志的操作点。

## 📢 重要发现

在整理过程中，发现了 **6个以前就已经实现了日志记录的云函数**（第9节详细列出）：
1. ✅ `saveRoomAssignments` - 分配保洁、订单完成
2. ✅ `update-room-status` - 修改保洁、完成订单
3. ✅ `cancel-order` - 取消订单
4. ✅ `auto_audit_order` - 确认订单、分配保洁
5. ✅ `getOrderDetail` - 回滚状态
6. ✅ `create-hotel-order` - 创建订单

这些旧代码中的日志记录已经在正常工作，只是之前没有在本次对话中详细讨论。

⚠️ **命名不一致问题**: 发现 `订单完成` 和 `完成订单` 两个 action 名称，建议统一为 `完成订单`。

---

## 📋 日志记录要求

每条日志必须包含：
- `hotel_id`: 酒店ID
- `operater_id`: 操作员ID
- `action`: 操作类型（见下方枚举）
- `detail`: 操作详情（JSON对象，包含 before/after/remark 等）

---

## 1️⃣ 系统操作类

### 云函数：`fangtai-operater-login`
| Action | 说明 | 位置 |
|--------|------|------|
| `登录系统` | 操作员登录成功 | `fangtai-operater-login/index.js` |

### 前端：`FangtaiNavHeader.vue`
| Action | 说明 | 位置 |
|--------|------|------|
| `切换酒店` | 操作员切换当前工作酒店 | `FangtaiNavHeader.vue` handleHotelChange |

---

## 2️⃣ 订单管理类

### 云函数：`fangtai-manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `新增订单` / `创建订单` | 创建单个订单 | createSingleOrder | ord_id, room_ids, customer_name, check_in_date, check_out_date |
| `新增订单` / `创建订单` | 批量创建订单 | createBatchOrders | order_count, date_range, room_ids |
| `取消订单` | 取消订单 | cancelOrder | ord_id, cancel_reason |
| `修改订单` | 修改订单信息 | updateOrder | ord_id, before{...}, after{...} |
| `办理入住` | 订单入住 | checkInOrder | ord_id, room_ids, check_in_time |
| `办理退房` | 订单退房 | checkOutOrder | ord_id, room_ids, check_out_time |
| `办理入住` | 取消入住 | cancelCheckIn | ord_id, room_ids |
| `办理退房` | 取消退房 | cancelCheckOut | ord_id, room_ids |
| `修改订单` | 修改分配状态 | updateAssignStatus | ord_id, before_status, after_status |
| `新增订单` | 创建维修订单 | createMaintenanceOrder | ord_id, room_ids, maintenance_type |
| `取消订单` | 取消维修订单 | cancelMaintenanceOrder | ord_id, room_ids |

---

## 3️⃣ 房间管理类

### 云函数：`fangtai-manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `房间管理` | 修改房间状态 | updateRoomStatus | room_id, before_status, after_status |
| `房间管理` | 房间移动到房型 | roomMoveToSpec | room_id, from_spec_id, to_spec_id |
| `房型维护` | 房型重新排序 | roomSpecReorder | before_order, after_order |

---

## 4️⃣ 清扫管理类

### 云函数：`fangtai_cleaner_manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `安排清扫` | 安排清扫任务 | arrangeCleaning | room_ids, cleaner_id, clean_date |
| `审核清扫订单` | 审核清扫订单 | auditOrders | order_ids, count, before_status, after_status |
| `分配清扫任务` | 分配清扫任务到房间 | assignSaveRoomAssignments | order_id, total_rooms, cleaned_rooms, assignments |
| `新增清洁员` | 新增清洁员 | addCleaner | cleaner_id, cleaner_name |
| `清洁员区域优先级设置` | 设置清洁员区域优先级 | saveAreaPriorities | cleaner_id, priorities |
| `任务特殊定价` | 保存/删除特殊定价 | saveRoomSpecPricingGroup, deleteRoomSpecSpecialPricingGroup | pricing_group_id, room_spec, price |
| `回滚状态` | 回滚清扫订单状态 | orderRollbackStatus | order_id, before_status, after_status |
| `回滚余额` | 回滚清洁员余额 | operateBalance | cleaner_id, amount, operation_type |

---

## 5️⃣ 门锁管理类

### 云函数：`ttlock-manager`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `绑定门锁` | 绑定门锁到房间 | bind_room | lock_id, lock_name, lock_brand, room_id, room_number |
| `解绑门锁` | 解绑门锁 | unbind_room | lock_id, lock_name, lock_brand, room_id, room_number |
| `新增门锁密码` | 新增门锁密码 | password_add | lock_id, password_name, password, password_type, start_date, end_date |
| `修改门锁密码` | 修改门锁密码 | password_update | lock_id, password_id, password_name, new_password, start_date, end_date |
| `删除门锁密码` | 删除门锁密码 | password_delete | lock_id, password_id, delete_type |
| `重命名门锁` | 重命名门锁 | renameLock | lock_id, old_name, new_name |
| `修改门锁管理密码` | 修改门锁管理密码 | updateAdminPasscode | lock_id, change_type |
| `配置门锁常开模式` | 配置门锁常开模式 | configurePassageMode | lock_id, passage_mode, is_all_day, start_time, end_time, week_days |
| `设置门锁自动上锁` | 设置门锁自动上锁时间 | setAutoLockTime | lock_id, auto_lock_time |
| `修改门锁设置` | 修改门锁其他设置 | updateSetting | lock_id, setting_type, setting_value |

---

## 6️⃣ 操作员管理类

### 云函数：`operater-manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `新增操作员` | 新增操作员账号 | addOperater | operater_id, operater_name, phone |
| `修改操作员` | 修改操作员信息 | updateOperater | operater_id, before{...}, after{...} |
| `删除操作员` | 删除操作员账号 | deleteOperater | operater_id, operater_name |
| `分配权限` | 设置酒店权限 | setHotelPermission | operater_id, hotel_ids |
| `分配权限` | 设置功能权限 | setFunctionPermission | operater_id, function_permissions |

---

## 7️⃣ 财务管理类

### 云函数：`fangtai-manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `新增记账` | 新增记账本记录 | createAccBook, createAccBookInternal | acc_id, io_type, amount, category, pay_type, book_time_str, remark |

---

## 8️⃣ 系统设置类

### 云函数：`fangtai-manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `系统设置` | 修改酒店资料 | updateHotelProfile | hotel_id, before{...}, after{...} |
| `系统设置` | 修改酒店密码 | updateHotelProfile (密码部分) | hotel_id, password_changed: true |

### 云函数：`fangtai_cleaner_manage`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `系统设置` | 修改自动审核设置 | update_auto_shenhe_clean | hotel_id, before{auto_shenhe_clean}, after{auto_shenhe_clean} |

---

## 9️⃣ 以前已实现的日志记录（旧代码）

以下是在本次对话之前就已经存在的日志记录点：

### 云函数：`saveRoomAssignments`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `分配保洁` | 分配清扫任务到房间 | saveRoomAssignments/index.js | 房间分配变更列表 |
| `订单完成` ⚠️ | 所有房间清扫完成 | saveRoomAssignments/index.js | 订单完成信息 |

> ⚠️ **注意**: `订单完成` 和 `完成订单` 语义相同但命名不一致，建议统一为 `完成订单`

### 云函数：`update-room-status`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `修改保洁` | 更新房间清扫状态 | update-room-status/index.js | room_number, status, remark |
| `完成订单` | 订单所有房间已完成清扫 | update-room-status/index.js | 订单完成信息 |

### 云函数：`cancel-order`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `取消订单` | 取消订单操作 | cancel-order/index.js | ord_id, 原订单状态 |

### 云函数：`auto_audit_order`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `确认订单` | 系统自动审核订单 | auto_audit_order/index.js | 订单状态变更 |
| `分配保洁` | 系统自动分配清扫人员 | auto_audit_order/index.js | room_number, cleaner_name, cleaner_id |

### 云函数：`getOrderDetail`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `回滚状态` | 订单状态回滚 | getOrderDetail/index.js | old_status, rollback_status |

### 云函数：`create-hotel-order`
| Action | 说明 | 位置 | Detail内容 |
|--------|------|------|-----------|
| `创建订单` | 创建新订单 | create-hotel-order/index.js | total_price, room_count |

---

## 📊 操作类型枚举（43个）

### 完整枚举列表
```javascript
const ACTION_TYPES = [
  // 系统操作（3个）
  '登录系统',
  '切换酒店',
  '系统设置',
  
  // 订单管理（10个）
  '办理入住',
  '新增订单',
  '创建订单',
  '删除订单',
  '取消订单',
  '修改订单',
  '确认订单',
  '完成订单',
  '办理退房',
  '办理换房',
  
  // 保洁管理（2个）
  '修改保洁',
  '分配保洁',
  
  // 房间管理（5个）
  '房型维护',
  '新增房型',
  '修改房型',
  '删除房型',
  '房间管理',
  
  // 财务管理（2个）
  '新增记账',
  '回滚余额',
  
  // 操作员管理（4个）
  '新增操作员',
  '修改操作员',
  '删除操作员',
  '分配权限',
  
  // 门锁管理（10个）
  '绑定门锁',
  '解绑门锁',
  '新增门锁密码',
  '修改门锁密码',
  '删除门锁密码',
  '重命名门锁',
  '修改门锁管理密码',
  '配置门锁常开模式',
  '设置门锁自动上锁',
  '修改门锁设置',
  
  // 清扫管理（6个）
  '新增清洁员',
  '清洁员区域优先级设置',
  '任务特殊定价',
  '安排清扫',
  '审核清扫订单',
  '分配清扫任务',
  
  // 其他操作（1个）
  '回滚状态'
]
```

---

## 🔧 实现检查清单

### 云函数端（本次对话新增）
- [x] `fangtai-manage/index.js` - 已添加 `addOperaterLog` 函数
- [x] `fangtai_cleaner_manage/index.js` - 已添加日志记录
- [x] `ttlock-manager/index.js` - 已添加 `addOperaterLog` 函数
- [x] `operater-manage/index.js` - 已添加日志记录

### 云函数端（以前已有）
- [x] `saveRoomAssignments/index.js` - 已有日志记录（分配保洁、订单完成）
- [x] `update-room-status/index.js` - 已有日志记录（修改保洁、完成订单）
- [x] `cancel-order/index.js` - 已有日志记录（取消订单）
- [x] `auto_audit_order/index.js` - 已有日志记录（确认订单、分配保洁）
- [x] `getOrderDetail/index.js` - 已有日志记录（回滚状态）
- [x] `create-hotel-order/index.js` - 已有日志记录（创建订单）

### 前端参数传递
- [x] `pages/fangtai/index.vue` - 传递 `operater_id`
- [x] `pages/fangtai/tt_locks_index.vue` - 传递 `operater_id`
- [x] `pages/fangtai/tt_lock_pwd_list.vue` - 传递 `operater_id`
- [x] `pages/fangtai/tt_lock_detail.vue` - 传递 `operater_id`
- [x] `pages/fangtai/fangtai-order-cleaner.vue` - 传递 `operater_id`
- [x] `pages/fangtai/fangtai-clean-index.vue` - 传递 `operater_id`
- [x] `pages/fangtai/cleaner-assign-detail.vue` - 传递 `admin_id`
- [x] `pages/fangtai/setting.vue` - 传递 `operater_id`
- [x] `pages/fangtai/room_manage.vue` - 传递 `operater_id`
- [x] `pages/fangtai/operater-manage.vue` - 传递 `admin_id`
- [x] `pages/fangtai/components/FangtaiNavHeader.vue` - 传递 `operater_id`

### 日志查看页面
- [x] `pages/fangtai/filter-panel-demo.vue` - 操作类型枚举已更新（43个）

---

## 📝 日志格式示例

```javascript
{
  logs_id: "HOLOG_1698765432000_ABC123",
  logs_time: Date,
  logs_time_str: "2025-11-05 14:30:45",
  operater_id: "OP123456",
  hotel_id: "HOTEL_001",
  action: "新增订单",
  detail: {
    ord_id: "ORD_123",
    customer_name: "张三",
    check_in_date: "2025-11-10",
    check_out_date: "2025-11-12",
    room_ids: ["R101", "R102"]
  }
}
```

对于需要记录变更的操作，使用 `before` 和 `after`：

```javascript
{
  // ... 基础字段
  action: "修改订单",
  detail: {
    ord_id: "ORD_123",
    before: {
      customer_name: "张三",
      phone: "13800138000"
    },
    after: {
      customer_name: "李四",
      phone: "13900139000"
    }
  }
}
```

---

## 🎯 涉及的云函数文件

### 主要云函数（已在上文详细列出）
1. **uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js** (订单、房间、财务、系统设置)
2. **uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js** (清扫、清洁员)
3. **uniCloud-aliyun/cloudfunctions/ttlock-manager/index.js** (门锁)
4. **uniCloud-aliyun/cloudfunctions/operater-manage/index.js** (操作员)
5. **uniCloud-aliyun/cloudfunctions/fangtai-operater-login/index.js** (登录)

### 其他已有日志的云函数（以前写的）
6. **uniCloud-aliyun/cloudfunctions/saveRoomAssignments/index.js** 
   - `分配保洁` - 分配清扫任务
   - `订单完成` - 所有房间清扫完成
7. **uniCloud-aliyun/cloudfunctions/update-room-status/index.js**
   - `修改保洁` - 更新房间清扫状态
   - `完成订单` - 订单所有房间已完成清扫
8. **uniCloud-aliyun/cloudfunctions/cancel-order/index.js**
   - `取消订单` - 取消订单操作
9. **uniCloud-aliyun/cloudfunctions/auto_audit_order/index.js**
   - `确认订单` - 系统自动审核订单
   - `分配保洁` - 系统自动分配清扫人员
10. **uniCloud-aliyun/cloudfunctions/getOrderDetail/index.js**
    - `回滚状态` - 订单状态回滚
11. **uniCloud-aliyun/cloudfunctions/create-hotel-order/index.js**
    - `创建订单` - 创建新订单

---

## 🎯 涉及的前端页面

1. **pages/fangtai/index.vue** - 主房态页面
2. **pages/fangtai/tt_locks_index.vue** - 门锁列表
3. **pages/fangtai/tt_lock_pwd_list.vue** - 门锁密码管理
4. **pages/fangtai/tt_lock_detail.vue** - 门锁详情
5. **pages/fangtai/fangtai-order-cleaner.vue** - 安排清扫
6. **pages/fangtai/fangtai-clean-index.vue** - 清扫管理
7. **pages/fangtai/cleaner-assign-detail.vue** - 分配清扫任务
8. **pages/fangtai/setting.vue** - 系统设置
9. **pages/fangtai/room_manage.vue** - 房间管理
10. **pages/fangtai/operater-manage.vue** - 操作员管理
11. **pages/fangtai/components/FangtaiNavHeader.vue** - 导航栏
12. **pages/fangtai/filter-panel-demo.vue** - 日志查看

---

## 📈 完整统计表

| Action类型 | 分类 | 实现位置 | 实现时间 |
|-----------|------|----------|----------|
| 登录系统 | 系统操作 | fangtai-operater-login | 本次对话 |
| 切换酒店 | 系统操作 | FangtaiNavHeader.vue | 本次对话 |
| 系统设置 | 系统操作 | fangtai-manage, fangtai_cleaner_manage | 本次对话 |
| 办理入住 | 订单管理 | fangtai-manage | 本次对话 |
| 新增订单 | 订单管理 | fangtai-manage | 本次对话 |
| 创建订单 | 订单管理 | create-hotel-order | **以前已有** |
| 删除订单 | 订单管理 | fangtai-manage | 本次对话 |
| 取消订单 | 订单管理 | cancel-order | **以前已有** |
| 修改订单 | 订单管理 | fangtai-manage | 本次对话 |
| 确认订单 | 订单管理 | auto_audit_order, fangtai_cleaner_manage | **以前已有** |
| 完成订单 | 订单管理 | update-room-status | **以前已有** |
| 订单完成 ⚠️ | 订单管理 | saveRoomAssignments | **以前已有** (建议改为"完成订单") |
| 办理退房 | 订单管理 | fangtai-manage | 本次对话 |
| 办理换房 | 订单管理 | fangtai-manage | 本次对话 |
| 修改保洁 | 清扫管理 | update-room-status | **以前已有** |
| 分配保洁 | 清扫管理 | saveRoomAssignments, auto_audit_order | **以前已有** |
| 安排清扫 | 清扫管理 | fangtai_cleaner_manage | 本次对话 |
| 审核清扫订单 | 清扫管理 | fangtai_cleaner_manage | 本次对话 |
| 分配清扫任务 | 清扫管理 | fangtai_cleaner_manage | 本次对话 |
| 新增清洁员 | 清扫管理 | fangtai_cleaner_manage | 本次对话 |
| 清洁员区域优先级设置 | 清扫管理 | fangtai_cleaner_manage | 本次对话 |
| 任务特殊定价 | 清扫管理 | fangtai_cleaner_manage | 本次对话 |
| 回滚状态 | 清扫管理 | getOrderDetail, fangtai_cleaner_manage | **以前已有** |
| 回滚余额 | 财务管理 | fangtai_cleaner_manage | 本次对话 |
| 房型维护 | 房间管理 | fangtai-manage | 本次对话 |
| 新增房型 | 房间管理 | - | 枚举中（未实现） |
| 修改房型 | 房间管理 | - | 枚举中（未实现） |
| 删除房型 | 房间管理 | - | 枚举中（未实现） |
| 房间管理 | 房间管理 | fangtai-manage | 本次对话 |
| 新增记账 | 财务管理 | fangtai-manage | 本次对话 |
| 新增操作员 | 操作员管理 | operater-manage | 本次对话 |
| 修改操作员 | 操作员管理 | operater-manage | 本次对话 |
| 删除操作员 | 操作员管理 | operater-manage | 本次对话 |
| 分配权限 | 操作员管理 | operater-manage | 本次对话 |
| 绑定门锁 | 门锁管理 | ttlock-manager | 本次对话 |
| 解绑门锁 | 门锁管理 | ttlock-manager | 本次对话 |
| 新增门锁密码 | 门锁管理 | ttlock-manager | 本次对话 |
| 修改门锁密码 | 门锁管理 | ttlock-manager | 本次对话 |
| 删除门锁密码 | 门锁管理 | ttlock-manager | 本次对话 |
| 重命名门锁 | 门锁管理 | ttlock-manager | 本次对话 |
| 修改门锁管理密码 | 门锁管理 | ttlock-manager | 本次对话 |
| 配置门锁常开模式 | 门锁管理 | ttlock-manager | 本次对话 |
| 设置门锁自动上锁 | 门锁管理 | ttlock-manager | 本次对话 |
| 修改门锁设置 | 门锁管理 | ttlock-manager | 本次对话 |

**统计概览**:
- 总操作类型: 44个（含1个待统一命名）
- 本次对话新增: 33个
- 以前已有: 11个
- 未实现但在枚举中: 3个（新增/修改/删除房型）

---

*最后更新: 2025-11-05*

