# TTLock-Manager 云函数核心代码实现

## 📚 目录

1. [工具函数](#工具函数)
2. [配置管理](#配置管理)
3. [Token 管理](#token管理)
4. [门锁管理实现](#门锁管理实现)
5. [密码管理实现](#密码管理实现)
6. [房间绑定实现](#房间绑定实现)

---

## 工具函数

### 1. 生成随机字符串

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

### 4. HTTP 请求封装

```javascript
// JSON请求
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

// 表单请求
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

## 配置管理

### 读取酒店专属配置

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

### 获取有效配置（优先级：酒店配置 > 全局配置）

```javascript
async function getEffectiveCfgByHotel(hotelId) {
  const base = getCfg() // 全局配置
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

## Token 管理

### 获取并缓存 Token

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

  // 检查缓存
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

  // 获取用户名密码
  let username = event && event.data && event.data.username
  let passwordRaw = event && event.data && event.data.password

  if ((!username || !passwordRaw) && hotel) {
    username = username || hotel.username
    passwordRaw = passwordRaw || hotel.passwordMd5
  }

  if (!username || !passwordRaw) {
    return { code: 422, message: 'username/password required for token' }
  }

  // 转换为MD5
  const isMd5 = /^[a-fA-F0-9]{32}$/.test(String(passwordRaw))
  const password = isMd5
    ? String(passwordRaw)
    : crypto.createHash('md5').update(String(passwordRaw)).digest('hex')

  // 请求Token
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

  // 缓存Token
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

---

## 门锁管理实现

### 1. 获取门锁列表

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

### 2. 获取门锁详情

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

### 3. 重命名门锁（带日志记录）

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

  // 尝试cloud JSON接口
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

  // 失败则尝试v3表单接口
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

  // 记录操作员日志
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

---

## 密码管理实现

### 1. 获取密码列表

```javascript
if (action === 'password_list') {
  const {
    lockId,
    pageNo = 1,
    pageSize = 50,
    searchStr,
    orderBy = 1,
  } = data || {}
  if (!lockId) return { code: 422, message: 'lockId required' }

  const url = base + '/v3/lock/listKeyboardPwd'
  const now = Date.now()
  const params = {
    clientId: cfg.clientId,
    accessToken: access_token,
    lockId: Number(lockId),
    pageNo: Number(pageNo) || 1,
    pageSize: Math.min(Number(pageSize) || 200, 200),
    orderBy: Number(orderBy),
    date: now,
  }

  if (searchStr) params.searchStr = String(searchStr)

  const resp = await httpRequestForm(url, 'GET', {}, params)

  console.log('password_list request:', { url, params })
  console.log('password_list response:', {
    status: resp.status,
    text: (resp.text || '').slice(0, 500),
    json: resp.json,
  })

  if (resp.json) return { code: 0, data: resp.json }
  return {
    code: 500,
    message: 'password_list non-json',
    status: resp.status,
    url,
    params,
    snippet: (resp.text || '').slice(0, 300),
  }
}
```

---

**文档说明**：

- 这是核心代码实现的第一部分
- 包含工具函数、配置管理、Token 管理、门锁管理的完整实现代码
- 密码管理和房间绑定的完整代码请查看源文件或继续补充文档

**源文件位置**：
`uniCloud-aliyun/cloudfunctions/ttlock-manager/index.js`
