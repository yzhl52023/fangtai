# hotel_operater_logs 日志完整性修复指南

## 修复原则

所有操作日志的 `detail` 字段必须遵循以下结构：

```javascript
detail: {
  operation_type: '操作类型',  // 可选：create, update, delete, move, bind, etc.
  // 对象标识
  object_id: 'xxx',
  object_name: 'xxx',
  // 操作前后值
  before: {  // 修改/删除操作必须有
    field1: value1,
    field2: value2
  },
  after: {  // 新增/修改操作必须有
    field1: new_value1,
    field2: new_value2
  },
  remark: '操作说明'  // 可选
}
```

### 特殊情况

1. **新增操作**: `before: null`
2. **删除操作**: `after: null`
3. **查询操作**: 一般不记录日志

---

## 修复清单

### ✅ 已修复

1. ✅ fangtai-manage行3348 - action类型从'修改订单'改为'房型维护'，并添加完整的房型名称

### 🔴 待修复 - ttlock-manager.js (所有操作)

#### 模板代码：修改类操作

对于所有 **修改** 类操作（重命名、修改密码、修改设置等），需要：
1. 在调用 addOperaterLog 之前，先查询原始数据
2. 将原始数据放入 before
3. 将新数据放入 after

**示例：renameLock**

```javascript
// 原代码（缺少before）
await addOperaterLog(db, data.operater_id, data.hotel_id, '重命名门锁', {
  lock_id: data.lock_id,
  old_name: data.old_lock_alias,
  new_name: data.lockAlias
});

// 修改后（完整）
await addOperaterLog(db, data.operater_id, data.hotel_id, '重命名门锁', {
  operation_type: 'rename',
  lock_id: data.lock_id,
  before: {
    lock_name: data.old_lock_alias || '未知'
  },
  after: {
    lock_name: data.lockAlias
  },
  remark: `门锁重命名: ${data.old_lock_alias} -> ${data.lockAlias}`
});
```

#### 待修复列表

1. **password_update** (修改门锁密码)
   ```javascript
   // 需要先查询原密码信息
   const beforePassword = await queryPasswordInfo(lockId, passwordId);
   
   detail: {
     operation_type: 'update_password',
     lock_id: data.lock_id,
     password_id: data.password_id,
     before: {
       password_name: beforePassword.password_name,
       password: beforePassword.password,  // 或 '***' 隐藏
       start_date: beforePassword.start_date,
       end_date: beforePassword.end_date
     },
     after: {
       password_name: data.password_name,
       password: data.new_password,  // 或 '***' 隐藏
       start_date: data.start_date,
       end_date: data.end_date
     }
   }
   ```

2. **password_delete** (删除门锁密码)
   ```javascript
   // 需要先查询密码信息
   const beforePassword = await queryPasswordInfo(lockId, passwordId);
   
   detail: {
     operation_type: 'delete_password',
     lock_id: data.lock_id,
     password_id: data.password_id,
     before: {
       password_name: beforePassword.password_name,
       password_type: beforePassword.password_type,
       start_date: beforePassword.start_date,
       end_date: beforePassword.end_date
     },
     after: null,  // 删除操作
     delete_type: data.delete_type
   }
   ```

3. **unbind_room** (解绑门锁)
   ```javascript
   // 需要先查询绑定信息
   const beforeBinding = await db.collection('locks_relation')
     .where({ lock_id: data.lock_id }).get();
   
   detail: {
     operation_type: 'unbind',
     lock_id: data.lock_id,
     lock_name: data.lock_name,
     lock_brand: data.lock_brand,
     before: {
       room_id: beforeBinding.room_id,
       room_number: beforeBinding.room_number,
       bind_time: beforeBinding.bind_time
     },
     after: null  // 解绑操作
   }
   ```

4. **configurePassageMode** (配置门锁常开模式)
   ```javascript
   // 需要先查询当前配置
   const beforeConfig = await queryLockConfig(lockId);
   
   detail: {
     operation_type: 'configure_passage_mode',
     lock_id: data.lock_id,
     before: {
       passage_mode: beforeConfig.passage_mode,
       is_all_day: beforeConfig.is_all_day,
       start_time: beforeConfig.start_time,
       end_time: beforeConfig.end_time,
       week_days: beforeConfig.week_days
     },
     after: {
       passage_mode: data.passage_mode,
       is_all_day: data.is_all_day,
       start_time: data.start_time,
       end_time: data.end_time,
       week_days: data.week_days
     }
   }
   ```

5. **setAutoLockTime** (设置门锁自动上锁)
   ```javascript
   // 需要先查询当前配置
   const beforeConfig = await queryLockConfig(lockId);
   
   detail: {
     operation_type: 'set_auto_lock_time',
     lock_id: data.lock_id,
     before: {
       auto_lock_time: beforeConfig.auto_lock_time
     },
     after: {
       auto_lock_time: data.auto_lock_time
     }
   }
   ```

