# TTLock 门锁管理云函数完整文档

## 📱 概述

**云函数名称**: `ttlock-manager`  
**文件位置**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/index.js`  
**用途**: 统一管理通通锁（TTLock）的所有操作

---

## 🔧 基础调用方式

```javascript
// 前端调用示例
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: '操作名称',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    // ... 其他参数
  },
})
```

---

## 📦 核心工具函数实现

### 1. 生成随机字符串

**用途**: 生成日志 ID、临时标识等

```javascript
function generateRandomString(length = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}
```

### 2. 时间格式转换

**用途**: 将时间戳转为 yyyy-MM-dd HH:mm:ss 格式

```javascript
function toCNTimeStr(timestamp) {
  try {
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
    const pad = (n) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
      date.getDate()
    )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
      date.getSeconds()
    )}`
  } catch (e) {
    return ''
  }
}
```

### 3. 添加操作员日志

**用途**: 记录所有重要操作到 hotel_operater_logs 表

```javascript
async function addOperaterLog(db, operaterId, hotelId, action, detail) {
  try {
    if (!operaterId || !hotelId || !action) {
      console.warn('[addOperaterLog] 缺少必要参数，跳过日志记录')
      return false
    }
    const currentTime = new Date()
    const currentTimeStr = toCNTimeStr(currentTime)
    const logsId = `HOLOG_${currentTime.getTime()}_${generateRandomString(6)}`
    const detailObj =
      detail && typeof detail === 'object'
        ? detail
        : { remark: String(detail || '') }

    const logData = {
      logs_id: logsId,
      logs_time: currentTime,
      logs_time_str: currentTimeStr,
      operater_id: operaterId,
      hotel_id: hotelId,
      action: action,
      detail: detailObj,
    }

    console.log('[addOperaterLog] 准备添加操作员日志:', logData)
    await db.collection('hotel_operater_logs').add(logData)
    console.log('[addOperaterLog] 操作员日志记录成功')
    return true
  } catch (e) {
    console.error('[addOperaterLog] 添加操作员日志失败:', e)
    return false
  }
}
```

### 4. 规范化日志详情

**用途**: 统一日志格式，包含 before/after 对比

```javascript
function normalizeOperaterLogDetail(action, detail) {
  const d = detail && typeof detail === 'object' ? { ...detail } : {}
  const res = {
    object_type: '',
    object_id: '',
    operation: '',
    before: null,
    after: null,
    remark: d.remark || '',
  }
  const ensure = (o) => (o && typeof o === 'object' ? o : null)

  switch (action) {
    case '绑定门锁':
      res.object_type = 'lock'
      res.object_id = String(d.lock_id || '')
      res.operation = 'bind'
      res.before = null
      res.after = ensure({
        room_id: d.room_id,
        room_number: d.room_number,
        lock_name: d.lock_name,
        lock_brand: d.lock_brand,
      })
      break

    case '解绑门锁':
      res.object_type = 'lock'
      res.object_id = String(d.lock_id || '')
      res.operation = 'unbind'
      res.before = ensure({
        room_id: d.room_id,
        room_number: d.room_number,
      })
      res.after = null
      break

    case '新增门锁密码':
      res.object_type = 'lock_password'
      res.object_id = String(d.password_id || d.keyboardPwdId || '')
      res.operation = 'create'
      res.before = null
      res.after = ensure({
        password_name: d.password_name,
        start_date: d.start_date,
        end_date: d.end_date,
      })
      break

    case '修改门锁密码':
      res.object_type = 'lock_password'
      res.object_id = String(d.password_id || d.keyboardPwdId || '')
      res.operation = 'update'
      res.before = ensure(d.before)
      res.after = ensure({
        password_name: d.password_name,
        start_date: d.start_date,
        end_date: d.end_date,
      })
      break

    case '删除门锁密码':
      res.object_type = 'lock_password'
      res.object_id = String(d.password_id || d.keyboardPwdId || '')
      res.operation = 'delete'
      res.before = ensure(d.before)
      res.after = null
      break

    // ... 其他操作类型
    default:
      if (d.lock_id) {
        res.object_type = 'lock'
        res.object_id = String(d.lock_id)
      }
      res.operation = d.operation_type || 'update'
      res.before = ensure(d.before)
      res.after = ensure(d.after)
  }

  return { ...d, ...res }
}

async function addOperaterLogStrict(db, operaterId, hotelId, action, detail) {
  const payload = normalizeOperaterLogDetail(action, detail)
  return addOperaterLog(db, operaterId, hotelId, action, payload)
}
```

---

## 🔐 配置管理

### 读取酒店专属配置

**数据表**: `ttlock_setting`  
**用途**: 支持每个酒店使用独立的 TTLock 账号

