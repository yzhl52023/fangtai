# TTLock 密码管理完整实现

## 3. 添加自定义密码

**接口**: `action: 'password_add'`  
**日志**: 自动记录到 hotel_operater_logs

### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'password_add',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    keyboardPwd: '123456', // 6-9位数字
    keyboardPwdType: 2, // 1=永久 2=限时 3=一次性
    keyboardPwdName: '客人密码',
    startDate: 1703001234567,
    endDate: 1703087634567,
    addType: 2,
  },
})
```

### 云函数实现

```javascript
if (action === 'password_add') {
  const {
    lockId,
    keyboardPwd,
    keyboardPwdType,
    startDate,
    endDate,
    keyboardPwdName,
    addType,
    operater_id,
  } = data || {}

  if (!lockId || !keyboardPwd || !addType) {
    return { code: 422, message: 'lockId/keyboardPwd/addType required' }
  }

  const url = base + '/v3/keyboardPwd/add'
  const now = Date.now()
  const params = {
    clientId: cfg.clientId,
    accessToken: access_token,
    lockId: Number(lockId),
    keyboardPwd: String(keyboardPwd),
    addType: Number(addType),
    date: now,
  }

  if (keyboardPwdType) params.keyboardPwdType = Number(keyboardPwdType)
  if (keyboardPwdName) params.keyboardPwdName = String(keyboardPwdName)
  if (startDate) params.startDate = Number(startDate)
  if (endDate) params.endDate = Number(endDate)

  const resp = await httpRequestForm(url, 'POST', {}, params)

  console.log('password_add request:', { url, params })
  console.log('password_add response:', {
    status: resp.status,
    text: (resp.text || '').slice(0, 500),
    json: resp.json,
  })

  // 记录操作员日志
  if (
    resp.json &&
    (resp.json.errcode === undefined || resp.json.errcode === 0) &&
    operater_id &&
    hotelId
  ) {
    try {
      const db = uniCloud.database()
      const logDetail = {
        operation_type: 'create_password',
        lock_id: String(lockId),
        before: null,
        after: {
          password_id: resp.json.keyboardPwdId || '',
          password_name: keyboardPwdName || '',
          password: '***',
          password_type: keyboardPwdType,
          start_date: startDate,
          end_date: endDate,
        },
        remark: `添加门锁密码"${keyboardPwdName || keyboardPwd}"`,
      }
      await addOperaterLogStrict(
        db,
        operater_id,
        hotelId,
        '新增门锁密码',
        logDetail
      )
    } catch (logErr) {
      console.error('[password_add] 记录日志失败:', logErr)
    }
  }

  if (resp.json) return { code: 0, data: resp.json }
  return {
    code: 500,
    message: 'password_add non-json',
    status: resp.status,
    url,
    params,
    snippet: (resp.text || '').slice(0, 300),
  }
}
```

## 4. 修改密码

**接口**: `action: 'password_update'`

### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'password_update',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    keyboardPwdId: 789,
    newKeyboardPwd: '654321',
    keyboardPwdName: '新名称',
    startDate: 1703001234567,
    endDate: 1703087634567,
    changeType: 2,
    // 以下用于日志记录
    old_password_name: '旧名称',
    old_start_date: 1703001234567,
    old_end_date: 1703087634567,
  },
})
```

### 云函数实现

