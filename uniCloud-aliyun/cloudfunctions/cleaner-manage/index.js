'use strict';

// This aggregator keeps behavior by delegating to existing functions.
// After stabilizing, we can inline logic and remove legacy functions.

const db = uniCloud.database();
const dbCmd = db.command;

async function proxy(name, data) {
  try {
    const res = await uniCloud.callFunction({ name, data });
    return res && res.result !== undefined ? res.result : res;
  } catch (err) {
    return { code: 500, message: `[cleaner-manage] proxy ${name} error`, error: String(err && err.message || err) };
  }
}

exports.main = async (event, context) => {
  const { action, ...params } = event || {};
  switch (action) {
    // area
    case 'area-list':
      return await proxy('getAreaList', params);

    // persons
    case 'available-persons':
      return await proxy('getAvailablePersons', params);

    // cleaner CRUD
    case 'add':
      return await proxy('addCleaner', params);
    case 'list':
      return await proxy('getCleanerList', params);
    case 'detail':
      return await proxy('getCleanerDetail', params);
    case 'update':
      return await proxy('updateCleaner', params);
    case 'delete':
      return await proxy('deleteCleaner', params);

    // priorities
    case 'area-priority-list':
      return await proxy('getCleanerAreaPriorities', params);
    case 'area-priority-save':
      return await proxy('saveCleanerAreaPriority', params);

    // balance
    case 'balance-operate':
      return await proxy('operateCleanerBalance', params);
    case 'balance-records':
      return await proxy('getCleanerBalanceRecords', params);

    // dashboard
    case 'dashboard-statistics':
      return await proxy('get-dashboard-statistics', params);

    // 清扫任务统计报表
    case 'clean-order-report':
      return await buildCleanOrderReport(params);

    // reports: 清扫报表聚合（后续可从这里统一演进）
    case 'report-clean-order':
      // 清扫订单统计：暂时复用 get-dashboard-statistics 的返回结构
      return await proxy('get-dashboard-statistics', params);

    case 'report-clean-room':
      // 房间执行情况报表：占位实现，后续补充 hotel_order_room 统计逻辑
      return { code: 0, message: 'ok', data: { summary: {}, charts: {} } };

    case 'report-cleaner-performance':
      // 清洁员绩效报表：按酒店 + 日期范围统计所有清洁员绩效
      return await buildCleanerPerformanceReport(params);

    case 'report-clean-area':
      // 区域负载分析报表：占位实现，后续结合 hotel / area / cleaner / hotel_order 进行统计
      return { code: 0, message: 'ok', data: { areas: [] } };

    case 'report-clean-pricing':
      // 定价与节假日人工分析报表：占位实现，后续结合 task_product 及价格日历
      return { code: 0, message: 'ok', data: { summary: {}, list: [] } };

    case 'report-clean-balance':
      // 结算对账报表：占位实现，后续结合 cleaner_balance_record 与房间佣金明细
      return { code: 0, message: 'ok', data: { summary: {}, records: [] } };

    default:
      return { code: -1, message: 'Unknown action' };
  }
};

