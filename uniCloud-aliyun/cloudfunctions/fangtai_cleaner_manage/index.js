'use strict';
const { nowBeijingMs } = require('./timestamp-utils.js'); // 引入时间工具（中文注释）

// 云函数入口
exports.main = async (event, context) => {
  // 获取数据库引用
  const db = uniCloud.database(); // 数据库实例
  const $ = db.command.aggregate; // 聚合操作符
  const dbCmd = db.command; // 条件操作符

  // 从请求中读取 action 与 hotel_id
  const { action = '', hotel_id = '' } = event; // 操作类型与酒店ID

  // hotel_id 校验：部分动作无需 hotel_id（例如仅按 cleaner_id 查询余额流水）
  const noHotelIdRequired = ['list_balance_records', 'get_area_name', 'order_get_area_list']; // 允许不传 hotel_id 的动作
  if (!hotel_id && noHotelIdRequired.indexOf(action) === -1) { // 其余动作必须传 hotel_id
    return { code: -1, message: 'hotel_id 缺失' };
  }

  // 根据 action 分发
  console.log('[fangtai_cleaner_manage] action:', action, 'params:', safeLogParams(event)); // 打印入参
  switch (action) { // 分发操作
    case 'list_cleaners': // 列表：分页+关键词
      return await listCleaners(event, db, $, dbCmd); // 调用列表函数
    case 'get_cleaner_detail': // 详情
      return await getCleanerDetail(event, db, $, dbCmd); // 调用详情函数
    case 'add_cleaner': // 新增（含 person）
      return await addCleaner(event, db, dbCmd); // 调用新增函数
    case 'update_cleaner': // 编辑（含 person）
      return await updateCleaner(event, db, dbCmd); // 调用更新函数
    case 'delete_cleaner': // 删除
      return await deleteCleaner(event, db); // 调用删除函数
    case 'get_area_priorities': // 获取区域优先级（使用酒店单一区域）
      return await getAreaPriorities(event, db); // 调用获取优先级
    case 'save_area_priorities': // 保存区域优先级
      return await saveAreaPriorities(event, db); // 调用保存优先级
    case 'operate_balance': // 余额操作
      return await operateBalance(event, db); // 调用余额操作
    case 'list_balance_records': // 余额流水
      return await listBalanceRecords(event, db, $, dbCmd); // 调用流水列表
    case 'get_area_name': // 获取区域名称（根据 area_id 查询 cleaning_area）
      return await getAreaName(event, db); // 调用区域名称查询
    case 'list_hotel_room_specs': // 房型定价：按酒店列出房型规格
      return await listHotelRoomSpecs(event, db, $, dbCmd); // 调用房型列表
    case 'list_room_spec_pricing': // 房型定价：读取指定房型的清扫任务工时价
      return await listRoomSpecPricing(event, db, $, dbCmd); // 调用读取价格列表
    case 'save_room_spec_pricing': // 房型定价：批量保存工时价（有则更新，无则新增）
      return await saveRoomSpecPricing(event, db, $, dbCmd); // 调用保存
    case 'list_room_spec_special_pricing': // 特殊时段定价：读取任务与日历记录
      return await listRoomSpecSpecialPricing(event, db, $, dbCmd); // 调用读取
    case 'save_room_spec_special_pricing_group': // 特殊时段定价：保存一组
      return await saveRoomSpecSpecialPricingGroup(event, db, $, dbCmd); // 调用保存
    case 'delete_room_spec_special_pricing_group': // 特殊时段定价：删除一组
      return await deleteRoomSpecSpecialPricingGroup(event, db, $, dbCmd); // 调用删除
    case 'order_get_area_list': // 订单页：获取区域列表
      return await orderGetAreaList(event, db, $, dbCmd); // 区域列表
    case 'order_get_list': // 订单页：获取订单列表
      return await orderGetList(event, db, $, dbCmd); // 列表
    case 'order_get_detail': // 订单页：获取订单详情
      return await orderGetDetail(event, db, $, dbCmd); // 详情
    case 'order_get_logs': // 订单页：获取订单日志
      return await orderGetLogs(event, db, $, dbCmd); // 日志
    case 'order_rollback_status': // 订单页：回滚状态
      return await orderRollbackStatus(event, db, $, dbCmd); // 回滚
    case 'get_auto_shenhe_clean': // 设置：获取自动审核清洁任务标记（中文注释）
      return await getAutoShenheClean(event, db); // 调用（中文注释）
    case 'update_auto_shenhe_clean': // 设置：更新自动审核清洁任务标记（中文注释）
      return await updateAutoShenheClean(event, db); // 调用（中文注释）
    case 'audit_orders': // 批量审核订单：待确认 -> 未完成（中文注释）
      return await auditOrders(event, db, $, dbCmd); // 调用（中文注释）
    // 分配任务相关（从 assign-cleaner 迁移，中文注释）
    case 'assign_get_order_room_details': // 获取订单与房间明细（中文注释）
      return await assignGetOrderRoomDetails(event, db, $, dbCmd); // 调用（中文注释）
    case 'assign_get_cleaner_daily_stats': // 获取清洁员当日接单统计（中文注释）
      return await assignGetCleanerDailyStats(event, db, $, dbCmd); // 调用（中文注释）
    case 'assign_save_room_assignments': // 保存房间分配（中文注释）
      return await assignSaveRoomAssignments(event, db, $, dbCmd); // 调用（中文注释）
    // =============== 新增：房态订单 → 安排清扫（初始化/提交） ===============
    case 'ft_order_cleaner_init': // 初始化：加载房间、任务、清洁员、自动审核（中文注释）
      return await ftOrderCleanerInit(event, db, $, dbCmd); // 调用（中文注释）
    case 'arrange_cleaning': // 提交：按任务分组创建清洁任务（中文注释）
      return await arrangeCleaning(event, db, $, dbCmd); // 调用（中文注释）
    default: // 未知 action
      return { // 返回错误
        code: -1, // 错误码
        message: '未知的 action' // 错误信息
      };
  }
};

// 清洗字符串：为空时返回默认值
function sanitizeStr(v, d = '111') { // v为原值，d为默认值
  return (typeof v === 'string' && v.trim()) ? v.trim() : d; // 返回去空格或默认
}

// 生成ID：简单基于时间+随机数
function genId(prefix) { // 前缀
  const ts = Date.now().toString(); // 时间戳字符串
  const rnd = Math.floor(Math.random() * 10000).toString().padStart(4, '0'); // 四位随机
  return `${prefix}_${ts}${rnd}`; // 拼接ID
}

// =============== 工具：生成清洁任务 order_id 与房间明细ID（参考 create-hotel-order） ===============
async function generateOrderId(db) { // 生成订单ID（中文注释）
  const now = new Date(); // 当前时间（中文注释）
  const year = now.getFullYear(); // 年（中文注释）
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月（中文注释）
  const day = String(now.getDate()).padStart(2, '0'); // 日（中文注释）
  const todayStart = new Date(year, now.getMonth(), now.getDate()); // 当天起（中文注释）
  const todayEnd = new Date(year, now.getMonth(), now.getDate() + 1); // 当天止（中文注释）
  const countRes = await db.collection('hotel_order').where({ create_time: db.command.gte(todayStart).lt(todayEnd) }).count(); // 统计当天（中文注释）
  const count = (countRes.total || 0) + 1; // 计数+1（中文注释）
  const baseId = `ORD_${year}${month}${day}_${count}`; // 基础ID（中文注释）
  const suffix = String(now.getTime()).slice(-8); // 时间戳后8位（中文注释）
  return `${baseId}_${suffix}`; // 返回（中文注释）
}

async function generateRoomDetailId(db) { // 生成房间明细ID（中文注释）
  const now = new Date(); // 当前时间（中文注释）
  const year = now.getFullYear(); // 年（中文注释）
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月（中文注释）
  const day = String(now.getDate()).padStart(2, '0'); // 日（中文注释）
  const todayStart = new Date(year, now.getMonth(), now.getDate()); // 当天起（中文注释）
  const todayEnd = new Date(year, now.getMonth(), now.getDate() + 1); // 当天止（中文注释）
  const countRes = await db.collection('hotel_order_room').where({ create_time: db.command.gte(todayStart).lt(todayEnd) }).count(); // 统计当天（中文注释）
  const count = (countRes.total || 0) + 1; // 计数+1（中文注释）
  return `ORD_D_${year}${month}${day}_${count}`; // 返回（中文注释）
}

function toDateTsFromYmd(ymd) { // 将 yyyy-MM-dd 转换为时间戳（中文注释）
  try { const [y, m, d] = String(ymd || '').split('-').map(n => Number(n)); return new Date(y, (m || 1) - 1, d || 1).getTime(); } catch (e) { return Date.now(); }
}

function beijingYmd(ts) { // 将时间戳格式化为北京时间 yyyy-MM-dd（中文注释）
  try { const d = new Date(ts + 8 * 3600 * 1000); return d.toISOString().slice(0, 10); } catch (e) { return ''; }
}

// =============== 初始化：读取 fangtai_ord_room + 房/房型 + 任务 + 清洁员 + 自动审核 ===============
async function ftOrderCleanerInit(event, db, $, dbCmd) { // 初始化接口（中文注释）
  try { // 捕获异常（中文注释）
    const { hotel_id, ord_id } = event; // 读取参数（中文注释）
    try { console.log('[ft_order_cleaner_init] params:', JSON.stringify({ hotel_id, ord_id })) } catch (e) { }
    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验酒店（中文注释）
    if (!ord_id) return { code: -1, message: 'ord_id 缺失' }; // 校验订单（中文注释）

    // 读取订单，确认订单所属酒店，避免由于历史数据缺少 hotel_id 导致房间明细查不到（中文注释）
    const ordRes = await db.collection('fangtai_ord').where({ ord_id }).get();
    const ordDoc = (ordRes.data || [])[0] || null;
    try { console.log('[ft_order_cleaner_init] ord found:', !!ordDoc, ordDoc && { hotel_id: ordDoc.hotel_id }) } catch (e) { }

    // 读取酒店，拿到 area_id 与 auto_shenhe_clean（中文注释）
    const hotelIdForQuery = hotel_id || (ordDoc && ordDoc.hotel_id) || '';
    const hotelRes = await db.collection('hotel').where({ hotel_id: hotelIdForQuery }).get(); // 查询酒店（中文注释）
    const hotel = (hotelRes.data || [])[0] || null; // 酒店对象（中文注释）
    if (!hotel) return { code: -1, message: '酒店不存在' }; // 校验（中文注释）
    const area_id = hotel.area_id || ''; // 酒店区域ID（中文注释）
    const autoAudit = !!hotel.auto_shenhe_clean; // 自动审核（中文注释）

    // 读取房态订单房间并外联房间与酒店房型（中文注释）
    // 注意：第二次 lookup 不能直接引用数组字段路径，先抽出第一个房型ID（中文注释）
    // 注意：部分历史数据可能未写入 hotel_id，这里仅按 ord_id 匹配，避免因 hotel_id 过滤导致 0 条（中文注释）
    const roomsAgg = await db.collection('fangtai_ord_room')
      .aggregate()
      .match({ ord_id })
      .lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room_info' })
      .addFields({ _hotel_room_spec_id: $.arrayElemAt(['$room_info.hotel_room_spec_id', 0]) })
      .lookup({ from: 'hotel_room_spec', localField: '_hotel_room_spec_id', foreignField: 'hotel_spec_id', as: 'spec_info' })
      .project({
        ord_room_id: 1,
        room_id: 1,
        check_in_time: 1,
        check_out_time: 1,
        room_info: 1,
        _hotel_room_spec_id: 1,
        spec_info: 1
      })
      .end();
    try { console.log('[ft_order_cleaner_init] roomsAgg.count=', (roomsAgg && roomsAgg.data && roomsAgg.data.length) || 0) } catch (e) { }

    const roomRows = (roomsAgg.data || []).map(r => { // 组装行（中文注释）
      const room = (r.room_info && r.room_info[0]) || {}; // 房（中文注释）
      const spec = (r.spec_info && r.spec_info[0]) || {}; // 房型（中文注释）
      return { // 返回行（中文注释）
        ord_room_id: r.ord_room_id || r._id || '', // 兼容ID（中文注释）
        room_id: r.room_id || (room && room.room_id) || '', // 房间ID（中文注释）
        room_number: room.room_number || '', // 房号（中文注释）
        room_status: room.room_status || '', // 房间状态（中文注释）
        hotel_room_spec_id: r._hotel_room_spec_id || room.hotel_room_spec_id || '', // 酒店自定义房型ID（中文注释）
        hotel_spec_name: spec.hotel_spec_name || '' // 自定义房型名（中文注释）
      };
    });
    try { console.log('[ft_order_cleaner_init] roomRows.len=', roomRows.length, 'example=', roomRows[0]) } catch (e) { }

    // 查询今日安排：查询这些房间今天是否已经安排了清扫（中文注释）
    const todayAssignments = {}; // 今日安排映射（room_id => true/false）（中文注释）
    try {
      // 获取今天的开始和结束时间戳（中文注释）
      const now = new Date(); // 当前时间（中文注释）
      const todayYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; // 今天日期字符串（中文注释）
      const todayTs = toDateTsFromYmd(todayYmd); // 今天时间戳（中文注释）
      const roomIds = roomRows.map(r => r.room_id).filter(Boolean); // 收集所有房间ID（中文注释）

      if (roomIds.length > 0) { // 如果有房间（中文注释）
        // 查询 hotel_order 表，找到今天的订单（中文注释）
        const todayOrdersRes = await db.collection('hotel_order')
          .where({
            hotel_id,
            order_date: todayTs
          })
          .field({ order_id: true })
          .get(); // 查询（中文注释）

        const todayOrderIds = (todayOrdersRes.data || []).map(o => o.order_id).filter(Boolean); // 今天的订单ID列表（中文注释）
        try { console.log('[ft_order_cleaner_init] today orders count=', todayOrderIds.length) } catch (e) { }

        if (todayOrderIds.length > 0) { // 如果今天有订单（中文注释）
          // 查询 hotel_order_room 表，找到这些订单关联的房间（中文注释）
          const todayRoomsRes = await db.collection('hotel_order_room')
            .where({
              order_id: dbCmd.in(todayOrderIds),
              hotel_room_id: dbCmd.in(roomIds)
            })
            .field({ hotel_room_id: true })
            .get(); // 查询（中文注释）

          // 建立今日已安排房间的映射（中文注释）
          (todayRoomsRes.data || []).forEach(r => {
            if (r.hotel_room_id) {
              todayAssignments[r.hotel_room_id] = true; // 标记为已安排（中文注释）
            }
          });
          try { console.log('[ft_order_cleaner_init] today assigned rooms count=', Object.keys(todayAssignments).length) } catch (e) { }
        }
      }
    } catch (e) {
      console.error('[ft_order_cleaner_init] 查询今日安排失败:', e && e.message); // 错误日志（中文注释）
      // 不阻断流程，继续执行（中文注释）
    }

    // 将今日安排状态添加到每个房间行（中文注释）
    roomRows.forEach(row => {
      row.today_arranged = todayAssignments[row.room_id] ? '已安排' : '未安排'; // 添加今日安排字段（中文注释）
    });

    // 读取任务列表（task_product）（中文注释）
    const tasksRes = await db.collection('task_product').field({ product_id: true, product_name: true }).get(); // 查询（中文注释）
    const tasks = tasksRes.data || []; // 任务数组（中文注释）
    try { console.log('[ft_order_cleaner_init] tasks.count=', tasks.length) } catch (e) { }

    // 读取清洁员列表（按酒店过滤），并查人名与区域优先级（中文注释）
    const cleanersAgg = await db.collection('cleaner') // 清洁员（中文注释）
      .aggregate() // 聚合（中文注释）
      .match({ hotel_id }) // 仅当前酒店（中文注释）
      .lookup({ from: 'person', localField: 'person_id', foreignField: 'person_id', as: 'person_info' }) // 外联人员（中文注释）
      .addFields({ person_name: $.arrayElemAt(['$person_info.name', 0]) }) // 展开人名（中文注释）
      .project({ cleaner_id: 1, account: 1, priority: 1, area_id: 1, person_name: 1 }) // 字段（中文注释）
      .end(); // 执行（中文注释）
    const cleanerList = cleanersAgg.data || []; // 清洁员数组（中文注释）
    try { console.log('[ft_order_cleaner_init] cleaners.count=', cleanerList.length, 'hotel_area_id=', hotelAreaId) } catch (e) { }

    // 读取区域优先级（cleaner_area_priority），限定当前酒店的 area_id（中文注释）
    let priMap = {}; // 优先级映射（中文注释）
    try { // 捕获（中文注释）
      const ids = cleanerList.map(c => c.cleaner_id).filter(Boolean); // 清洁员ID集合（中文注释）
      if (ids.length > 0 && area_id) { // 有集合且有区域（中文注释）
        const priRes = await db.collection('cleaner_area_priority')
          .where({ cleaner_id: dbCmd.in(ids), area_id })
          .field({ cleaner_id: true, priority: true })
          .get(); // 查询（中文注释）
        (priRes.data || []).forEach(p => { priMap[p.cleaner_id] = Number(p.priority) || 0; }); // 建索引（中文注释）
        try { console.log('[ft_order_cleaner_init] area_priority.count=', (priRes.data || []).length) } catch (e) { }
      }
    } catch (e) { /* 忽略失败（中文注释） */ }

    // 排序：主序 area_priority 降序，次序 cleaner.priority 降序（中文注释）
    const sortedCleaners = (cleanerList || []).map(c => ({ ...c, area_priority: typeof priMap[c.cleaner_id] === 'number' ? priMap[c.cleaner_id] : 0 }))
      .sort((a, b) => { if ((a.area_priority || 0) !== (b.area_priority || 0)) return (b.area_priority || 0) - (a.area_priority || 0); if ((a.priority || 0) !== (b.priority || 0)) return (b.priority || 0) - (a.priority || 0); return 0; });

    // 返回（中文注释）
    return { code: 0, message: 'ok', data: { rooms: roomRows, tasks, cleaners: sortedCleaners, hotel: { hotel_id, area_id, auto_shenhe_clean: autoAudit }, debug: { rooms_count: roomRows.length, tasks_count: tasks.length, cleaners_count: sortedCleaners.length } } };
  } catch (e) { // 异常（中文注释）
    console.error('[ft_order_cleaner_init] error:', e && e.message, e && e.stack); // 打印（中文注释）
    return { code: -1, message: '初始化失败：' + e.message }; // 返回（中文注释）
  }
}