```javascript
async function loadHotelTtlockSetting(hotelId) {
  try {
    if (!hotelId) return null
    const db = uniCloud.database()
    const res = await db
      .collection('ttlock_setting')
      .where({ hotel_id: String(hotelId), status: 'enabled' })
      .limit(1)
      .get()
    const doc = res && res.data && res.data[0]
    if (!doc) return null

    return {
      clientId: doc.client_id || '',
      clientSecret: doc.client_secret || '',
      authBaseUrl: doc.auth_base_url || doc.base_url || '',
      apiBaseUrl: doc.api_base_url || doc.base_url || '',
      username: doc.duijie_account || '',
      passwordMd5: doc.duijie_pwd || '',
    }
  } catch (e) {
    console.error(
      '[ttlock-manager] loadHotelTtlockSetting error:',
      (e && e.message) || e
    )
    return null
  }
}
```

### 获取有效配置

**优先级**: 酒店配置 > 全局配置 > 环境变量

```javascript
async function getEffectiveCfgByHotel(hotelId) {
  const base = getCfg() // 全局配置（从ttlock-config.js读取）
  const hotel = await loadHotelTtlockSetting(hotelId) // 酒店配置

  const out = {
    clientId: (hotel && hotel.clientId) || base.clientId || '',
    clientSecret: (hotel && hotel.clientSecret) || base.clientSecret || '',
    authBaseUrl: (hotel && hotel.authBaseUrl) || base.authBaseUrl || '',
    apiBaseUrl: (hotel && hotel.apiBaseUrl) || base.apiBaseUrl || '',
  }

  return { cfg: out, hotel }
}
```

---

## 🌐 HTTP 请求封装

### JSON 请求

```javascript
async function httpRequest(url, method, headers, body, contentType) {
  const defaultHeaders = {
    Accept: 'application/json',
    'User-Agent': 'UniCloudClient/1.0',
  }
  const opts = {
    method,
    headers: Object.assign({}, defaultHeaders, headers || {}),
    data: body || {},
    dataType: 'json',
    contentType: contentType || 'application/json',
    timeout: 15000,
  }
  const res = await uniCloud.httpclient.request(url, opts)
  return res && res.data ? res.data : null
}
```

### 表单请求

```javascript
async function httpRequestForm(url, method, headers, body) {
  const opts = {
    method,
    headers: Object.assign(
      {
        Accept: 'application/json',
        'User-Agent': 'UniCloudClient/1.0',
      },
      headers || {}
    ),
    data: body || {},
    dataType: 'text',
    contentType: 'form',
    timeout: 15000,
  }
  const res = await uniCloud.httpclient.request(url, opts)
  const status = res && res.status
  const text =
    res && typeof res.data === 'string'
      ? res.data
      : res && res.body
      ? res.body.toString('utf8')
      : ''
  let json = null
  try {
    json = JSON.parse(text)
  } catch (_) {}
  return { status, text, json }
}
```

---

**文档第 1 部分完成，继续下一部分...**

## 🎫 Token 管理

### 获取并缓存 Token

**接口**: `action: 'getToken'`  
**数据表**: `ttlock_token_cache`  
**缓存策略**: 按酒店 ID 分别缓存，有效期内复用

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'getToken',
    hotel_id: 'HOTEL_xxx',
    username: '账号', // 可选
    password: '密码', // 可选
  },
})
// 返回: { code: 0, data: { access_token: 'xxx', expire_ts: 1703001234567 } }
```

#### 云函数实现

```javascript
const TOKEN_COL = 'ttlock_token_cache'

