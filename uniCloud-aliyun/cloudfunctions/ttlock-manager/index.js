'use strict'; // 开启严格模式（中文注释）

const getCfg = require('./ttlock-config'); // 读取 TTLock 配置（中文注释）
const crypto = require('crypto'); // MD5（中文注释）

// ========== 工具函数：生成随机字符串 ==========（中文注释）
function generateRandomString(length = 6) { // 生成指定长度的随机字符串（中文注释）
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; // 字符集（中文注释）
  let result = ''; // 结果字符串（中文注释）
  for (let i = 0; i < length; i++) { // 循环生成（中文注释）
    result += chars.charAt(Math.floor(Math.random() * chars.length)); // 随机选择字符（中文注释）
  }
  return result; // 返回结果（中文注释）
}

// ========== 工具函数：转换为北京时间字符串 ==========（中文注释）
function toCNTimeStr(timestamp) { // 将时间戳转为 yyyy-MM-dd HH:mm:ss 格式（中文注释）
  try { // 异常捕获（中文注释）
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp); // 转为Date对象（中文注释）
    const pad = (n) => String(n).padStart(2, '0'); // 补零函数（中文注释）
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`; // 格式化输出（中文注释）
  } catch (e) { // 出错时返回空字符串（中文注释）
    return ''; // 返回空字符串（中文注释）
  }
}

// ========== 工具函数：添加操作员日志 ==========（中文注释）
async function addOperaterLog(db, operaterId, hotelId, action, detail) { // 添加操作员日志（中文注释）
  try { // 异常捕获（中文注释）
    if (!operaterId || !hotelId || !action) { // 缺少必要参数（中文注释）
      console.warn('[addOperaterLog] 缺少必要参数，跳过日志记录'); // 警告日志（中文注释）
      return false; // 返回失败（中文注释）
    }
    const currentTime = new Date(); // 当前时间（中文注释）
    const currentTimeStr = toCNTimeStr(currentTime); // 时间字符串（中文注释）
    const logsId = `HOLOG_${currentTime.getTime()}_${generateRandomString(6)}`; // 生成日志ID（中文注释）
    const detailObj = (detail && typeof detail === 'object') ? detail : { remark: String(detail || '') }; // 详情对象（中文注释）
    const logData = { // 日志数据（中文注释）
      logs_id: logsId, // 日志ID（中文注释）
      logs_time: currentTime, // 日志时间（中文注释）
      logs_time_str: currentTimeStr, // 日志时间字符串（中文注释）
      operater_id: operaterId, // 操作员ID（中文注释）
      hotel_id: hotelId, // 酒店ID（中文注释）
      action: action, // 操作类型（中文注释）
      detail: detailObj // 详情（中文注释）
    };
    console.log('[addOperaterLog] 准备添加操作员日志:', logData); // 调试日志（中文注释）
    await db.collection('hotel_operater_logs').add(logData); // 写入数据库（中文注释）
    console.log('[addOperaterLog] 操作员日志记录成功'); // 成功日志（中文注释）
    return true; // 返回成功（中文注释）
  } catch (e) { // 捕获异常（中文注释）
    console.error('[addOperaterLog] 添加操作员日志失败:', e); // 错误日志（中文注释）
    return false; // 返回失败（中文注释）
  }
}

// 规范化 detail：严格结构（中文注释）
function normalizeOperaterLogDetail(action, detail) {
  const d = (detail && typeof detail === 'object') ? { ...detail } : {}
  const res = { object_type: '', object_id: '', operation: '', before: null, after: null, remark: d.remark || '' }
  const ensure = (o) => (o && typeof o === 'object') ? o : null
  switch (action) {
    case '绑定门锁':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='bind'; res.before=null; res.after=ensure({ room_id:d.room_id, room_number:d.room_number, lock_name:d.lock_name, lock_brand:d.lock_brand }); break;
    case '解绑门锁':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='unbind'; res.before=ensure({ room_id:d.room_id, room_number:d.room_number }); res.after=null; break;
    case '新增门锁密码':
      res.object_type = 'lock_password'; res.object_id = String(d.password_id||d.keyboardPwdId||''); res.operation='create'; res.before=null; res.after=ensure({ password_name:d.password_name, start_date:d.start_date, end_date:d.end_date }); break;
    case '修改门锁密码':
      res.object_type = 'lock_password'; res.object_id = String(d.password_id||d.keyboardPwdId||''); res.operation='update'; res.before=ensure(d.before); res.after=ensure({ password_name:d.password_name, start_date:d.start_date, end_date:d.end_date }); break;
    case '删除门锁密码':
      res.object_type = 'lock_password'; res.object_id = String(d.password_id||d.keyboardPwdId||''); res.operation='delete'; res.before=ensure(d.before); res.after=null; break;
    case '重命名门锁':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='rename'; res.before=ensure({ lock_name:d.old_name }); res.after=ensure({ lock_name:d.new_name }); break;
    case '修改门锁管理密码':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='update_admin_pwd'; res.before=ensure({ admin_passcode:'***' }); res.after=ensure({ admin_passcode:'***' }); break;
    case '配置门锁常开模式':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='set_passage'; res.before=ensure(d.before); res.after=ensure({ passage_mode:d.passage_mode, is_all_day:d.is_all_day, start_time:d.start_time, end_time:d.end_time, week_days:d.week_days }); break;
    case '设置门锁自动上锁':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='set_auto_lock'; res.before=ensure({ auto_lock_time:d.before && d.before.auto_lock_time }); res.after=ensure({ auto_lock_time:d.auto_lock_time }); break;
    case '修改门锁设置':
      res.object_type = 'lock'; res.object_id = String(d.lock_id||''); res.operation='update_setting'; res.before=ensure(d.before); res.after=ensure({ setting_type:d.setting_type, setting_value:d.setting_value }); break;
    default:
      if (d.lock_id) { res.object_type='lock'; res.object_id=String(d.lock_id) }
      res.operation = d.operation_type || 'update'
      res.before = ensure(d.before); res.after = ensure(d.after)
  }
  return { ...d, ...res }
}

async function addOperaterLogStrict(db, operaterId, hotelId, action, detail) {
  const payload = normalizeOperaterLogDetail(action, detail)
  return addOperaterLog(db, operaterId, hotelId, action, payload)
}

// ========== 新增：按酒店读取通通锁配置 ==========（中文注释）
async function loadHotelTtlockSetting(hotelId) { // 按hotel_id读取ttlock_setting（中文注释）
  try { // 开始异常捕获（中文注释）
    if (!hotelId) return null; // 未传hotelId直接返回空（中文注释）
    const db = uniCloud.database(); // 获取DB实例（中文注释）
    const res = await db.collection('ttlock_setting') // 读取集合（中文注释）
      .where({ hotel_id: String(hotelId), status: 'enabled' }) // 按hotel_id与状态筛选（中文注释）
      .limit(1) // 限制1条（中文注释）
      .get(); // 执行查询（中文注释）
    const doc = res && res.data && res.data[0]; // 取首条记录（中文注释）
    if (!doc) return null; // 不存在返回空（中文注释）
    return { // 返回规范化配置对象（中文注释）
      clientId: doc.client_id || '', // 客户端ID（中文注释）
      clientSecret: doc.client_secret || '', // 客户端密钥（中文注释）
      authBaseUrl: doc.auth_base_url || doc.base_url || '', // 授权域（中文注释）
      apiBaseUrl: doc.api_base_url || doc.base_url || '', // 业务域（中文注释）
      username: doc.duijie_account || '', // 对接账号（中文注释）
      passwordMd5: doc.duijie_pwd || '' // 对接密码MD5（中文注释）
    };
  } catch (e) { // 捕获异常（中文注释）
    try { console.error('[ttlock-manager] loadHotelTtlockSetting error:', e && e.message || e); } catch(_) {}
    return null; // 出错时返回空（中文注释）
  }
}

async function getEffectiveCfgByHotel(hotelId) { // 组装最终配置：优先酒店配置，回退全局（中文注释）
  const base = getCfg(); // 全局/文件配置（中文注释）
  const hotel = await loadHotelTtlockSetting(hotelId); // 酒店专属配置（中文注释）
  const out = { // 合并输出（中文注释）
    clientId: (hotel && hotel.clientId) || base.clientId || '', // 客户端ID（中文注释）
    clientSecret: (hotel && hotel.clientSecret) || base.clientSecret || '', // 客户端密钥（中文注释）
    authBaseUrl: (hotel && hotel.authBaseUrl) || base.authBaseUrl || '', // 授权域（中文注释）
    apiBaseUrl: (hotel && hotel.apiBaseUrl) || base.apiBaseUrl || '' // 业务域（中文注释）
  };
  return { cfg: out, hotel }; // 返回最终配置与酒店记录（中文注释）
}

// HTTP(JSON 或 x-www-form-urlencoded)（中文注释）
async function httpRequest(url, method, headers, body, contentType) {
  const defaultHeaders = { 'Accept': 'application/json', 'User-Agent': 'UniCloudClient/1.0' }; // 默认头（中文注释）
  const opts = {
    method,
    headers: Object.assign({}, defaultHeaders, headers || {}),
    data: body || {},
    dataType: 'json',
    contentType: contentType || 'application/json',
    timeout: 15000
  };
  const res = await uniCloud.httpclient.request(url, opts); // 发起请求（中文注释）
  return res && res.data ? res.data : null; // 返回JSON（中文注释）
}

// 表单请求：返回原始文本与解析后的JSON（中文注释）
async function httpRequestForm(url, method, headers, body) {
  const opts = {
    method,
    headers: Object.assign({ 'Accept': 'application/json', 'User-Agent': 'UniCloudClient/1.0' }, headers || {}),
    data: body || {},
    dataType: 'text',
    contentType: 'form',
    timeout: 15000
  };
  const res = await uniCloud.httpclient.request(url, opts);
  const status = res && res.status;
  const text = (res && typeof res.data === 'string') ? res.data : (res && res.body ? res.body.toString('utf8') : '');
  let json = null;
  try { json = JSON.parse(text); } catch (_) {}
  return { status, text, json };
}

// token 缓存集合（中文注释）
const TOKEN_COL = 'ttlock_token_cache';

// 获取并缓存 access_token（中文注释）
async function getTokenInternal(event) { // 获取并缓存access_token，支持按hotel_id读取配置（中文注释）
  const db = uniCloud.database(); // DB（中文注释）
  const hotelId = event && event.data && (event.data.hotel_id || event.data.hotelId) || ''; // 取hotel_id（中文注释）
  const { cfg, hotel } = await getEffectiveCfgByHotel(hotelId); // 获取最终配置与酒店记录（中文注释）
  if (!cfg.clientId || !cfg.clientSecret) return { code: 400, message: 'TTLock clientId/clientSecret not configured' }; // 校验配置（中文注释）

  const tokenDocId = hotelId ? (`ttlock_token_${hotelId}`) : 'ttlock_global_token'; // 按酒店区分缓存（中文注释）
  const cacheRes = await db.collection(TOKEN_COL).doc(tokenDocId).get(); // 读取缓存（中文注释）
  const cache = (cacheRes && cacheRes.data && cacheRes.data[0]) || null; // 取缓存文档（中文注释）
  const now = Date.now(); // 当前时间（中文注释）
  if (cache && cache.access_token && cache.expire_ts && cache.expire_ts - now > 60 * 1000) { // 缓存有效（中文注释）
    return { code: 0, data: { access_token: cache.access_token, expire_ts: cache.expire_ts } }; // 返回缓存（中文注释）
  }

  // 取用户名/密码：优先入参，其次酒店配置（中文注释）
  let username = event && event.data && event.data.username; // 入参账号（中文注释）
  let passwordRaw = event && event.data && event.data.password; // 入参密码（可明文或MD5，中文注释）
  if ((!username || !passwordRaw) && hotel) { // 入参缺失时用酒店配置（中文注释）
    username = username || hotel.username; // 使用酒店对接账号（中文注释）
    passwordRaw = passwordRaw || hotel.passwordMd5; // 使用酒店对接密码（MD5，中文注释）
  }
  if (!username || !passwordRaw) { // 仍缺少则报错（中文注释）
    return { code: 422, message: 'username/password required for token (by param or ttlock_setting)' };
  }
  const isMd5 = /^[a-fA-F0-9]{32}$/.test(String(passwordRaw)); // 判断是否MD5（中文注释）
  const password = isMd5 ? String(passwordRaw) : crypto.createHash('md5').update(String(passwordRaw)).digest('hex'); // 转为MD5（中文注释）
  const url = (cfg.apiBaseUrl || cfg.authBaseUrl || '').replace(/\/$/, '') + '/oauth2/token'; // 令牌地址（中文注释）
  const form = { clientId: cfg.clientId, clientSecret: cfg.clientSecret, username, password, grant_type: 'password', date: now }; // 表单参数（中文注释）
  const resp = await httpRequest(url, 'POST', {}, form, 'form'); // 发起请求（中文注释）
  if (!resp || !resp.access_token) return { code: 500, message: 'failed to get access_token', raw: resp }; // 校验返回（中文注释）
  const expire_ts = now + Number(resp.expires_in || 7000) * 1000; // 计算过期时间（中文注释）
  await db.collection(TOKEN_COL).doc(tokenDocId).set({ access_token: resp.access_token, expire_ts }); // 写入缓存（中文注释）
  return { code: 0, data: { access_token: resp.access_token, expire_ts }, raw: resp }; // 返回token（中文注释）
}

exports.main = async (event, context) => { // 云函数主入口（中文注释）
  const action = (event && event.action) || ''; // 动作名（中文注释）
  const data = (event && event.data) || {}; // 入参对象（中文注释）
  const hotelId = data.hotel_id || data.hotelId || ''; // 取hotel_id（中文注释）
  const eff = await getEffectiveCfgByHotel(hotelId); // 读取最终配置（中文注释）
  const cfg = eff && eff.cfg ? eff.cfg : getCfg(); // 兼容性回退（中文注释）
  if (!cfg.clientId || !cfg.clientSecret) return { code: 400, message: 'TTLock clientId/clientSecret not configured' }; // 校验（中文注释）

  // 直连的命名：沿用原 ttlock-auth / ttlock-lock 的动作名，避免改动前端过多（中文注释）
  // auth
  if (action === 'getToken') return await getTokenInternal(event); // 获取token（中文注释）
  if (action === 'clearToken') { // 清除token缓存（中文注释）
    try { // 尝试删除对应hotel_id的缓存（中文注释）
      const tokenDocId = hotelId ? (`ttlock_token_${hotelId}`) : 'ttlock_global_token'; // 计算文档ID（中文注释）
      await uniCloud.database().collection(TOKEN_COL).doc(tokenDocId).remove(); // 执行删除（中文注释）
    } catch (_) {}
    return { code: 0, message: 'cleared' }; // 返回成功（中文注释）
  }

  // 取 access_token（中文注释）
  const tokenRes = await getTokenInternal({ data: { username: data.username, password: data.password, hotel_id: hotelId } }); // 携带hotel_id获取token（中文注释）
  if (!tokenRes || tokenRes.code !== 0) return { code: 500, message: 'getToken failed', raw: tokenRes };
  const access_token = tokenRes.data.access_token;

  const base = (cfg.apiBaseUrl || cfg.baseUrl || '').replace(/\/$/, ''); // v3 业务域（中文注释）
  const cloudBase = (cfg.authBaseUrl || cfg.apiBaseUrl || cfg.baseUrl || '').replace(/\/$/, ''); // cloud 域（中文注释）

  try {
    if (action === 'initialize') {
      const { lockData, lockAlias } = data;
      if (!lockData) return { code: 422, message: 'lockData required' };
      const url = cloudBase + '/cloud/lock/initialize';
      const resp = await httpRequest(url, 'POST', { 'Authorization': `Bearer ${access_token}` }, { lockData, lockAlias: lockAlias || '' });
      return { code: 0, data: resp };
    }
    if (action === 'list') {
      const { pageNo = 1, pageSize = 50, groupId, lockAlias } = data || {};
      const url = base + '/v3/lock/list';
      const now = Date.now();
      const query = { clientId: cfg.clientId, accessToken: access_token, pageNo: Number(pageNo)||1, pageSize: Math.min(Number(pageSize)||50,1000), date: now };
      if (groupId !== undefined && groupId !== null && groupId !== '') query.groupId = groupId;
      if (lockAlias) query.lockAlias = lockAlias;
      const resp = await httpRequestForm(url, 'GET', {}, query);
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'list non-json', status: resp.status, url, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'detail') {
      const { lockId } = data; if (!lockId) return { code: 422, message: 'lockId required' };
      const url = base + '/v3/lock/detail';
      const now = Date.now();
      const params = { clientId: cfg.clientId, accessToken: access_token, lockId, date: now };
      const resp = await httpRequestForm(url, 'GET', {}, params);
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'detail non-json', status: resp.status, url, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'updateSetting') {
      const { lockId, settingType, settingValue, operater_id } = data || {};
      if (!lockId || settingType === undefined || settingValue === undefined) return { code: 422, message: 'lockId/settingType/settingValue required' };
      const urlV3 = base + '/v3/lock/updateSetting';
      const now = Date.now();
      const forms = [
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: Number(settingType), value: String(settingValue), date: now },
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: Number(settingType), value: String(settingValue), date: Math.floor(now/1000) }
      ];
      let success = false; // 标记是否成功（中文注释）
      let result = null; // 保存成功结果（中文注释）
      
      for (const form of forms) {
        const r = await httpRequestForm(urlV3, 'POST', {}, form);
        if (r.json) {
          if (r.json.errcode !== undefined && r.json.errcode !== 0) {
            result = { code: 500, message: 'TTLock API error', ttlockError: r.json, usedParams: form };
            break;
          }
          result = { code: 0, data: r.json, usedParams: form };
          success = true;
          break;
        }
      }
      
      // 记录操作员日志（中文注释）
      if (success && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            setting_type: settingType, // 设置类型（中文注释）
            setting_value: settingValue, // 设置值（中文注释）
            remark: `修改门锁设置：类型${settingType}，值${settingValue}` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '修改门锁设置', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[updateSetting] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (result) return result; // 返回结果（中文注释）
      return { code: 500, message: 'updateSetting failed after all attempts' };
    }
    if (action === 'configurePassageMode') {
      // 常开模式配置：兼容旧参数（仅传type=1/3）与新参数（passageMode/type/cyclicConfig/autoUnlock）（中文注释）
      const {
        lockId,
        passageMode, // 1=开启常开 2=关闭常开（中文注释）
        type, // 1=APP蓝牙设置 2=网关/WiFi直设（中文注释）
        isAllDay, // 1=全天 2=非全天（中文注释）
        startTime, // 分钟（中文注释）
        endTime, // 分钟（中文注释）
        weekDays, // 数组或字符串（中文注释）
        autoUnlock, // 1=自动开门 2=不自动（中文注释）
        operater_id // 操作员ID（中文注释）
      } = data || {};
      if (!lockId) return { code: 422, message: 'lockId required' };
      const url = base + '/v3/lock/configurePassageMode';
      const now = Date.now();

      // 兼容旧调用：仅传 type=1(开) 或 3(关)（中文注释）
      let pm = passageMode;
      let setType = (type === undefined || type === null) ? undefined : Number(type);
      if (pm === undefined) {
        if (setType === 1) pm = 1; // 旧：1=开（中文注释）
        if (setType === 3) pm = 2; // 旧：3=关（中文注释）
      }
      // 默认设置方式：2（网关/WiFi直设）（中文注释）
      if (setType === undefined) setType = 2;
      if (pm === undefined) return { code: 422, message: 'passageMode required (1 open, 2 close)' };

      const form = { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), passageMode: Number(pm), type: Number(setType), date: now };

      if (Number(setType) === 2) {
        // 直设时，默认 autoUnlock=1，isAllDay=1（中文注释）
        form.autoUnlock = Number(autoUnlock === undefined ? 1 : autoUnlock);
        const cfgItem = { isAllDay: Number(isAllDay === undefined ? 1 : isAllDay) };
        if (cfgItem.isAllDay !== 1) {
          if (startTime !== undefined) cfgItem.startTime = Number(startTime);
          if (endTime !== undefined) cfgItem.endTime = Number(endTime);
          if (weekDays !== undefined) {
            if (Array.isArray(weekDays)) cfgItem.weekDays = weekDays.map(n => Number(n));
            else {
              try { const arr = JSON.parse(String(weekDays)); if (Array.isArray(arr)) cfgItem.weekDays = arr.map(n => Number(n)); } catch(_) {}
            }
          }
        }
        form.cyclicConfig = JSON.stringify([cfgItem]);
      }

      const r = await httpRequestForm(url, 'POST', {}, form);
      const success = r.json && (r.json.errcode === undefined || r.json.errcode === 0); // 判断是否成功（中文注释）
      
      // 记录操作员日志（中文注释）
      if (success && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            passage_mode: pm === 1 ? '开启' : '关闭', // 常开模式（中文注释）
            is_all_day: isAllDay, // 是否全天（中文注释）
            start_time: startTime, // 开始时间（中文注释）
            end_time: endTime, // 结束时间（中文注释）
            week_days: weekDays, // 星期（中文注释）
            remark: `配置门锁常开模式：${pm === 1 ? '开启' : '关闭'}` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '配置门锁常开模式', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[configurePassageMode] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (r.json) { if (r.json.errcode!==undefined && r.json.errcode!==0) return { code:500, message:'TTLock API error', ttlockError:r.json, usedParams: form }; return { code:0, data:r.json, usedParams: form }; }
      return { code: 500, message: 'non-json response', status: r.status };
    }
    if (action === 'setAutoLockTime') {
      const { lockId, time, operater_id } = data || {}; if (!lockId || time===undefined || time===null) return { code:422, message:'lockId/time required' };
      const now = Date.now();
      let lastError = null; // 记录最后一次错误（中文注释）
      let success = false; // 标记是否成功（中文注释）
      let result = null; // 保存成功结果（中文注释）

      // 1) 优先使用 cloud JSON 接口（酒店版常用），带 Authorization（中文注释）
      try {
        const urlCloudJson = cloudBase + '/cloud/lock/updateSetting';
        const body = { lockId: Number(lockId), type: 9, value: String(Number(time)) };
        const resp = await httpRequest(urlCloudJson, 'POST', { 'Authorization': `Bearer ${access_token}` }, body, 'json');
        if (resp && (resp.errcode===undefined || resp.errcode===0)) {
          result = { code:0, data: resp, usedUrl: urlCloudJson, usedMethod: 'POST_JSON' };
          success = true;
        } else {
          lastError = { api: 'cloud.updateSetting', url: urlCloudJson, body, resp };
        }
      } catch (e) {
        lastError = { api: 'cloud.updateSetting', error: String(e && e.message || e) };
      }

      // 2) 其次尝试 cloud setAutoLockTime（JSON）（中文注释）
      if (!success) {
        try {
          const urlCloudSet = cloudBase + '/cloud/lock/setAutoLockTime';
          const body = { lockId: Number(lockId), autoLockTime: Number(time) };
          const resp = await httpRequest(urlCloudSet, 'POST', { 'Authorization': `Bearer ${access_token}` }, body, 'json');
          if (resp && (resp.errcode===undefined || resp.errcode===0)) {
            result = { code:0, data: resp, usedUrl: urlCloudSet, usedMethod: 'POST_JSON' };
            success = true;
          } else {
            lastError = { api: 'cloud.setAutoLockTime', url: urlCloudSet, body, resp };
          }
        } catch (e) {
          lastError = { api: 'cloud.setAutoLockTime', error: String(e && e.message || e) };
        }
      }

      // 3) 再尝试 v3 表单接口（中文注释）
      if (!success) {
        const urlV3 = base + '/v3/lock/setAutoLockTime';
        const bodies = [
          { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), seconds: Number(time), date: now },
          { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), time: Number(time), date: now },
          { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), autoLockTime: Number(time), date: now },
          { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), seconds: Number(time), date: Math.floor(now/1000) }
        ];
        for (const b of bodies) {
          const r = await httpRequestForm(urlV3, 'POST', {}, b);
          if (r.json) {
            if (r.json.errcode!==undefined && r.json.errcode!==0) { lastError = { api:'setAutoLockTime', url:urlV3, params:b, ttlockError:r.json }; continue; }
            result = { code:0, data:r.json, usedUrl:urlV3, usedParams:b };
            success = true;
            break;
          }
          lastError = { api:'setAutoLockTime', url:urlV3, params:b, status:r.status, text:(r.text||'').slice(0,300) };
        }
      }

      // 4) 最后降级：v3 updateSetting(type=9)（中文注释）
      if (!success) {
        const urlUpdate = base + '/v3/lock/updateSetting';
        const forms = [
          { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: 9, value: String(Number(time)), date: now },
          { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: 9, value: String(Number(time)), date: Math.floor(now/1000) }
        ];
        for (const form of forms) {
          const r = await httpRequestForm(urlUpdate, 'POST', {}, form);
          if (r.json) {
            if (r.json.errcode!==undefined && r.json.errcode!==0) { lastError = { api:'updateSetting', url:urlUpdate, params:form, ttlockError:r.json }; continue; }
            result = { code:0, data:r.json, usedUrl:urlUpdate, usedParams:form, fallback:'updateSetting(type=9)' };
            success = true;
            break;
          }
          lastError = { api:'updateSetting', url:urlUpdate, params:form, status:r.status, text:(r.text||'').slice(0,300) };
        }
      }
      
      // 记录操作员日志（中文注释）
      if (success && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'set_auto_lock_time', // 操作类型（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            before: { // 修改前（前端可传入old_auto_lock_time参数）（中文注释）
              auto_lock_time: data.old_auto_lock_time || null // 原自动上锁时间（秒）（中文注释）
            },
            after: { // 修改后（中文注释）
              auto_lock_time: time // 新自动上锁时间（秒）（中文注释）
            },
            remark: `设置门锁自动上锁时间: ${data.old_auto_lock_time || '未知'} -> ${time}秒` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '设置门锁自动上锁', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[setAutoLockTime] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (success && result) return result; // 返回成功结果（中文注释）
      return { code: 500, message: 'setAutoLockTime failed after all attempts', lastError };
    }
    if (action === 'queryAutoLockTime') {
      // 优先通过 querySetting(type=9) 查询自动上锁时间（中文注释）
      const { lockId } = data || {}; if (!lockId) return { code: 422, message: 'lockId required' };
      const now = Date.now();
      const urlQuerySetting = base + '/v3/lock/querySetting';
      const forms = [
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: 9, date: now },
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: 9, date: Math.floor(now/1000) }
      ];
      for (const f of forms) {
        const r = await httpRequestForm(urlQuerySetting, 'GET', {}, f);
        if (r.json) {
          if (r.json.errcode !== undefined && r.json.errcode !== 0) {
            // 继续兜底（中文注释）
          } else {
            const val = r.json.value !== undefined ? Number(r.json.value) : (r.json.data && Number(r.json.data.value));
            if (!isNaN(val)) return { code: 0, data: { autoLockTime: val, source: urlQuerySetting, usedParams: f } };
          }
        }
      }
      // 次优：cloud JSON 查询（中文注释）
      try {
        const urlCloudQuery = cloudBase + '/cloud/lock/querySetting';
        const body = { lockId: Number(lockId), type: 9 };
        const resp = await httpRequest(urlCloudQuery, 'POST', { 'Authorization': `Bearer ${access_token}` }, body, 'json');
        if (resp && (resp.errcode===undefined || resp.errcode===0)) {
          const val = resp.value !== undefined ? Number(resp.value) : (resp.data && Number(resp.data.value));
          if (!isNaN(val)) return { code: 0, data: { autoLockTime: val, source: urlCloudQuery, usedBody: body } };
        }
      } catch (_) {}

      // 兜底：调用 detail（中文注释）
      const det = await httpRequestForm(base + '/v3/lock/detail', 'GET', {}, { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), date: now });
      if (det.json) {
        const seconds = det.json.autoLockTime || (det.json.data && det.json.data.autoLockTime);
        if (seconds !== undefined) return { code: 0, data: { autoLockTime: Number(seconds), source: base + '/v3/lock/detail' } };
        return { code: 0, data: det.json, source: base + '/v3/lock/detail' };
      }
      return { code: 500, message: 'queryAutoLockTime failed', last: { tried: ['v3/lock/querySetting?type=9', 'v3/lock/detail'] } };
    }
    if (action === 'querySetting') {
      // 通用查询某个 setting type 的值（中文注释）
      const { lockId, type } = data || {}; if (!lockId || type === undefined) return { code: 422, message: 'lockId/type required' };
      const now = Date.now();
      const url = base + '/v3/lock/querySetting';
      let lastError = null; // 收集最后一次错误用于排查（中文注释）
      const forms = [
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: Number(type), date: now },
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), type: Number(type), date: Math.floor(now/1000) }
      ];
      for (const f of forms) {
        const r = await httpRequestForm(url, 'GET', {}, f);
        if (r.json) {
          if (r.json.errcode !== undefined && r.json.errcode !== 0) { lastError = { ttlockError: r.json, usedParams: f }; continue; }
          const val = r.json.value !== undefined ? r.json.value : (r.json.data && r.json.data.value);
          return { code: 0, data: { value: isNaN(Number(val)) ? val : Number(val) }, usedParams: f };
        }
        lastError = { status: r.status, snippet: (r.text||'').slice(0,300), usedParams: f };
      }
      // 尝试 cloud JSON 兜底（中文注释）
      try {
        const urlCloud = cloudBase + '/cloud/lock/querySetting';
        const body = { lockId: Number(lockId), type: Number(type) };
        const resp = await httpRequest(urlCloud, 'POST', { 'Authorization': `Bearer ${access_token}` }, body, 'json');
        if (resp && (resp.errcode===undefined || resp.errcode===0)) {
          const val = resp.value !== undefined ? resp.value : (resp.data && resp.data.value);
          return { code: 0, data: { value: isNaN(Number(val)) ? val : Number(val) }, usedBody: body, usedUrl: urlCloud };
        }
        lastError = { api: 'cloud.querySetting', resp };
      } catch (e) {
        lastError = { api: 'cloud.querySetting', error: String(e && e.message || e) };
      }
      return { code: 500, message: 'querySetting failed', lastError };
    }
    if (action === 'renameLock') {
      const { lockId, lockAlias, operater_id, old_lock_alias } = data || {}; if (!lockId || !lockAlias) return { code:422, message:'lockId/lockAlias required' };
      const urlCloud = cloudBase + '/cloud/lock/rename'; const urlV3 = base + '/v3/lock/rename';
      let success = false; // 标记是否成功（中文注释）
      let result = null; // 保存结果（中文注释）
      
      try { // cloud JSON（中文注释）
        const resp = await httpRequest(urlCloud, 'POST', { 'Authorization': `Bearer ${access_token}` }, { lockId: Number(lockId), lockAlias });
        result = { code: 0, data: resp, usedUrl: urlCloud, usedMethod: 'POST_JSON' };
        success = true; // 标记成功（中文注释）
      } catch (_) {}
      
      if (!success) { // 如果cloud接口失败，尝试v3接口（中文注释）
        const now = Date.now(); const bodies = [ { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), lockAlias, date: now }, { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), lockAlias, date: Math.floor(now/1000) } ];
        for (const u of [urlV3, urlCloud]) { for (const m of ['POST','GET']) { for (const b of bodies) { const r = await httpRequestForm(u, m, {}, b); if (r.json) { if (r.json.errcode!==undefined && r.json.errcode!==0) continue; result = { code:0, data:r.json, usedUrl:u, usedMethod:m, usedParams:b }; success = true; break; } } if (success) break; } if (success) break; }
      }
      
      // 记录操作员日志（中文注释）
      if (success && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'rename', // 操作类型（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            before: { // 修改前（中文注释）
              lock_name: old_lock_alias || '' // 旧名称（中文注释）
            },
            after: { // 修改后（中文注释）
              lock_name: lockAlias // 新名称（中文注释）
            },
            remark: `重命名门锁: "${old_lock_alias || lockId}" -> "${lockAlias}"` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '重命名门锁', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[renameLock] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (success && result) return result; // 返回成功结果（中文注释）
      return { code: 500, message: 'renameLock failed after all attempts' };
    }
    if (action === 'updateAdminPasscode') {
      const { lockId, adminPasscode, changeType, operater_id } = data || {}; if (!lockId || !adminPasscode) return { code:422, message:'lockId/adminPasscode required' };
      const urlV3 = base + '/v3/lock/changeAdminKeyboardPwd'; const now = Date.now();
      const forms = [
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), password: String(adminPasscode), changeType: Number(changeType||2), date: now },
        { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), password: String(adminPasscode), changeType: Number(changeType||2), date: Math.floor(now/1000) }
      ];
      let success = false; // 标记是否成功（中文注释）
      let result = null; // 保存结果（中文注释）
      
      for (const body of forms) { const r = await httpRequestForm(urlV3,'POST',{},body); if (r.json) { if (r.json.errcode!==undefined && r.json.errcode!==0) continue; result = { code:0, data:r.json, usedUrl:urlV3, usedMethod:'POST', usedParams:body }; success = true; break; } }
      
      // 记录操作员日志（中文注释）
      if (success && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'update_admin_passcode', // 操作类型（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            before: { // 修改前（中文注释）
              admin_passcode: '***' // 原管理密码（隐藏）（中文注释）
            },
            after: { // 修改后（中文注释）
              admin_passcode: '***', // 新管理密码（隐藏）（中文注释）
              change_type: changeType || 2, // 修改类型（中文注释）
              changed_at: new Date().toISOString() // 修改时间（中文注释）
            },
            remark: `修改门锁管理员密码（密码值已加密，不记录明文）` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '修改门锁管理密码', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[updateAdminPasscode] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (success && result) return result; // 返回成功结果（中文注释）
      return { code: 500, message: 'updateAdminPasscode failed', hint: 'check changeType/password/date(ms)' };
    }
    if (action === 'createPassword') {
      // 创建一次性/限时键盘密码（云端接口）（中文注释）
      const { lockId, keyboardPwd, startDate, endDate } = data || {};
      if (!lockId || !keyboardPwd || !startDate || !endDate) return { code: 422, message: 'lockId/keyboardPwd/startDate/endDate required' };
      const url = cloudBase + '/cloud/lock/keyboardPwd/add';
      const body = { lockId: Number(lockId), keyboardPwd: String(keyboardPwd), startDate: Number(startDate), endDate: Number(endDate) };
      const resp = await httpRequest(url, 'POST', { 'Authorization': `Bearer ${access_token}` }, body, 'json');
      return { code: 0, data: resp };
    }
    if (action === 'deletePassword') {
      // 删除键盘密码（云端接口）（中文注释）
      const { lockId, keyboardPwdId } = data || {};
      if (!lockId || !keyboardPwdId) return { code: 422, message: 'lockId/keyboardPwdId required' };
      const url = cloudBase + '/cloud/lock/keyboardPwd/delete';
      const body = { lockId: Number(lockId), keyboardPwdId: Number(keyboardPwdId) };
      const resp = await httpRequest(url, 'POST', { 'Authorization': `Bearer ${access_token}` }, body, 'json');
      return { code: 0, data: resp };
    }
    if (action === 'lockRecordList') {
      // 获取锁操作记录列表（中文注释）
      const { lockId, pageNo = 1, pageSize = 50, startDate, endDate } = data || {};
      if (!lockId) return { code: 422, message: 'lockId required' };
      const url = base + '/v3/lockRecord/list';
      const now = Date.now();
      const params = { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), pageNo: Number(pageNo)||1, pageSize: Math.min(Number(pageSize)||50,1000), date: now };
      if (startDate) params.startDate = Number(startDate);
      if (endDate) params.endDate = Number(endDate);
      const resp = await httpRequestForm(url, 'GET', {}, params);
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'lockRecordList non-json', status: resp.status, url, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'password_list') {
      // 获取密码列表（中文注释）
      const { lockId, pageNo = 1, pageSize = 50, searchStr, orderBy = 1 } = data || {};
      if (!lockId) return { code: 422, message: 'lockId required' };
      const url = base + '/v3/lock/listKeyboardPwd';
      const now = Date.now();
      const params = { 
        clientId: cfg.clientId, 
        accessToken: access_token, 
        lockId: Number(lockId), 
        pageNo: Number(pageNo)||1, 
        pageSize: Math.min(Number(pageSize)||200,200), 
        orderBy: Number(orderBy),
        date: now 
      };
      if (searchStr) params.searchStr = String(searchStr);
      const resp = await httpRequestForm(url, 'GET', {}, params);
      // 添加调试日志（中文注释）
      console.log('password_list request:', { url, params });
      console.log('password_list response:', { status: resp.status, text: (resp.text||'').slice(0,500), json: resp.json });
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'password_list non-json', status: resp.status, url, params, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'password_get') {
      // 获取随机密码（中文注释）
      console.log('【调试-云函数】password_get - 开始，接收到的data:', JSON.stringify(data)); // 调试日志（中文注释）
      const { lockId, keyboardPwdType, keyboardPwdName, startDate, endDate } = data || {};
      console.log('【调试-云函数】password_get - 解构后的参数:', { lockId, keyboardPwdType, keyboardPwdName, startDate, endDate }); // 调试日志（中文注释）
      
      // 参数验证（中文注释）
      if (!lockId) {
        console.error('【调试-云函数】password_get - 缺少lockId'); // 调试日志（中文注释）
        return { code: 422, message: 'lockId required' };
      }
      if (!keyboardPwdType) {
        console.error('【调试-云函数】password_get - 缺少keyboardPwdType'); // 调试日志（中文注释）
        return { code: 422, message: 'keyboardPwdType required' };
      }
      if (!startDate) {
        console.error('【调试-云函数】password_get - 缺少startDate'); // 调试日志（中文注释）
        return { code: 422, message: 'startDate required' };
      }
      
      const url = base + '/v3/keyboardPwd/get';
      const now = Date.now();
      const params = { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), keyboardPwdType: Number(keyboardPwdType), startDate: Number(startDate), date: now };
      if (keyboardPwdName) params.keyboardPwdName = String(keyboardPwdName);
      if (endDate) params.endDate = Number(endDate);
      
      console.log('【调试-云函数】password_get - 请求URL:', url); // 调试日志（中文注释）
      console.log('【调试-云函数】password_get - 请求参数:', JSON.stringify(params)); // 调试日志（中文注释）
      console.log('【调试-云函数】password_get - 配置信息:', { clientId: cfg.clientId, baseUrl: base, hasToken: !!access_token }); // 调试日志（中文注释）
      
      const resp = await httpRequestForm(url, 'POST', {}, params);
      
      console.log('【调试-云函数】password_get - 响应状态:', resp.status); // 调试日志（中文注释）
      console.log('【调试-云函数】password_get - 响应文本（前500字符）:', (resp.text||'').slice(0,500)); // 调试日志（中文注释）
      console.log('【调试-云函数】password_get - 响应JSON:', JSON.stringify(resp.json)); // 调试日志（中文注释）
      
      if (resp.json) {
        // 检查TTLock API错误码（中文注释）
        if (resp.json.errcode !== undefined && resp.json.errcode !== 0) {
          console.error('【调试-云函数】password_get - TTLock API返回错误:', resp.json); // 调试日志（中文注释）
          return { code: 500, message: resp.json.errmsg || 'TTLock API error', ttlockError: resp.json, usedParams: params };
        }
        console.log('【调试-云函数】password_get - 成功，返回数据:', resp.json); // 调试日志（中文注释）
        return { code: 0, data: resp.json };
      }
      
      console.error('【调试-云函数】password_get - 响应不是JSON格式'); // 调试日志（中文注释）
      return { code: 500, message: 'password_get non-json', status: resp.status, url, params, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'password_add') {
      // 添加自定义密码（中文注释）
      const { lockId, keyboardPwd, keyboardPwdType, startDate, endDate, keyboardPwdName, addType, operater_id } = data || {};
      if (!lockId || !keyboardPwd || !addType) return { code: 422, message: 'lockId/keyboardPwd/addType required' };
      const url = base + '/v3/keyboardPwd/add';
      const now = Date.now();
      const params = { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), keyboardPwd: String(keyboardPwd), addType: Number(addType), date: now };
      if (keyboardPwdType) params.keyboardPwdType = Number(keyboardPwdType); // 不传默认为3（限期）
      if (keyboardPwdName) params.keyboardPwdName = String(keyboardPwdName);
      if (startDate) params.startDate = Number(startDate);
      if (endDate) params.endDate = Number(endDate);
      const resp = await httpRequestForm(url, 'POST', {}, params);
      // 添加调试日志（中文注释）
      console.log('password_add request:', { url, params });
      console.log('password_add response:', { status: resp.status, text: (resp.text||'').slice(0,500), json: resp.json });
      
      // 记录操作员日志（中文注释）
      if (resp.json && (resp.json.errcode === undefined || resp.json.errcode === 0) && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'create_password', // 操作类型（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            before: null, // 新增操作，无前值（中文注释）
            after: { // 新增后的值（中文注释）
              password_id: resp.json.keyboardPwdId || '', // 密码ID（中文注释）
              password_name: keyboardPwdName || '', // 密码名称（中文注释）
              password: '***', // 密码值（隐藏）（中文注释）
              password_type: keyboardPwdType, // 密码类型（中文注释）
              start_date: startDate, // 开始时间（中文注释）
              end_date: endDate // 结束时间（中文注释）
            },
            remark: `添加门锁密码"${keyboardPwdName || keyboardPwd}"` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '新增门锁密码', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[password_add] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'password_add non-json', status: resp.status, url, params, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'password_delete') {
      // 删除密码（中文注释）
      const { lockId, keyboardPwdId, deleteType, operater_id, password_name } = data || {}; // 添加 password_name 参数（前端传入）（中文注释）
      if (!lockId || !keyboardPwdId || !deleteType) return { code: 422, message: 'lockId/keyboardPwdId/deleteType required' };
      
      // 执行删除前，先记录原密码信息（用于日志）（中文注释）
      let beforePasswordInfo = { // 原密码信息（中文注释）
        password_id: keyboardPwdId, // 密码ID（中文注释）
        password_name: password_name || `密码${keyboardPwdId}`, // 密码名称（前端传入或使用ID）（中文注释）
        deleted_at: new Date().toISOString() // 删除时间（中文注释）
      };
      
      const url = base + '/v3/keyboardPwd/delete';
      const now = Date.now();
      const params = { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), keyboardPwdId: Number(keyboardPwdId), deleteType: Number(deleteType), date: now };
      const resp = await httpRequestForm(url, 'POST', {}, params);
      // 添加调试日志（中文注释）
      console.log('password_delete request:', { url, params });
      console.log('password_delete response:', { status: resp.status, text: (resp.text||'').slice(0,500), json: resp.json });
      
      // 记录操作员日志（中文注释）
      if (resp.json && (resp.json.errcode === undefined || resp.json.errcode === 0) && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'delete_password', // 操作类型（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            before: beforePasswordInfo, // 删除前的密码信息（中文注释）
            after: null, // 删除操作，无后值（中文注释）
            delete_type: deleteType, // 删除类型（中文注释）
            remark: `删除门锁密码"${password_name || keyboardPwdId}"` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '删除门锁密码', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[password_delete] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'password_delete non-json', status: resp.status, url, params, snippet: (resp.text||'').slice(0,300) };
    }
    if (action === 'password_update') {
      // 修改密码（中文注释）
      const { lockId, keyboardPwdId, newKeyboardPwd, startDate, endDate, keyboardPwdName, changeType, operater_id, old_password_name, old_start_date, old_end_date } = data || {}; // 添加old_前缀参数（前端传入）（中文注释）
      if (!lockId || !keyboardPwdId) return { code: 422, message: 'lockId/keyboardPwdId required' };
      
      // 执行修改前，记录原密码信息（用于日志）（中文注释）
      const beforePasswordInfo = { // 原密码信息（中文注释）
        password_id: keyboardPwdId, // 密码ID（中文注释）
        password_name: old_password_name || '', // 原密码名称（前端传入）（中文注释）
        password: '***', // 密码值（隐藏）（中文注释）
        start_date: old_start_date, // 原开始时间（中文注释）
        end_date: old_end_date // 原结束时间（中文注释）
      };
      
      const url = base + '/v3/keyboardPwd/change';
      const now = Date.now();
      const params = { clientId: cfg.clientId, accessToken: access_token, lockId: Number(lockId), keyboardPwdId: Number(keyboardPwdId), date: now };
      if (newKeyboardPwd) params.newKeyboardPwd = String(newKeyboardPwd);
      if (keyboardPwdName) params.keyboardPwdName = String(keyboardPwdName);
      if (startDate) params.startDate = Number(startDate);
      if (endDate) params.endDate = Number(endDate);
      if (changeType) params.changeType = Number(changeType);
      const resp = await httpRequestForm(url, 'POST', {}, params);
      // 添加调试日志（中文注释）
      console.log('password_update request:', { url, params });
      console.log('password_update response:', { status: resp.status, text: (resp.text||'').slice(0,500), json: resp.json });
      
      // 记录操作员日志（中文注释）
      if (resp.json && (resp.json.errcode === undefined || resp.json.errcode === 0) && operater_id && hotelId) { // 操作成功且有操作员ID和酒店ID（中文注释）
        try { // 异常捕获（中文注释）
          const db = uniCloud.database(); // 获取数据库实例（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'update_password', // 操作类型（中文注释）
            lock_id: String(lockId), // 门锁ID（中文注释）
            password_id: keyboardPwdId, // 密码ID（中文注释）
            before: beforePasswordInfo, // 修改前的密码信息（中文注释）
            after: { // 修改后的密码信息（中文注释）
              password_id: keyboardPwdId, // 密码ID（中文注释）
              password_name: keyboardPwdName || old_password_name || '', // 密码名称（中文注释）
              password: newKeyboardPwd ? '***' : beforePasswordInfo.password, // 密码值（隐藏）（中文注释）
              start_date: startDate !== undefined ? startDate : old_start_date, // 开始时间（中文注释）
              end_date: endDate !== undefined ? endDate : old_end_date // 结束时间（中文注释）
            },
            changed_fields: [newKeyboardPwd && 'password', keyboardPwdName && 'name', startDate && 'start_date', endDate && 'end_date'].filter(Boolean), // 修改的字段（中文注释）
            remark: `修改门锁密码"${keyboardPwdName || old_password_name || keyboardPwdId}"` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotelId, '修改门锁密码', logDetail); // 记录日志（中文注释）
        } catch (logErr) { // 日志记录失败不影响主流程（中文注释）
          console.error('[password_update] 记录日志失败:', logErr); // 错误日志（中文注释）
        }
      }
      
      if (resp.json) return { code: 0, data: resp.json };
      return { code: 500, message: 'password_update non-json', status: resp.status, url, params, snippet: (resp.text||'').slice(0,300) };
    }
    
    // ========== 房间绑定相关操作 ==========（中文注释）
    
    if (action === 'get_room_list') {
      // 获取可用房间列表（按房型分组）（中文注释）
      const { hotel_id } = data || {};
      if (!hotel_id) return { code: 422, message: 'hotel_id required' };
      
      const db = uniCloud.database();
      const dbCmd = db.command;
      
      try {
        // 1. 查询当前酒店的所有房间（中文注释）
        const roomsRes = await db.collection('hotel_room')
          .where({ hotel_id: hotel_id })
          .get();
        
        if (!roomsRes.data || roomsRes.data.length === 0) {
          return { code: 0, data: { groups: [] } };
        }
        
        // 2. 获取所有房型规格（中文注释）
        const specIds = [...new Set(roomsRes.data.map(r => r.hotel_room_spec_id).filter(Boolean))];
        const specsRes = await db.collection('hotel_room_spec')
          .where({ hotel_spec_id: dbCmd.in(specIds) })
          .get();
        
        const specsMap = {};
        (specsRes.data || []).forEach(spec => {
          specsMap[spec.hotel_spec_id] = spec;
        });
        
        // 3. 查询已绑定的房间（中文注释）
        const bindingsRes = await db.collection('locks_relation')
          .where({ 
            hotel_id: hotel_id,
            status: '绑定中'
          })
          .get();
        
        const boundRoomIds = new Set();
        const roomBindingMap = {}; // room_id -> lock_brand（中文注释）
        (bindingsRes.data || []).forEach(binding => {
          boundRoomIds.add(binding.room_id);
          roomBindingMap[binding.room_id] = binding.lock_brand || '通通锁';
        });
        
        // 4. 按房型分组（中文注释）
        const groupsMap = {};
        roomsRes.data.forEach(room => {
          const specId = room.hotel_room_spec_id || 'no_spec';
          if (!groupsMap[specId]) {
            const spec = specsMap[specId];
            groupsMap[specId] = {
              spec_id: specId,
              spec_name: spec ? spec.hotel_spec_name : '未分类',
              rooms: []
            };
          }
          
          const isBound = boundRoomIds.has(room.room_id);
          const lockBrand = roomBindingMap[room.room_id] || '';
          
          groupsMap[specId].rooms.push({
            room_id: room.room_id,
            room_number: room.room_number,
            is_bound: isBound,
            lock_brand: lockBrand,
            disabled: isBound // 已绑定的房间不可选（中文注释）
          });
        });
        
        // 5. 转换为数组并排序（中文注释）
        const groups = Object.values(groupsMap).sort((a, b) => {
          if (a.spec_id === 'no_spec') return 1;
          if (b.spec_id === 'no_spec') return -1;
          return a.spec_name.localeCompare(b.spec_name);
        });
        
        return { code: 0, data: { groups } };
      } catch (e) {
        console.error('get_room_list error:', e);
        return { code: 500, message: 'get_room_list failed', error: String(e.message || e) };
      }
    }
    
    if (action === 'get_lock_binding') {
      // 查询锁当前绑定的房间（中文注释）
      const { lock_id, hotel_id, lock_brand } = data || {};
      if (!lock_id || !hotel_id || !lock_brand) return { code: 422, message: 'lock_id/hotel_id/lock_brand required' };
      
      const db = uniCloud.database();
      
      try {
        const bindingRes = await db.collection('locks_relation')
          .where({
            lock_id: String(lock_id),
            hotel_id: hotel_id,
            lock_brand: lock_brand,
            status: '绑定中'
          })
          .get();
        
        if (!bindingRes.data || bindingRes.data.length === 0) {
          return { code: 0, data: { binding: null } };
        }
        
        const binding = bindingRes.data[0];
        
        // 查询房间信息（中文注释）
        const roomRes = await db.collection('hotel_room')
          .where({ room_id: binding.room_id })
          .get();
        
        const room = roomRes.data && roomRes.data[0];
        
        return { 
          code: 0, 
          data: { 
            binding: {
              ...binding,
              room_number: room ? room.room_number : ''
            }
          } 
        };
      } catch (e) {
        console.error('get_lock_binding error:', e);
        return { code: 500, message: 'get_lock_binding failed', error: String(e.message || e) };
      }
    }

    if (action === 'get_room_binding_by_room') {
      // 根据 hotel_id + room_id 查询绑定的锁关系（中文注释）
      const { hotel_id, room_id, lock_brand } = data || {};
      if (!hotel_id || !room_id) return { code: 422, message: 'hotel_id/room_id required' };

      const db = uniCloud.database(); // 获取数据库实例（中文注释）
      try {
        // 只查询状态为“绑定中”的记录（中文注释）
        const query = {
          hotel_id: hotel_id,
          room_id: String(room_id),
          status: '绑定中'
        };
        // 可选：按品牌过滤（中文注释）
        if (lock_brand) query.lock_brand = String(lock_brand);

        const res = await db.collection('locks_relation').where(query).get(); // 执行查询（中文注释）
        if (!res.data || res.data.length === 0) {
          return { code: 0, data: { binding: null } };
        }

        const binding = res.data[0]; // 取第一条绑定记录（中文注释）
        // 追加房号信息（中文注释）
        const roomRes = await db.collection('hotel_room').where({ room_id: binding.room_id }).get();
        const room = roomRes.data && roomRes.data[0];

        return {
          code: 0,
          data: {
            binding: {
              ...binding,
              room_number: room ? room.room_number : ''
            }
          }
        };
      } catch (e) {
        console.error('get_room_binding_by_room error:', e);
        return { code: 500, message: 'get_room_binding_by_room failed', error: String(e.message || e) };
      }
    }
    
    if (action === 'bind_room') {
      // 绑定锁到房间（中文注释）
      const { lock_id, lock_name, hotel_id, room_id, lock_brand, operater_id } = data || {};
      if (!lock_id || !hotel_id || !room_id || !lock_brand) {
        return { code: 422, message: 'lock_id/hotel_id/room_id/lock_brand required' };
      }
      
      const db = uniCloud.database();
      const now = Date.now();
      
      try {
        // 1. 检查该房间是否已被其他锁绑定（中文注释）
        const existingBindingRes = await db.collection('locks_relation')
          .where({
            room_id: room_id,
            hotel_id: hotel_id,
            status: '绑定中'
          })
          .get();
        
        if (existingBindingRes.data && existingBindingRes.data.length > 0) {
          const existing = existingBindingRes.data[0];
          return { 
            code: 400, 
            message: '该房间已被其他锁绑定', 
            data: { existing_lock_id: existing.lock_id, existing_lock_brand: existing.lock_brand }
          };
        }
        
        // 2. 检查该锁是否已绑定其他房间（中文注释）
        const lockBindingRes = await db.collection('locks_relation')
          .where({
            lock_id: String(lock_id),
            hotel_id: hotel_id,
            lock_brand: lock_brand,
            status: '绑定中'
          })
          .get();
        
        if (lockBindingRes.data && lockBindingRes.data.length > 0) {
          return { code: 400, message: '该锁已绑定其他房间，请先解绑' };
        }
        
        // 3. 查询房间信息（用于日志记录）（中文注释）
        let roomNumber = ''; // 房间号（中文注释）
        try { // 异常捕获（中文注释）
          const roomRes = await db.collection('hotel_room').where({ room_id: room_id }).get(); // 查询房间（中文注释）
          if (roomRes.data && roomRes.data.length > 0) { // 有数据（中文注释）
            roomNumber = roomRes.data[0].room_number || ''; // 获取房间号（中文注释）
          }
        } catch (e) { // 忽略错误（中文注释）
          console.warn('[bind_room] 查询房间号失败:', e); // 警告日志（中文注释）
        }
        
        // 4. 创建绑定记录（中文注释）
        const relation_id = 'LOCK_REL_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        await db.collection('locks_relation').add({
          relation_id: relation_id,
          hotel_id: hotel_id,
          room_id: room_id,
          lock_brand: lock_brand,
          lock_id: String(lock_id),
          lock_name: lock_name || '',
          status: '绑定中',
          bind_time: now,
          create_time: now,
          remark: ''
        });
        
        // 5. 记录操作员日志（中文注释）
        if (operater_id) { // 有操作员ID（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'bind', // 操作类型（中文注释）
            lock_id: String(lock_id), // 门锁ID（中文注释）
            lock_name: lock_name || '', // 门锁名称（中文注释）
            lock_brand: lock_brand, // 门锁品牌（中文注释）
            before: null, // 新绑定操作，无前值（中文注释）
            after: { // 绑定后的信息（中文注释）
              room_id: room_id, // 房间ID（中文注释）
              room_number: roomNumber, // 房间号（中文注释）
              bind_time: new Date().toISOString(), // 绑定时间（中文注释）
              relation_id: relation_id // 关系ID（中文注释）
            },
            remark: `绑定门锁"${lock_name || lock_id}"到房间"${roomNumber || room_id}"` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotel_id, '绑定门锁', logDetail); // 记录日志（中文注释）
        }
        
        console.log('bind_room success:', { lock_id, room_id, hotel_id });
        return { code: 0, message: '绑定成功', data: { relation_id } };
      } catch (e) {
        console.error('bind_room error:', e);
        return { code: 500, message: '绑定失败', error: String(e.message || e) };
      }
    }
    
    if (action === 'unbind_room') {
      // 解绑锁（中文注释）
      const { lock_id, hotel_id, lock_brand, operater_id } = data || {};
      if (!lock_id || !hotel_id || !lock_brand) {
        return { code: 422, message: 'lock_id/hotel_id/lock_brand required' };
      }
      
      const db = uniCloud.database();
      
      try {
        // 查询当前绑定记录（中文注释）
        const bindingRes = await db.collection('locks_relation')
          .where({
            lock_id: String(lock_id),
            hotel_id: hotel_id,
            lock_brand: lock_brand,
            status: '绑定中'
          })
          .get();
        
        if (!bindingRes.data || bindingRes.data.length === 0) {
          return { code: 400, message: '未找到绑定记录' };
        }
        
        const binding = bindingRes.data[0];
        
        // 查询房间信息（用于日志记录）（中文注释）
        let roomNumber = ''; // 房间号（中文注释）
        try { // 异常捕获（中文注释）
          const roomRes = await db.collection('hotel_room').where({ room_id: binding.room_id }).get(); // 查询房间（中文注释）
          if (roomRes.data && roomRes.data.length > 0) { // 有数据（中文注释）
            roomNumber = roomRes.data[0].room_number || ''; // 获取房间号（中文注释）
          }
        } catch (e) { // 忽略错误（中文注释）
          console.warn('[unbind_room] 查询房间号失败:', e); // 警告日志（中文注释）
        }
        
        // 将状态改为已解绑（中文注释）
        await db.collection('locks_relation')
          .doc(binding._id)
          .update({
            status: '已解绑',
            unbind_time: Date.now()
          });
        
        // 记录操作员日志（中文注释）
        if (operater_id) { // 有操作员ID（中文注释）
          const logDetail = { // 日志详情（中文注释）
            operation_type: 'unbind', // 操作类型（中文注释）
            lock_id: String(lock_id), // 门锁ID（中文注释）
            lock_name: binding.lock_name || '', // 门锁名称（中文注释）
            lock_brand: lock_brand, // 门锁品牌（中文注释）
            before: { // 解绑前的绑定信息（中文注释）
              room_id: binding.room_id, // 房间ID（中文注释）
              room_number: roomNumber, // 房间号（中文注释）
              bind_time: binding.bind_time, // 绑定时间（中文注释）
              relation_id: binding._id // 关系ID（中文注释）
            },
            after: null, // 解绑操作，无后值（中文注释）
            remark: `解绑门锁"${binding.lock_name || lock_id}"与房间"${roomNumber || binding.room_id}"` // 备注（中文注释）
          };
          await addOperaterLogStrict(db, operater_id, hotel_id, '解绑门锁', logDetail); // 记录日志（中文注释）
        }
        
        console.log('unbind_room success:', { lock_id, hotel_id });
        return { code: 0, message: '解绑成功' };
      } catch (e) {
        console.error('unbind_room error:', e);
        return { code: 500, message: '解绑失败', error: String(e.message || e) };
      }
    }
    
    return { code: 400, message: 'unknown action' };
  } catch (e) {
    return { code: 500, message: 'ttlock-manager error', error: String(e && e.message || e) };
  }
};