// =============== 提交：按任务分组创建清洁任务（hotel_order + hotel_order_room） ===============
async function arrangeCleaning(event, db, $, dbCmd) { // 提交接口（中文注释）
  try { // 捕获（中文注释）
    const { hotel_id, ord_id, clean_date_str, auto_shenhe_clean, remark = '', assignments = [] } = event; // 读取参数（中文注释）
    try { console.log('[arrange_cleaning] params:', JSON.stringify({ hotel_id, ord_id, clean_date_str, auto_shenhe_clean, remark_length: (remark || '').length, assignments_len: (assignments || []).length })) } catch (e) { }
    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验（中文注释）
    if (!ord_id) return { code: -1, message: 'ord_id 缺失' }; // 校验（中文注释）
    if (!clean_date_str) return { code: -1, message: '清扫日期缺失' }; // 校验（中文注释）
    if (!Array.isArray(assignments) || assignments.length === 0) return { code: -1, message: '未选择任何房间' }; // 校验（中文注释）

    // 将仅选择了任务的房间过滤出来（跳过“不清扫”的记录）（中文注释）
    const valid = assignments.filter(x => x && x.room_id && x.product_id && !x.not_clean); // 过滤（中文注释）
    if (valid.length === 0) return { code: -1, message: '未选择需要清扫的房间' }; // 校验（中文注释）

    // 读取酒店与房间，准备房型映射（room_id -> hotel_room_spec_id）（中文注释）
    const roomIds = Array.from(new Set(valid.map(x => x.room_id))); // 房间集合（中文注释）
    const roomRes = await db.collection('hotel_room').where({ hotel_id, room_id: dbCmd.in(roomIds) }).get(); // 查询（中文注释）
    const roomMap = {}; (roomRes.data || []).forEach(r => { roomMap[r.room_id] = r; }); // 建索引（中文注释）

    // 分组：product_id => 该任务下的房间清单（中文注释）
    const groupMap = {}; // 分组映射（中文注释）
    for (const it of valid) { // 遍历（中文注释）
      const pid = it.product_id; // 任务ID（中文注释）
      if (!groupMap[pid]) groupMap[pid] = []; // 初始化（中文注释）
      groupMap[pid].push(it); // 收集（中文注释）
    }

    const created = []; // 记录创建的订单（中文注释）
    const orderDateTs = toDateTsFromYmd(clean_date_str); // 日期戳（中文注释）
    // 读取一次DB当前设置用于调试（不改变行为，中文注释）
    let dbAutoAudit = null; // 默认未知（中文注释）
    try {
      const hotelRes = await db.collection('hotel').where({ hotel_id }).field({ auto_shenhe_clean: true }).get();
      const hdoc = (hotelRes.data || [])[0] || {};
      dbAutoAudit = !!hdoc.auto_shenhe_clean;
      try { console.log('[arrange_cleaning] db.auto_shenhe_clean(current)=', dbAutoAudit) } catch (e) { }
    } catch (e) { try { console.log('[arrange_cleaning] read db.auto_shenhe_clean failed:', e && e.message) } catch (_) { } }

    // 规范化布尔：兼容 true/'true'/1/'1'（中文注释）
    const autoAuditBool = (auto_shenhe_clean === true || auto_shenhe_clean === 'true' || auto_shenhe_clean === 1 || auto_shenhe_clean === '1'); // 规范化（中文注释）
    const statusVal = autoAuditBool ? '未完成' : '待确认'; // 状态（中文注释）
    try { console.log('[arrange_cleaning] auto_shenhe_clean raw=', auto_shenhe_clean, ' typeof=', typeof auto_shenhe_clean, ' -> normalized=', autoAuditBool, ' statusVal=', statusVal) } catch (e) { }

    // 逐任务生成订单（中文注释）
    for (const pid of Object.keys(groupMap)) { // 遍历任务分组（中文注释）
      const order_id = await generateOrderId(db); // 生成订单ID（中文注释）
      const now = Date.now(); // 当前时间（中文注释）
      // 新增 hotel_order（中文注释）
      await db.collection('hotel_order').add({ // 添加（中文注释）
        order_id, // 订单号（中文注释）
        hotel_id, // 酒店（中文注释）
        product_id: pid, // 任务（中文注释）
        status: statusVal, // 状态（中文注释）
        create_time: now, // 创建时间（中文注释）
        order_date: orderDateTs, // 订单日期（中文注释）
        order_date_str: beijingYmd(orderDateTs), // 订单日期字符串（中文注释）
        total_price: 0, // 清扫价格（保留字段，中文注释）
        total_labor_price: 0, // 用工总价占位（中文注释）
        remark // 备注（中文注释）
      });
      try { console.log('[arrange_cleaning] created hotel_order:', { order_id, pid, status: statusVal, order_date_str: beijingYmd(orderDateTs) }) } catch (e) { }

      // 为该任务分组的每个房间创建明细（中文注释）
      let sumLabor = 0; // 工时合计（中文注释）
      for (const r of groupMap[pid]) { // 遍历房间（中文注释）
        const room = roomMap[r.room_id] || {}; // 房信息（中文注释）
        const hotelRoomSpecId = room.hotel_room_spec_id || ''; // 酒店房型ID（中文注释）
        let labor = 0; // 工时价（中文注释）
        let priceFrom = 'default'; // 价格来源（中文注释）
        // 优先读日历价（中文注释）
        try {
          const calRes = await db.collection('task_product_price_calendar')
            .where({ task_product_id: pid, hotel_id, hotel_room_spec_id: hotelRoomSpecId, start_date: dbCmd.lte(orderDateTs), end_date: dbCmd.gte(orderDateTs), status: '生效' })
            .orderBy('update_time', 'desc')
            .limit(1)
            .get(); // 查询（中文注释）
          const calDoc = (calRes.data || [])[0] || null; // 文档（中文注释）
          if (calDoc && typeof calDoc.labor_price === 'number') { labor = Number(calDoc.labor_price) || 0; priceFrom = 'calendar'; }
        } catch (e) { /* 忽略（中文注释） */ }
        // 若未命中，则读默认规格价（中文注释）
        if (!(labor > 0)) {
          try {
            const specRes = await db.collection('task_product_spec')
              .where({ product_id: pid, hotel_id, hotel_room_spec_id: hotelRoomSpecId })
              .limit(1)
              .get(); // 查询（中文注释）
            const specDoc = (specRes.data || [])[0] || null; // 文档（中文注释）
            if (specDoc && typeof specDoc.labor_price === 'number') { labor = Number(specDoc.labor_price) || 0; priceFrom = 'default'; }
          } catch (e) { /* 忽略（中文注释） */ }
        }

        const room_detail_id = await generateRoomDetailId(db); // 明细ID（中文注释）
        await db.collection('hotel_order_room').add({ // 新增房间明细（中文注释）
          room_detail_id, // 明细ID（中文注释）
          order_id, // 订单（中文注释）
          hotel_room_id: r.room_id, // 房间ID（中文注释）
          cleaner_id: r.cleaner_id || '', // 清洁员（中文注释）
          price: 0, // 清扫价固定0（中文注释）
          labor_price: labor, // 工时价（中文注释）
          price_from: priceFrom, // 价格来源（中文注释）
          status: '待接单', // 状态（中文注释）
          create_time: now // 创建时间（中文注释）
        });
        sumLabor += Number(labor) || 0; // 累加工时（中文注释）
      }

      // 回写用工总价（中文注释）
      await db.collection('hotel_order').where({ order_id }).update({ total_labor_price: Number(sumLabor) || 0 }); // 更新（中文注释）
      created.push({ order_id, product_id: pid, total_labor_price: Number(sumLabor) || 0, status: statusVal }); // 记录（中文注释）
    }

    // 将所有安排了打扫的房间设置为脏房（中文注释）
    try {
      const cleanRoomIds = valid.map(x => x.room_id); // 收集所有需要打扫的房间ID（中文注释）
      if (cleanRoomIds.length > 0) { // 如果有房间需要更新（中文注释）
        await db.collection('hotel_room') // 更新房间表（中文注释）
          .where({ hotel_id, room_id: dbCmd.in(cleanRoomIds) }) // 条件：酒店ID + 房间ID在列表中（中文注释）
          .update({ room_status: '脏房' }); // 设置为脏房（中文注释）
        console.log('[arrange_cleaning] 已将', cleanRoomIds.length, '个房间设置为脏房'); // 日志（中文注释）
      }
    } catch (e) {
      console.error('[arrange_cleaning] 更新房间状态失败:', e && e.message); // 错误日志（中文注释）
      // 不阻断流程，继续返回成功（中文注释）
    }

    // 记录操作员日志到 hotel_operater_logs（中文注释）
    try {
      const operaterId = event.operater_id || 'system'; // 获取操作员ID（中文注释）
      const now = new Date(); // 当前时间（中文注释）
      const fmtTime = (d) => { // 格式化时间函数（中文注释）
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const h = String(d.getHours()).padStart(2, '0');
        const mi = String(d.getMinutes()).padStart(2, '0');
        const s = String(d.getSeconds()).padStart(2, '0');
        return `${y}-${m}-${day} ${h}:${mi}:${s}`;
      };

      await db.collection('hotel_operater_logs').add({ // 写入日志（中文注释）
        logs_id: `HLOG_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`, // 日志ID（中文注释）
        logs_time: now, // 时间戳（中文注释）
        logs_time_str: fmtTime(now), // 时间字符串（中文注释）
        operater_id: operaterId, // 操作员ID（中文注释）
        hotel_id: hotel_id, // 酒店ID（中文注释）
        action: '安排清扫', // 动作类型（中文注释）
        detail: { // 详细信息（中文注释）
          ord_id: ord_id, // 订单ID（中文注释）
          clean_date: clean_date_str, // 清扫日期（中文注释）
          room_count: valid.length, // 房间数量（中文注释）
          order_count: created.length, // 创建的清扫订单数量（中文注释）
          status: statusVal, // 订单状态（中文注释）
          auto_shenhe_clean: auto_shenhe_clean, // 是否自动审核（中文注释）
          remark: `安排清扫：${valid.length}间房，生成${created.length}个清扫任务` // 备注（中文注释）
        }
      });
    } catch (logErr) {
      console.warn('[arrange_cleaning] 记录操作员日志失败(不影响主流程):', logErr); // 警告日志（中文注释）
    }

    return { code: 0, message: 'ok', data: { created_count: created.length, created } }; // 成功（中文注释）
  } catch (e) { // 异常（中文注释）
    console.error('[arrange_cleaning] error:', e && e.message, e && e.stack); // 打印（中文注释）
    return { code: -1, message: '安排失败：' + e.message }; // 返回（中文注释）
  }
}

// 列表：按 hotel_id 过滤，支持 keyword 分页（通过外联 person 按姓名匹配）
async function listCleaners(event, db, $, dbCmd) { // 列表函数
  const { hotel_id, keyword = '', page = 1, pageSize = 20 } = event; // 读取参数
  const skip = (Number(page) - 1) * Number(pageSize); // 计算跳过数

  // 基础条件：仅限定 cleaner.hotel_id（中文注释）
  const baseMatch = { hotel_id }; // 基础匹配（中文注释）
  const hasKeyword = !!keyword; // 是否有关键字（中文注释）
  const kwRegex = hasKeyword ? new RegExp(keyword, 'i') : null; // 关键字正则（中文注释）
  const keywordCond = hasKeyword
    ? dbCmd.or([
      { account: kwRegex }, // 账号模糊（中文注释）
      { 'personInfo.name': kwRegex } // 外联人员姓名模糊（中文注释）
    ])
    : {}; // 无关键字则为空条件（中文注释）

  try { // 捕获业务错误（中文注释）
    // 统计总数：使用与数据列表完全一致的聚合管道，避免因 person.hotel_id 不一致导致漏查（中文注释）
    const totalAgg = await db.collection('cleaner') // 清扫员表（中文注释）
      .aggregate() // 聚合开始（中文注释）
      .match(baseMatch) // 仅酒店过滤（中文注释）
      .lookup({ from: 'person', localField: 'person_id', foreignField: 'person_id', as: 'personInfo' }) // 外联人员（中文注释）
      .match(hasKeyword ? keywordCond : {}) // 若有关键字，再按账号或姓名过滤（中文注释）
      .count('total') // 统计数量（中文注释）
      .end(); // 执行（中文注释）
    const total = ((totalAgg.data || [])[0] || {}).total || 0; // 提取总数（中文注释）

    // 数据列表：同样的管道，附带字段投影与分页（中文注释）
    console.log('[Cleaner][list] aggregate with lookup. hotel_id:', hotel_id, 'keyword:', keyword, 'skip:', skip, 'limit:', Number(pageSize)); // 日志（中文注释）
    const agg = await db.collection('cleaner') // 清扫员表（中文注释）
      .aggregate() // 聚合开始（中文注释）
      .match(baseMatch) // 仅酒店过滤（中文注释）
      .lookup({ // 关联人员（中文注释）
        from: 'person', // 表名（中文注释）
        localField: 'person_id', // 本地字段（中文注释）
        foreignField: 'person_id', // 外键字段（中文注释）
        as: 'personInfo' // 别名（中文注释）
      })
      .match(hasKeyword ? keywordCond : {}) // 若有关键字，再按账号或姓名过滤（中文注释）
      .project({ // 字段筛选（中文注释）
        cleaner_id: 1, // 清扫员ID（中文注释）
        hotel_id: 1, // 酒店ID（中文注释）
        account: 1, // 账号（中文注释）
        status: 1, // 状态（中文注释）
        balance: 1, // 余额（中文注释）
        type: 1, // 类别（中文注释）
        introduction: 1, // 简介（中文注释）
        area_id: 1, // 区域ID（中文注释）
        person_id: 1, // 人员ID（中文注释）
        daily_room_limit: 1, // 每日上限（中文注释）
        priority: 1, // 优先级（中文注释）
        person_name: $.arrayElemAt(['$personInfo.name', 0]) // 人员姓名（中文注释）
      })
      .sort({ create_time: -1 }) // 按创建时间倒序（中文注释）
      .skip(skip) // 跳过（中文注释）
      .limit(Number(pageSize)) // 限制数量（中文注释）
      .end(); // 结束（中文注释）

    console.log('[Cleaner][list] result total:', total, 'rows:', (agg.data || []).length); // 日志（中文注释）
    return { // 返回成功（中文注释）
      code: 0, // 成功码（中文注释）
      message: 'ok', // 信息（中文注释）
      data: { // 数据（中文注释）
        list: agg.data || [], // 列表（中文注释）
        total, // 总数（中文注释）
        page: Number(page), // 当前页（中文注释）
        pageSize: Number(pageSize) // 页大小（中文注释）
      }
    };
  } catch (e) { // 异常（中文注释）
    console.error('[Cleaner][list] error:', e && e.message, e && e.stack); // 打印（中文注释）
    return { code: -1, message: '查询失败：' + e.message }; // 返回错误（中文注释）
  }
}