// 构建清扫任务统计报表数据
async function buildCleanOrderReport(params) {
  const { hotel_id, start_date, end_date } = params || {};

  if (!hotel_id) {
    return { code: -1, message: '缺少 hotel_id' };
  }
  if (!start_date || !end_date) {
    return { code: -1, message: '缺少起止日期' };
  }

  try {
    // 根据日期跨度决定分组粒度
    // < 10 天: 按天统计; 10-59 天: 按周统计; ≥ 60 天: 按月统计
    const start = new Date(start_date + 'T00:00:00');
    const end = new Date(end_date + 'T23:59:59');
    const dayMs = 24 * 60 * 60 * 1000;
    const days = Math.max(1, Math.floor((end.getTime() - start.getTime()) / dayMs) + 1);
    let groupType = 'day';
    // 天数 <= 10 按天统计；10 < 天数 < 60 按周统计；>= 60 按月统计
    if (days <= 10) {
      groupType = 'day';
    } else if (days < 60) {
      groupType = 'week';
    } else {
      groupType = 'month';
    }

    // 读取订单（按 hotel_id + 日期范围过滤），需要统计全部数据
    const orders = await fetchAllOrders(hotel_id, start_date, end_date);

    // 订单汇总
    const orderSummary = {
      total: 0,
      pending_confirm: 0,
      unfinished: 0,
      completed: 0,
      cancelled: 0,
      completionRate: 0,
      totalLaborAmount: 0
    };

    const orderIdToDate = {};

    orders.forEach(o => {
      orderSummary.total += 1;
      const st = o.status || '';
      if (st === '待确认') orderSummary.pending_confirm += 1;
      else if (st === '未完成') orderSummary.unfinished += 1;
      else if (st === '已完成') orderSummary.completed += 1;
      else if (st === '已取消') orderSummary.cancelled += 1;

      if (typeof o.total_labor_price === 'number') {
        orderSummary.totalLaborAmount += o.total_labor_price;
      }

      const ts = o.order_date
        ? Number(o.order_date)
        : Date.parse((o.order_date_str || '') + 'T00:00:00');
      if (o.order_id && !Number.isNaN(ts)) {
        orderIdToDate[o.order_id] = ts;
      }
    });

    if (orderSummary.total > 0) {
      orderSummary.completionRate = orderSummary.completed / orderSummary.total;
    }

    // 订单时间序列（订单量 + 人工总计）
    const orderBuckets = {};
    orders.forEach(o => {
      const ts = orderIdToDate[o.order_id];
      if (!ts) return;
      const key = buildBucketKey(ts, groupType);
      if (!orderBuckets[key]) {
        orderBuckets[key] = { total: 0, completed: 0 };
      }
      orderBuckets[key].total += 1;
      if (o.status === '已完成') {
        orderBuckets[key].completed += 1;
      }
    });

    // 构建完整日期范围（按天），即使某天没有订单也要补 0
    const orderKeys = [];
    {
      const cur = new Date(start.getTime());
      // 归一到当天 00:00，避免时区/时间部分影响
      cur.setHours(0, 0, 0, 0);
      const endDay = new Date(end.getTime());
      endDay.setHours(0, 0, 0, 0);
      while (cur.getTime() <= endDay.getTime()) {
        const key = buildBucketKey(cur.getTime(), groupType);
        if (!orderKeys.length || orderKeys[orderKeys.length - 1] !== key) {
          orderKeys.push(key);
        }
        cur.setDate(cur.getDate() + 1);
      }
    }

    // 订单量图表
    const orderSeries = {
      groupType,
      categories: orderKeys,
      series: [
        { name: '订单总量', data: orderKeys.map(k => (orderBuckets[k] ? orderBuckets[k].total : 0)) }
      ]
    };

    // 人工总计图表：初始化为 0，后续在房间明细循环中按日期累加 labor_price
    let laborBuckets = {};
    let laborSeries = {
      groupType,
      categories: orderKeys,
      series: [
        { name: '人工总计', data: orderKeys.map(() => 0) }
      ]
    };

    // 房间清扫统计：仅基于上述订单 ID
    const orderIds = orders.map(o => o.order_id).filter(Boolean);
    const roomSummary = {
      total: 0,
      waiting_accept: 0,
      waiting_clean: 0,
      cleaned: 0,
      completionRate: 0
    };
    const roomBuckets = {};
    let roomSeries = { groupType, categories: [], series: [] };

    if (orderIds.length > 0) {
      const rooms = await fetchAllRoomsByOrderIds(orderIds);
      rooms.forEach(r => {
        roomSummary.total += 1;
        const st = r.status || '';
        if (st === '待接单') roomSummary.waiting_accept += 1;
        else if (st === '待打扫') roomSummary.waiting_clean += 1;
        else if (st === '已打扫') roomSummary.cleaned += 1;

        const ts = orderIdToDate[r.order_id];
        if (!ts) return;
        const key = buildBucketKey(ts, groupType);
        if (!roomBuckets[key]) {
          roomBuckets[key] = { total: 0, cleaned: 0 };
        }
        roomBuckets[key].total += 1;
        if (st === '已打扫') {
          roomBuckets[key].cleaned += 1;
        }

        if (typeof r.labor_price === 'number') {
          if (!laborBuckets[key]) laborBuckets[key] = 0;
          laborBuckets[key] += r.labor_price;
        }
      });

      if (roomSummary.total > 0) {
        roomSummary.completionRate = roomSummary.cleaned / roomSummary.total;
      }

      const roomKeys = orderKeys; // 与订单时间轴保持一致，每天一根柱子
      roomSeries = {
        groupType,
        categories: roomKeys,
        series: [
          { name: '清扫房间总量', data: roomKeys.map(k => (roomBuckets[k] ? roomBuckets[k].total : 0)) }
        ]
      };

      // 根据房间明细按订单日期聚合 labor_price，生成人工总计趋势
      laborSeries = {
        groupType,
        categories: orderKeys,
        series: [
          { name: '人工总计', data: orderKeys.map(k => Number(laborBuckets[k] || 0)) }
        ]
      };
    }

    // 合并订单总量、清扫房间总量和人工总计三个序列为一个统一时间序列 trendSeries
    const trendCategories = orderKeys;
    const trendSeries = {
      groupType,
      categories: trendCategories,
      series: [
        { name: '订单总量', data: trendCategories.map(k => (orderBuckets[k] ? orderBuckets[k].total : 0)) },
        { name: '清扫房间总量', data: trendCategories.map(k => (roomBuckets[k] ? roomBuckets[k].total : 0)) }
      ]
    };

    // 按任务产品（task_product）分类统计
    const productBuckets = {};
    orders.forEach(o => {
      const pid = o.product_id;
      if (!pid) return;
      if (!productBuckets[pid]) {
        productBuckets[pid] = { orderCount: 0, labor: 0 };
      }
      productBuckets[pid].orderCount += 1;
      if (typeof o.total_labor_price === 'number') {
        productBuckets[pid].labor += o.total_labor_price;
      }
    });

    // 需要展示所有任务产品，即使当前时间段没有订单也显示 0
    let productSeries = { categories: [], series: [] };
    const prodRes = await db.collection('task_product')
      .field({ product_id: true, product_name: true })
      .get();
    const allProducts = prodRes.data || [];
    if (allProducts.length > 0) {
      const categories = allProducts.map(p => p.product_name || p.product_id || '');
      productSeries = {
        categories,
        series: [
          {
            name: '订单数',
            data: allProducts.map(p => {
              const bid = p.product_id;
              return bid && productBuckets[bid] ? productBuckets[bid].orderCount : 0;
            })
          },
          {
            name: '人工总计',
            data: allProducts.map(p => {
              const bid = p.product_id;
              const bucket = bid && productBuckets[bid] ? productBuckets[bid] : null;
              return Number(bucket && bucket.labor ? bucket.labor : 0);
            })
          }
        ]
      };
    }

    return {
      code: 0,
      message: 'ok',
      data: {
        orderSummary,
        roomSummary,
        orderSeries,
        roomSummary,
        roomSeries,
        laborSeries,
        trendSeries,
        productSeries
      }
    };
  } catch (err) {
    console.error('[cleaner-manage.clean-order-report] error:', err && err.message, err && err.stack);
    return { code: -1, message: '统计失败: ' + (err && err.message) };
  }
}

