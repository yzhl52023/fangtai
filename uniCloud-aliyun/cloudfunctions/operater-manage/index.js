// 云函数：操作员管理
// 功能：增删改查操作员
'use strict';

const crypto = require('crypto');
const db = uniCloud.database();
const dbCmd = db.command;

// 密码加密函数
function encryptPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// 生成唯一ID
function generateId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// 格式化时间字符串
function formatTimeStr(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(/\//g, '-');
}

// 记录操作日志（支持可选 hotel_id，中文注释）
async function logOperaterAction(operater_id, action, detail, hotel_id) {
  try {
    const now = Date.now();
    await db.collection('hotel_operater_logs').add({
      logs_id: generateId('LOG'),
      logs_time: now,
      logs_time_str: formatTimeStr(now),
      operater_id: operater_id,
      hotel_id: hotel_id || '', // 可选的酒店ID（中文注释）
      action: action,
      detail: detail
    });
  } catch (e) {
    console.error('记录日志失败:', e);
  }
}

exports.main = async (event, context) => {
  const { action, data } = event;

  try {
    switch (action) {
      // 获取操作员列表
      case 'getOperaterList':
        return await getOperaterList(data);

      // 获取操作员详情
      case 'getOperaterDetail':
        return await getOperaterDetail(data);

      // 新增操作员
      case 'addOperater':
        return await addOperater(data);

      // 修改操作员
      case 'updateOperater':
        return await updateOperater(data);

      // 删除操作员
      case 'deleteOperater':
        return await deleteOperater(data);

      // 检查账号是否存在
      case 'checkAccountExists':
        return await checkAccountExists(data);

      // ===== 权限管理（合并自 operater-permission-manage，中文注释） =====
      case 'getOperaterPermissions':
        return await getOperaterPermissions(data); // 获取操作员的完整权限（中文注释）
      case 'setHotelPermission':
        return await setHotelPermission(data); // 设置操作员的酒店访问权限（中文注释）
      case 'setFunctionPermission':
        return await setFunctionPermission(data); // 设置操作员的功能权限（中文注释）
      case 'getAvailableHotels':
        return await getAvailableHotels(data); // 获取可访问酒店列表（中文注释）
      case 'checkPermission':
        return await checkPermission(data); // 检查是否拥有某权限（中文注释）
      case 'getAllResources':
        return await getAllResources(); // 获取所有权限资源（中文注释）
      case 'ensureLockResources':
        return await ensureLockResources(); // 幂等初始化门锁相关资源（中文注释）

      // ===== 操作日志查询（合并自 operater-logs，中文注释） =====
      case 'listLogs':
        return await listLogs(data || {}); // 查询操作日志列表（中文注释）

      default:
        return { code: -1, message: '无效的操作类型' };
    }
  } catch (error) {
    console.error('操作失败:', error);
    return {
      code: -1,
      message: '操作失败: ' + error.message
    };
  }
};

// ================== 以下为合并的“权限管理”能力（原 operater-permission-manage）==================

// 获取操作员的完整权限信息（中文注释）
async function getOperaterPermissions(data) {
  const { operater_id } = data; // 读取参数（中文注释）
  if (!operater_id) { // 校验（中文注释）
    return { code: -1, message: '缺少操作员ID' }; // 错误返回（中文注释）
  }
  // 获取操作员信息（中文注释）
  const operaterRes = await db.collection('hotel_operater').where({ operater_id }).get(); // 查询操作员（中文注释）
  if (operaterRes.data.length === 0) { // 判断是否存在（中文注释）
    return { code: -1, message: '操作员不存在' }; // 不存在（中文注释）
  }
  const operater = operaterRes.data[0]; // 取第一条（中文注释）
  // 检查是否为集团管理员（中文注释）
  const groupRes = await db.collection('hotel_group').where({ group_id: operater.group_id, admin_account: operater.account, status: '在用' }).get(); // 查询集团（中文注释）
  if (groupRes.data.length > 0) { // 是集团管理员（中文注释）
    return { code: 0, data: { is_group_admin: true, permissions: 'all', hotels: 'all', resources: 'all' } }; // 拥有全部（中文注释）
  }
  // 普通操作员：读取酒店权限与功能权限（中文注释）
  const hotelPermRes = await db.collection('operater_hotel_permission').where({ operater_id }).get(); // 酒店权限（中文注释）
  const funcPermRes = await db.collection('operater_function_permission').where({ operater_id }).get(); // 功能权限（中文注释）
  const hotels = hotelPermRes.data.map(it => it.hotel_id); // 提取酒店ID（中文注释）
  const resources = funcPermRes.data.map(it => it.resource_id); // 提取资源ID（中文注释）
  return { code: 0, data: { is_group_admin: false, hotels, resources } }; // 返回数据（中文注释）
}

// 设置操作员的酒店访问权限（中文注释）
async function setHotelPermission(data) {
  const { operater_id, hotel_ids, admin_id, hotel_id } = data; // 读取参数（中文注释）
  console.log('[setHotelPermission] 收到参数:', { operater_id, hotel_ids, admin_id, hotel_id });
  
  if (!operater_id || !Array.isArray(hotel_ids) || !admin_id) { // 基础校验（中文注释）
    console.error('[setHotelPermission] 参数错误');
    return { code: -1, message: '参数错误' }; // 错误返回（中文注释）
  }
  
  // 查询原权限（用于日志）（中文注释）
  const beforePermissions = await db.collection('operater_hotel_permission').where({ operater_id }).get(); // 查询原权限（中文注释）
  const beforeHotelIds = beforePermissions.data.map(p => p.hotel_id); // 提取原酒店ID列表（中文注释）
  console.log('[setHotelPermission] 原酒店权限:', beforeHotelIds);

  // 删除旧权限（中文注释）
  const removeResult = await db.collection('operater_hotel_permission').where({ operater_id }).remove(); // 清空旧记录（中文注释）
  console.log('[setHotelPermission] 删除旧权限结果:', removeResult);
  
  // 批量新增（中文注释）
  const now = Date.now(); // 当前时间戳（中文注释）
  const insertedIds = [];
  for (const hotel_id of hotel_ids) { // 遍历酒店（中文注释）
    const addResult = await db.collection('operater_hotel_permission').add({ 
      permission_id: generateId('HP'), 
      operater_id, 
      hotel_id, 
      create_time: now, 
      create_time_str: formatTimeStr(now), 
      admin_id 
    }); // 插入记录（中文注释）
    insertedIds.push(addResult.id);
  }
  console.log('[setHotelPermission] 新增权限记录数:', insertedIds.length, '记录ID:', insertedIds);
  
  // 同步 hotel_operater 表中的 hotel_id 为逗号分隔（中文注释）
  const hotelIdStr = hotel_ids.join(','); // 拼接字符串（中文注释）
  const updateResult = await db.collection('hotel_operater').where({ operater_id }).update({ hotel_id: hotelIdStr }); // 更新字段（中文注释）
  console.log('[setHotelPermission] 更新 hotel_operater 结果:', updateResult);

  // 计算新增和删除的酒店（中文注释）
  const addedHotels = hotel_ids.filter(id => !beforeHotelIds.includes(id)); // 新增的酒店（中文注释）
  const removedHotels = beforeHotelIds.filter(id => !hotel_ids.includes(id)); // 删除的酒店（中文注释）

  // 记录日志（包含完整的 before/after）（中文注释）
  await logOperaterAction(admin_id, '分配权限', {
    operation_type: 'set_hotel_permission', // 操作类型（中文注释）
    operater_id: operater_id, // 操作员ID（中文注释）
    before: { hotel_ids: beforeHotelIds }, // 修改前的酒店列表（中文注释）
    after: { hotel_ids: hotel_ids }, // 修改后的酒店列表（中文注释）
    added: addedHotels, // 新增的酒店（中文注释）
    removed: removedHotels, // 删除的酒店（中文注释）
    remark: `为操作员 ${operater_id} 分配了 ${hotel_ids.length} 个酒店的访问权限（新增${addedHotels.length}个，删除${removedHotels.length}个）` // 备注（中文注释）
  }, hotel_id); // 写日志并记录酒店ID（中文注释）
  return { code: 0, message: '酒店权限设置成功', data: { hotel_ids } }; // 成功返回（中文注释）
}

// 设置操作员的功能权限（中文注释）
async function setFunctionPermission(data) {
  const { operater_id, resource_ids, admin_id, hotel_id } = data; // 读取参数（中文注释）
  console.log('[setFunctionPermission] 收到参数:', { operater_id, resource_ids_count: resource_ids?.length, admin_id, hotel_id });
  console.log('[setFunctionPermission] resource_ids 前10个:', resource_ids?.slice(0, 10));
  
  if (!operater_id || !Array.isArray(resource_ids) || !admin_id) { // 基础校验（中文注释）
    console.error('[setFunctionPermission] 参数错误');
    return { code: -1, message: '参数错误' }; // 错误返回（中文注释）
  }
  
  // 查询原权限（用于日志）（中文注释）
  const beforePermissions = await db.collection('operater_function_permission').where({ operater_id }).get(); // 查询原权限（中文注释）
  const beforeResourceIds = beforePermissions.data.map(p => p.resource_id); // 提取原资源ID列表（中文注释）
  console.log('[setFunctionPermission] 原功能权限数量:', beforeResourceIds.length);

  // 删除旧权限（中文注释）
  const removeResult = await db.collection('operater_function_permission').where({ operater_id }).remove(); // 清空旧记录（中文注释）
  console.log('[setFunctionPermission] 删除旧权限结果:', removeResult);
  
  // 批量新增（中文注释）
  const now = Date.now(); // 当前时间戳（中文注释）
  const insertedIds = [];
  for (const resource_id of resource_ids) { // 遍历资源（中文注释）
    const addResult = await db.collection('operater_function_permission').add({ 
      permission_id: generateId('FP'), 
      operater_id, 
      resource_id, 
      create_time: now, 
      create_time_str: formatTimeStr(now), 
      admin_id 
    }); // 插入记录（中文注释）
    insertedIds.push(addResult.id);
  }
  console.log('[setFunctionPermission] 新增权限记录数:', insertedIds.length);

  // 计算新增和删除的权限（中文注释）
  const addedResources = resource_ids.filter(id => !beforeResourceIds.includes(id)); // 新增的权限（中文注释）
  const removedResources = beforeResourceIds.filter(id => !resource_ids.includes(id)); // 删除的权限（中文注释）

  // 记录日志（包含完整的 before/after）（中文注释）
  await logOperaterAction(admin_id, '分配权限', {
    operation_type: 'set_function_permission', // 操作类型（中文注释）
    operater_id: operater_id, // 操作员ID（中文注释）
    before: { resource_ids: beforeResourceIds }, // 修改前的权限列表（中文注释）
    after: { resource_ids: resource_ids }, // 修改后的权限列表（中文注释）
    added: addedResources, // 新增的权限（中文注释）
    removed: removedResources, // 删除的权限（中文注释）
    remark: `为操作员 ${operater_id} 分配了 ${resource_ids.length} 个功能权限（新增${addedResources.length}个，删除${removedResources.length}个）` // 备注（中文注释）
  }, hotel_id); // 写日志并记录酒店ID（中文注释）
  return { code: 0, message: '功能权限设置成功', data: { resource_ids } }; // 成功返回（中文注释）
}

// 获取操作员可访问的酒店列表（中文注释）
async function getAvailableHotels(data) {
  const { operater_id } = data; // 读取参数（中文注释）
  if (!operater_id) { // 校验（中文注释）
    return { code: -1, message: '缺少操作员ID' }; // 错误返回（中文注释）
  }
  // 查询操作员（中文注释）
  const operaterRes = await db.collection('hotel_operater').where({ operater_id }).get(); // 获取操作员（中文注释）
  if (operaterRes.data.length === 0) { // 不存在（中文注释）
    return { code: -1, message: '操作员不存在' }; // 错误返回（中文注释）
  }
  const operater = operaterRes.data[0]; // 取第一条（中文注释）
  // 判断是否集团管理员（中文注释）
  const groupRes = await db.collection('hotel_group').where({ group_id: operater.group_id, admin_account: operater.account, status: '在用' }).get(); // 查询集团（中文注释）
  if (groupRes.data.length > 0) { // 是集团管理员（中文注释）
    const hotelsRes = await db.collection('hotel').where({ group_id: operater.group_id, status: '在用' }).get(); // 查询该集团酒店（中文注释）
    return { code: 0, data: { is_group_admin: true, hotels: hotelsRes.data } }; // 返回所有酒店（中文注释）
  }
  // 普通操作员：查询授权酒店（中文注释）
  const hotelPermRes = await db.collection('operater_hotel_permission').where({ operater_id }).get(); // 查询授权记录（中文注释）
  const hotel_ids = hotelPermRes.data.map(it => it.hotel_id); // 提取ID（中文注释）
  if (hotel_ids.length === 0) { // 无授权（中文注释）
    return { code: 0, data: { is_group_admin: false, hotels: [] } }; // 返回空数组（中文注释）
  }
  const hotelsRes = await db.collection('hotel').where({ hotel_id: dbCmd.in(hotel_ids), status: '在用' }).get(); // 查询酒店详情（中文注释）
  return { code: 0, data: { is_group_admin: false, hotels: hotelsRes.data } }; // 返回数据（中文注释）
}

// 检查操作员是否拥有某个权限（中文注释）
async function checkPermission(data) {
  const { operater_id, resource_code, hotel_id } = data; // 读取参数（中文注释）
  if (!operater_id) { // 校验（中文注释）
    return { code: -1, message: '缺少操作员ID' }; // 错误返回（中文注释）
  }
  // 查询操作员（中文注释）
  const operaterRes = await db.collection('hotel_operater').where({ operater_id }).get(); // 获取操作员（中文注释）
  if (operaterRes.data.length === 0) { // 不存在（中文注释）
    return { code: 0, data: { has_permission: false } }; // 直接返回无权限（中文注释）
  }
  const operater = operaterRes.data[0]; // 取第一条（中文注释）
  // 判断是否集团管理员（中文注释）
  const groupRes = await db.collection('hotel_group').where({ group_id: operater.group_id, admin_account: operater.account, status: '在用' }).get(); // 查询集团（中文注释）
  if (groupRes.data.length > 0) { // 是集团管理员（中文注释）
    return { code: 0, data: { has_permission: true } }; // 拥有全部权限（中文注释）
  }
  // 检查酒店访问权限（中文注释）
  if (hotel_id) { // 如果指定酒店（中文注释）
    const hotelPermRes = await db.collection('operater_hotel_permission').where({ operater_id, hotel_id }).get(); // 查询权限（中文注释）
    if (hotelPermRes.data.length === 0) { // 无记录（中文注释）
      return { code: 0, data: { has_permission: false } }; // 返回无权限（中文注释）
    }
  }
  // 检查功能权限（中文注释）
  if (resource_code) { // 如果指定资源编码（中文注释）
    const resourceRes = await db.collection('permission_resource').where({ resource_code }).get(); // 查询资源（中文注释）
    if (resourceRes.data.length === 0) { // 未配置（中文注释）
      return { code: 0, data: { has_permission: false } }; // 返回无权限（中文注释）
    }
    const resource_id = resourceRes.data[0].resource_id; // 取ID（中文注释）
    const funcPermRes = await db.collection('operater_function_permission').where({ operater_id, resource_id }).get(); // 查询授权（中文注释）
    if (funcPermRes.data.length === 0) { // 未授权（中文注释）
      return { code: 0, data: { has_permission: false } }; // 返回无权限（中文注释）
    }
  }
  return { code: 0, data: { has_permission: true } }; // 默认有权限（中文注释）
}

// 获取所有权限资源（中文注释）
async function getAllResources() {
  const resourcesRes = await db.collection('permission_resource').orderBy('sort_order', 'asc').get(); // 查询并排序（中文注释）
  return { code: 0, data: resourcesRes.data }; // 返回数据（中文注释）
}

// 确认并初始化“门锁管理”相关权限资源（如不存在则创建，中文注释）
async function ensureLockResources() {
  // 预定义需要的权限资源（中文注释）
  const REQUIRED_RESOURCES = [
    { resource_id: 'P006', resource_code: 'locks_page', resource_name: '门锁管理', resource_type: 'page', parent_id: '', page_path: '/pages/fangtai/tt_locks_index', sort_order: 60, description: '门锁管理页面访问权限' }, // 页面级（中文注释）
    { resource_id: 'L001', resource_code: 'locks_view', resource_name: '查看门锁', resource_type: 'action', parent_id: 'P006', sort_order: 61, description: '查看门锁列表与详情' }, // 子权限（中文注释）
    { resource_id: 'L002', resource_code: 'locks_bind_room', resource_name: '绑定房间', resource_type: 'action', parent_id: 'P006', sort_order: 62, description: '将门锁绑定到房间' }, // 子权限（中文注释）
    { resource_id: 'L003', resource_code: 'locks_unbind_room', resource_name: '解绑房间', resource_type: 'action', parent_id: 'P006', sort_order: 63, description: '解除门锁与房间的绑定' }, // 子权限（中文注释）
    { resource_id: 'L004', resource_code: 'locks_view_records', resource_name: '查看操作记录', resource_type: 'action', parent_id: 'P006', sort_order: 64, description: '查看门锁的操作记录' }, // 子权限（中文注释）
    { resource_id: 'L005', resource_code: 'locks_manage_password', resource_name: '密码管理', resource_type: 'action', parent_id: 'P006', sort_order: 65, description: '管理门锁密码' }, // 子权限（中文注释）
    { resource_id: 'L006', resource_code: 'locks_config', resource_name: '配置门锁', resource_type: 'action', parent_id: 'P006', sort_order: 66, description: '对门锁进行配置操作' } // 子权限（中文注释）
  ];
  // 查询现有资源（中文注释）
  const existingRes = await db.collection('permission_resource').get(); // 拉取全部（中文注释）
  const byId = new Map(existingRes.data.map(r => [r.resource_id, r])); // 按ID映射（中文注释）
  const byCode = new Map(existingRes.data.map(r => [r.resource_code, r])); // 按编码映射（中文注释）
  let created = 0; // 计数创建（中文注释）
  let updated = 0; // 计数更新（中文注释）
  for (const item of REQUIRED_RESOURCES) { // 遍历预置（中文注释）
    const found = byId.get(item.resource_id) || byCode.get(item.resource_code); // 查找存在（中文注释）
    if (found) { // 已存在（中文注释）
      const needUpdate = (
        found.resource_name !== item.resource_name ||
        found.resource_type !== item.resource_type ||
        (found.parent_id || '') !== (item.parent_id || '') ||
        (found.page_path || '') !== (item.page_path || '') ||
        (found.sort_order || 0) !== (item.sort_order || 0) ||
        (found.description || '') !== (item.description || '')
      ); // 对比关键字段（中文注释）
      if (needUpdate) { // 需要更新（中文注释）
        try { // 捕获异常（中文注释）
          await db.collection('permission_resource').doc(found._id).update({
            resource_name: item.resource_name,
            resource_type: item.resource_type,
            parent_id: item.parent_id || '',
            page_path: item.page_path || '',
            sort_order: item.sort_order || 0,
            description: item.description || ''
          }); // 执行更新（中文注释）
          updated++; // 计数（中文注释）
        } catch (e) { // 异常（中文注释）
          console.error('[ensureLockResources] 更新资源失败:', item.resource_id, e); // 打印错误（中文注释）
        }
      }
      continue; // 处理下一个（中文注释）
    }
    // 不存在则新增（中文注释）
    try {
      await db.collection('permission_resource').add({
        resource_id: item.resource_id,
        resource_code: item.resource_code,
        resource_name: item.resource_name,
        resource_type: item.resource_type,
        parent_id: item.parent_id || '',
        page_path: item.page_path || '',
        sort_order: item.sort_order || 0,
        description: item.description || ''
      }); // 插入记录（中文注释）
      created++; // 计数（中文注释）
    } catch (e) {
      console.error('[ensureLockResources] 创建资源失败:', item.resource_id, e); // 打印错误（中文注释）
    }
  }
  return { code: 0, message: 'ensureLockResources done', data: { created, updated } }; // 返回统计（中文注释）
}

// ================== 以下为合并的“操作日志查询”能力（原 operater-logs）==================

// 列表查询（带分页与筛选，中文注释）
async function listLogs(payload) {
  // 读取筛选与分页参数（中文注释）
  const page = Number(payload.page || 1); // 页码（中文注释）
  const pageSize = Number(payload.pageSize || 20); // 每页大小（中文注释）
  const hotel_id = payload.hotel_id || ''; // 当前酒店（中文注释）
  const operater_ids = payload.operater_ids || []; // 操作员ID数组（中文注释）
  const action_types = payload.action_types || []; // 操作类型数组（中文注释）
  const start_ts = payload.start_ts || 0; // 起始时间戳（中文注释）
  const end_ts = payload.end_ts || 0; // 截止时间戳（中文注释）
  const source = payload.source || 'operater'; // 日志来源（中文注释）

  // 调试：打印本次 listLogs 的原始入参，便于排查 GROUP_ADMIN_ 日志（中文注释）
  try {
    console.log('[listLogs][debug] payload =', JSON.stringify({
      page,
      pageSize,
      hotel_id,
      operater_ids,
      action_types,
      start_ts,
      end_ts,
      source
    }));
  } catch (e) { }

  // 已取消历史硬编码回填，避免跨酒店统计异常（中文注释）

  // 组装基础条件（中文注释）
  const baseWhere = {}; // 条件对象（中文注释）
  if (hotel_id) { baseWhere.hotel_id = hotel_id; } // 关键：在数据库层按酒店过滤，保证总数与分页一致（中文注释）
  if (operater_ids && operater_ids.length > 0) { baseWhere.operater_id = dbCmd.in(operater_ids); } // 过滤操作员（中文注释）
  // 统一“新增订单/创建订单”：前端只保留“新增订单”，查询侧兼容两者（中文注释）
  if (action_types && action_types.length > 0) {
    const expanded = []
    for (const a of action_types) {
      if (a === '新增订单' || a === '创建订单') {
        expanded.push('新增订单', '创建订单')
      } else {
        expanded.push(a)
      }
    }
    const unique = Array.from(new Set(expanded))
    baseWhere.action = dbCmd.in(unique)
  } // 过滤动作（中文注释）

  // ===== 时间范围过滤，兼容 number(Date.now)/Date/logs_time_str 三种形式 =====
  // 说明：
  // - 历史数据中 logs_time 可能为 Date；新规范部分代码使用毫秒数 Number；
  // - 同时所有日志都会写入 logs_time_str（yyyy-MM-dd HH:mm:ss）；
  // 这里使用 dbCmd.or 组合三套条件，确保任意存储形式都能命中（中文注释）
  const useTimeFilter = true; // 是否启用时间过滤（中文注释）
  let finalWhere = baseWhere; // 最终条件（中文注释）
  if (useTimeFilter && (start_ts || end_ts)) {
    const rangeNum = {};  // 针对 logs_time 为毫秒数 Number 的条件（中文注释）
    const rangeDate = {}; // 针对 logs_time 为 Date/timestamp 的条件（中文注释）
    const rangeStr = {};  // 针对 logs_time_str 为字符串的条件（中文注释）

    const hasStart = !!start_ts;
    const hasEnd = !!end_ts;
    const startNum = hasStart ? Number(start_ts) : null;
    const endNum = hasEnd ? Number(end_ts) : null;

    // 使用 formatTimeStr 生成与 logs_time_str 相同格式的边界字符串（中文注释）
    const startStr = hasStart ? formatTimeStr(startNum) : null; // 形如 2025-11-16 00:00:00（中文注释）
    const endStr = hasEnd ? formatTimeStr(endNum) : null;       // 形如 2025-11-23 23:59:59（中文注释）

    if (hasStart && hasEnd) {
      rangeNum.logs_time = dbCmd.gte(startNum).and(dbCmd.lte(endNum));
      rangeDate.logs_time = dbCmd.gte(new Date(startNum)).and(dbCmd.lte(new Date(endNum)));
      if (startStr && endStr) {
        rangeStr.logs_time_str = dbCmd.gte(startStr).and(dbCmd.lte(endStr));
      }
    } else if (hasStart) {
      rangeNum.logs_time = dbCmd.gte(startNum);
      rangeDate.logs_time = dbCmd.gte(new Date(startNum));
      if (startStr) {
        rangeStr.logs_time_str = dbCmd.gte(startStr);
      }
    } else if (hasEnd) {
      rangeNum.logs_time = dbCmd.lte(endNum);
      rangeDate.logs_time = dbCmd.lte(new Date(endNum));
      if (endStr) {
        rangeStr.logs_time_str = dbCmd.lte(endStr);
      }
    }

    const orConds = [
      { ...baseWhere, ...rangeNum },
      { ...baseWhere, ...rangeDate }
    ];
    // 仅当构造出字符串范围条件时，才追加第三个分支（中文注释）
    if (Object.keys(rangeStr).length > 0) {
      orConds.push({ ...baseWhere, ...rangeStr });
    }
    finalWhere = dbCmd.or(orConds);

    try {
      console.log('⏳ [listLogs] 时间过滤已启用，范围:', { start_ts, end_ts });
      console.log('⏳ [listLogs] baseWhere 摘要 =', JSON.stringify({
        hotel_id: hotel_id || null,
        operater_ids: (operater_ids && operater_ids.length) ? operater_ids : '(all)',
        action_types: (action_types && action_types.length) ? action_types : '(all)',
        logs_time_str_range: {
          gte: startStr || null,
          lte: endStr || null
        }
      }));
    } catch (e) { }
  }

  // 选择集合（中文注释）
  const collName = source === 'fangtai_ord' ? 'fangtai_ord_logs' : (source === 'hotel_order' ? 'hotel_order_logs' : 'hotel_operater_logs'); // 集合名（中文注释）
  // 打印本次查询的关键信息（中文注释）
  try {
    const debugQuery = {
      collection: collName,
      where: {
        hotel_id: hotel_id || '(all)',
        operater_id_in: (operater_ids && operater_ids.length) ? operater_ids : '(all)',
        action_in: (action_types && action_types.length) ? action_types : '(all)',
        logs_time_range: (start_ts || end_ts) ? { gte: start_ts || null, lte: end_ts || null } : '(all)'
      },
      orderBy: ['logs_time', 'desc'],
      page,
      pageSize,
      skip: (page - 1) * pageSize,
      limit: pageSize
    };
    console.log('[operater-manage][listLogs] query =', JSON.stringify(debugQuery));
  } catch (e) { /* 忽略调试日志异常（中文注释）*/ }
  // 查询总数（中文注释）
  const countRes = await db.collection(collName).where(finalWhere).count(); // 总数（中文注释）
  console.log('📊 [listLogs] 数据库查询总数:', countRes.total);

  // 分页查询（中文注释）
  // 说明：优先按 logs_time_str（前端展示的“操作时间”列）倒序，其次按 logs_time 倒序，
  // 确保用户看到的时间从新到旧严格有序，同时兼容不同时间字段类型（中文注释）
  const listRes = await db.collection(collName)
    .where(finalWhere)
    .orderBy('logs_time_str', 'desc')
    .orderBy('logs_time', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get(); // 列表（中文注释）
  let rows = listRes.data || []; // 结果行（中文注释）
  console.log('📊 [listLogs] 数据库返回记录数:', rows.length);
  if (rows.length > 0) {
    console.log('📊 [listLogs] 第一条记录样例:', {
      logs_id: rows[0].logs_id,
      action: rows[0].action,
      hotel_id: rows[0].hotel_id,
      operater_id: rows[0].operater_id
    });

    // 调试：专门打印本次结果中所有 GROUP_ADMIN_ 日志，便于确认是否命中数据库层（中文注释）
    try {
      const groupAdminRows = rows.filter(r => r && typeof r.operater_id === 'string' && r.operater_id.startsWith('GROUP_ADMIN_'));
      if (groupAdminRows.length > 0) {
        console.log('🔎 [listLogs][debug] 命中的 GROUP_ADMIN_ 日志条数:', groupAdminRows.length);
        console.log('🔎 [listLogs][debug] GROUP_ADMIN_ 日志明细(数据库返回阶段) =', groupAdminRows.map(r => ({
          logs_id: r.logs_id,
          action: r.action,
          hotel_id: r.hotel_id,
          operater_id: r.operater_id,
          logs_time: r.logs_time,
          logs_time_str: r.logs_time_str
        })));
      } else {
        console.log('🔎 [listLogs][debug] 本次查询结果中未包含任何 GROUP_ADMIN_ 日志');
      }
    } catch (e) { }

    // 调试：打印当前页所有日志的关键信息快照，方便对比是否包含某条日志（中文注释）
    try {
      console.log('📋 [listLogs][debug] rows snapshot =', rows.map(r => ({
        logs_id: r.logs_id,
        operater_id: r.operater_id,
        hotel_id: r.hotel_id,
        action: r.action,
        logs_time: r.logs_time,
        logs_time_str: r.logs_time_str
      })));
    } catch (e) { }
  }
  // 批量查询操作员信息，构建映射（同时兼容集团管理员，中文注释）
  const operaterIds = []; // 普通酒店操作员ID列表（中文注释）
  const groupIds = []; // 集团管理员对应的集团ID列表（去掉 GROUP_ADMIN_ 前缀，中文注释）
  rows.forEach(r => {
    if (!r || !r.operater_id) return;
    const id = String(r.operater_id);
    if (id.startsWith('GROUP_ADMIN_')) {
      const gid = id.substring('GROUP_ADMIN_'.length);
      if (gid) {
        groupIds.push(gid);
      }
    } else {
      operaterIds.push(id);
    }
  });

  const uniqOperaterIds = Array.from(new Set(operaterIds)); // 去重普通操作员ID（中文注释）
  const uniqGroupIds = Array.from(new Set(groupIds)); // 去重集团ID（中文注释）

  let operaterMap = {}; // hotel_operater 映射（中文注释）
  if (uniqOperaterIds.length > 0) { // 若有普通操作员ID（中文注释）
    const operRes = await db.collection('hotel_operater').where({ operater_id: dbCmd.in(uniqOperaterIds) }).get(); // 批量查询（中文注释）
    operaterMap = (operRes.data || []).reduce((acc, o) => { acc[o.operater_id] = o; return acc; }, {}); // 构建映射（中文注释）
  }

  let groupMap = {}; // hotel_group 映射：group_id -> group 对象（中文注释）
  if (uniqGroupIds.length > 0) { // 若存在集团管理员日志（中文注释）
    const groupRes = await db.collection('hotel_group').where({ group_id: dbCmd.in(uniqGroupIds) }).get(); // 批量查询集团信息（中文注释）
    groupMap = (groupRes.data || []).reduce((acc, g) => { acc[g.group_id] = g; return acc; }, {}); // 构建映射（中文注释）
  }
  // 兼容历史数据的酒店过滤（中文注释）
  const beforeFilterCount = rows.length;
  if (hotel_id) { // 指定酒店（中文注释）
    console.log('🔍 [listLogs] 开始二次过滤，过滤前记录数:', beforeFilterCount);
    console.log('🔍 [listLogs] 过滤酒店ID:', hotel_id);
    console.log('🔍 [listLogs] operaterMap 中的操作员数量:', Object.keys(operaterMap).length);

    rows = rows.filter(r => {
      if (r.hotel_id) {
        const match = r.hotel_id === hotel_id;
        if (!match) {
          console.log('❌ [listLogs] 记录被过滤（hotel_id不匹配）:', {
            logs_id: r.logs_id,
            action: r.action,
            record_hotel_id: r.hotel_id,
            query_hotel_id: hotel_id
          });
        }
        return match;
      }
      // 若日志行本身没有 hotel_id，但 operater_id 为 GROUP_ADMIN_ 前缀，则认为是集团管理员日志，
      // 不依赖 hotel_operater 映射做二次过滤，直接保留（中文注释）
      if (r.operater_id && typeof r.operater_id === 'string' && r.operater_id.startsWith('GROUP_ADMIN_')) {
        try {
          console.log('✅ [listLogs][debug] 保留无 hotel_id 的 GROUP_ADMIN_ 日志:', {
            logs_id: r.logs_id,
            action: r.action,
            operater_id: r.operater_id,
            query_hotel_id: hotel_id
          });
        } catch (e) { }
        return true;
      }
      const op = r.operater_id ? operaterMap[r.operater_id] : null;
      const match = !!(op && op.hotel_id === hotel_id);
      if (!match) {
        console.log('❌ [listLogs] 记录被过滤（操作员酒店ID不匹配）:', {
          logs_id: r.logs_id,
          action: r.action,
          operater_id: r.operater_id,
          operater_exists: !!op,
          operater_hotel_id: op ? op.hotel_id : null,
          query_hotel_id: hotel_id
        });
        // 若是 GROUP_ADMIN_ 日志被过滤，额外打印一条更明显的调试信息（中文注释）
        try {
          if (r.operater_id && typeof r.operater_id === 'string' && r.operater_id.startsWith('GROUP_ADMIN_')) {
            console.log('⚠️ [listLogs][debug] GROUP_ADMIN_ 日志在二次过滤阶段被剔除:', {
              logs_id: r.logs_id,
              action: r.action,
              hotel_id: r.hotel_id,
              operater_id: r.operater_id,
              operater_exists: !!op,
              operater_hotel_id: op ? op.hotel_id : null,
              query_hotel_id: hotel_id
            });
          }
        } catch (e) { }
      }
      return match;
    }); // 过滤（中文注释）

    // 调试：二次过滤后再次打印 GROUP_ADMIN_ 日志明细，确认是否在这一阶段被剔除（中文注释）
    try {
      const groupAdminRowsAfter = rows.filter(r => r && typeof r.operater_id === 'string' && r.operater_id.startsWith('GROUP_ADMIN_'));
      console.log('🔎 [listLogs][debug] GROUP_ADMIN_ 日志条数(二次过滤之后) =', groupAdminRowsAfter.length);
      console.log('🔎 [listLogs][debug] GROUP_ADMIN_ 日志明细(二次过滤之后) =', groupAdminRowsAfter.map(r => ({
        logs_id: r.logs_id,
        action: r.action,
        hotel_id: r.hotel_id,
        operater_id: r.operater_id,
        logs_time: r.logs_time,
        logs_time_str: r.logs_time_str
      })));
    } catch (e) { }

    console.log('🔍 [listLogs] 二次过滤后记录数:', rows.length, '（过滤掉了', beforeFilterCount - rows.length, '条）');
  }
  // 拼装返回（中文注释）
  const list = rows.map(r => {
    const base = {
      ...r,
      action: (r.action === '创建订单' ? '新增订单' : r.action), // 展示侧统一为“新增订单”（中文注释）
      logs_time_str: r.logs_time_str || (r.logs_time ? formatTimeStr(r.logs_time) : '')
    };

    // 统一根据 operater_id 解析展示名称：
    // - 普通酒店操作员：来自 hotel_operater（name/account）；
    // - 集团管理员：去掉 GROUP_ADMIN_ 前缀后，到 hotel_group 取 group_name + " 管理员"；
    //   若查不到 group，则回退为 "集团管理员" 或原有 operater_name（中文注释）
    let operater_name = '未知';
    if (r.operater_id) {
      const id = String(r.operater_id);
      if (id.startsWith('GROUP_ADMIN_')) {
        const gid = id.substring('GROUP_ADMIN_'.length);
        const g = gid ? groupMap[gid] : null;
        if (g && g.group_name) {
          operater_name = g.group_name + ' 管理员';
        } else {
          operater_name = r.operater_name || '集团管理员';
        }
      } else {
        const op = operaterMap[id];
        if (op) {
          operater_name = op.name || op.account || '未知';
        } else {
          operater_name = r.operater_name || '未知';
        }
      }
    }

    return {
      ...base,
      operater_name
    };
  }); // 列增强（中文注释）
  return { code: 0, data: { list, total: countRes.total, page, pageSize } }; // 返回分页（中文注释）
}

// 获取操作员列表
async function getOperaterList(data) {
  const { group_id, hotel_id, page = 1, pageSize = 20 } = data;

  if (!group_id) {
    return { code: -1, message: '缺少集团ID' };
  }

  let where = { group_id: group_id };

  // 如果指定了酒店，则只查询该酒店的操作员（支持多酒店模式）
  if (hotel_id) {
    // 使用正则表达式匹配hotel_id：精确匹配或逗号分隔列表中的一个
    // 例如：hotel_id="h_123" 可以匹配 "h_123" 或 "h_123,h_456" 或 "h_456,h_123"
    where.hotel_id = new RegExp(`(^|,)${hotel_id}($|,)`);
  }

  // 查询总数
  const countRes = await db.collection('hotel_operater')
    .where(where)
    .count();

  // 分页查询
  const listRes = await db.collection('hotel_operater')
    .where(where)
    .orderBy('operater_id', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get();

  // 获取关联的人员信息和酒店信息
  const operaters = await Promise.all(listRes.data.map(async (operater) => {
    let personName = operater.name || '';

    // 如果person_id存在且name为空，则从person表获取
    if (!personName && operater.person_id) {
      const personRes = await db.collection('person')
        .where({ person_id: operater.person_id })
        .get();
      if (personRes.data.length > 0) {
        personName = personRes.data[0].name;
      }
    }

    // 获取酒店信息（支持多个酒店，逗号分隔）
    let hotelName = '';
    if (operater.hotel_id) {
      // 检查hotel_id是否包含逗号（多酒店模式）
      if (operater.hotel_id.includes(',')) {
        const hotelIds = operater.hotel_id.split(',').map(id => id.trim()).filter(Boolean);
        if (hotelIds.length > 0) {
          const hotelRes = await db.collection('hotel')
            .where({ hotel_id: dbCmd.in(hotelIds) })
            .get();
          if (hotelRes.data.length > 0) {
            hotelName = hotelRes.data.map(h => h.name).join('、');
          }
        }
      } else {
        // 单酒店模式
        const hotelRes = await db.collection('hotel')
          .where({ hotel_id: operater.hotel_id })
          .get();
        if (hotelRes.data.length > 0) {
          hotelName = hotelRes.data[0].name;
        }
      }
    }

    // 获取授权的酒店数量
    const hotelPermRes = await db.collection('operater_hotel_permission')
      .where({ operater_id: operater.operater_id })
      .count();

    // 获取功能权限数量
    const funcPermRes = await db.collection('operater_function_permission')
      .where({ operater_id: operater.operater_id })
      .count();

    return {
      ...operater,
      person_name: personName,
      hotel_name: hotelName,
      authorized_hotels_count: hotelPermRes.total,
      authorized_functions_count: funcPermRes.total
    };
  }));

  return {
    code: 0,
    data: {
      list: operaters,
      total: countRes.total,
      page: page,
      pageSize: pageSize
    }
  };
}

// 获取操作员详情
async function getOperaterDetail(data) {
  const { operater_id } = data;

  if (!operater_id) {
    return { code: -1, message: '缺少操作员ID' };
  }

  const operaterRes = await db.collection('hotel_operater')
    .where({ operater_id: operater_id })
    .get();

  if (operaterRes.data.length === 0) {
    return { code: -1, message: '操作员不存在' };
  }

  const operater = operaterRes.data[0];

  // 获取人员信息
  let personInfo = null;
  if (operater.person_id) {
    const personRes = await db.collection('person')
      .where({ person_id: operater.person_id })
      .get();
    if (personRes.data.length > 0) {
      personInfo = personRes.data[0];
    }
  }

  // 获取酒店信息
  let hotelInfo = null;
  if (operater.hotel_id) {
    const hotelRes = await db.collection('hotel')
      .where({ hotel_id: operater.hotel_id })
      .get();
    if (hotelRes.data.length > 0) {
      hotelInfo = hotelRes.data[0];
    }
  }

  // 获取授权的酒店列表
  const hotelPermRes = await db.collection('operater_hotel_permission')
    .where({ operater_id: operater_id })
    .get();

  const hotel_ids = hotelPermRes.data.map(item => item.hotel_id);

  // 获取功能权限列表
  const funcPermRes = await db.collection('operater_function_permission')
    .where({ operater_id: operater_id })
    .get();

  const resource_ids = funcPermRes.data.map(item => item.resource_id);

  return {
    code: 0,
    data: {
      operater: operater,
      person: personInfo,
      hotel: hotelInfo,
      authorized_hotels: hotel_ids,
      authorized_resources: resource_ids
    }
  };
}

// 新增操作员
async function addOperater(data) {
  const {
    account,
    password,
    name,
    person_id,
    hotel_id,
    group_id,
    status = '在用',
    admin_id
  } = data;

  if (!account || !password || !hotel_id || !group_id || !admin_id) {
    return { code: -1, message: '缺少必要参数' };
  }

  // 1. 检查账号是否已存在（包括集团管理员账号）
  const groupCheckRes = await db.collection('hotel_group')
    .where({ admin_account: account })
    .get();

  if (groupCheckRes.data.length > 0) {
    return { code: -1, message: '该账号已被集团管理员使用，请更换' };
  }

  const operaterCheckRes = await db.collection('hotel_operater')
    .where({ account: account })
    .get();

  if (operaterCheckRes.data.length > 0) {
    return { code: -1, message: '该账号已存在，请更换' };
  }

  // 2. 加密密码
  const encryptedPassword = encryptPassword(password);

  // 3. 创建操作员
  const operater_id = generateId('OPR');
  const now = Date.now();

  const newOperater = {
    operater_id: operater_id,
    account: account,
    password: encryptedPassword,
    name: name || '',
    person_id: person_id || '',
    hotel_id: hotel_id,
    group_id: group_id,
    status: status,
    last_login_time: null
  };

  await db.collection('hotel_operater').add(newOperater);

  // 4. 记录操作日志
  await logOperaterAction(admin_id, '新增操作员', {
    remark: `新增操作员：${account}（${name || '未命名'}）`
  }, hotel_id); // 传入酒店ID（中文注释）

  return {
    code: 0,
    message: '操作员添加成功',
    data: { operater_id: operater_id }
  };
}

// 修改操作员
async function updateOperater(data) {
  const {
    operater_id,
    account,
    password,
    name,
    person_id,
    hotel_id,
    status,
    admin_id
  } = data;

  if (!operater_id || !admin_id) {
    return { code: -1, message: '缺少必要参数' };
  }

  // 1. 检查操作员是否存在
  const operaterRes = await db.collection('hotel_operater')
    .where({ operater_id: operater_id })
    .get();

  if (operaterRes.data.length === 0) {
    return { code: -1, message: '操作员不存在' };
  }

  const oldOperater = operaterRes.data[0];

  // 2. 如果修改了账号，检查新账号是否已存在
  if (account && account !== oldOperater.account) {
    // 检查集团管理员
    const groupCheckRes = await db.collection('hotel_group')
      .where({ admin_account: account })
      .get();

    if (groupCheckRes.data.length > 0) {
      return { code: -1, message: '该账号已被集团管理员使用，请更换' };
    }

    // 检查其他操作员
    const operaterCheckRes = await db.collection('hotel_operater')
      .where({
        account: account,
        operater_id: dbCmd.neq(operater_id)
      })
      .get();

    if (operaterCheckRes.data.length > 0) {
      return { code: -1, message: '该账号已存在，请更换' };
    }
  }

  // 3. 准备更新数据
  const updateData = {};
  if (account) updateData.account = account;
  if (password) updateData.password = encryptPassword(password);
  if (name !== undefined) updateData.name = name;
  if (person_id !== undefined) updateData.person_id = person_id;
  if (hotel_id) updateData.hotel_id = hotel_id;
  if (status) updateData.status = status;

  // 4. 更新操作员
  await db.collection('hotel_operater')
    .where({ operater_id: operater_id })
    .update(updateData);

  // 5. 记录操作日志（包含完整的 before 和 after）（中文注释）
  const afterOperater = { ...oldOperater, ...updateData }; // 合并原值和更新值，得到完整的修改后的值（中文注释）
  await logOperaterAction(admin_id, '修改操作员', {
    operation_type: 'update', // 操作类型（中文注释）
    operater_id: operater_id, // 操作员ID（中文注释）
    before: { // 修改前的完整信息（中文注释）
      account: oldOperater.account,
      name: oldOperater.name,
      person_id: oldOperater.person_id,
      hotel_id: oldOperater.hotel_id,
      status: oldOperater.status
    },
    after: { // 修改后的完整信息（中文注释）
      account: afterOperater.account,
      name: afterOperater.name,
      person_id: afterOperater.person_id,
      hotel_id: afterOperater.hotel_id,
      status: afterOperater.status
    },
    changed_fields: Object.keys(updateData), // 实际修改的字段列表（中文注释）
    remark: `修改操作员：${oldOperater.account}` // 备注（中文注释）
  }, hotel_id || oldOperater.hotel_id); // 传入酒店ID（优先使用参数，其次旧值，中文注释）

  return {
    code: 0,
    message: '操作员修改成功'
  };
}

// 删除操作员
async function deleteOperater(data) {
  const { operater_id, admin_id } = data;

  if (!operater_id || !admin_id) {
    return { code: -1, message: '缺少必要参数' };
  }

  // 1. 检查操作员是否存在
  const operaterRes = await db.collection('hotel_operater')
    .where({ operater_id: operater_id })
    .get();

  if (operaterRes.data.length === 0) {
    return { code: -1, message: '操作员不存在' };
  }

  const operater = operaterRes.data[0];

  // 2. 删除操作员
  await db.collection('hotel_operater')
    .where({ operater_id: operater_id })
    .remove();

  // 3. 删除操作员的权限记录
  await db.collection('operater_hotel_permission')
    .where({ operater_id: operater_id })
    .remove();

  await db.collection('operater_function_permission')
    .where({ operater_id: operater_id })
    .remove();

  // 4. 记录操作日志（包含完整的 before）（中文注释）
  await logOperaterAction(admin_id, '删除操作员', {
    operation_type: 'delete', // 操作类型（中文注释）
    operater_id: operater_id, // 操作员ID（中文注释）
    before: { // 删除前的完整信息（中文注释）
      account: operater.account,
      name: operater.name,
      person_id: operater.person_id,
      hotel_id: operater.hotel_id,
      status: operater.status,
      create_time: operater.create_time
    },
    after: null, // 删除操作，无后值（中文注释）
    remark: `删除操作员：${operater.account}（${operater.name || '未命名'}）` // 备注（中文注释）
  }, operater.hotel_id); // 传入酒店ID（中文注释）

  return {
    code: 0,
    message: '操作员删除成功'
  };
}

// 检查账号是否存在
async function checkAccountExists(data) {
  const { account, exclude_operater_id } = data;

  if (!account) {
    return { code: -1, message: '缺少账号参数' };
  }

  // 检查集团管理员
  const groupRes = await db.collection('hotel_group')
    .where({ admin_account: account })
    .get();

  if (groupRes.data.length > 0) {
    return { code: 0, data: { exists: true, type: 'group_admin' } };
  }

  // 检查操作员
  let where = { account: account };
  if (exclude_operater_id) {
    where.operater_id = dbCmd.neq(exclude_operater_id);
  }

  const operaterRes = await db.collection('hotel_operater')
    .where(where)
    .get();

  if (operaterRes.data.length > 0) {
    return { code: 0, data: { exists: true, type: 'operater' } };
  }

  return { code: 0, data: { exists: false } };
}