// 详情：按 cleaner_id 与 hotel_id 获取
async function getCleanerDetail(event, db, $, dbCmd) { // 详情函数
  const { hotel_id, cleaner_id } = event; // 读取参数
  if (!cleaner_id) { // 校验
    return { code: -1, message: 'cleaner_id 缺失' }; // 返回错误
  }

  try { // 捕获
    // 关联 person 获取详情
    const res = await db.collection('cleaner') // 清扫员
      .aggregate() // 聚合
      .match({ hotel_id, cleaner_id }) // 匹配酒店与ID
      .lookup({ // 关联人员
        from: 'person', // 人员表
        localField: 'person_id', // 本地字段
        foreignField: 'person_id', // 外键
        as: 'person_info' // 别名
      })
      .project({ // 字段
        cleaner_id: 1, // 清扫员ID
        hotel_id: 1, // 酒店ID
        account: 1, // 账号
        status: 1, // 状态
        balance: 1, // 余额
        type: 1, // 类别
        introduction: 1, // 简介
        area_id: 1, // 区域ID
        daily_room_limit: 1, // 每日上限
        priority: 1, // 优先级
        person_id: 1, // 人员ID
        person_name: $.arrayElemAt(['$person_info.name', 0]), // 人员姓名
        person_phone: $.arrayElemAt(['$person_info.phone', 0]), // 人员电话
        person_id_card: $.arrayElemAt(['$person_info.id_card', 0]), // 身份证
        person_address: $.arrayElemAt(['$person_info.address', 0]), // 地址
        person_join_time: $.arrayElemAt(['$person_info.join_time', 0]) // 入职时间
      })
      .end(); // 执行

    const detail = (res.data || [])[0]; // 取首条
    if (!detail) { // 不存在
      return { code: -1, message: '清扫人员不存在' }; // 返回
    }

    // 最近5条余额记录
    const recent = await db.collection('cleaner_balance_record') // 余额记录
      .aggregate() // 聚合
      .match({ cleaner_id }) // 按清扫员过滤
      .lookup({ // 关联管理员
        from: 'admin', // 管理员表
        localField: 'admin_id', // 本地字段
        foreignField: 'admin_id', // 外键
        as: 'admin_info' // 别名
      })
      .project({ // 字段
        record_id: 1, // 记录ID
        cleaner_id: 1, // 清扫员ID
        amount: 1, // 金额
        type: 1, // 类型
        remark: 1, // 备注
        create_time: 1, // 时间
        admin_name: $.arrayElemAt(['$admin_info.name', 0]) // 管理员名
      })
      .sort({ create_time: -1 }) // 时间倒序
      .limit(5) // 限制5条
      .end(); // 执行

    detail.recent_balance_records = recent.data || []; // 附带最近记录

    return { code: 0, message: 'ok', data: detail }; // 返回成功
  } catch (e) { // 异常
    return { code: -1, message: '获取失败：' + e.message }; // 返回错误
  }
}

// 新增清扫人员（含 person）
async function addCleaner(event, db, dbCmd) { // 新增函数
  const { hotel_id } = event; // 酒店ID
  // 读取 cleaner 与 person 字段
  let { account, password, status, type, introduction, area_id, daily_room_limit, priority,
    person_id, person_name, person_phone, person_id_card, person_address } = event; // 表单字段

  // 基本校验
  if (!account || !password) { // 缺少账号密码
    return { code: -1, message: '账号和密码不能为空' }; // 返回
  }

  // 规范默认值
  status = sanitizeStr(status, '可接单'); // 状态
  type = sanitizeStr(type, '全职'); // 类别
  introduction = sanitizeStr(introduction, ''); // 简介
  area_id = sanitizeStr(area_id, ''); // 区域
  daily_room_limit = Number(daily_room_limit) || 10; // 每日上限
  priority = Number(priority) || 5; // 优先级

  // person 默认与岗位
  person_name = sanitizeStr(person_name); // 姓名
  person_phone = sanitizeStr(person_phone); // 手机
  person_id_card = sanitizeStr(person_id_card); // 证件
  person_address = sanitizeStr(person_address); // 地址
  const position = '清洁员'; // 岗位固定

  // 生成ID
  const newCleanerId = genId('CLEANER'); // 清扫员ID
  const now = new Date(); // 当前时间

  try { // 捕获
    // 账号唯一性预检查（非事务，避免事务限制，中文注释）
    try { // 预检查（中文注释）
      const preCheck = await db.collection('cleaner').where({ hotel_id, account }).count(); // 统计（中文注释）
      if ((preCheck.total || 0) > 0) { // 已存在（中文注释）
        return { code: -1, message: '该账号已存在' }; // 返回（中文注释）
      }
    } catch (preErr) { /* 忽略预检查错误（中文注释） */ }

    // person 处理：若无 person_id 则创建（非事务，中文注释）
    if (!person_id) { // 无person_id（中文注释）
      person_id = genId('PERSON'); // 生成ID（中文注释）
      await db.collection('person').add({ // 新增人员（中文注释）
        person_id, // 人员ID（中文注释）
        hotel_id, // 酒店ID（中文注释）
        name: person_name, // 姓名（中文注释）
        position, // 岗位（中文注释）
        phone: person_phone, // 电话（中文注释）
        id_card: person_id_card, // 证件（中文注释）
        emergency_contact: '111', // 紧急联系人（中文注释）
        emergency_phone: '111', // 紧急电话（中文注释）
        address: person_address, // 地址（中文注释）
        join_time: now // 加入时间（中文注释）
      });
    } else { // 已提供person_id（中文注释）
      // 更新人员基础信息（允许覆盖为空则用默认）- 仅按 person_id 过滤，兼容历史缺失 hotel_id 的数据（中文注释）
      await db.collection('person').where({ person_id }).update({ // 更新人员（中文注释）
        name: person_name, // 姓名（中文注释）
        position, // 岗位（中文注释）
        phone: person_phone, // 电话（中文注释）
        id_card: person_id_card, // 证件（中文注释）
        emergency_contact: '111', // 紧急联系人（中文注释）
        emergency_phone: '111', // 紧急电话（中文注释）
        address: person_address // 地址（中文注释）
      });
    }

    // 新增 cleaner（非事务，中文注释）
    await db.collection('cleaner').add({ // 新增清扫员（中文注释）
      cleaner_id: newCleanerId, // 清扫员ID（中文注释）
      hotel_id, // 酒店ID（中文注释）
      account, // 账号（中文注释）
      password, // 密码（此处沿用明文，后续可替换为SHA-256）（中文注释）
      status, // 状态（中文注释）
      balance: 0, // 初始余额0（中文注释）
      type, // 类别（中文注释）
      introduction, // 简介（中文注释）
      area_id, // 区域（中文注释）
      person_id, // 人员ID（中文注释）
      daily_room_limit, // 每日上限（中文注释）
      priority, // 优先级（中文注释）
      create_time: now // 创建时间（中文注释）
    });

    // 写操作员日志（非事务，中文注释）
    try { // 捕获日志写入异常（中文注释）
      const operaterId = resolveOperaterId(event); // 解析操作员ID（中文注释）
      await db.collection('hotel_operater_logs').add({ // 新增日志（中文注释）
        logs_id: genId('HLOG'), // 日志ID（中文注释）
        logs_time: now, // 时间（中文注释）
        logs_time_str: fmtTimeStr(now), // 时间字符串（中文注释）
        operater_id: operaterId || '', // 操作员ID（中文注释）
        hotel_id, // 酒店ID（中文注释）
        action: '新增清洁员', // 动作（中文注释）
        detail: { // 详情（中文注释）
          before: null, // 新增前（中文注释）
          after: maskSensitiveDeep({ // 新增后快照（中文注释）
            cleaner: { cleaner_id: newCleanerId, hotel_id, account, password, status, balance: 0, type, introduction, area_id, person_id, daily_room_limit, priority }, // 清扫员（中文注释）
            person: { person_id, hotel_id, name: person_name, position, phone: person_phone, id_card: person_id_card, address: person_address } // 人员（中文注释）
          }),
          remark: `create cleaner ${newCleanerId}` // 备注（中文注释）
        }
      });
    } catch (logErr) { /* 忽略日志错误（中文注释） */ }

    return { code: 0, message: '添加成功', data: { cleaner_id: newCleanerId } }; // 返回成功（中文注释）
  } catch (e) { // 异常
    return { code: -1, message: '添加失败：' + e.message }; // 返回错误（中文注释）
  }
}

// 更新清扫人员（含 person）
async function updateCleaner(event, db, dbCmd) { // 更新函数
  const { hotel_id, cleaner_id } = event; // 酒店与清扫员ID
  if (!cleaner_id) { // 校验
    return { code: -1, message: 'cleaner_id 缺失' }; // 返回
  }

  // 可更新字段
  const updateCleanerData = {}; // 清扫员更新体
  const allowCleanerFields = ['account', 'password', 'status', 'type', 'introduction', 'area_id', 'daily_room_limit', 'priority']; // 允许字段
  allowCleanerFields.forEach(k => { if (event[k] !== undefined) updateCleanerData[k] = event[k]; }); // 拷贝字段

  // person 字段
  const personUpdates = {}; // 人员更新体
  const allowPersonFields = ['person_name', 'person_phone', 'person_id_card', 'person_address']; // 允许字段
  allowPersonFields.forEach(k => { if (event[k] !== undefined) personUpdates[k] = event[k]; }); // 拷贝字段

  try { // 捕获
    // 事务前读取：读取 cleaner 与 person（避免事务内执行 find/get）（中文注释）
    const cleanerResPre = await db.collection('cleaner').where({ hotel_id, cleaner_id }).get(); // 事务外查询清扫员（中文注释）
    const cleaner = (cleanerResPre.data || [])[0]; // 取首条（中文注释）
    if (!cleaner) { // 不存在（中文注释）
      return { code: -1, message: '清扫人员不存在' }; // 直接返回（中文注释）
    }
    let personId = cleaner.person_id; // 记录人员ID（中文注释）
    const cleanerDocId = cleaner._id; // 记录 cleaner 文档 _id，便于事务中使用 doc 更新（中文注释）

    // 读取 person 文档用于 before 快照（事务外读取）（中文注释）
    let personDoc = null; // 人员文档（中文注释）
    if (personId) { // 已有关联（中文注释）
      const pResPre = await db.collection('person').where({ person_id: personId }).get(); // 事务外查询人员（中文注释）
      personDoc = (pResPre.data || [])[0] || null; // 取首条（中文注释）
    }
    const personDocId = personDoc && personDoc._id ? personDoc._id : null; // 记录 person 文档 _id（中文注释）

    // 组装 before 快照：仅记录将要变更的字段（中文注释）
    const before = { cleaner: {}, person: {} }; // 初始化（中文注释）
    Object.keys(updateCleanerData).forEach(k => { before.cleaner[k] = cleaner[k]; }); // 拷贝清扫员将变更字段（中文注释）
    Object.keys(personUpdates).forEach(k => { // 复制需要变更的人员字段（中文注释）
      const map = { person_name: 'name', person_phone: 'phone', person_id_card: 'id_card', person_address: 'address' }; // 字段映射（中文注释）
      const targetKey = map[k]; // 目标键（中文注释）
      before.person[targetKey] = personDoc ? personDoc[targetKey] : undefined; // 旧值（中文注释）
    });

    // 预计算 after 快照：根据更新体与默认值推导（不在事务内读取）（中文注释）
    // 清扫员 after（中文注释）
    const after = { cleaner: {}, person: {} }; // 初始化（中文注释）
    Object.keys(updateCleanerData).forEach(k => { // 计算清扫员更新后的值（中文注释）
      after.cleaner[k] = updateCleanerData[k] !== undefined ? updateCleanerData[k] : cleaner[k]; // 取更新值或旧值（中文注释）
    });
    // 人员 after（中文注释）
    const toPerson = { // 依据传入与默认构造（中文注释）
      name: sanitizeStr(personUpdates.person_name, personDoc ? (personDoc.name || '111') : '111'), // 姓名（中文注释）
      position: '清洁员', // 岗位固定（中文注释）
      phone: sanitizeStr(personUpdates.person_phone, personDoc ? (personDoc.phone || '111') : '111'), // 电话（中文注释）
      id_card: sanitizeStr(personUpdates.person_id_card, personDoc ? (personDoc.id_card || '111') : '111'), // 证件（中文注释）
      address: sanitizeStr(personUpdates.person_address, personDoc ? (personDoc.address || '111') : '111') // 地址（中文注释）
    };
    Object.keys(personUpdates).forEach(k => { // 限定只记录将要变更的键（中文注释）
      const map = { person_name: 'name', person_phone: 'phone', person_id_card: 'id_card', person_address: 'address' }; // 映射（中文注释）
      const targetKey = map[k]; // 目标键（中文注释）
      after.person[targetKey] = toPerson[targetKey]; // 赋值（中文注释）
    });

    const t = await db.startTransaction(); // 开启事务（中文注释）

    // 若缺少 person 关联，则自动创建一个并回填（增强兼容老数据）（中文注释）
    if (!personId) { // 无关联（中文注释）
      personId = genId('PERSON'); // 生成ID（中文注释）
      const now = new Date(); // 时间（中文注释）
      await t.collection('person').add({ // 新增人员（中文注释）
        person_id: personId, // 人员ID（中文注释）
        hotel_id, // 酒店ID（中文注释）
        name: toPerson.name, // 姓名（中文注释）
        position: '清洁员', // 岗位（中文注释）
        phone: toPerson.phone, // 电话（中文注释）
        id_card: toPerson.id_card, // 证件（中文注释）
        emergency_contact: '111', // 紧急联系人（中文注释）
        emergency_phone: '111', // 紧急电话（中文注释）
        address: toPerson.address, // 地址（中文注释）
        join_time: now // 入职时间（中文注释）
      });
      // 使用 doc(_id) 更新以避免事务内部落到 updateMany（中文注释）
      await t.collection('cleaner').doc(cleanerDocId).update({ person_id: personId }); // 回填关联（中文注释）
    }

    // 更新 cleaner（中文注释）
    if (Object.keys(updateCleanerData).length > 0) { // 有更新字段（中文注释）
      // 使用 doc(_id) 精确更新，避免事务中触发 updateMany（中文注释）
      await t.collection('cleaner').doc(cleanerDocId).update(updateCleanerData); // 执行更新（中文注释）
    }

    // 更新 person（默认岗位与默认值）（中文注释）
    if (Object.keys(personUpdates).length > 0 && personId) { // 有人员字段（中文注释）
      // 若已有 person 文档，则优先使用其 _id；否则使用 where(person_id)（新增分支会添加，理论上应有 _id）（中文注释）
      const personUpdateCaller = personDocId ? t.collection('person').doc(personDocId) : t.collection('person').where({ person_id: personId }); // 选择更新器（中文注释）
      await personUpdateCaller.update({ // 更新人员（中文注释）
        name: toPerson.name, // 姓名（中文注释）
        position: '清洁员', // 岗位（中文注释）
        phone: toPerson.phone, // 电话（中文注释）
        id_card: toPerson.id_card, // 证件（中文注释）
        address: toPerson.address // 地址（中文注释）
      });
    }

    // 写操作员日志（中文注释）
    const operaterId = resolveOperaterId(event); // 解析操作员ID（中文注释）
    await addOperaterLogInTrans(t, hotel_id, operaterId, '修改清洁员', { // 日志（中文注释）
      before: maskSensitiveDeep(before), // 脱敏前（中文注释）
      after: maskSensitiveDeep(after), // 脱敏后（中文注释）
      remark: `update cleaner ${cleaner_id}` // 备注（中文注释）
    });

    await t.commit(); // 提交事务（中文注释）
    return { code: 0, message: '更新成功' }; // 返回成功（中文注释）
  } catch (e) { // 异常
    try { if (typeof t !== 'undefined') await t.rollback(); } catch (rollErr) { } // 回滚兜底（中文注释）
    return { code: -1, message: '更新失败：' + e.message }; // 返回错误（中文注释）
  }
}