// 按酒店 + 日期范围统计清洁员绩效
async function buildCleanerPerformanceReport(params) {
  const { hotel_id, start_date, end_date } = params || {};

  if (!hotel_id) {
    return { code: -1, message: '缺少 hotel_id' };
  }
  if (!start_date || !end_date) {
    return { code: -1, message: '缺少起止日期' };
  }

  try {
    const cleanerRes = await db.collection('cleaner')
      .where({ hotel_id })
      .field({ cleaner_id: true, account: true, daily_room_limit: true, person_id: true })
      .get();
    const cleaners = cleanerRes.data || [];

    const personIds = cleaners.map(c => c.person_id).filter(Boolean);
    let personMap = {};
    if (personIds.length > 0) {
      const personRes = await db.collection('person')
        .where({ person_id: dbCmd.in(personIds) })
        .field({ person_id: true, name: true })
        .get();
      (personRes.data || []).forEach(p => {
        if (p && p.person_id) {
          personMap[p.person_id] = p.name || '';
        }
      });
    }

    const orders = await fetchAllOrders(hotel_id, start_date, end_date);
    const orderIdToDateStr = {};
    const orderIdToProductId = {};
    orders.forEach(o => {
      if (!o || !o.order_id) return;
      if (o.order_date_str) {
        orderIdToDateStr[o.order_id] = o.order_date_str;
      }
      if (o.product_id) {
        orderIdToProductId[o.order_id] = o.product_id;
      }
    });
    const orderIds = Object.keys(orderIdToDateStr);

    let rooms = [];
    if (orderIds.length > 0) {
      rooms = await fetchAllRoomsByOrderIds(orderIds);
    }

    const perfMap = {};
    const workDaySetMap = {};

    cleaners.forEach(c => {
      const cid = c && c.cleaner_id;
      if (!cid) return;
      perfMap[cid] = {
        cleaner_id: cid,
        cleaner_account: c.account || '',
        cleaner_name: c.person_id ? (personMap[c.person_id] || '') : '',
        daily_room_limit: Number(c.daily_room_limit) || 0,
        total_rooms: 0,
        completed_rooms: 0,
        completion_rate: 0,
        work_days: 0,
        work_usage: 0,
        total_commission: 0,
        product_counts: {}
      };
    });

    rooms.forEach(r => {
      if (!r || !r.cleaner_id) return;
      const cid = r.cleaner_id;
      const dayStr = orderIdToDateStr[r.order_id];
      if (!dayStr) return;

      if (!perfMap[cid]) {
        perfMap[cid] = {
          cleaner_id: cid,
          cleaner_account: '',
          cleaner_name: '',
          daily_room_limit: 0,
          total_rooms: 0,
          completed_rooms: 0,
          completion_rate: 0,
          work_days: 0,
          work_usage: 0,
          total_commission: 0,
          product_counts: {}
        };
      }

      const perf = perfMap[cid];
      perf.total_rooms += 1;
      if (r.status === '已打扫') {
        perf.completed_rooms += 1;
      }
      if (typeof r.labor_price === 'number') {
        perf.total_commission += r.labor_price;
      }

      const pid = orderIdToProductId[r.order_id];
      if (pid) {
        if (!perf.product_counts[pid]) perf.product_counts[pid] = 0;
        perf.product_counts[pid] += 1;
      }

      if (!workDaySetMap[cid]) {
        workDaySetMap[cid] = new Set();
      }
      workDaySetMap[cid].add(dayStr);
    });

    const list = Object.keys(perfMap).map(cid => {
      const perf = perfMap[cid];
      const days = workDaySetMap[cid] ? workDaySetMap[cid].size : 0;
      perf.work_days = days;

      if (perf.total_rooms > 0) {
        perf.completion_rate = perf.completed_rooms / perf.total_rooms;
      } else {
        perf.completion_rate = 0;
      }

      const limit = Number(perf.daily_room_limit) || 0;
      const cap = days * limit;
      if (cap > 0) {
        perf.work_usage = perf.total_rooms / cap;
      } else {
        perf.work_usage = 0;
      }

      perf.total_commission = Number(perf.total_commission || 0);
      return perf;
    });

    list.sort((a, b) => (b.total_rooms || 0) - (a.total_rooms || 0));

    const summary = {
      total_cleaners: cleaners.length,
      active_cleaners: list.filter(i => (i.total_rooms || 0) > 0).length,
      total_rooms: list.reduce((s, i) => s + (i.total_rooms || 0), 0),
      completed_rooms: list.reduce((s, i) => s + (i.completed_rooms || 0), 0),
      total_commission: list.reduce((s, i) => s + (i.total_commission || 0), 0)
    };

    const prodRes = await db.collection('task_product')
      .field({ product_id: true, product_name: true })
      .get();
    const products = (prodRes.data || []).map(p => ({
      product_id: p.product_id,
      product_name: p.product_name || p.product_id || ''
    }));

    return {
      code: 0,
      message: 'ok',
      data: {
        summary,
        list,
        products
      }
    };
  } catch (err) {
    console.error('[cleaner-manage.report-cleaner-performance] error:', err && err.message, err && err.stack);
    return { code: -1, message: '统计失败: ' + (err && err.message) };
  }
}