6. **updateAdminPasscode** (修改门锁管理密码)
   ```javascript
   detail: {
     operation_type: 'update_admin_passcode',
     lock_id: data.lock_id,
     before: {
       change_type: '原管理密码'  // 敏感信息不记录具体值
     },
     after: {
       change_type: data.change_type,
       changed_at: new Date().toISOString()
     },
     remark: '修改管理密码（密码值已加密，不记录明文）'
   }
   ```

7. **updateSetting** (修改门锁其他设置)
   ```javascript
   // 需要先查询当前设置
   const beforeSetting = await queryLockSetting(lockId, settingType);
   
   detail: {
     operation_type: 'update_setting',
     lock_id: data.lock_id,
     setting_type: data.setting_type,
     before: {
       setting_value: beforeSetting.value
     },
     after: {
       setting_value: data.setting_value
     }
   }
   ```

### 新增操作（明确标注 before: null）

1. **bind_room** (绑定门锁)
   ```javascript
   detail: {
     operation_type: 'bind',
     lock_id: data.lock_id,
     lock_name: data.lock_name,
     lock_brand: data.lock_brand,
     before: null,  // 新绑定操作
     after: {
       room_id: data.room_id,
       room_number: data.room_number,
       bind_time: new Date().toISOString()
     }
   }
   ```

2. **password_add** (新增门锁密码)
   ```javascript
   detail: {
     operation_type: 'create_password',
     lock_id: data.lock_id,
     before: null,  // 新增操作
     after: {
       password_id: result.password_id,
       password_name: data.password_name,
       password: '***',  // 隐藏密码
       password_type: data.password_type,
       start_date: data.start_date,
       end_date: data.end_date
     }
   }
   ```

---

### 🔴 待修复 - operater-manage.js

#### 1. updateOperater (修改操作员)
```javascript
// 需要先查询原操作员信息
const beforeOperater = await db.collection('hotel_operater')
  .where({ operater_id: data.operater_id }).get();
const before = beforeOperater.data[0];

detail: {
  operation_type: 'update',
  operater_id: data.operater_id,
  before: {
    operater_name: before.operater_name,
    phone: before.phone,
    status: before.status,
    // ... 其他字段
  },
  after: {
    operater_name: data.operater_name || before.operater_name,
    phone: data.phone || before.phone,
    status: data.status || before.status,
    // ... 其他字段
  },
  changed_fields: Object.keys(data).filter(k => data[k] !== undefined)
}
```

#### 2. deleteOperater (删除操作员)
```javascript
// 需要先查询操作员信息
const beforeOperater = await db.collection('hotel_operater')
  .where({ operater_id: data.operater_id }).get();

detail: {
  operation_type: 'delete',
  operater_id: data.operater_id,
  before: {
    operater_name: beforeOperater.data[0].operater_name,
    phone: beforeOperater.data[0].phone,
    status: beforeOperater.data[0].status,
    create_time: beforeOperater.data[0].create_time
  },
  after: null  // 删除操作
}
```

#### 3. setHotelPermission (设置酒店权限)
```javascript
// 需要先查询原权限
const beforePermission = await db.collection('operater_hotel_permission')
  .where({ operater_id: data.operater_id }).get();

detail: {
  operation_type: 'set_hotel_permission',
  operater_id: data.operater_id,
  before: {
    hotel_ids: beforePermission.data.map(p => p.hotel_id)
  },
  after: {
    hotel_ids: data.hotel_ids
  },
  added: data.hotel_ids.filter(id => !beforePermission.data.some(p => p.hotel_id === id)),
  removed: beforePermission.data.map(p => p.hotel_id).filter(id => !data.hotel_ids.includes(id))
}
```

#### 4. setFunctionPermission (设置功能权限)
```javascript
// 需要先查询原权限
const beforePermission = await db.collection('operater_function_permission')
  .where({ operater_id: data.operater_id }).get();

detail: {
  operation_type: 'set_function_permission',
  operater_id: data.operater_id,
  before: {
    function_permissions: beforePermission.data.map(p => p.function_key)
  },
  after: {
    function_permissions: data.function_permissions
  },
  added: data.function_permissions.filter(key => !beforePermission.data.some(p => p.function_key === key)),
  removed: beforePermission.data.map(p => p.function_key).filter(key => !data.function_permissions.includes(key))
}
```

---

### 🟡 待修复 - fangtai-manage.js