async function getTokenInternal(event) {
  const db = uniCloud.database()
  const hotelId =
    (event && event.data && (event.data.hotel_id || event.data.hotelId)) || ''
  const { cfg, hotel } = await getEffectiveCfgByHotel(hotelId)

  if (!cfg.clientId || !cfg.clientSecret) {
    return { code: 400, message: 'TTLock clientId/clientSecret not configured' }
  }

  // 1. 检查缓存
  const tokenDocId = hotelId ? `ttlock_token_${hotelId}` : 'ttlock_global_token'
  const cacheRes = await db.collection(TOKEN_COL).doc(tokenDocId).get()
  const cache = (cacheRes && cacheRes.data && cacheRes.data[0]) || null
  const now = Date.now()

  // 缓存有效，直接返回
  if (
    cache &&
    cache.access_token &&
    cache.expire_ts &&
    cache.expire_ts - now > 60 * 1000
  ) {
    return {
      code: 0,
      data: {
        access_token: cache.access_token,
        expire_ts: cache.expire_ts,
      },
    }
  }

  // 2. 获取用户名密码（优先入参，其次酒店配置）
  let username = event && event.data && event.data.username
  let passwordRaw = event && event.data && event.data.password

  if ((!username || !passwordRaw) && hotel) {
    username = username || hotel.username
    passwordRaw = passwordRaw || hotel.passwordMd5
  }

  if (!username || !passwordRaw) {
    return { code: 422, message: 'username/password required for token' }
  }

  // 3. 转换为MD5
  const isMd5 = /^[a-fA-F0-9]{32}$/.test(String(passwordRaw))
  const password = isMd5
    ? String(passwordRaw)
    : crypto.createHash('md5').update(String(passwordRaw)).digest('hex')

  // 4. 请求Token
  const url =
    (cfg.apiBaseUrl || cfg.authBaseUrl || '').replace(/\/$/, '') +
    '/oauth2/token'
  const form = {
    clientId: cfg.clientId,
    clientSecret: cfg.clientSecret,
    username,
    password,
    grant_type: 'password',
    date: now,
  }

  const resp = await httpRequest(url, 'POST', {}, form, 'form')

  if (!resp || !resp.access_token) {
    return { code: 500, message: 'failed to get access_token', raw: resp }
  }

  // 5. 缓存Token
  const expire_ts = now + Number(resp.expires_in || 7000) * 1000
  await db.collection(TOKEN_COL).doc(tokenDocId).set({
    access_token: resp.access_token,
    expire_ts,
  })

  return {
    code: 0,
    data: { access_token: resp.access_token, expire_ts },
    raw: resp,
  }
}
```

### 清除 Token 缓存

**接口**: `action: 'clearToken'`

#### 前端调用

```javascript
await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'clearToken',
    hotel_id: 'HOTEL_xxx',
  },
})
```

#### 云函数实现

```javascript
if (action === 'clearToken') {
  try {
    const tokenDocId = hotelId
      ? `ttlock_token_${hotelId}`
      : 'ttlock_global_token'
    await uniCloud.database().collection(TOKEN_COL).doc(tokenDocId).remove()
  } catch (_) {}
  return { code: 0, message: 'cleared' }
}
```

---

## 🔒 门锁管理

### 1. 初始化门锁

**接口**: `action: 'initialize'`  
**用途**: 将新门锁添加到系统

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'initialize',
    hotel_id: 'HOTEL_xxx',
    lockData: '门锁数据字符串',
    lockAlias: '101房间',
  },
})
```

#### 云函数实现

```javascript
if (action === 'initialize') {
  const { lockData, lockAlias } = data
  if (!lockData) return { code: 422, message: 'lockData required' }

  const url = cloudBase + '/cloud/lock/initialize'
  const resp = await httpRequest(
    url,
    'POST',
    { Authorization: `Bearer ${access_token}` },
    { lockData, lockAlias: lockAlias || '' }
  )

  return { code: 0, data: resp }
}
```

### 2. 获取门锁列表

**接口**: `action: 'list'`  
**用途**: 分页获取门锁列表，支持筛选

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'list',
    hotel_id: 'HOTEL_xxx',
    pageNo: 1,
    pageSize: 50,
    groupId: '分组ID', // 可选
    lockAlias: '门锁别名', // 可选
  },
})
```

#### 云函数实现

```javascript
if (action === 'list') {
  const { pageNo = 1, pageSize = 50, groupId, lockAlias } = data || {}
  const url = base + '/v3/lock/list'
  const now = Date.now()

  const query = {
    clientId: cfg.clientId,
    accessToken: access_token,
    pageNo: Number(pageNo) || 1,
    pageSize: Math.min(Number(pageSize) || 50, 1000),
    date: now,
  }

  if (groupId !== undefined && groupId !== null && groupId !== '') {
    query.groupId = groupId
  }
  if (lockAlias) query.lockAlias = lockAlias

  const resp = await httpRequestForm(url, 'GET', {}, query)

  if (resp.json) return { code: 0, data: resp.json }
  return {
    code: 500,
    message: 'list non-json',
    status: resp.status,
    url,
    snippet: (resp.text || '').slice(0, 300),
  }
}
```

### 3. 获取门锁详情

**接口**: `action: 'detail'`

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'detail',
    hotel_id: 'HOTEL_xxx',
    lockId: 123456,
  },
})
```

#### 云函数实现

```javascript
if (action === 'detail') {
  const { lockId } = data
  if (!lockId) return { code: 422, message: 'lockId required' }

  const url = base + '/v3/lock/detail'
  const now = Date.now()
  const params = {
    clientId: cfg.clientId,
    accessToken: access_token,
    lockId,
    date: now,
  }

  const resp = await httpRequestForm(url, 'GET', {}, params)

  if (resp.json) return { code: 0, data: resp.json }
  return {
    code: 500,
    message: 'detail non-json',
    status: resp.status,
    url,
    snippet: (resp.text || '').slice(0, 300),
  }
}
```

---

**文档第 2 部分完成，继续下一部分...**

### 4. 重命名门锁

