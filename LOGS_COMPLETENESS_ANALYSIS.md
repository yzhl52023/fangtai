# hotel_operater_logs 日志完整性分析报告

## 分析标准

每条操作员日志应包含：
1. ✅ **对象标识**: 明确操作了哪个对象（ID、名称等）
2. ✅ **before**: 操作前的值（对于修改/删除操作）
3. ✅ **after**: 操作后的值（对于新增/修改操作）
4. ✅ **关键字段**: 操作涉及的所有重要字段
5. ✅ **remark**: 操作说明（可选但推荐）

---

## 1. fangtai-manage/index.js

### ❌ 问题1: 行3348 - action类型错误
**位置**: 交换房型分组排序
**当前代码**:
```javascript
action: '修改订单',  // ❌ 错误
detail: {
  before: { [a_hotel_spec_id]: aOrder, [b_hotel_spec_id]: bOrder },
  after: { [a_hotel_spec_id]: bOrder, [b_hotel_spec_id]: aOrder },
  remark: '交换房型分组排序'
}
```
**问题**: action应该是 '房型维护' 而不是 '修改订单'
**建议修改**:
```javascript
action: '房型维护',
detail: {
  operation_type: 'swap_spec_order',
  before: { 
    [a_hotel_spec_id]: { sort_order: aOrder, spec_name: a.spec_name },
    [b_hotel_spec_id]: { sort_order: bOrder, spec_name: b.spec_name }
  },
  after: { 
    [a_hotel_spec_id]: { sort_order: bOrder, spec_name: a.spec_name },
    [b_hotel_spec_id]: { sort_order: aOrder, spec_name: b.spec_name }
  },
  remark: '交换房型分组排序'
}
```

### ❌ 问题2: 新增记账 - 缺少before
**位置**: 行240-255, 行3528-3543
**当前代码**:
```javascript
action: '新增记账',
detail: {
  acc_id: accId,
  io_type: ioType,
  amount: amount,
  category: data.category,
  pay_type: data.pay_type,
  book_time_str: timeStr,
  remark: data.remark || ''
}
```
**问题**: 新增操作虽然没有before，但应该明确标注
**建议修改**:
```javascript
detail: {
  before: null,  // 新增操作，无前值
  after: {
    acc_id: accId,
    io_type: ioType,
    amount: amount,
    category: data.category,
    pay_type: data.pay_type,
    book_time_str: timeStr,
    remark: data.remark || ''
  },
  operation_type: 'create'
}
```

### ⚠️ 问题3: 系统设置 - 可能缺少具体字段
**位置**: 行3057-3069
**当前代码**:
```javascript
action: '系统设置',
detail: {
  before: before || {},
  after: after || {},
  remark: `更新系统设置: ${settingKeys.join(', ')}`
}
```
**问题**: before/after 可能为空对象
**建议**: 确保 before/after 包含完整的字段信息

### ⚠️ 问题4: 房间管理 - 缺少房间名称
**位置**: 行3301-3313
**当前代码**:
```javascript
action: '房间管理',
detail: {
  before: { hotel_room_spec_id: room.hotel_room_spec_id, room_id: room_id },
  after: { hotel_room_spec_id: target_hotel_spec_id, room_id: room_id },
  remark: '移动房间到其他房型分组'
}
```
**建议修改**:
```javascript
detail: {
  operation_type: 'move_room_to_spec',
  room_id: room_id,
  room_number: room.room_number,  // 添加房间号
  before: { 
    hotel_room_spec_id: room.hotel_room_spec_id,
    spec_name: fromSpec.spec_name  // 添加原房型名称
  },
  after: { 
    hotel_room_spec_id: target_hotel_spec_id,
    spec_name: toSpec.spec_name  // 添加目标房型名称
  },
  remark: '移动房间到其他房型分组'
}
```

### ✅ 完整的日志示例（行3997-4030 - 拖拽房间订单）
```javascript
action: '修改订单',
detail: {
  operation_type: 'drag_room_order',
  ord_id: roomOrder.ord_id,
  tenant_name: mainOrder.tenant_name || '未知客人',
  before: {
    ord_room_id: event.ord_room_id,
    room_id: roomOrder.room_id,
    room_number: oldRoom.room_number || '未知房间',
    check_in_time: roomOrder.check_in_time_str,
    check_out_time: roomOrder.check_out_time_str
  },
  after: {
    room_id: event.new_room_id,
    room_number: newRoom.room_number || '新房间',
    check_in_time: event.check_in_time_str,
    check_out_time: event.check_out_time_str
  }
}
```
**评价**: ✅ 非常完整，包含所有关键信息

### ❌ 问题5: updateOrder - 缺少 hotel_id 和完整 before/after
**位置**: 行6598-6609
**当前代码**:
```javascript
action: '修改订单',
detail: {
  before: { order: originalOrder, rooms: originalRoomOrders.data },
  after: { order: (afterOrderData.data||[])[0], rooms: afterRoomsData.data||[] },
  remark: logDesc
}
```
**问题**: 包含了整个 order 对象和 rooms 数组，数据量太大，应该只记录变更的字段
**建议**: 只记录实际修改的字段

