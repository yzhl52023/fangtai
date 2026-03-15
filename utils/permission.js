'use strict'; // 严格模式（中文注释）

// 读取本地缓存的权限（中文注释）
function getLocalPermissions() { // 从本地缓存读取权限（中文注释）
  try { // 捕获异常（中文注释）
    const p = uni.getStorageSync('fangtai_permissions'); // 本地权限（中文注释）
    try { console.log('[perm] local snapshot:', JSON.stringify(p).slice(0, 500)) } catch (e) {}
    return p || null; // 返回对象或 null（中文注释）
  } catch (e) { // 异常（中文注释）
    console.warn('[permission] getLocalPermissions error:', e); // 打印警告（中文注释）
    return null; // 返回空（中文注释）
  }
}

// 判断是否拥有某个资源ID（page 或 action）的本地快速判断（中文注释）
export function hasLocalResource(resourceId) { // 判断是否包含某资源ID（中文注释）
  const p = getLocalPermissions(); // 权限对象（中文注释）
  console.log('[hasLocalResource] 检查资源ID:', resourceId);
  console.log('  权限对象 p:', p);
  
  if (p === 'all' || (p && p.is_group_admin)) {
    console.log('  结果: true (全部权限或集团管理员)');
    return true; // 全部权限（中文注释）
  }
  
  const raw = (p && (p.resource_ids || p.resources)) || []; // 可能是字符串ID数组或对象数组（中文注释）
  console.log('  原始资源数据 raw:', raw);
  console.log('  原始数据类型:', typeof raw, '是否数组:', Array.isArray(raw));
  
  const ids = raw.map(x => typeof x === 'object' && x ? String(x.resource_id || x.id || '') : String(x)); // 取 resource_id（中文注释）
  console.log('  提取的ID列表 ids:', ids);
  console.log('  查找的资源ID:', String(resourceId));
  console.log('  是否包含:', ids.includes(String(resourceId)));
  
  // 详细检查每个ID
  const matchIndex = ids.findIndex(id => id === String(resourceId));
  console.log('  匹配索引:', matchIndex);
  if (matchIndex >= 0) {
    console.log('  匹配的原始数据:', raw[matchIndex]);
  }
  
  const result = ids.includes(String(resourceId)); // 判断包含（中文注释）
  console.log('  最终结果:', result);
  return result;
}

// 判断是否拥有某个资源code（更适合页面守卫本地快速判断，中文注释）
export function hasLocalResourceCode(resourceCode) { // 判断是否包含某资源编码（中文注释）
  const p = getLocalPermissions(); // 权限对象（中文注释）
  console.log('[hasLocalResourceCode] 检查资源编码:', resourceCode);
  console.log('  权限对象 p:', p);
  
  if (p === 'all' || (p && p.is_group_admin)) {
    console.log('  结果: true (全部权限或集团管理员)');
    return true; // 全部权限（中文注释）
  }
  
  const raw = (p && (p.resources || [])) || []; // 对象数组（中文注释）
  console.log('  原始资源数据 raw:', raw);
  
  const codes = raw.map(o => (o && o.resource_code) ? String(o.resource_code) : ''); // 提取编码（中文注释）
  console.log('  提取的编码列表 codes:', codes);
  
  const result = codes.includes(String(resourceCode)); // 判断包含（中文注释）
  console.log('  结果:', result);
  return result;
}

// 运行时云端校验（兜底）（中文注释）
export async function checkPermissionServer(resourceCode, hotelId) { // 远程校验（中文注释）
  try { // 捕获异常（中文注释）
    const operater = uni.getStorageSync('fangtai_operater'); // 当前操作员（中文注释）
    if (!operater || !operater.operater_id) return false; // 缺少信息（中文注释）
    const payload = { action: 'checkPermission', data: { operater_id: operater.operater_id, resource_code: resourceCode || '', hotel_id: hotelId || '' } }
    try { console.log('[perm] server request:', payload) } catch (e) {}
    const res = await uniCloud.callFunction({ // 调用云函数（中文注释）
      name: 'operater-manage', // 云函数名（中文注释）
      data: payload
    }); // 结束调用（中文注释）
    try { console.log('[perm] server response:', res && res.result) } catch (e) {}
    return !!(res && res.result && res.result.code === 0 && res.result.data && res.result.data.has_permission === true); // 返回布尔（中文注释）
  } catch (e) { // 异常（中文注释）
    console.error('[permission] checkPermissionServer error:', e); // 打印错误（中文注释）
    return false; // 返回失败（中文注释）
  }
}