**接口**: `action: 'renameLock'`  
**日志**: 自动记录到 hotel_operater_logs

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'renameLock',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    lockAlias: '新别名',
    old_lock_alias: '旧别名', // 用于日志
  },
})
```

#### 云函数实现

```javascript
if (action === 'renameLock') {
  const { lockId, lockAlias, operater_id, old_lock_alias } = data || {}
  if (!lockId || !lockAlias) {
    return { code: 422, message: 'lockId/lockAlias required' }
  }

  const urlCloud = cloudBase + '/cloud/lock/rename'
  const urlV3 = base + '/v3/lock/rename'
  let success = false
  let result = null

  // 1. 尝试cloud JSON接口
  try {
    const resp = await httpRequest(
      urlCloud,
      'POST',
      { Authorization: `Bearer ${access_token}` },
      { lockId: Number(lockId), lockAlias }
    )
    result = { code: 0, data: resp, usedUrl: urlCloud, usedMethod: 'POST_JSON' }
    success = true
  } catch (_) {}

  // 2. 失败则尝试v3表单接口
  if (!success) {
    const now = Date.now()
    const bodies = [
      {
        clientId: cfg.clientId,
        accessToken: access_token,
        lockId: Number(lockId),
        lockAlias,
        date: now,
      },
      {
        clientId: cfg.clientId,
        accessToken: access_token,
        lockId: Number(lockId),
        lockAlias,
        date: Math.floor(now / 1000),
      },
    ]

    for (const u of [urlV3, urlCloud]) {
      for (const m of ['POST', 'GET']) {
        for (const b of bodies) {
          const r = await httpRequestForm(u, m, {}, b)
          if (r.json) {
            if (r.json.errcode !== undefined && r.json.errcode !== 0) continue
            result = {
              code: 0,
              data: r.json,
              usedUrl: u,
              usedMethod: m,
              usedParams: b,
            }
            success = true
            break
          }
        }
        if (success) break
      }
      if (success) break
    }
  }

  // 3. 记录操作员日志
  if (success && operater_id && hotelId) {
    try {
      const db = uniCloud.database()
      const logDetail = {
        operation_type: 'rename',
        lock_id: String(lockId),
        before: { lock_name: old_lock_alias || '' },
        after: { lock_name: lockAlias },
        remark: `重命名门锁: "${old_lock_alias || lockId}" -> "${lockAlias}"`,
      }
      await addOperaterLogStrict(
        db,
        operater_id,
        hotelId,
        '重命名门锁',
        logDetail
      )
    } catch (logErr) {
      console.error('[renameLock] 记录日志失败:', logErr)
    }
  }

  if (success && result) return result
  return { code: 500, message: 'renameLock failed after all attempts' }
}
```

### 5. 修改门锁管理密码

**接口**: `action: 'updateAdminPasscode'`

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'updateAdminPasscode',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    adminPasscode: '123456', // 6-9位数字
    changeType: 2,
  },
})
```

#### 云函数实现

```javascript
if (action === 'updateAdminPasscode') {
  const { lockId, adminPasscode, changeType, operater_id } = data || {}
  if (!lockId || !adminPasscode) {
    return { code: 422, message: 'lockId/adminPasscode required' }
  }

  const urlV3 = base + '/v3/lock/changeAdminKeyboardPwd'
  const now = Date.now()
  const forms = [
    {
      clientId: cfg.clientId,
      accessToken: access_token,
      lockId: Number(lockId),
      password: String(adminPasscode),
      changeType: Number(changeType || 2),
      date: now,
    },
    {
      clientId: cfg.clientId,
      accessToken: access_token,
      lockId: Number(lockId),
      password: String(adminPasscode),
      changeType: Number(changeType || 2),
      date: Math.floor(now / 1000),
    },
  ]

  let success = false
  let result = null

  for (const body of forms) {
    const r = await httpRequestForm(urlV3, 'POST', {}, body)
    if (r.json) {
      if (r.json.errcode !== undefined && r.json.errcode !== 0) continue
      result = {
        code: 0,
        data: r.json,
        usedUrl: urlV3,
        usedMethod: 'POST',
        usedParams: body,
      }
      success = true
      break
    }
  }

  // 记录操作员日志
  if (success && operater_id && hotelId) {
    try {
      const db = uniCloud.database()
      const logDetail = {
        operation_type: 'update_admin_passcode',
        lock_id: String(lockId),
        before: { admin_passcode: '***' },
        after: {
          admin_passcode: '***',
          change_type: changeType || 2,
          changed_at: new Date().toISOString(),
        },
        remark: `修改门锁管理员密码（密码值已加密，不记录明文）`,
      }
      await addOperaterLogStrict(
        db,
        operater_id,
        hotelId,
        '修改门锁管理密码',
        logDetail
      )
    } catch (logErr) {
      console.error('[updateAdminPasscode] 记录日志失败:', logErr)
    }
  }

  if (success && result) return result
  return {
    code: 500,
    message: 'updateAdminPasscode failed',
    hint: 'check changeType/password/date(ms)',
  }
}
```