```javascript
if (action === 'password_update') {
  const {
    lockId,
    keyboardPwdId,
    newKeyboardPwd,
    startDate,
    endDate,
    keyboardPwdName,
    changeType,
    operater_id,
    old_password_name,
    old_start_date,
    old_end_date,
  } = data || {}

  if (!lockId || !keyboardPwdId) {
    return { code: 422, message: 'lockId/keyboardPwdId required' }
  }

  // 记录原密码信息（用于日志）
  const beforePasswordInfo = {
    password_id: keyboardPwdId,
    password_name: old_password_name || '',
    password: '***',
    start_date: old_start_date,
    end_date: old_end_date,
  }

  const url = base + '/v3/keyboardPwd/change'
  const now = Date.now()
  const params = {
    clientId: cfg.clientId,
    accessToken: access_token,
    lockId: Number(lockId),
    keyboardPwdId: Number(keyboardPwdId),
    date: now,
  }

  if (newKeyboardPwd) params.newKeyboardPwd = String(newKeyboardPwd)
  if (keyboardPwdName) params.keyboardPwdName = String(keyboardPwdName)
  if (startDate) params.startDate = Number(startDate)
  if (endDate) params.endDate = Number(endDate)
  if (changeType) params.changeType = Number(changeType)

  const resp = await httpRequestForm(url, 'POST', {}, params)

  console.log('password_update request:', { url, params })
  console.log('password_update response:', {
    status: resp.status,
    text: (resp.text || '').slice(0, 500),
    json: resp.json,
  })

  // 记录操作员日志
  if (
    resp.json &&
    (resp.json.errcode === undefined || resp.json.errcode === 0) &&
    operater_id &&
    hotelId
  ) {
    try {
      const db = uniCloud.database()
      const logDetail = {
        operation_type: 'update_password',
        lock_id: String(lockId),
        password_id: keyboardPwdId,
        before: beforePasswordInfo,
        after: {
          password_id: keyboardPwdId,
          password_name: keyboardPwdName || old_password_name || '',
          password: newKeyboardPwd ? '***' : beforePasswordInfo.password,
          start_date: startDate !== undefined ? startDate : old_start_date,
          end_date: endDate !== undefined ? endDate : old_end_date,
        },
        changed_fields: [
          newKeyboardPwd && 'password',
          keyboardPwdName && 'name',
          startDate && 'start_date',
          endDate && 'end_date',
        ].filter(Boolean),
        remark: `修改门锁密码"${
          keyboardPwdName || old_password_name || keyboardPwdId
        }"`,
      }
      await addOperaterLogStrict(
        db,
        operater_id,
        hotelId,
        '修改门锁密码',
        logDetail
      )
    } catch (logErr) {
      console.error('[password_update] 记录日志失败:', logErr)
    }
  }

  if (resp.json) return { code: 0, data: resp.json }
  return {
    code: 500,
    message: 'password_update non-json',
    status: resp.status,
    url,
    params,
    snippet: (resp.text || '').slice(0, 300),
  }
}
```

## 5. 删除密码

**接口**: `action: 'password_delete'`

### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'password_delete',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    keyboardPwdId: 789,
    deleteType: 2,
    password_name: '密码名称', // 用于日志
  },
})
```

### 云函数实现

```javascript
if (action === 'password_delete') {
  const { lockId, keyboardPwdId, deleteType, operater_id, password_name } =
    data || {}

  if (!lockId || !keyboardPwdId || !deleteType) {
    return { code: 422, message: 'lockId/keyboardPwdId/deleteType required' }
  }

  // 记录原密码信息（用于日志）
  let beforePasswordInfo = {
    password_id: keyboardPwdId,
    password_name: password_name || `密码${keyboardPwdId}`,
    deleted_at: new Date().toISOString(),
  }

  const url = base + '/v3/keyboardPwd/delete'
  const now = Date.now()
  const params = {
    clientId: cfg.clientId,
    accessToken: access_token,
    lockId: Number(lockId),
    keyboardPwdId: Number(keyboardPwdId),
    deleteType: Number(deleteType),
    date: now,
  }

  const resp = await httpRequestForm(url, 'POST', {}, params)

  console.log('password_delete request:', { url, params })
  console.log('password_delete response:', {
    status: resp.status,
    text: (resp.text || '').slice(0, 500),
    json: resp.json,
  })

  // 记录操作员日志
  if (
    resp.json &&
    (resp.json.errcode === undefined || resp.json.errcode === 0) &&
    operater_id &&
    hotelId
  ) {
    try {
      const db = uniCloud.database()
      const logDetail = {
        operation_type: 'delete_password',
        lock_id: String(lockId),
        before: beforePasswordInfo,
        after: null,
        delete_type: deleteType,
        remark: `删除门锁密码"${password_name || keyboardPwdId}"`,
      }
      await addOperaterLogStrict(
        db,
        operater_id,
        hotelId,
        '删除门锁密码',
        logDetail
      )
    } catch (logErr) {
      console.error('[password_delete] 记录日志失败:', logErr)
    }
  }

  if (resp.json) return { code: 0, data: resp.json }
  return {
    code: 500,
    message: 'password_delete non-json',
    status: resp.status,
    url,
    params,
    snippet: (resp.text || '').slice(0, 300),
  }
}
```

---

**密码管理部分完成**