// 页面守卫：进入页面前校验页面权限（中文注释）
export async function guardPage(resourceCode) { // 页面守卫（中文注释）
  const hotel = uni.getStorageSync('fangtai_hotel'); // 当前酒店（中文注释）
  try { console.log('[guardPage] enter:', resourceCode, 'hotel:', hotel && hotel.hotel_id) } catch (e) {}
  // 快速本地判断（支持 resource_code 和 resource_id）（中文注释）
  const localOkByCode = hasLocalResourceCode(resourceCode)
  const localOkById = hasLocalResource(resourceCode) // 也尝试作为 resource_id 检查
  const localOk = localOkByCode || localOkById
  try { console.log('[guardPage] localOk:', localOk, '(byCode:', localOkByCode, 'byId:', localOkById, ')') } catch (e) {}
  if (localOk) return true; // 通过（中文注释）
  // 远端兜底（中文注释）
  const ok = await checkPermissionServer(resourceCode, hotel && hotel.hotel_id); // 服务端检查（中文注释）
  try { console.log('[guardPage] serverOk:', ok) } catch (e) {}
  if (!ok) { // 未通过（中文注释）
    // 明确要求：点击“确定”后再返回（中文注释）
    try {
      await new Promise((resolve) => {
        uni.showModal({
          title: '无访问权限',
          content: '当前账号未被授权访问此页面，请联系管理员开通权限。',
          showCancel: false,
          success: () => resolve(),
          fail: () => resolve()
        })
      })
    } catch (e) { /* ignore */ }
    // 优先返回上一页；若无上一页则跳转房态页作为安全落点（中文注释）
    const pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : [];
    if (pages && pages.length > 1) {
      try { uni.navigateBack(); return false; } catch (e) {}
    }
    // 无上一页：选择一个“可访问的替代页面”作为落点（中文注释）
    const fallbacks = [
      { code: 'fangtai_order_index', url: '/pages/fangtai/fangtai-order-index' },
      { code: 'setting', url: '/pages/fangtai/setting' },
      { code: 'operater_manage', url: '/pages/fangtai/operater-manage' },
      { code: 'operater_logs', url: '/pages/fangtai/operater-logs' }
    ];
    let targetUrl = '';
    for (let i = 0; i < fallbacks.length; i++) {
      if (hasLocalResourceCode(fallbacks[i].code)) { targetUrl = fallbacks[i].url; break; }
    }
    if (!targetUrl) { targetUrl = '/pages/common/no-permission'; }
    try { console.log('[guardPage] fallback target:', targetUrl) } catch (e) {}
    try { uni.reLaunch({ url: targetUrl }); } catch (e) {}
    return false; // 返回失败（中文注释）
  }
  return true; // 通过（中文注释）
}

// 功能守卫：执行动作前校验功能权限（中文注释）
export async function guardAction(resourceCode) { // 动作守卫（中文注释）
  const hotel = uni.getStorageSync('fangtai_hotel'); // 当前酒店（中文注释）
  if (hasLocalResource(resourceCode)) return true; // 本地通过（中文注释）
  return await checkPermissionServer(resourceCode, hotel && hotel.hotel_id); // 服务端校验（中文注释）
}

// 统一导航：带权限校验的跳转（中文注释）
export async function navigateWithGuard(resourceCode, url) {
  try { console.log('[nav-guard] try navigate:', resourceCode, '->', url) } catch (e) {}
  const ok = await guardPage(resourceCode)
  try { console.log('[nav-guard] guard result:', resourceCode, '=>', ok) } catch (e) {}
  if (!ok) return false
  try { uni.redirectTo({ url }); } catch (e) { try { uni.navigateTo({ url }); } catch (err) {} }
  return true
}