---

## ⚙️ 门锁设置

### 1. 设置自动上锁时间

**接口**: `action: 'setAutoLockTime'`  
**策略**: 多接口尝试（cloud JSON > cloud setAutoLockTime > v3 表单 > v3 updateSetting）

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'setAutoLockTime',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    time: 5, // 秒
    old_auto_lock_time: 3, // 可选，用于日志
  },
})
```

#### 云函数实现（简化版，完整版有 4 层降级）

```javascript
if (action === 'setAutoLockTime') {
  const { lockId, time, operater_id } = data || {}
  if (!lockId || time === undefined || time === null) {
    return { code: 422, message: 'lockId/time required' }
  }

  const now = Date.now()
  let lastError = null
  let success = false
  let result = null

  // 1) 优先使用 cloud JSON 接口
  try {
    const urlCloudJson = cloudBase + '/cloud/lock/updateSetting'
    const body = {
      lockId: Number(lockId),
      type: 9,
      value: String(Number(time)),
    }
    const resp = await httpRequest(
      urlCloudJson,
      'POST',
      { Authorization: `Bearer ${access_token}` },
      body,
      'json'
    )
    if (resp && (resp.errcode === undefined || resp.errcode === 0)) {
      result = {
        code: 0,
        data: resp,
        usedUrl: urlCloudJson,
        usedMethod: 'POST_JSON',
      }
      success = true
    } else {
      lastError = { api: 'cloud.updateSetting', url: urlCloudJson, body, resp }
    }
  } catch (e) {
    lastError = {
      api: 'cloud.updateSetting',
      error: String((e && e.message) || e),
    }
  }

  // 2) 其次尝试 cloud setAutoLockTime
  if (!success) {
    try {
      const urlCloudSet = cloudBase + '/cloud/lock/setAutoLockTime'
      const body = { lockId: Number(lockId), autoLockTime: Number(time) }
      const resp = await httpRequest(
        urlCloudSet,
        'POST',
        { Authorization: `Bearer ${access_token}` },
        body,
        'json'
      )
      if (resp && (resp.errcode === undefined || resp.errcode === 0)) {
        result = {
          code: 0,
          data: resp,
          usedUrl: urlCloudSet,
          usedMethod: 'POST_JSON',
        }
        success = true
      } else {
        lastError = {
          api: 'cloud.setAutoLockTime',
          url: urlCloudSet,
          body,
          resp,
        }
      }
    } catch (e) {
      lastError = {
        api: 'cloud.setAutoLockTime',
        error: String((e && e.message) || e),
      }
    }
  }

  // 3) 再尝试 v3 表单接口（省略，实际有多个参数组合）
  // 4) 最后降级：v3 updateSetting(type=9)（省略）

  // 记录操作员日志
  if (success && operater_id && hotelId) {
    try {
      const db = uniCloud.database()
      const logDetail = {
        operation_type: 'set_auto_lock_time',
        lock_id: String(lockId),
        before: { auto_lock_time: data.old_auto_lock_time || null },
        after: { auto_lock_time: time },
        remark: `设置门锁自动上锁时间: ${
          data.old_auto_lock_time || '未知'
        } -> ${time}秒`,
      }
      await addOperaterLogStrict(
        db,
        operater_id,
        hotelId,
        '设置门锁自动上锁',
        logDetail
      )
    } catch (logErr) {
      console.error('[setAutoLockTime] 记录日志失败:', logErr)
    }
  }

  if (success && result) return result
  return {
    code: 500,
    message: 'setAutoLockTime failed after all attempts',
    lastError,
  }
}
```

### 2. 查询自动上锁时间

**接口**: `action: 'queryAutoLockTime'`

#### 前端调用

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'queryAutoLockTime',
    hotel_id: 'HOTEL_xxx',
    lockId: 123456,
  },
})
// 返回: { code: 0, data: { autoLockTime: 5 } }
```

---

**文档第 3 部分完成，继续下一部分...**

### 3. 配置常开模式

**接口**: `action: 'configurePassageMode'`  
**用途**: 设置门锁常开/关闭，支持时间段和星期配置

#### 前端调用

```javascript
// 开启全天常开
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'configurePassageMode',
    hotel_id: 'HOTEL_xxx',
    operater_id: 'OPERATER_xxx',
    lockId: 123456,
    passageMode: 1, // 1=开启，2=关闭
    isAllDay: 1, // 1=全天，2=非全天
  },
})

// 开启工作日8:00-18:00常开
const result2 = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'configurePassageMode',
    hotel_id: 'HOTEL_xxx',
    lockId: 123456,
    passageMode: 1,
    isAllDay: 2,
    startTime: 480, // 8:00 (分钟)
    endTime: 1080, // 18:00 (分钟)
    weekDays: [1, 2, 3, 4, 5], // 周一到周五
  },
})
```