// 删除清扫人员（校验酒店与关联房间）
async function deleteCleaner(event, db) { // 删除函数
  const { hotel_id, cleaner_id } = event; // 参数
  if (!cleaner_id) { // 校验
    return { code: -1, message: 'cleaner_id 缺失' }; // 返回
  }

  try { // 捕获
    // 事务外进行引用检查：兼容阿里云事务中不支持 count 的限制（中文注释）
    const refCheck = await db.collection('hotel_order_room').where({ cleaner_id }).count(); // 统计引用（中文注释）
    if ((refCheck.total || 0) > 0) { // 有引用（中文注释）
      return { code: -1, message: '该清扫人员有关联的订单记录，无法删除' }; // 返回（中文注释）
    }

    // 事务外读取被删除对象作为 before 快照与 _id（避免事务内 find/get，中文注释）
    const cleanResPre = await db.collection('cleaner').where({ hotel_id, cleaner_id }).get(); // 查询（中文注释）
    const cleanerDoc = (cleanResPre.data || [])[0]; // 取首条（中文注释）
    if (!cleanerDoc) { // 不存在（中文注释）
      return { code: -1, message: '未找到指定清扫人员' }; // 返回（中文注释）
    }
    const cleanerDocId = cleanerDoc._id; // 记录 _id（中文注释）

    const t = await db.startTransaction(); // 开启事务（中文注释）

    // 执行删除（中文注释）
    const delRes = await t.collection('cleaner').doc(cleanerDocId).remove(); // 删除（中文注释）
    if ((delRes.deleted || 0) === 0) { // 未删除（中文注释）
      await t.rollback(); // 回滚（中文注释）
      return { code: -1, message: '未找到指定清扫人员' }; // 返回（中文注释）
    }

    // 写日志：before=被删文档，after=null（脱敏）（中文注释）
    const operaterId = resolveOperaterId(event); // 解析操作员（中文注释）
    await addOperaterLogInTrans(t, hotel_id, operaterId, '删除清洁员', { // 日志（中文注释）
      before: maskSensitiveDeep({ cleaner: cleanerDoc }), // 记录被删除对象（中文注释）
      after: null, // 删除后为空（中文注释）
      remark: `delete cleaner ${cleaner_id}` // 备注（中文注释）
    });

    await t.commit(); // 提交事务（中文注释）
    return { code: 0, message: '删除成功' }; // 返回成功（中文注释）
  } catch (e) { // 异常
    try { if (typeof t !== 'undefined') await t.rollback(); } catch (rollErr) { } // 回滚兜底（中文注释）
    return { code: -1, message: '删除失败：' + e.message }; // 返回错误（中文注释）
  }
}

// 获取区域优先级（本期：酒店单一区域）
async function getAreaPriorities(event, db) { // 获取优先级
  const { hotel_id, cleaner_id, hotel_area_id } = event; // 参数：酒店、清扫员、酒店所属区域ID
  if (!cleaner_id) { // 校验
    return { code: -1, message: 'cleaner_id 缺失' }; // 返回
  }

  try { // 捕获
    // 获取清扫员基本信息
    const cleanerRes = await db.collection('cleaner').where({ hotel_id, cleaner_id }).get(); // 查询
    const cleaner = (cleanerRes.data || [])[0]; // 取首条
    if (!cleaner) { // 不存在
      return { code: -1, message: '清扫人员不存在' }; // 返回
    }

    // 使用酒店的单一区域（不读取 cleaning_area）
    const areaId = hotel_area_id || cleaner.area_id || ''; // 取酒店区域或清扫员记录中的区域
    const defaultPriority = Number(cleaner.priority || 5); // 默认优先级

    // 查询已保存的区域优先级（若存在）
    let setPriority = defaultPriority; // 默认值
    if (areaId) { // 有区域
      const priRes = await db.collection('cleaner_area_priority').where({ cleaner_id, area_id: areaId }).get(); // 查询已有配置
      if (priRes.data && priRes.data[0] && typeof priRes.data[0].priority === 'number') { // 若存在
        setPriority = priRes.data[0].priority; // 使用已保存值
      }
    }

    // 组合返回
    return { // 返回成功
      code: 0, // 成功
      message: 'ok', // 信息
      data: { // 数据
        cleaner_id: cleaner.cleaner_id, // 清扫员ID
        account: cleaner.account, // 账号
        default_priority: defaultPriority, // 默认优先级
        areas: areaId ? [{ area_id: areaId, area_name: areaId, priority: setPriority }] : [] // 单一区域列表
      }
    };
  } catch (e) { // 异常
    return { code: -1, message: '获取失败：' + e.message }; // 返回错误
  }
}

// 保存区域优先级（本期：仅酒店单一区域）
async function saveAreaPriorities(event, db) { // 保存优先级
  const { cleaner_id, area_priorities } = event; // 参数
  if (!cleaner_id) { // 校验
    return { code: -1, message: 'cleaner_id 缺失' }; // 返回
  }
  if (!Array.isArray(area_priorities) || area_priorities.length === 0) { // 校验
    return { code: -1, message: 'area_priorities 缺失' }; // 返回
  }

  try { // 捕获
    // 说明：为兼容阿里云事务限制（事务内不支持 find/get），此处改为非事务写入（中文注释）
    const col = db.collection('cleaner_area_priority'); // 集合（中文注释）
    const now = new Date(); // 时间（中文注释）
    const results = []; // 结果集（中文注释）
    const changes = []; // 变更集合用于日志（中文注释）

    for (const ap of area_priorities) { // 遍历（中文注释）
      const { area_id, priority } = ap; // 解构（中文注释）
      if (!area_id) continue; // 跳过无效（中文注释）
      const priNum = Number(priority) || 5; // 数值化（中文注释）

      // 查询是否存在（非事务，支持 where+get，中文注释）
      const exist = await col.where({ cleaner_id, area_id }).limit(1).get(); // 查询（中文注释）
      const existDoc = (exist.data || [])[0] || null; // 取首条（中文注释）
      if (existDoc && existDoc._id) { // 已存在（中文注释）
        const beforePri = existDoc.priority; // 之前优先级（中文注释）
        await col.doc(existDoc._id).update({ priority: priNum, update_time: now }); // 更新（中文注释）
        results.push({ area_id, result: 'updated' }); // 记录（中文注释）
        changes.push({ area_id, before: beforePri, after: priNum }); // 变更（中文注释）
      } else { // 不存在（中文注释）
        await col.add({ // 新增（中文注释）
          priority_id: genId('PRIORITY'), // 记录ID（中文注释）
          cleaner_id, // 清扫员ID（中文注释）
          area_id, // 区域ID（中文注释）
          priority: priNum, // 优先级（中文注释）
          create_time: now, // 创建时间（中文注释）
          update_time: now // 更新时间（中文注释）
        });
        results.push({ area_id, result: 'added' }); // 记录（中文注释）
        changes.push({ area_id, before: null, after: priNum }); // 变更（中文注释）
      }
    }

    // 写操作员日志（非事务，避免事务限制，中文注释）
    try { // 捕获日志写入异常（中文注释）
      const logsCol = db.collection('hotel_operater_logs'); // 日志集合（中文注释）
      await logsCol.add({ // 新增日志（中文注释）
        logs_id: genId('HLOG'), // 日志ID（中文注释）
        logs_time: now, // 时间（中文注释）
        logs_time_str: fmtTimeStr(now), // 时间字符串（中文注释）
        operater_id: resolveOperaterId(event) || '', // 操作员ID（中文注释）
        hotel_id: event.hotel_id || '', // 酒店ID（中文注释）
        action: '清洁员区域优先级设置', // 动作（中文注释）
        detail: { // 详情（中文注释）
          cleaner_id, // 清洁员ID（中文注释）
          changes, // 变更（中文注释）
          remark: 'save area priorities' // 备注（中文注释）
        }
      });
    } catch (logErr) { /* 忽略日志错误以不影响主流程（中文注释） */ }

    return { code: 0, message: '保存成功', data: results }; // 返回（中文注释）
  } catch (e) { // 异常
    return { code: -1, message: '保存失败：' + e.message }; // 返回（中文注释）
  }
}

// 余额操作：增加/扣除
async function operateBalance(event, db) { // 余额操作
  const { hotel_id, cleaner_id, admin_id, operater_id, group_id, amount, type, remark } = event; // 参数（支持集团管理员）
  if (!cleaner_id) return { code: -1, message: 'cleaner_id 缺失' }; // 校验
  if (!admin_id) return { code: -1, message: 'admin_id 缺失' }; // 校验
  const change = Number(amount); // 金额
  if (!(change > 0)) return { code: -1, message: 'amount 必须大于0' }; // 校验
  if (type !== '增加' && type !== '扣除') return { code: -1, message: 'type 必须是 增加/扣除' }; // 校验

  try { // 捕获
    // 事务外读取清扫员：避免事务内执行 find/get（中文注释）
    const cResPre = await db.collection('cleaner').where({ hotel_id, cleaner_id }).get(); // 查询（中文注释）
    const cleaner = (cResPre.data || [])[0]; // 取首条（中文注释）
    if (!cleaner) { return { code: -1, message: '清扫人员不存在' }; } // 校验（中文注释）
    const cleanerDocId = cleaner._id; // 记录 _id（中文注释）
    const current = Number(cleaner.balance || 0); // 当前余额（中文注释）
    const newBalance = type === '增加' ? current + change : current - change; // 新余额（中文注释）

    const t = await db.startTransaction(); // 开启事务（中文注释）

    // 写入流水（事务内）（中文注释）
    const record_id = genId('CBR'); // 记录ID（中文注释）
    await t.collection('cleaner_balance_record').add({ // 新增记录（中文注释）
      record_id, // 记录ID（中文注释）
      hotel_id, // 酒店ID（中文注释）
      cleaner_id, // 清扫员ID（中文注释）
      admin_id, // 管理员ID（中文注释）
      operater_id: operater_id || admin_id, // 记录酒店操作员ID（兼容旧字段）（中文注释）
      group_id: group_id || '', // 集团ID（中文注释）
      amount: change, // 金额（中文注释）
      type, // 类型（中文注释）
      remark: sanitizeStr(remark, ''), // 备注（中文注释）
      create_time: nowBeijingMs() // 时间（中文注释）
    });

    // 更新余额（中文注释）
    await t.collection('cleaner').doc(cleanerDocId).update({ balance: newBalance }); // 更新（中文注释）

    // 写操作员日志（中文注释）
    const operaterId = resolveOperaterId(event); // 解析操作员（中文注释）
    await addOperaterLogInTrans(t, hotel_id, operaterId, '清洁员余额操作', { // 日志（中文注释）
      before: { balance: current }, // 变更前余额（中文注释）
      after: { balance: newBalance }, // 变更后余额（中文注释）
      record: { record_id, amount: change, type, remark: sanitizeStr(remark, '') }, // 流水关键信息（中文注释）
      cleaner_id // 目标清洁员（中文注释）
    });

    await t.commit(); // 提交事务（中文注释）
    return { code: 0, message: '操作成功', data: { balance: newBalance } }; // 返回（中文注释）
  } catch (e) { // 异常
    console.error('[Cleaner][balance] error:', e && e.message, e && e.stack); // 打印（中文注释）
    try { if (typeof t !== 'undefined') await t.rollback(); } catch (rollErr) { } // 回滚兜底（中文注释）
    return { code: -1, message: '操作失败：' + e.message }; // 返回（中文注释）
  }
}

// 余额流水列表
async function listBalanceRecords(event, db, $, dbCmd) { // 流水列表
  const { cleaner_id, page = 1, pageSize = 10, type, start_time, end_time } = event; // 参数（支持类型与时间范围）
  if (!cleaner_id) return { code: -1, message: 'cleaner_id 缺失' }; // 校验
  const skip = (Number(page) - 1) * Number(pageSize); // 计算跳过

  // 过滤条件
  const match = { cleaner_id }; // 基础过滤
  if (type === '增加' || type === '扣除') { match.type = type; } // 类型过滤
  // 时间范围过滤：支持传入时间戳（毫秒）或 Date 可解析字符串
  try {
    let startDate = null, endDate = null;
    if (start_time) {
      startDate = (typeof start_time === 'number') ? new Date(start_time) : new Date(start_time);
    }
    if (end_time) {
      endDate = (typeof end_time === 'number') ? new Date(end_time) : new Date(end_time);
    }
    if (startDate && endDate && !isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
      match.create_time = dbCmd.and([dbCmd.gte(startDate), dbCmd.lte(endDate)]);
    } else if (startDate && !isNaN(startDate.getTime())) {
      match.create_time = dbCmd.gte(startDate);
    } else if (endDate && !isNaN(endDate.getTime())) {
      match.create_time = dbCmd.lte(endDate);
    }
  } catch (e) { /* ignore invalid time range */ }

  try { // 捕获
    // 聚合查询
    const agg = await db.collection('cleaner_balance_record') // 集合
      .aggregate() // 聚合
      .match(match) // 条件
      .sort({ create_time: -1 }) // 时间倒序
      .skip(skip) // 跳过
      .limit(Number(pageSize)) // 限制
      // 外联酒店，获取酒店名称
      .lookup({ from: 'hotel', localField: 'hotel_id', foreignField: 'hotel_id', as: 'hotel_info' })
      // 外联酒店操作员，获取 person_id 与操作员名
      .lookup({ from: 'hotel_operater', localField: 'operater_id', foreignField: 'operater_id', as: 'operater_info' })
      // 外联集团（当由集团管理员操作时可展示集团名）
      .lookup({ from: 'hotel_group', localField: 'group_id', foreignField: 'group_id', as: 'group_info' })
      // 临时场字段：操作员对应的人员ID
      .addFields({ operater_person_id: $.arrayElemAt(['$operater_info.person_id', 0]) })
      // 外联人员，获取人员姓名
      .lookup({ from: 'person', localField: 'operater_person_id', foreignField: 'person_id', as: 'operater_person' })
      .project({ // 字段
        record_id: 1, // 记录ID
        hotel_id: 1, // 酒店ID
        operater_id: 1, // 操作员ID
        group_id: 1, // 集团ID
        cleaner_id: 1, // 清扫员
        amount: 1, // 金额
        type: 1, // 类型
        remark: 1, // 备注
        create_time: 1, // 时间
        admin_id: 1, // 管理员ID（兼容旧结构）
        hotel_name: $.arrayElemAt(['$hotel_info.name', 0]), // 酒店名称
        operater_name_from_operater: $.arrayElemAt(['$operater_info.name', 0]), // 操作员名称（来自操作员表）
        operater_person_name: $.arrayElemAt(['$operater_person.name', 0]), // 操作员人员姓名（优先展示）
        group_name: $.arrayElemAt(['$group_info.group_name', 0]) // 集团名称（集团管理员）
      })
      .end(); // 执行

    // 总数
    const totalRes = await db.collection('cleaner_balance_record').where(match).count(); // 计数

    return { // 返回成功
      code: 0, // 成功
      message: 'ok', // 信息
      data: { // 数据
        list: agg.data || [], // 列表
        total: totalRes.total || 0, // 总数
        page: Number(page), // 页码
        pageSize: Number(pageSize) // 页大小
      }
    };
  } catch (e) { // 异常
    console.error('[Cleaner][records] error:', e && e.message, e && e.stack);
    return { code: -1, message: '查询失败：' + e.message }; // 返回
  }
}