// 根据分组类型构建时间桶 key
function buildBucketKey(ts, groupType) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  if (groupType === 'day') {
    return `${y}-${m}-${day}`;
  }
  if (groupType === 'week') {
    // 以周一为一周开始
    const tmp = new Date(d.getTime());
    const wd = tmp.getDay() || 7; // 周一=1, 周日=7
    tmp.setDate(tmp.getDate() - (wd - 1));
    const ym = tmp.getFullYear();
    const mm = String(tmp.getMonth() + 1).padStart(2, '0');
    const dd = String(tmp.getDate()).padStart(2, '0');
    return `${ym}-${mm}-${dd}`; // 该周周一日期
  }
  if (groupType === 'month') {
    return `${y}-${m}`;
  }
  // year
  return String(y);
}

// 分页读取指定酒店、指定日期范围内的全部订单
async function fetchAllOrders(hotel_id, start_date, end_date) {
  const where = {
    hotel_id,
    order_date_str: dbCmd.gte(start_date).and(dbCmd.lte(end_date))
  };
  const collection = db.collection('hotel_order');
  const batchSize = 500;
  let all = [];
  let skip = 0;

  // 逐批读取直到不足一整批为止
  while (true) {
    const res = await collection.where(where).skip(skip).limit(batchSize).get();
    const list = res && res.data ? res.data : [];
    all = all.concat(list);
    if (list.length < batchSize) break;
    skip += batchSize;
  }

  return all;
}

// 按订单 ID 列表分页读取全部房间记录
async function fetchAllRoomsByOrderIds(orderIds) {
  if (!orderIds || orderIds.length === 0) return [];
  const collection = db.collection('hotel_order_room');
  const idBatchSize = 500;   // 每批最多 500 个订单 ID
  const docBatchSize = 500;  // 每次 get 最多 500 条记录
  let all = [];

  for (let i = 0; i < orderIds.length; i += idBatchSize) {
    const idsChunk = orderIds.slice(i, i + idBatchSize);
    const where = { order_id: dbCmd.in(idsChunk) };
    let skip = 0;
    while (true) {
      const res = await collection.where(where).skip(skip).limit(docBatchSize).get();
      const list = res && res.data ? res.data : [];
      all = all.concat(list);
      if (list.length < docBatchSize) break;
      skip += docBatchSize;
    }
  }

  return all;
}