#### 云函数实现

````javascript
if (action === 'configurePassageMode') {
  const {
    lockId,
    passageMode,  // 1=开启常开 2=关闭常开
    type,         // 1=APP蓝牙设置 2=网关/WiFi直设
    isAllDay,     // 1=全天 2=非全天
    startTime,    // 分钟
    endTime,      // 分钟
    weekDays,     // 数组或字符串
    autoUnlock,   // 1=自动开门 2=不自动
    operater_id
  } = data || {};

  if (!lockId) return { code: 422, message: 'lockId required' };

  const url = base + '/v3/lock/configurePassageMode';
  const now = Date.now();

  // 兼容旧调用：仅传 type=1(开) 或 3(关)
  let pm = passageMode;
  let setType = (type === undefined || type === null) ? undefined : Number(type);
  if (pm === undefined) {
    if (setType === 1) pm = 1;  // 旧：1=开
    if (setType === 3) pm = 2;  // 旧：3=关
  }
  // 默认设置方式：2（网关/WiFi直设）
  if (setType === undefined) setType = 2;
  if (pm === undefined) return { code: 422, message: 'passageMode required (1 open, 2 close)' };

  const form = {
    clientId: cfg.clientId,
    accessToken: access_token,
    lockId: Number(lockId),
    passageMode: Number(pm),
    type: Number(setType),
    date: now
  };

  if (Number(setType) === 2) {
    // 直设时，默认 autoUnlock=1，isAllDay=1
    form.autoUnlock = Number(autoUnlock === undefined ? 1 : autoUnlock);
    const cfgItem = { isAllDay: Number(isAllDay === undefined ? 1 : isAllDay) };

    if (cfgItem.isAllDay !== 1) {
      if (startTime !== undefined) cfgItem.startTime = Number(startTime);
      if (endTime !== undefined) cfgItem.endTime = Number(endTime);
      if (weekDays !== undefined) {
        if (Array.isArray(weekDays)) {
          cfgItem.weekDays = weekDays.map(n => Number(n));
        } else {
          try {
            const arr = JSON.parse(String(weekDays));
            if (Array.isArray(arr)) cfgItem.weekDays = arr.map(n => Number(n));
          } catch(_) {}
        }
      }
    }
    form.cyclicConfig = JSON.stringify([cfgItem]);
  }

  const r = await httpRequestForm(url, 'POST', {}, form);
  const success = r.json && (r.json.errcode === undefined || r.json.errcode === 0);

  // 记录操作员日志
  if (success && operater_id && hotelId) {
    try {
      const db = uniCloud.database();
      const logDetail = {
        lock_id: String(lockId),
        passage_mode: pm === 1 ? '开启' : '关闭',
        is_all_day: isAllDay,
        start_time: startTime,
        end_time: endTime,
        week_days: weekDays,
        remark: `配置门锁常开模式：${pm === 1 ? '开启' : '关闭'}`
      };
      await addOperaterLogStrict(db, operater_id, hotelId, '配置门锁常开模式', logDetail);
    } catch (logErr) {
      console.error('[configurePassageMode] 记录日志失败:', logErr);
    }
  }

  if (r.json
部分...**成，继续下一**文档第4部分完

---

}
```  };
ce(0,300)
).slisp.text||''(repet: ip,
    sn   params
     url,
esp.status,tus: r
    staon-json', d_get n 'passworge:messa
 code: 500,
    eturn { };
  rjson  resp.: 0, data:{ code return son)  if (resp.j

 });.json
 son: resps,
    jtatuus: resp.s
    stat响应:', { _get - password试-云函数】g('【调ole.lo

  consarams); p', {}, 'GETorm(url,RequestFtpp = await htonst ress);

  caram p- 最终请求参数:',get 数】password_og('【调试-云函 console.late);

 nalEndDfiNumber(ndDate = ) params.enalEndDate if (fiartDate);
 r(finalSt= Numbes.startDate te) paramtartDa  if (finalS
wdName);g(keyboardPme = StrinPwdNaeyboardams.kame) pareyboardPwdN  if (k
};
   now
  e:dat),
    oardPwdTypeer(keybype: NumboardPwdT
    keyblockId), mber(ockId: Nu,
    lss_tokenccessToken: aacce
    tId,clienntId: cfg.ie cl
   { s = t paramd';
  conseyboardPw/lock/getK base + '/v3 const url =

  };
  }束时间' '开始时间必须早于结22, message:: 4n { code retur结束时间');
   间晚于或等于get - 开始时d_passwor函数】error('【调试-云console.) {
    dDate >= finalEntartDatee && finalSdDatalEn && finDateStartfinal}
  if (
  不能早于当前时间' };'结束时间e: 422, messag { code:
    return于当前时间');_get - 结束时间早ssword数】pa云函ror('【调试- console.er   ow) {
ndDate < nnalEte && fifinalEndDa}
  if (天');
  超过1始时间早于当前时间word_get - 开试-云函数】passole.warn('【调
    cons6400000) { - 8nowrtDate < lStanaate && fitD(finalStarif 时间合理性校验


  // ;
  }ate)dD:', finalEn从秒转为毫秒teDa_get - endpassword数】og('【调试-云函le.l    conso0;
dDate * 100= ente EndDanal
    fi{0000) 000te < 1000ate && endDa
  if (endD
  }artDate);:', finalSte从秒转为毫秒 startDatord_get -ssw试-云函数】pa.log('【调   console
 000;tartDate * 1Date = salStart) {
    fin0000000te < 1000&& startDa (startDate 秒
  if，转为毫果时间参数是秒级时间戳
  // 如
  });
endDatepe: typeof   endDateTy  te,
startDaypeof ype: trtDateT,
    staendDate, nowe,  startDat
    原始时间参数:', {d_get -sswor】pa试-云函数.log('【调
  console  te;
 endDaate =dDlet finalEne;
  artDat stlStartDate =et fina l);
 now(Date. =  now
  const间参数校验（重要！）
  // 时' };
  }
uiredeqdPwdType rboare: 'key 422, messagn { code:reture');
    yboardPwdTypke - 缺少d_getswor调试-云函数】pas('【sole.error
    condType) {oardPw (!keyb  if;
  }
ired' }requId sage: 'lock422, mes: dereturn { cod');
    少lockI- 缺et word_gss'【调试-云函数】pale.error(nso  co) {
  !lockIdif (验证

  // 参数
  ate
  });rtDate, endD, staamewdN keyboardPoardPwdType,, keyb   lockId参数:', {
 解构后的- t ge函数】password_'【调试-云console.log(};

   data || {ate } =ate, endDme, startDboardPwdNakeywdType, dPoar keyb{ lockId,nst );

  congify(data)N.strita:', JSO接收到的dat - 开始，password_ge('【调试-云函数】sole.log) {
  conget'rd_ 'passwoaction ===script
if (
```java实现（含时间校验）函数`

#### 云789 } }
``ardPwdId: eybo '123456', kPwd:yboard{ kea:  0, dat { code:});
// 返回:4567
  }
: 170308763ndDate    e// 毫秒时间戳
567,  001234tDate: 1703star次性
    限时，3=一 2,  // 2=e:dTypardPwbo
    key: 123456,  lockId
  HOTEL_xxx',hotel_id: '_get',
    passwordction: ': {
    adataager',
  ock-man  name: 'ttlnction({
allFuuniCloud.ct = awainst result copt
rijavasc``
`## 前端调用临时访问）

##用于: 获取一个随机密码（
**用途**rd_get'` wo: 'pass*: `action

**接口* 获取随机密码
### 2.
````

};
}
ice(0,300)).slesp.text||''nippet: (r sams,

    par l,  ur,

atus resp.st status:-json',
t nonlisrd\_ 'passwo message: : 500,
ode c
turn {
rejson };sp., data: re 0rn { code:etun) rf (resp.jso
i });
.json
resp
json: ce(0,500), li).stext||''xt: (resp. tes,
resp.statuus:
state:', { ponsd_list resassworole.log('p conss });
paramst:', { url,ist requerd_lsswoog('pae.lconsol  
 params);
{},GET', rl, 'uestForm(uit httpReq = awa const respr);

searchSt = String(Strarch params.serchStr)
if (sea
};
: now ate),
drderByber(oy: NumorderB0),
|200,20(pageSize)|in(Numbere: Math.m pageSiz1,
ageNo)||o: Number(peN,
pagd)r(lockImbed: Nu lockIoken,
access_tsToken:cces,
afg.clientIdd: centI {
clis =aramconst pw();
e.no= Datnow onst rdPwd';
cyboack/listKe + '/v3/lo= baserl onst u

c };d required'lockI: 'ssagee: 422, meturn { codrelockId) (!
if a || {}; dat = 1 } =Str, orderBysearch0, ageSize = 5, peNo = 1ckId, pagnst { lo') {
coistpassword_laction === 'pt
if (cri```javas# 云函数实现

###

````

  }
});/ 可选
: 1  /rByde
    or可选词',  // chStr: '搜索关键,
    searize: 50eS
    pago: 1,  pageN