#### 1. roomMoveToSpec (移动房间到房型) - 行3301-3313
```javascript
// 需要查询原房型和目标房型名称
const fromSpec = await db.collection('hotel_room_spec')
  .where({ hotel_spec_id: room.hotel_room_spec_id }).get();
const toSpec = await db.collection('hotel_room_spec')
  .where({ hotel_spec_id: target_hotel_spec_id }).get();

detail: {
  operation_type: 'move_room_to_spec',
  room_id: room_id,
  room_number: room.room_number,
  before: { 
    hotel_room_spec_id: room.hotel_room_spec_id,
    spec_name: (fromSpec.data[0] || {}).spec_name || '未知房型'
  },
  after: { 
    hotel_room_spec_id: target_hotel_spec_id,
    spec_name: (toSpec.data[0] || {}).spec_name || '未知房型'
  },
  remark: `移动房间${room.room_number}从"${fromSpec.data[0].spec_name}"到"${toSpec.data[0].spec_name}"`
}
```

#### 2. updateHotelProfile (系统设置) - 行8236-8244
```javascript
detail: {
  operation_type: 'update_hotel_profile',
  hotel_id: hotel_id,
  before: { 
    name: before.name, 
    contact: before.contact, 
    phone: before.phone, 
    address: before.address, 
    welcome: before.welcome, 
    check_in_time_str: before.check_in_time_str, 
    check_out_time_str: before.check_out_time_str 
  }, 
  after: {  // 修改后的完整值，而非更新对象
    name: upd.name !== undefined ? upd.name : before.name,
    contact: upd.contact !== undefined ? upd.contact : before.contact,
    phone: upd.phone !== undefined ? upd.phone : before.phone,
    address: upd.address !== undefined ? upd.address : before.address,
    welcome: upd.welcome !== undefined ? upd.welcome : before.welcome,
    check_in_time_str: upd.check_in_time_str !== undefined ? upd.check_in_time_str : before.check_in_time_str,
    check_out_time_str: upd.check_out_time_str !== undefined ? upd.check_out_time_str : before.check_out_time_str
  },
  changed_fields: Object.keys(upd)  // 标注实际修改的字段
}
```

#### 3. 新增操作明确标注 before: null

所有通过 `addOperaterLog` 添加的新增操作（创建订单、新增记账等），建议修改为：

```javascript
await addOperaterLog(db, operater_id, hotel_id, '新增订单', {
  before: null,  // 明确标注
  after: {
    ord_id: ordId,
    customer_name: data.customer_name,
    // ... 其他字段
  },
  operation_type: 'create'
});
```

---

## 实施步骤

### 步骤1: 创建查询辅助函数（在相关云函数中）

对于需要频繁查询原始数据的操作，建议在云函数顶部添加辅助函数：

```javascript
// 查询门锁密码信息
async function queryPasswordInfo(db, lockId, passwordId) {
  try {
    const res = await db.collection('ttlock_passwords')
      .where({ lock_id: lockId, password_id: passwordId })
      .get();
    return res.data[0] || null;
  } catch (e) {
    console.error('[queryPasswordInfo] 查询失败:', e);
    return null;
  }
}

// 查询操作员信息
async function queryOperaterInfo(db, operaterId) {
  try {
    const res = await db.collection('hotel_operater')
      .where({ operater_id: operaterId })
      .get();
    return res.data[0] || null;
  } catch (e) {
    console.error('[queryOperaterInfo] 查询失败:', e);
    return null;
  }
}
```

### 步骤2: 在操作前查询原始数据

```javascript
// 示例：修改操作员
case 'updateOperater':
  // 1. 先查询原始数据
  const beforeData = await queryOperaterInfo(db, data.operater_id);
  
  // 2. 执行更新操作
  await db.collection('hotel_operater')
    .where({ operater_id: data.operater_id })
    .update({ ... });
  
  // 3. 记录日志（包含完整before/after）
  await addOperaterLog(db, admin_id, hotel_id, '修改操作员', {
    operater_id: data.operater_id,
    before: {
      operater_name: beforeData.operater_name,
      phone: beforeData.phone,
      // ...
    },
    after: {
      operater_name: data.operater_name || beforeData.operater_name,
      phone: data.phone || beforeData.phone,
      // ...
    }
  });
```

### 步骤3: 测试验证

对每个修改后的操作：
1. 触发操作
2. 查询 `hotel_operater_logs` 表
3. 验证 `detail` 字段包含完整的 before/after

---

## 检查清单

- [ ] ttlock-manager: 所有修改/删除操作补充 before
- [ ] ttlock-manager: 所有新增操作标注 before: null
- [ ] operater-manage: updateOperater 补充完整 before/after
- [ ] operater-manage: deleteOperater 补充 before
- [ ] operater-manage: setHotelPermission 补充 before/after
- [ ] operater-manage: setFunctionPermission 补充 before/after
- [ ] fangtai-manage: roomMoveToSpec 添加房型名称
- [ ] fangtai-manage: updateHotelProfile 修复 after 为完整值
- [ ] fangtai-manage: 所有通过 addOperaterLog 的新增操作标注 before: null
- [ ] fangtai_cleaner_manage: 检查所有日志的完整性

---

*创建时间: 2025-11-05*
*预计修复时间: 2-3小时（根据操作数量）*