// 获取区域名称
async function getAreaName(event, db) { // 查询 cleaning_area 获取区域名称
  try {
    const { area_id } = event; // 读取参数
    if (!area_id) return { code: -1, message: 'area_id 缺失' } // 校验
    const res = await db.collection('cleaning_area').where({ area_id }).field({ name: true }).get(); // 查询
    const name = (res.data && res.data[0] && res.data[0].name) || '';
    return { code: 0, message: 'ok', data: { area_id, name } };
  } catch (e) {
    return { code: -1, message: '查询区域失败：' + e.message }
  }
}

// 安全打印入参（去除密码类字段）
function safeLogParams(obj) { // 安全日志
  try {
    const { password, ...rest } = obj || {}
    return JSON.stringify(rest)
  } catch (e) { return '[unserializable]' }
}

// 尝试结构化打印 match 条件
function tryStringifyMatch(matchCond, keyword, hotel_id) { // 打印工具
  try {
    if (!keyword) return JSON.stringify({ hotel_id });
    return JSON.stringify({ hotel_id, account_regex: keyword ? `/${keyword}/i` : null, with_or_clause: true });
  } catch (e) {
    return '[unserializable matchCond]'
  }
}

// =============== 分配任务：获取订单房间明细（包装原 getOrderRoomDetails） ===============
async function assignGetOrderRoomDetails(event, db, $, dbCmd) { // 获取订单房间明细（中文注释）
  try { // 捕获（中文注释）
    const { order_id } = event // 参数（中文注释）
    if (!order_id) return { code: -1, message: 'order_id 缺失' } // 校验（中文注释）

    // 直接在本函数内实现必要查询，避免前后端强耦合（中文注释）
    const orderRes = await db.collection('hotel_order').where({ order_id }).get() // 订单（中文注释）
    if (!orderRes.data || orderRes.data.length === 0) return { code: -1, message: '未找到订单信息' } // 校验（中文注释）
    const orderInfo = orderRes.data[0] // 订单对象（中文注释）

    const hotelRes = await db.collection('hotel').where({ hotel_id: orderInfo.hotel_id }).get() // 酒店（中文注释）
    const hotelInfo = (hotelRes.data || [])[0] || {} // 酒店对象（中文注释）

    // 查询订单房间明细，补充房间与酒店自定义房型（中文注释）
    const roomAgg = await db.collection('hotel_order_room') // 集合（中文注释）
      .aggregate() // 聚合（中文注释）
      .match({ order_id }) // 过滤（中文注释）
      .lookup({ from: 'hotel_room', localField: 'hotel_room_id', foreignField: 'room_id', as: 'room_info' }) // 关联房间（中文注释）
      .lookup({ from: 'hotel_room_spec', localField: 'room_info.hotel_room_spec_id', foreignField: 'hotel_spec_id', as: 'hotel_room_spec_info' }) // 关联酒店自定义房型（中文注释）
      .end() // 结束（中文注释）

    // 计算每条房间的工时价（优先特殊时段，再基础价；仅在原 labor_price 为空或0时填充；清扫价格默认为0，中文注释）
    const orderDateTs = (() => { try { return typeof orderInfo.order_date === 'number' ? orderInfo.order_date : new Date(orderInfo.order_date).getTime(); } catch (e) { return Date.now(); } })(); // 订单日期时间戳（中文注释）
    const orderDateObj = new Date(orderDateTs); // Date对象（中文注释）

    const roomDetails = (roomAgg.data || []).map(d => ({ ...d })); // 拷贝（中文注释）
    for (const d of roomDetails) { // 遍历明细（中文注释）
      try { // 捕获（中文注释）
        // 取酒店房型ID：优先从 hotel_room_spec_info，其次从 room_info（中文注释）
        const specId = (d && d.hotel_room_spec_info && d.hotel_room_spec_info[0] && d.hotel_room_spec_info[0].hotel_spec_id)
          || (d && d.room_info && d.room_info[0] && d.room_info[0].hotel_room_spec_id)
          || '';
        const hotelId = orderInfo.hotel_id || '';
        const taskProductId = orderInfo.product_id || '';

        // 清扫价格固定为0（仅返回给前端用于展示与提交，中文注释）
        d.price = 0;

        // 读取参考价：calendar 与 basic（中文注释）
        const currentLabor = Number(d.labor_price || 0);
        let calendarLabor = null; let basicLabor = null; let filledFrom = '';
        if (hotelId && specId && taskProductId) {
          try { // 特殊时段（中文注释）
            const calWhere = {
              hotel_id: hotelId,
              hotel_room_spec_id: specId,
              task_product_id: taskProductId,
              status: '生效',
              start_date: dbCmd.lte(orderDateObj),
              end_date: dbCmd.gte(orderDateObj)
            };
            const calRes = await db.collection('task_product_price_calendar')
              .where(calWhere)
              .orderBy('update_time', 'desc')
              .limit(1)
              .get();
            const calDoc = (calRes.data || [])[0] || null;
            if (calDoc && typeof calDoc.labor_price === 'number') { calendarLabor = Number(calDoc.labor_price); }
          } catch (e) { /* ignore */ }
          try { // 基础价（中文注释）
            const specRes = await db.collection('task_product_spec')
              .where({ hotel_id: hotelId, hotel_room_spec_id: specId, product_id: taskProductId })
              .limit(1)
              .get();
            const specDoc = (specRes.data || [])[0] || null;
            if (specDoc && typeof specDoc.labor_price === 'number') { basicLabor = Number(specDoc.labor_price); }
          } catch (e) { /* ignore */ }
        }

        // 若当前 labor_price 为空/0，则按优先级填充（中文注释）
        if (!(currentLabor > 0)) {
          if (typeof calendarLabor === 'number') { d.labor_price = calendarLabor; filledFrom = 'calendar'; }
          else if (typeof basicLabor === 'number') { d.labor_price = basicLabor; filledFrom = 'basic'; }
          else { d.labor_price = 0; filledFrom = 'custom'; }
        }

        // 标注价格来源：与参考值比对（中文注释）
        const finalLabor = Number(d.labor_price || 0);
        const eq = (a, b) => (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-6);
        if (eq(finalLabor, calendarLabor)) d.price_from = 'calendar';
        else if (eq(finalLabor, basicLabor)) d.price_from = 'basic';
        else if (filledFrom) d.price_from = filledFrom; else d.price_from = 'custom';
      } catch (e) { // 单条异常保护（中文注释）
        try { if (!(Number(d && d.labor_price || 0) > 0)) d.labor_price = 0; d.price = 0; } catch (e2) { }
      }
    }

    // 查询可用清洁员（按酒店所属区域过滤，中文注释）
    const hotelAreaId = hotelInfo && hotelInfo.area_id ? hotelInfo.area_id : '' // 酒店区域ID（中文注释）
    let cleanerAgg = db.collection('cleaner').aggregate() // 聚合起点（中文注释）
    if (hotelAreaId) { // 若有区域ID则过滤（中文注释）
      cleanerAgg = cleanerAgg.match({ area_id: db.command.in([hotelAreaId]) }) // 兼容字段为字符串或数组（中文注释）
    }
    const cleanerListRes = await cleanerAgg
      .lookup({ from: 'person', localField: 'person_id', foreignField: 'person_id', as: 'person_info' })
      .unwind({ path: '$person_info', preserveNullAndEmptyArrays: true })
      .project({ cleaner_id: 1, account: 1, status: 1, type: 1, area_id: 1, daily_room_limit: 1, priority: 1, name: '$person_info.name', phone: '$person_info.phone' })
      .end()

    return { // 返回（中文注释）
      code: 0, // 成功码（中文注释）
      data: { // 数据（中文注释）
        orderInfo, // 订单（中文注释）
        hotelInfo, // 酒店（中文注释）
        roomDetails: roomDetails || [], // 房间明细（含工时价计算，中文注释）
        cleanerList: cleanerListRes.data || [] // 清洁员（中文注释）
      }
    }
  } catch (e) { // 异常（中文注释）
    console.error('[Assign][get_order_room_details] error:', e && e.message, e && e.stack)
    return { code: -1, message: '获取失败：' + e.message }
  }
}

// =============== 分配任务：获取清洁员当日接单统计（包装原 getCleanerDailyStats2） ===============
async function assignGetCleanerDailyStats(event, db, $, dbCmd) { // 获取清洁员统计（中文注释）
  try { // 捕获（中文注释）
    const { order_id } = event // 参数（中文注释）
    if (!order_id) return { code: -1, message: 'order_id 缺失' } // 校验（中文注释）

    // 读取订单以确定日期与酒店区域（中文注释）
    const orderRes = await db.collection('hotel_order').where({ order_id }).get() // 订单（中文注释）
    if (!orderRes.data || orderRes.data.length === 0) return { code: -1, message: '未找到订单信息' } // 校验（中文注释）
    const orderInfo = orderRes.data[0] // 订单（中文注释）

    // 读取酒店以获 area_id（中文注释）
    const hotelRes = await db.collection('hotel').where({ hotel_id: orderInfo.hotel_id }).get() // 酒店（中文注释）
    if (!hotelRes.data || hotelRes.data.length === 0) return { code: -1, message: '未找到酒店信息' } // 校验（中文注释）
    const area_id = (hotelRes.data[0] || {}).area_id // 区域（中文注释）
    if (!area_id) return { code: -1, message: '酒店区域ID未设置' } // 校验（中文注释）

    // 查询全量清洁员并做简单统计：当日接单数（同 getCleanerDailyStats2 思路，中文注释）
    const allCleaners = await db.collection('cleaner').aggregate()
      .lookup({ from: 'person', localField: 'person_id', foreignField: 'person_id', as: 'person_info' })
      .unwind({ path: '$person_info', preserveNullAndEmptyArrays: true })
      .project({ cleaner_id: 1, account: 1, status: 1, type: 1, area_id: 1, daily_room_limit: 1, priority: 1, name: '$person_info.name', phone: '$person_info.phone' })
      .end()

    const cleanersData = (allCleaners.data || []).filter(c => Array.isArray(c.area_id) ? c.area_id.includes(area_id) : c.area_id === area_id)

    // 追加区域优先级：从 cleaner_area_priority 读取（按酒店区域），未设置则为 0（中文注释）
    try {
      const cleanerIds = cleanersData.map(c => c.cleaner_id).filter(Boolean)
      if (cleanerIds.length > 0) {
        const priRes = await db.collection('cleaner_area_priority')
          .where({ area_id, cleaner_id: dbCmd.in(cleanerIds) })
          .field({ cleaner_id: true, priority: true })
          .get()
        const priMap = {}
          ; (priRes.data || []).forEach(p => { priMap[p.cleaner_id] = Number(p.priority) || 0 })
        cleanersData.forEach(c => { c.area_priority = typeof priMap[c.cleaner_id] === 'number' ? priMap[c.cleaner_id] : 0 })
      } else {
        cleanersData.forEach(c => { c.area_priority = 0 })
      }
    } catch (e) {
      cleanersData.forEach(c => { c.area_priority = 0 })
    }

    // 找到同日订单（中文注释）
    const sameDayOrders = await db.collection('hotel_order').where({ order_date: orderInfo.order_date }).get()
    const dailyOrderIds = (sameDayOrders.data || []).map(o => o.order_id)

    const list = [] // 结果（中文注释）
    for (const c of cleanersData) { // 遍历（中文注释）
      const rc = await db.collection('hotel_order_room').where({ cleaner_id: c.cleaner_id, order_id: dbCmd.in(dailyOrderIds) }).count() // 当日房间数（中文注释）
      list.push({ ...c, date_limit_num: rc.total || 0 }) // 合并（中文注释）
    }

    // 排序（中文注释）
    list.sort((a, b) => {
      if ((a.area_priority || 0) !== (b.area_priority || 0)) return (b.area_priority || 0) - (a.area_priority || 0)
      if ((a.priority || 0) !== (b.priority || 0)) return (b.priority || 0) - (a.priority || 0)
      return (a.date_limit_num || 0) - (b.date_limit_num || 0)
    })

    return { code: 0, data: { orderInfo, cleanerList: list } } // 返回（中文注释）
  } catch (e) { // 异常（中文注释）
    console.error('[Assign][get_cleaner_daily_stats] error:', e && e.message, e && e.stack)
    return { code: -1, message: '获取失败：' + e.message }
  }
}