Id: 123456,
    lockTEL_xxx',id: 'HOl_
    hotet',rd_lis'passwon: ioactata: {
      der',
agttlock-manname: '{
  ction(oud.callFunit uniClesult = awaipt
const r``javascr调用
`前端#### st'`

rd_lin: 'passwo: `actio口***接

* 1. 获取密码列表管理

###密码🔑
##
---
``
us };
}
`: r.stat, statusponse'n-json resge: 'nomessade: 500, corn {   retu }

 m };dParams: for:r.json, useatae:0, dturn { cod   }
    re;
 ms: form }, usedParajsonError:r.lockI error', ttk APoce:'TTL500, messag { code:      return {
ode!==0)son.errc && r.jundefinedrrcode!==.json.e{
    if (r)


---

## 📎 附录：配置文件

### 1. config/config.json

**文件路径**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/config/config.json`

```json
{
  "clientId": "87926cc277b14891ae756303ed329e8a",
  "clientSecret": "74bd3a1df46378e300576a414ba6c968",
  "authBaseUrl": "https://cnopen.ttlock.com",
  "apiBaseUrl": "https://cnapi.sciener.com"
}
````

### 2. ttlock-config.js 完整代码

**文件路径**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/ttlock-config.js`

```javascript
'use strict'

let cfgFromUcc = null
try {
  const { init } = require('uni-config-center')
  const center = init({ pluginId: 'ttlock' })
  cfgFromUcc =
    center && typeof center.config === 'function' ? center.config() : null
} catch (e) {}

const env = process.env || {}

module.exports = function getTtlockConfig() {
  const clientId =
    cfgFromUcc &&
    (cfgFromUcc.clientId || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientId))
  const clientSecret =
    cfgFromUcc &&
    (cfgFromUcc.clientSecret ||
      (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientSecret))
  let authBaseUrl =
    (cfgFromUcc &&
      (cfgFromUcc.authBaseUrl ||
        (cfgFromUcc.ttlock && cfgFromUcc.ttlock.authBaseUrl))) ||
    env.TTLOCK_AUTH_BASE_URL ||
    ''
  let apiBaseUrl =
    (cfgFromUcc &&
      (cfgFromUcc.apiBaseUrl ||
        (cfgFromUcc.ttlock && cfgFromUcc.ttlock.apiBaseUrl))) ||
    env.TTLOCK_API_BASE_URL ||
    ''
  let baseUrl =
    (cfgFromUcc &&
      (cfgFromUcc.baseUrl ||
        (cfgFromUcc.ttlock && cfgFromUcc.ttlock.baseUrl))) ||
    env.TTLOCK_BASE_URL ||
    ''

  let finalClientId = clientId || ''
  let finalClientSecret = clientSecret || ''

  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path')
      const localMgr = path.resolve(__dirname, 'config/config.json')
      const m = require(localMgr)
      finalClientId = finalClientId || m.clientId
      finalClientSecret = finalClientSecret || m.clientSecret
      authBaseUrl = authBaseUrl || m.authBaseUrl || m.baseUrl
      apiBaseUrl = apiBaseUrl || m.apiBaseUrl || m.baseUrl
    } catch (_) {}
  }

  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path')
      const localA = path.resolve(
        __dirname,
        '../common/uni-config-center/ttlock/config.json'
      )
      const a = require(localA)
      finalClientId = finalClientId || a.clientId
      finalClientSecret = finalClientSecret || a.clientSecret
      authBaseUrl = authBaseUrl || a.authBaseUrl || a.baseUrl
      apiBaseUrl = apiBaseUrl || a.apiBaseUrl || a.baseUrl
    } catch (_) {}
  }

  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path')
      const localB = path.resolve(
        __dirname,
        '../../uni_modules/uni-config-center/uniCloud/cloudfunctions/common/uni-config-center/ttlock/config.json'
      )
      const b = require(localB)
      finalClientId = finalClientId || b.clientId
      finalClientSecret = finalClientSecret || b.clientSecret
      authBaseUrl = authBaseUrl || b.authBaseUrl || b.baseUrl
      apiBaseUrl = apiBaseUrl || b.apiBaseUrl || b.baseUrl
    } catch (_) {}
  }

  finalClientId = finalClientId || env.TTLOCK_CLIENT_ID || ''
  finalClientSecret = finalClientSecret || env.TTLOCK_CLIENT_SECRET || ''
  if (!authBaseUrl && baseUrl) authBaseUrl = baseUrl
  if (!apiBaseUrl && baseUrl) apiBaseUrl = baseUrl
  if (!authBaseUrl) authBaseUrl = 'https://cnopen.ttlock.com'
  if (!apiBaseUrl) apiBaseUrl = 'https://cnapi.sciener.com'

  return {
    clientId: finalClientId,
    clientSecret: finalClientSecret,
    authBaseUrl,
    apiBaseUrl,
  }
}
```

---

**文档更新**: 已添加配置文件完整内容