### ❌ 问题6: 系统设置 - updateHotelProfile (行8236-8244)
**当前代码**:
```javascript
action: '系统设置',
detail: { 
  before: { 
    name: before.name, 
    contact: before.contact, 
    phone: before.phone, 
    address: before.address, 
    welcome: before.welcome, 
    check_in_time_str: before.check_in_time_str, 
    check_out_time_str: before.check_out_time_str 
  }, 
  after: { ...upd } 
}
```
**问题**: 
1. 没有 hotel_id 标识
2. after 应该只包含修改后的完整值，而不是更新对象
**建议修改**:
```javascript
action: '系统设置',
detail: {
  hotel_id: hotel_id,  // 添加酒店ID
  operation_type: 'update_hotel_profile',
  before: { 
    name: before.name, 
    contact: before.contact, 
    phone: before.phone, 
    address: before.address, 
    welcome: before.welcome, 
    check_in_time_str: before.check_in_time_str, 
    check_out_time_str: before.check_out_time_str 
  }, 
  after: {  // 修改后的完整值
    name: upd.name || before.name,
    contact: upd.contact || before.contact,
    phone: upd.phone || before.phone,
    address: upd.address || before.address,
    welcome: upd.welcome || before.welcome,
    check_in_time_str: upd.check_in_time_str || before.check_in_time_str,
    check_out_time_str: upd.check_out_time_str || before.check_out_time_str
  },
  changed_fields: Object.keys(upd)  // 标注实际修改的字段
}
```

### ❌ 问题7: 本次对话新增的日志（通过 addOperaterLog 添加的）
**位置**: 使用 `addOperaterLog` 函数的地方
**需要检查的操作**:
- createSingleOrder
- createBatchOrders
- cancelOrder
- checkInOrder
- checkOutOrder
- cancelCheckIn
- cancelCheckOut
- updateAssignStatus
- updateRoomStatus
- createMaintenanceOrder
- cancelMaintenanceOrder

**问题**: 需要逐一检查每个调用点的 detail 参数是否完整

---

## 2. fangtai_cleaner_manage/index.js

### ⚠️ 需要检查的日志点
1. 安排清扫 (arrangeCleaning) - 行412-424
2. 新增清洁员 (addCleaner) - 行677-696
3. 清洁员区域优先级设置 (saveAreaPriorities) - 行960-978
4. 任务特殊定价 (saveRoomSpecPricingGroup) - 行1778-1786
5. 回滚余额 (operateBalance) - 行1404, 2122
6. 分配清扫任务 (assignSaveRoomAssignments) - 行1430-1447
7. 系统设置 (update_auto_shenhe_clean) - 行1656, 2196
8. 审核清扫订单 (auditOrders) - 行2232, 2250

---

## 3. ttlock-manager/index.js

### ❌ 需要全面补充 before/after
**所有门锁操作都需要补充完整的操作详情**:
1. 绑定门锁 (bind_room) - 需要添加 before: null (新绑定)
2. 解绑门锁 (unbind_room) - 需要添加 before (原绑定信息)
3. 新增门锁密码 (password_add) - 需要添加 before: null
4. 修改门锁密码 (password_update) - **必须添加 before**
5. 删除门锁密码 (password_delete) - **必须添加 before**
6. 重命名门锁 (renameLock) - **必须添加 before**
7. 修改门锁管理密码 (updateAdminPasscode) - **必须添加 before**
8. 配置门锁常开模式 (configurePassageMode) - **必须添加 before**
9. 设置门锁自动上锁 (setAutoLockTime) - **必须添加 before**
10. 修改门锁设置 (updateSetting) - **必须添加 before**

---

## 4. operater-manage/index.js

### ⚠️ 需要检查的日志点
1. 新增操作员 (addOperater) - before应为null
2. 修改操作员 (updateOperater) - **必须有完整before/after**
3. 删除操作员 (deleteOperater) - **必须有before**
4. 设置酒店权限 (setHotelPermission) - **必须有before/after**
5. 设置功能权限 (setFunctionPermission) - **必须有before/after**

---

## 5. fangtai-operater-login/index.js

### ⚠️ 需要检查
登录系统的日志是否包含：
- 登录IP
- 登录设备
- 登录时间
- before: null (登录操作无前值)
- after: { login_success: true }

---

## 修复优先级

### 🔴 高优先级（必须修复）
1. ttlock-manager 所有操作缺少 before
2. operater-manage 的修改/删除操作缺少 before
3. fangtai-manage 行3348 action类型错误
4. fangtai-manage updateHotelProfile 缺少 hotel_id

### 🟡 中优先级（建议修复）
1. 所有新增操作明确标注 before: null
2. 房间管理操作添加房间号、房型名称
3. updateOrder 只记录变更字段而非整个对象

### 🟢 低优先级（优化）
1. 统一 detail 结构，添加 operation_type 字段
2. 统一时间格式处理
3. 添加更详细的 remark

---

*分析时间: 2025-11-05*