// =============== 分配任务：保存房间分配（包装原 saveRoomAssignments） ===============
async function assignSaveRoomAssignments(event, db, $, dbCmd) { // 保存分配（中文注释）
  try { // 捕获（中文注释）
    const { order_id, roomAssignments, admin_id } = event // 参数（中文注释）
    if (!order_id || !Array.isArray(roomAssignments)) return { code: -1, message: '参数不正确' } // 校验（中文注释）

    // 直接复用已有 saveRoomAssignments 的业务规则：在本函数内部实现关键逻辑的最小集合（中文注释）
    // 为降低耦合，这里不复制全部实现，而是使用事务编排基础更新（若后续要完全一致，可再内联重构，中文注释）

    // 预校验订单存在（中文注释）
    const orderRes = await db.collection('hotel_order').where({ order_id }).get() // 查询订单（中文注释）
    const orderInfo = (orderRes.data || [])[0]
    if (!orderInfo) return { code: -1, message: '未找到订单信息' } // 校验（中文注释）

    // 预校验：清洁员与状态为必填，且状态必须在枚举内（中文注释）
    const allowedStatuses = ['待接单', '待打扫', '已打扫'] // 与 schema.json 对齐（中文注释）
    for (let i = 0; i < roomAssignments.length; i++) { // 遍历（中文注释）
      const r = roomAssignments[i] || {}
      if (!r.cleaner_id) return { code: -1, message: `第${i + 1}行清洁员不能为空` }
      if (!r.status || allowedStatuses.indexOf(r.status) === -1) return { code: -1, message: `第${i + 1}行状态不合法或为空` }
    }

    // 在事务外预读订单的所有房间，以规避事务内 find/get 限制（中文注释）
    const allRoomsPreRes = await db.collection('hotel_order_room').where({ order_id }).get() // 预读（中文注释）
    const allRoomsPre = allRoomsPreRes && allRoomsPreRes.data ? allRoomsPreRes.data : [] // 列表（中文注释）
    // 预构建旧数据索引与清洁员集合（中文注释）
    const prevById = {}
    const cleanerIdSet = new Set()
      ; (allRoomsPre || []).forEach(r => { if (r && r._id) prevById[r._id] = r; if (r && r.cleaner_id) cleanerIdSet.add(r.cleaner_id) })
    // 预读相关清洁员（拿到 _id 与类型，供事务内回滚使用，中文注释）
    let cleanerDocsMap = {}
    if (cleanerIdSet.size > 0) {
      const cleanersRes = await db.collection('cleaner').where({ cleaner_id: dbCmd.in(Array.from(cleanerIdSet)) }).get()
        ; (cleanersRes.data || []).forEach(c => { if (c && c.cleaner_id) cleanerDocsMap[c.cleaner_id] = c })
    }

    const t = await db.startTransaction() // 开启事务（中文注释）
    try { // 事务体（中文注释）
      // 批量更新房间的 cleaner_id/price/labor_price/status（中文注释）
      const allowedStatuses = ['待接单', '待打扫', '已打扫'] // 与 schema.json 对齐（中文注释）
      for (const r of roomAssignments) { // 遍历（中文注释）
        if (!r.room_detail_id) continue // 跳过无效（中文注释）
        const updateData = {} // 更新集（中文注释）
        if (r.cleaner_id) updateData.cleaner_id = r.cleaner_id // 清洁员（中文注释）
        if (r.price != null) updateData.price = Number(r.price) // 价格（中文注释）
        if (r.labor_price != null) updateData.labor_price = Number(r.labor_price) // 工时价（中文注释）
        if (r.status) updateData.status = allowedStatuses.indexOf(r.status) !== -1 ? r.status : '待接单' // 状态校验（中文注释）
        // 若旧状态为“已打扫”且新状态不为“已打扫”，撤销已结算的工时价（仅兼职，中文注释）
        try {
          const prev = prevById[r.room_detail_id]
          if (prev && prev.status === '已打扫' && updateData.status && updateData.status !== '已打扫') {
            const cleanerId = prev.cleaner_id || ''
            const laborAmt = Number(prev.labor_price || 0)
            const cleanerDoc = cleanerId ? cleanerDocsMap[cleanerId] : null
            if (cleanerDoc && cleanerDoc.type === '兼职' && laborAmt > 0) {
              await t.collection('cleaner').doc(cleanerDoc._id).update({ balance: dbCmd.inc(-laborAmt) })
              await t.collection('cleaner_balance_record').add({
                record_id: genId('CBR'),
                hotel_id: orderInfo.hotel_id || '',
                cleaner_id: cleanerId,
                admin_id: admin_id || 'system',
                operater_id: admin_id || '',
                group_id: orderInfo.group_id || '',
                amount: laborAmt,
                type: '扣除',
                remark: `回滚房间状态 订单 ${order_id} 房间 ${prev.room_detail_id || prev._id}`,
                create_time: new Date()
              })
              await t.collection('hotel_order_logs').add({
                order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
                order_id,
                action: '回滚余额',
                desc: `房间(${prev.room_detail_id || prev._id}) 状态由 已打扫 回滚为 ${updateData.status}，扣除清洁员(${cleanerId}) 工时价 ¥${laborAmt}`,
                account_id: admin_id || 'system',
                account_type: 'admin',
                action_time: Date.now()
              })
            }
          }
        } catch (e) { /* 忽略单条回滚失败 */ }
        await t.collection('hotel_order_room').doc(r.room_detail_id).update(updateData) // 提交（中文注释）
      }

      // 简化规则：根据"预读房间 + 本次更新"合并后的状态，判断是否全部已打扫（中文注释）
      let statusTo = '未完成' // 默认（中文注释）
      const updatesMap = {} // room_detail_id => status（中文注释）
      for (const r of roomAssignments) { if (r && r.room_detail_id && r.status) updatesMap[r.room_detail_id] = r.status }
      const mergedStatuses = allRoomsPre.map(r => ({ id: r._id, status: updatesMap[r._id] || r.status })) // 合并（中文注释）
      const totalRooms = mergedStatuses.length // 总数（中文注释）
      const cleanedRooms = mergedStatuses.filter(x => x.status === '已打扫').length // 完成数（中文注释）
      if (totalRooms > 0 && cleanedRooms === totalRooms) statusTo = '已完成' // 全部完成（中文注释）
      await t.collection('hotel_order').doc(orderInfo._id).update({ status: statusTo }) // 更新订单状态（中文注释）

      // 写操作员日志到 hotel_operater_logs（事务内，中文注释）
      try {
        const operaterId = resolveOperaterId(event) || admin_id || ''; // 获取操作员ID（中文注释）
        const now = new Date(); // 当前时间（中文注释）
        await t.collection('hotel_operater_logs').add({ // 写入日志（中文注释）
          logs_id: genId('HLOG'), // 日志ID（中文注释）
          logs_time: now, // 时间戳（中文注释）
          logs_time_str: fmtTimeStr(now), // 时间字符串（中文注释）
          operater_id: operaterId, // 操作员ID（中文注释）
          hotel_id: orderInfo.hotel_id || '', // 酒店ID（中文注释）
          action: '分配清扫任务', // 动作类型（中文注释）
          detail: { // 详细信息（中文注释）
            order_id: order_id, // 订单ID（中文注释）
            total_rooms: totalRooms, // 房间总数（中文注释）
            cleaned_rooms: cleanedRooms, // 已清扫数（中文注释）
            order_status: statusTo, // 订单状态（中文注释）
            assignments: roomAssignments.map(r => ({ // 分配详情（中文注释）
              room_detail_id: r.room_detail_id, // 房间明细ID（中文注释）
              cleaner_id: r.cleaner_id, // 清洁员ID（中文注释）
              status: r.status // 状态（中文注释）
            })),
            remark: `分配清扫任务：${roomAssignments.length}个房间` // 备注（中文注释）
          }
        });
      } catch (logErr) {
        console.warn('[assign_save_room_assignments] 记录操作员日志失败(不影响主流程):', logErr); // 警告（中文注释）
      }

      await t.commit() // 提交（中文注释）
      return { code: 0, message: '保存成功', data: { totalRooms, cleanedRooms, isAllCleaned: cleanedRooms === totalRooms } } // 返回（中文注释）
    } catch (err) { // 事务异常（中文注释）
      try { await t.rollback() } catch (e2) { }
      throw err // 抛出（中文注释）
    }
  } catch (e) { // 总异常（中文注释）
    console.error('[Assign][save_room_assignments] error:', e && e.message, e && e.stack)
    return { code: -1, message: '保存失败：' + e.message }
  }
}

// 工具：格式化时间字符串 yyyy-MM-dd HH:mm:ss（用于写操作员日志）
function fmtTimeStr(d) { try { const pad = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` } catch (e) { return '' } }




// 深度脱敏：将对象中的 password 字段统一替换为 [MASKED]
function maskSensitiveDeep(input) { // 对象或数组深度脱敏（中文注释）
  try { // 捕获异常（中文注释）
    if (input === null || input === undefined) return input; // 空值直接返回（中文注释）
    if (Array.isArray(input)) { // 处理数组（中文注释）
      return input.map(it => maskSensitiveDeep(it)); // 递归处理每个元素（中文注释）
    }
    if (typeof input === 'object') { // 处理对象（中文注释）
      const out = {}; // 新对象（中文注释）
      Object.keys(input).forEach(k => { // 遍历键（中文注释）
        if (String(k).toLowerCase() === 'password') { // 命中密码字段（中文注释）
          out[k] = '[MASKED]'; // 替换为脱敏占位（中文注释）
        } else { // 非密码字段（中文注释）
          out[k] = maskSensitiveDeep(input[k]); // 递归处理子对象（中文注释）
        }
      });
      return out; // 返回新对象（中文注释）
    }
    return input; // 基础类型直接返回（中文注释）
  } catch (e) { // 异常（中文注释）
    return input; // 失败时返回原值（中文注释）
  }
}

// 从入参提取操作员ID（兼容不同字段）
function resolveOperaterId(event) { // 解析操作员ID（中文注释）
  try { // 捕获（中文注释）
    return event.operater_id || event.admin_id || ''; // 优先取 operater_id，其次 admin_id（中文注释）
  } catch (e) { return '' } // 异常返回空（中文注释）
}

// 事务内写操作员日志：与业务变更同事务提交/回滚
async function addOperaterLogInTrans(t, hotel_id, operater_id, action, detail) { // 事务写日志（中文注释）
  const now = new Date(); // 当前时间（中文注释）
  const timeStr = fmtTimeStr(now); // 时间字符串（中文注释）
  await t.collection('hotel_operater_logs').add({ // 写日志集合（中文注释）
    logs_id: genId('HLOG'), // 日志ID（中文注释）
    logs_time: now, // 时间（中文注释）
    logs_time_str: timeStr, // 时间字符串（中文注释）
    operater_id: operater_id || '', // 操作员ID（中文注释）
    hotel_id: hotel_id || '', // 酒店ID（中文注释）
    action, // 动作（中文注释）
    detail: detail || {} // 详情（中文注释）
  });
}

// 房型列表：按酒店读取 hotel_room_spec，关联 hotel 获取酒店名称
async function listHotelRoomSpecs(event, db, $, dbCmd) { // 房型规格列表（用于房型定价页）
  const { hotel_id, page = 1, pageSize = 20 } = event; // 参数：酒店、分页
  const skip = (Number(page) - 1) * Number(pageSize); // 计算跳过数量

  try { // 捕获异常
    // 统计总数
    const totalRes = await db.collection('hotel_room_spec').where({ hotel_id }).count(); // 计数
    const total = totalRes.total || 0; // 总数

    // 聚合读取并外联 hotel 表取酒店名称
    const agg = await db.collection('hotel_room_spec') // 集合：hotel_room_spec
      .aggregate() // 聚合
      .match({ hotel_id }) // 条件：当前酒店
      .lookup({ from: 'hotel', localField: 'hotel_id', foreignField: 'hotel_id', as: 'hotel_info' }) // 外联酒店
      .project({ // 字段筛选
        hotel_spec_id: 1, // 规格ID
        hotel_spec_name: 1, // 房型名称
        area: 1, // 面积
        beds_num: 1, // 床数
        sort_order: 1, // 排序
        hotel_id: 1, // 酒店ID
        hotel_name: $.arrayElemAt(['$hotel_info.name', 0]) // 酒店名称
      })
      .sort({ sort_order: 1, hotel_spec_name: 1 }) // 排序：按 sort_order 升序，再按名称升序
      .skip(skip) // 跳过
      .limit(Number(pageSize)) // 限制
      .end(); // 执行

    return { // 返回成功
      code: 0, // 成功码
      message: 'ok', // 信息
      data: { // 数据
        list: agg.data || [], // 列表
        total, // 总数
        page: Number(page), // 当前页
        pageSize: Number(pageSize) // 页大小
      }
    };
  } catch (e) { // 异常
    console.error('[RoomSpec][list] error:', e && e.message, e && e.stack); // 打印错误
    return { code: -1, message: '查询失败：' + e.message }; // 返回错误
  }
}

// 读取某酒店自定义房型的清扫任务工时价列表（左表：task_product，右表：task_product_spec 按 hotel_id+hotel_room_spec_id 过滤）
async function listRoomSpecPricing(event, db, $, dbCmd) { // 价格读取
  const { hotel_id, hotel_room_spec_id } = event; // 参数：酒店、自定义房型
  if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验酒店
  if (!hotel_room_spec_id) return { code: -1, message: 'hotel_room_spec_id 缺失' }; // 校验房型

  try { // 捕获异常
    // 读取所有清扫任务（task_product）
    const prodRes = await db.collection('task_product').field({ product_id: true, product_name: true, subtitle: true }).get(); // 查询任务
    const products = prodRes.data || []; // 列表
    const productIds = products.map(p => p.product_id).filter(Boolean); // 任务ID集合

    // 读取已设置的房型工时价（task_product_spec）
    const specRes = await db.collection('task_product_spec')
      .where({ hotel_id, hotel_room_spec_id, product_id: db.command.in(productIds.length ? productIds : ['__none__']) })
      .field({ product_id: true, labor_price: true, update_time: true })
      .get();
    const specList = specRes.data || []; // 结果集
    const pid2spec = {}; // 建立索引
    specList.forEach(s => { pid2spec[s.product_id] = s; }); // 映射

    // 组合返回列表
    const rows = products.map(p => ({
      product_id: p.product_id, // 任务ID
      product_name: p.product_name, // 任务名称
      subtitle: p.subtitle || '', // 小标题
      labor_price: (pid2spec[p.product_id] && typeof pid2spec[p.product_id].labor_price === 'number') ? pid2spec[p.product_id].labor_price : 0, // 工时价
      update_time: pid2spec[p.product_id] && pid2spec[p.product_id].update_time || null // 最近更新时间
    }));

    return { code: 0, message: 'ok', data: { list: rows, total: rows.length } }; // 成功
  } catch (e) { // 异常
    console.error('[RoomSpecPricing][list] error:', e && e.message, e && e.stack);
    return { code: -1, message: '查询失败：' + e.message };
  }
}

// 批量保存某酒店自定义房型与清扫任务的工时价（存在则更新，不存在则新增），并写入操作员日志
async function saveRoomSpecPricing(event, db, $, dbCmd) { // 保存
  const { hotel_id, hotel_room_spec_id, items, operater_id } = event; // 参数
  if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验
  if (!hotel_room_spec_id) return { code: -1, message: 'hotel_room_spec_id 缺失' }; // 校验
  if (!Array.isArray(items)) return { code: -1, message: 'items 必须为数组' }; // 校验

  try { // 捕获
    const col = db.collection('task_product_spec'); // 集合
    const now = new Date(); // 时间
    let upserted = 0, updated = 0; // 统计
    const changes = []; // 记录变更明细用于日志

    for (const it of items) { // 遍历
      if (!it || !it.product_id) continue; // 跳过无效
      const laborRaw = it.labor_price; // 原值
      let labor = Number(laborRaw); // 转数值
      if (!(labor >= 0)) labor = 0; // 非负
      labor = Math.min(10000, Math.round(labor * 100) / 100); // 两位小数且不超过上限
      const pid = it.product_id; // 任务ID

      // 查询是否已存在对应记录
      const exist = await col.where({ hotel_id, hotel_room_spec_id, product_id: pid }).get(); // 查询
      if (exist.data && exist.data[0]) { // 已存在 → 更新 labor_price
        const doc = exist.data[0]; // 文档
        const beforeLabor = typeof doc.labor_price === 'number' ? doc.labor_price : null; // 之前
        await col.doc(doc._id).update({ labor_price: labor, update_time: now }); // 更新
        updated++;
        changes.push({ product_id: pid, before: beforeLabor, after: labor }); // 记录明细
      } else { // 不存在 → 新增（补足必填字段）
        const specId = genId('TPSPEC'); // 生成规格ID
        await col.add({
          spec_id: specId, // 规格ID
          product_id: pid, // 任务ID
          price: 0, // 兼容旧必填：默认0（如有业务价另行维护）
          labor_price: labor, // 工时价
          hotel_id, // 酒店ID
          hotel_room_spec_id, // 酒店自定义房型ID
          update_time: now // 更新时间
        });
        upserted++;
        changes.push({ product_id: pid, before: null, after: labor }); // 记录明细
      }
    }

    // 写操作员日志（合并一条日志，便于审计）
    try {
      const logsCol = db.collection('hotel_operater_logs');
      const logsId = genId('HLOG');
      const timeStr = fmtTimeStr(now);
      await logsCol.add({
        logs_id: logsId,
        logs_time: now,
        logs_time_str: timeStr,
        operater_id: operater_id || '',
        hotel_id,
        action: '系统设置', // 采用已有枚举项
        detail: {
          remark: `房型定价：hotel_room_spec_id=${hotel_room_spec_id}`,
          before: changes.map(c => ({ product_id: c.product_id, labor_price: c.before })),
          after: changes.map(c => ({ product_id: c.product_id, labor_price: c.after }))
        }
      });
    } catch (e) {
      console.warn('[RoomSpecPricing][logs] 写入操作日志失败：', e && e.message);
    }

    return { code: 0, message: '保存成功', data: { updated, upserted } }; // 返回
  } catch (e) { // 异常
    console.error('[RoomSpecPricing][save] error:', e && e.message, e && e.stack);
    return { code: -1, message: '保存失败：' + e.message };
  }
}

// 读取任务与特殊时段价格记录（按酒店+房型过滤）
async function listRoomSpecSpecialPricing(event, db, $, dbCmd) { // 读取（日历）
  const { hotel_id, hotel_room_spec_id } = event; // 参数
  if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验
  if (!hotel_room_spec_id) return { code: -1, message: 'hotel_room_spec_id 缺失' }; // 校验

  try { // 捕获
    // 任务列表
    const prodRes = await db.collection('task_product').field({ product_id: true, product_name: true, subtitle: true }).get(); // 查询
    const tasks = prodRes.data || []; // 列表

    // 日历记录：联查任务名，按开始/结束排序
    const recAgg = await db.collection('task_product_price_calendar')
      .aggregate()
      .match({ hotel_id, hotel_room_spec_id })
      .lookup({ from: 'task_product', localField: 'task_product_id', foreignField: 'product_id', as: 'tp' })
      .project({
        _id: 1,
        hotel_id: 1,
        hotel_room_spec_id: 1,
        task_product_id: 1,
        start_date: 1,
        end_date: 1,
        price_type: 1,
        price: 1,
        labor_price: 1,
        remark: 1,
        status: 1,
        update_time: 1,
        product_name: $.arrayElemAt(['$tp.product_name', 0])
      })
      .sort({ start_date: 1, end_date: 1 })
      .end();

    return { code: 0, message: 'ok', data: { tasks, records: recAgg.data || [] } };
  } catch (e) {
    console.error('[SpecialPricing][list] error:', e && e.message, e && e.stack);
    return { code: -1, message: '查询失败：' + e.message };
  }
}

// 保存一组特殊时段（price 固定保存为 0，只维护 labor_price），并写日志
async function saveRoomSpecSpecialPricingGroup(event, db, $, dbCmd) { // 保存组
  const { hotel_id, hotel_room_spec_id, start_date, end_date, price_type, items, operater_id } = event; // 参数
  if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' };
  if (!hotel_room_spec_id) return { code: -1, message: 'hotel_room_spec_id 缺失' };
  if (!start_date || !end_date) return { code: -1, message: '开始/结束日期必填' };
  if (!Array.isArray(items) || items.length === 0) return { code: -1, message: '明细为空' };

  try {
    // 先在事务外做完全重叠校验，避免事务下不支持 find 的限制
    const overlapCheck = await db.collection('task_product_price_calendar')
      .where({ hotel_id, hotel_room_spec_id, start_date, end_date })
      .limit(1)
      .get();
    if ((overlapCheck.data || []).length > 0) {
      return { code: -1, message: '已存在完全重叠的时段，请调整时间' };
    }

    // 非事务保存，兼容阿里云事务限制
    const now = new Date();
    const col = db.collection('task_product_price_calendar');
    const changes = [];

    for (const it of items) {
      if (!it || !it.product_id) continue;
      const pid = it.product_id;
      let labor = Number(it.labor_price); if (!(labor >= 0)) labor = 0; labor = Math.min(10000, Math.round(labor * 100) / 100);
      const remark = (typeof it.remark === 'string') ? it.remark : '';

      const existRes = await col.where({ hotel_id, hotel_room_spec_id, task_product_id: pid, start_date, end_date }).limit(1).get();
      const exist = (existRes.data || [])[0] || null;
      if (exist && exist._id) {
        const before = { labor_price: exist.labor_price, remark: exist.remark };
        await col.doc(exist._id).update({ price: 0, labor_price: labor, remark, price_type: price_type || '节假日', update_time: now });
        changes.push({ product_id: pid, before, after: { labor_price: labor, remark } });
      } else {
        await col.add({
          task_product_id: pid,
          hotel_id,
          hotel_room_spec_id,
          start_date,
          end_date,
          price_type: price_type || '节假日',
          price: 0,
          labor_price: labor,
          remark,
          status: '生效',
          create_time: now,
          update_time: now
        });
        changes.push({ product_id: pid, before: null, after: { labor_price: labor, remark } });
      }
    }

    // 写日志（非事务）
    try {
      const logsCol = db.collection('hotel_operater_logs');
      await logsCol.add({
        logs_id: genId('HLOG'),
        logs_time: now,
        logs_time_str: fmtTimeStr(now),
        operater_id: operater_id || '',
        hotel_id,
        action: '任务特殊定价',
        detail: {
          group: { start_date, end_date, price_type: price_type || '节假日' },
          before: changes.map(c => ({ product_id: c.product_id, labor_price: c.before && c.before.labor_price, remark: c.before && c.before.remark })),
          after: changes.map(c => ({ product_id: c.product_id, labor_price: c.after && c.after.labor_price, remark: c.after && c.after.remark })),
          remark: `hotel_room_spec_id=${hotel_room_spec_id}`
        }
      });
    } catch (e) { console.warn('[SpecialPricing][logs] failed:', e && e.message); }

    return { code: 0, message: '保存成功' };
  } catch (e) {
    console.error('[SpecialPricing][saveGroup] error:', e && e.message, e && e.stack);
    return { code: -1, message: '保存失败：' + e.message };
  }
}

// 删除一组（按 _id 数组物理删除）
async function deleteRoomSpecSpecialPricingGroup(event, db, $, dbCmd) { // 删除组
  const { hotel_id, ids = [], operater_id } = event; // 参数
  if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' };
  if (!Array.isArray(ids) || ids.length === 0) return { code: -1, message: 'ids 为空' };

  try {
    // 非事务查询与删除，兼容阿里云事务限制
    const beforeRes = await db.collection('task_product_price_calendar').where({ _id: dbCmd.in(ids) }).get();
    const beforeDocs = beforeRes.data || [];
    const delRes = await db.collection('task_product_price_calendar').where({ _id: dbCmd.in(ids) }).remove();
    // 写日志（非事务）
    try {
      const now = new Date();
      await db.collection('hotel_operater_logs').add({
        logs_id: genId('HLOG'),
        logs_time: now,
        logs_time_str: fmtTimeStr(now),
        operater_id: operater_id || '',
        hotel_id,
        action: '任务特殊定价',
        detail: { before: beforeDocs, after: null, remark: `delete ${ids.length} items` }
      });
    } catch (e) { console.warn('[SpecialPricing][delete logs] failed:', e && e.message); }
    return { code: 0, message: '删除成功', data: { deleted: delRes.deleted || 0 } };
  } catch (e) {
    console.error('[SpecialPricing][deleteGroup] error:', e && e.message, e && e.stack);
    return { code: -1, message: '删除失败：' + e.message };
  }
}

// ============ 订单管理：区域/列表/详情 ============
// 区域列表（供筛选）
async function orderGetAreaList(event, db, $, dbCmd) { // 订单页：读取区域列表（中文注释）
  try { // 捕获异常（中文注释）
    const res = await db.collection('cleaning_area') // 区域集合（中文注释）
      .field({ area_id: true, name: true }) // 仅返回必要字段（中文注释）
      .orderBy('name', 'asc') // 名称升序（中文注释）
      .get(); // 执行（中文注释）
    return { code: 0, message: 'ok', data: res.data || [] }; // 返回成功（中文注释）
  } catch (e) { // 异常（中文注释）
    return { code: -1, message: '获取区域列表失败：' + e.message }; // 返回错误（中文注释）
  }
}

// 工具：解析日期字符串范围（yyyy-MM-dd）为可用于对比的字符串范围
function normalizeDateStrRange(startStr, endStr) { // 规范日期字符串范围（中文注释）
  try { // 捕获（中文注释）
    if (!startStr || !endStr) return null; // 缺失直接返回空（中文注释）
    const s = new Date(startStr); // 解析开始（中文注释）
    const e = new Date(endStr); // 解析结束（中文注释）
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return null; // 无效（中文注释）
    const pad = n => String(n).padStart(2, '0'); // 补零（中文注释）
    const sOut = `${s.getFullYear()}-${pad(s.getMonth() + 1)}-${pad(s.getDate())}`; // 格式化开始（中文注释）
    const eOut = `${e.getFullYear()}-${pad(e.getMonth() + 1)}-${pad(e.getDate())}`; // 格式化结束（中文注释）
    return [sOut, eOut]; // 返回（中文注释）
  } catch (e) { return null } // 异常返回空（中文注释）
}

// 订单列表（按 hotel_id 过滤，支持条件与分页）
async function orderGetList(event, db, $, dbCmd) { // 订单页：获取订单列表（中文注释）
  try { // 捕获（中文注释）
    const { // 读取参数（中文注释）
      hotel_id, // 酒店ID（中文注释）
      s_hotel_name = '', // 酒店名称（模糊，中文注释）
      s_order_id = '', // 订单编号（模糊，中文注释）
      s_area_id = '', // 区域ID（中文注释）
      s_order_status = [], // 状态数组（中文注释）
      s_order_date = [], // 时间戳范围（中文注释）
      s_order_date_str = [], // 日期字符串范围（中文注释）
      page = 1, // 页码（中文注释）
      pageSize = 20 // 页大小（中文注释）
    } = event;

    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验酒店（中文注释）

    const skip = (Number(page) - 1) * Number(pageSize); // 计算跳过（中文注释）

    // 基础匹配条件（限定酒店）
    const match = { hotel_id }; // 仅当前酒店订单（中文注释）

    // 订单编号模糊
    if (s_order_id) { match.order_id = new RegExp(s_order_id, 'i'); } // 模糊（中文注释）

    // 日期条件：优先使用字符串范围，其次时间戳（保留兼容）（中文注释）
    if (Array.isArray(s_order_date_str) && s_order_date_str.length === 2) { // 字符串范围（中文注释）
      const [a, b] = normalizeDateStrRange(s_order_date_str[0], s_order_date_str[1]) || [];
      if (a && b) { match.order_date_str = dbCmd.and([dbCmd.gte(a), dbCmd.lte(b)]); } // between（中文注释）
    } else if (Array.isArray(s_order_date) && s_order_date.length === 2) { // 时间戳范围（中文注释）
      const st = typeof s_order_date[0] === 'number' ? s_order_date[0] : Number(s_order_date[0]); // 开始（中文注释）
      const et = typeof s_order_date[1] === 'number' ? s_order_date[1] : Number(s_order_date[1]); // 结束（中文注释）
      if (st && et) { match.order_date = dbCmd.and([dbCmd.gte(st), dbCmd.lte(et)]); } // between（中文注释）
    }

    // 状态过滤
    if (Array.isArray(s_order_status) && s_order_status.length > 0) { match.status = dbCmd.in(s_order_status); } // in（中文注释）

    // 统计总数（含联表过滤项）
    const countAgg = await db.collection('hotel_order') // 集合（中文注释）
      .aggregate() // 聚合（中文注释）
      .match(match) // 基础匹配（中文注释）
      .lookup({ from: 'hotel', localField: 'hotel_id', foreignField: 'hotel_id', as: 'hotel_info' }) // 联表酒店（中文注释）
      .lookup({ from: 'cleaning_area', localField: 'hotel_info.area_id', foreignField: 'area_id', as: 'area_info' }) // 联表区域（中文注释）
      .match(s_hotel_name ? { 'hotel_info.name': new RegExp(s_hotel_name, 'i') } : {}) // 酒店名筛选（中文注释）
      .match(s_area_id ? { 'area_info.area_id': s_area_id } : {}) // 区域筛选（中文注释）
      .count('total') // 计数（中文注释）
      .end(); // 执行（中文注释）
    const total = (countAgg.data && countAgg.data[0] && countAgg.data[0].total) || 0; // 总数（中文注释）

    // 列表查询
    const listAgg = await db.collection('hotel_order') // 集合（中文注释）
      .aggregate() // 聚合（中文注释）
      .match(match) // 条件（中文注释）
      .lookup({ from: 'hotel', localField: 'hotel_id', foreignField: 'hotel_id', as: 'hotel_info' }) // 联表（中文注释）
      .lookup({ from: 'cleaning_area', localField: 'hotel_info.area_id', foreignField: 'area_id', as: 'area_info' }) // 区域（中文注释）
      .lookup({ from: 'task_product', localField: 'product_id', foreignField: 'product_id', as: 'product_info' }) // 商品（中文注释）
      .project({ // 字段（中文注释）
        _id: 1, // 内部ID（中文注释）
        order_id: 1, // 订单号（中文注释）
        status: 1, // 状态（中文注释）
        order_date: 1, // 订单日期（中文注释）
        create_time: 1, // 创建时间（中文注释）
        total_price: 1, // 总价（中文注释）
        total_labor_price: 1, // 用工总价（中文注释）
        hotel_info: $.arrayElemAt(['$hotel_info', 0]), // 酒店信息（中文注释）
        area_info: $.arrayElemAt(['$area_info', 0]), // 区域信息（中文注释）
        product_info: $.arrayElemAt(['$product_info', 0]) // 商品信息（中文注释）
      })
      .match(s_hotel_name ? { 'hotel_info.name': new RegExp(s_hotel_name, 'i') } : {}) // 酒店筛选（中文注释）
      .match(s_area_id ? { 'area_info.area_id': s_area_id } : {}) // 区域筛选（中文注释）
      .sort({ create_time: -1 }) // 倒序（中文注释）
      .skip(skip) // 跳过（中文注释）
      .limit(Number(pageSize)) // 限制（中文注释）
      .end(); // 执行（中文注释）

    // 调试：打印第一条数据的 total_labor_price（中文注释）
    try {
      if (listAgg.data && listAgg.data.length > 0) {
        console.log('[orderGetList] 第一条数据 total_labor_price:', listAgg.data[0].total_labor_price);
        console.log('[orderGetList] 第一条完整数据:', JSON.stringify(listAgg.data[0]));
      }
    } catch (e) { }

    return { // 返回成功（中文注释）
      code: 0, // 成功码（中文注释）
      message: 'ok', // 信息（中文注释）
      data: listAgg.data || [], // 列表（中文注释）
      total // 总数（中文注释）
    };
  } catch (e) { // 异常（中文注释）
    console.error('[Order][list] error:', e && e.message, e && e.stack); // 打印（中文注释）
    return { code: -1, message: '查询失败：' + e.message }; // 返回（中文注释）
  }
}

// 订单详情（按 order_id）
async function orderGetDetail(event, db, $, dbCmd) { // 订单页：订单详情（中文注释）
  try { // 捕获（中文注释）
    const { order_id } = event; // 读取参数（中文注释）
    if (!order_id) return { code: -1, message: 'order_id 缺失' }; // 校验（中文注释）

    const agg = await db.collection('hotel_order') // 集合（中文注释）
      .aggregate() // 聚合（中文注释）
      .match({ order_id }) // 匹配（中文注释）
      .lookup({ from: 'task_product', localField: 'product_id', foreignField: 'product_id', as: 'product_info' }) // 商品（中文注释）
      .lookup({ from: 'hotel', localField: 'hotel_id', foreignField: 'hotel_id', as: 'hotel_info' }) // 酒店（中文注释）
      .project({ // 字段（中文注释）
        _id: 1, // 内部ID（中文注释）
        order_id: 1, // 订单号（中文注释）
        status: 1, // 状态（中文注释）
        total_price: 1, // 总价（中文注释）
        remark: 1, // 备注（中文注释）
        create_time: 1, // 创建时间（中文注释）
        order_date: 1, // 订单日期（中文注释）
        complete_time: 1, // 完成时间（中文注释）
        cancel_time: 1, // 取消时间（中文注释）
        product_info: $.arrayElemAt(['$product_info', 0]), // 商品信息（中文注释）
        hotel_info: $.arrayElemAt(['$hotel_info', 0]) // 酒店信息（中文注释）
      })
      .end(); // 执行（中文注释）

    const order = (agg.data || [])[0]; // 取首条（中文注释）
    if (!order) return { code: -1, message: '订单不存在' }; // 不存在（中文注释）

    // 追加区域与市场人员信息（与旧逻辑一致）（中文注释）
    try { // 捕获（中文注释）
      const areaId = order && order.hotel_info && order.hotel_info.area_id; // 区域ID（中文注释）
      if (areaId) { // 有区域（中文注释）
        const aRes = await db.collection('cleaning_area').where({ area_id: areaId }).get(); // 查询（中文注释）
        order.area_info = (aRes.data || [])[0] || null; // 附加（中文注释）
      }
    } catch (e) { }
    try { // 捕获（中文注释）
      const mId = order && order.hotel_info && order.hotel_info.marketer_id; // 市场人员ID（中文注释）
      if (mId) { // 有ID（中文注释）
        const pRes = await db.collection('person').where({ person_id: mId }).get(); // 查询（中文注释）
        order.marketer_info = (pRes.data || [])[0] || null; // 附加（中文注释）
      }
    } catch (e) { }

    return { code: 0, message: 'ok', data: order }; // 返回（中文注释）
  } catch (e) { // 异常（中文注释）
    console.error('[Order][detail] error:', e && e.message, e && e.stack); // 打印（中文注释）
    return { code: -1, message: '获取失败：' + e.message }; // 返回（中文注释）
  }
}

// 订单日志（复制 getOrderDetail.logs 逻辑，中文注释）
async function orderGetLogs(event, db, $, dbCmd) { // 获取日志（中文注释）
  try { // 捕获（中文注释）
    const { order_id } = event; // 参数（中文注释）
    if (!order_id) return { code: -1, message: 'order_id 缺失' } // 校验（中文注释）

    const logsResult = await db.collection('hotel_order_logs')
      .aggregate()
      .match({ order_id })
      .sort({ action_time: -1 })
      .lookup({ from: 'admin', localField: 'account_id', foreignField: 'admin_id', as: 'admin_info' })
      .lookup({ from: 'cleaner', localField: 'account_id', foreignField: 'cleaner_id', as: 'cleaner_info' })
      .lookup({ from: 'hotel', localField: 'account_id', foreignField: 'hotel_id', as: 'hotel_info' })
      .lookup({ // 追加人员以便 cleaner 展示姓名（中文注释）
        from: 'person',
        let: { cleaner_info: $.arrayElemAt(['$cleaner_info', 0]) },
        pipeline: [{ $match: { $expr: { $eq: ['$person_id', '$$cleaner_info.person_id'] } } }],
        as: 'person_info'
      })
      .end();

    // 清洗 person_info 到 cleaner_info（中文注释）
    const logs = (logsResult.data || []).map(log => {
      try {
        if (log.account_type === 'cleaner' && log.cleaner_info && log.cleaner_info[0]) {
          const cleaner = log.cleaner_info[0]
          const person = (log.person_info && log.person_info[0]) || null
          if (person) cleaner.person_info = person
        }
      } catch (e) { }
      return log
    })

    return { code: 0, message: 'ok', data: logs } // 返回（中文注释）
  } catch (e) { // 异常（中文注释）
    console.error('[Order][logs] error:', e && e.message, e && e.stack)
    return { code: -1, message: '获取失败：' + e.message } // 返回（中文注释）
  }
}

// 回滚订单状态（复制 getOrderDetail.rollback_status 逻辑，中文注释）
async function orderRollbackStatus(event, db, $, dbCmd) { // 回滚状态（中文注释）
  try { // 捕获（中文注释）
    const { order_id, rollback_status, account_id, account_type } = event // 参数（中文注释）
    if (!order_id) return { code: -1, message: 'order_id 缺失' }
    if (!rollback_status) return { code: -1, message: '回滚状态不能为空' }
    if (!account_id || !account_type) return { code: -1, message: '操作人信息不完整' }

    const valid = ['待确认', '未完成', '已完成', '已取消']
    if (valid.indexOf(rollback_status) === -1) return { code: -1, message: '无效的订单状态' }

    // 读取当前订单（中文注释）
    const orderRes = await db.collection('hotel_order').where({ order_id }).get()
    const current = (orderRes.data || [])[0]
    if (!current) return { code: -1, message: '订单不存在' }
    const oldStatus = current.status

    const t = await db.startTransaction()
    try {
      // 更新状态与时间字段（中文注释）
      const timeUpdate = {}
      const now = Date.now()
      if (rollback_status === '已完成') timeUpdate.complete_time = now
      if (rollback_status === '已取消') timeUpdate.cancel_time = now
      await t.collection('hotel_order').doc(current._id).update({ status: rollback_status, ...timeUpdate })

      // 写入操作日志（中文注释）
      await t.collection('hotel_order_logs').add({
        order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        order_id,
        action: '回滚状态',
        desc: `订单状态从 "${oldStatus}" 回滚至 "${rollback_status}"`,
        account_id,
        account_type,
        action_time: Date.now()
      })

      // 若从“已完成”回滚到其它状态，需要撤销已完成时对清洁员产生的余额入账（中文注释）
      if (oldStatus === '已完成' && rollback_status !== '已完成') { // 判断是否需要撤销（中文注释）
        try { // 捕获撤销过程异常（中文注释）
          // 读取该订单的房间明细，用于计算各清洁员在该订单下的入账金额（通常为 labor_price）（中文注释）
          const roomRes = await t.collection('hotel_order_room').where({ order_id }).get() // 查询房间明细（中文注释）
          const rooms = roomRes && roomRes.data ? roomRes.data : [] // 结果数组（中文注释）
          // 汇总：cleaner_id => 累计金额（中文注释）
          const cleanerAmountMap = {} // 累计映射（中文注释）
          rooms.forEach(r => { // 遍历房间（中文注释）
            const cid = r && r.cleaner_id // 清洁员ID（中文注释）
            const amt = Number(r && r.labor_price) || 0 // 劳务价（中文注释）
            if (!cid || !(amt > 0)) return // 无清洁员或无金额则跳过（中文注释）
            cleanerAmountMap[cid] = (cleanerAmountMap[cid] || 0) + amt // 累加（中文注释）
          })

          // 遍历每个清洁员，若曾入账则执行冲销：新增“扣除”流水并回退余额（中文注释）
          for (const cleanerId of Object.keys(cleanerAmountMap)) { // 遍历映射键（中文注释）
            const needDeduct = Number(cleanerAmountMap[cleanerId] || 0) // 需要扣除金额（中文注释）
            if (!(needDeduct > 0)) continue // 无需扣除跳过（中文注释）

            // 防重：仅当存在与本订单相关的“增加”记录时才执行撤销，避免误扣（中文注释）
            const incCount = await t.collection('cleaner_balance_record')
              .where({ cleaner_id: cleanerId, type: '增加', remark: $.regExp({ regexp: order_id, options: 'i' }) })
              .count() // 统计历史入账（中文注释）
            if (!incCount || (incCount.total || 0) === 0) continue // 未找到入账记录则不扣（中文注释）

            // 读取清洁员当前余额（中文注释）
            const cRes = await t.collection('cleaner').where({ cleaner_id: cleanerId }).get() // 查询清洁员（中文注释）
            const cDoc = (cRes.data || [])[0] // 文档（中文注释）
            if (!cDoc) continue // 不存在则跳过（中文注释）
            const currentBalance = Number(cDoc.balance || 0) // 当前余额（中文注释）
            const newBalance = currentBalance - needDeduct // 回退后的余额（中文注释）

            // 更新清洁员余额（中文注释）
            await t.collection('cleaner').doc(cDoc._id).update({ balance: newBalance })

            // 写入余额扣除流水（中文注释）
            await t.collection('cleaner_balance_record').add({
              record_id: genId('CBR'), // 记录ID（中文注释）
              cleaner_id: cleanerId, // 清洁员ID（中文注释）
              amount: needDeduct, // 扣除金额（中文注释）
              type: '扣除', // 类型（中文注释）
              remark: `回滚订单 ${order_id} 撤销已完成入账`, // 备注（中文注释）
              create_time: Date.now(), // 时间（中文注释）
              operater_id: account_id || '', // 操作人（中文注释）
              account_type: account_type || 'operater' // 操作人类型（中文注释）
            })

            // 附加一条订单日志，说明对清洁员余额进行了回退（中文注释）
            await t.collection('hotel_order_logs').add({
              order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
              order_id, // 订单ID（中文注释）
              action: '回滚余额', // 动作（中文注释）
              desc: `撤销清洁员(${cleanerId}) 入账 ¥${needDeduct.toFixed(2)}`, // 描述（中文注释）
              account_id, // 操作人（中文注释）
              account_type, // 类型（中文注释）
              action_time: Date.now() // 时间（中文注释）
            })
          }
        } catch (reErr) { // 捕获内部错误（中文注释）
          // 抛出以便外层事务回滚（中文注释）
          throw reErr
        }
      }

      await t.commit()
      return { code: 0, message: 'success', data: { old_status: oldStatus, new_status: rollback_status } }
    } catch (e) {
      try { await t.rollback() } catch (e2) { }
      throw e
    }
  } catch (e) {
    console.error('[Order][rollback] error:', e && e.message, e && e.stack)
    return { code: -1, message: '操作失败：' + e.message }
  }
}

// ============ 系统设置：自动审核清洁任务（hotel.auto_shenhe_clean） ============
// 读取 auto_shenhe_clean 值（默认 false）
async function getAutoShenheClean(event, db) { // 获取开关（中文注释）
  try { // 捕获（中文注释）
    const { hotel_id } = event; // 读取参数（中文注释）
    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验（中文注释）
    const res = await db.collection('hotel').where({ hotel_id }).field({ auto_shenhe_clean: true }).get(); // 查询（中文注释）
    const doc = (res.data || [])[0] || {}; // 文档（中文注释）
    const v = !!doc.auto_shenhe_clean; // 归一化为布尔（中文注释）
    return { code: 0, message: 'ok', data: { auto_shenhe_clean: v } }; // 返回（中文注释）
  } catch (e) { // 异常（中文注释）
    return { code: -1, message: '获取失败：' + e.message }; // 返回（中文注释）
  }
}

// 更新 auto_shenhe_clean 值并写操作员日志
async function updateAutoShenheClean(event, db) { // 更新开关（中文注释）
  const { hotel_id } = event; // 参数（中文注释）
  if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验（中文注释）
  // 解析布尔：支持 boolean 与字符串 'true'/'false'
  let raw = event.value; // 原始值（中文注释）
  let nextVal = (typeof raw === 'boolean') ? raw : (String(raw) === 'true'); // 归一化（中文注释）
  try { // 捕获（中文注释）
    // 调试：输入参数与解析结果（中文注释）
    try { console.log('[AutoAudit][update] input:', { hotel_id, raw, nextVal, type: typeof raw, operater: resolveOperaterId(event) || '' }) } catch (e) { }
    // 事务外读取旧值与 _id（中文注释）
    const pre = await db.collection('hotel').where({ hotel_id }).field({ _id: true, auto_shenhe_clean: true }).get(); // 查询（中文注释）
    const doc = (pre.data || [])[0]; // 文档（中文注释）
    if (!doc || !doc._id) return { code: -1, message: '未找到酒店' }; // 不存在（中文注释）
    const beforeVal = !!doc.auto_shenhe_clean; // 之前值（中文注释）
    // 调试：打印查询结果（中文注释）
    try { console.log('[AutoAudit][update] pre:', { found: (pre.data || []).length, docId: doc._id, beforeVal }) } catch (e) { }
    // 更新（中文注释）
    const updRes = await db.collection('hotel').doc(doc._id).update({ auto_shenhe_clean: nextVal }); // 提交（中文注释）
    try { console.log('[AutoAudit][update] updateRes:', updRes) } catch (e) { }
    // 再次读取校验（中文注释）
    const verify = await db.collection('hotel').where({ hotel_id }).field({ auto_shenhe_clean: true }).get(); // 验证读取（中文注释）
    const afterDoc = (verify.data || [])[0] || {}; // 文档（中文注释）
    const afterVal = !!afterDoc.auto_shenhe_clean; // 之后值（中文注释）
    try { console.log('[AutoAudit][update] verify after:', { afterVal }) } catch (e) { }
    // 写入操作员日志（非事务）（中文注释）
    try { // 捕获日志异常（中文注释）
      const now = new Date(); // 时间（中文注释）
      await db.collection('hotel_operater_logs').add({ // 日志集合（中文注释）
        logs_id: genId('HLOG'), // ID（中文注释）
        logs_time: now, // 时间（中文注释）
        logs_time_str: fmtTimeStr(now), // 字符串（中文注释）
        operater_id: resolveOperaterId(event) || '', // 操作员（中文注释）
        hotel_id, // 酒店（中文注释）
        action: '系统设置', // 动作（中文注释）
        detail: { before: { auto_shenhe_clean: beforeVal }, after: { auto_shenhe_clean: nextVal }, remark: 'update auto_shenhe_clean' } // 详情（中文注释）
      });
    } catch (logErr) { /* ignore log error */ }
    return { code: 0, message: 'ok', data: { auto_shenhe_clean: afterVal, updated: (updRes && (updRes.updated || 0)) || 0 } }; // 返回（中文注释）
  } catch (e) { // 异常（中文注释）
    return { code: -1, message: '更新失败：' + e.message }; // 返回（中文注释）
  }
}

// 批量审核订单：将状态为“待确认”的订单置为“未完成”并记录日志
async function auditOrders(event, db, $, dbCmd) { // 批量审核（中文注释）
  try { // 捕获（中文注释）
    const { hotel_id, order_ids = [], account_id, account_type } = event; // 参数（中文注释）
    if (!hotel_id) return { code: -1, message: 'hotel_id 缺失' }; // 校验（中文注释）
    if (!Array.isArray(order_ids) || order_ids.length === 0) return { code: -1, message: 'order_ids 不能为空' }; // 校验（中文注释）

    // 事务外预读目标订单与 _id（中文注释）
    const res = await db.collection('hotel_order').where({ hotel_id, order_id: dbCmd.in(order_ids) }).get(); // 查询（中文注释）
    const list = res.data || []; // 列表（中文注释）
    if (list.length === 0) return { code: -1, message: '未找到订单' }; // 校验（中文注释）
    const toAudit = list.filter(o => o && o.status === '待确认'); // 可审核集合（中文注释）
    const skipIds = list.filter(o => o && o.status !== '待确认').map(o => o.order_id); // 跳过集合（中文注释）

    const t = await db.startTransaction(); // 开启事务（中文注释）
    try { // 事务体（中文注释）
      const nowTs = Date.now(); // 时间戳（中文注释）
      let updated = 0; // 计数（中文注释）
      for (const o of toAudit) { // 遍历（中文注释）
        await t.collection('hotel_order').doc(o._id).update({ status: '未完成' }); // 更新状态（中文注释）
        updated += 1; // 统计（中文注释）
        // 写订单日志（中文注释）
        await t.collection('hotel_order_logs').add({ // 添加日志（中文注释）
          order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 8)}`, // 日志ID（中文注释）
          order_id: o.order_id, // 订单ID（中文注释）
          hotel_id, // 酒店ID（中文注释）
          action: '确认订单', // 动作（中文注释）
          desc: '审核订单：状态 从 "待确认" -> "未完成"', // 描述（中文注释）
          account_id: account_id || hotel_id, // 账号ID（中文注释）
          account_type: account_type || 'hotel', // 账号类型（中文注释）
          action_time: nowTs // 时间（中文注释）
        });
      }

      // 写操作员日志到 hotel_operater_logs（事务内，中文注释）
      if (toAudit.length > 0) { // 如果有审核的订单（中文注释）
        const operaterId = resolveOperaterId(event) || account_id || ''; // 获取操作员ID（中文注释）
        const now = new Date(); // 当前时间（中文注释）
        await t.collection('hotel_operater_logs').add({ // 写入日志（中文注释）
          logs_id: genId('HLOG'), // 日志ID（中文注释）
          logs_time: now, // 时间戳（中文注释）
          logs_time_str: fmtTimeStr(now), // 时间字符串（中文注释）
          operater_id: operaterId, // 操作员ID（中文注释）
          hotel_id, // 酒店ID（中文注释）
          action: '审核清扫订单', // 动作类型（中文注释）
          detail: { // 详细信息（中文注释）
            order_ids: toAudit.map(o => o.order_id), // 订单ID列表（中文注释）
            count: toAudit.length, // 审核数量（中文注释）
            before_status: '待确认', // 修改前状态（中文注释）
            after_status: '未完成', // 修改后状态（中文注释）
            remark: `批量审核${toAudit.length}个清扫订单` // 备注（中文注释）
          }
        });
      }

      await t.commit(); // 提交（中文注释）
      return { code: 0, message: 'ok', data: { total: list.length, audited: updated, skipped: skipIds } }; // 返回（中文注释）
    } catch (err) { // 事务异常（中文注释）
      try { await t.rollback(); } catch (e2) { } // 回滚（中文注释）
      throw err; // 抛出（中文注释）
    }
  } catch (e) { // 总异常（中文注释）
    console.error('[Order][audit_orders] error:', e && e.message, e && e.stack); // 打印（中文注释）
    return { code: -1, message: '审核失败：' + e.message }; // 返回（中文注释）
  }
}
