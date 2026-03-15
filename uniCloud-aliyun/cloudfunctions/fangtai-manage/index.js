'use strict';
// 引入时间戳工具函数
const { nowBeijingMs, ensureTimestamp } = require('./timestamp-utils.js');
const crypto = require('crypto');
const db = uniCloud.database();
const dbCmd = db.command;
const $ = dbCmd.aggregate;

// 转换为中国时间字符串格式 yyyy-MM-dd HH:mm:ss
function toCNTimeStr(d) {
	try {
		const fmt = new Intl.DateTimeFormat('zh-CN', {
			timeZone: 'Asia/Shanghai',
			year: 'numeric', month: '2-digit', day: '2-digit',
			hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
		});
		const map = Object.fromEntries(fmt.formatToParts(d).map(p => [p.type, p.value]));
		return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}:${map.second}`;
	} catch (e) {
		const y = d.getFullYear();
		const m = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		const h = String(d.getHours()).padStart(2, '0');
		const mi = String(d.getMinutes()).padStart(2, '0');
		const s = String(d.getSeconds()).padStart(2, '0');
		return `${y}-${m}-${day} ${h}:${mi}:${s}`;
	}
}
// 比较支付列表的变化，返回新增和删除的支付记录
function diffPayments(beforeList, afterList) {
	const before = Array.isArray(beforeList) ? beforeList : [];
	const after = Array.isArray(afterList) ? afterList : [];

	// 构建唯一键，用于比较支付记录
	const buildKey = (p) => {
		if (!p) return '';
		return [
			'val:',
			p.pay_action || '',
			'|',
			p.pay_type || '',
			'|',
			String(p.pay_amount || ''),
			'|',
			p.pay_remark || ''
		].join('');
	};

	const beforeMap = new Map();
	before.forEach(p => {
		const k = buildKey(p);
		if (k) beforeMap.set(k, p);
	});

	const afterMap = new Map();
	after.forEach(p => {
		const k = buildKey(p);
		if (k) afterMap.set(k, p);
	});

	const removed = [];
	const added = [];

	// 找出被删除的记录
	beforeMap.forEach((p, k) => {
		if (!afterMap.has(k)) {
			removed.push(p);
		}
	});

	// 找出新增的记录
	afterMap.forEach((p, k) => {
		if (!beforeMap.has(k)) {
			added.push(p);
		}
	});

	return { removed, added };
}
// 解析中国时间字符串为时间戳
function parseCNDateTimeToTs(str) {
	try {
		if (!str) return undefined;
		const s = String(str).trim();
		// 转换为ISO格式并解析
		const iso = s.replace(' ', 'T') + ':00+08:00';
		const ts = Date.parse(iso);
		if (!isNaN(ts)) return ts;
		// 解析失败返回undefined
		return undefined;
	} catch (e) {
		return undefined;
	}
}

// 生成指定长度的随机字符串
function generateRandomString(length) {
	const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
	let result = '';
	for (let i = 0; i < length; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
}

// 密码哈希加密
function hashPassword(password) {
	try {
		if (!password) return null;
		return crypto.createHash('sha256').update(String(password)).digest('hex');
	} catch (e) {
		return null;
	}
}

// 生成房态订单日志ID
async function generateFangtaiOrderLogId(db) {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	const timestamp = now.getTime().toString().slice(-8);

	return `FTLOG_${year}${month}${day}_${timestamp}_${generateRandomString(4)}`;
}
// 添加房态订单操作日志
async function addFangtaiOrderLog(db, ordId, action, desc, accountId, accountType, detail) {
	try {
		console.log('[添加订单日志] 开始记录订单操作日志', {
			ordId,
			action,
			desc,
			accountId,
			accountType
		});

		const ordLogsId = await generateFangtaiOrderLogId(db);
		const currentTime = new Date();

		// 转换为中国时间字符串
		const toCNTimeStr = (d) => {
			try {
				const fmt = new Intl.DateTimeFormat('zh-CN', {
					timeZone: 'Asia/Shanghai',
					year: 'numeric', month: '2-digit', day: '2-digit',
					hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
				});
				const map = Object.fromEntries(fmt.formatToParts(d).map(p => [p.type, p.value]));
				return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}:${map.second}`;
			} catch (e) {
				// 降级方案
				const y = d.getFullYear();
				const m = String(d.getMonth() + 1).padStart(2, '0');
				const day = String(d.getDate()).padStart(2, '0');
				const h = String(d.getHours()).padStart(2, '0');
				const mi = String(d.getMinutes()).padStart(2, '0');
				const s = String(d.getSeconds()).padStart(2, '0');
				return `${y}-${m}-${day} ${h}:${mi}:${s}`;
			}
		};
		const currentTimeStr = toCNTimeStr(currentTime);

		// 默认账号类型为酒店操作员
		if (!accountType) {
			accountType = 'hotel_operater';
		}

		// 验证操作员是否存在（可选）
		try {
			const operaterInfo = await db.collection('hotel_operater')
				.where({
					operater_id: accountId
				})
				.get();

			console.log('[验证操作员] 查询结果:', operaterInfo);

			if (!operaterInfo.data || operaterInfo.data.length === 0) {
				console.warn('[验证操作员] 警告：未找到对应的操作员信息');
			}
		} catch (e) {
			console.warn('[验证操作员] 查询操作员信息失败，继续执行:', e);
		}

		const logData = {
			ord_logs_id: ordLogsId,
			ord_id: ordId,
			action: action,
			desc: desc,
			account_id: accountId,
			account_type: accountType,
			action_time: currentTime.getTime(),
			action_time_str: currentTimeStr
		};

		// 如果有详细信息，添加到日志中
		if (detail && typeof detail === 'object') {
			logData.detail = detail;
		}

		console.log('[添加订单日志] 准备写入数据:', logData);

		const result = await db.collection('fangtai_ord_logs').add(logData);
		console.log('[添加订单日志] 写入成功，返回结果:', result);

		return true;
	} catch (e) {
		console.error('[添加订单日志] 添加日志失败:', e);
		return false;
	}
}

// 添加酒店操作员日志
async function addOperaterLog(db, operaterId, hotelId, action, detail) {
	try {
		// 参数验证
		if (!operaterId || !hotelId || !action) {
			console.warn('[addOperaterLog] 缺少必要参数：operaterId、hotelId 或 action');
			return false;
		}

		const currentTime = new Date();
		const currentTimeStr = toCNTimeStr(currentTime);
		const logsId = `HOLOG_${currentTime.getTime()}_${generateRandomString(6)}`;

		// 构建日志数据
		const logData = {
			logs_id: logsId,
			logs_time: currentTime,
			logs_time_str: currentTimeStr,
			operater_id: operaterId,
			hotel_id: hotelId,
			action: action,
			detail: detail
		};

		console.log('[日志] [addOperaterLog] 准备添加操作员日志:', JSON.stringify(logData, null, 2));

		const addResult = await db.collection('hotel_operater_logs').add(logData);
		console.log('[日志][addOperaterLog] 日志添加成功，返回结果:', addResult);

		// 验证日志是否写入成功
		try {
			const checkResult = await db.collection('hotel_operater_logs')
				.where({ logs_id: logsId })
				.get();
			console.log('[日志验证] [addOperaterLog] 查询到日志记录:', checkResult.data.length, '条');
			if (checkResult.data.length > 0) {
				console.log('[日志验证] [addOperaterLog] 日志内容确认:', JSON.stringify(checkResult.data[0], null, 2));
			}
		} catch (checkErr) {
			console.error('[错误] [addOperaterLog] 验证日志失败:', checkErr);
		}

		return true;
	} catch (e) {
		console.error('[addOperaterLog] 添加操作员日志失败:', e);
		// 日志失败不影响主流程
		return false;
	}
}

// 规范化操作员日志详情，统一日志结构
function normalizeOperaterLogDetail(action, detail) {
	const d = (detail && typeof detail === 'object') ? { ...detail } : {}
	const result = { object_type: '', object_id: '', operation: '', before: null, after: null, remark: d.remark || '' }
	const ensure = (obj) => (obj && typeof obj === 'object') ? obj : null

	switch (action) {
		case '新增订单':
		case '创建订单': {
			result.object_type = 'order'
			result.object_id = d.ord_id || d.order_id || ''
			result.operation = 'create'
			result.before = null
			result.after = ensure({ tenant_name: d.tenant_name, room_count: d.room_count, total_price: d.total_price, source: d.ord_from || d.source, pay_type: d.ord_pay_type || d.pay_type })
			result.remark = result.remark || '新增订单'
			break
		}
		case '删除订单': {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = 'delete'
			result.before = ensure({ tenant_name: d.tenant_name, room_count: d.room_count, total_price: d.total_price, status: d.status })
			result.after = null
			result.remark = result.remark || '删除订单'
			break
		}
		case '取消订单': {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = 'cancel'
			result.before = ensure({ status: d.before_status || '已入住' })
			result.after = ensure({ status: d.after_status || '已取消' })
			break
		}
		case '修改订单': {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '办理入住':
		case '办理退房': {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = action === '办理入住' ? 'checkin' : 'checkout'
			result.before = ensure({ status: d.before_status })
			result.after = ensure({ status: d.after_status })
			break
		}
		case '取消分房':
		case 'unassignRoom': {
			result.object_type = 'order_room'
			result.object_id = d.ord_room_id || ''
			result.operation = 'unassign'
			result.before = ensure({ is_assigned: true })
			result.after = ensure({ is_assigned: false })
			break
		}
		case '房间管理': {
			result.object_type = 'room'
			result.object_id = d.room_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '房型维护': {
			result.object_type = 'spec'
			result.object_id = d.spec_id || d.a_hotel_spec_id || d.b_hotel_spec_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '新增记账': {
			result.object_type = 'acc'
			result.object_id = d.acc_id || ''
			result.operation = 'create'
			result.before = null
			result.after = ensure({ io_type: d.io_type, amount: d.amount, category: d.category, pay_type: d.pay_type, book_time_str: d.book_time_str })
			break
		}
		case '系统设置': {
			result.object_type = 'hotel'
			result.object_id = d.hotel_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '分配清扫任务': {
			result.object_type = 'clean_task_batch'
			result.object_id = d.batch_id || ''
			result.operation = 'assign'
			result.before = null
			result.after = ensure({ ord_id: d.ord_id, clean_date: d.clean_date, assignments: d.assignments })
			break
		}
		default: {
			// 默认处理：根据 detail 中的字段推断对象类型
			if (d.lock_id) { result.object_type = 'lock'; result.object_id = String(d.lock_id); }
			else if (d.ord_id) { result.object_type = 'order'; result.object_id = d.ord_id; }
			else if (d.room_id) { result.object_type = 'room'; result.object_id = d.room_id; }
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
		}
	}
	return result
}


async function addOperaterLogStrict(db, operaterId, hotelId, action, detail) {
	const normalized = normalizeOperaterLogDetail(action, detail)
	const payload = { ...detail, ...normalized }
	return addOperaterLog(db, operaterId, hotelId, action, payload)
}

// [Chinese comment removed]
// 重新计算订单的收支汇总（净收款、欠款）
async function recalcOrderPaySummary(ordId) {
	try {
		if (!ordId) return

		// 查询该订单的所有支付记录
		const pays = await db.collection('fangtai_ord_payments').where({ ord_id: ordId }).get()

		// 收入类动作：收款、收押金、其他消费
		const income = ['收款', '收押金', '其他消费']
		// 支出类动作：退押金、退款
		const expense = ['退押金', '退款']

		const agg = (pays.data || []).reduce((acc, p) => {
			const amt = Number(p.pay_amount) || 0
			if (income.includes(p.pay_action)) acc.in += amt
			else if (expense.includes(p.pay_action)) acc.out += amt
			return acc
		}, { in: 0, out: 0 })

		const net = Number((agg.in - agg.out).toFixed(2))

		// 查询订单总价
		const ordRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
		if (!ordRes.data || ordRes.data.length === 0) return

		const total = Number(ordRes.data[0].total_price) || 0
		const arrears = Number((total - net).toFixed(2))

		// 如果值没有变化，跳过更新
		const oldNet = Number(ordRes.data[0].net_paid)
		const oldArr = Number(ordRes.data[0].arrears_amount)
		if (!isNaN(oldNet) && !isNaN(oldArr) && oldNet === net && oldArr === arrears) return

		await db.collection('fangtai_ord').doc(ordRes.data[0]._id).update({
			net_paid: net,
			arrears_amount: arrears
		})
	} catch (e) {
		console.warn('[recalcOrderPaySummary] 计算失败 ord_id=', ordId, e)
	}
}

// 验证记账数据是否完整
function isValidAccBookData(evt) {
	try {
		const d = (evt && (evt.data || evt)) || {}
		return d && d.amount != null && d.category && d.pay_type && (d.hotel_id || evt.hotel_id) && (d.operater_id || evt.operater_id)
	} catch (e) {
		return false
	}
}

// 内部创建记账记录（含日志）
async function createAccBookInternal(data) {
	// 记账分类枚举
	const categories = ['餐饮美食', '烟酒饮料', '物品赔付', '景点门票', '特色纪念品', '其他']
	// 支付方式枚举
	const payTypes = ["现金", "微信", "支付宝", "POS支付", "携程代收", "去哪儿网代收", "艺龙代收", "美团代收", "飞猪代收", "途家代收", "智行", "其他"]

	if (!data || !data.hotel_id || !data.operater_id) return { code: -1, message: '缺少必要参数' }

	const amount = Number(data.amount || 0)
	if (!(amount > 0)) return { code: -1, message: '金额必须大于0' }

	if (!categories.includes(data.category)) return { code: -1, message: '无效的记账分类' }
	if (!payTypes.includes(data.pay_type)) return { code: -1, message: '无效的支付方式' }

	const ioType = (data.io_type === '收入') ? '收入' : '支出'
	const now = new Date()
	const timeStr = data.book_time || toCNTimeStr(now)
	const ts = (() => {
		try {
			return new Date(timeStr.replace(/-/g, '/')).getTime()
		} catch (e) {
			return now.getTime()
		}
	})()

	const accId = `ACC_${now.getTime()}_${generateRandomString(4)}`

	await db.collection('acc_book').add({
		acc_id: accId,
		hotel_id: data.hotel_id,
		operater_id: data.operater_id,
		io_type: ioType,
		amount: Number(amount),
		book_time: ts,
		book_time_str: timeStr,
		category: data.category,
		pay_type: data.pay_type,
		remark: data.remark || '',
		create_time: now.getTime()
	})

	// 记录操作员日志
	try {
		const logNow = new Date()
		await db.collection('hotel_operater_logs').add({
			logs_id: `HLOG_${logNow.getTime()}_${generateRandomString(6)}`,
			logs_time: logNow,
			logs_time_str: toCNTimeStr(logNow),
			operater_id: data.operater_id,
			hotel_id: data.hotel_id,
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
		})
	} catch (logErr) {
		console.warn('[createAccBookInternal] 记录操作员日志失败', logErr)
	}

	return { code: 0, message: '记账成功', data: { acc_id: accId } }
}

/**
 * ==================== 获取操作员列表（报表用）====================
 * 查询指定酒店的在用操作员列表
 */
async function getOperators_Report(event, db, dbCmd, $) {
	console.log('[操作员列表-报表] getOperators 接收参数:', event);

	const { hotel_id } = event;
	if (!hotel_id) {
		return { code: -1, message: '缺少酒店ID' };
	}

	try {
		// 查询在用状态的操作员，并关联人员信息获取姓名
		const res = await db.collection('hotel_operater')
			.aggregate()
			.match({
				hotel_id: hotel_id,
				status: '在用'
			})
			.lookup({
				from: 'person',
				localField: 'person_id',
				foreignField: 'person_id',
				as: 'person_info'
			})
			.project({
				operater_id: 1,
				name: $.arrayElemAt(['$person_info.name', 0])
			})
			.end();

		console.log('[操作员列表-报表] 查询到操作员数量:', res.data ? res.data.length : 0);
		console.log('[操作员列表-报表] 操作员数据:', JSON.stringify(res.data || []).substring(0, 500));

		return {
			code: 0,
			data: res.data || []
		};
	} catch (error) {
		console.error('[操作员列表-报表] 查询操作员失败:', error);
		return {
			code: -1,
			message: '查询操作员失败: ' + error.message
		};
	}
}
/**
 * 支付财务报表查询（带分页、筛选、统计图表）
 * 关联表：fangtai_ord_payments
 * 关联表：fangtai_ord（订单信息）
 * 关联表：hotel_operater（操作员信息）
 * 关联表：person（人员姓名）
 */
async function paymentFinance_Report(event, db, dbCmd, $) {
	console.error('==================== [支付报表] 开始查询 ====================');

	const {
		hotel_id,
		date_a,
		date_b,
		ord_id,
		operator_ids,
		include_non_billable,
		page = 1,
		pageSize = 20
	} = event;

	if (!hotel_id) {
		console.error('[支付报表] 参数错误: 缺少hotel_id');
		return { code: -1, message: '缺少酒店ID' };
	}

	try {
		// 调试步骤1：查看原始支付记录
		console.error('[支付报表] 步骤1: 查看 fangtai_ord_payments 原始数据...');
		const rawPayments = await db.collection('fangtai_ord_payments').limit(5).get();
		console.error('[支付报表] fangtai_ord_payments 表数据量（limit 5）:', rawPayments.data ? rawPayments.data.length : 0);

		if (rawPayments.data && rawPayments.data.length > 0) {
			rawPayments.data.forEach((item, index) => {
				console.error(`[支付报表] 记录${index + 1}：ord_id: ${item.ord_id}`);
				console.error(`[支付报表] 记录${index + 1}：pay_action: ${item.pay_action}`);
				console.error(`[支付报表] 记录${index + 1}：pay_time_str: "${item.pay_time_str}"`);
				console.error(`[支付报表] 记录${index + 1}：pay_time: ${item.pay_time} (数据类型: ${typeof item.pay_time})`);
				console.error(`[支付报表] 记录${index + 1}：operator_id: ${item.operator_id}`);
				console.error('---');
			});
		} else {
			console.error('[支付报表] 警告：fangtai_ord_payments 表为空或查询失败！');
		}

		// 调试步骤1.1：查看订单表
		console.error('[支付报表] 步骤1.1: 查看 fangtai_ord 表...');
		const rawOrders = await db.collection('fangtai_ord').limit(3).get();
		console.error('[支付报表] fangtai_ord 表数据量（limit 3）:', rawOrders.data ? rawOrders.data.length : 0);

		if (rawOrders.data && rawOrders.data.length > 0) {
			rawOrders.data.forEach((item, index) => {
				console.error(`[支付报表] fangtai_ord 记录${index + 1}：`, {
					ord_id: item.ord_id,
					hotel_id: item.hotel_id,
					ord_status: item.ord_status
				});
			});
		} else {
			console.error('[支付报表] 警告：fangtai_ord 表为空！');
		}

		// 步骤2：构建聚合查询
		console.log('[支付报表-报表] 步骤2: 构建聚合管道查询...');
		let aggregation = db.collection('fangtai_ord_payments')
			.aggregate()
			.lookup({
				from: 'fangtai_ord',
				localField: 'ord_id',
				foreignField: 'ord_id',
				as: 'ord_info'
			})
			.lookup({
				from: 'hotel_operater',
				localField: 'operator_id',
				foreignField: 'operater_id',
				as: 'operator_info'
			});

		// 展开关联结果（取第一个元素）
		aggregation = aggregation.addFields({
			ord_info: $.arrayElemAt(['$ord_info', 0]),
			operator_info: $.arrayElemAt(['$operator_info', 0])
		});

		// 再关联人员表获取操作员姓名
		aggregation = aggregation.lookup({
			from: 'person',
			localField: 'operator_info.person_id',
			foreignField: 'person_id',
			as: 'person_info'
		});

		// 步骤3：构建筛选条件
		const matchConditions = {
			'ord_info.hotel_id': hotel_id
		};

		// 是否包含不计费订单
		if (!include_non_billable) {
			matchConditions.$or = [
				{ 'ord_info.ord_status': { $ne: '已取消' } },
				{ 'ord_info.cancel_bill_needed': true } // 已取消但需要计费的订单
			];
		}

		console.error('[支付报表] 步骤3: 应用筛选条件...');
		console.error('[支付报表] 筛选酒店ID:', hotel_id);
		console.error('[支付报表] 包含不计费:', include_non_billable);

		if (!include_non_billable) {
			console.error('[支付报表] 将过滤掉：cancel_bill_needed=false 的已取消订单');
		} else {
			console.error('[支付报表] 包含所有订单（包括已取消且不计费的订单）');
		}

		// 时间范围筛选
		if (date_a || date_b) {
			matchConditions.pay_time_str = {};
			if (date_a) {
				const startStr = date_a + ' 00:00:00';
				matchConditions.pay_time_str.$gte = startStr;
				console.error('[支付报表] 开始时间（字符串比较）:', startStr);
			}
			if (date_b) {
				const endStr = date_b + ' 23:59:59';
				matchConditions.pay_time_str.$lte = endStr;
				console.error('[支付报表] 结束时间（字符串比较）:', endStr);
			}
			console.error('[支付报表] 时间范围筛选条件:', JSON.stringify(matchConditions.pay_time_str));
		}

		// 订单ID模糊搜索
		if (ord_id) {
			matchConditions.ord_id = new RegExp(ord_id, 'i');
			console.error('[支付报表] 订单ID模糊搜索:', ord_id);
		}

		// 操作员ID筛选
		if (operator_ids && Array.isArray(operator_ids) && operator_ids.length > 0) {
			matchConditions.operator_id = { $in: operator_ids };
			console.error('[支付报表] 筛选操作员:', operator_ids);
		}

		console.error('[支付报表] 完整筛选条件:', JSON.stringify(matchConditions, null, 2));

		// 应用筛选条件
		aggregation = aggregation.match(matchConditions);

		// 投影字段（选择需要返回的字段）
		aggregation = aggregation.project({
			ord_payments_id: 1,
			ord_id: 1,
			pay_action: 1,
			pay_amount: 1,
			pay_type: 1,
			pay_time: 1,
			pay_time_str: 1,
			operator_id: 1,
			operator_name: $.arrayElemAt(['$person_info.name', 0]),
			tenant_name: '$ord_info.tenant_name', // 客人姓名
			ord_status: '$ord_info.ord_status' // 订单状态
		});

		// 排序：按支付时间倒序
		aggregation = aggregation.sort({
			pay_time_str: -1
		});

		console.error('[支付报表] 步骤4: 统计总数...');

		// 先统计总数（不分页）
		const countRes = await db.collection('fangtai_ord_payments')
			.aggregate()
			.lookup({
				from: 'fangtai_ord',
				localField: 'ord_id',
				foreignField: 'ord_id',
				as: 'ord_info'
			})
			.addFields({
				ord_info: $.arrayElemAt(['$ord_info', 0])
			})
			.match(matchConditions)
			.count('total')
			.end();

		const total = countRes.data && countRes.data.length > 0 ? countRes.data[0].total : 0;
		console.error('[支付报表] 符合条件的记录总数:', total);
		console.error('[支付报表] count查询结果:', JSON.stringify(countRes.data || []));

		if (total === 0) {
			console.error('[支付报表] 警告：没有找到符合条件的记录！请检查：');
			console.error('[支付报表]   1. hotel_id 是否正确');
			console.error('[支付报表]   2. pay_time_str 时间范围是否合理');
			console.error('[支付报表]   3. ord_id 是否存在于 fangtai_ord 表中');
		}

		// 步骤5：分页查询
		console.error('[支付报表] 步骤5: 分页查询 (page=' + page + ', pageSize=' + pageSize + ')...');
		const skip = (page - 1) * pageSize;
		aggregation = aggregation.skip(skip).limit(pageSize);

		const res = await aggregation.end();
		console.error('[支付报表] 查询到记录数:', res.data ? res.data.length : 0);

		if (res.data && res.data.length > 0) {
			console.error('[支付报表] 前3条数据示例:', JSON.stringify((res.data || []).slice(0, 3), null, 2));
		}

		// 步骤6：补充操作员姓名（处理集团管理员）
		const list = res.data || [];
		const groupIdSet = new Set();
		const operaterIdSet = new Set();

		list.forEach(row => {
			const oid = row.operator_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				if (gid) groupIdSet.add(gid);
			} else {
				operaterIdSet.add(oid);
			}
		});

		// 查询集团名称
		let groupMap = new Map();
		if (groupIdSet.size > 0) {
			const groupIds = Array.from(groupIdSet);
			const groupRes = await db.collection('hotel_group')
				.where({ group_id: dbCmd.in(groupIds) })
				.field({ group_id: true, group_name: true })
				.get();

			(groupRes.data || []).forEach(g => {
				if (g && g.group_id) {
					groupMap.set(g.group_id, g.group_name || '未知集团');
				}
			});
		}

		// 查询操作员姓名（补充 hotel_operater 表的 name 字段）
		let operaterMap = new Map();
		if (operaterIdSet.size > 0) {
			const operaterIds = Array.from(operaterIdSet);
			const opRes = await db.collection('hotel_operater')
				.where({ operater_id: dbCmd.in(operaterIds) })
				.field({ operater_id: true, name: true })
				.get();

			(opRes.data || []).forEach(op => {
				if (op && op.operater_id) {
					operaterMap.set(op.operater_id, op.name || '');
				}
			});
		}

		// 填充操作员姓名
		list.forEach(row => {
			const oid = row.operator_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				const gname = groupMap.get(gid);
				if (gname) {
					row.operator_name = gname + '（集团）';
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		// 步骤7：计算图表数据
		console.error('[支付报表] 步骤6: 计算图表统计...');
		const chartData = await calculateChartData_Report(event, db, dbCmd, $, matchConditions);
		console.error('[支付报表] 图表数据结果:', JSON.stringify(chartData));

		console.error('==================== [支付报表] 查询完成 ====================');

		return {
			code: 0,
			data: {
				list: list,
				total: total,
				chartData: chartData
			}
		};
	} catch (error) {
		console.error('[支付报表-异常] 查询支付报表时发生错误:', error);
		console.error('[支付报表-异常] 错误堆栈:', error.stack);
		return {
			code: -1,
			message: '查询支付报表失败: ' + error.message
		};
	}
}
/**
 * 计算支付报表的图表数据（按支付方式统计收支净额）
 */
async function calculateChartData_Report(event, db, dbCmd, $, matchConditions) {
	try {
		console.log('[支付报表-图表] 开始计算图表数据，筛选条件:', JSON.stringify(matchConditions));

		// 按支付方式分组统计收入和支出
		const statsRes = await db.collection('fangtai_ord_payments')
			.aggregate()
			.lookup({
				from: 'fangtai_ord',
				localField: 'ord_id',
				foreignField: 'ord_id',
				as: 'ord_info'
			})
			.addFields({
				ord_info: $.arrayElemAt(['$ord_info', 0])
			})
			.match(matchConditions)
			.group({
				_id: '$pay_type',
				totalIncome: $.sum(
					$.cond({
						if: $.or([
							$.eq(['$pay_action', '收款']),
							$.eq(['$pay_action', '收押金']),
							$.eq(['$pay_action', '其他消费'])
						]),
						then: '$pay_amount',
						else: 0
					})
				),
				totalExpense: $.sum(
					$.cond({
						if: $.or([
							$.eq(['$pay_action', '退押金']),
							$.eq(['$pay_action', '退款'])
						]),
						then: '$pay_amount',
						else: 0
					})
				)
			})
			.end();

		console.log('[支付报表-图表] 统计结果:', JSON.stringify(statsRes.data || []));

		// 构建图表数据
		const categories = [];
		const data = [];

		if (statsRes.data && statsRes.data.length > 0) {
			// 支付方式排序（常用的排在前面）
			const payTypeOrder = ["现金", "微信", "支付宝", "POS支付", "携程代收", "去哪儿网代收", "艺龙代收", "美团代收", "飞猪代收", "途家代收", "智行", "其他"];

			// 将统计结果转为 Map
			const statsMap = new Map();
			statsRes.data.forEach(item => {
				const payType = item._id || '未知';
				const net = (item.totalIncome || 0) - (item.totalExpense || 0);
				statsMap.set(payType, net);
			});

			// 按预定义顺序添加数据
			payTypeOrder.forEach(payType => {
				if (statsMap.has(payType)) {
					categories.push(payType);
					data.push(statsMap.get(payType));
					statsMap.delete(payType); // 标记已处理
				}
			});

			// 添加其他未预定义的支付方式
			const otherPayTypes = Array.from(statsMap.keys());
			otherPayTypes.forEach(payType => {
				categories.push(payType);
				data.push(statsMap.get(payType));
			});
		}

		return {
			categories: categories,
			series: [{
				name: '净收款',
				data: data
			}]
		};
	} catch (error) {
		console.error('[支付报表-异常] 计算图表数据失败:', error);
		return {
			categories: [],
			series: [{
				name: '净收款',
				data: []
			}]
		};
	}
}

/**
 * 导出支付财务报表到Excel（不分页，返回全部数据）
 */
async function exportPaymentFinance_Report(event, db, dbCmd, $) {
	console.log('[支付报表-导出] exportPaymentFinance 接收参数:', event);

	const {
		hotel_id,
		date_a,
		date_b,
		ord_id,
		operator_ids,
		include_non_billable
	} = event;

	if (!hotel_id) {
		console.error('[支付报表-导出] 参数错误: 缺少hotel_id');
		return { code: -1, message: '缺少酒店ID' };
	}

	try {
		// 构建聚合查询（与查询报表相同）
		let aggregation = db.collection('fangtai_ord_payments')
			.aggregate()
			.lookup({
				from: 'fangtai_ord',
				localField: 'ord_id',
				foreignField: 'ord_id',
				as: 'ord_info'
			})
			.lookup({
				from: 'hotel_operater',
				localField: 'operator_id',
				foreignField: 'operater_id',
				as: 'operator_info'
			})
			.addFields({
				ord_info: $.arrayElemAt(['$ord_info', 0]),
				operator_info: $.arrayElemAt(['$operator_info', 0])
			})
			.lookup({
				from: 'person',
				localField: 'operator_info.person_id',
				foreignField: 'person_id',
				as: 'person_info'
			});

		let matchConditions = {
			'ord_info.hotel_id': hotel_id
		};

		// 是否包含不计费订单
		if (!include_non_billable) {
			matchConditions.$or = [
				{ 'ord_info.ord_status': { $ne: '已取消' } },
				{ 'ord_info.cancel_bill_needed': true } // 已取消但需要计费的订单
			];
		}

		// 时间范围筛选
		if (date_a || date_b) {
			matchConditions.pay_time_str = {};
			if (date_a) {
				const startStr = date_a + ' 00:00:00';
				matchConditions.pay_time_str.$gte = startStr;
			}
			if (date_b) {
				const endStr = date_b + ' 23:59:59';
				matchConditions.pay_time_str.$lte = endStr;
			}
		}

		if (ord_id) {
			matchConditions.ord_id = new RegExp(ord_id, 'i');
		}

		if (operator_ids && Array.isArray(operator_ids) && operator_ids.length > 0) {
			matchConditions.operator_id = { $in: operator_ids };
		}

		aggregation = aggregation.match(matchConditions);

		aggregation = aggregation.project({
			ord_id: 1,
			pay_action: 1,
			pay_amount: 1,
			pay_type: 1,
			pay_time_str: 1,
			operator_id: 1,
			operator_name: $.arrayElemAt(['$person_info.name', 0]),
			tenant_name: '$ord_info.tenant_name', // 客人姓名
			ord_status: '$ord_info.ord_status', // 订单状态
			companion_info: '$ord_info.companion_info' // 同行人员（报表导出）
		});

		// 排序：按支付时间倒序
		aggregation = aggregation.sort({
			pay_time_str: -1
		});

		// 查询全部数据（不分页）
		const res = await aggregation.end();
		const list = res.data || [];

		// 补充操作员姓名（处理集团管理员）
		const groupIdSet = new Set();
		const operaterIdSet = new Set();

		list.forEach(row => {
			const oid = row.operator_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				if (gid) groupIdSet.add(gid);
			} else {
				operaterIdSet.add(oid);
			}
		});

		let groupMap = new Map();
		if (groupIdSet.size > 0) {
			const groupIds = Array.from(groupIdSet);
			const groupRes = await db.collection('hotel_group')
				.where({ group_id: dbCmd.in(groupIds) })
				.field({ group_id: true, group_name: true })
				.get();

			(groupRes.data || []).forEach(g => {
				if (g && g.group_id) {
					groupMap.set(g.group_id, g.group_name || '未知集团');
				}
			});
		}

		let operaterMap = new Map();
		if (operaterIdSet.size > 0) {
			const operaterIds = Array.from(operaterIdSet);
			const opRes = await db.collection('hotel_operater')
				.where({ operater_id: dbCmd.in(operaterIds) })
				.field({ operater_id: true, name: true })
				.get();

			(opRes.data || []).forEach(op => {
				if (op && op.operater_id) {
					operaterMap.set(op.operater_id, op.name || '');
				}
			});
		}

		list.forEach(row => {
			const oid = row.operator_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				const gname = groupMap.get(gid);
				if (gname) {
					row.operator_name = gname + '（集团）';
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		console.log('[支付报表-导出] 导出数据总数:', list.length);

		return {
			code: 0,
			data: {
				list: list,
				url: null  // 前端会根据 list 生成 Excel 文件
			},
			message: '数据查询成功，请在前端生成Excel'
		};
	} catch (error) {
		console.error('[支付报表-导出] 导出支付报表失败:', error);
		return {
			code: -1,
			message: '导出支付报表失败: ' + error.message
		};
	}
}
/**
 * 记账财务报表查询（带分页、筛选、统计图表）
 */
async function accbookFinance_Report(event, db, dbCmd, $) {
	console.error('==================== [记账报表] 开始查询 ====================');

	const {
		hotel_id,
		date_a,
		date_b,
		io_type,
		operator_ids,
		page = 1,
		pageSize = 20
	} = event;

	if (!hotel_id) {
		console.error('[记账报表] 参数错误: 缺少hotel_id');
		return { code: -1, message: '缺少酒店ID' };
	}

	try {
		// 步骤1：构建聚合查询
		console.log('[记账报表] 步骤1: 构建聚合管道查询...');
		let aggregation = db.collection('acc_book')
			.aggregate()
			.lookup({
				from: 'hotel',
				localField: 'hotel_id',
				foreignField: 'hotel_id',
				as: 'hotel_info'
			})
			.lookup({
				from: 'hotel_operater',
				localField: 'operater_id',
				foreignField: 'operater_id',
				as: 'operator_info'
			});

		// 展开关联结果（取第一个元素）
		aggregation = aggregation.addFields({
			hotel_info: $.arrayElemAt(['$hotel_info', 0]),
			operator_info: $.arrayElemAt(['$operator_info', 0])
		});

		// 再关联人员表获取操作员姓名
		aggregation = aggregation.lookup({
			from: 'person',
			localField: 'operator_info.person_id',
			foreignField: 'person_id',
			as: 'person_info'
		});

		// 步骤2：构建筛选条件
		const matchConditions = {
			hotel_id: hotel_id
		};

		console.error('[记账报表] 步骤2: 应用筛选条件...');
		console.error('[记账报表] 筛选酒店ID:', hotel_id);

		// 时间范围筛选
		if (date_a || date_b) {
			matchConditions.book_time_str = {};
			if (date_a) {
				const startStr = date_a + ' 00:00:00';
				matchConditions.book_time_str.$gte = startStr;
				console.error('[记账报表] 开始时间（字符串比较）:', startStr);
			}
			if (date_b) {
				const endStr = date_b + ' 23:59:59';
				matchConditions.book_time_str.$lte = endStr;
				console.error('[记账报表] 结束时间（字符串比较）:', endStr);
			}
			console.error('[记账报表] 时间范围筛选条件:', JSON.stringify(matchConditions.book_time_str));
		}

		// 收支类型筛选
		if (io_type) {
			matchConditions.io_type = io_type;
			console.error('[记账报表] 筛选收支类型:', io_type);
		}

		// 操作员ID筛选
		if (operator_ids && Array.isArray(operator_ids) && operator_ids.length > 0) {
			matchConditions.operater_id = { $in: operator_ids };
			console.error('[记账报表] 筛选操作员:', operator_ids);
		}

		console.error('[记账报表] 完整筛选条件:', JSON.stringify(matchConditions, null, 2));

		// 应用筛选条件
		aggregation = aggregation.match(matchConditions);

		// 投影字段（选择需要返回的字段）
		aggregation = aggregation.project({
			acc_id: 1,
			io_type: 1,
			amount: 1,
			book_time_str: 1,
			category: 1,
			pay_type: 1,
			remark: 1,
			operater_id: 1,
			operator_name: $.arrayElemAt(['$person_info.name', 0])
		});

		// 排序：按记账时间倒序
		aggregation = aggregation.sort({
			book_time_str: -1
		});

		console.error('[记账报表] 步骤3: 统计总数...');

		// 先统计总数（不分页）
		const countRes = await db.collection('acc_book')
			.aggregate()
			.match(matchConditions)
			.count('total')
			.end();

		const total = countRes.data && countRes.data.length > 0 ? countRes.data[0].total : 0;
		console.error('[记账报表] 符合条件的记录总数:', total);

		// 步骤4：分页查询
		console.error('[记账报表] 步骤4: 分页查询 (page=' + page + ', pageSize=' + pageSize + ')...');
		const skip = (page - 1) * pageSize;
		aggregation = aggregation.skip(skip).limit(pageSize);

		const res = await aggregation.end();
		console.error('[记账报表] 查询到记录数:', res.data ? res.data.length : 0);

		// 步骤5：补充操作员姓名（处理集团管理员）
		const list = res.data || [];
		const groupIdSet = new Set();
		const operaterIdSet = new Set();

		list.forEach(row => {
			const oid = row.operater_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				if (gid) groupIdSet.add(gid);
			} else {
				operaterIdSet.add(oid);
			}
		});

		// 查询集团名称
		let groupMap = new Map();
		if (groupIdSet.size > 0) {
			const groupIds = Array.from(groupIdSet);
			const groupRes = await db.collection('hotel_group')
				.where({ group_id: dbCmd.in(groupIds) })
				.field({ group_id: true, group_name: true })
				.get();

			(groupRes.data || []).forEach(g => {
				if (g && g.group_id) {
					groupMap.set(g.group_id, g.group_name || '未知集团');
				}
			});
		}

		// 查询操作员姓名（补充 hotel_operater 表的 name 字段）
		let operaterMap = new Map();
		if (operaterIdSet.size > 0) {
			const operaterIds = Array.from(operaterIdSet);
			const opRes = await db.collection('hotel_operater')
				.where({ operater_id: dbCmd.in(operaterIds) })
				.field({ operater_id: true, name: true })
				.get();

			(opRes.data || []).forEach(op => {
				if (op && op.operater_id) {
					operaterMap.set(op.operater_id, op.name || '');
				}
			});
		}

		// 填充操作员姓名
		list.forEach(row => {
			const oid = row.operater_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				const gname = groupMap.get(gid);
				if (gname) {
					row.operator_name = gname + '（集团）';
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		// 步骤6：计算图表数据
		console.error('[记账报表] 步骤5: 计算图表统计...');
		const chartData = await calculateAccbookChartData_Report(event, db, dbCmd, $, matchConditions);
		console.error('[记账报表] 图表数据结果:', JSON.stringify(chartData));

		console.error('==================== [记账报表] 查询完成 ====================');

		return {
			code: 0,
			data: {
				list: res.data || [],
				total: total,
				chartData: chartData
			}
		};
	} catch (error) {
		console.error('[记账报表-异常] 查询失败:', error);
		console.error('[记账报表-异常] 错误堆栈:', error.stack);
		return {
			code: -1,
			message: '查询记账报表失败: ' + error.message
		};
	}
}
/**
 * 计算记账报表的图表数据（按支付方式统计收支净额）
 */
async function calculateAccbookChartData_Report(event, db, dbCmd, $, matchConditions) {
	try {
		console.log('[记账报表-图表] 开始计算图表数据，筛选条件:', JSON.stringify(matchConditions));

		// 按支付方式分组统计收入和支出
		const statsRes = await db.collection('acc_book')
			.aggregate()
			.match(matchConditions)
			.group({
				_id: '$pay_type',
				totalIncome: $.sum(
					$.cond({
						if: $.eq(['$io_type', '收入']),
						then: '$amount',
						else: 0
					})
				),
				totalExpense: $.sum(
					$.cond({
						if: $.eq(['$io_type', '支出']),
						then: '$amount',
						else: 0
					})
				)
			})
			.end();

		console.log('[记账报表-图表] 统计结果:', JSON.stringify(statsRes.data || []));

		// 构建图表数据
		const categories = [];
		const data = [];

		if (statsRes.data && statsRes.data.length > 0) {
			// 支付方式排序（常用的排在前面）
			const payTypeOrder = ["现金", "微信", "支付宝", "POS支付", "携程代收", "去哪儿网代收", "艺龙代收", "美团代收", "飞猪代收", "途家代收", "智行", "其他"];

			// 将统计结果转为 Map
			const statsMap = new Map();
			statsRes.data.forEach(item => {
				const payType = item._id || '未知';
				const net = (item.totalIncome || 0) - (item.totalExpense || 0);
				statsMap.set(payType, net);
			});

			// 按预定义顺序添加数据
			payTypeOrder.forEach(payType => {
				if (statsMap.has(payType)) {
					categories.push(payType);
					data.push(statsMap.get(payType));
					statsMap.delete(payType); // 标记已处理
				}
			});

			// 添加其他未预定义的支付方式
			const otherPayTypes = Array.from(statsMap.keys());
			otherPayTypes.forEach(payType => {
				categories.push(payType);
				data.push(statsMap.get(payType));
			});
		}

		return {
			categories: categories,
			series: [{
				name: '净收支',
				data: data
			}]
		};
	} catch (error) {
		console.error('[记账报表-异常] 计算图表数据失败:', error);
		return {
			categories: [],
			series: [{
				name: '净收支',
				data: []
			}]
		};
	}
}
/**
 * 导出记账财务报表到Excel（不分页，返回全部数据）
 */
async function exportAccbookFinance_Report(event, db, dbCmd, $) {
	console.log('[记账报表-导出] exportAccbookFinance 接收参数:', event);

	const {
		hotel_id,
		date_a,
		date_b,
		io_type,
		operator_ids
	} = event;

	if (!hotel_id) {
		console.error('[记账报表-导出] 参数错误: 缺少hotel_id');
		return { code: -1, message: '缺少酒店ID' };
	}

	try {
		// 构建聚合查询（与查询报表相同）
		let aggregation = db.collection('acc_book')
			.aggregate()
			.lookup({
				from: 'hotel_operater',
				localField: 'operater_id',
				foreignField: 'operater_id',
				as: 'operator_info'
			})
			.addFields({
				operator_info: $.arrayElemAt(['$operator_info', 0])
			})
			.lookup({
				from: 'person',
				localField: 'operator_info.person_id',
				foreignField: 'person_id',
				as: 'person_info'
			});

		let matchConditions = {
			hotel_id: hotel_id
		};

		// 时间范围筛选
		if (date_a || date_b) {
			matchConditions.book_time_str = {};
			if (date_a) {
				const startStr = date_a + ' 00:00:00';
				matchConditions.book_time_str.$gte = startStr;
			}
			if (date_b) {
				const endStr = date_b + ' 23:59:59';
				matchConditions.book_time_str.$lte = endStr;
			}
		}

		// 收支类型筛选
		if (io_type) {
			matchConditions.io_type = io_type;
		}

		// 操作员ID筛选
		if (operator_ids && Array.isArray(operator_ids) && operator_ids.length > 0) {
			matchConditions.operater_id = { $in: operator_ids };
		}

		aggregation = aggregation.match(matchConditions);

		aggregation = aggregation.project({
			acc_id: 1,
			io_type: 1,
			amount: 1,
			book_time_str: 1,
			category: 1,
			pay_type: 1,
			remark: 1,
			operater_id: 1,
			operator_name: $.arrayElemAt(['$person_info.name', 0])
		});

		// 排序：按记账时间倒序
		aggregation = aggregation.sort({
			book_time_str: -1
		});

		// 查询全部数据（不分页）
		const res = await aggregation.end();

		// 补充操作员姓名（处理集团管理员）
		const list = res.data || [];
		const groupIdSet = new Set();
		const operaterIdSet = new Set();

		list.forEach(row => {
			const oid = row.operater_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				if (gid) groupIdSet.add(gid);
			} else {
				operaterIdSet.add(oid);
			}
		});

		// 查询集团名称
		let groupMap = new Map();
		if (groupIdSet.size > 0) {
			const groupIds = Array.from(groupIdSet);
			const groupRes = await db.collection('hotel_group')
				.where({ group_id: dbCmd.in(groupIds) })
				.field({ group_id: true, group_name: true })
				.get();

			(groupRes.data || []).forEach(g => {
				if (g && g.group_id) {
					groupMap.set(g.group_id, g.group_name || '未知集团');
				}
			});
		}

		// 查询操作员姓名
		let operaterMap = new Map();
		if (operaterIdSet.size > 0) {
			const operaterIds = Array.from(operaterIdSet);
			const opRes = await db.collection('hotel_operater')
				.where({ operater_id: dbCmd.in(operaterIds) })
				.field({ operater_id: true, name: true })
				.get();

			(opRes.data || []).forEach(op => {
				if (op && op.operater_id) {
					operaterMap.set(op.operater_id, op.name || '');
				}
			});
		}

		// 填充操作员姓名
		list.forEach(row => {
			const oid = row.operater_id || '';
			if (!oid) return;

			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				const gname = groupMap.get(gid);
				if (gname) {
					row.operator_name = gname + '（集团）';
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		console.log('[记账报表-导出] 导出数据总数:', res.data ? res.data.length : 0);

		return {
			code: 0,
			data: {
				list: list,
				url: null  // 前端会根据 list 生成 Excel 文件
			},
			message: '数据查询成功，请在前端生成Excel'
		};
	} catch (error) {
		console.error('[记账报表-导出] 导出记账报表失败:', error);
		return {
			code: -1,
			message: '导出记账报表失败: ' + error.message
		};
	}
}
/**
 * 仪表盘综合报表（订单统计分析）
 */
async function dashboardReport(event, db, dbCmd, $) {
	console.error('==================== [仪表盘报表] 开始查询 ====================');
	console.error('[仪表盘报表] 接收参数:', JSON.stringify(event, null, 2));

	const {
		hotel_id,
		dateA,
		dateB,
		granularity = 'daily',  // 时间粒度：daily-按天, weekly-按周, monthly-按月
		rangeMode,
		room_statuses,  // 订单状态数组
		channels,  // 渠道数组
		spec_ids,  // 房型ID数组
		pay_types,  // 支付方式数组
		keyword,  // 关键词搜索（客人姓名或手机号）
		show_arrear  // 是否只显示欠款订单
	} = event;

	if (!hotel_id) {
		console.error('[仪表盘报表-参数] 缺少hotel_id');
		return { code: -1, message: '缺少酒店ID' };
	}

	if (!dateA || !dateB) {
		console.error('[仪表盘报表-参数] 缺少时间范围');
		return { code: -1, message: '缺少时间范围参数' };
	}

	try {
		// 构建基础筛选条件
		const baseMatch = {
			hotel_id: hotel_id
		};

		// 时间范围筛选
		const startDateStr = dateA + ' 00:00:00';
		const endDateStr = dateB + ' 23:59:59';
		baseMatch.ord_time_str = {
			$gte: startDateStr,
			$lte: endDateStr
		};

		// 订单状态筛选
		if (room_statuses && Array.isArray(room_statuses) && room_statuses.length > 0) {
			baseMatch.ord_status = dbCmd.in(room_statuses);
		}

		// 渠道筛选
		if (channels && Array.isArray(channels) && channels.length > 0) {
			baseMatch.ord_from = dbCmd.in(channels);
		}

		// 支付方式筛选
		if (pay_types && Array.isArray(pay_types) && pay_types.length > 0) {
			baseMatch.ord_pay_type = dbCmd.in(pay_types);
		}

		// 关键词搜索（客人姓名或手机号）
		if (keyword && keyword.trim()) {
			const keywordPattern = new RegExp(keyword.trim(), 'i');
			baseMatch.$or = [
				{ tenant_name: keywordPattern },
				{ phone_no: keywordPattern }
			];
		}

		// 只显示欠款订单
		if (show_arrear) {
			baseMatch.arrears_amount = dbCmd.gt(0);
		}

		console.error('[仪表盘报表] 完整筛选条件:', JSON.stringify(baseMatch, null, 2));

		// 查询所有符合条件的订单
		const allOrdersRes = await db.collection('fangtai_ord')
			.where(baseMatch)
			.field({
				ord_id: true,
				ord_time_str: true,
				ord_status: true,
				ord_from: true,
				ord_pay_type: true,
				total_price: true,
				arrears_amount: true,
				cancel_bill_needed: true
			})
			.get();

		const allOrders = allOrdersRes.data || [];
		console.error('[仪表盘报表] 查询到订单总数:', allOrders.length);

		// 过滤掉不计费的已取消订单
		const validOrders = allOrders.filter(ord => {
			if (ord.ord_status === '已取消' && !ord.cancel_bill_needed) {
				return false;  // 已取消且不计费的订单不统计
			}
			return true;
		});

		console.error('[仪表盘报表] 有效订单数量（排除不计费取消订单）:', validOrders.length);

		// 1. 计算汇总数据
		const summary = calculateSummary(validOrders);
		console.error('[仪表盘报表] 汇总统计完成:', summary);

		// 2. 按时间粒度统计（日/周/月）
		const daily = await calculateDaily(validOrders, granularity, dateA, dateB);
		console.error('[仪表盘报表] 时间序列统计完成:', daily.length, '个数据点');

		// 3. 按支付方式统计
		const byPayType = calculateByPayType(validOrders);
		console.error('[仪表盘报表] 按支付方式统计:', byPayType.length, '种支付方式');

		// 4. 按渠道统计
		const byChannel = calculateByChannel(validOrders);
		console.error('[仪表盘报表] 按渠道统计:', byChannel.length, '个渠道');

		// 5. 按房型统计（需要关联房间订单表）
		const bySpec = await calculateBySpec(db, dbCmd, validOrders, spec_ids);
		console.error('[仪表盘报表] 按房型统计:', bySpec.length, '种房型');

		console.error('[仪表盘报表] 查询完成');

		return {
			code: 0,
			data: {
				summary,
				daily,
				byPayType,
				byChannel,
				bySpec
			}
		};
	} catch (error) {
		console.error('[仪表盘报表-异常] 查询失败:', error);
		console.error('[仪表盘报表-异常] 错误堆栈:', error.stack);
		return {
			code: -1,
			message: '查询仪表盘报表失败: ' + error.message
		};
	}
}
/**
 * 计算汇总统计数据（订单数、取消率、入住率、收入、ADR、RevPAR等）
 */
async function calculateSummary(db, dbCmd, hotel_id, validOrders, allOrders, dateA, dateB) {
	// 订单总数（有效订单）
	const orders = validOrders.length;

	// 取消订单数（所有订单中的已取消订单）
	const cancelledOrders = allOrders.filter(ord => ord.ord_status === '已取消').length;

	// 取消率
	const cancelRate = allOrders.length > 0 ? cancelledOrders / allOrders.length : 0;

	// 总收入（有效订单的总价）
	const revenue = validOrders.reduce((sum, ord) => sum + (ord.total_price || 0), 0);

	// 欠款总额
	const arrearsAmount = validOrders.reduce((sum, ord) => sum + (ord.arrears_amount || 0), 0);

	// 计算间夜数和入住率
	let roomNights = 0;  // 总间夜数
	let occupiedRoomNights = 0;  // 实际入住间夜数

	// 计算日期范围的天数
	const startDate = new Date(dateA);
	const endDate = new Date(dateB);
	const dayCount = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

	// 查询所有有效订单的房间明细
	const ordIds = validOrders.map(ord => ord.ord_id);

	if (ordIds.length > 0) {
		const roomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: dbCmd.in(ordIds)
			})
			.field({
				ord_room_id: true,
				ord_id: true,
				check_in_time: true,
				check_out_time: true,
				room_status: true
			})
			.get();

		const rooms = roomsRes.data || [];

		// 计算间夜数和入住间夜数
		rooms.forEach(room => {
			if (room.check_in_time && room.check_out_time) {
				const checkIn = new Date(room.check_in_time);
				const checkOut = new Date(room.check_out_time);
				const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
				roomNights += nights > 0 ? nights : 0;

				// 只统计已入住或已退房的房间
				if (room.room_status === '已入住' || room.room_status === '已退房') {
					// 计算与统计时间范围的重叠部分
					const overlapStart = checkIn > startDate ? checkIn : startDate;
					const overlapEnd = checkOut < endDate ? checkOut : endDate;

					// 如果有重叠，计算重叠的天数
					if (overlapStart < overlapEnd) {
						const overlapNights = Math.ceil((overlapEnd - overlapStart) / (1000 * 60 * 60 * 24));
						occupiedRoomNights += overlapNights > 0 ? overlapNights : 0;
					}
				}
			}
		});
	}

	// 查询酒店总房间数
	const hotelRoomsRes = await db.collection('hotel_room')
		.where({ hotel_id: hotel_id })
		.count();
	const totalRooms = hotelRoomsRes.total || 0;

	// 入住率 = 实际入住间夜数 / (总房间数 × 天数)
	const occupancy = (totalRooms > 0 && dayCount > 0)
		? occupiedRoomNights / (totalRooms * dayCount)
		: 0;

	// ADR (Average Daily Rate) 平均房价 = 总收入 / 总间夜数
	const adr = roomNights > 0 ? revenue / roomNights : 0;

	// RevPAR (Revenue Per Available Room) 每间可售房收入 = 总收入 / (总房间数 × 天数)
	const revpar = (totalRooms > 0 && dayCount > 0)
		? revenue / (totalRooms * dayCount)
		: 0;

	return {
		orders,  // 订单总数
		cancelled_orders: cancelledOrders,  // 取消订单数
		cancel_rate: cancelRate,  // 取消率
		room_nights: roomNights,  // 总间夜数
		occupancy,  // 入住率
		revenue,  // 总收入
		adr,  // 平均房价
		revpar,  // 每间可售房收入
		arrears_amount: arrearsAmount  // 欠款总额
	};
}

/**
 * 按时间粒度统计（日/周/月）
 */
async function calculateDaily(validOrders, granularity, dateA, dateB) {
	if (granularity === 'weekly') {
		// 按周统计
		return calculateWeekly(validOrders, dateA, dateB);
	}

	// 按日统计（默认）
	const dailyMap = new Map();

	validOrders.forEach(ord => {
		// 提取日期部分（yyyy-MM-dd）
		const dateStr = ord.ord_time_str ? ord.ord_time_str.substring(0, 10) : '';
		if (!dateStr) return;

		if (!dailyMap.has(dateStr)) {
			dailyMap.set(dateStr, {
				date: dateStr,
				revenue: 0,
				orders: 0
			});
		}

		const dayData = dailyMap.get(dateStr);
		dayData.revenue += ord.total_price || 0;
		dayData.orders += 1;
	});

	// 转为数组并按日期排序
	const daily = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return daily;
}

/**
 * 按周统计（周一到周日为一周）
 */
function calculateWeekly(validOrders, dateA, dateB) {
	const weeklyMap = new Map();

	validOrders.forEach(ord => {
		const dateStr = ord.ord_time_str ? ord.ord_time_str.substring(0, 10) : '';
		if (!dateStr) return;

		// 解析日期
		const date = new Date(dateStr);

		// 获取该日期所在周的键（格式：yyyy-MM-dd~yyyy-MM-dd）
		const weekKey = getWeekKey(date);

		if (!weeklyMap.has(weekKey)) {
			weeklyMap.set(weekKey, {
				date: weekKey,
				revenue: 0,
				orders: 0
			});
		}

		const weekData = weeklyMap.get(weekKey);
		weekData.revenue += ord.total_price || 0;
		weekData.orders += 1;
	});

	// 转为数组并按日期排序
	const weekly = Array.from(weeklyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return weekly;
}

/**
 * 获取指定日期所在周的键（周一到周日）
 * 返回格式：yyyy-MM-dd~yyyy-MM-dd（例如：2024-01-01~2024-01-07）
 */
function getWeekKey(date) {
	const day = date.getDay();
	const diff = day === 0 ? -6 : 1 - day;  // 计算到周一的偏移量（周日为0，需要回退6天）

	const monday = new Date(date);
	monday.setDate(date.getDate() + diff);

	const sunday = new Date(monday);
	sunday.setDate(monday.getDate() + 6);

	const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

	return `${fmt(monday)}~${fmt(sunday)}`;
}
/**
 * 计算每日订单状态堆叠数据
 */
async function calculateDailyStatusStack(allOrders, granularity, dateA, dateB) {
	if (granularity === 'weekly') {
		// 如果是周粒度，调用周统计
		return calculateWeeklyStatusStack(allOrders, dateA, dateB);
	}

	// 按日期分组统计各状态订单数
	const dailyMap = new Map();

	allOrders.forEach(ord => {
		const dateStr = ord.ord_time_str ? ord.ord_time_str.substring(0, 10) : '';
		if (!dateStr) return;

		if (!dailyMap.has(dateStr)) {
			dailyMap.set(dateStr, {
				date: dateStr,
				reserved: 0,
				occupied: 0,
				checkout: 0,
				cancelled: 0
			});
		}

		const dayData = dailyMap.get(dateStr);

		// 根据订单状态累加到对应分类
		if (ord.ord_status === '待入住' || ord.ord_status === '部分入住') {
			dayData.reserved += 1;
		} else if (ord.ord_status === '已入住' || ord.ord_status === '部分退房') {
			dayData.occupied += 1;
		} else if (ord.ord_status === '已退房') {
			dayData.checkout += 1;
		} else if (ord.ord_status === '已取消') {
			dayData.cancelled += 1;
		}
	});

	// 转为数组并按日期排序
	const daily = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return daily;
}

/**
 * 计算每周订单状态堆叠数据
 */
function calculateWeeklyStatusStack(allOrders, dateA, dateB) {
	const weeklyMap = new Map();

	allOrders.forEach(ord => {
		const dateStr = ord.ord_time_str ? ord.ord_time_str.substring(0, 10) : '';
		if (!dateStr) return;

		const date = new Date(dateStr);
		const weekKey = getWeekKey(date);

		if (!weeklyMap.has(weekKey)) {
			weeklyMap.set(weekKey, {
				date: weekKey,
				reserved: 0,
				occupied: 0,
				checkout: 0,
				cancelled: 0
			});
		}

		const weekData = weeklyMap.get(weekKey);

		if (ord.ord_status === '待入住' || ord.ord_status === '部分入住') {
			weekData.reserved += 1;
		} else if (ord.ord_status === '已入住' || ord.ord_status === '部分退房') {
			weekData.occupied += 1;
		} else if (ord.ord_status === '已退房') {
			weekData.checkout += 1;
		} else if (ord.ord_status === '已取消') {
			weekData.cancelled += 1;
		}
	});

	const weekly = Array.from(weeklyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return weekly;
}

/**
 * 按支付方式统计收款数据
 * 需要关联 fangtai_ord_payments 表查询支付记录
 */
async function calculateByPayType(db, dbCmd, validOrders) {
	console.error('[按支付方式统计] 开始计算，订单数', validOrders.length);

	if (validOrders.length === 0) {
		console.error('[按支付方式统计] 无有效订单，返回空');
		return [];
	}

	const ordIds = validOrders.map(ord => ord.ord_id);
	console.error('[按支付方式统计] 订单ID列表（前5个）:', ordIds.slice(0, 5));

	// 查询所有相关订单的支付记录
	const paymentsRes = await db.collection('fangtai_ord_payments')
		.where({
			ord_id: dbCmd.in(ordIds)
		})
		.field({
			ord_payments_id: true,
			ord_id: true,
			pay_type: true,
			pay_action: true,
			pay_amount: true
		})
		.get();

	const payments = paymentsRes.data || [];
	console.error('[按支付方式统计] 查询到支付记录数:', payments.length);

	// 如果没有支付记录，返回空数组
	if (payments.length === 0) {
		console.error('[按支付方式统计] 没有找到任何支付记录，可能订单尚未收款');
		return [];
	}

	// 按支付方式分组统计
	const payTypeMap = new Map();

	payments.forEach((payment, index) => {
		const payType = payment.pay_type || '未知';
		const payAmount = payment.pay_amount || 0;

		// 打印前3条支付记录用于调试
		if (index < 3) {
			console.error(`[按支付方式统计] 支付记录 ${index + 1}:`, {
				ord_payments_id: payment.ord_payments_id,
				ord_id: payment.ord_id,
				pay_type: payType,
				pay_action: payment.pay_action,
				pay_amount: payAmount
			});
		}

		if (!payTypeMap.has(payType)) {
			payTypeMap.set(payType, {
				pay_type: payType,
				count: 0, // 支付笔数
				total_amount: 0 // 总金额
			});
		}

		const data = payTypeMap.get(payType);
		data.count += 1;
		data.total_amount += payAmount;
	});

	// 转为数组并按金额降序排序
	const payTypes = Array.from(payTypeMap.values()).sort((a, b) => b.total_amount - a.total_amount);

	console.error('[按支付方式统计] 结果:', JSON.stringify(payTypes, null, 2));

	return payTypes;
}


/**
 * 按渠道来源统计
 */
async function calculateByChannel(validOrders) {
	const channelMap = new Map();

	validOrders.forEach(ord => {
		const channel = ord.ord_from || '未知';

		if (!channelMap.has(channel)) {
			channelMap.set(channel, {
				channel,
				revenue: 0,
				orders: 0
			});
		}

		const channelData = channelMap.get(channel);
		channelData.revenue += ord.total_price || 0;
		channelData.orders += 1;
	});

	// 转为数组并按营收降序排序
	const byChannel = Array.from(channelMap.values()).sort((a, b) => b.revenue - a.revenue);

	return byChannel;
}
/**
 * 按房型统计，需要关联 room_night_price
 * 查询路径：fangtai_ord_room -> hotel_room -> hotel_room_spec
 * 或者直接从房间夜价 room_night_price
 */
async function calculateBySpec(db, dbCmd, validOrders) {
	console.error('[按房型统计] ========== 开始计算==========');
	console.error('[按房型统计] 订单数', validOrders.length);
	const ordIds = validOrders.map(ord => ord.ord_id);
	console.error('[按房型统计] 订单ID列表（前5个）:', ordIds.slice(0, 5));

	if (ordIds.length === 0) {
		console.error('[按房型统计] 无有效订单，返回空');
		return [];
	}

	try {
		// 步骤1：查询订单房间记录
		console.error('[按房型统计] 步骤1: 查询 fangtai_ord_room');

		// 先查询总记录数用于调试
		const totalRoomsRes = await db.collection('fangtai_ord_room')
			.count();
		console.error('[按房型统计] fangtai_ord_room 表总记录数:', totalRoomsRes.total);

		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: db.command.in(ordIds)
			})
			.get();

		const ordRooms = ordRoomsRes.data || [];
		console.error('[按房型统计] 查询到订单房间记录:', ordRooms.length);

		if (ordRooms.length > 0) {
			console.error('[按房型统计] 第一条订单房间', {
				ord_room_id: ordRooms[0].ord_room_id,
				ord_id: ordRooms[0].ord_id,
				room_id: ordRooms[0].room_id,
				room_night_price: ordRooms[0].room_night_price
			});
		} else {
			console.error('[按房型统计] 没有找到任何订单房间记录');
			console.error('[按房型统计] 可能原因：订单尚未分配房间或数据不一致..');

			// 尝试查询第一个订单的房间记录用于调试
			if (ordIds.length > 0) {
				const firstOrdId = ordIds[0];
				console.error('[按房型统计] 测试第一个订单ID:', firstOrdId);

				const testRoomRes = await db.collection('fangtai_ord_room')
					.where({
						ord_id: firstOrdId
					})
					.get();

				console.error('[按房型统计] 单独查询第一个订单的房间记录', testRoomRes.data.length);
				if (testRoomRes.data.length > 0) {
					console.error('[按房型统计] 第一个订单的房间详情:', testRoomRes.data[0]);
				}
			}

			return [];
		}

		// 步骤2：调试数据类型
		console.error('[按房型统计] 步骤2: 调试数据类型');

		// 取一条样本记录检查数据结构
		const sampleOrdRoom = ordRooms[0];
		console.error('[按房型统计] fangtai_ord_room 样本记录:', {
			ord_room_id: sampleOrdRoom.ord_room_id,
			room_id: sampleOrdRoom.room_id,
			room_id_type: typeof sampleOrdRoom.room_id
		});

		// 尝试用样本room_id查询hotel_room
		const hotelRoomRes = await db.collection('hotel_room')
			.where({
				room_id: sampleOrdRoom.room_id
			})
			.get();

		console.error('[按房型统计] hotel_room 查询结果（用样本room_id）:', {
			room_id: sampleOrdRoom.room_id,
			found: hotelRoomRes.data.length > 0,
			data: hotelRoomRes.data.length > 0 ? hotelRoomRes.data[0] : null
		});

		// 查询hotel_room表的一条样本记录
		const hotelRoomSampleRes = await db.collection('hotel_room')
			.limit(1)
			.get();

		if (hotelRoomSampleRes.data.length > 0) {
			console.error('[按房型统计] hotel_room 表样本记录', {
				room_id: hotelRoomSampleRes.data[0].room_id,
				room_id_type: typeof hotelRoomSampleRes.data[0].room_id,
				hotel_room_spec_id: hotelRoomSampleRes.data[0].hotel_room_spec_id
			});
		}

		console.error('[按房型统计] 步骤3: 正式开始关联查询（不使用aggregate 聚合管道）');

		// 步骤3：收集所有room_id
		// 注意：不使用aggregate，改用分步查询
		const roomIds = ordRooms.map(r => r.room_id);
		console.error('[按房型统计] 收集到的 room_id 数量:', roomIds.length);

		// 步骤4：查询hotel_room获取房型ID
		const hotelRoomsRes = await db.collection('hotel_room')
			.where({
				room_id: dbCmd.in(roomIds)
			})
			.get();

		const hotelRooms = hotelRoomsRes.data || [];
		console.error('[按房型统计] 查询到hotel_room 记录', hotelRooms.length);

		if (hotelRooms.length === 0) {
			console.error('[按房型统计] 警告：hotel_room 表中找不到对应房间记录');
			return [];
		}

		// 步骤5：收集所有房型ID
		const specIds = [...new Set(hotelRooms.map(r => r.hotel_room_spec_id).filter(id => id))];
		console.error('[按房型统计] 收集到的房型ID:', specIds);

		// 步骤6：查询房型信息
		const specsRes = await db.collection('hotel_room_spec')
			.where({
				hotel_spec_id: dbCmd.in(specIds)
			})
			.get();

		const specs = specsRes.data || [];
		console.error('[按房型统计] 查询到hotel_room_spec 记录', specs.length);

		if (specs.length === 0) {
			console.error('[按房型统计] 警告：hotel_room_spec 表中找不到对应房型');
			return [];
		}

		// 步骤7：建立映射关系
		const roomToSpecMap = new Map();
		hotelRooms.forEach(room => {
			roomToSpecMap.set(room.room_id, room.hotel_room_spec_id);
		});

		const specMap = new Map();
		specs.forEach(spec => {
			specMap.set(spec.hotel_spec_id, spec);
		});

		console.error('[按房型统计] 建立映射关系完成');

		// 步骤8：组装带房型信息的房间数据
		const rooms = [];
		ordRooms.forEach(ordRoom => {
			const specId = roomToSpecMap.get(ordRoom.room_id);
			if (specId) {
				const spec = specMap.get(specId);
				if (spec) {
					rooms.push({
						ord_room_id: ordRoom.ord_room_id,
						room_id: ordRoom.room_id,
						room_night_price: ordRoom.room_night_price,
						spec_id: spec.hotel_spec_id,
						spec_name: spec.hotel_spec_name
					});
				}
			}
		});

		console.error('[按房型统计] 成功关联的房间数据:', rooms.length);

		if (rooms.length === 0) {
			console.error('[按房型统计] 没有成功关联到房型信息');
			return [];
		}

		// 打印前3条关联结果用于调试
		for (let i = 0; i < Math.min(3, rooms.length); i++) {
			console.error(`[按房型统计] 第${i + 1} 条关联结果`, JSON.stringify(rooms[i], null, 2));
		}

		// 步骤9：按房型统计营收
		console.error('[按房型统计] 步骤4: 按房型汇总营收');
		const revenueMap = new Map();

		rooms.forEach((room, index) => {
			const specId = room.spec_id || 'unknown';
			const specName = room.spec_name || '未知';
			const roomPrice = room.room_night_price || 0;

			if (!revenueMap.has(specId)) {
				revenueMap.set(specId, {
					spec_id: specId,
					spec_name: specName,
					revenue: 0
				});
			}

			const specData = revenueMap.get(specId);
			specData.revenue += roomPrice;
		});

		// 转为数组并按营收降序排序
		const bySpec = Array.from(revenueMap.values()).sort((a, b) => b.revenue - a.revenue);

		console.error('[按房型统计] 最终计算结果', JSON.stringify(bySpec, null, 2));
		console.error('[按房型统计] ========== 完成 ==========');

		return bySpec;
	} catch (error) {
		console.error('[按房型统计] 错误:', error);
		console.error('[按房型统计] 错误堆栈:', error.stack);
		return [];
	}
}
/**
 * 构建模拟仪表盘数据
 */
function buildMockDashboardData(dateA, dateB, granularity) {
	const today = new Date();
	const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

	if (granularity === 'weekly') {
		// 生成12周的模拟数据
		const weeks = [...Array(12)].map((_, i) => {
			const end = new Date(today);
			end.setDate(today.getDate() - (11 - i) * 7);
			const start = new Date(end);
			start.setDate(end.getDate() - 6);
			const revenue = 5000 + Math.round(Math.random() * 7000);
			const orders = 60 + Math.round(Math.random() * 40);
			const roomNights = 120 + Math.round(Math.random() * 60);
			const occupancy = 0.5 + Math.random() * 0.4;
			return {
				start,
				end,
				label: `${fmt(start)}~${fmt(end)}`,
				revenue,
				adr: revenue / Math.max(1, roomNights),
				revpar: revenue / (roomNights / occupancy),
				orders,
				room_nights: roomNights,
				occupancy
			};
		});

		const dailyStatusStack = weeks.map(w => ({
			date: w.label,
			reserved: Math.round(w.orders * 0.3),
			occupied: Math.round(w.orders * 0.5),
			checkout: Math.round(w.orders * 0.15),
			cancelled: Math.round(w.orders * 0.05)
		}));

		const byChannel = [
			{ channel: '线上预订', revenue: 18000 },
			{ channel: '电话预订', revenue: 15000 },
			{ channel: '第三方平台', revenue: 9000 },
			{ channel: '前台入住', revenue: 6000 }
		];

		const bySpec = [
			{ spec_id: 'A', spec_name: '标准间', revenue: 18000 },
			{ spec_id: 'B', spec_name: '豪华标准间', revenue: 21000 },
			{ spec_id: 'C', spec_name: '套房', revenue: 12000 }
		];

		const details = weeks.map(w => ({
			date: w.label,
			channel: '线上预订',
			spec_name: '标准间',
			orders: Math.round(w.orders / 4),
			room_nights: Math.round(w.room_nights / 4),
			occupancy: w.occupancy,
			revenue: Math.round(w.revenue / 4),
			adr: Math.round(w.adr),
			revpar: Math.round(w.revpar),
			cancelled_orders: Math.round(w.orders * 0.05),
			cancel_rate: 0.05
		}));

		const summary = {
			orders: weeks.reduce((s, x) => s + x.orders, 0),
			cancelled_orders: Math.round(weeks.reduce((s, x) => s + x.orders * 0.05, 0)),
			cancel_rate: 0.05,
			room_nights: weeks.reduce((s, x) => s + x.room_nights, 0),
			occupancy: weeks.reduce((s, x) => s + x.occupancy, 0) / weeks.length,
			revenue: weeks.reduce((s, x) => s + x.revenue, 0),
			adr: weeks.reduce((s, x) => s + x.revenue, 0) / Math.max(1, weeks.reduce((s, x) => s + x.room_nights, 0)),
			revpar: 0,
			arrears_amount: 1200
		};

		const daily = weeks.map(w => ({ date: w.label, revenue: w.revenue }));
		return { summary, daily, dailyStatusStack, byChannel, bySpec, details };
	}

	// 日粒度：生成7天的模拟数据
	const days = [...Array(7)].map((_, i) => {
		const d = new Date();
		d.setDate(today.getDate() - (6 - i));
		const ds = fmt(d);
		const revenue = 800 + Math.round(Math.random() * 1200);
		return {
			date: ds,
			revenue,
			adr: 200 + Math.round(Math.random() * 80),
			revpar: 150 + Math.round(Math.random() * 60),
			orders: 10 + Math.round(Math.random() * 10),
			room_nights: 20 + Math.round(Math.random() * 15),
			occupancy: Math.random() * 0.9
		};
	});

	const dailyStatusStack = days.map(d => ({
		date: d.date,
		reserved: Math.round(Math.random() * 10),
		occupied: Math.round(Math.random() * 15),
		checkout: Math.round(Math.random() * 8),
		cancelled: Math.round(Math.random() * 3)
	}));

	const total = days.reduce((s, x) => s + x.revenue, 0);
	const byChannel = [
		{ channel: '线上预订', revenue: Math.round(total * 0.3) },
		{ channel: '电话预订', revenue: Math.round(total * 0.27) },
		{ channel: '第三方平台', revenue: Math.round(total * 0.22) },
		{ channel: '前台入住', revenue: Math.round(total * 0.21) }
	];

	const bySpec = [
		{ spec_id: 'A', spec_name: '标准间', revenue: Math.round(total * 0.34) },
		{ spec_id: 'B', spec_name: '豪华标准间', revenue: Math.round(total * 0.41) },
		{ spec_id: 'C', spec_name: '套房', revenue: Math.round(total * 0.25) }
	];

	const details = days.map(d => ({
		date: d.date,
		channel: '线上预订',
		spec_name: '标准间',
		orders: 8,
		room_nights: 12,
		occupancy: 0.68,
		revenue: 1600,
		adr: 200,
		revpar: 136,
		cancelled_orders: 1,
		cancel_rate: 0.06
	}));

	const summary = {
		orders: details.reduce((s, x) => s + x.orders, 0),
		cancelled_orders: details.reduce((s, x) => s + x.cancelled_orders, 0),
		cancel_rate: 0.07,
		room_nights: details.reduce((s, x) => s + x.room_nights, 0),
		occupancy: 0.72,
		revenue: days.reduce((s, x) => s + x.revenue, 0),
		adr: 238.5,
		revpar: 172.4,
		arrears_amount: 520
	};

	return { summary, daily: days, dailyStatusStack, byChannel, bySpec, details };
}

/**
 * 生成日期范围数组
 * @param {String} startDate - 开始日期 yyyy-MM-dd
 * @param {String} endDate - 结束日期 yyyy-MM-dd
 * @returns {Array} 日期数组
 */
function generateDateRange(startDate, endDate) {
	const dates = [];
	const start = new Date(startDate + ' 00:00:00');
	const end = new Date(endDate + ' 00:00:00');
	const current = new Date(start);

	while (current <= end) {
		const year = current.getFullYear();
		const month = String(current.getMonth() + 1).padStart(2, '0');
		const day = String(current.getDate()).padStart(2, '0');
		dates.push(`${year}-${month}-${day}`);
		current.setDate(current.getDate() + 1);
	}

	return dates;
}

// 出租率报表相关函数
// 用于统计酒店和各房型的每日出租率

/**
 * 出租率报表
 * @param {Object} event - 请求参数
 * @param {Object} db - 数据库实例
 * @param {Object} dbCmd - 数据库命令
 * @returns {Object} 报表数据
 */
async function chuzulvReport(event, db, dbCmd) {
	console.error('[出租率报表] ========== 开始计算==========');
	console.error('[出租率报表] 请求参数:', JSON.stringify(event, null, 2));

	try {
		const { hotel_id, start_datetime, end_datetime } = event;

		// 参数校验
		if (!hotel_id) {
			console.error('[出租率报表] 缺少必填参数：hotel_id');
			return { code: -1, message: '缺少酒店ID' };
		}

		if (!start_datetime || !end_datetime) {
			console.error('[出租率报表] 缺少必填参数：开始或结束时间');
			return { code: -1, message: '缺少时间范围' };
		}

		// 提取日期部分
		const startDate = start_datetime.substring(0, 10);
		const endDate = end_datetime.substring(0, 10);

		// 生成日期范围
		const dateRange = generateDateRange(startDate, endDate);
		console.error('[出租率报表] 日期范围数组:', dateRange);

		// 步骤1：查询酒店所有房间
		console.error('[出租率报表] 步骤1: 查询酒店房间列表');
		const roomsRes = await db.collection('hotel_room')
			.where({
				hotel_id,
				room_status: dbCmd.neq('维修')
			})
			.field({ room_id: true, hotel_room_spec_id: true })
			.get();

		const rooms = roomsRes.data || [];
		const totalRoomCount = rooms.length;
		console.error('[出租率报表] 酒店房间总数', totalRoomCount);

		if (totalRoomCount === 0) {
			console.error('[出租率报表] 没有找到任何酒店房间');
			return {
				code: 0,
				data: { dailyData: [], specList: [] }
			};
		}

		// 步骤2：查询房型信息
		console.error('[出租率报表] 步骤2: 查询房型信息');
		const specIds = [...new Set(rooms.map(r => r.hotel_room_spec_id).filter(id => id))];
		const specsRes = await db.collection('hotel_room_spec')
			.where({ hotel_spec_id: dbCmd.in(specIds) })
			.field({ hotel_spec_id: true, hotel_spec_name: true, sort_order: true })
			.get();

		const specs = specsRes.data || [];
		const specMap = new Map();
		specs.forEach(spec => {
			specMap.set(spec.hotel_spec_id, spec);
		});

		// 统计每个房型的房间数
		const specRoomCount = new Map();
		rooms.forEach(room => {
			const specId = room.hotel_room_spec_id;
			if (specId) {
				specRoomCount.set(specId, (specRoomCount.get(specId) || 0) + 1);
			}
		});

		console.error('[出租率报表] 房型数量', specs.length);

		// 步骤3：查询订单房间记录（添加时间范围过滤）
		console.error('[出租率报表] 步骤3: 查询订单房间记录');
		const roomIds = rooms.map(r => r.room_id);
		console.error('[DEBUG] 房间ID列表:', roomIds.slice(0, 5), '... 共', roomIds.length, '个');
		console.error('[DEBUG] 查询时间范围:', startDate, '到', endDate);

		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				room_id: dbCmd.in(roomIds),
				room_status: dbCmd.neq('已取消'),
				check_in_time_str: dbCmd.lte(endDate + ' 23:59:59'),
				check_out_time_str: dbCmd.gte(startDate + ' 00:00:00')
			})
			.field({
				ord_room_id: true,
				room_id: true,
				daily_prices: true,
				check_in_time_str: true,
				check_out_time_str: true
			})
			.get();

		const ordRooms = ordRoomsRes.data || [];
		console.error('[出租率报表] 订单房间记录数', ordRooms.length);

		if (ordRooms.length > 0) {
			console.error('[DEBUG] 第一条订单房间:', JSON.stringify(ordRooms[0], null, 2));

			// 诊断：检查 daily_prices 字段的所有可能问题
			console.error('[诊断] ========== daily_prices 字段诊断 ==========');
			let emptyCount = 0;
			let stringCount = 0;
			let objectCount = 0;
			let arrayCount = 0;
			let nullCount = 0;
			let hasDateCount = 0;
			const sampleDates = new Set();

			ordRooms.forEach(ordRoom => {
				const dp = ordRoom.daily_prices;

				if (dp === null || dp === undefined) {
					nullCount++;
				} else if (typeof dp === 'string') {
					stringCount++;
					try {
						const parsed = JSON.parse(dp);
						if (Object.keys(parsed).length > 0) {
							hasDateCount++;
							Object.keys(parsed).slice(0, 3).forEach(k => sampleDates.add(k));
						}
					} catch (e) { }
				} else if (Array.isArray(dp)) {
					arrayCount++;
				} else if (typeof dp === 'object') {
					objectCount++;
					const keys = Object.keys(dp);
					if (keys.length > 0) {
						hasDateCount++;
						keys.slice(0, 3).forEach(k => sampleDates.add(k));
					} else {
						emptyCount++;
					}
				}
			});

			console.error('[诊断] daily_prices 为 null/undefined:', nullCount);
			console.error('[诊断] daily_prices 为字符串:', stringCount);
			console.error('[诊断] daily_prices 为对象:', objectCount);
			console.error('[诊断] daily_prices 为数组:', arrayCount);
			console.error('[诊断] daily_prices 为空对象:', emptyCount);
			console.error('[诊断] daily_prices 包含日期数据:', hasDateCount);
			console.error('[诊断] 样本日期（前10个）:', Array.from(sampleDates).slice(0, 10));
			console.error('[诊断] 查询日期范围（前3个）:', dateRange.slice(0, 3));
			console.error('[诊断] ========================================');
		} else {
			console.error('[DEBUG] 没有查询到任何订单房间记录');
			console.error('[诊断] 可能原因：');
			console.error('[诊断]   1. room_id 不匹配（订单房间的 room_id 不在酒店房间列表中）');
			console.error('[诊断]   2. 所有订单房间的 room_status 都是"已取消"');
			console.error('[诊断]   3. 该酒店在此日期范围内确实没有订单');
		}

		// 步骤4：统计每日出租情况
		// 建立房间到房型的映射
		const roomSpecMap = new Map();
		rooms.forEach(room => {
			roomSpecMap.set(room.room_id, room.hotel_room_spec_id);
		});

		// 初始化每日出租房间集合
		const dailyRentedRooms = new Map(); // date -> Set(room_id)
		const dailySpecRentedRooms = new Map(); // date -> Map(spec_id -> Set(room_id))

		dateRange.forEach(date => {
			dailyRentedRooms.set(date, new Set());
			dailySpecRentedRooms.set(date, new Map());

			// 为每个房型初始化集合
			specIds.forEach(specId => {
				const specRentedMap = dailySpecRentedRooms.get(date);
				specRentedMap.set(specId, new Set());
			});
		});

		// 遍历订单房间，统计每日出租的房间
		console.error('[DEBUG] 开始统计每日出租情况...');
		let processedOrdRooms = 0;
		let processedDates = 0;

		ordRooms.forEach((ordRoom, index) => {
			const dailyPrices = ordRoom.daily_prices || {};
			const roomId = ordRoom.room_id;
			const specId = roomSpecMap.get(roomId);

			// 只对前3条记录输出详细日志
			if (index < 3) {
				console.error('[DEBUG] 处理订单房间:', ordRoom.ord_room_id, '房间ID:', roomId, '房型ID:', specId);
				console.error('[DEBUG] daily_prices 类型:', typeof dailyPrices);
				console.error('[DEBUG] daily_prices:', JSON.stringify(dailyPrices));
			}

			// daily_prices 是对象格式：{ "2025-11-30": "112", "2025-12-01": "120" }
			if (typeof dailyPrices === 'object' && dailyPrices !== null && !Array.isArray(dailyPrices)) {
				Object.keys(dailyPrices).forEach(date => {
					if (index < 3 && processedDates < 10) {
						console.error('[DEBUG] 检查日期:', date, '是否在范围内:', dateRange.includes(date));
					}

					if (dateRange.includes(date)) {
						// 记录该房间在该日期被出租
						dailyRentedRooms.get(date).add(roomId);

						// 记录该房型在该日期被出租的房间
						const specRentedMap = dailySpecRentedRooms.get(date);
						if (specRentedMap && specRentedMap.has(specId)) {
							specRentedMap.get(specId).add(roomId);
						}

						processedDates++;
						if (processedDates <= 5) {
							console.error('[DEBUG] 添加成功，日期:', date, '房间:', roomId);
						}
					}
				});
			} else {
				if (index < 3) {
					console.error('[DEBUG] daily_prices 格式无效，跳过');
				}
			}

			processedOrdRooms++;
		});

		console.error('[DEBUG] 统计完成，处理了', processedOrdRooms, '个订单房间，', processedDates, '个日期记录');

		// 步骤5：计算每日出租率
		console.error('[出租率报表] 步骤5: 计算每日出租率');
		const dailyData = [];

		dateRange.forEach(date => {
			const rentedCount = dailyRentedRooms.get(date).size;
			const hotelRate = totalRoomCount > 0 ? ((rentedCount / totalRoomCount) * 100).toFixed(2) + '%' : '0.00%';

			// 计算各房型出租率
			const specRates = {};
			const specRentedMap = dailySpecRentedRooms.get(date);

			specIds.forEach(specId => {
				const specRentedCount = specRentedMap.get(specId).size;
				const specTotalCount = specRoomCount.get(specId) || 0;
				const specRate = specTotalCount > 0 ? ((specRentedCount / specTotalCount) * 100).toFixed(2) + '%' : '0.00%';
				specRates[specId] = specRate;
			});

			dailyData.push({
				date,
				rate: hotelRate,
				specRates
			});
		});

		// 倒序排列（最新日期在前）
		dailyData.reverse();

		// 构建房型列表（按sort_order排序）
		const specList = specs.sort((a, b) => {
			if (a.sort_order !== b.sort_order) {
				return (a.sort_order || 999) - (b.sort_order || 999);
			}
			return (a.hotel_spec_name || '').localeCompare(b.hotel_spec_name || '');
		}).map(spec => ({
			spec_id: spec.hotel_spec_id,
			spec_name: spec.hotel_spec_name
		}));

		console.error('[出租率报表] 返回每日数据条数', dailyData.length, '天');
		console.error('[出租率报表] ========== 计算完成 ==========');

		return {
			code: 0,
			message: '查询成功',
			data: {
				dailyData,
				specList
			}
		};
	} catch (error) {
		console.error('[出租率报表] 错误:', error);
		console.error('[出租率报表] 错误堆栈:', error.stack);
		return {
			code: -2,
			message: '查询失败: ' + error.message
		};
	}
}
/**
 * 导出出租率报表
 */
async function exportChuzulvReport(event, db, dbCmd) {
	// 直接调用出租率报表函数
	const result = await chuzulvReport(event, db, dbCmd);
	return result;
}

// 渠道来源报表相关函数
// 用于统计不同渠道和支付方式的订单、间夜、营收数据

/**
 * 渠道来源报表
 * @param {Object} event - 请求参数
 * @param {Object} db - 数据库实例
 * @param {Object} dbCmd - 数据库命令
 * @returns {Object} 报表数据
 */
async function cfromReport(event, db, dbCmd) {
	console.error('========== 渠道来源报表 ==========');

	try {
		const { hotel_id, date_a, date_b } = event;
		const debugOrdId = event && event.debug_ord_id ? String(event.debug_ord_id) : ''; // 可选：用于确认某个订单是否被纳入 ordIds（中文注释）
		const debugSql = !!(event && event.debug_sql); // 可选：是否打印 SQL 与额外诊断日志（默认关闭，避免本地调试连接被海量日志撑爆）（中文注释）

		// 参数校验
		if (!hotel_id) {
			return { code: -1, message: '缺少酒店ID' };
		}

		if (!date_a || !date_b) {
			return { code: -1, message: '缺少时间范围' };
		}

		console.error('查询参数:', hotel_id, date_a, '到', date_b);

		// 调试：日期解析结果与区间时间戳，确认前端传入格式正确（中文注释）
		const rangeStartTs = new Date(date_a + ' 00:00:00').getTime();
		const rangeEndTs = new Date(date_b + ' 23:59:59').getTime();
		const rangeStartValid = !Number.isNaN(rangeStartTs);
		const rangeEndValid = !Number.isNaN(rangeEndTs);
		const rangeStartStr = rangeStartValid ? new Date(rangeStartTs).toISOString().slice(0, 10) : 'invalid';
		const rangeEndStr = rangeEndValid ? new Date(rangeEndTs).toISOString().slice(0, 10) : 'invalid';
		console.error('[cfrom][DEBUG] 日期解析: date_a=', date_a, 'rangeStartTs=', rangeStartTs, 'valid=', rangeStartValid, '日期=', rangeStartStr);
		console.error('[cfrom][DEBUG] 日期解析: date_b=', date_b, 'rangeEndTs=', rangeEndTs, 'valid=', rangeEndValid, '日期=', rangeEndStr);
		if (!rangeStartValid || !rangeEndValid) {
			return { code: -1, message: '日期格式错误，请使用 YYYY-MM-DD' };
		}

		// 步骤1：查询所有订单（按酒店过滤，排除已取消；使用分页拉取，避免 uniCloud 默认 100 条限制导致后面订单被截断）（中文注释）
		const orders = []; // 所有符合条件的订单列表（中文注释）
		const orderPageSize = 500; // 每次分页拉取的条数（中文注释）
		let orderSkip = 0; // 当前已跳过的条数（中文注释）
		let hasMoreOrders = true; // 是否还有更多订单未拉取（中文注释）

		// 打印等价 SQL（订单查询，分页执行）（中文注释）
		if (debugSql) {
			console.error('====== [cfrom][DEBUG][SQL] Step0-Orders(等价SQL, 分页执行) ======');
			console.error([
				'SELECT ord_id, ord_from, ord_pay_type, total_price, ord_status',
				'FROM fangtai_ord',
				`WHERE hotel_id='${hotel_id}' AND ord_status<>'已取消'`,
				`-- 分页: skip=N, limit=${orderPageSize}`
			].join('\n'));
		}

		while (hasMoreOrders) {
			// 分页查询 fangtai_ord（中文注释）
			const pageRes = await db.collection('fangtai_ord')
				.where({
					hotel_id,
					ord_status: dbCmd.neq('已取消')
				})
				.field({
					ord_id: true,
					ord_from: true,
					ord_pay_type: true,
					total_price: true,
					ord_status: true
				})
				.skip(orderSkip)
				.limit(orderPageSize)
				.get();

			const pageList = pageRes.data || [];
			orders.push(...pageList); // 追加到总订单数组中（中文注释）

			if (pageList.length < orderPageSize) {
				// 本次不足一页，说明没有更多数据了（中文注释）
				hasMoreOrders = false;
			} else {
				// 还有数据，继续下一页（中文注释）
				orderSkip += orderPageSize;
			}
		}

		console.error('查询到订单', orders.length, '个');

		// 调试：统计不同订单状态的分布，确认三月份的订单是否被状态过滤掉（中文注释）
		const ordStatusStats = {};
		orders.forEach(ord => {
			const st = ord.ord_status || 'EMPTY';
			if (!ordStatusStats[st]) {
				ordStatusStats[st] = 0;
			}
			ordStatusStats[st]++; // 每种状态计数 +1（中文注释）
		});
		console.error('[cfrom][DEBUG] 订单状态分布(不含已取消):', JSON.stringify(ordStatusStats));

		if (orders.length === 0) {
			console.error('警告：查询结果为空，返回空数据');
			return {
				code: 0,
				message: '暂无数据，请检查日期范围或订单状态',
				data: {
					chartOrderCount: { series: [] },
					chartNightCount: { series: [] },
					chartTotalRevenue: { series: [] },
					tableData: []
				}
			};
		}

		// 生成 ordIds，并打印“等价 SQL + ordIds 摘要”，方便你复制去 debug 对比（中文注释）
		const ordIds = orders.map(o => o.ord_id);
		const ordIdsCount = ordIds.length;
		const ordIdsHead = ordIds.slice(0, 5);
		const ordIdsTail = ordIds.slice(-5);
		const containsDebugOrd = debugOrdId ? ordIds.includes(debugOrdId) : false;

		if (debugSql) {
			console.error('====== [cfrom][DEBUG][SQL] Step1-OrdIds(摘要) ======');
			console.error('[cfrom][DEBUG] ordIdsCount =', ordIdsCount);
			console.error('[cfrom][DEBUG] ordIdsHead(前5)=', JSON.stringify(ordIdsHead));
			console.error('[cfrom][DEBUG] ordIdsTail(后5)=', JSON.stringify(ordIdsTail));
			if (debugOrdId) {
				console.error('[cfrom][DEBUG] ordIds 是否包含 debug_ord_id =', debugOrdId, '=>', containsDebugOrd);
			}
		}

		// 步骤2：查询订单房间记录（分步调试：逐层增加条件并分别打印结果，方便定位是哪一句导致 0 条）（中文注释）
		// ordIds 已在上方生成（中文注释）

		// 2.1 只按 ord_id + room_status 过滤（不带任何时间条件），看是否有房间（中文注释）
		if (debugSql) {
			console.error('====== [cfrom][DEBUG][SQL] Step2-1 RoomsBase(等价SQL) ======');
			console.error([
				'SELECT ord_room_id, ord_id, room_status, check_in_time, check_out_time, check_in_time_str, check_out_time_str',
				'FROM fangtai_ord_room',
				`WHERE ord_id IN (/* ordIdsCount=${ordIdsCount}, 仅打印前后摘要见上方 */)`,
				`  AND room_status IN ('已预订','已入住','已退房');`
			].join('\n'));
		}
		const baseRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: dbCmd.in(ordIds),
				room_status: dbCmd.in(['已预订', '已入住', '已退房'])
			})
			.field({
				ord_room_id: true,
				ord_id: true,
				room_status: true,
				check_in_time: true,
				check_out_time: true,
				check_in_time_str: true,
				check_out_time_str: true
			})
			.get();
		const baseRooms = baseRoomsRes.data || [];
		console.error('[cfrom][DEBUG] Step1: 仅按 ord_id+room_status 过滤的房间数量 =', baseRooms.length);
		if (debugSql && baseRooms.length > 0) {
			console.error('[cfrom][DEBUG] Step1: 第一条房间示例 =', JSON.stringify(baseRooms[0]));
			// 可选：打印完整列表（最多 200 条），默认关闭避免本地调试断连（中文注释）
			if (event && event.debug_rooms_all) {
				const debugBaseRoomsAll = baseRooms.slice(0, 200);
				console.error('[cfrom][DEBUG] Step1: 房间完整列表(最多200条) =', JSON.stringify(debugBaseRoomsAll));
			}
		}

		// 2.2 只按时间戳重叠条件过滤（check_in_time/check_out_time 与区间有重叠），不看字符串（中文注释）
		if (debugSql) {
			console.error('====== [cfrom][DEBUG][SQL] Step2-2 RoomsTsOverlap(等价SQL) ======');
			console.error([
				'SELECT ord_room_id, ord_id, room_status, check_in_time, check_out_time, check_in_time_str, check_out_time_str',
				'FROM fangtai_ord_room',
				`WHERE ord_id IN (/* ordIdsCount=${ordIdsCount} */)`,
				`  AND room_status IN ('已预订','已入住','已退房')`,
				`  AND check_in_time <= ${rangeEndTs}`,
				`  AND check_out_time >= ${rangeStartTs};`
			].join('\n'));
		}
		const tsRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: dbCmd.in(ordIds),
				room_status: dbCmd.in(['已预订', '已入住', '已退房']),
				check_in_time: dbCmd.lte(rangeEndTs),
				check_out_time: dbCmd.gte(rangeStartTs)
			})
			.field({
				ord_room_id: true,
				ord_id: true,
				room_status: true,
				check_in_time: true,
				check_out_time: true,
				check_in_time_str: true,
				check_out_time_str: true
			})
			.get();
		const tsRooms = tsRoomsRes.data || [];
		console.error('[cfrom][DEBUG] Step2: 仅按时间戳重叠条件过滤的房间数量 =', tsRooms.length);
		if (debugSql && tsRooms.length > 0) {
			console.error('[cfrom][DEBUG] Step2: 第一条房间示例 =', JSON.stringify(tsRooms[0]));
		}

		// 2.3 只按字符串时间重叠条件过滤（check_in_time_str/check_out_time_str 与区间有重叠），不看时间戳（中文注释）
		const stringRangeStart = `${date_a} 00:00`; // 字符串比较下的开始时间（中文注释）
		const stringRangeEnd = `${date_b} 23:59`; // 字符串比较下的结束时间（中文注释）
		if (debugSql) {
			console.error('====== [cfrom][DEBUG][SQL] Step2-3 RoomsStrOverlap(等价SQL) ======');
			console.error([
				'SELECT ord_room_id, ord_id, room_status, check_in_time, check_out_time, check_in_time_str, check_out_time_str',
				'FROM fangtai_ord_room',
				`WHERE ord_id IN (/* ordIdsCount=${ordIdsCount} */)`,
				`  AND room_status IN ('已预订','已入住','已退房')`,
				`  AND check_in_time_str <= '${stringRangeEnd}'`,
				`  AND check_out_time_str >= '${stringRangeStart}';`
			].join('\n'));
		}
		const strRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: dbCmd.in(ordIds),
				room_status: dbCmd.in(['已预订', '已入住', '已退房']),
				check_in_time_str: dbCmd.lte(stringRangeEnd),
				check_out_time_str: dbCmd.gte(stringRangeStart)
			})
			.field({
				ord_room_id: true,
				ord_id: true,
				room_status: true,
				check_in_time: true,
				check_out_time: true,
				check_in_time_str: true,
				check_out_time_str: true
			})
			.get();
		const strRooms = strRoomsRes.data || [];
		console.error('[cfrom][DEBUG] Step3: 仅按字符串时间重叠条件过滤的房间数量 =', strRooms.length);
		if (debugSql && strRooms.length > 0) {
			console.error('[cfrom][DEBUG] Step3: 第一条房间示例 =', JSON.stringify(strRooms[0]));
		}

		// 2.4 最终用于统计的房间：ord_id+room_status + (时间戳重叠 OR 字符串重叠)（中文注释）
		if (debugSql) {
			console.error('====== [cfrom][DEBUG][SQL] Step2-4 RoomsCombined(等价SQL) ======');
			console.error([
				'SELECT ord_room_id, ord_id, room_status, check_in_time, check_out_time, check_in_time_str, check_out_time_str',
				'FROM fangtai_ord_room',
				`WHERE ord_id IN (/* ordIdsCount=${ordIdsCount} */)`,
				`  AND room_status IN ('已预订','已入住','已退房')`,
				`  AND ( (check_in_time <= ${rangeEndTs} AND check_out_time >= ${rangeStartTs})`,
				`     OR (check_in_time_str <= '${stringRangeEnd}' AND check_out_time_str >= '${stringRangeStart}') );`
			].join('\n'));
		}
		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where(
				dbCmd.and([
					{ ord_id: dbCmd.in(ordIds) },
					{ room_status: dbCmd.in(['已预订', '已入住', '已退房']) },
					dbCmd.or([
						{
							check_in_time: dbCmd.lte(rangeEndTs),
							check_out_time: dbCmd.gte(rangeStartTs)
						},
						{
							check_in_time_str: dbCmd.lte(stringRangeEnd),
							check_out_time_str: dbCmd.gte(stringRangeStart)
						}
					])
				])
			)
			.field({ // 只取统计需要的字段，减少传输量（中文注释）
				ord_room_id: true, // 订单房间ID（中文注释）
				ord_id: true, // 订单ID（中文注释）
				room_status: true, // 房间状态（中文注释）
				check_in_time: true, // 计划入住时间戳（中文注释）
				check_out_time: true, // 计划离店时间戳（中文注释）
				check_in_time_str: true, // 计划入住时间字符串（中文注释）
				check_out_time_str: true, // 计划离店时间字符串（中文注释）
				actual_check_in_time: true, // 实际入住时间戳（中文注释）
				actual_check_out_time: true, // 实际离店时间戳（中文注释）
				actual_check_in_time_str: true, // 实际入住时间字符串（中文注释）
				actual_check_out_time_str: true, // 实际离店时间字符串（中文注释）
				daily_prices: true // 每日价格JSON（目前仅用于调试，不参与筛选）（中文注释）
			})
			.get();

		const ordRooms = ordRoomsRes.data || [];
		console.error('查询到订单房间', ordRooms.length, '条（已按预计入离时间与', date_a, '~', date_b, '重叠在 DB 层过滤）');

		// 调试：按房间状态统计，确认 room_status 分布（中文注释）
		const roomStatusStats = {};
		ordRooms.forEach(r => {
			const st = r.room_status || 'EMPTY';
			if (!roomStatusStats[st]) {
				roomStatusStats[st] = 0;
			}
			roomStatusStats[st]++; // 每种房间状态计数 +1（中文注释）
		});
		console.error('[cfrom][DEBUG] 房间状态分布(已预订/已入住/已退房):', JSON.stringify(roomStatusStats));

		if (ordRooms.length === 0) {
			console.error('警告：查询结果为空（可能无已预订/已入住/已退房房间）');
			return {
				code: 0,
				message: '暂无已预订、已入住或已退房的房间数据',
				data: {
					chartOrderCount: { series: [] },
					chartNightCount: { series: [] },
					chartTotalRevenue: { series: [] },
					tableData: []
				}
			};
		}

		// 建立订单映射
		const orderMap = new Map();
		orders.forEach(ord => {
			orderMap.set(ord.ord_id, ord);
		});

		// 步骤3：按渠道和支付方式统计（中文注释）
		const statsMap = new Map(); // 统计结果映射（key 为 渠道|支付方式）（中文注释）
		const ordCounted = new Map(); // 已经计入订单数的订单ID集合（按 key 区分）（中文注释）
		let processedRooms = 0; // 符合日期范围的房间数（中文注释）
		let skippedRooms = 0; // 因日期不在范围内被跳过的房间数（中文注释）

		// 调试用：统计所有房间“实际在住时间”的日期分布（中文注释）
		let debugMinDate = null; // 所有房间中最早的入住日期（中文注释）
		let debugMaxDate = null; // 所有房间中最晚的离店日期（中文注释）
		let debugTotalNights = 0; // 所有房间的总间夜数（中文注释）
		let debugTotalNightsInRange = 0; // 在查询区间内的总间夜数（中文注释）
		const debugSamples = []; // 部分房间的日期样本（中文注释）
		const debugRawRooms = []; // 原始时间字段样本（中文注释）

		// 查询日期区间时间戳已在参数校验处计算并校验（rangeStartTs / rangeEndTs）（中文注释）
		// 将时间字符串转成时间戳的工具方法（兼容 yyyy-MM-dd HH:mm 或 yyyy-MM-dd HH:mm:ss）（中文注释）
		const parseTimeStrToTs = (timeStr) => { // 解析时间字符串为时间戳（中文注释）
			if (!timeStr || typeof timeStr !== 'string') { // 如果为空或不是字符串则返回 null（中文注释）
				return null; // 返回空表示无法解析（中文注释）
			}
			const safeStr = timeStr.replace(/-/g, '/'); // 替换连字符为斜杠，提升 Date 解析兼容性（中文注释）
			const ts = Date.parse(safeStr); // 使用 Date.parse 解析时间字符串（中文注释）
			if (Number.isNaN(ts)) { // 如果解析失败则返回 null（中文注释）
				return null; // 解析失败（中文注释）
			}
			return ts; // 返回解析后的时间戳（中文注释）
		};

		ordRooms.forEach((ordRoom) => {
			// 记录原始时间字段样本（前 5 条），用于调试看清楚数据库里的时间字段长什么样（中文注释）
			if (debugRawRooms.length < 5) { // 只收集前 5 条样本，避免日志过大（中文注释）
				debugRawRooms.push({ // 推入一个精简对象，方便在控制台查看（中文注释）
					ord_id: ordRoom.ord_id, // 订单ID（中文注释）
					room_status: ordRoom.room_status, // 房间状态（中文注释）
					check_in_time: ordRoom.check_in_time, // 计划入住时间戳（中文注释）
					check_out_time: ordRoom.check_out_time, // 计划离店时间戳（中文注释）
					check_in_time_str: ordRoom.check_in_time_str, // 计划入住时间字符串（中文注释）
					check_out_time_str: ordRoom.check_out_time_str, // 计划离店时间字符串（中文注释）
					actual_check_in_time: ordRoom.actual_check_in_time, // 实际入住时间戳（中文注释）
					actual_check_out_time: ordRoom.actual_check_out_time, // 实际离店时间戳（中文注释）
					actual_check_in_time_str: ordRoom.actual_check_in_time_str, // 实际入住时间字符串（中文注释）
					actual_check_out_time_str: ordRoom.actual_check_out_time_str // 实际离店时间字符串（中文注释）
				});
			}

			const order = orderMap.get(ordRoom.ord_id); // 根据房间记录找到对应订单（中文注释）
			if (!order) return; // 找不到对应订单则忽略（中文注释）

			// 客源统计按「预计入离时间」统计：仅使用计划入住/离店时间（中文注释）
			let rawCheckIn = ordRoom.check_in_time; // 计划入住时间戳（中文注释）
			let rawCheckOut = ordRoom.check_out_time; // 计划离店时间戳（中文注释）

			if (!rawCheckIn) { // 若时间戳为空，则解析计划入住时间字符串（中文注释）
				rawCheckIn = parseTimeStrToTs(ordRoom.check_in_time_str);
			}
			if (!rawCheckOut) { // 若时间戳为空，则解析计划离店时间字符串（中文注释）
				rawCheckOut = parseTimeStrToTs(ordRoom.check_out_time_str);
			}

			// 如果缺少时间信息，则无法统计，直接跳过（中文注释）
			if (!rawCheckIn || !rawCheckOut) {
				skippedRooms++; // 统计为跳过房间（中文注释）
				return; // 退出当前房间处理（中文注释）
			}

			// 将时间戳统一转换为 number 类型（中文注释）
			const roomStartTs = typeof rawCheckIn === 'number' ? rawCheckIn : rawCheckIn.getTime(); // 入住时间戳（中文注释）
			const roomEndTs = typeof rawCheckOut === 'number' ? rawCheckOut : rawCheckOut.getTime(); // 离店时间戳（中文注释）

			// 计算房间在查询区间内的重叠时间段（中文注释）
			const overlapStart = Math.max(roomStartTs, rangeStartTs); // 重叠开始时间戳（中文注释）
			const overlapEnd = Math.min(roomEndTs, rangeEndTs); // 重叠结束时间戳（中文注释）

			// 如果没有任何重叠，则认为不在统计范围内（中文注释）
			if (overlapEnd <= overlapStart) {
				skippedRooms++; // 统计为跳过房间（中文注释）
				return; // 退出当前房间处理（中文注释）
			}

			// 计算在查询区间内的间夜数（按天向上取整，避免 23:00~次日1:00 这种算0天的情况）（中文注释）
			const oneDayMs = 24 * 60 * 60 * 1000; // 一天的毫秒数（中文注释）
			const nightsInRange = Math.ceil((overlapEnd - overlapStart) / oneDayMs); // 查询区间内的间夜数（中文注释）

			// 更新调试用的全局最早/最晚日期（使用入住/离店日期）（中文注释）
			const startDateStr = new Date(roomStartTs).toISOString().slice(0, 10); // 入住日期字符串 yyyy-MM-dd（中文注释）
			const endDateStr = new Date(roomEndTs).toISOString().slice(0, 10); // 离店日期字符串 yyyy-MM-dd（中文注释）
			if (!debugMinDate || startDateStr < debugMinDate) {
				debugMinDate = startDateStr; // 更新最早日期（中文注释）
			}
			if (!debugMaxDate || endDateStr > debugMaxDate) {
				debugMaxDate = endDateStr; // 更新最晚日期（中文注释）
			}

			debugTotalNights += Math.max(0, Math.ceil((roomEndTs - roomStartTs) / oneDayMs)); // 所有房间总间夜数累加（中文注释）
			debugTotalNightsInRange += nightsInRange; // 查询区间内总间夜数累加（中文注释）

			processedRooms++; // 统计为已处理房间（中文注释）

			// 记录少量样本，方便在控制台查看日期分布（中文注释）
			if (debugSamples.length < 5) {
				debugSamples.push({
					ord_id: ordRoom.ord_id, // 订单ID（中文注释）
					room_status: ordRoom.room_status, // 房间状态（中文注释）
					check_in_time: startDateStr, // 入住日期字符串（中文注释）
					check_out_time: endDateStr, // 离店日期字符串（中文注释）
					nights_in_range: nightsInRange // 在查询区间内的间夜数（中文注释）
				});
			}

			const key = `${order.ord_from}|${order.ord_pay_type}`;

			// 初始化统计数据
			if (!statsMap.has(key)) {
				statsMap.set(key, {
					ord_from: order.ord_from,
					ord_pay_type: order.ord_pay_type,
					order_count: 0,
					night_count: 0,
					total_revenue: 0
				});
			}

			const stats = statsMap.get(key);

			// 初始化订单计数集合
			if (!ordCounted.has(key)) {
				ordCounted.set(key, new Set());
			}

			// 统计订单数（每个订单只计数一次）
			if (!ordCounted.get(key).has(ordRoom.ord_id)) {
				ordCounted.get(key).add(ordRoom.ord_id);
				stats.order_count++;
				stats.total_revenue += Number(order.total_price) || 0;
			}

			// 统计间夜数：只统计查询日期区间内的部分（中文注释）
			stats.night_count += nightsInRange; // 将本房间在查询区间内的间夜数累加到当前渠道（中文注释）
		});

		console.error('统计: 处理房间', processedRooms, '个，跳过', skippedRooms, '个，生成', statsMap.size, '组');
		if (skippedRooms > 0 && processedRooms === 0) {
			console.error('[cfrom][DEBUG] 说明: 所有房间的「预计入离时间段」与查询区间无重叠。查询区间=', date_a, '~', date_b, '；请确认库内是否有该时间段内预计入离的房间（已预订/已入住/已退房）。');
		}
		console.error(
			'[cfrom][DEBUG] 日期范围诊断: minDate =',
			debugMinDate,
			', maxDate =',
			debugMaxDate,
			', totalNights =',
			debugTotalNights,
			', totalNightsInRange =',
			debugTotalNightsInRange
		);
		console.error('[cfrom][DEBUG] 日期样本(前5条):', JSON.stringify(debugSamples));
		console.error('[cfrom][DEBUG] 原始时间字段样本(前5条):', JSON.stringify(debugRawRooms));

		// 调试：预览前几组统计结果，确认是否有渠道被统计出来（中文注释）
		const debugStatPreview = [];
		let debugStatIndex = 0;
		statsMap.forEach((val, key) => {
			if (debugStatIndex < 10) {
				debugStatPreview.push({
					key, // 渠道|支付方式 组合键（中文注释）
					ord_from: val.ord_from, // 渠道名称（中文注释）
					ord_pay_type: val.ord_pay_type, // 支付方式（中文注释）
					order_count: val.order_count, // 订单数（中文注释）
					night_count: val.night_count, // 间夜数（中文注释）
					total_revenue: val.total_revenue // 总房费（中文注释）
				});
				debugStatIndex++;
			}
		});
		console.error('[cfrom][DEBUG] 统计结果预览(前10组):', JSON.stringify(debugStatPreview));

		// 计算总计
		let totalOrders = 0;
		let totalNights = 0;
		let totalRevenue = 0;

		statsMap.forEach(stats => {
			totalOrders += stats.order_count;
			totalNights += stats.night_count;
			totalRevenue += stats.total_revenue;
		});

		console.error('总计汇总：订单', totalOrders, '个，间夜', totalNights, '个，营收总额', totalRevenue.toFixed(2), '元');

		// 构建表格数据
		const tableData = [];
		statsMap.forEach(stats => {
			tableData.push({
				ord_from: stats.ord_from,
				ord_pay_type: stats.ord_pay_type,
				order_count: stats.order_count,
				order_percent: totalOrders > 0 ? ((stats.order_count / totalOrders) * 100).toFixed(2) + '%' : '0.00%',
				night_count: stats.night_count,
				night_percent: totalNights > 0 ? ((stats.night_count / totalNights) * 100).toFixed(2) + '%' : '0.00%',
				total_revenue: stats.total_revenue,
				revenue_percent: totalRevenue > 0 ? ((stats.total_revenue / totalRevenue) * 100).toFixed(2) + '%' : '0.00%'
			});
		});

		// 按订单数降序排序
		tableData.sort((a, b) => b.order_count - a.order_count);

		// 构建图表数据（按渠道汇总）
		const fromStatsMap = new Map();
		statsMap.forEach(stats => {
			const from = stats.ord_from;
			if (!fromStatsMap.has(from)) {
				fromStatsMap.set(from, {
					order_count: 0,
					night_count: 0,
					total_revenue: 0
				});
			}
			const fromStats = fromStatsMap.get(from);
			fromStats.order_count += stats.order_count;
			fromStats.night_count += stats.night_count;
			fromStats.total_revenue += stats.total_revenue;
		});

		// 转为数组并排序
		const fromArray = Array.from(fromStatsMap.entries())
			.map(([from, stats]) => ({
				from,
				...stats
			}))
			.sort((a, b) => b.order_count - a.order_count);

		// 订单数图表
		const chartOrderCount = {
			series: [{
				data: fromArray.map(item => ({
					name: item.from,
					value: item.order_count
				}))
			}]
		};

		// 间夜数图表
		const chartNightCount = {
			series: [{
				data: fromArray.map(item => ({
					name: item.from,
					value: item.night_count
				}))
			}]
		};

		// 营收图表
		const chartTotalRevenue = {
			series: [{
				data: fromArray.map(item => ({
					name: item.from,
					value: item.total_revenue
				}))
			}]
		};

		console.error('返回数据完成：表格', tableData.length, '行，图表渠道数', fromArray.length, '个');

		return {
			code: 0,
			message: '查询成功',
			data: {
				chartOrderCount,
				chartNightCount,
				chartTotalRevenue,
				tableData
			}
		};
	} catch (error) {
		console.error('渠道来源报表错误:', error.message);
		return {
			code: -2,
			message: '查询失败: ' + error.message
		};
	}
}

/**
 * 导出渠道来源报表
 */
async function exportCfromReport(event, db, dbCmd) {
	// 直接调用渠道来源报表函数
	const result = await cfromReport(event, db, dbCmd);
	return result;
}

/**
 * 房间销售报表
 */
async function roomSalesReport(event, db, dbCmd, $) {
	console.log('[房间销售报表] 开始查询，参数:', event);

	try {
		const { hotel_id, dateA, dateB, spec_ids } = event;

		// 参数验证
		if (!hotel_id) {
			return { code: -1, message: '缺少酒店ID' };
		}
		if (!dateA || !dateB) {
			return { code: -1, message: '缺少日期范围' };
		}

		// 生成日期范围
		const dateRange = generateDateRange(dateA, dateB);

		// 查询房间信息
		const roomsRes = await db.collection('hotel_room')
			.where({ hotel_id })
			.field({ room_id: true, room_number: true, hotel_room_spec_id: true })
			.get();
		const rooms = roomsRes.data || [];

		if (rooms.length === 0) {
			return {
				code: 0,
				message: '查询成功',
				data: { dateRange, groups: [], dailyTotals: {} }
			};
		}

		// 查询房型信息
		const specIds = [...new Set(rooms.map(r => r.hotel_room_spec_id).filter(id => id))];
		const specsRes = await db.collection('hotel_room_spec')
			.where({ hotel_spec_id: dbCmd.in(specIds) })
			.field({ hotel_spec_id: true, hotel_spec_name: true, sort_order: true })
			.get();
		const specs = specsRes.data || [];

		// 创建房型映射
		const specMap = new Map();
		specs.forEach(spec => {
			specMap.set(spec.hotel_spec_id, spec);
		});

		// 查询订单房间数据
		const roomIds = rooms.map(r => r.room_id);
		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				room_id: dbCmd.in(roomIds),
				room_status: dbCmd.neq('已取消'),
				check_in_time_str: dbCmd.lte(dateB + ' 23:59:59'),
				check_out_time_str: dbCmd.gte(dateA + ' 00:00:00')
			})
			.field({
				ord_room_id: true,
				room_id: true,
				daily_prices: true,
				check_in_time_str: true,
				check_out_time_str: true
			})
			.get();
		const ordRooms = ordRoomsRes.data || [];

		console.log('[DEBUG] 查询到订单房间数量:', ordRooms.length);
		if (ordRooms.length > 0) {
			console.log('[DEBUG] 第一条订单房间数据:', JSON.stringify(ordRooms[0], null, 2));
			console.log('[DEBUG] daily_prices 类型:', typeof ordRooms[0].daily_prices);
			console.log('[DEBUG] daily_prices 是否为数组:', Array.isArray(ordRooms[0].daily_prices));
			if (ordRooms[0].daily_prices) {
				console.log('[DEBUG] daily_prices 内容:', JSON.stringify(ordRooms[0].daily_prices, null, 2));
			}
		}

		// 初始化房间销售数据
		const roomSalesMap = new Map();
		const dailyTotals = {};

		dateRange.forEach(date => {
			dailyTotals[date] = 0;
		});

		rooms.forEach(room => {
			const spec = specMap.get(room.hotel_room_spec_id);
			if (!spec) return;

			// 如果指定了房型筛选，则过滤
			if (spec_ids && spec_ids.length > 0 && !spec_ids.includes(spec.hotel_spec_id)) {
				return;
			}

			const dailySales = {};
			dateRange.forEach(date => {
				dailySales[date] = 0;
			});

			roomSalesMap.set(room.room_id, {
				room_id: room.room_id,
				room_number: room.room_number,
				spec_id: spec.hotel_spec_id,
				spec_name: spec.hotel_spec_name,
				sort_order: spec.sort_order || 999,
				daily_sales: dailySales
			});
		});

		// 填充销售数据
		console.log('[DEBUG] 开始填充销售数据...');
		let processedCount = 0;
		let priceCount = 0;

		ordRooms.forEach(ordRoom => {
			const roomData = roomSalesMap.get(ordRoom.room_id);
			if (!roomData) {
				console.log('[DEBUG] 未找到房间数据:', ordRoom.room_id);
				return;
			}

			const dailyPrices = ordRoom.daily_prices || {};

			console.log('[DEBUG] 处理订单房间:', ordRoom.ord_room_id, '房间ID:', ordRoom.room_id);
			console.log('[DEBUG] daily_prices 类型:', typeof dailyPrices);

			// daily_prices 是对象格式：{ "2025-11-30": "112", "2025-12-01": "120" }
			if (typeof dailyPrices === 'object' && dailyPrices !== null) {
				Object.keys(dailyPrices).forEach(date => {
					console.log('[DEBUG] 处理日期:', date, '价格:', dailyPrices[date]);

					if (dateRange.includes(date)) {
						const price = parseFloat(dailyPrices[date]) || 0;
						console.log('[DEBUG] 日期在范围内，添加价格:', price);
						roomData.daily_sales[date] += price;
						dailyTotals[date] += price;
						priceCount++;
					} else {
						console.log('[DEBUG] 日期不在范围内，跳过');
					}
				});
			}

			processedCount++;
		});

		console.log('[DEBUG] 填充完成，处理了', processedCount, '个订单房间，', priceCount, '个价格数据');

		// 按房型分组
		const specGroups = new Map();
		roomSalesMap.forEach(roomData => {
			if (!specGroups.has(roomData.spec_id)) {
				specGroups.set(roomData.spec_id, {
					spec_id: roomData.spec_id,
					spec_name: roomData.spec_name,
					sort_order: roomData.sort_order,
					rooms: []
				});
			}
			specGroups.get(roomData.spec_id).rooms.push(roomData);
		});

		// 转换为数组并排序
		const groups = Array.from(specGroups.values()).sort((a, b) => a.sort_order - b.sort_order);

		return {
			code: 0,
			message: '查询成功',
			data: {
				dateRange,
				groups,
				dailyTotals
			}
		};
	} catch (error) {
		console.error('[房间销售报表] 查询失败:', error);
		return {
			code: -2,
			message: '查询失败: ' + error.message
		};
	}
}

// [Chinese comment removed]

// [Chinese comment removed]

exports.main = async (event, context) => {
	// 特殊处理：记账接口
	// 如果是记账接口，直接调用内部函数
	if (isValidAccBookData(event)) {
		const d = event.data || event
		return await createAccBookInternal({
			hotel_id: d.hotel_id,
			operater_id: d.operater_id,
			io_type: d.io_type,
			amount: d.amount,
			book_time: d.book_time,
			category: d.category,
			pay_type: d.pay_type,
			remark: d.remark
		})
	}

	// 打印日志（用于调试）
	try {
		console.log('[fangtai-manage] action =', event.action, ' keys=', Object.keys(event || {}))
	} catch (e) { }

	try {
		// 兼容性处理：记账接口的多种写法
		const __rawAction = String(event.action || '')
		const __normAction = __rawAction.replace(/[^a-zA-Z]/g, '').toLowerCase()
		if (__normAction === 'createaccbook' || (__normAction.includes('accbook') && __normAction.includes('create'))) {
			const data = event.data || {}
			return await createAccBookInternal(data)
		}

		switch (event.action) {
			case 'getOperators':
				// 获取操作员列表
				return await getOperators_Report(event, db, dbCmd, $)

			case 'paymentFinance':
				// 收款财务报表
				return await paymentFinance_Report(event, db, dbCmd, $)

			case 'exportPaymentFinance':
				// 导出收款财务报表
				return await exportPaymentFinance_Report(event, db, dbCmd, $)

			case 'accbookFinance':
				// 记账财务报表
				return await accbookFinance_Report(event, db, dbCmd, $)

			case 'exportAccbookFinance':
				// 导出记账财务报表
				return await exportAccbookFinance_Report(event, db, dbCmd, $)

			case 'roomSalesReport':
				// 房间销售报表
				return await roomSalesReport(event, db, dbCmd, $)

			case 'cfromReport':
				// 渠道来源报表
				return await cfromReport(event, db, dbCmd)

			case 'exportCfromReport':
				// 导出渠道来源报表
				return await exportCfromReport(event, db, dbCmd)

			case 'chuzulvReport':
				// 出租率报表
				return await chuzulvReport(event, db, dbCmd)

			case 'exportChuzulvReport':
				// 导出出租率报表
				return await exportChuzulvReport(event, db, dbCmd)
			case 'dashboard':
				try {
					const _ = dbCmd // 简化写法：用 _ 代替 dbCmd，方便后续使用
					console.log('========================================')
					console.log('[dashboard] Step 1: 接收参数（开始）')
					console.log('[dashboard] 所有参数:', JSON.stringify(event, null, 2))
					console.log('[dashboard] hotel_id:', event.hotel_id)
					console.log('[dashboard] dateA:', event.dateA)
					console.log('[dashboard] dateB:', event.dateB)
					console.log('[dashboard] room_statuses:', event.room_statuses)
					console.log('[dashboard] channels:', event.channels)
					console.log('[dashboard] pay_types:', event.pay_types)
					console.log('========================================')
					const { hotel_id, dateA, dateB, rangeMode, granularity } = event
					if (!hotel_id) {
						console.error('[dashboard] Error: 缺少 hotel_id') // DEBUG
						return { code: -1, message: '缺少 hotel_id' }
					}

					// 计算时间范围
					let startTime, endTime
					const today = new Date()
					if (rangeMode === 'all') {
						startTime = 0
						endTime = 4102415999000 // 2100年底
					} else if (dateA && dateB) {
						startTime = new Date(dateA + ' 00:00:00').getTime()
						endTime = new Date(dateB + ' 23:59:59').getTime()
					} else {
						// 默认最近30天
						const end = new Date()
						const start = new Date()
						start.setDate(end.getDate() - 29)
						start.setHours(0, 0, 0, 0)
						end.setHours(23, 59, 59, 999)
						startTime = start.getTime()
						endTime = end.getTime()
					}
					console.log('[dashboard] Step 2: 计算时间范围', { startTime, endTime, dateA, dateB }) // DEBUG

					// 查询所有订单
					const ordersRes = await db.collection('fangtai_ord')
						.where({ hotel_id: hotel_id })
						.limit(2000)
						.get()
					const allOrders = ordersRes.data || []

					// 建立订单映射
					const orderMap = {}
					allOrders.forEach(o => { orderMap[o.ord_id] = o })

					console.log('[dashboard] Step 3: 查询到订单数', allOrders.length)

					// 统计订单状态分布
					const ordStatusDist = {}
					allOrders.forEach(o => {
						const s = o.ord_status || '未知'
						ordStatusDist[s] = (ordStatusDist[s] || 0) + 1
					})
					console.log('[dashboard] Step 3.1: 订单状态分布', ordStatusDist)

					// 打印前3个订单样本
					if (allOrders.length > 0) {
						console.log('[dashboard] Step 3.2: 打印前3个订单样本（用于调试）')
						allOrders.slice(0, 3).forEach((o, i) => {
							console.log(`  订单${i + 1}（样本）:`, JSON.stringify(o, null, 2))
						})
					}

					// 调试：查询fangtai_ord_room表的前5条记录（不加过滤）
					const allRoomOrdersResNoFilter = await db.collection('fangtai_ord_room')
						.limit(5)
						.get()

					console.log('[dashboard] Step 3.5.1: 查询fangtai_ord_room表（无过滤条件，仅前5条）:', allRoomOrdersResNoFilter.data.length)
					if (allRoomOrdersResNoFilter.data.length > 0) {
						console.log('[dashboard] Step 3.5.2: 打印样本记录（前3条）')
						allRoomOrdersResNoFilter.data.slice(0, 3).forEach((ro, i) => {
							console.log(`  第${i + 1}:`, JSON.stringify({
								ord_room_id: ro.ord_room_id,
								ord_id: ro.ord_id,
								hotel_id: ro.hotel_id,
								room_id: ro.room_id,
								room_status: ro.room_status,
								check_in_time_str: ro.check_in_time_str,
								check_out_time_str: ro.check_out_time_str
							}, null, 2))
						})
					}

					// 调试：用hotel_id查询fangtai_ord_room
					console.log('[dashboard] Step 3.6: 用hotel_id 查询房间, hotel_id =', hotel_id)
					const allRoomOrdersRes = await db.collection('fangtai_ord_room')
						.where({ hotel_id: hotel_id })
						.limit(5)
						.get()

					console.log('[dashboard] Step 3.7: 查询fangtai_ord_room（按hotel_id，前5条）:', allRoomOrdersRes.data.length)
					if (allRoomOrdersRes.data.length > 0) {
						console.log('[dashboard] Step 3.7: 打印fangtai_ord_room样本（前5条）:')
						allRoomOrdersRes.data.forEach((ro, i) => {
							console.log(`  第${i + 1}:`, JSON.stringify({
								ord_room_id: ro.ord_room_id,
								ord_id: ro.ord_id,
								room_status: ro.room_status,
								check_in_time: ro.check_in_time,
								check_in_time_str: ro.check_in_time_str,
								check_out_time: ro.check_out_time,
								check_out_time_str: ro.check_out_time_str,
								room_night_price: ro.room_night_price
							}, null, 2))
						})
					} else {
						console.log('[dashboard] 警告：没有找到任何房间记录（可能酒店ID不匹配或数据为空）')
					}

					// 构建日期字符串用于查询
					// 注意：这里使用startTime和endTime构造日期字符串
					const startDateObj = new Date(startTime)
					const endDateObj = new Date(endTime)
					const startDateStr = `${startDateObj.getFullYear()}-${String(startDateObj.getMonth() + 1).padStart(2, '0')}-${String(startDateObj.getDate()).padStart(2, '0')} 00:00`
					const endDateStr = `${endDateObj.getFullYear()}-${String(endDateObj.getMonth() + 1).padStart(2, '0')}-${String(endDateObj.getDate()).padStart(2, '0')} 23:59`

					console.log('[dashboard] Step 3.8: 构造日期字符串（用于查询）', {
						startDateStr,
						endDateStr
					})

					console.log('[dashboard] Step 3.9: 准备查询（通过room_id 从 fangtai_ord_room）', {
						hotel_id,
						startDateStr,
						endDateStr
					})

					// 先查询hotel_room获取所有room_id
					const hotelRoomsRes = await db.collection('hotel_room')
						.where({ hotel_id })
						.field({ room_id: true })
						.get()
					const hotelRoomIds = (hotelRoomsRes.data || []).map(r => r.room_id).filter(Boolean)

					console.log('[dashboard] Step 3.10: hotel_room 数量:', (hotelRoomsRes.data || []).length, 'roomIds 数量:', hotelRoomIds.length)

					let roomOrdersRes
					if (hotelRoomIds.length === 0) {
						console.log('[dashboard] Step 3.11: 没有找到任何房间（可能房间表为空或数据异常）')
						roomOrdersRes = { data: [] }
					} else {
						roomOrdersRes = await db.collection('fangtai_ord_room')
							.where({
								room_id: _.in(hotelRoomIds),
								check_in_time_str: _.lte(endDateStr),
								check_out_time_str: _.gte(startDateStr)
							})
							.limit(3000)
							.get()
					}

					let roomOrders = roomOrdersRes.data || []
					console.log('[dashboard] Step 4: 查询到房间订单记录（按时间范围过滤）', roomOrders.length)

					// 打印前3条房间订单样本
					if (roomOrders.length > 0) {
						console.log('[dashboard] Step 4.1: 打印房间订单样本')
						roomOrders.slice(0, 3).forEach((ro, i) => {
							console.log(`  样本${i + 1}:`, JSON.stringify({
								ord_room_id: ro.ord_room_id,
								ord_id: ro.ord_id,
								room_id: ro.room_id,
								room_status: ro.room_status,
								check_in_time: ro.check_in_time,
								check_out_time: ro.check_out_time,
								room_night_price: ro.room_night_price,
								daily_prices: ro.daily_prices
							}))
						})
					} else {
						console.log('[dashboard] 警告：没有找到任何房间订单（可能时间范围内无数据）')
						console.log('[dashboard] 查询条件汇总:', {
							hotel_id,
							startTime,
							endTime,
							'check_in_time <= endTime': endTime,
							'check_out_time >= startTime': startTime
						})
					}

					// 统计过滤前的房间状态分布
					const statusDistBefore = {}
					roomOrders.forEach(ro => {
						const s = ro.room_status || '未知'
						statusDistBefore[s] = (statusDistBefore[s] || 0) + 1
					})
					console.log('[dashboard] Step 4.1: 过滤前房间状态分布', statusDistBefore)

					// 应用筛选条件
					// 过滤维修房、已取消房间、以及用户选择的状态、渠道、支付方式、关键词、欠款
					roomOrders = roomOrders.filter(ro => {
						const ord = orderMap[ro.ord_id]
						if (!ord) return false // 找不到对应订单，跳过

						const roomStatus = ro.room_status || ''
						const isMaintenanceRoom = roomStatus === '维修'
						const isCancelledRoom = roomStatus === '已取消'
						const hasStatusFilter = Array.isArray(event.room_statuses) && event.room_statuses.length > 0
						const wantCancelled = hasStatusFilter && event.room_statuses.includes('已取消')

						// 维修房间始终排除
						if (isMaintenanceRoom) return false

						// 已取消房间：只有用户明确选择时才包含
						if (isCancelledRoom && !wantCancelled) return false

						// 房间状态筛选
						if (hasStatusFilter) {
							if (!event.room_statuses.includes(roomStatus)) return false
						}

						// 渠道筛选
						if (Array.isArray(event.channels) && event.channels.length > 0) {
							if (!event.channels.includes(ord.ord_from)) return false
						}

						// 支付方式筛选
						if (Array.isArray(event.pay_types) && event.pay_types.length > 0) {
							if (!event.pay_types.includes(ord.ord_pay_type)) return false
						}

						// 关键词筛选
						if (event.keyword && event.keyword.trim()) {
							const kw = event.keyword.toLowerCase()
							const match = (ord.tenant_name && ord.tenant_name.toLowerCase().includes(kw)) ||
								(ord.phone_no && ord.phone_no.includes(kw)) ||
								(ord.ord_id && ord.ord_id.toLowerCase().includes(kw)) ||
								(ord.companion_info && ord.companion_info.toLowerCase().includes(kw))
							if (!match) return false
						}

						// 欠款筛选
						if (event.show_arrear) {
							if (!ord.arrears_amount || ord.arrears_amount <= 0) return false
						}

						return true
					})

					// 统计过滤后的房间状态分布
					const statusDistAfter = {}
					roomOrders.forEach(ro => {
						const s = ro.room_status || '未知'
						statusDistAfter[s] = (statusDistAfter[s] || 0) + 1
					})
					console.log('[dashboard] Step 5: 应用筛选条件后的房间订单数', roomOrders.length)
					console.log('[dashboard] Step 5.1: 过滤后房间状态分布', statusDistAfter)

					// 生成查询日期范围数组
					const queryDates = []
					const d = new Date(startTime)
					const endD = new Date(endTime)
					while (d <= endD) {
						const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
						queryDates.push(ds)
						d.setDate(d.getDate() + 1)
					}
					console.log('[dashboard] Step 6: 生成日期范围数组，共', queryDates.length) // DEBUG

					// 初始化统计数据
					const summary = {
						orders: 0,
						cancelled_orders: 0,
						cancel_rate: 0,
						// 以下字段由房间订单计算
						// revenue: 从daily_prices累加
						// room_nights: 从daily_prices计数
						// 以下字段由订单计算
						// order_total_revenue: 订单总价
						// order_actual_paid: 实际收款
						arrears_amount: 0,
						room_nights: 0,
						occupancy: 0,
						adr: 0,
						revpar: 0
					}

					const dailyMap = {}
					const channelMap = {}
					const payTypeMap = {}
					const specMap = {}
					const ordIdSet = new Set()

					// 查询房型信息
					const specRes = await db.collection('hotel_room_spec')
						.where({ hotel_id: hotel_id })
						.get()
					const specIdToName = {}
					specRes.data.forEach(s => {
						specIdToName[s.hotel_spec_id] = s.hotel_spec_name
					})

					// 查询房间的房型映射
					const roomIds = [...new Set(roomOrders.map(r => r.room_id))]
					let roomIdToSpecId = {}
					if (roomIds.length > 0) {
						const roomsRes = await db.collection('hotel_room')
							.where({ room_id: _.in(roomIds) })
							.get()
						roomsRes.data.forEach(r => {
							roomIdToSpecId[r.room_id] = r.hotel_room_spec_id || r.spec_id
						})
					}

					// 遍历房间订单，统计营收和间夜
					let debugSampleCount = 0 // 用于打印前3条样本
					let totalRevenueAccumulated = 0 // 累计营收
					let totalNightsAccumulated = 0 // 累计间夜

					console.log('[dashboard] Step 6.1: 开始遍历房间订单，共', roomOrders.length)
					console.log('[dashboard] Step 6.2: 查询日期范围（前10天）:', queryDates.slice(0, 10))

					roomOrders.forEach((ro, idx) => {
						const ord = orderMap[ro.ord_id]
						if (!ord) {
							if (idx < 3) console.log(`[dashboard] 警告：第 ${idx} 条房间订单找不到 ord_id:`, ro.ord_id)
							return
						}

						const roomStatus = ro.room_status || ''
						const isMaintenanceRoom = roomStatus === '维修'
						const isCancelledRoom = roomStatus === '已取消'

						// 跳过维修房间
						if (isMaintenanceRoom) {
							if (idx < 3) console.log('[dashboard] 跳过维修房间 ord_room_id:', ro.ord_room_id)
							return
						}

						// 记录订单ID（用于后续统计订单数）
						ordIdSet.add(ro.ord_id)

						// 跳过已取消房间（不计入营收）
						if (isCancelledRoom) {
							if (idx < 3) console.log('[dashboard] 跳过已取消房间（不计入营收） ord_room_id:', ro.ord_room_id)
							return
						}

						// 统计营收和间夜
						let revenueForThisRoom = 0
						let nightsForThisRoom = 0
						let dailyPricesObj = null

						// 打印前3条样本的详细信息
						if (debugSampleCount < 3) {
							console.log(`[dashboard] ========== 样本房间第 ${debugSampleCount + 1} ==========`)
							console.log(`  ord_room_id: ${ro.ord_room_id}`)
							console.log(`  ord_id: ${ro.ord_id}`)
							console.log(`  room_status: ${ro.room_status}`)
							console.log(`  room_night_price: ${ro.room_night_price}`)
							console.log(`  daily_prices 数据类型: ${typeof ro.daily_prices}`)
							console.log(`  daily_prices 内容`, ro.daily_prices)
							debugSampleCount++
						}

						// 优先使用daily_prices
						if (ro.daily_prices && typeof ro.daily_prices === 'object') {
							dailyPricesObj = ro.daily_prices
							if (debugSampleCount <= 3) {
								console.log(`  daily_prices 包含的日期`, Object.keys(dailyPricesObj))
							}
						} else {
							if (debugSampleCount <= 3) {
								console.log(`  警告：daily_prices 不存在或格式错误，将使用时间戳计算（不精确）`)
							}
						}

						if (dailyPricesObj && typeof dailyPricesObj === 'object') {
							// 使用daily_prices统计
							const matchedDates = []
							queryDates.forEach(date => {
								if (dailyPricesObj[date] !== undefined) {
									const price = Number(dailyPricesObj[date]) || 0
									revenueForThisRoom += price
									nightsForThisRoom++
									if (debugSampleCount <= 3) {
										matchedDates.push(`${date}:¥${price}`)
									}
								}
							})

							// 打印匹配的日期和价格
							if (debugSampleCount <= 3) {
								console.log(`  匹配到的日期和价格:`, matchedDates)
								console.log(`  统计结果: ${nightsForThisRoom}晚，营收总计¥${revenueForThisRoom}`)
								console.log(`========================================`)
							}
						} else {
							// 降级方案：使用时间戳计算（不精确）
							// 注意：这里假设check_in_time和check_out_time是时间戳
							const roCheckInMs = ro.check_in_time instanceof Date ? ro.check_in_time.getTime() : ro.check_in_time
							const roCheckOutMs = ro.check_out_time instanceof Date ? ro.check_out_time.getTime() : ro.check_out_time
							const roStart = Math.max(roCheckInMs, startTime)
							const roEnd = Math.min(roCheckOutMs, endTime)
							const msPerDay = 24 * 60 * 60 * 1000
							nightsForThisRoom = Math.max(0, Math.ceil((roEnd - roStart) / msPerDay))
							revenueForThisRoom = ro.room_night_price || 0

							console.log('[dashboard] 降级方案：使用时间戳计算（不精确）:', {
								ord_room_id: ro.ord_room_id,
								nightsForThisRoom,
								revenueForThisRoom,
								roCheckInMs,
								roCheckOutMs,
								startTime,
								endTime
							})
						}

						summary.revenue += revenueForThisRoom
						summary.room_nights += nightsForThisRoom

						// 按日期统计（使用入住日期）
						const checkInDate = new Date(ro.check_in_time)
						const dayStr = `${checkInDate.getFullYear()}-${String(checkInDate.getMonth() + 1).padStart(2, '0')}-${String(checkInDate.getDate()).padStart(2, '0')}`
						if (!dailyMap[dayStr]) dailyMap[dayStr] = { date: dayStr, revenue: 0, orders: 0 }
						dailyMap[dayStr].revenue += revenueForThisRoom

						// 按渠道统计
						const ch = ord.ord_from || '未知'
						if (!channelMap[ch]) channelMap[ch] = { channel: ch, revenue: 0, count: 0 }
						channelMap[ch].revenue += revenueForThisRoom

						// 按支付方式统计
						const pt = ord.ord_pay_type || '未知'
						if (!payTypeMap[pt]) payTypeMap[pt] = { pay_type: pt, total_amount: 0 }
						payTypeMap[pt].total_amount += revenueForThisRoom

						// 按房型统计
						const sid = roomIdToSpecId[ro.room_id] || 'unknown'
						const sname = specIdToName[sid] || '未知房型'
						if (!specMap[sid]) specMap[sid] = { spec_id: sid, spec_name: sname, revenue: 0 }
						specMap[sid].revenue += revenueForThisRoom
					})

					console.log('[dashboard] Step 6.3: 遍历完成')
					console.log('[dashboard] Step 6.4: 总营收（从间夜）:', summary.revenue)
					console.log('[dashboard] Step 6.5: 总间夜数', summary.room_nights)

					// 统计订单数
					summary.orders = ordIdSet.size
					console.log('[dashboard] Step 6.6: 订单总数（去重后）:', summary.orders)

					// 计算订单总价（从订单表）
					let orderTotalRevenue = 0
					ordIdSet.forEach(oid => {
						const o = orderMap[oid]
						if (o && o.total_price) {
							orderTotalRevenue += Number(o.total_price) || 0
						}
					})
					summary.order_total_revenue = orderTotalRevenue
					console.log('[dashboard] Step 6.6.1: 订单总价（order_total_revenue）:', summary.order_total_revenue)

					// 计算实际收款（从支付表）
					let orderActualPaid = 0
					if (ordIdSet.size > 0) {
						const ordIdArray = Array.from(ordIdSet)
						try {
							const paymentsRes = await db.collection('fangtai_ord_payments')
								.where({
									hotel_id: hotel_id,
									ord_id: _.in(ordIdArray)
								})
								.field({
									ord_id: true,
									pay_action: true,
									pay_amount: true
								})
								.get()

							const payments = paymentsRes.data || []
							const paidMap = {}

							payments.forEach(p => {
								const oid = p.ord_id
								if (!oid) return
								const amt = Number(p.pay_amount) || 0
								const action = p.pay_action || ''

								if (!paidMap[oid]) paidMap[oid] = 0

								if (action === '退款' || action === '退押金') {
									// 退款类动作：减少实收
									paidMap[oid] -= amt
								} else {
									// 收款类动作：增加实收
									paidMap[oid] += amt
								}
							})

							ordIdSet.forEach(oid => {
								if (paidMap[oid]) {
									orderActualPaid += paidMap[oid]
								}
							})

							console.log('[dashboard] Step 6.6.2: 实际收款（从支付表计算）(order_actual_paid):', orderActualPaid)
						} catch (payErr) {
							console.error('[dashboard] 查询实际收款时发生错误:', payErr)
						}
					}
					summary.order_actual_paid = orderActualPaid

					// 计算欠款
					summary.arrears_amount = summary.order_total_revenue - summary.order_actual_paid
					console.log('[dashboard] Step 6.6.3: 欠款金额（arrears_amount）:', summary.arrears_amount)

					// 统计取消订单数：必须按“本次筛选命中的订单集合”统计（中文注释）
					// 说明：ordIdSet 是本次筛选后参与统计的订单集合（已按时间范围/房间状态/渠道/支付方式/关键词/欠款过滤过）（中文注释）
					// 注意：这里按订单头 ord_status 统计“取消订单数”，口径与页面 KPI 一致（中文注释）
					summary.cancelled_orders = Array.from(ordIdSet).reduce((sum, oid) => {
						const o = orderMap[oid] // 读取订单头（中文注释）
						return sum + (o && o.ord_status === '已取消' ? 1 : 0) // 取消则+1（中文注释）
					}, 0)
					// 取消率：取消订单数 / 本次筛选命中的订单数（中文注释）
					summary.cancel_rate = summary.orders > 0 ? summary.cancelled_orders / summary.orders : 0
					console.log('[dashboard] Step 6.7: 取消订单数（按筛选口径）', summary.cancelled_orders)
					console.log('[dashboard] Step 6.7.1: 取消率（按筛选口径）', summary.cancel_rate)
					console.log('[dashboard] Step 6.8: 欠款金额（最终）', summary.arrears_amount)

					// 按日期统计订单数（使用订单创建时间）
					ordIdSet.forEach(oid => {
						const ord = orderMap[oid]
						if (ord && ord.create_time) {
							const d = new Date(ord.create_time)
							const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
							if (dailyMap[ds]) dailyMap[ds].orders++
						}
					})

					const daily = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date))
					const byChannel = Object.values(channelMap).sort((a, b) => b.revenue - a.revenue)
					const byPayType = Object.values(payTypeMap).sort((a, b) => b.total_amount - a.total_amount)
					const bySpec = Object.values(specMap).sort((a, b) => b.revenue - a.revenue)

					// 计算KPI指标
					summary.adr = summary.room_nights > 0 ? summary.revenue / summary.room_nights : 0

					try {
						const countRes = await db.collection('hotel_room')
							.where({ hotel_id: hotel_id })
							.count()
						const totalRooms = countRes.total || 0
						const msPerDay = 24 * 60 * 60 * 1000
						const daysCount = Math.max(1, Math.ceil((endTime - startTime + 1000) / msPerDay))
						const totalAvailableRoomNights = totalRooms * daysCount

						if (totalAvailableRoomNights > 0) {
							summary.occupancy = summary.room_nights / totalAvailableRoomNights
							summary.revpar = summary.revenue / totalAvailableRoomNights
						}

						console.log('[dashboard] Step 7: KPI计算', { totalRooms, daysCount, totalAvailableRoomNights }) // DEBUG
					} catch (kpiErr) {
						console.error('[dashboard] KPI计算时发生错误', kpiErr)
					}

					const resultData = {
						summary,
						daily,
						byChannel,
						byPayType,
						bySpec
					}

					// 打印最终结果
					console.log('[dashboard] summary:', JSON.stringify(summary))
					console.log('[dashboard] daily 数据条数:', daily.length)
					console.log('[dashboard] byChannel 数据条数:', byChannel.length, byChannel)
					console.log('[dashboard] byPayType 数据条数:', byPayType.length, byPayType)
					console.log('[dashboard] bySpec 数据条数:', bySpec.length, bySpec)
					console.log('[dashboard] =====================================')
					console.log('[dashboard] Step 8: 返回数据（包含汇总、每日、渠道、支付方式、房型）', JSON.stringify({ summary, dailyCount: daily.length })) // DEBUG

					return {
						code: 0,
						message: '查询成功',
						data: resultData
					}
				} catch (e) {
					console.error('[dashboard] EXCEPTION:', e) // DEBUG
					return { code: -2, message: '查询失败: ' + e.message }
				}


			case 'geocodeToMarkerLink':
				try {
					// 地理编码转地图标记链接
					// 用于将地址转换为高德地图标记链接
					const address = (event && event.address) || ''
					const name = (event && event.name) || ''
					const city = (event && event.city) || ''
					const persist = !!(event && event.persist) // 是否持久化到hotel表
					const hotel_id = event && event.hotel_id

					if (!address || !address.trim()) {
						return { code: -1, message: '地址不能为空' }
					}

					// 获取高德地图API密钥
					const AMAP_KEY = process.env.AMAP_WEB_KEY || ''
					if (!AMAP_KEY) {
						// 降级方案：使用搜索链接
						const q = encodeURIComponent(address.trim())
						return { code: 0, data: { marker_link: q ? `https://uri.amap.com/search?keyword=${q}&coordinate=gaode&src=hotel&callnative=0` : '', used_fallback: true } }
					}

					// 调用高德地图地理编码API
					const resp = await uniCloud.httpclient.request('https://restapi.amap.com/v3/geocode/geo', {
						method: 'GET',
						dataType: 'json',
						data: { key: AMAP_KEY, address: address.trim(), city: city.trim() },
						timeout: 5000
					})

					const body = resp && resp.data ? resp.data : null
					if (!body || body.status !== '1') {
						const q = encodeURIComponent(address.trim())
						return { code: 0, data: { marker_link: q ? `https://uri.amap.com/search?keyword=${q}&coordinate=gaode&src=hotel&callnative=0` : '', used_fallback: true } }
					}

					const first = (body.geocodes && body.geocodes[0]) || null
					const loc = first && first.location ? first.location : ''
					if (!loc) {
						const q = encodeURIComponent(address.trim())
						return { code: 0, data: { marker_link: q ? `https://uri.amap.com/search?keyword=${q}&coordinate=gaode&src=hotel&callnative=0` : '', used_fallback: true } }
					}

					const [lngStr, latStr] = String(loc).split(',')
					const lng = parseFloat(lngStr)
					const lat = parseFloat(latStr)

					// 如果需要持久化，更新hotel表
					if (persist && hotel_id && !isNaN(lng) && !isNaN(lat)) {
						try { await db.collection('hotel').where({ hotel_id }).update({ amap_lng: lng, amap_lat: lat }) } catch (e) { }
					}

					const nm = encodeURIComponent((name || address).trim())
					const link = `https://uri.amap.com/marker?position=${lng},${lat}&name=${nm}&coordinate=gaode&callnative=0`
					return { code: 0, data: { lng, lat, marker_link: link, used_fallback: false } }
				} catch (e) {
					return { code: -2, message: '地理编码失败: ' + e.message }
				}


			case 'shortenUrl':
				try {
					const longUrl = (event && event.url) || ''
					if (!longUrl) return { code: -1, message: 'url required' }

					const AMAP_KEY = process.env.AMAP_WEB_KEY || ''
					if (!AMAP_KEY) return { code: -1, message: '缺少高德地图API密钥' }

					const resp = await uniCloud.httpclient.request('https://restapi.amap.com/v3/assistant/shorturl', {
						method: 'POST',
						dataType: 'json',
						data: { key: AMAP_KEY, url: longUrl },
						timeout: 5000,
						headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
					})

					const body = resp && resp.data ? resp.data : null
					if (!body || body.status !== '1' || !body.shorturl) {
						return { code: -1, message: '短链接生成失败' }
					}

					return { code: 0, data: { shorturl: body.shorturl } }
				} catch (e) {
					return { code: -2, message: 'shortenUrl failed: ' + e.message }
				}

			case 'getOperaterName':
				try {
					// 获取操作员姓名
					if (!event.operater_id) {
						return {
							code: -1,
							message: '缺少操作员ID'
						};
					}

					// 通过聚合查询获取操作员关联的人员姓名
					const operaterResult = await db.collection('hotel_operater')
						.aggregate()
						.match({
							operater_id: event.operater_id
						})
						.lookup({
							from: 'person',
							localField: 'person_id',
							foreignField: 'person_id',
							as: 'person_info'
						})
						.project({
							_id: 0,
							name: $.arrayElemAt(['$person_info.name', 0])
						})
						.end();

					if (!operaterResult.data || operaterResult.data.length === 0) {
						return {
							code: -1,
							message: '未找到操作员信息'
						};
					}

					return {
						code: 0,
						message: '获取成功',
						data: operaterResult.data[0]
					};
				} catch (e) {
					console.error('获取操作员姓名失败', e);
					return {
						code: -2,
						message: '获取操作员姓名失败: ' + e.message
					};
				}


			case 'getHotelProfile':
				try {
					const hotelId = event.hotel_id
					if (!hotelId) {
						return { code: -1, message: '缺少酒店ID' }
					}

					const aggRes = await db.collection('hotel')
						.aggregate()
						.match({ hotel_id: hotelId })
						.lookup({
							from: 'hotel_group',
							localField: 'group_id',
							foreignField: 'group_id',
							as: 'group_info'
						})
						.addFields({
							group_name: $.arrayElemAt(['$group_info.group_name', 0])
						})
						.project({
							_id: 0,
							group_info: 0
						})
						.end()

					if (!aggRes.data || aggRes.data.length === 0) {
						return { code: -1, message: '未找到酒店信息' }
					}

					const info = aggRes.data[0]
					return { code: 0, message: '获取成功', data: info }
				} catch (e) {
					console.error('获取酒店档案失败:', e)
					return { code: -2, message: '获取酒店档案失败: ' + e.message }
				}


			case 'updateHotelProfile':
				try {
					const hotelId = event.hotel_id
					const operaterId = event.operater_id
					const payload = event.payload || {}
					if (!hotelId) return { code: -1, message: '缺少参数 hotel_id' }
					if (!operaterId) return { code: -1, message: '缺少参数 operater_id' }
					if (!payload || typeof payload !== 'object') return { code: -1, message: '缺少参数 payload' }

					const hotelRes = await db.collection('hotel').where({ hotel_id: hotelId }).limit(1).get()
					if (!hotelRes.data || hotelRes.data.length === 0) {
						return { code: -1, message: '未找到酒店信息' }
					}
					const before = hotelRes.data[0] || {}

					const upd = {}
					if (payload.name !== undefined) upd.name = payload.name
					if (payload.contact !== undefined) upd.contact = payload.contact
					if (payload.phone !== undefined) upd.phone = payload.phone
					if (payload.address !== undefined) upd.address = payload.address
					if (payload.welcome !== undefined) upd.welcome = payload.welcome
					if (payload.check_in_time_str !== undefined) upd.check_in_time_str = payload.check_in_time_str
					if (payload.check_out_time_str !== undefined) upd.check_out_time_str = payload.check_out_time_str
					if (payload.auto_shenhe_clean_lunxun !== undefined) upd.auto_shenhe_clean_lunxun = payload.auto_shenhe_clean_lunxun

					let passwordChanged = false
					if (payload.password_new) {
						if (!payload.password_old) {
							return { code: -1, message: '缺少旧密码' }
						}
						const isGroupAdmin = typeof operaterId === 'string' && operaterId.indexOf('GROUP_ADMIN_') === 0
						if (isGroupAdmin) {
							const groupId = operaterId.substring('GROUP_ADMIN_'.length)
							if (!groupId) {
								return { code: -1, message: '无效的集团管理员ID' }
							}
							const groupRes = await db.collection('hotel_group').where({ group_id: groupId }).limit(1).get()
							if (!groupRes.data || groupRes.data.length === 0) {
								return { code: -1, message: '未找到集团信息' }
							}
							const group = groupRes.data[0]
							const stored = String(group.admin_password || '')
							const oldPlain = String(payload.password_old)
							const oldHash = hashPassword(payload.password_old)
							const isSha256 = /^[a-f0-9]{64}$/i.test(stored)
							const match = isSha256 ? (oldHash && stored === oldHash) : (stored === oldPlain)
							if (!match) {
								return { code: -1, message: '旧密码错误' }
							}
							const newHash = hashPassword(payload.password_new)
							if (!newHash) {
								return { code: -1, message: '新密码无效' }
							}
							await db.collection('hotel_group').doc(group._id).update({ admin_password: newHash })
							passwordChanged = true
						} else {
							const operRes = await db.collection('hotel_operater').where({ operater_id: operaterId }).limit(1).get()
							if (!operRes.data || operRes.data.length === 0) {
								return { code: -1, message: '未找到操作员信息' }
							}
							const oper = operRes.data[0]
							const oldHash = hashPassword(payload.password_old)
							if (!oldHash || oldHash !== oper.password) {
								return { code: -1, message: '旧密码错误' }
							}
							const newHash = hashPassword(payload.password_new)
							if (!newHash) {
								return { code: -1, message: '新密码无效' }
							}
							await db.collection('hotel_operater').doc(oper._id).update({ password: newHash })
							passwordChanged = true
						}
					}

					if (Object.keys(upd).length === 0 && !passwordChanged) {
						return { code: 0, message: '无需更新', data: { hotel_id: hotelId } }
					}

					if (Object.keys(upd).length > 0) {
						upd.update_time = nowBeijingMs()
						await db.collection('hotel').where({ hotel_id: hotelId }).update(upd)
					}

					try {
						const detail = {
							operation_type: 'update_hotel_profile',
							hotel_id: hotelId,
							before: {
								name: before.name,
								contact: before.contact,
								phone: before.phone,
								address: before.address,
								welcome: before.welcome,
								check_in_time_str: before.check_in_time_str,
								check_out_time_str: before.check_out_time_str,
								auto_shenhe_clean_lunxun: before.auto_shenhe_clean_lunxun
							},
							after: {
								name: upd.name !== undefined ? upd.name : before.name,
								contact: upd.contact !== undefined ? upd.contact : before.contact,
								phone: upd.phone !== undefined ? upd.phone : before.phone,
								address: upd.address !== undefined ? upd.address : before.address,
								welcome: upd.welcome !== undefined ? upd.welcome : before.welcome,
								check_in_time_str: upd.check_in_time_str !== undefined ? upd.check_in_time_str : before.check_in_time_str,
								check_out_time_str: upd.check_out_time_str !== undefined ? upd.check_out_time_str : before.check_out_time_str,
								auto_shenhe_clean_lunxun: upd.auto_shenhe_clean_lunxun !== undefined ? upd.auto_shenhe_clean_lunxun : before.auto_shenhe_clean_lunxun
							},
							changed_fields: Object.keys(upd)
						}
						if (passwordChanged) {
							detail.password_changed = true
						}
						await addOperaterLogStrict(db, operaterId, hotelId, '更新酒店档案', detail)
					} catch (logErr) {
						console.error('[updateHotelProfile] 操作日志记录失败:', logErr)
					}

					return { code: 0, message: '更新酒店档案成功', data: { hotel_id: hotelId } }
				} catch (e) {
					console.error('更新酒店档案失败:', e)
					return { code: -2, message: '更新酒店档案失败: ' + e.message }
				}


			case 'getSystemSettings':
				try {
					// 获取系统设置键列表
					const settingKeys = event.keys || event.setting_keys || [];

					// 构建查询条件
					const condition = settingKeys.length > 0 ? {
						setting_key: dbCmd.in(settingKeys)
					} : {};

					// 查询系统设置
					const settingsResult = await db.collection('system_settings')
						.where(condition)
						.get();

					// 转换为键值对映射
					const settingsMap = {};
					settingsResult.data.forEach(setting => {
						settingsMap[setting.setting_key] = setting.setting_value;
					});

					return {
						code: 0,
						message: '获取系统设置成功',
						data: settingsMap
					};
				} catch (e) {
					console.error('获取系统设置失败:', e);
					return {
						code: 500,
						message: '获取系统设置失败: ' + e.message
					};
				}


			case 'updateSystemSettings':
				try {
					// 更新系统设置
					const { settings, operater_id, before, after } = event

					// 参数验证
					if (!settings || typeof settings !== 'object') {
						return { code: -1, message: '缺少 settings 参数' }
					}
					if (!operater_id) {
						return { code: -1, message: '缺少 operater_id 参数' }
					}

					const now = Date.now()
					const settingKeys = Object.keys(settings)

					// 逐个更新或插入设置
					for (const key of settingKeys) {
						const value = settings[key]

						// 检查设置是否已存在
						const existingResult = await db.collection('system_settings')
							.where({ setting_key: key })
							.get()

						if (existingResult.data && existingResult.data.length > 0) {
							// 更新已有设置
							await db.collection('system_settings')
								.where({ setting_key: key })
								.update({
									setting_value: value,
									update_time: now,
									update_admin_id: operater_id
								})
						} else {
							// 插入新设置
							const settingId = `SETTING_${now}_${Math.random().toString(36).slice(2, 10)}`
							await db.collection('system_settings').add({
								setting_id: settingId,
								setting_key: key,
								setting_value: value,
								update_time: now,
								update_admin_id: operater_id
							})
						}
					}

					// 记录操作日志
					try {
						const logsId = `HOP_${now}_${Math.random().toString(36).slice(2, 6)}`
						let __hotel_id = ''
						// 尝试获取操作员所属酒店ID
						if (!__hotel_id && operater_id) {
							try {
								const __op = await db.collection('hotel_operater').where({ operater_id }).get()
								__hotel_id = (__op.data && __op.data[0] && __op.data[0].hotel_id) || ''
							} catch (e) { }
						}
						await db.collection('hotel_operater_logs').add({
							logs_id: logsId,
							logs_time: now,
							logs_time_str: toCNTimeStr(new Date(now)),
							operater_id: operater_id,
							hotel_id: __hotel_id,
							action: '更新系统设置',
							detail: {
								before: before || {},
								after: after || {},
								remark: `更新系统设置: ${settingKeys.join(', ')}`
							}
						})
					} catch (logError) {
						console.error('操作日志记录失败:', logError)
						// 日志失败不影响主流程
					}

					return {
						code: 0,
						message: '更新系统设置成功'
					}
				} catch (e) {
					console.error('更新系统设置失败:', e)
					return {
						code: -2,
						message: '更新系统设置失败: ' + e.message
					}
				}


			case 'getRoomListWithSpec':
				// 获取房间列表（按房型分组）
				if (!event.hotel_id) {
					return { code: -1, message: '缺少参数 hotel_id' }
				}

				try {
					// 1. 查询房间规格列表
					const specRes = await db.collection('hotel_room_spec')
						.where({ hotel_id: event.hotel_id })
						.orderBy('sort_order', 'asc')
						.get()

					// 2. 查询房间列表
					const roomRes = await db.collection('hotel_room')
						.where({ hotel_id: event.hotel_id })
						.get()

					// 3. 构建规格映射表
					const specMap = {}
					for (const s of (specRes.data || [])) {
						specMap[s.hotel_spec_id] = {
							hotel_spec_id: s.hotel_spec_id,
							id: s.hotel_spec_id,  // 兼容字段
							hotel_spec_name: s.hotel_spec_name,
							name: s.hotel_spec_name,  // 兼容字段
							area: s.area,
							beds_num: s.beds_num,
							retail_price: s.retail_price,
							sort_order: (typeof s.sort_order === 'number' && !isNaN(s.sort_order)) ? s.sort_order : Number.MAX_SAFE_INTEGER,
							create_time: s.create_time,
							pianhao_str: s.pianhao_str || '',  // OCR房型偏好字符串
							pianhao_str_meituan: s.pianhao_str_meituan || '',  // 美团房型偏好字符串
							rooms: []
						}
					}

					// 4. 将房间分配到对应的规格
					for (const r of (roomRes.data || [])) {
						const sid = r.hotel_room_spec_id || r.spec_id || 'UNKNOWN'

						// 如果规格不存在，创建一个未分类规格
						if (!specMap[sid]) {
							specMap[sid] = {
								hotel_spec_id: sid,
								id: sid,
								hotel_spec_name: '未分类',
								name: '未分类',
								area: '',
								beds_num: '',
								retail_price: 0,
								sort_order: Number.MAX_SAFE_INTEGER,
								create_time: 0,
								pianhao_str: '',
								pianhao_str_meituan: '',
								rooms: []
							}
						}

						specMap[sid].rooms.push({
							room_id: r.room_id,
							room_number: r.room_number,
							room_status: r.room_status,
							hotel_room_spec_id: r.hotel_room_spec_id || sid
						})
					}

					// 5. 转换为数组并按 sort_order 排序
					const arr = Object.values(specMap).sort((a, b) => {
						const s1 = (typeof a.sort_order === 'number' && !isNaN(a.sort_order)) ? a.sort_order : Number.MAX_SAFE_INTEGER
						const s2 = (typeof b.sort_order === 'number' && !isNaN(b.sort_order)) ? b.sort_order : Number.MAX_SAFE_INTEGER
						return s1 - s2
					})

					return { code: 0, message: '获取成功', data: arr }
				} catch (e) {
					console.error('getRoomListWithSpec error:', e)
					return { code: -2, message: '获取失败: ' + e.message }
				}

			case 'getRoomSpecList':
				// 获取房间规格列表
				if (!event.hotel_id) {
					return { code: -1, message: '缺少参数 hotel_id' }
				}
				try {
					const specRes = await db.collection('hotel_room_spec')
						.where({ hotel_id: event.hotel_id })
						.orderBy('sort_order', 'asc')
						.get()

					return {
						code: 0,
						message: '获取成功',
						data: specRes.data || []
					}
				} catch (e) {
					console.error('getRoomSpecList error:', e)
					return { code: -2, message: '获取失败: ' + e.message }
				}


			case 'roomManageList':
				// 房间管理列表（按房型分组）
				if (!event.hotel_id) {
					return { code: -1, message: '缺少参数 hotel_id' }
				}
				try {
					// 查询房间规格列表
					const specRes = await db.collection('hotel_room_spec')
						.where({ hotel_id: event.hotel_id })
						.get()

					// 查询房间列表
					const roomRes = await db.collection('hotel_room')
						.where({ hotel_id: event.hotel_id })
						.get()

					// 构建规格映射表
					const specMap = {}
					for (const s of (specRes.data || [])) {
						specMap[s.hotel_spec_id] = {
							id: s.hotel_spec_id,
							name: s.hotel_spec_name,
							area: s.area,
							beds_num: s.beds_num,
							retail_price: s.retail_price,
							sort_order: (typeof s.sort_order === 'number' && !isNaN(s.sort_order)) ? s.sort_order : Number.MAX_SAFE_INTEGER,
							create_time: s.create_time,
							rooms: []
						}
					}

					// 将房间分配到对应的规格
					for (const r of (roomRes.data || [])) {
						const sid = r.hotel_room_spec_id || r.spec_id || 'UNKNOWN'
						if (!specMap[sid]) {
							// 创建未分类规格
							specMap[sid] = {
								id: sid,
								name: '未分类',
								area: '',
								beds_num: '',
								retail_price: 0,
								sort_order: Number.MAX_SAFE_INTEGER,
								create_time: 0,
								rooms: []
							}
						}
						specMap[sid].rooms.push({
							room_id: r.room_id,
							room_number: r.room_number,
							room_status: r.room_status,
							hotel_room_spec_id: r.hotel_room_spec_id || sid
						})
					}

					// 转换为数组并按 sort_order 排序
					const arr = Object.values(specMap).sort((a, b) => {
						const s1 = (typeof a.sort_order === 'number' && !isNaN(a.sort_order)) ? a.sort_order : Number.MAX_SAFE_INTEGER
						const s2 = (typeof b.sort_order === 'number' && !isNaN(b.sort_order)) ? b.sort_order : Number.MAX_SAFE_INTEGER
						return s1 - s2
					})

					return { code: 0, message: '获取成功', data: arr }
				} catch (e) {
					console.error('roomManageList error:', e)
					return { code: -2, message: '获取失败: ' + e.message }
				}

			case 'roomSpecCreate': {
				// 创建房间规格
				const { hotel_id, hotel_spec_name, area, beds_num, retail_price } = event
				if (!hotel_id || !hotel_spec_name) {
					return { code: -1, message: '缺少参数 hotel_id 或 hotel_spec_name' }
				}
				try {
					const nowTs = Date.now()
					const hotel_spec_id = `HSPEC_${nowTs}_${Math.random().toString(36).slice(2, 6)}`
					const sortOrder = Number(event.sort_order)

					await db.collection('hotel_room_spec').add({
						hotel_spec_id,
						hotel_spec_name,
						hotel_id,
						beds_num: String(beds_num || ''),
						area: String(area || ''),
						retail_price: Number(retail_price || 0),
						sort_order: isNaN(sortOrder) ? 0 : sortOrder,
						create_time: nowTs,
						create_time_str: toCNTimeStr(new Date(nowTs))
					})

					return { code: 0, message: '创建成功', data: { hotel_spec_id } }
				} catch (e) {
					return { code: -2, message: '创建失败: ' + e.message }
				}
			}

			case 'roomSpecGet': {
				// 获取房间规格详情
				const { hotel_spec_id, hotel_id } = event
				if (!hotel_spec_id) {
					return { code: -1, message: '缺少参数 hotel_spec_id' }
				}
				try {
					// 构建查询条件（如果提供了hotel_id则同时验证）
					const where = hotel_id ? { hotel_spec_id, hotel_id } : { hotel_spec_id }
					const res = await db.collection('hotel_room_spec').where(where).get()

					if (!res.data || res.data.length === 0) {
						return { code: -1, message: '未找到房间规格' }
					}

					const doc = res.data[0]
					const so = Number(doc.sort_order)

					return {
						code: 0,
						message: '获取成功',
						data: {
							hotel_spec_id: doc.hotel_spec_id,
							hotel_spec_name: doc.hotel_spec_name,
							area: doc.area,
							beds_num: doc.beds_num,
							sort_order: isNaN(so) ? 0 : so,
							retail_price: doc.retail_price
						}
					}
				} catch (e) {
					return { code: -2, message: '获取失败: ' + e.message }
				}
			}

			case 'roomSpecUpdate': {
				// 更新房间规格
				const { hotel_spec_id, hotel_id } = event
				if (!hotel_spec_id) {
					return { code: -1, message: '缺少参数 hotel_spec_id' }
				}

				const data = {}
				if (event.hotel_spec_name != null) data.hotel_spec_name = event.hotel_spec_name
				if (event.area != null) data.area = String(event.area)
				if (event.beds_num != null) data.beds_num = String(event.beds_num)
				if (event.retail_price != null) data.retail_price = Number(event.retail_price)
				if (event.sort_order != null) {
					const so = Number(event.sort_order)
					data.sort_order = isNaN(so) ? 0 : so
				}

				try {
					// 构建查询条件（如果提供了hotel_id则同时验证）
					const where = hotel_id ? { hotel_spec_id, hotel_id } : { hotel_spec_id }
					await db.collection('hotel_room_spec').where(where).update(data)
					return { code: 0, message: '更新成功' }
				} catch (e) {
					return { code: -2, message: '更新失败: ' + e.message }
				}
			}

			case 'roomSpecDelete':
				// 删除房间规格
				{
					const { hotel_spec_id } = event
					if (!hotel_spec_id) {
						return { code: -1, message: '缺少参数 hotel_spec_id' }
					}
					try {
						// 检查是否有房间使用该规格
						const cnt = await db.collection('hotel_room')
							.where({ hotel_room_spec_id: hotel_spec_id })
							.count()

						if (cnt.total > 0) {
							return { code: -1, message: '该规格下还有房间，无法删除' }
						}

						// 删除规格
						await db.collection('hotel_room_spec')
							.where({ hotel_spec_id })
							.remove()

						return { code: 0, message: '删除成功' }
					} catch (e) {
						return { code: -2, message: '删除失败: ' + e.message }
					}
				}


			case 'roomCreate':
				// 创建房间
				{
					const { hotel_id, hotel_room_spec_id, room_number, remark } = event
					if (!hotel_id || !hotel_room_spec_id || !room_number) {
						return { code: -1, message: '缺少必填参数' }
					}

					// 验证房间数量上限（中文注释）
					try {
						const hotelRes = await db.collection('hotel')
							.where({ hotel_id })
							.field({ rooms_num_limit: true })
							.get()

						if (!hotelRes.data || hotelRes.data.length === 0) {
							return { code: -1, message: '酒店不存在' }
						}

						const hotelInfo = hotelRes.data[0]
						const roomsNumLimit = Number(hotelInfo.rooms_num_limit) || 0

						// 如果 rooms_num_limit 为空或0，不允许添加房间（中文注释）
						if (roomsNumLimit <= 0) {
							return { code: -1, message: '房间数量上限未设置，请联系管理员 13318972585（微信同号）' }
						}

						// 查询当前房间数量（中文注释）
						const currentRoomCount = await db.collection('hotel_room')
							.where({ hotel_id })
							.count()

						if (currentRoomCount.total >= roomsNumLimit) {
							return { code: -1, message: `房间数量已达上限（${roomsNumLimit}间），如需增加请联系管理员 13318972585（微信同号）` }
						}
					} catch (e) {
						console.error('[roomCreate] 验证房间数量上限失败:', e)
						return { code: -2, message: '验证房间数量上限失败: ' + e.message }
					}

					// 验证房间规格是否存在
					try {
						const specCnt = await db.collection('hotel_room_spec')
							.where({ hotel_spec_id: hotel_room_spec_id })
							.count()

						if (specCnt.total === 0) {
							return { code: -1, message: '房间规格不存在' }
						}
					} catch (e) {
						return { code: -2, message: '验证房间规格失败: ' + e.message }
					}

					try {
						// 检查房间号是否重复
						const dup = await db.collection('hotel_room')
							.where({ hotel_id, room_number })
							.count()

						if (dup.total > 0) {
							return { code: -1, message: '房间号已存在' }
						}

						const room_id = `ROOM_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`

						// 创建房间，默认状态为"空闲"
						await db.collection('hotel_room').add({
							room_id,
							hotel_id,
							hotel_room_spec_id,
							room_number,
							room_status: '空闲',
							remark: remark || ''
						})

						return { code: 0, message: '创建成功', data: { room_id } }
					} catch (e) {
						return { code: -2, message: '创建失败: ' + e.message }
					}
				}

			case 'roomUpdate':
				// 更新房间信息
				{
					const { room_id } = event
					if (!room_id) {
						return { code: -1, message: '缺少参数 room_id' }
					}

					const upd = {}
					if (event.room_number != null) upd.room_number = String(event.room_number)

					if (event.hotel_room_spec_id != null) {
						// 验证房间规格是否存在
						try {
							const specCnt = await db.collection('hotel_room_spec')
								.where({ hotel_spec_id: event.hotel_room_spec_id })
								.count()

							if (specCnt.total === 0) {
								return { code: -1, message: '房间规格不存在' }
							}
						} catch (e) {
							return { code: -2, message: '验证房间规格失败: ' + e.message }
						}
						upd.hotel_room_spec_id = event.hotel_room_spec_id
						upd.spec_id = event.hotel_room_spec_id
					}

					if (event.room_status != null) upd.room_status = String(event.room_status)
					if (event.remark != null) upd.remark = String(event.remark)

					try {
						// 如果修改房间号，检查是否重复
						if (upd.room_number) {
							const curr = await db.collection('hotel_room')
								.where({ room_id })
								.get()

							if (curr.data && curr.data.length > 0) {
								const hid = curr.data[0].hotel_id
								const dup = await db.collection('hotel_room')
									.where({
										hotel_id: hid,
										room_number: upd.room_number,
										room_id: dbCmd.neq(room_id)
									})
									.count()

								if (dup.total > 0) {
									return { code: -1, message: '房间号已存在' }
								}
							}
						}

						await db.collection('hotel_room').where({ room_id }).update(upd)
						return { code: 0, message: '更新成功' }
					} catch (e) {
						return { code: -2, message: '更新失败: ' + e.message }
					}
				}


			case 'roomMoveToSpec': {
				// 将房间移动到其他房型
				const { room_id, target_hotel_spec_id, operater_id } = event
				if (!room_id || !target_hotel_spec_id) {
					return { code: -1, message: '缺少参数 room_id 或 target_hotel_spec_id' }
				}

				try {
					// 查询房间信息
					const roomRes = await db.collection('hotel_room')
						.where({ room_id })
						.get()

					if (!roomRes.data || roomRes.data.length === 0) {
						return { code: -1, message: '房间不存在' }
					}

					const room = roomRes.data[0]

					// 更新房间的规格ID
					await db.collection('hotel_room')
						.where({ room_id })
						.update({ hotel_room_spec_id: target_hotel_spec_id })

					// 记录操作日志
					try {
						const now = Date.now()
						await db.collection('hotel_operater_logs').add({
							logs_id: 'HOP_' + now + '_' + Math.random().toString(36).slice(2, 6),
							logs_time: now,
							logs_time_str: toCNTimeStr(new Date(now)),
							operater_id: operater_id || '',
							hotel_id: room.hotel_id,
							action: '房间管理',
							detail: {
								before: { hotel_room_spec_id: room.hotel_room_spec_id, room_id: room_id },
								after: { hotel_room_spec_id: target_hotel_spec_id, room_id: room_id },
								remark: '移动房间到其他房型'
							}
						})
					} catch (e) {
						console.error('操作日志记录失败:', e)
						// 日志失败不影响主流程
					}

					return { code: 0, message: '移动成功' }
				} catch (e) {
					return { code: -2, message: '移动失败: ' + e.message }
				}
			}

			case 'roomSpecSwapOrder': {
				// 交换两个房型的排序顺序
				const { a_hotel_spec_id, b_hotel_spec_id, operater_id } = event
				if (!a_hotel_spec_id || !b_hotel_spec_id) {
					return { code: -1, message: '缺少参数 a_hotel_spec_id 或 b_hotel_spec_id' }
				}

				try {
					const aRes = await db.collection('hotel_room_spec')
						.where({ hotel_spec_id: a_hotel_spec_id })
						.get()
					const bRes = await db.collection('hotel_room_spec')
						.where({ hotel_spec_id: b_hotel_spec_id })
						.get()

					if (!aRes.data || aRes.data.length === 0 || !bRes.data || bRes.data.length === 0) {
						return { code: -1, message: '房型不存在' }
					}

					const a = aRes.data[0]
					const b = bRes.data[0]
					const aOrder = (typeof a.sort_order === 'number' && !isNaN(a.sort_order)) ? a.sort_order : 0
					const bOrder = (typeof b.sort_order === 'number' && !isNaN(b.sort_order)) ? b.sort_order : 0

					// 交换排序顺序
					await db.collection('hotel_room_spec')
						.where({ hotel_spec_id: a_hotel_spec_id })
						.update({ sort_order: bOrder })
					await db.collection('hotel_room_spec')
						.where({ hotel_spec_id: b_hotel_spec_id })
						.update({ sort_order: aOrder })

					// 记录操作日志
					try {
						const now = Date.now()
						await db.collection('hotel_operater_logs').add({
							logs_id: 'HOP_' + now + '_' + Math.random().toString(36).slice(2, 6),
							logs_time: now,
							logs_time_str: toCNTimeStr(new Date(now)),
							operater_id: operater_id || '',
							hotel_id: a.hotel_id,
							action: '房型维护',
							detail: {
								operation_type: 'swap_spec_order',
								before: {
									[a_hotel_spec_id]: { sort_order: aOrder, spec_name: a.hotel_spec_name || '' },
									[b_hotel_spec_id]: { sort_order: bOrder, spec_name: b.hotel_spec_name || '' }
								},
								after: {
									[a_hotel_spec_id]: { sort_order: bOrder, spec_name: a.hotel_spec_name || '' },
									[b_hotel_spec_id]: { sort_order: aOrder, spec_name: b.hotel_spec_name || '' }
								},
								remark: '交换房型排序顺序'
							}
						})
					} catch (e) {
						console.error('操作日志记录失败:', e)
						// 日志失败不影响主流程
					}

					return { code: 0, message: '交换成功' }
				} catch (e) {
					return { code: -2, message: '交换失败: ' + e.message }
				}
			}

			case 'roomSpecReorder':
				// 批量重新排序房型
				{
					const { hotel_id, ordered_spec_ids = [], operater_id } = event
					if (!hotel_id || !Array.isArray(ordered_spec_ids) || ordered_spec_ids.length === 0) {
						return { code: -1, message: '缺少参数或参数格式错误' }
					}

					try {
						// 记录排序前的状态
						const beforeRes = await db.collection('hotel_room_spec')
							.where({ hotel_id })
							.get()
						const before = (beforeRes.data || []).map(it => ({
							hotel_spec_id: it.hotel_spec_id,
							sort_order: (typeof it.sort_order === 'number' && !isNaN(it.sort_order)) ? it.sort_order : 0
						}))

						// 按新顺序更新每个房型的 sort_order
						for (let i = 0; i < ordered_spec_ids.length; i++) {
							await db.collection('hotel_room_spec')
								.where({ hotel_spec_id: ordered_spec_ids[i] })
								.update({ sort_order: i })
						}

						// 记录操作日志
						try {
							const now = Date.now()
							await db.collection('hotel_operater_logs').add({
								logs_id: 'HOP_' + now + '_' + Math.random().toString(36).slice(2, 6),
								logs_time: now,
								logs_time_str: toCNTimeStr(new Date(now)),
								operater_id: operater_id || '',
								hotel_id: hotel_id,
								action: '房型维护',
								detail: {
									before,
									after: ordered_spec_ids.map((id, idx) => ({ hotel_spec_id: id, sort_order: idx })),
									remark: '批量重新排序房型'
								}
							})
						} catch (e) {
							console.error('操作日志记录失败:', e)
							// 日志失败不影响主流程
						}

						return { code: 0, message: '排序成功' }
					} catch (e) {
						return { code: -2, message: '排序失败: ' + e.message }
					}
				}


			case 'roomDelete':
				// 删除房间
				{
					const { room_id } = event
					if (!room_id) {
						return { code: -1, message: '缺少参数 room_id' }
					}

					try {
						// 检查房间是否被订单引用
						const refCnt = await db.collection('fangtai_ord_room')
							.where({ room_id })
							.count()

						if (refCnt.total > 0) {
							return { code: -1, message: '该房间已被订单使用，无法删除' }
						}

						await db.collection('hotel_room')
							.where({ room_id })
							.remove()

						return { code: 0, message: '删除成功' }
					} catch (e) {
						return { code: -2, message: '删除失败: ' + e.message }
					}
				}

			case 'createAccBook':
			case 'accBookCreate':
			case 'acc_book_create':
				// 创建流水账记录
				try {
					// 获取并验证参数
					const data = event.data || {}
					if (!data.hotel_id || !data.operater_id) {
						return { code: -1, message: '缺少必需参数' }
					}
					const amount = Number(data.amount || 0)
					if (!(amount > 0)) {
						return { code: -1, message: '金额必须大于0' }
					}
					const categories = ['餐饮美食', '烟酒饮料', '物品赔付', '景点门票', '特色纪念品', '其他']
					if (!categories.includes(data.category)) {
						return { code: -1, message: '项目类别不合法' }
					}
					const ioType = (data.io_type === '支出') ? '支出' : '收入'
					const now = new Date()
					const timeStr = data.book_time || toCNTimeStr(now)
					const ts = (() => {
						try {
							return new Date(timeStr.replace(/-/g, '/')).getTime()
						} catch (e) {
							return now.getTime()
						}
					})()
					const accId = `ACC_${now.getTime()}_${generateRandomString(4)}`
					const doc = {
						acc_id: accId,
						hotel_id: data.hotel_id,
						operater_id: data.operater_id,
						io_type: ioType,
						amount: amount,
						book_time: ts,
						book_time_str: timeStr,
						category: data.category,
						pay_type: data.pay_type,
						remark: data.remark || '',
						create_time: now.getTime()
					}
					await db.collection('acc_book').add(doc)

					// 记录操作日志
					try {
						const logNow = new Date()
						await db.collection('hotel_operater_logs').add({
							logs_id: `HLOG_${logNow.getTime()}_${generateRandomString(6)}`,
							logs_time: logNow,
							logs_time_str: toCNTimeStr(logNow),
							operater_id: data.operater_id,
							hotel_id: data.hotel_id,
							action: '创建流水账',
							detail: {
								acc_id: accId,
								io_type: ioType,
								amount: amount,
								category: data.category,
								pay_type: data.pay_type,
								book_time_str: timeStr,
								remark: data.remark || ''
							}
						})
					} catch (logErr) {
						console.warn('[createAccBook] 记录日志失败:', logErr)
					}

					return { code: 0, message: '创建成功', data: { acc_id: accId } }
				} catch (e) {
					return { code: 500, message: '创建失败: ' + e.message }
				}


			case 'getOrderData':
				// 获取订单数据（用于房态页面）
				// 兼容处理：如果传入的是 date_range 字符串，转换为 dates 数组
				if (event.date_range && typeof event.date_range === 'string') {
					event.dates = event.date_range.split(',').map(d => d.trim());
				}

				if (!event.hotel_id || !event.dates || !Array.isArray(event.dates)) {
					return {
						code: -1,
						message: '缺少必需参数'
					}
				}
				try {
					// 获取日期范围
					const dates = event.dates
					const startDate = dates[0] // 开始日期，格式: 2025-08-27
					const endDate = dates[dates.length - 1] // 结束日期，格式: 2025-09-17
					console.log('查询订单数据的日期范围:', { startDate, endDate, hotel_id: event.hotel_id });

					// 构建查询条件：入住时间 <= 结束日期 且 退房时间 > 开始日期
					const queryStartCondition = startDate + ' 00:00';      // yyyy-mm-dd hh:mm
					const queryEndCondition = endDate + ' 23:59';      // yyyy-mm-dd hh:mm
					console.log('查询条件构建完成:', `入住时间 <= '${queryEndCondition}'`, `退房时间 > '${queryStartCondition}'`, '酒店ID:', event.hotel_id);

					// 查询订单房间数据
					const orderResult = await db.collection('fangtai_ord_room').aggregate()
						.lookup({
							from: 'fangtai_ord',
							localField: 'ord_id',
							foreignField: 'ord_id',
							as: 'order_info'
						})
						.lookup({
							from: 'hotel_room',
							localField: 'room_id',
							foreignField: 'room_id',
							as: 'room_info'
						})
						.lookup({
							from: 'hotel_operater',
							localField: 'order_info.operator_id',
							foreignField: 'operater_id',
							as: 'operator_info'
						})
						.match({
							// 酒店ID匹配
							'order_info.hotel_id': event.hotel_id,
							// 排除已取消的订单
							'order_info.ord_status': dbCmd.neq('已取消'),
							// 日期范围：入住时间 <= 结束日期 且 退房时间 > 开始日期
							check_in_time_str: dbCmd.lte(queryEndCondition),
							check_out_time_str: dbCmd.gt(queryStartCondition)
						})
						.project({
							_id: 1, // 保留 _id 字段，用于兜底 ord_room_id 不存在的情况
							ord_room_id: 1,
							ord_id: 1,
							room_id: 1,
							check_in_time_str: 1,
							check_out_time_str: 1,
							room_status: 1, // 房间状态（来自 fangtai_ord_room 的 room_status）
							is_assigned: 1, // 是否已分配房间
							room_night_price: 1, // 房间每晚价格
							daily_prices: 1, // 每日价格明细
							'order_info.tenant_name': 1,
							'order_info.total_price': 1, // 订单总价（用于计算欠款金额）
							'order_info.net_paid': 1, // 净支付金额（用于计算欠款金额）
							'order_info.arrears_amount': 1, // 欠款金额
							'order_info.ord_from': 1,
							'order_info.ord_status': 1,
							'order_info.ord_label': 1,
							'order_info.ord_pay_type': 1,
							'order_info.operator_id': 1, // 操作员ID
							'order_info.companion_info': 1, // 同行人员（姓名+身份证，用于列表悬浮与查询）
							'operator_info.operater_name': 1, // 操作员姓名
							'room_info.room_number': 1
						})
						.end()

					console.log('查询到的订单数量:', orderResult.data.length);

					// 调试：检查未分配房间的订单
					try {
						const unassigned = (orderResult.data || []).filter(x => x && x.is_assigned === false)
						if (unassigned.length > 0) {
							const grouped = unassigned.reduce((acc, it) => {
								const rid = it.room_id
								if (!acc[rid]) acc[rid] = []
								acc[rid].push({
									ord_id: it.ord_id,
									ord_room_id: it.ord_room_id || it._id,
									check_in_time_str: it.check_in_time_str,
									check_out_time_str: it.check_out_time_str
								})
								return acc
							}, {})
							console.log('未分配房间的订单（按房间分组）:', grouped)
						} else {
							console.log('未分配房间的订单：没有 is_assigned=false 的记录')
						}
					} catch (e) {
						console.warn('调试未分配房间时出错:', e)
					}

					// 调试：输出第一条记录的详细信息
					if (orderResult.data.length > 0) {
						console.log('第一条订单记录的详细信息:', orderResult.data[0])
						const debugInfo = {
							ord_room_id: orderResult.data[0].ord_room_id || orderResult.data[0]._id,
							room_status: orderResult.data[0].room_status,
							is_assigned: orderResult.data[0].is_assigned,
							check_in_time_str: orderResult.data[0].check_in_time_str,
							check_out_time_str: orderResult.data[0].check_out_time_str
						}
						console.log('关键字段提取:', debugInfo)
					}

					// 调试：输出所有记录的 room_status
					try {
						const rawStatuses = orderResult.data.map(it => ({
							ord_room_id: (it.ord_room_id || it._id),
							room_status: it.room_status
						}))
						console.log('fangtai_ord_room.room_status 原始值:', rawStatuses)
					} catch (e) {
						console.warn('调试输出 room_status 时出错:', e)
					}

					// 提取所有订单ID
					const orderIds = [...new Set(orderResult.data.map(item => item.ord_id))];

					// 构建订单总价和净支付金额映射（直接从 fangtai_ord 表读取，与 getOrderDetailLite 保持一致）
					const orderInfoMap = orderResult.data.reduce((acc, item) => {
						const ordId = item.ord_id
						if (ordId && item.order_info && item.order_info[0]) {
							acc[ordId] = {
								total_price: item.order_info[0].total_price || 0,
								net_paid: item.order_info[0].net_paid || 0, // 从订单表直接读取净支付金额
								arrears_amount: item.order_info[0].arrears_amount || 0 // 从订单表直接读取欠款金额
							}
						}
						return acc
					}, {})

					// 注意：不再从 fangtai_ord_payments 表实时计算 netPaid
					// 改为直接从 fangtai_ord 表读取 net_paid 字段，与 getOrderDetailLite 保持一致
					// 这样可以确保房态格子和悬浮层弹窗显示的欠款状态一致

					// 收集所有需要查询集团信息的 group_id
					const groupIds = []
					console.log('========== 开始收集集团ID ==========')
					console.log('订单数据总数:', orderResult.data.length)
					for (const item of orderResult.data) {
						const operatorId = item.order_info[0]?.operator_id
						const tenantName = item.order_info[0]?.tenant_name
						console.log(`订单 ${item.ord_id}: tenant_name=${tenantName}, operator_id=${operatorId}`)
						if (operatorId && operatorId.startsWith('GROUP_ADMIN_')) {
							const groupId = operatorId.substring(12) // 截取 "GROUP_ADMIN_" 后的部分
							console.log(`  -> 检测到集团管理员，提取 group_id: ${groupId}`)
							if (groupId && !groupIds.includes(groupId)) {
								groupIds.push(groupId)
							}
						}
					}

					console.log('========== 需要查询的集团ID列表 ==========', groupIds)

					// 批量查询集团信息
					let groupMap = {}
					if (groupIds.length > 0) {
						console.log('开始查询集团信息，查询条件:', { group_id: dbCmd.in(groupIds) })
						const groupResult = await db.collection('hotel_group')
							.where({ group_id: dbCmd.in(groupIds) })
							.get()
						console.log('========== 查询到的集团信息 ==========')
						console.log('查询结果数量:', groupResult.data.length)
						console.log('查询结果详情:', JSON.stringify(groupResult.data, null, 2))
						groupMap = groupResult.data.reduce((acc, group) => {
							const displayName = group.group_name + '管理员'
							acc[group.group_id] = displayName
							console.log(`  映射: ${group.group_id} -> ${displayName}`)
							return acc
						}, {})
						console.log('========== 集团映射表 ==========', JSON.stringify(groupMap, null, 2))
					} else {
						console.log('没有需要查询的集团ID')
					}

					// 处理数据并计算欠款
					console.log('========== 开始处理订单数据 ==========')
					const processedData = orderResult.data.map(item => {
						const ordId = item.ord_id // 获取订单ID
						// 从订单表直接读取总价和净支付金额（与 getOrderDetailLite 保持一致）
						const orderInfo = orderInfoMap[ordId] || { total_price: 0, net_paid: 0, arrears_amount: 0 }
						const totalPrice = Number(orderInfo.total_price) || 0 // 订单总价
						const netPaid = Number(orderInfo.net_paid) || 0 // 净支付金额（从订单表读取）
						const arrears = Math.max(0, parseFloat((totalPrice - netPaid).toFixed(2))) // 计算欠款金额（不能为负数）

						// 获取操作员姓名（如果是维修房订单）
						const tenantName = item.order_info[0]?.tenant_name
						const operatorId = item.order_info[0]?.operator_id
						let operatorName = null

						console.log(`\n处理订单 ${ordId}:`)
						console.log(`  tenant_name: ${tenantName}`)
						console.log(`  operator_id: ${operatorId}`)
						console.log(`  totalPrice: ${totalPrice}, netPaid: ${netPaid}, arrears: ${arrears}`)

						// 判断是否为集团管理员
						if (operatorId && operatorId.startsWith('GROUP_ADMIN_')) {
							// 集团管理员：显示集团名称 + "管理员"
							const groupId = operatorId.substring(12)
							console.log(`  -> 识别为集团管理员`)
							console.log(`  -> 提取 group_id: ${groupId}`)
							console.log(`  -> 从 groupMap 查找: ${groupMap[groupId]}`)
							operatorName = groupMap[groupId] || null
							console.log(`  -> 最终 operator_name: ${operatorName}`)
							// 如果是维修房订单但没有找到集团名称，显示"未知集团"
							if (tenantName === '维修房' && !operatorName) {
								operatorName = '未知集团'
								console.log(`  -> 维修房订单但未找到集团，设置为: ${operatorName}`)
							}
						} else {
							// 普通操作员：显示操作员姓名
							console.log(`  -> 识别为普通操作员`)
							operatorName = item.operator_info && item.operator_info[0] ? item.operator_info[0].operater_name : null
							console.log(`  -> operator_info: ${JSON.stringify(item.operator_info)}`)
							console.log(`  -> 最终 operator_name: ${operatorName}`)
							// 如果是维修房订单但没有找到操作员姓名，显示"未知操作员"
							if (tenantName === '维修房' && operatorId && !operatorName) {
								operatorName = '未知操作员'
								console.log(`  -> 维修房订单但未找到操作员，设置为: ${operatorName}`)
							}
						}

						return { // 返回处理后的订单数据
							ord_room_id: (item.ord_room_id || item._id), // 订单房间ID（兜底使用 _id）
							ord_id: ordId, // 订单ID
							room_id: item.room_id, // 房间ID
							room_number: item.room_info[0]?.room_number, // 房间号
							check_in_time_str: item.check_in_time_str, // 入住时间字符串
							check_out_time_str: item.check_out_time_str, // 退房时间字符串
							room_night_price: item.room_night_price, // 房间每晚价格
							daily_prices: item.daily_prices, // 每日价格明细
							tenant_name: tenantName, // 租客姓名
							ord_from: item.order_info[0]?.ord_from, // 订单来源
							ord_status: item.order_info[0]?.ord_status, // 订单状态
							room_status: (item.room_status || '未知'), // 房间状态（兜底为"未知"，防止 undefined）
							is_assigned: (typeof item.is_assigned === 'boolean' ? item.is_assigned : true), // 是否已分配（兜底为 true）
							ord_label: item.order_info[0]?.ord_label, // 订单标签
							ord_pay_type: item.order_info[0]?.ord_pay_type, // 订单支付类型
							operator_name: operatorName, // 操作员姓名或集团名称（维修房订单使用）
							total_price: totalPrice, // 订单总价
							is_arrears: arrears > 0, // 是否欠款
							arrears_amount: arrears // 欠款金额
						}
					});

					// 调试：输出处理后的 room_status
					try {
						console.log('fangtai_ord_room.room_status 处理后的值:', processedData.map(it => ({
							ord_room_id: it.ord_room_id,
							room_status: it.room_status
						})))
					} catch (e) {
						console.warn('调试输出处理后的 room_status 时出错:', e)
					}

					console.log('========== 最终返回的订单数据 ==========')
					console.log('订单总数:', processedData.length)
					// 输出所有维修房订单的详细信息
					const maintenanceOrders = processedData.filter(it => it.tenant_name === '维修房')
					console.log('维修房订单数量:', maintenanceOrders.length)
					maintenanceOrders.forEach(order => {
						console.log(`维修房订单 ${order.ord_id}:`)
						console.log(`  room_id: ${order.room_id}`)
						console.log(`  tenant_name: ${order.tenant_name}`)
						console.log(`  ord_from: ${order.ord_from}`)
						console.log(`  operator_name: ${order.operator_name}`)
						console.log(`  完整数据:`, JSON.stringify(order, null, 2))
					})

					return {
						code: 0,
						message: '获取成功',
						data: processedData
					};
				} catch (error) {
					console.error('获取订单数据失败:', error);
					return {
						code: -2,
						message: '获取失败: ' + error.message
					};
				}

			case 'updateOrderRoom':
				// 更新订单房间（拖拽换房）
				try {
					console.log('开始 updateOrderRoom 操作..')
					console.log('开始 收到的完整参数:', JSON.stringify(event, null, 2))

					// 声明需要在返回语句中使用的变量
					let roomOrder = null
					let beforeOrdRoomKey = null
					let updatedAfter = null
					let updateResult = null

					// 参数验证
					if (!event.ord_room_id || !event.new_room_id || !event.check_in_time ||
						!event.check_in_time_str || !event.check_out_time || !event.check_out_time_str) {
						console.error('参数验证失败，缺少必需参数:', {
							ord_room_id: event.ord_room_id,
							new_room_id: event.new_room_id,
							check_in_time: event.check_in_time,
							check_in_time_str: event.check_in_time_str,
							check_out_time: event.check_out_time,
							check_out_time_str: event.check_out_time_str
						})
						return {
							code: -1,
							message: '缺少必需参数'
						}
					}

					console.log('参数验证通过，准备查询 ord_room_id:', event.ord_room_id)

					try {
						// 处理临时ID（前端拖拽时可能使用临时ID）
						if (event.ord_room_id.startsWith('temp_')) {
							console.warn('检测到临时的 ord_room_id，尝试通过 ord_id 和 room_id 查询真实记录')

							// 从临时ID中提取 ord_id 和 room_id
							const parts = event.ord_room_id.split('_')
							if (parts.length >= 3) {
								const extractedOrdId = parts[1]
								const extractedRoomId = parts.slice(2).join('_') // room_id 可能包含下划线
								console.log('从临时ID中提取的信息:', { extractedOrdId, extractedRoomId })

								// 构建查询条件
								const fallbackCondition = {
									ord_id: extractedOrdId,
									room_id: extractedRoomId
								}

								// 如果有原始时间信息，也加入查询条件
								if (event.source_check_in_time_str && event.source_check_out_time_str) {
									fallbackCondition.check_in_time_str = event.source_check_in_time_str
									fallbackCondition.check_out_time_str = event.source_check_out_time_str
								}

								const fallbackQuery = await db.collection('fangtai_ord_room').where(fallbackCondition).get()
								console.log('通过 ord_id+room_id 查询结果:', fallbackQuery.data)

								if (fallbackQuery.data && fallbackQuery.data.length > 0) {
									const chosen = fallbackQuery.data[0]
									// 替换为真实的 MongoDB _id
									event.ord_room_id = chosen._id
									console.log('已将临时 ord_room_id 替换为真实 _id:', event.ord_room_id)
								} else {
									return {
										code: -1,
										message: '未找到对应的订单房间记录'
									}
								}
							}
						}

						// 查询订单房间记录
						const roomOrderInfo = await db.collection('fangtai_ord_room').where({
							$or: [
								{ ord_room_id: event.ord_room_id },
								{ _id: event.ord_room_id } // 兼容直接使用 MongoDB _id
							]
						}).get()

						if (!roomOrderInfo.data || roomOrderInfo.data.length === 0) {
							console.log('未找到订单房间记录，尝试输出前5条记录用于调试..')
							const allRecords = await db.collection('fangtai_ord_room').limit(5).get()
							console.log('数据库前5条记录:', allRecords.data)
							console.log('记录的字段名:', allRecords.data.map(r => Object.keys(r)))
							return {
								code: -1,
								message: '未找到订单房间记录'
							}
						}

						roomOrder = roomOrderInfo.data[0]
						beforeOrdRoomKey = roomOrder.ord_room_id || roomOrder._id

						// 查询主订单信息
						const orderInfo = await db.collection('fangtai_ord').where({ ord_id: roomOrder.ord_id }).get()
						if (!orderInfo.data || orderInfo.data.length === 0) {
							return {
								code: -1,
								message: '未找到关联的主订单'
							}
						}

						const order = orderInfo.data[0]
						if (order.ord_status === '已取消') {
							return {
								code: -1,
								message: '已取消的订单不能换房'
							}
						}

						// 检查新房间是否有时间冲突
						const checkInTime = new Date(event.check_in_time)
						const checkOutTime = new Date(event.check_out_time)
						const conflictCheck = await db.collection('fangtai_ord_room').aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: event.new_room_id,
								// 排除当前记录本身
								_id: dbCmd.neq(event.ord_room_id),
								ord_id: dbCmd.neq(roomOrder.ord_id),
								'order_info.ord_status': dbCmd.neq('已取消'),
								$or: [{
									check_in_time: dbCmd.lt(checkOutTime),
									check_out_time: dbCmd.gt(checkInTime)
								}]
							})
							.end()

						console.log('检查新房间时间冲突（排除自己的 ord_id）:', {
							new_room_id: event.new_room_id,
							ord_room_id: event.ord_room_id,
							ord_id_self: roomOrder.ord_id,
							checkInTime: event.check_in_time_str,
							checkOutTime: event.check_out_time_str,
							conflicts: conflictCheck.data.map(r => ({
								ord_id: r.ord_id,
								ord_room_id: r.ord_room_id,
								check_in_time: r.check_in_time,
								check_out_time: r.check_out_time
							}))
						})

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							return {
								code: -1,
								message: '新房间在该时间段已被预订'
							}
						}

						// 执行更新操作
						console.log('准备更新 fangtai_ord_room，使用 _id/ord_room_id:', event.ord_room_id)
						updateResult = await db.collection('fangtai_ord_room').where({
							$or: [
								{ _id: event.ord_room_id },
								{ ord_room_id: event.ord_room_id }
							]
						}).update({
							room_id: event.new_room_id,
							check_in_time: checkInTime,
							check_in_time_str: event.check_in_time_str,
							check_out_time: checkOutTime,
							check_out_time_str: event.check_out_time_str,
							update_time: nowBeijingMs()
						})

						console.log('更新订单房间记录结果:', updateResult)

						// 查询更新后的记录
						try {
							const afterQ = await db.collection('fangtai_ord_room').where({
								$or: [
									{ _id: event.ord_room_id },
									{ ord_room_id: event.ord_room_id }
								]
							}).get()
							updatedAfter = (afterQ.data && afterQ.data[0]) || null
						} catch (aftErr) {
							console.warn('查询更新后的记录时出错（不影响主流程）:', aftErr)
						}

						// 记录操作日志
						try {
							// 查询主订单和房间信息
							const mainOrderInfo = await db.collection('fangtai_ord')
								.where({ ord_id: roomOrder.ord_id }).get()

							// 并行查询旧房间和新房间信息
							const [oldRoomInfo, newRoomInfo] = await Promise.all([
								db.collection('hotel_room').where({ room_id: roomOrder.room_id }).get(),
								db.collection('hotel_room').where({ room_id: event.new_room_id }).get()
							])

							const mainOrder = mainOrderInfo.data[0] || {}
							const oldRoom = oldRoomInfo.data[0] || {}
							const newRoom = newRoomInfo.data[0] || {}

							await db.collection('hotel_operater_logs').add({
								logs_id: Date.now().toString() + Math.random().toString(36).slice(2, 10), // 生成唯一ID
								logs_time: nowBeijingMs(), // 操作时间戳
								logs_time_str: new Date().toISOString().replace('T', ' ').slice(0, 19), // 操作时间字符串
								operater_id: event.operater_id || '', // 操作员ID
								hotel_id: (mainOrder.hotel_id || oldRoom.hotel_id || newRoom.hotel_id || ''), // 酒店ID
								action: '拖拽换房', // 操作类型
								detail: {
									operation_type: 'drag_room_order', // 操作类型（拖拽换房）
									ord_id: roomOrder.ord_id, // 关联订单ID
									tenant_name: mainOrder.tenant_name || '未知租客', // 租客姓名
									before: {
										ord_room_id: event.ord_room_id, // 订单房间ID
										room_id: roomOrder.room_id, // 旧房间ID
										room_number: oldRoom.room_number || '未知房间', // 旧房间号
										check_in_time: roomOrder.check_in_time_str, // 原入住时间
										check_out_time: roomOrder.check_out_time_str // 原退房时间
									},
									after: {
										ord_room_id: event.ord_room_id, // 订单房间ID
										room_id: event.new_room_id, // 新房间ID
										room_number: newRoom.room_number || '未知房间', // 新房间号
										check_in_time: event.check_in_time_str, // 新入住时间
										check_out_time: event.check_out_time_str // 新退房时间
									},
									summary: `将租客"${mainOrder.tenant_name || '未知租客'}"的订单从${oldRoom.room_number || '旧房间'}(${roomOrder.check_in_time_str}~${roomOrder.check_out_time_str})换到${newRoom.room_number || '新房间'}(${event.check_in_time_str}~${event.check_out_time_str})`, // 操作摘要
									remark: '通过拖拽操作换房' // 备注信息
								}
							})
							console.log('已记录操作日志到 hotel_operater_logs')

							// 同时记录到订单日志表
							await db.collection('fangtai_ord_logs').add({
								ord_logs_id: Date.now().toString() + Math.random().toString(36).slice(2, 10), // 订单日志ID
								ord_id: roomOrder.ord_id, // 关联订单ID
								action: '拖拽换房', // 操作类型
								desc: `将租客"${mainOrder.tenant_name || '未知租客'}"的订单从${oldRoom.room_number || '旧房间'}(${roomOrder.check_in_time_str}~${roomOrder.check_out_time_str})换到${newRoom.room_number || '新房间'}(${event.check_in_time_str}~${event.check_out_time_str})`, // 操作描述
								account_id: event.operater_id || '', // 操作员账号ID
								account_type: 'hotel_operater', // 账号类型（酒店操作员）
								action_time: nowBeijingMs(), // 操作时间戳
								action_time_str: new Date().toISOString().replace('T', ' ').slice(0, 19), // 操作时间字符串
								detail: {
									operation_type: 'drag_room_order', // 操作类型
									tenant_name: mainOrder.tenant_name || '未知租客', // 租客姓名
									before: {
										room_number: oldRoom.room_number || '未知房间', // 旧房间号
										check_in_time: roomOrder.check_in_time_str, // 原入住时间
										check_out_time: roomOrder.check_out_time_str // 原退房时间
									},
									after: {
										room_number: newRoom.room_number || '未知房间', // 新房间号
										check_in_time: event.check_in_time_str, // 新入住时间
										check_out_time: event.check_out_time_str // 新退房时间
									},
									remark: '通过拖拽操作换房' // 备注信息
								}
							})
							console.log('已记录到 fangtai_ord_logs 表')
						} catch (ordLogErr) {
							console.warn('记录 fangtai_ord_logs 时出错（不影响主流程）:', ordLogErr)
						}
					} catch (logErr) {
						console.warn('记录 hotel_operater_logs 时出错（不影响主流程）:', logErr)
					}

					// 返回成功结果
					return {
						code: 0,
						message: '换房成功',
						data: {
							updateResult,
							before: {
								_id: roomOrder._id,
								ord_room_id: beforeOrdRoomKey,
								room_id: roomOrder.room_id,
								check_in_time_str: roomOrder.check_in_time_str,
								check_out_time_str: roomOrder.check_out_time_str
							},
							after: updatedAfter ? {
								_id: updatedAfter._id,
								ord_room_id: (updatedAfter.ord_room_id || updatedAfter._id || beforeOrdRoomKey),
								room_id: updatedAfter.room_id,
								check_in_time_str: updatedAfter.check_in_time_str,
								check_out_time_str: updatedAfter.check_out_time_str
							} : null
						}
					}
				} catch (e) {
					console.error('更新订单房间失败:', e)
					return {
						code: -2,
						message: '更新失败',
						error: e.message
					}
				}

			case 'testData':

				try {
					console.log('测试数据查询开始...');

					// 查询订单数据
					const ordersResult = await db.collection('fangtai_ord')
						.limit(10).get();
					console.log('查询到的订单数据:', ordersResult);

					// 查询订单房间数据
					const roomOrdersResult = await db.collection('fangtai_ord_room')
						.limit(10).get();
					console.log('查询到的订单房间数据:', roomOrdersResult);

					// 查询支付记录数据
					const paymentsResult = await db.collection('fangtai_ord_payments')
						.limit(10).get();
					console.log('查询到的支付记录数据:', paymentsResult);

					return {
						code: 0,
						message: '查询成功',
						data: {
							orders: ordersResult.data,
							roomOrders: roomOrdersResult.data,
							payments: paymentsResult.data
						}
					};
				} catch (e) {
					console.error('查询测试数据时出错:', e);
					return {
						code: -2,
						message: '查询失败: ' + e.message
					};
				}

			case 'ping':
				// 健康检查接口 - 测试云函数连接
				try {
					const now = Date.now()
					const testParam = event.test_param || ''

					console.log('[ping] 收到测试请求:', {
						test_param: testParam,
						timestamp: now,
						request_time: new Date(now).toISOString()
					})

					return {
						code: 0,
						message: '云函数连接正常',
						data: {
							timestamp: now,
							server_time: new Date(now).toISOString(),
							echo: testParam,
							version: '1.0.0',
							status: 'healthy'
						}
					}
				} catch (e) {
					console.error('[ping] 测试失败:', e)
					return {
						code: -1,
						message: 'ping测试失败: ' + e.message,
						data: {
							timestamp: Date.now(),
							error: e.message
						}
					}
				}

			case 'getOrderDetailLite':
				// 获取订单详情（轻量版）
				// 用于快速查询订单基本信息和房间列表
				// 不包含支付记录等详细信息
				if (!event.ord_id) {
					return { code: -1, message: '缺少订单ID' }
				}

				try {
					const ordId = event.ord_id // 订单ID

					// 并行查询订单信息和房间列表
					const [orderRes, roomAgg] = await Promise.all([
						// 查询订单基本信息
						db.collection('fangtai_ord').where({ ord_id: ordId }).field({
							ord_id: 1, // 订单ID
							total_price: 1, // 订单总价
							net_paid: 1, // 净支付金额
							ord_pay_type: 1, // 订单支付方式
							ord_status: 1, // 订单状态
							arrears_amount: 1 // 欠款金额
						}).get(),

						// 查询订单房间列表（关联房间和规格信息）
						db.collection('fangtai_ord_room').aggregate()
							.match({ ord_id: ordId })
							.lookup({
								from: 'hotel_room',
								localField: 'room_id',
								foreignField: 'room_id',
								as: 'room'
							})
							.addFields({
								room_info: $.arrayElemAt(['$room', 0])
							})
							.lookup({
								from: 'hotel_room_spec',
								localField: 'room_info.spec_id',
								foreignField: 'hotel_spec_id',
								as: 'spec'
							})
							.addFields({
								spec_info: $.arrayElemAt(['$spec', 0])
							})
							.project({
								_ord: '$ord_id', // 订单ID（用于验证）
								ord_room_id: $.ifNull(['$ord_room_id', '$_id']), // 订单房间ID（兜底使用_id）
								room_id: 1, // 房间ID
								room_number: '$room_info.room_number', // 房间号
								spec_name: '$spec_info.hotel_spec_name', // 房间规格名称
								check_in_time: 1, // 预定入住时间戳
								check_in_time_str: 1, // 预定入住时间字符串
								check_out_time: 1, // 预定退房时间戳
								check_out_time_str: 1, // 预定退房时间字符串
								actual_check_in_time: 1, // 实际入住时间戳
								actual_check_in_time_str: 1, // 实际入住时间字符串
								actual_check_out_time: 1, // 实际退房时间戳
								actual_check_out_time_str: 1, // 实际退房时间字符串
								room_night_price: 1, // 房间每晚价格
								daily_prices: 1, // 每日价格明细
								room_status: $.ifNull(['$room_status', '未知']) // 房间状态（兜底为"未知"）
							})
							.end()
					])

					// 提取订单信息
					const orderInfo = (orderRes && orderRes.data && orderRes.data[0]) || null

					// 提取房间列表
					const roomOrders = (roomAgg && roomAgg.data) ? roomAgg.data : []

					return {
						code: 0, // 成功状态码
						message: 'ok', // 成功消息
						data: { orderInfo, roomOrders } // 返回订单信息和房间列表
					}
				} catch (e) {
					return { code: -2, message: '查询失败: ' + e.message } // 返回错误信息
				}

			case 'getOrderDetail':
				// 获取订单详情（完整版）
				if (!event.ord_id) {
					return {
						code: -1,
						message: '缺少订单ID'
					}
				}

				try {
					console.log('查询订单详情，订单ID:', event.ord_id);

					// 查询订单基本信息
					const orderResult = await db.collection('fangtai_ord').where({
						ord_id: event.ord_id
					}).get();

					console.log('查询订单基本信息结果:', orderResult);

					if (!orderResult.data || orderResult.data.length === 0) {
						return {
							code: -1,
							message: '订单不存在'
						}
					}

					const orderInfo = orderResult.data[0];
					console.log('订单基本信息:', orderInfo);

					// 查询订单房间列表
					const roomOrdersResult = await db.collection('fangtai_ord_room').where({
						ord_id: event.ord_id
					}).get();

					console.log('查询订单房间列表结果:', roomOrdersResult);

					// 处理房间订单数据
					const roomOrders = [];
					for (const roomOrder of roomOrdersResult.data) {
						console.log('[DEBUG-getOrderDetail] ========== 开始处理房间 ==========');
						console.log('[DEBUG-getOrderDetail] roomOrder.room_id:', roomOrder.room_id);

						// 查询房间信息
						const roomResult = await db.collection('hotel_room').where({
							room_id: roomOrder.room_id
						}).get();

						console.log('[DEBUG-getOrderDetail] 查询 hotel_room 结果:', roomResult.data);

						let roomInfo = {};
						let specInfo = {};

						if (roomResult.data && roomResult.data.length > 0) {
							roomInfo = roomResult.data[0];
							console.log('[DEBUG-getOrderDetail] roomInfo.hotel_room_spec_id:', roomInfo.hotel_room_spec_id);

							// 查询房间规格信息
							if (roomInfo.hotel_room_spec_id) {
								console.log('[DEBUG-getOrderDetail] 开始查询房间规格，hotel_room_spec_id:', roomInfo.hotel_room_spec_id);

								const specResult = await db.collection('hotel_room_spec').where({
									hotel_spec_id: roomInfo.hotel_room_spec_id
								}).get();

								console.log('[DEBUG-getOrderDetail] 查询 hotel_room_spec 结果:', specResult.data);

								if (specResult.data && specResult.data.length > 0) {
									specInfo = specResult.data[0];
									console.log('[DEBUG-getOrderDetail] specInfo.hotel_spec_name:', specInfo.hotel_spec_name);
								} else {
									console.warn('[DEBUG-getOrderDetail] 未找到规格信息，hotel_room_spec_id:', roomInfo.hotel_room_spec_id);
								}
							} else {
								console.warn('[DEBUG-getOrderDetail] roomInfo.hotel_room_spec_id 为空');
							}
						} else {
							console.warn('[DEBUG-getOrderDetail] 未找到房间信息，room_id:', roomOrder.room_id);
						}

						// 处理 is_assigned 字段
						// 兼容多种数据类型（boolean/string/number）
						let isAssigned = false; // 默认为未分配
						try {
							const raw = roomOrder.is_assigned;
							console.log(`[getOrderDetail] 房间 ${roomInfo.room_number || roomOrder.room_id} 的 is_assigned 原始值:`, raw, '类型:', typeof raw);

							// 只有明确为 true 的值才认为是已分配
							if (raw === true || raw === 'true' || raw === 1 || raw === '1') {
								isAssigned = true;
							}

							console.log(`[getOrderDetail] 房间 ${roomInfo.room_number || roomOrder.room_id} 的 is_assigned 转换后:`, isAssigned);
						} catch (e) {
							console.error('[getOrderDetail] 转换 is_assigned 时出错:', e);
						}

						const finalSpecName = specInfo.hotel_spec_name || '';
						console.log('[DEBUG-getOrderDetail] 最终 spec_name:', finalSpecName);
						console.log('[DEBUG-getOrderDetail] ========== 房间处理完成 ==========');

						roomOrders.push({
							ord_room_id: roomOrder.ord_room_id || roomOrder._id, // 订单房间ID（兜底使用_id）
							room_id: roomOrder.room_id, // 房间ID
							room_number: roomInfo.room_number || '', // 房间号
							spec_name: finalSpecName, // 房间规格名称
							check_in_time: roomOrder.check_in_time, // 预定入住时间戳
							check_in_time_str: roomOrder.check_in_time_str, // 预定入住时间字符串
							check_out_time: roomOrder.check_out_time, // 预定退房时间戳
							check_out_time_str: roomOrder.check_out_time_str, // 预定退房时间字符串
							// 实际入住退房时间（可能为空）
							actual_check_in_time: roomOrder.actual_check_in_time || null,
							actual_check_in_time_str: roomOrder.actual_check_in_time_str || '',
							actual_check_out_time: roomOrder.actual_check_out_time || null,
							actual_check_out_time_str: roomOrder.actual_check_out_time_str || '',
							room_night_price: roomOrder.room_night_price, // 房间每晚价格
							daily_prices: roomOrder.daily_prices, // 每日价格明细
							room_status: roomOrder.room_status || '', // 房间明细状态（已预订/已入住/已退房）
							// 是否已分配房间（转换后的布尔值）
							// 用于前端判断是否显示"未分配"标签
							is_assigned: isAssigned,
							hotel_room: roomInfo // 完整的 hotel_room 表数据（包含房间状态等信息）
						});
					}

					console.log('最终返回的房间订单列表:', roomOrders);

					// 查询支付记录
					const paymentOrdersResult = await db.collection('fangtai_ord_payments').where({
						ord_id: event.ord_id
					}).orderBy('pay_time', 'asc').get();

					console.log('查询支付记录结果:', paymentOrdersResult);

					const paymentOrders = paymentOrdersResult.data.map(payment => ({
						_id: payment._id, // 添加数据库记录ID
						ord_payments_id: payment.ord_payments_id,
						ord_id: payment.ord_id,
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: payment.pay_amount,
						pay_remark: payment.pay_remark,
						pay_time: payment.pay_time,
						pay_time_str: payment.pay_time_str
					}));

					// 查询订单日志
					console.log('查询订单日志，订单ID:', event.ord_id);

					// 查询订单操作日志
					const orderLogsResult = await db.collection('fangtai_ord_logs').where({
						ord_id: event.ord_id
					}).orderBy('action_time', 'desc').get();

					console.log('查询订单日志结果:', orderLogsResult);

					// 处理日志数据，查询操作员姓名
					const orderLogs = await Promise.all(orderLogsResult.data.map(async (log) => {
						let operaterName = '未知操作员';
						let operaterInfo = null;
						let personInfo = null;

						if (log.account_type === 'hotel_operater' && log.account_id) {
							// 查询操作员信息
							const operaterResult = await db.collection('hotel_operater').where({
								operater_id: log.account_id
							}).get();

							console.log('查询操作员信息结果:', operaterResult);

							if (operaterResult.data && operaterResult.data.length > 0) {
								operaterInfo = operaterResult.data[0];

								// 查询关联的人员信息
								const personResult = await db.collection('person').where({
									person_id: operaterInfo.person_id
								}).get();

								console.log('查询人员信息结果:', personResult);

								if (personResult.data && personResult.data.length > 0) {
									personInfo = personResult.data[0];
									operaterName = personInfo.name;
								}
							}
						} else if (log.account_type === 'hotel_group' && log.account_id && log.account_id.startsWith('GROUP_ADMIN_')) {
							// 查询集团管理员信息
							const groupId = log.account_id.replace('GROUP_ADMIN_', '');
							if (groupId) {
								const groupResult = await db.collection('hotel_group').where({
									group_id: groupId
								}).get();

								console.log('查询集团信息结果:', groupResult);

								if (groupResult.data && groupResult.data.length > 0) {
									const groupInfo = groupResult.data[0];
									operaterName = (groupInfo.group_name || groupInfo.name || '') + '管理员';
								}
							}
						}

						return {
							ord_logs_id: log.ord_logs_id,
							ord_id: log.ord_id,
							action: log.action,
							desc: log.desc,
							detail: log.detail,
							account_id: log.account_id,
							account_type: log.account_type,
							action_time: log.action_time,
							action_time_str: log.action_time_str,
							operater_name: operaterName,
							operater_info: operaterInfo,
							person_info: personInfo
						};
					}));

					console.log('最终返回的订单日志:', JSON.stringify(orderLogs, null, 2));

					const result = {
						code: 0,
						message: '查询成功',
						data: {
							orderInfo: orderInfo,
							roomOrders: roomOrders,
							paymentOrders: paymentOrders,
							orderLogs: orderLogs
						}
					};

					console.log('订单详情查询完整结果:', result);

					return result;
				} catch (e) {
					console.error('获取订单详情失败:', e);
					return {
						code: -2,
						message: '查询失败: ' + e.message
					};
				}

			case 'createSingleOrder':
				// 创建单个订单（支持多房间）
				try {
					const baseOrderData = event.baseOrderData // 订单基础数据（租客姓名、订单来源等）
					const roomsInput = Array.isArray(event.rooms) ? event.rooms : [] // 房间列表
					const paymentOrders = Array.isArray(event.paymentOrders) ? event.paymentOrders : [] // 支付记录列表

					if (!baseOrderData || roomsInput.length === 0) {
						return { code: -1, message: 'missing baseOrderData or rooms' }
					}

					// 生成唯一ID的辅助函数
					const genId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9)
					const ordId = genId()
					const currentTime = new Date()
					const currentTimeStr = currentTime.toISOString().replace('T', ' ').substr(0, 19)

					// 计算总价并构建房间订单数据
					let totalPrice = 0
					const roomOrdersData = []

					for (const room of roomsInput) {
						let dailyObj = {}
						try {
							if (typeof room.daily_prices === 'string') dailyObj = JSON.parse(room.daily_prices || '{}')
							else if (room.daily_prices && typeof room.daily_prices === 'object') dailyObj = room.daily_prices
						} catch (e) { dailyObj = {} }

						const dailySum = Object.values(dailyObj).reduce((s, v) => s + (parseFloat(v) || 0), 0)
						const fallback = parseFloat(room.room_night_price) || 0
						totalPrice += dailySum > 0 ? dailySum : fallback

						roomOrdersData.push({
							ord_room_id: genId(),
							ord_id: ordId,
							room_id: room.room_id,
							check_in_time: ensureTimestamp(room.check_in_time),
							check_in_time_str: room.check_in_time_str,
							check_out_time: ensureTimestamp(room.check_out_time),
							check_out_time_str: room.check_out_time_str,
							room_night_price: parseFloat(room.room_night_price) || 0,
							daily_prices: dailyObj,
							room_status: room.room_status || '已预订',
							is_assigned: true // 创建订单时默认为已分配房间
						})

						// 检查房间时间冲突
						const conflict = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
							.match({
								room_id: room.room_id,
								'order_info.ord_status': dbCmd.neq('已取消'),
								is_assigned: dbCmd.neq(false),
								$or: [{ check_in_time: dbCmd.lt(room.check_out_time), check_out_time: dbCmd.gt(room.check_in_time) }]
							})
							.end()

						if (conflict.data && conflict.data.length > 0) {
							return {
								code: -1,
								message: '该房间在该时间段已被预订',
								data: {
									debug_conflicts: (conflict.data || []).map(it => ({
										ord_id: it.ord_id,
										ord_room_id: it.ord_room_id || it._id,
										is_assigned: it.is_assigned,
										check_in_time_str: it.check_in_time_str,
										check_out_time_str: it.check_out_time_str
									}))
								}
							}
						}
					}

					// 构建订单数据
					const orderData = {
						ord_id: ordId,
						...baseOrderData,
						total_price: totalPrice,
						ord_time_str: currentTimeStr,
						create_time: nowBeijingMs(),
						ord_status: '待入住'
					}

					// 使用事务保证数据一致性
					const tx = await db.startTransaction()
					try {
						await tx.collection('fangtai_ord').add(orderData)
						for (const room of roomOrdersData) {
							await tx.collection('fangtai_ord_room').add(room)
						}

						if (paymentOrders.length > 0) {
							for (const p of paymentOrders) {
								await tx.collection('fangtai_ord_payments').add({
									ord_payments_id: genId(),
									ord_id: ordId,
									pay_action: p.pay_action,
									pay_type: p.pay_type,
									pay_amount: parseFloat(p.pay_amount) || 0,
									pay_remark: p.pay_remark || '',
									pay_time: nowBeijingMs(),
									pay_time_str: currentTimeStr,
									operator_id: p.operator_id || event.operater_id // 操作员ID
								})
							}
						}

						await tx.commit()

						// 重新计算订单支付汇总
						try {
							await recalcOrderPaySummary(ordId);
							console.log(`订单 ${ordId} 支付汇总计算完成`);
						} catch (e) {
							console.warn(`订单 ${ordId} 支付汇总计算失败:`, e);
						}

						// 查询创建后的订单快照（用于日志记录）
						let orderSnapshot = null
						try {
							const ordRes = await db.collection('fangtai_ord')
								.where({ ord_id: ordId })
								.field({
									ord_id: 1,
									hotel_id: 1,
									tenant_name: 1,
									ord_from: 1,
									ord_pay_type: 1,
									remark: 1,
									total_price: 1,
									net_paid: 1,
									arrears_amount: 1,
									ord_status: 1,
									ord_time_str: 1,
									create_time: 1
								})
								.get()
							orderSnapshot = (ordRes.data && ordRes.data[0]) || null
						} catch (snapErr) {
							console.warn('[createSingleOrder] 查询订单快照失败（不影响主流程）:', snapErr)
						}

						const snapshotTotal = (orderSnapshot && typeof orderSnapshot.total_price === 'number') ? orderSnapshot.total_price : totalPrice
						const snapshotNetPaid = (orderSnapshot && typeof orderSnapshot.net_paid === 'number') ? orderSnapshot.net_paid : 0
						const snapshotArrears = (orderSnapshot && typeof orderSnapshot.arrears_amount === 'number') ? orderSnapshot.arrears_amount : (snapshotTotal - snapshotNetPaid)

						// 构建日志详情
						const roomSummary = roomOrdersData.map(r => ({
							room_id: r.room_id,
							check_in_time_str: r.check_in_time_str,
							check_out_time_str: r.check_out_time_str,
							room_night_price: r.room_night_price
						}))

						const paymentSummary = paymentOrders.map(p => ({
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: parseFloat(p.pay_amount) || 0
						}))

						// 构建日志的 after 数据
						const detailAfter = {
							ord_id: ordId,
							hotel_id: (orderSnapshot && orderSnapshot.hotel_id) || baseOrderData.hotel_id,
							tenant_name: (orderSnapshot && orderSnapshot.tenant_name) || baseOrderData.tenant_name || '',
							room_count: roomOrdersData.length,
							total_price: snapshotTotal,
							net_paid: snapshotNetPaid,
							arrears_amount: snapshotArrears,
							ord_from: (orderSnapshot && orderSnapshot.ord_from) || baseOrderData.ord_from || '',
							ord_pay_type: (orderSnapshot && orderSnapshot.ord_pay_type) || baseOrderData.ord_pay_type || '',
							remark: (orderSnapshot && orderSnapshot.remark) || baseOrderData.remark || '',
							rooms: roomSummary,
							payment_orders: paymentSummary
						}

						// 构建日志详情对象
						const logDetail = {
							before: null,
							after: detailAfter,
							remark: `创建订单：${detailAfter.tenant_name || '未知租客'}，${detailAfter.room_count}间房，总价${detailAfter.total_price}元`
						}

						// 记录操作员日志
						try {
							await addOperaterLog(
								db,
								event.operater_id || baseOrderData.operator_id,
								baseOrderData.hotel_id,
								'新增订单',
								logDetail
							);
						} catch (logErr) {
							console.warn('[createSingleOrder] 记录操作员日志失败（不影响主流程）:', logErr);
						}

						// 记录订单日志
						try {
							const accountIdForLog = event.account_id || event.operater_id || baseOrderData.operator_id || ''
							const accountTypeForLog = event.account_type || 'hotel_operater'
							await addFangtaiOrderLog(
								db,
								ordId,
								'创建订单',
								logDetail.remark,
								accountIdForLog,
								accountTypeForLog,
								logDetail
							)
						} catch (ordLogErr) {
							console.warn('[createSingleOrder] 记录 fangtai_ord_logs 失败（不影响主流程）:', ordLogErr)
						}

						return { code: 0, message: '创建成功', data: { ord_id: ordId, room_count: roomOrdersData.length } }
					} catch (e) {
						await tx.rollback()
						return { code: -2, message: '创建失败: ' + e.message }
					}
				} catch (e) {
					return { code: -2, message: '创建失败: ' + e.message }
				}

			case 'resolveOrderLogAccounts':
				// 解析订单日志中的账号信息（批量查询集团和操作员）
				try {
					const groupIds = Array.isArray(event.group_ids) ? event.group_ids.filter(Boolean) : []
					const operaterIds = Array.isArray(event.operater_ids) ? event.operater_ids.filter(Boolean) : []

					let groupMap = {}
					let operaterMap = {}

					if (groupIds.length > 0) {
						const gRes = await db.collection('hotel_group').where({ group_id: dbCmd.in(groupIds) }).get()
						groupMap = (gRes.data || []).reduce((acc, g) => {
							acc[g.group_id] = {
								group_id: g.group_id,
								group_name: g.group_name || g.name || ''
							}
							return acc
						}, {})
					}

					if (operaterIds.length > 0) {
						const oRes = await db.collection('hotel_operater').where({ operater_id: dbCmd.in(operaterIds) }).get()
						const operaters = oRes.data || []
						const personIds = Array.from(new Set(operaters.map(o => o.person_id).filter(Boolean)))

						let personMap = {}
						if (personIds.length > 0) {
							const pRes = await db.collection('person').where({ person_id: dbCmd.in(personIds) }).get()
							personMap = (pRes.data || []).reduce((acc, p) => {
								acc[p.person_id] = p;
								return acc
							}, {})
						}

						operaterMap = operaters.reduce((acc, o) => {
							const p = o.person_id ? personMap[o.person_id] : null
							const name = (p && p.name) || o.name || o.account || ''
							acc[o.operater_id] = {
								operater_id: o.operater_id,
								name
							}
							return acc
						}, {})
					}

					return {
						code: 0,
						message: 'ok',
						data: { groupMap, operaterMap }
					}
				} catch (e) {
					return {
						code: -2,
						message: '查询失败: ' + e.message
					}
				}

			case 'getOrderStatistics':
				// 获取订单统计数据（用于首页仪表盘）
				try {
					const hotelId = event.hotel_id
					console.error('==================== [统计数据] 开始查询 ====================')
					console.error('[统计数据] 接收参数 hotel_id:', hotelId)

					if (!hotelId) {
						console.error('[统计数据] 错误：缺少酒店ID参数')
						return { code: -1, message: '缺少酒店ID参数' }
					}

					// 获取今天的日期字符串（格式：YYYY-MM-DD）
					const todayStr = toCNTimeStr(new Date()).split(' ')[0]
					console.error('[统计数据] 今日日期:', todayStr)

					// 先查看 fangtai_ord_room 表的数据情况
					console.error('[统计数据] 步骤0: 检查 fangtai_ord_room 表数据...')

					// 检查 fangtai_ord_room 表是否有数据
					const roomTableCheck = await db.collection('fangtai_ord_room').limit(3).get()
					console.error('[统计数据] fangtai_ord_room 表总记录数（前3条）:', roomTableCheck.data ? roomTableCheck.data.length : 0)
					if (roomTableCheck.data && roomTableCheck.data.length > 0) {
						console.error('[统计数据] fangtai_ord_room 样本:', JSON.stringify(roomTableCheck.data[0], null, 2))
					}

					// 检查 fangtai_ord 表是否有该酒店的数据
					const ordTableCheck = await db.collection('fangtai_ord').where({ hotel_id: hotelId }).limit(3).get()
					console.error('[统计数据] fangtai_ord 表该酒店记录数（前3条）:', ordTableCheck.data ? ordTableCheck.data.length : 0)
					if (ordTableCheck.data && ordTableCheck.data.length > 0) {
						console.error('[统计数据] fangtai_ord 样本 ord_id:', ordTableCheck.data[0].ord_id)
					}

					// 测试聚合查询
					const sampleData = await db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({ 'order.hotel_id': hotelId })
						.limit(3)
						.end()
					console.error('[统计数据] 聚合查询结果数量:', sampleData.data ? sampleData.data.length : 0)
					if (sampleData.data && sampleData.data.length > 0) {
						console.error('[统计数据] 聚合查询样本:', JSON.stringify(sampleData.data[0], null, 2))
					}

					// 辅助函数：构建基础聚合查询（关联订单表）
					const buildBaseAgg = () => db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房') })

					// 1. 今日未入住：check_in_time_str = 当日，且 room_status = "已预订"
					console.error('[统计数据] 步骤1: 查询今日未入住...')
					const pendingCheckInsResult = await buildBaseAgg()
						.match({
							check_in_time_str: new RegExp(`^${todayStr}`),
							room_status: '已预订'
						})
						.count('total')
						.end()
					const pendingCheckIns = (pendingCheckInsResult.data && pendingCheckInsResult.data[0]) ? pendingCheckInsResult.data[0].total : 0
					console.error('[统计数据] 今日未入住数量:', pendingCheckIns)

					// 2. 今日已入住：check_in_time_str = 当日，且 room_status IN ("已入住", "已退房")
					console.error('[统计数据] 步骤2: 查询今日已入住...')
					const todayCheckInsResult = await buildBaseAgg()
						.match({
							check_in_time_str: new RegExp(`^${todayStr}`),
							room_status: dbCmd.in(['已入住', '已退房'])
						})
						.count('total')
						.end()
					const todayCheckIns = (todayCheckInsResult.data && todayCheckInsResult.data[0]) ? todayCheckInsResult.data[0].total : 0
					console.error('[统计数据] 今日已入住数量:', todayCheckIns)

					// 3. 今日未离店：check_out_time_str = 当日，且 room_status != "已退房"
					console.error('[统计数据] 步骤3: 查询今日未离店...')
					const pendingCheckOutsResult = await buildBaseAgg()
						.match({
							check_out_time_str: new RegExp(`^${todayStr}`),
							room_status: dbCmd.neq('已退房')
						})
						.count('total')
						.end()
					const pendingCheckOuts = (pendingCheckOutsResult.data && pendingCheckOutsResult.data[0]) ? pendingCheckOutsResult.data[0].total : 0
					console.error('[统计数据] 今日未离店数量:', pendingCheckOuts)

					// 4. 今日已离店：check_out_time_str = 当日，且 room_status = "已退房"
					console.error('[统计数据] 步骤4: 查询今日已离店...')
					const todayCheckOutsResult = await buildBaseAgg()
						.match({
							check_out_time_str: new RegExp(`^${todayStr}`),
							room_status: '已退房'
						})
						.count('total')
						.end()
					const todayCheckOuts = (todayCheckOutsResult.data && todayCheckOutsResult.data[0]) ? todayCheckOutsResult.data[0].total : 0
					console.error('[统计数据] 今日已离店数量:', todayCheckOuts)

					// 5. 当前在店：room_status = "已入住"
					console.error('[统计数据] 步骤5: 查询当前在店...')
					const occupiedRoomsResult = await buildBaseAgg()
						.match({ room_status: '已入住' })
						.count('total')
						.end()
					const occupiedRooms = (occupiedRoomsResult.data && occupiedRoomsResult.data[0]) ? occupiedRoomsResult.data[0].total : 0
					console.error('[统计数据] 当前在店数量:', occupiedRooms)

					// 6. 当前欠款：fangtai_ord.arrears_amount > 0
					console.error('[统计数据] 步骤6: 查询当前欠款...')
					const arrearsOrdersResult = await buildBaseAgg()
						.match({ 'order.arrears_amount': dbCmd.gt(0) })
						.count('total')
						.end()
					const arrearsOrders = (arrearsOrdersResult.data && arrearsOrdersResult.data[0]) ? arrearsOrdersResult.data[0].total : 0
					console.error('[统计数据] 当前欠款数量:', arrearsOrders)

					// 7. 所有取消：fangtai_ord_room.room_status = "已取消" OR fangtai_ord.ord_status = "已取消"
					console.error('[统计数据] 步骤7: 查询所有取消...')
					const todayCancellationsResult = await buildBaseAgg()
						.match({
							$or: [
								{ room_status: '已取消' },
								{ 'order.ord_status': '已取消' }
							]
						})
						.count('total')
						.end()
					const todayCancellations = (todayCancellationsResult.data && todayCancellationsResult.data[0]) ? todayCancellationsResult.data[0].total : 0
					console.error('[统计数据] 所有取消数量:', todayCancellations)

					const resultData = {
						today_not_checkin: pendingCheckIns,    // 今日未入住（待入住）
						today_checked_in: todayCheckIns,       // 今日已入住
						today_not_checkout: pendingCheckOuts,  // 今日未离店（待退房）
						today_checked_out: todayCheckOuts,     // 今日已离店
						current_inhouse: occupiedRooms,        // 当前在店（在住房间）
						current_arrears: arrearsOrders,        // 当前欠款
						all_cancelled: todayCancellations      // 所有取消
					}

					console.error('[统计数据] 最终返回数据:', JSON.stringify(resultData, null, 2))
					console.error('==================== [统计数据] 查询完成 ====================')

					return {
						code: 0,
						message: '获取统计数据成功',
						data: resultData
					}
				} catch (e) {
					console.error('[getOrderStatistics] 获取统计数据失败:', e)
					console.error('[getOrderStatistics] 错误堆栈:', e.stack)
					return { code: -2, message: '获取统计数据失败: ' + e.message }
				}

			case 'queryOrders':
				// 查询订单列表（支持多种筛选条件和快捷筛选）
				try {
					const hotelId = event.hotel_id
					if (!hotelId) return { code: -1, message: '缺少酒店ID参数' }

					const timeType = String(event.timeType || '') // planned/actual/order，时间类型
					const rangeMode = String(event.rangeMode || '30d') // '30d' | 'all'，范围模式
					const dateA = String(event.dateA || '')
					const dateB = String(event.dateB || '')
					const roomStatuses = Array.isArray(event.room_statuses) ? event.room_statuses.map(v => String(v)).filter(v => v) : []
					const channels = Array.isArray(event.channels) ? event.channels.map(v => String(v)) : []
					const specIds = Array.isArray(event.spec_ids) ? event.spec_ids.map(v => String(v)) : []
					const payTypes = Array.isArray(event.pay_types) ? event.pay_types.map(v => String(v)) : []
					const keyword = (event.keyword || '').trim()
					const showArrear = Boolean(event.show_arrear) // 是否只显示欠款订单
					const quick = String(event.quick || 'all') // all/today_not_checkin/today_checked_in/today_not_checkout/today_checked_out/current_inhouse/current_arrears/all_cancelled，快捷筛选
					const page = Math.max(1, parseInt(event.page || 1))
					const pageSize = Math.max(1, Math.min(100, parseInt(event.pageSize || 20)))

					try { console.log('[queryOrders] 接收参数:', { hotelId, timeType, rangeMode, dateA, dateB, roomStatuses, channels, specIds, payTypes, keyword, showArrear, quick, page, pageSize }) } catch (e) { }

					// ===== 关键词诊断：无条件扫描当前酒店下是否存在包含关键字的姓名/手机号/订单号（中文注释） =====
					let keywordExistDiag = null
					let keywordOrdIds = null // 关键字命中的 ord_id 列表（来自 fangtai_ord 主表，中文注释）
					if (keyword) {
						try {
							// 不依赖数据库正则：直接把该酒店下的订单主表按批次取出，在内存中用 includes 做匹配（中文注释）
							// 这样可规避不同运行环境的正则兼容差异，且本酒店数据量通常可控（例如你日志里总数~285）（中文注释）
							const kw = String(keyword)
							const limit = 1000 // 单次拉取数量（中文注释）
							const maxTotal = 10000 // 防御性上限，避免极端数据量拖垮（中文注释）
							let skip = 0
							let all = []
							while (skip < maxTotal) {
								const res = await db.collection('fangtai_ord')
									.where({ hotel_id: hotelId })
									.skip(skip)
									.limit(limit)
									.field({ ord_id: 1, tenant_name: 1, phone_no: 1, hotel_id: 1, companion_info: 1 })
									.get()
								const batch = (res && res.data) || []
								all = all.concat(batch)
								if (batch.length < limit) break
								skip += limit
							}

							const hit = all.filter(r => {
								const tn = String((r && r.tenant_name) || '')
								const pn = String((r && r.phone_no) || '')
								const oi = String((r && r.ord_id) || '')
								const ci = String((r && r.companion_info) || '')
								return tn.includes(kw) || pn.includes(kw) || oi.includes(kw) || ci.includes(kw)
							})

							const diagRows = hit.slice(0, 50)

							// 收集命中的 ord_id 列表（用于后续聚合过滤，中文注释）
							keywordOrdIds = Array.from(
								new Set(
									diagRows
										.map(r => r && r.ord_id)
										.filter(id => !!id)
								)
							)

							keywordExistDiag = {
								hotel_id: hotelId,
								keyword: kw,
								// 注意：这里 match_count 统计的是“全量命中数量”，sample 只是前50条（中文注释）
								match_count: hit.length,
								total_scanned: all.length,
								sample: diagRows
							}
							try {
								console.log('[queryOrders][diag-keyword-exist] 诊断结果:', JSON.stringify(keywordExistDiag, null, 2))
							} catch (e) { }
						} catch (e) {
							try { console.warn('[queryOrders][diag-keyword-exist] 诊断报错:', e) } catch (e2) { }
						}
					}

					// ===== 关键词矛盾点交叉验证：从聚合(无keyword)里找出包含关键字的 tenant_name，再回查主表（中文注释） =====
					// 用来定位“列表里能看到张，但 fangtai_ord 主表却查不到张”的矛盾（中文注释）
					if (keyword) {
						try {
							const kw = String(keyword)
							// 这里用“和主查询一致的排序(order.create_time desc)”取样本，避免随机样本碰巧取不到最新的“张”记录（中文注释）
							const baseAgg = db.collection('fangtai_ord_room')
								.aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房') })
								.sort({ 'order.create_time': -1 })
								.project({ ord_id: 1, 'order.tenant_name': 1, 'order.hotel_id': 1 })
								.limit(300)
								.end()
							const baseRows = (baseAgg && baseAgg.data) || []
							const aggHit = baseRows.filter(r => String(r && r.order && r.order.tenant_name || '').includes(kw)).slice(0, 20)
							if (aggHit.length > 0) {
								const ordIdsFromAgg = Array.from(new Set(aggHit.map(r => r.ord_id).filter(Boolean)))
								const backcheck = await db.collection('fangtai_ord')
									.where({ ord_id: dbCmd.in(ordIdsFromAgg) })
									.field({ ord_id: 1, tenant_name: 1, hotel_id: 1 })
									.get()
								const backRows = backcheck.data || []
								console.log('[queryOrders][diag-agg-vs-ord] 聚合样本中包含关键字的 tenant_name:', aggHit.map(x => ({
									ord_id: x.ord_id,
									tenant_name: x.order && x.order.tenant_name,
									hotel_id: x.order && x.order.hotel_id
								})))
								console.log('[queryOrders][diag-agg-vs-ord] 回查 fangtai_ord 结果:', backRows)
							} else {
								console.log('[queryOrders][diag-agg-vs-ord] 聚合样本(300条)中未发现 tenant_name 包含关键字:', kw)
							}
						} catch (e) {
							console.warn('[queryOrders][diag-agg-vs-ord] 交叉验证失败:', e)
						}
					}

					// 规范化日期范围（处理日期格式）
					const normalizeRange = (a, b) => {
						const isDateOnly = /^\d{4}-\d{2}-\d{2}$/
						const toStart = (s) => isDateOnly.test(s) ? `${s} 00:00` : s
						const toEnd = (s) => isDateOnly.test(s) ? `${s} 23:59:59` : s
						return { start: toStart(String(a || '')), end: toEnd(String(b || '')) }
					}

					let { start: rangeStart, end: rangeEnd } = normalizeRange(dateA, dateB)

					// 如果没有指定日期且范围模式为30天，则默认查询最近30天
					// 但仅在存在快捷筛选时生效；当 quick === 'all' 且用户未选日期时，应查看全部历史（中文注释）
					if (!dateA && !dateB && rangeMode === '30d' && quick !== 'all') {
						const end = new Date()
						const start = new Date()
						start.setDate(end.getDate() - 29) // 30天包括今天
						const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
						rangeStart = `${fmt(start)} 00:00`
						rangeEnd = `${fmt(end)} 23:59:59`
					}

					// 过滤掉空字符串
					const safeChannels = channels.filter(x => typeof x === 'string' && x.trim() !== '')
					const safePayTypes = payTypes.filter(x => typeof x === 'string' && x.trim() !== '')
					const safeSpecIds = specIds.filter(x => typeof x === 'string' && x.trim() !== '')

					// 构建伪SQL（用于日志调试）
					const whereParts = []
					whereParts.push(`order.hotel_id='${hotelId}'`)
					if (roomStatuses.length > 0) whereParts.push(`room_status IN (${roomStatuses.map(s => `'${s}'`).join(',')})`)
					if (safeChannels.length > 0) whereParts.push(`order.ord_from IN (${safeChannels.map(s => `'${s}'`).join(',')})`)
					if (safePayTypes.length > 0) whereParts.push(`order.ord_pay_type IN (${safePayTypes.map(s => `'${s}'`).join(',')})`)
					if (safeSpecIds.length > 0) whereParts.push(`spec.hotel_spec_id IN (${safeSpecIds.map(s => `'${s}'`).join(',')})`)
					if (keyword) {
						// 如果在主表已经找到命中的 ord_id，用 ord_id IN 方式过滤，更直观也更符合“先用一条 SQL 找出哪些订单包含关键字，再查房态”的思路（中文注释）
						if (keywordOrdIds && keywordOrdIds.length > 0) {
							const inList = keywordOrdIds.map(id => `'${id}'`).join(',')
							whereParts.push(`order.ord_id IN (${inList})`)
						} else {
							// 主表没命中任何订单，则退回到原有 REGEXP 规则（兼容房号精确匹配）（中文注释）
							const escape = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
							const kw = escape(keyword)
							whereParts.push(`(order.tenant_name REGEXP '.*${kw}.*' OR order.phone_no REGEXP '.*${kw}.*' OR order.ord_id REGEXP '.*${kw}.*' OR order.companion_info REGEXP '.*${kw}.*' OR room.room_number='${kw}')`)
						}
					}
					if (quick === 'all_cancelled') whereParts.push(`order.ord_status='已取消'`)
					if (quick === 'today_not_checkin') whereParts.push(`room_status='已预订' AND check_in_time_str LIKE '${new Date().toISOString().slice(0, 10)}%'`)
					if (quick === 'today_checked_in') whereParts.push(`room_status='已入住' AND check_in_time_str LIKE '${new Date().toISOString().slice(0, 10)}%'`)
					if (quick === 'today_not_checkout') whereParts.push(`room_status='已入住' AND check_out_time_str LIKE '${new Date().toISOString().slice(0, 10)}%' AND (actual_check_out_time_str='' OR actual_check_out_time_str IS NULL)`)
					if (quick === 'today_checked_out') whereParts.push(`room_status='已退房' AND actual_check_out_time_str LIKE '${new Date().toISOString().slice(0, 10)}%'`)
					if (quick === 'current_inhouse') whereParts.push(`room_status='已入住'`)
					if (quick === 'current_arrears' || showArrear) whereParts.push(`order.arrears_amount > 0 OR (order.total_price - order.net_paid) > 0`)

					// 时间范围筛选（仅在非快捷筛选模式下生效）
					const hasQuickFilterForSQL = ['today_not_checkin', 'today_checked_in', 'today_not_checkout', 'today_checked_out', 'current_inhouse', 'all_cancelled', 'current_arrears'].includes(quick)
					if (timeType && dateA && dateB && !hasQuickFilterForSQL) {
						if (timeType === 'planned') whereParts.push(`check_in_time_str>='${rangeStart}' AND check_out_time_str<='${rangeEnd}'`)
						else if (timeType === 'actual') whereParts.push(`actual_check_in_time_str>='${rangeStart}' AND actual_check_out_time_str<='${rangeEnd}'`)
						else if (timeType === 'order') whereParts.push(`order.ord_time_str>='${rangeStart}' AND order.ord_time_str<='${rangeEnd}'`)
					}

					const skipRows = (page - 1) * pageSize
					const pseudoSQL = `SELECT <fields> FROM fangtai_ord_room AS r LEFT JOIN fangtai_ord AS order ON r.ord_id=order.ord_id LEFT JOIN hotel_room AS room ON r.room_id=room.room_id LEFT JOIN hotel_room_spec AS spec ON room.hotel_room_spec_id=spec.hotel_spec_id WHERE ${whereParts.join(' AND ')} ORDER BY order.create_time DESC SKIP ${skipRows} LIMIT ${pageSize}`
					try { console.log('[queryOrders] pseudoSQL ->', pseudoSQL) } catch (e) { }

					// 构建聚合查询基础结构
					const buildAgg = () => db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]), room: $.arrayElemAt(['$room_info', 0]) })
						.lookup({ from: 'hotel_room_spec', localField: 'room.hotel_room_spec_id', foreignField: 'hotel_spec_id', as: 'spec_info' })
						.addFields({ spec: $.arrayElemAt(['$spec_info', 0]) })
						.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房') })

					// 应用所有筛选条件（包含关键词筛选）
					const applyMatches = (aggInst) => {
						let a = aggInst

						// 快捷筛选判断（提前）
						const hasQuickFilter = ['today_not_checkin', 'today_checked_in', 'today_not_checkout', 'today_checked_out', 'current_inhouse', 'all_cancelled', 'current_arrears'].includes(quick)

						// 房间状态筛选（快捷筛选模式下跳过，避免重复筛选）
						if (!hasQuickFilter && roomStatuses.length > 0) {
							a = a.match({ room_status: dbCmd.in(roomStatuses) })
						}

						// 渠道筛选
						if (channels.length > 0) {
							try { console.log('[queryOrders] 应用渠道筛选 in:', channels) } catch (e) { }
							a = a.match({ 'order.ord_from': dbCmd.in(safeChannels) })
						}

						// 支付方式筛选
						if (payTypes.length > 0) a = a.match({ 'order.ord_pay_type': dbCmd.in(safePayTypes) })

						// 房型筛选
						if (specIds.length > 0) a = a.match({ 'spec.hotel_spec_id': dbCmd.in(safeSpecIds) })

						// 欠款筛选
						if (quick === 'current_arrears' || showArrear) {
							a = a.match({
								$or: [
									{ 'order.arrears_amount': dbCmd.gt(0) },
									{ $expr: $.gt([$.subtract(['$order.total_price', '$order.net_paid']), 0]) }
								]
							})
						}

						// 关键词筛选（支持客人姓名、电话、订单ID模糊，房间号精确）（中文注释）
						if (keyword) {
							// 如果主表诊断已经给出了命中的 ord_id 列表，则优先用 ord_id IN 过滤；这样和“先用一条SQL找出符合关键字的订单，再查房态”的思路一致（中文注释）
							if (keywordOrdIds && keywordOrdIds.length > 0) {
								a = a.match({
									$or: [
										{ 'order.ord_id': dbCmd.in(keywordOrdIds) },
										// 同时保留房号精确匹配，支持只用房号关键字查询（中文注释）
										{ 'room.room_number': keyword }
									]
								})
							} else {
								// 主表没有命中任何订单时，仍然保留原有 REGEXP 匹配逻辑作为兜底（中文注释）
								const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
								const reg = new RegExp(`.*${escapeRegExp(keyword)}.*`, 'i')
								a = a.match({
									$or: [
										{ 'order.tenant_name': reg },
										{ 'order.phone_no': reg },
										{ 'order.ord_id': reg },
										{ 'order.companion_info': reg },
										// 房间号走精确匹配：避免"101"匹配到"1011/2101"等房间（中文注释）
										{ 'room.room_number': keyword }
									]
								})
							}
						}

						// 快捷筛选 - 统一业务逻辑
						const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()

						if (quick === 'today_not_checkin') {
							// 今日未入住：check_in_time_str = 当日，且 room_status = "已预订"
							a = a.match({ check_in_time_str: new RegExp('^' + todayStr), room_status: '已预订' })
						}
						if (quick === 'today_checked_in') {
							// 今日已入住：check_in_time_str = 当日，且 room_status IN ("已入住", "已退房")
							a = a.match({ check_in_time_str: new RegExp('^' + todayStr), room_status: dbCmd.in(['已入住', '已退房']) })
						}
						if (quick === 'today_not_checkout') {
							// 今日未离店：check_out_time_str = 当日，且 room_status != "已退房"
							a = a.match({ check_out_time_str: new RegExp('^' + todayStr), room_status: dbCmd.neq('已退房') })
						}
						if (quick === 'today_checked_out') {
							// 今日已离店：check_out_time_str = 当日，且 room_status = "已退房"
							a = a.match({ check_out_time_str: new RegExp('^' + todayStr), room_status: '已退房' })
						}
						if (quick === 'current_inhouse') {
							// 当前在店：room_status = "已入住"
							a = a.match({ room_status: '已入住' })
						}
						if (quick === 'all_cancelled') {
							// 所有取消：fangtai_ord_room.room_status = "已取消" OR fangtai_ord.ord_status = "已取消"
							a = a.match({ $or: [{ room_status: '已取消' }, { 'order.ord_status': '已取消' }] })
						}

						// 时间范围筛选（仅在非快捷筛选模式下生效）
						if (timeType && !hasQuickFilter) {
							if (dateA && dateB) { // 同时指定开始和结束日期
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
							} else if (dateA && !dateB) { // 只指定开始日期，查询该日期之后
								if (timeType === 'planned') a = a.match({ check_out_time_str: dbCmd.gt(rangeStart) }) // 计划退房时间在该日期之后
								else if (timeType === 'actual') a = a.match({ actual_check_out_time_str: dbCmd.gt(rangeStart) }) // 实际退房时间在该日期之后
								else if (timeType === 'order') a = a.match({ 'order.ord_time_str': dbCmd.gte(rangeStart) }) // 订单时间在该日期之后
							} else if (!dateA && dateB) { // 只指定结束日期，查询该日期之前
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.lte(rangeEnd) }) // 计划入住时间在该日期之前
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.lte(rangeEnd) }) // 实际入住时间在该日期之前
								else if (timeType === 'order') a = a.match({ 'order.ord_time_str': dbCmd.lte(rangeEnd) }) // 订单时间在该日期之前
							} else if (rangeMode === '30d' && !dateA && !dateB && quick !== 'all') {
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
							}
						}

						return a
					}

					// 应用筛选条件（不包含关键词筛选，用于关键词搜索失败时的fallback）
					const applyMatchesNoKeyword = (aggInst) => {
						let a = aggInst

						// 快捷筛选判断（提前）
						const hasQuickFilter = ['today_not_checkin', 'today_checked_in', 'today_not_checkout', 'today_checked_out', 'current_inhouse', 'all_cancelled', 'current_arrears'].includes(quick)

						// 房间状态筛选（快捷筛选模式下跳过，避免重复筛选）
						if (!hasQuickFilter && roomStatuses.length > 0) {
							a = a.match({ room_status: dbCmd.in(roomStatuses) })
						}

						if (channels.length > 0) a = a.match({ 'order.ord_from': dbCmd.in(safeChannels) })
						if (payTypes.length > 0) a = a.match({ 'order.ord_pay_type': dbCmd.in(safePayTypes) })
						if (specIds.length > 0) a = a.match({ 'spec.hotel_spec_id': dbCmd.in(safeSpecIds) })

						const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()

						if (quick === 'today_not_checkin') {
							// 今日未入住：check_in_time_str = 当日，且 room_status = "已预订"
							a = a.match({ check_in_time_str: new RegExp('^' + todayStr), room_status: '已预订' })
						}
						if (quick === 'today_checked_in') {
							// 今日已入住：check_in_time_str = 当日，且 room_status IN ("已入住", "已退房")
							a = a.match({ check_in_time_str: new RegExp('^' + todayStr), room_status: dbCmd.in(['已入住', '已退房']) })
						}
						if (quick === 'today_not_checkout') {
							// 今日未离店：check_out_time_str = 当日，且 room_status != "已退房"
							a = a.match({ check_out_time_str: new RegExp('^' + todayStr), room_status: dbCmd.neq('已退房') })
						}
						if (quick === 'today_checked_out') {
							// 今日已离店：check_out_time_str = 当日，且 room_status = "已退房"
							a = a.match({ check_out_time_str: new RegExp('^' + todayStr), room_status: '已退房' })
						}
						if (quick === 'current_inhouse') {
							// 当前在店：room_status = "已入住"
							a = a.match({ room_status: '已入住' })
						}
						if (quick === 'all_cancelled') {
							// 所有取消：fangtai_ord_room.room_status = "已取消" OR fangtai_ord.ord_status = "已取消"
							a = a.match({ $or: [{ room_status: '已取消' }, { 'order.ord_status': '已取消' }] })
						}

						if (timeType && !hasQuickFilter) {
							if (dateA && dateB) {
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
							} else if (rangeMode === '30d' && !dateA && !dateB && quick !== 'all') {
								// 无显式日期但选择了“近30天”且存在快捷筛选时，才应用30天范围（中文注释）
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
							} // 其他情况（quick==='all' 且无日期）不加时间条件，查询全部历史（中文注释）
						}

						return a
					}

					// 获取总数
					let count = 0
					let debug = null
					try {
						const cnt = await applyMatches(buildAgg()).count('total').end()
						count = (cnt && cnt.data && cnt.data[0] && cnt.data[0].total) || 0

						// 欠款筛选需要内存计算，因为数据库聚合可能不准确
						if (quick === 'current_arrears' || showArrear) {
							const preview = await applyMatches(buildAgg()).project({
								total_price: 1,
								'order.total_price': 1,
								'order.net_paid': 1,
								net_paid: 1
							}).limit(300).end()
							const rowsPreview = (preview && preview.data) || []
							const calc = (r) => {
								const tp = (typeof r.total_price === 'number' ? r.total_price : undefined) ?? (r.order && typeof r.order.total_price === 'number' ? r.order.total_price : 0)
								const np = (typeof r.net_paid === 'number' ? r.net_paid : undefined) ?? (r.order && typeof r.order.net_paid === 'number' ? r.order.net_paid : 0)
								return tp - np
							}
							const memCount = rowsPreview.filter(r => calc(r) > 0).length
							try { console.log('[queryOrders] 欠款内存计算(前300条)=', memCount, 'DB总数=', count) } catch (e) { }
						}

						try { console.log('[queryOrders] 查询总数 total=', count) } catch (e) { }
					} catch (e) { count = 0 }
					// 获取分页数据
					let agg = applyMatches(buildAgg()).sort({ 'order.create_time': -1 })

					// 分页
					const skip2 = (page - 1) * pageSize
					const listRes = await agg.skip(skip2).limit(pageSize).project({
						ord_id: 1,
						room_id: 1,
						room_status: 1,
						is_assigned: 1, // 是否已分配房间
						check_in_time_str: 1,
						check_out_time_str: 1,
						actual_check_in_time_str: 1,
						actual_check_out_time_str: 1,
						order: 1,
						room: 1,
						spec: 1
					}).end()

					let rows = listRes.data || []

					try {
						const resultCh = Array.from(new Set(rows.map(r => (r.order && r.order.ord_from) || '').filter(Boolean)))
						console.log('[queryOrders] 结果中的渠道(去重后):', resultCh)
					} catch (e) { }

					// 如果关键词搜索无结果，尝试不使用数据库正则，改用内存过滤（fallback机制）
					if (keyword && rows.length === 0) {
						try { console.log('[queryOrders] 关键词DB正则无结果，尝试fallback内存过滤') } catch (e) { }
						const listRes2 = await applyMatchesNoKeyword(buildAgg()).limit(200).project({
							ord_id: 1, room_id: 1, room_status: 1, is_assigned: 1,
							order: 1, room: 1, spec: 1,
							check_in_time_str: 1, check_out_time_str: 1,
							actual_check_in_time_str: 1, actual_check_out_time_str: 1
						}).end()

						const kw = String(keyword)
						// 中文等多语言场景下，大小写转换对匹配“张”等汉字无影响，这里保留 toLowerCase 仅用于英文/数字场景（中文注释）
						const kwLower = kw.toLowerCase()
						const contains = (s) => {
							const str = String(s || '')
							return str.includes(kw) || str.toLowerCase().includes(kwLower)
						}

						const beforeFilterCount = (listRes2 && Array.isArray(listRes2.data)) ? listRes2.data.length : 0
						rows = (listRes2.data || []).filter(r => {
							// 如果主表诊断已经提供了关键字命中的 ord_id 列表，则以 ord_id 是否在列表中为主；否则退回到原有 contains 规则（中文注释）
							if (keywordOrdIds && keywordOrdIds.length > 0) {
								const inMainList = keywordOrdIds.includes(r.ord_id)
								const roomHit = contains(r.room && r.room.room_number)
								return inMainList || roomHit
							}
							return contains(r.order && r.order.tenant_name) ||
								contains(r.order && r.order.phone_no) ||
								contains(r.ord_id) ||
								contains(r.order && r.order.companion_info) ||
								contains(r.room && r.room.room_number)
						})

						// ===== 关键词 fallback 诊断信息：通过响应的 debug 返回到前端，方便 App 端直接查看（中文注释） =====
						try {
							const sampleBefore = (listRes2.data || []).slice(0, 5).map(r => ({
								ord_id: r.ord_id,
								tenant_name: r.order && r.order.tenant_name,
								phone_no: r.order && r.order.phone_no,
								room_number: r.room && r.room.room_number
							}))
							const sampleAfter = rows.slice(0, 5).map(r => ({
								ord_id: r.ord_id,
								tenant_name: r.order && r.order.tenant_name,
								phone_no: r.order && r.order.phone_no,
								room_number: r.room && r.room.room_number
							}))

							debug = debug || {}
							// 把前面“整库是否存在关键字”的诊断一起带回前端，便于 App 端直接查看（中文注释）
							if (keywordExistDiag) {
								debug.keywordExistDiag = keywordExistDiag
							}
							debug.keywordDiag = {
								hotel_id: hotelId,
								keyword: kw,
								keyword_length: kw.length,
								beforeFilterCount,
								afterFilterCount: rows.length,
								sampleBefore,
								sampleAfter
							}
						} catch (e) {
							try { console.warn('[queryOrders] 构造 keywordDiag 调试信息失败:', e) } catch (e2) { }
						}
						// ===== 关键词 fallback 诊断信息结束（中文注释） =====
					}

					// 获取支付记录（计算实付金额）
					const ordIds = Array.from(new Set(rows.map(r => r.ord_id).filter(Boolean)))
					let paidMap = {}
					if (ordIds.length > 0) {
						const pays = await db.collection('fangtai_ord_payments').where({ ord_id: dbCmd.in(ordIds) }).get()
						const income = ['收款', '收押金', '其他消费']
						const expense = ['退押金', '退款']
						paidMap = pays.data.reduce((acc, p) => { const id = p.ord_id; if (!acc[id]) acc[id] = { in: 0, out: 0 }; const amt = Number(p.pay_amount) || 0; if (income.includes(p.pay_action)) acc[id].in += amt; else if (expense.includes(p.pay_action)) acc[id].out += amt; return acc }, {})
					}

					// 格式化返回数据
					try {
						console.log('[queryOrders] 查询结果总数:', rows.length)
						const assignedStats = rows.reduce((acc, r) => {
							const val = r.is_assigned
							const key = `${typeof val}_${JSON.stringify(val)}`
							acc[key] = (acc[key] || 0) + 1
							return acc
						}, {})
						console.log('[queryOrders] is_assigned 分布统计:', assignedStats)
					} catch (e) { }

					rows = rows.map(r => {
						const ordId = r.ord_id || ''
						const totalPrice = (r.order && typeof r.order.total_price === 'number') ? r.order.total_price : 0
						const paid = paidMap[ordId] || { in: 0, out: 0 }
						const netPaid = paid.in - paid.out

						// 处理 is_assigned 字段（兼容多种数据类型）
						const isAssignedValue = r.is_assigned
						let isAssignedBool = true // 默认为true（已分配）
						if (isAssignedValue === false || isAssignedValue === 'false' || isAssignedValue === 0 || isAssignedValue === '0') {
							isAssignedBool = false // 明确标记为未分配
							console.log('[queryOrders] 发现 未分配 订单房间:', {
								ord_id: ordId,
								room_number: r.room && r.room.room_number,
								is_assigned_raw: isAssignedValue,
								is_assigned_converted: isAssignedBool
							})
						}

						return {
							ord_id: ordId,
							tenant_name: (r.order && r.order.tenant_name) || '',
							phone_no: (r.order && r.order.phone_no) || '',
							room_number: (r.room && r.room.room_number) || '',
							hotel_spec_name: (r.spec && r.spec.hotel_spec_name) || '',
							room_status: r.room_status || '',
							check_in_time_str: r.check_in_time_str || '',
							check_out_time_str: r.check_out_time_str || '',
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: r.actual_check_out_time_str || '',
							total_price: totalPrice,
							net_paid: Number(netPaid.toFixed(2)),
							ord_pay_type: (r.order && r.order.ord_pay_type) || '',
							ord_from: (r.order && r.order.ord_from) || '',
							companion_info: (r.order && r.order.companion_info) || '', // 同行人员（用于列表悬浮 tips 与综合查询）
							is_assigned: isAssignedBool, // 转换后的布尔值
							ord_status: (r.order && r.order.ord_status) || '', // 订单状态（用于前端显示）
							cancel_bill_needed: (typeof (r.order && r.order.cancel_bill_needed) === 'boolean' ? r.order.cancel_bill_needed : false) // 取消时是否需要开票
						}
					})

					// 调试日志：输出未分配订单统计
					try {
						const unassignedRows = rows.filter(x => x.is_assigned === false)
						if (unassignedRows.length > 0) {
							console.log('[queryOrders] 未分配订单房间总数:', unassignedRows.length, '条')
							console.log('[queryOrders] 前两条未分配订单房间详情:', unassignedRows.slice(0, 2).map(x => ({
								ord_id: x.ord_id,
								room_number: x.room_number,
								is_assigned: x.is_assigned,
								tenant_name: x.tenant_name
							})))
						} else {
							console.log('[queryOrders] 当前查询结果中没有未分配订单')
						}
					} catch (e) {
						console.warn('[queryOrders] 输出未分配订单统计时发生错误:', e)
					}

					// 如果是欠款筛选，需要在内存中再次过滤（因为数据库聚合可能不准确）
					if (quick === 'current_arrears' || showArrear) {
						rows = rows.filter(x => {
							const tp = (typeof x.total_price === 'number' ? x.total_price : undefined) ?? (x.order && typeof x.order.total_price === 'number' ? x.order.total_price : 0)
							const np = (typeof x.net_paid === 'number' ? x.net_paid : undefined) ?? (x.order && typeof x.order.net_paid === 'number' ? x.order.net_paid : 0)
							return (tp - np) > 0
						})
					}

					const totalFinal = (quick === 'current_arrears' || showArrear) ? count : count

					// 调试：如果快捷筛选无结果，输出诊断信息
					try {
						if (quick === 'today_not_checkin' && totalFinal === 0) {
							const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()
							const diag = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]), room: $.arrayElemAt(['$room_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房'), room_status: '已预订', check_in_time_str: new RegExp('^' + todayStr) })
								.project({ _id: 0, ord_id: 1, room_id: 1, room_number: '$room.room_number', check_in_time_str: 1 })
								.limit(10)
								.end()
							debug = { quick, today: todayStr, diag_count: (diag.data || []).length, sample: diag.data || [] }
							try { console.log('[queryOrders][diag] today_not_checkin:', debug) } catch (e) { }
						}

						if (quick === 'today_checked_in' && totalFinal === 0) {
							const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()
							const diag2 = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]), room: $.arrayElemAt(['$room_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房'), room_status: '已入住', check_in_time_str: new RegExp('^' + todayStr) })
								.project({ _id: 0, ord_id: 1, room_id: 1, room_number: '$room.room_number', check_in_time_str: 1 })
								.limit(10)
								.end()

							// 分步统计各个条件的匹配数量
							const baseCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房') })
								.count('c')
								.end()

							const statusCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房'), room_status: '已入住' })
								.count('c')
								.end()

							const dateCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房'), check_in_time_str: new RegExp('^' + todayStr) })
								.count('c')
								.end()

							const bothCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('维修房'), room_status: '已入住', check_in_time_str: new RegExp('^' + todayStr) })
								.count('c')
								.end()

							debug = {
								quick,
								today: todayStr,
								diag_count: (diag2.data || []).length,
								sample: diag2.data || [],
								counters: {
									base: (baseCnt.data && baseCnt.data[0] && baseCnt.data[0].c) || 0,
									status: (statusCnt.data && statusCnt.data[0] && statusCnt.data[0].c) || 0,
									date: (dateCnt.data && dateCnt.data[0] && dateCnt.data[0].c) || 0,
									both: (bothCnt.data && bothCnt.data[0] && bothCnt.data[0].c) || 0
								}
							}
							try { console.log('[queryOrders][diag] today_checked_in:', debug) } catch (e) { }
						}
					} catch (dbgErr) { console.warn('[queryOrders] diag error:', dbgErr) }

					return { code: 0, message: '查询成功', data: { list: rows, total: totalFinal, debug } }

				} catch (e) {
					console.error('queryOrders 错误:', e)
					return { code: -2, message: '查询失败: ' + e.message }
				}

			case 'createOrder':
				// 创建订单（包含订单主表、房间订单、支付记录）
				console.log('接收创建订单请求:', {
					orderData: event.orderData,
					roomOrders: event.roomOrders,
					paymentOrders: event.paymentOrders,
					operater_id: event.operater_id
				});

				if (!event.orderData || !event.roomOrders) {
					console.log('缺少必要参数：订单数据或房间订单')
					return {
						code: -1,
						message: '缺少必要参数'
					}
				}

				try {
					// 生成唯一ID
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					const ordId = generateId();
					const currentTime = new Date();

					// 时间格式化函数
					const toCNTimeStr = (d) => {
						try {
							const fmt = new Intl.DateTimeFormat('zh-CN', {
								timeZone: 'Asia/Shanghai',
								year: 'numeric', month: '2-digit', day: '2-digit',
								hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
							});
							const map = Object.fromEntries(fmt.formatToParts(d).map(p => [p.type, p.value]));
							return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}:${map.second}`;
						} catch (e) {
							const y = d.getFullYear();
							const m = String(d.getMonth() + 1).padStart(2, '0');
							const day = String(d.getDate()).padStart(2, '0');
							const h = String(d.getHours()).padStart(2, '0');
							const mi = String(d.getMinutes()).padStart(2, '0');
							const s = String(d.getSeconds()).padStart(2, '0');
							return `${y}-${m}-${day} ${h}:${mi}:${s}`;
						}
					}

					const currentTimeStr = toCNTimeStr(currentTime);

					console.log('生成订单基础信息:', {
						ordId,
						currentTime: currentTimeStr,
						roomOrdersCount: event.roomOrders.length
					});

					// 构建订单主表数据
					const orderData = {
						ord_id: ordId,
						...event.orderData,
						ord_time_str: currentTimeStr,
						create_time: currentTime,
						ord_status: '待入住'
					};

					console.log('订单主表数据准备完成:', orderData);

					// 构建房间订单数据
					const roomOrdersData = event.roomOrders.map(room => {
						// 处理 daily_prices 字段（可能是字符串或对象）
						let dailyPricesObj = {};
						try {
							if (room.daily_prices) {
								if (typeof room.daily_prices === 'string') {
									dailyPricesObj = JSON.parse(room.daily_prices || '{}') || {};
								} else if (typeof room.daily_prices === 'object') {
									dailyPricesObj = room.daily_prices || {};
								}
							}
						} catch (e) {
							console.warn('daily_prices 解析失败:', e);
							dailyPricesObj = {};
						}

						return {
							ord_room_id: generateId(),
							ord_id: ordId,
							room_id: room.room_id,
							check_in_time: room.check_in_time,
							check_in_time_str: room.check_in_time_str,
							check_out_time: room.check_out_time,
							check_out_time_str: room.check_out_time_str,
							room_status: room.room_status || '已预订',
							room_price: room.room_price,
							daily_prices: dailyPricesObj,
							is_assigned: room.is_assigned !== false // 默认为true（已分配）
						};
					});

					console.log('房间订单数据准备完成:', roomOrdersData.map(room => ({
						ord_room_id: room.ord_room_id,
						room_id: room.room_id,
						check_in: room.check_in_time_str,
						check_out: room.check_out_time_str,
						room_status: room.room_status
					})));

					// 构建支付记录数据
					const paymentOrdersData = event.paymentOrders ? event.paymentOrders.map(payment => ({
						ord_payments_id: generateId(),
						ord_id: ordId,
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: payment.pay_amount,
						pay_remark: payment.pay_remark,
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						operator_id: payment.operator_id || event.operater_id // 使用操作员ID
					})) : [];

					console.log('支付记录数据准备完成:', paymentOrdersData);

					// 检查房间时间冲突
					for (const room of roomOrdersData) {
						console.log(`检查房间 ${room.room_id} 的时间冲突`, {
							check_in: room.check_in_time_str,
							check_out: room.check_out_time_str
						});

						const conflictCheck = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: room.room_id,
								'order_info.ord_status': dbCmd.neq('已取消'),
								// 排除未分配的订单（取消分房的订单不占用房间）
								is_assigned: dbCmd.nin([false, 'false', 0]),
								$or: [{
									check_in_time: dbCmd.lt(room.check_out_time),
									check_out_time: dbCmd.gt(room.check_in_time)
								}]
							})
							.end();

						// 调试日志
						try {
							console.log('冲突检查查询结果数量:', conflictCheck.data.length)
							console.log('冲突检查详细数据:', (conflictCheck.data || []).map(it => ({
								ord_id: it.ord_id,
								ord_room_id: it.ord_room_id || it._id,
								is_assigned: it.is_assigned,
								room_status: it.room_status,
								check_in_time_str: it.check_in_time_str,
								check_out_time_str: it.check_out_time_str
							})))
						} catch (dbgErr) { console.warn('冲突检查日志输出失败:', dbgErr) }

						console.log(`房间 ${room.room_id} 的冲突检查结果（排除已取消和未分配）:`, conflictCheck.data);

						try {
							console.log('冲突详细信息:', conflictCheck.data.map(it => ({
								ord_id: it.ord_id,
								ord_room_id: it.ord_room_id || it._id,
								is_assigned: it.is_assigned,
								check_in_str: it.check_in_time_str,
								check_out_str: it.check_out_time_str
							})));
						} catch (e) { }

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log(`房间 ${room.room_id} 存在时间冲突，无法创建订单`);

							const debugConflicts = [];
							try {
								for (const it of conflictCheck.data) {
									debugConflicts.push({
										ord_id: it.ord_id,
										ord_room_id: it.ord_room_id || it._id,
										is_assigned: it.is_assigned,
										check_in_time_str: it.check_in_time_str,
										check_out_time_str: it.check_out_time_str
									});
								}
								console.log('冲突订单详细信息(createOrder):', debugConflicts);
							} catch (e) { }

							return {
								code: -3,
								message: `房间 ${room.room_id} 在该时间段已被预订，无法创建订单`
							};
						}
					}

					console.log('所有房间时间冲突检查通过，开始创建订单..');

					// 使用事务创建订单
					const transaction = await db.startTransaction();

					try {
						// 1. 插入订单主表
						console.log('1. 插入订单主表..');
						await transaction.collection('fangtai_ord').add(orderData);
						console.log('订单主表插入成功');

						// 2. 插入房间订单
						console.log('2. 插入房间订单...');
						for (const roomOrder of roomOrdersData) {
							await transaction.collection('fangtai_ord_room').add(roomOrder);
							console.log(`房间订单 ${roomOrder.ord_room_id} 插入成功`);
						}

						// 3. 插入支付记录
						console.log('3. 插入支付记录...');
						for (const paymentOrder of paymentOrdersData) {
							await transaction.collection('fangtai_ord_payments').add(paymentOrder);
							console.log(`支付记录 ${paymentOrder.ord_payments_id} 插入成功`);
						}

						// 提交事务
						console.log('所有数据插入完成，提交事务...');
						await transaction.commit();
						console.log('事务提交成功，订单创建完成');

						// 记录操作日志
						const roomCount = roomOrdersData.length;
						const paymentCount = paymentOrdersData.length;
						const totalPrice = orderData.total_price || 0;
						const logDesc = `创建订单成功：订单金额${totalPrice}元，包含${roomCount}间房${paymentCount > 0 ? `，${paymentCount}条支付记录` : ''}`;

						// 获取账号信息用于日志记录
						const accountIdForLogCreate = event.account_id || event.operater_id || ''
						const accountTypeForLogCreate = event.account_type || 'hotel_operater'

						await addFangtaiOrderLog(db, ordId, '创建订单', logDesc, accountIdForLogCreate, accountTypeForLogCreate);
						console.log('订单日志记录成功，返回创建结果');

						// 返回成功结果
						return {
							code: 0,
							message: '订单创建成功',
							data: {
								ord_id: ordId
							}
						};

					} catch (e) {
						// 回滚事务
						await transaction.rollback();
						throw e;
					}

				} catch (e) {
					console.error('创建订单失败:', e);
					return {
						code: -2,
						message: '创建订单失败: ' + e.message
					};
				}

			case 'createBatchOrders':
				// 批量创建订单（用于团队订单等场景）
				console.log('接收批量创建订单请求:', {
					baseOrderData: event.baseOrderData,
					groupedOrders: event.groupedOrders,
					paymentOrders: event.paymentOrders,
					operater_id: event.operater_id
				});

				if (!event.baseOrderData || !event.groupedOrders || !Array.isArray(event.groupedOrders)) {
					console.log('缺少必要参数：订单数据或房间订单')
					return {
						code: -1,
						message: '缺少必要参数'
					}
				}

				try {
					// 生成唯一ID
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					console.log(`准备创建 ${event.groupedOrders.length} 个订单`);

					// 存储所有订单数据
					const allOrdersData = [];
					const allRoomOrdersData = [];
					const allPaymentOrdersData = [];
					const createdOrderIds = [];

					// 遍历每个订单组
					for (let i = 0; i < event.groupedOrders.length; i++) {
						const group = event.groupedOrders[i];
						const ordId = generateId();
						createdOrderIds.push(ordId);

						console.log(`处理第${i + 1} 个订单，订单ID: ${ordId}`);

						// 构建房间订单数据
						const roomOrders = group.rooms.map(room => {
							// 处理 daily_prices 字段
							let dailyPrices = room.daily_prices;
							if (dailyPrices) {
								if (typeof dailyPrices === 'string') {
									try {
										JSON.parse(dailyPrices);
									} catch (e) {
										console.warn('daily_prices 解析失败:', e);
										dailyPrices = '{}';
									}
								} else if (typeof dailyPrices === 'object') {
									try {
										dailyPrices = JSON.stringify(dailyPrices);
									} catch (e) {
										console.warn('daily_prices 序列化失败:', e);
										dailyPrices = '{}';
									}
								} else {
									dailyPrices = '{}';
								}
							} else {
								dailyPrices = '{}';
							}

							return {
								ord_room_id: generateId(),
								ord_id: ordId,
								room_id: room.room_id,
								check_in_time: new Date(room.check_in_time),
								check_in_time_str: room.check_in_time_str,
								check_out_time: new Date(room.check_out_time),
								check_out_time_str: room.check_out_time_str,
								room_night_price: room.room_night_price,
								daily_prices: dailyPrices,
								room_status: room.room_status || '已预订',
								is_assigned: true // 批量创建默认已分配房间
							};
						});

						// 计算订单总价
						const groupTotalPrice = roomOrders.reduce((sum, room) => {
							let dailyPricesObj = {};
							try {
								dailyPricesObj = typeof room.daily_prices === 'string' ?
									JSON.parse(room.daily_prices) : room.daily_prices || {};
							} catch (e) {
								console.warn('计算房间价格时解析失败:', e);
							}
							const roomPrice = Object.values(dailyPricesObj).reduce((roomSum, price) => roomSum + (parseFloat(price) || 0), 0);
							return sum + roomPrice;
						}, 0);

						// 构建订单主表数据
						const orderData = {
							ord_id: ordId,
							...event.baseOrderData,
							total_price: groupTotalPrice,
							ord_time_str: currentTimeStr,
							create_time: currentTime,
							ord_status: '待入住'
						};

						allOrdersData.push(orderData);
						allRoomOrdersData.push(...roomOrders);
					}

					console.log('所有订单数据准备完成:', {
						订单数量: allOrdersData.length,
						房间订单数量: allRoomOrdersData.length,
						支付记录数量: allPaymentOrdersData.length
					});

					// 检查内部冲突（同一批次中的房间时间冲突）
					const roomGroupsCheck = {};
					const internalConflicts = [];

					// 按房间ID分组
					allRoomOrdersData.forEach((roomOrder, index) => {
						if (!roomGroupsCheck[roomOrder.room_id]) {
							roomGroupsCheck[roomOrder.room_id] = [];
						}
						roomGroupsCheck[roomOrder.room_id].push({
							...roomOrder,
							index: index
						});
					});

					console.log('按房间ID分组统计:', Object.keys(roomGroupsCheck).map(roomId => ({
						roomId,
						count: roomGroupsCheck[roomId].length
					})));

					// 检查每个房间的时间冲突
					for (const roomId in roomGroupsCheck) {
						const rooms = roomGroupsCheck[roomId];

						// 如果同一房间只有一个订单，跳过检查
						if (rooms.length <= 1) {
							console.log(`房间 ${roomId} 只有 ${rooms.length} 个订单，无需检查内部冲突`);
							continue;
						}

						console.log(`检查内部冲突：房间${roomId} 有多个订单 (${rooms.length} 个)`);

						// 检查任意两个订单之间的时间冲突
						for (let i = 0; i < rooms.length; i++) {
							for (let j = i + 1; j < rooms.length; j++) {
								const room1 = rooms[i];
								const room2 = rooms[j];

								const room1CheckIn = new Date(room1.check_in_time);
								const room1CheckOut = new Date(room1.check_out_time);
								const room2CheckIn = new Date(room2.check_in_time);
								const room2CheckOut = new Date(room2.check_out_time);

								console.log(`检查内部冲突 ${i + 1} vs ${j + 1}:`, {
									时间1: `${room1.check_in_time_str} 至 ${room1.check_out_time_str}`,
									时间2: `${room2.check_in_time_str} 至 ${room2.check_out_time_str}`
								});

								// 判断时间是否重叠
								const hasOverlap = room1CheckIn < room2CheckOut && room1CheckOut > room2CheckIn;

								if (hasOverlap) {
									console.log(`发现 内部订单时间冲突:`, {
										房间号: roomId,
										时间1: `${room1.check_in_time_str} 至 ${room1.check_out_time_str}`,
										时间2: `${room2.check_in_time_str} 至 ${room2.check_out_time_str}`,
										判断条件: {
											condition1: `${room1CheckIn.toISOString()} < ${room2CheckOut.toISOString()} = ${room1CheckIn < room2CheckOut}`,
											condition2: `${room1CheckOut.toISOString()} > ${room2CheckIn.toISOString()} = ${room1CheckOut > room2CheckIn}`
										}
									});

									return {
										code: -1,
										message: `批量订单内部存在时间冲突：房间 ${roomId} 在 ${room1.check_in_time_str} 至 ${room1.check_out_time_str} 和 ${room2.check_in_time_str} 至 ${room2.check_out_time_str} 有重叠`
									};
								} else {
									console.log(`无冲突，继续检查`);
								}
							}
						}
					}

					console.log('内部冲突检查通过，开始检查数据库中的冲突');

					// 检查与数据库中现有订单的时间冲突
					for (const roomOrder of allRoomOrdersData) {
						console.log(`检查数据库冲突：房间 ${roomOrder.room_id} 的时间冲突`, {
							check_in: roomOrder.check_in_time_str,
							check_out: roomOrder.check_out_time_str
						});

						const conflictCheck = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: roomOrder.room_id,
								'order_info.ord_status': dbCmd.neq('已取消'),
								// 排除未分配的订单（取消分房的订单不占用房间）
								is_assigned: dbCmd.nin([false, 'false', 0]),
								$or: [{
									check_in_time: dbCmd.lt(roomOrder.check_out_time),
									check_out_time: dbCmd.gt(roomOrder.check_in_time)
								}]
							})
							.end();

						console.log(`房间 ${roomOrder.room_id} 的冲突检查结果（排除已取消和未分配）:`, conflictCheck.data);

						try {
							console.log('冲突详细信息:', conflictCheck.data.map(it => ({
								ord_id: it.ord_id,
								ord_room_id: it.ord_room_id || it._id,
								is_assigned: it.is_assigned,
								check_in_str: it.check_in_time_str,
								check_out_str: it.check_out_time_str
							})));
						} catch (e) { }

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log(`房间 ${roomOrder.room_id} 存在时间冲突，无法创建订单`);

							const debugConflicts = [];
							try {
								for (const it of conflictCheck.data) {
									debugConflicts.push({
										ord_id: it.ord_id,
										ord_room_id: it.ord_room_id || it._id,
										is_assigned: it.is_assigned,
										check_in_time_str: it.check_in_time_str,
										check_out_time_str: it.check_out_time_str
									});
								}
								console.log('冲突订单详细信息(createBatchOrders):', debugConflicts);
							} catch (e) { }

							return {
								code: -3,
								message: `房间 ${roomOrder.room_id} 在该时间段已被预订，无法创建订单`
							};
						}
					}

					console.log('所有房间时间冲突检查通过，开始批量创建订单..');

					// 使用事务批量创建订单
					const transaction = await db.startTransaction();

					try {
						console.log('=== 开始事务批量插入数据 ===');

						// 1. 插入所有订单主表
						console.log('1. 插入订单主表..');
						for (const orderData of allOrdersData) {
							await transaction.collection('fangtai_ord').add(orderData);
							console.log(`订单${orderData.ord_id} 插入成功`);
						}

						// 2. 插入所有房间订单
						console.log('2. 插入房间订单...');
						for (const roomOrder of allRoomOrdersData) {
							await transaction.collection('fangtai_ord_room').add(roomOrder);
							console.log(`房间订单 ${roomOrder.ord_room_id} 插入成功`);
						}

						// 3. 插入所有支付记录（如果有）
						if (allPaymentOrdersData.length > 0) {
							console.log('3. 插入支付记录...');
							for (const paymentOrder of allPaymentOrdersData) {
								await transaction.collection('fangtai_ord_payments').add(paymentOrder);
								console.log(`支付记录 ${paymentOrder.ord_payments_id} 插入成功`);
							}
						}

						// 提交事务
						console.log('所有数据插入完成，提交事务...');
						await transaction.commit();
						console.log('事务提交成功，批量订单创建完成');

						// 重新计算每个订单的支付汇总
						console.log('开始重新计算订单支付汇总...');
						for (const ordId of createdOrderIds) {
							try {
								await recalcOrderPaySummary(ordId);
								console.log(`订单 ${ordId} 支付汇总计算完成`);
							} catch (e) {
								console.warn(`订单 ${ordId} 支付汇总计算失败:`, e);
							}
						}

						// 为每个订单记录操作日志
						console.log('开始记录订单日志...');
						for (let i = 0; i < createdOrderIds.length; i++) {
							const ordId = createdOrderIds[i];
							const orderData = allOrdersData[i];
							const roomCount = allRoomOrdersData.filter(room => room.ord_id === ordId).length;
							const orderPayments = allPaymentOrdersData.filter(payment => payment.ord_id === ordId);
							const paymentCount = orderPayments.length;

							// 构建收款信息详情
							let paymentDesc = '';
							if (paymentCount > 0) {
								const paymentDetails = orderPayments.map(p => `${p.pay_action}(${p.pay_type}) ${p.pay_amount}元`).join('；');
								paymentDesc = `，${paymentCount}条支付记录（${paymentDetails}）`;
							}

							const logDesc = `批量创建订单成功：订单金额${orderData.total_price}元，包含${roomCount}间房${paymentDesc}`;

							// 构建详细的日志数据
							const logDetail = {
								before: null,
								after: {
									ord_id: ordId,
									tenant_name: orderData.tenant_name || '',
									room_count: roomCount,
									total_price: orderData.total_price || 0,
									payment_orders: orderPayments.map(p => ({
										pay_action: p.pay_action,
										pay_type: p.pay_type,
										pay_amount: p.pay_amount
									}))
								},
								remark: logDesc
							};

							const accountIdForLogBatch = event.account_id || event.operater_id || ''
							const accountTypeForLogBatch = event.account_type || 'hotel_operater'

							await addFangtaiOrderLog(db, ordId, '创建订单', logDesc, accountIdForLogBatch, accountTypeForLogBatch, logDetail);
						}

						// 记录操作员日志
						try {
							const totalRooms = allRoomOrdersData.length;
							const totalOrders = createdOrderIds.length;
							const totalPayments = allPaymentOrdersData.length;

							// 汇总所有收款信息
							const paymentSummary = allPaymentOrdersData.map(p => ({
								ord_id: p.ord_id,
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount
							}));

							// 构建备注信息，包含收款详情
							let remark = `批量创建${totalOrders}个订单，共${totalRooms}间房`;
							if (totalPayments > 0) {
								remark += `，${totalPayments}条收款记录`;
							}

							await addOperaterLog(
								db,
								event.operater_id,
								event.baseOrderData.hotel_id,
								'批量创建订单',
								{
									operation_type: 'batch_create',
									order_count: totalOrders,
									room_count: totalRooms,
									payment_count: totalPayments,
									order_ids: createdOrderIds,
									payment_orders: paymentSummary,
									remark: remark
								}
							);
						} catch (logErr) {
							console.warn('[createBatchOrders] 操作员日志记录失败（不影响主流程）:', logErr);
						}

						console.log('批量订单创建流程全部完成，返回结果');

						return {
							code: 0,
							message: '批量订单创建成功',
							data: {
								created_orders: createdOrderIds,
								order_count: createdOrderIds.length,
								room_count: allRoomOrdersData.length,
								payment_count: allPaymentOrdersData.length
							}
						};

					} catch (e) {
						// 回滚事务
						await transaction.rollback();
						console.log('事务回滚完成');
						throw e;
					}

				} catch (e) {
					console.error('批量创建订单失败:', e);
					return {
						code: -2,
						message: '批量创建订单失败: ' + e.message
					};
				}

			case 'createMaintenanceOrder':
				// 创建维修房订单
				console.log('🔍 [云函数] createMaintenanceOrder 接收参数:', {
					hotel_id: event.hotel_id,
					operater_id: event.operater_id,
					有rooms: !!event.rooms,
					有roomOrders: !!event.roomOrders,
					roomOrders类型: Array.isArray(event.roomOrders) ? '数组' : typeof event.roomOrders,
					roomOrders长度: event.roomOrders ? event.roomOrders.length : 0
				})

				if (!event.hotel_id || !event.operater_id || !event.roomOrders || !Array.isArray(event.roomOrders)) {
					return {
						code: -1,
						message: '缺少必要参数'
					}
				}

				try {
					// 生成唯一ID
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					const ordId = generateId();
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// 获取操作人信息
					const operaterResult = await db.collection('fangtai_operater')
						.where({
							operater_id: event.operater_id
						})
						.get();

					const operaterName = operaterResult.data && operaterResult.data.length > 0
						? operaterResult.data[0].operater_name
						: '未知操作人';

					console.log('🔍 [维修房] 操作人信息:', {
						operater_id: event.operater_id,
						operater_name: operaterName
					});

					// 构建订单主表数据（维修房订单）
					const orderData = {
						ord_id: ordId,
						hotel_id: event.hotel_id,
						tenant_name: '维修房',
						tenant_type: '内宾',
						card_type: '',
						card_no: '',
						phone_no: '',
						total_price: 0,
						ord_label: '',
						ord_from: operaterName,
						ord_pay_type: '现金',
						ord_time_str: currentTimeStr,
						create_time: currentTime,
						ord_status: '待入住',
						net_paid: 0,
						arrears_amount: 0,
						operator_id: event.operater_id // 添加操作员ID
					};

					// 构建房间订单数据
					const roomOrdersData = event.roomOrders.map(room => {
						return {
							ord_room_id: generateId(),
							ord_id: ordId,
							room_id: room.room_id,
							check_in_time: new Date(room.check_in_time),
							check_in_time_str: room.check_in_time_str,
							check_out_time: new Date(room.check_out_time),
							check_out_time_str: room.check_out_time_str,
							room_night_price: 0,
							daily_prices: '{}',
							room_status: '维修',
							is_assigned: true // 维修房订单默认已分配房间
						};
					});

					// 检查房间时间冲突（维修房也需要检查冲突）
					for (const room of roomOrdersData) {
						console.log('🔍 [维修房冲突检查] 检查房间时间冲突', {
							room_id: room.room_id,
							check_in_time_str: room.check_in_time_str,
							check_out_time_str: room.check_out_time_str
						});

						// 先查询该时间段内所有订单（包括维修房和已取消订单）
						const allOrdersInRange = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: room.room_id,
								$and: [
									{ check_in_time_str: dbCmd.lt(room.check_out_time_str) },
									{ check_out_time_str: dbCmd.gt(room.check_in_time_str) }
								]
							})
							.end();

						console.log(`🔍 [维修房冲突检查] 房间 ${room.room_id} 在时间段内的所有订单（包括已取消）:`, allOrdersInRange.data.length, '条');

						if (allOrdersInRange.data && allOrdersInRange.data.length > 0) {
							allOrdersInRange.data.forEach((order, idx) => {
								const orderInfo = order.order_info && order.order_info[0];
								const debugInfo = {
									ord_id: order.ord_id,
									ord_room_id: order.ord_room_id,
									is_assigned: order.is_assigned,
									is_assigned类型: typeof order.is_assigned,
									room_status: order.room_status,
									ord_status: orderInfo ? orderInfo.ord_status : '无订单信息',
									check_in: order.check_in_time_str,
									check_out: order.check_out_time_str,
									是否应排除: (order.is_assigned === false || order.room_status === '已取消') ? '是' : '否'
								};
								console.log(`订单${idx + 1}详细信息:`, JSON.stringify(debugInfo, null, 2));
							});
						}

						// 提取维修房的日期范围（只比较日期，不比较时间）
						const maintenanceCheckInDate = room.check_in_time_str.split(' ')[0]; // "2025-10-05"
						const maintenanceCheckOutDate = room.check_out_time_str.split(' ')[0]; // "2025-10-07"

						console.log('🔍 [维修房冲突检查] 维修房的日期范围', {
							维修入住日期: maintenanceCheckInDate,
							维修退房日期: maintenanceCheckOutDate
						});

						// 查询冲突订单（排除已取消和未分配的订单）
						const allConflictCheck = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: room.room_id,
								// 排除已取消的订单
								room_status: dbCmd.nin(['已取消', '已退房']),
								// 排除未分配的订单（取消分房的订单不占用房间）
								is_assigned: dbCmd.nin([false, 'false', 0, '0'])
							})
							.sort({
								check_in_time: 1 // 按入住时间升序排序
							})
							.end();

						// 过滤出真正冲突的订单（按日期比较）
						const conflictData = (allConflictCheck.data || []).filter(order => {
							const orderCheckInDate = order.check_in_time_str.split(' ')[0];
							const orderCheckOutDate = order.check_out_time_str.split(' ')[0];

							// 判断日期是否重叠
							const hasConflict = maintenanceCheckInDate < orderCheckOutDate && maintenanceCheckOutDate > orderCheckInDate;

							return hasConflict;
						});

						const conflictCheck = { data: conflictData };

						console.log('🔍 [维修房冲突检查] 过滤后的冲突订单:', conflictCheck.data.length, '条');

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log('❌ [维修房冲突检查] 发现时间冲突，无法创建维修房订单');

							// 构建冲突信息摘要
							const conflictSummary = conflictCheck.data.map(it => {
								const orderInfo = it.order_info && it.order_info[0];
								return {
									ord_id: it.ord_id,
									ord_room_id: it.ord_room_id || it._id,
									is_assigned: it.is_assigned,
									room_status: it.room_status,
									ord_status: orderInfo ? orderInfo.ord_status : '无订单信息',
									check_in_time_str: it.check_in_time_str,
									check_out_time_str: it.check_out_time_str
								};
							});

							return {
								code: -1,
								message: `房间在该时间段已有订单，无法创建维修房订单`,
								data: { conflict: conflictSummary }
							};
						} else {
							console.log('✅ [维修房冲突检查] 房间时间冲突检查通过，可以创建维修房订单');
						}
					}

					// 使用事务创建维修房订单
					const transaction = await db.startTransaction();

					try {
						// 1. 插入订单主表
						await transaction.collection('fangtai_ord').add(orderData);

						// 2. 插入房间订单
						for (const roomOrder of roomOrdersData) {
							await transaction.collection('fangtai_ord_room').add(roomOrder);
						}

						// 提交事务
						await transaction.commit();

						// 记录订单日志
						const roomCount = roomOrdersData.length;
						const logDesc = `创建维修房订单成功，包含${roomCount}间房`;

						const accountIdForLogMaintenance = event.account_id || event.operater_id || ''
						const accountTypeForLogMaintenance = event.account_type || 'hotel_operater'

						await addFangtaiOrderLog(db, ordId, '创建订单', logDesc, accountIdForLogMaintenance, accountTypeForLogMaintenance);

						// 记录操作员日志
						try {
							console.log('🔍 [操作员日志] 准备记录操作员日志，参数:', {
								operater_id: event.operater_id,
								hotel_id: event.hotel_id,
								action: '创建维修房订单',
								ord_id: ordId,
								room_count: roomCount
							});

							await addOperaterLogStrict(
								db,
								event.operater_id,
								event.hotel_id,
								'创建维修房订单',
								{
									operation_type: 'create_maintenance',
									ord_id: ordId,
									room_count: roomCount,
									room_ids: roomOrdersData.map(r => r.room_id),
									remark: `创建维修房订单，共${roomCount}间房`
								}
							);

							console.log('✅ [操作员日志] 操作员日志记录成功');
						} catch (logErr) {
							console.error('❌ [createMaintenanceOrder] 操作员日志记录失败:', logErr);
							console.error('错误详细信息:', JSON.stringify(logErr));
						}

						return {
							code: 0,
							message: '维修房订单创建成功',
							data: {
								ord_id: ordId,
								room_count: roomCount
							}
						};

					} catch (e) {
						// 回滚事务
						await transaction.rollback();
						throw e;
					}

				} catch (e) {
					console.error('创建维修房订单失败:', e);
					return {
						code: -2,
						message: '创建维修房订单失败: ' + e.message
					};
				}

			case 'cancelMaintenanceOrder':
				// 取消维修房订单
				if (!event.ord_id || !event.operater_id || !event.hotel_id) {
					return {
						code: -1,
						message: '缺少必要参数'
					}
				}

				try {
					console.log('开始取消维修房订单，订单ID:', event.ord_id);

					// 验证是否为维修房订单
					const orderCheck = await db.collection('fangtai_ord')
						.where({
							ord_id: event.ord_id,
							tenant_name: '维修房'
						})
						.get();

					if (!orderCheck.data || orderCheck.data.length === 0) {
						return {
							code: -1,
							message: '未找到维修房订单或订单类型不匹配'
						};
					}

					const orderData = orderCheck.data[0];

					// 获取该订单的所有房间订单
					const roomOrdersResult = await db.collection('fangtai_ord_room')
						.where({ ord_id: event.ord_id })
						.get();

					const roomOrders = roomOrdersResult.data || [];

					// 获取该订单的所有支付记录
					const paymentsResult = await db.collection('fangtai_ord_payments')
						.where({ ord_id: event.ord_id })
						.get();

					const payments = paymentsResult.data || [];

					// 使用事务取消维修房订单
					const transaction = await db.startTransaction();

					try {
						// 1. 更新订单主表状态为已取消
						await transaction.collection('fangtai_ord').doc(orderData._id).update({
							ord_status: '已取消'
						});

						// 2. 更新所有房间订单状态为已取消
						for (const roomOrder of roomOrders) {
							await transaction.collection('fangtai_ord_room').doc(roomOrder._id).update({
								room_status: '已取消'
							});
						}

						// 3. 更新所有支付记录状态为已取消（如果有支付记录）
						for (const payment of payments) {
							await transaction.collection('fangtai_ord_payments').doc(payment._id).update({
								payment_status: '已取消'
							});
						}

						// 提交事务
						await transaction.commit();

						// 记录订单日志
						const roomCount = roomOrders.length;
						const logDesc = `取消维修房订单成功，释放${roomCount}间房`;

						await addFangtaiOrderLog(db, event.ord_id, '取消订单', logDesc, event.operater_id, 'hotel_operater');

						// 记录操作员日志
						try {
							await addOperaterLog(
								db,
								event.operater_id,
								event.hotel_id,
								'取消维修房订单',
								{
									operation_type: 'cancel_maintenance',
									ord_id: event.ord_id,
									remark: `取消维修房订单，释放${roomCount}间房`
								}
							);
						} catch (logErr) {
							console.warn('[cancelMaintenanceOrder] 操作员日志记录失败（不影响主流程）:', logErr);
						}

						return {
							code: 0,
							message: '维修房订单取消成功',
							data: {
								ord_id: event.ord_id
							}
						};

					} catch (e) {
						// 回滚事务
						await transaction.rollback();
						throw e;
					}

				} catch (e) {
					console.error('取消维修房订单失败:', e);
					return {
						code: -2,
						message: '取消维修房订单失败: ' + e.message
					};
				}

			case 'cancelOrder':
				// 取消订单
				if (!event.ord_id || !event.operater_id) {
					return { code: -1, message: '缺少必要参数' }
				}

				try {
					const allowReasons = ["客人原因取消", "客人原因改期", "房间问题", "价格问题", "其他原因", "系统原因"]
					const cancelBillNeeded = !!event.cancel_bill_needed
					const cancelReason = allowReasons.includes(event.cancel_reason) ? event.cancel_reason : '其他原因'

					// 获取订单信息
					const ordRes = await db.collection('fangtai_ord').where({ ord_id: event.ord_id }).get()
					if (!ordRes.data || ordRes.data.length === 0) {
						return { code: -1, message: '订单不存在' }
					}

					// 更新订单状态为已取消
					await db.collection('fangtai_ord').doc(ordRes.data[0]._id).update({
						ord_status: '已取消',
						cancel_reason: cancelReason,
						cancel_bill_needed: cancelBillNeeded,
						cancel_time: new Date(),
						cancel_time_str: toCNTimeStr(new Date())
					})

					// 更新所有房间订单状态为已取消
					const roomsRes = await db.collection('fangtai_ord_room').where({ ord_id: event.ord_id }).get()
					if (roomsRes.data && roomsRes.data.length > 0) {
						// 批量更新房间订单状态
						await Promise.all(roomsRes.data.map(room =>
							db.collection('fangtai_ord_room').doc(room._id).update({
								room_status: '已取消'
							})
						))
					}

					// 记录订单日志
					const logDesc = `取消订单，原因：${cancelReason}，${cancelBillNeeded ? '需要' : '不需要'}开发票`
					const accountIdForLog = event.account_id || event.operater_id || ''
					const accountTypeForLog = event.account_type || 'hotel_operater'

					await addFangtaiOrderLog(db, event.ord_id, '取消订单', logDesc, accountIdForLog, accountTypeForLog)

					// 记录操作员日志
					try {
						await addOperaterLog(
							db,
							event.operater_id,
							ordRes.data[0].hotel_id,
							'取消订单',
							{
								ord_id: event.ord_id,
								cancel_reason: cancelReason,
								cancel_bill_needed: cancelBillNeeded,
								tenant_name: ordRes.data[0].tenant_name || '',
								remark: `取消订单，原因：${cancelReason}，${cancelBillNeeded ? '需要' : '不需要'}开发票`
							}
						);
					} catch (logErr) {
						console.warn('[cancelOrder] 操作员日志记录失败（不影响主流程）:', logErr);
					}

					return { code: 0, message: '订单取消成功' }

				} catch (e) {
					console.error('取消订单失败:', e)
					return { code: -2, message: '取消订单失败: ' + e.message }
				}

			case 'updateOrder':
				// 更新订单
				if (!event.orderData || !event.roomOrders || !event.operater_id) {
					return {
						code: -1,
						message: '缺少必要参数'
					}
				}

				try {
					console.log('========================================');
					console.log('[updateOrder] 接收更新订单请求，房间订单详情:');
					event.roomOrders.forEach((room, index) => {
						console.log(`房间订单 ${index + 1}:`);
						console.log(`  - 房间号: ${room.room_number}`);
						console.log(`  - is_assigned: ${room.is_assigned}`);
						console.log(`  - is_assigned 数据类型: ${typeof room.is_assigned}`);
						console.log(`  - is_assigned === true: ${room.is_assigned === true}`);
						console.log(`  - is_assigned === false: ${room.is_assigned === false}`);
					});
					console.log('========================================');

					const ordId = event.orderData.ord_id;
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// 获取原始订单数据
					const originalOrderData = await db.collection('fangtai_ord').where({
						ord_id: ordId
					}).get();

					if (!originalOrderData.data || originalOrderData.data.length === 0) {
						return {
							code: -1,
							message: '订单不存在'
						};
					}

					const originalOrder = originalOrderData.data[0];

					// 获取原始房间订单
					const originalRoomOrders = await db.collection('fangtai_ord_room').where({
						ord_id: ordId
					}).get();

					// 获取原始支付记录
					const originalPayments = await db.collection('fangtai_ord_payments').where({
						ord_id: ordId
					}).get();

					// 生成唯一ID函数
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					// 构建订单更新数据
					const orderUpdateData = {
						...event.orderData,
						update_time: currentTime
					};

					delete orderUpdateData.ord_id;
					delete orderUpdateData._id;
					delete orderUpdateData.create_time;

					// 记录变更内容
					const changes = [];
					const deletedRoomSummaries = [] // 删除的房间订单摘要
					const addedRoomSummaries = []   // 新增的房间订单摘要
					const deletedPaymentSummaries = [] // 删除的支付记录摘要
					const addedPaymentSummaries = []   // 新增的支付记录摘要

					// 比较订单主表字段变更
					if (orderUpdateData.tenant_name !== originalOrder.tenant_name) {
						changes.push(`客人姓名从"${originalOrder.tenant_name}"修改为"${orderUpdateData.tenant_name}"`);
					}
					if (orderUpdateData.tenant_type !== originalOrder.tenant_type) {
						changes.push(`入住类型从"${originalOrder.tenant_type}"修改为"${orderUpdateData.tenant_type}"`);
					}
					if (orderUpdateData.phone_no !== originalOrder.phone_no) {
						changes.push(`联系电话从"${originalOrder.phone_no}"修改为"${orderUpdateData.phone_no}"`);
					}
					if (orderUpdateData.card_type !== originalOrder.card_type) {
						changes.push(`证件类型从"${originalOrder.card_type}"修改为"${orderUpdateData.card_type}"`);
					}
					if (orderUpdateData.card_no !== originalOrder.card_no) {
						changes.push(`证件号码从"${originalOrder.card_no}"修改为"${orderUpdateData.card_no}"`);
					}
					if (orderUpdateData.ord_from !== originalOrder.ord_from) {
						changes.push(`订单来源从"${originalOrder.ord_from}"修改为"${orderUpdateData.ord_from}"`);
					}
					if (orderUpdateData.ord_pay_type !== originalOrder.ord_pay_type) {
						changes.push(`支付方式从"${originalOrder.ord_pay_type}"修改为"${orderUpdateData.ord_pay_type}"`);
					}
					if (orderUpdateData.ord_label !== originalOrder.ord_label) {
						changes.push(`订单标签从"${originalOrder.ord_label || '无'}"修改为"${orderUpdateData.ord_label || '无'}"`);
					}
					if (orderUpdateData.remark !== originalOrder.remark) {
						changes.push(`备注从"${originalOrder.remark || '无'}"修改为"${orderUpdateData.remark || '无'}"`);
					}
					if (orderUpdateData.companion_info !== originalOrder.companion_info) {
						changes.push(`同行人员已修改`);
					}
					if (orderUpdateData.total_price !== originalOrder.total_price) {
						changes.push(`订单金额从"${originalOrder.total_price}元"修改为"${orderUpdateData.total_price}元"`);
					}

					// 比较房间订单数量变更
					const originalRoomCount = originalRoomOrders.data.length;
					const newRoomCount = event.roomOrders.length;

					if (originalRoomCount !== newRoomCount) {
						// 获取原始房间详情
						const originalRooms = await Promise.all(originalRoomOrders.data.map(async (room) => {
							const roomInfo = await db.collection('hotel_room').where({
								room_id: room.room_id
							}).get();

							// 解析每日价格
							let dailyPrices = {};
							try {
								dailyPrices = typeof room.daily_prices === 'string' ?
									JSON.parse(room.daily_prices) : room.daily_prices || {};
							} catch (e) {
								console.warn('解析房间价格时解析失败:', e);
							}

							// 格式化每日价格为字符串数组
							const sortedPrices = Object.entries(dailyPrices)
								.sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
								.map(([date, price]) => `${date.split('T')[0]}:${price}元`);

							return {
								roomNumber: roomInfo.data[0]?.room_number || room.room_id,
								dailyPrices: sortedPrices
							};
						}));

						// 获取新房间详情
						const newRooms = await Promise.all(event.roomOrders.map(async (room) => {
							const roomInfo = await db.collection('hotel_room').where({
								room_id: room.room_id
							}).get();

							// 解析每日价格
							let dailyPrices = {};
							try {
								dailyPrices = typeof room.daily_prices === 'string' ?
									JSON.parse(room.daily_prices) : room.daily_prices || {};
							} catch (e) {
								console.warn('解析价格失败:', e);
							}

							// 格式化每日价格为字符串数组
							const sortedPrices = Object.entries(dailyPrices)
								.sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
								.map(([date, price]) => `${date.split('T')[0]}:${price}元`);

							return {
								roomNumber: roomInfo.data[0]?.room_number || room.room_id,
								dailyPrices: sortedPrices
							};
						}));

						// 构建房间变更描述
						const roomChangeDesc = `房间数量从${originalRoomCount}间改为${newRoomCount}间：\n` +
							`原房间：${originalRooms.map(r =>
								`${r.roomNumber}(${r.dailyPrices.length > 0 ? r.dailyPrices.join('，') : '无价格'})`
							).join('；')}\n` +
							`新房间：${newRooms.map(r =>
								`${r.roomNumber}(${r.dailyPrices.length > 0 ? r.dailyPrices.join('，') : '无价格'})`
							).join('；')}`;

						changes.push(roomChangeDesc);
					}

					// 比较支付记录数量变更
					const originalPaymentCount = originalPayments.data.length;
					const newPaymentCount = event.paymentOrders ? event.paymentOrders.length : 0;

					if (originalPaymentCount !== newPaymentCount) {
						// 计算原始支付总额
						const originalTotal = originalPayments.data.reduce((sum, payment) => sum + (payment.pay_amount || 0), 0);

						// 计算新支付总额
						const newTotal = event.paymentOrders ? event.paymentOrders.reduce((sum, payment) => sum + (parseFloat(payment.pay_amount) || 0), 0) : 0;

						// 构建支付变更描述
						const paymentChangeDesc = `支付记录从${originalPaymentCount}条（${originalTotal}元）修改为${newPaymentCount}条（${newTotal}元）`;
						changes.push(paymentChangeDesc);

						// 如果有新增支付记录，记录详情
						if (newPaymentCount > originalPaymentCount) {
							const newPayments = event.paymentOrders.slice(originalPaymentCount);
							const newPaymentsDesc = newPayments.map(p =>
								`${p.pay_action}(${p.pay_type}) ${p.pay_amount}元${p.pay_remark ? `，备注：${p.pay_remark}` : ''}`
							).join('；');
							changes.push(`新增支付记录：${newPaymentsDesc}`);
						}
					}

					// 构建房间订单数据
					const roomOrdersData = event.roomOrders.map((room, index) => {
						// 处理 daily_prices 字段
						let dailyPrices = room.daily_prices;
						if (dailyPrices) {
							if (typeof dailyPrices === 'string') {
								try {
									// 验证是否为有效JSON
									JSON.parse(dailyPrices);
								} catch (e) {
									console.warn('daily_prices 解析失败:', e);
									dailyPrices = {};
								}
							} else if (typeof dailyPrices === 'object') {
								dailyPrices = dailyPrices;
							} else {
								dailyPrices = {};
							}
						} else {
							dailyPrices = {};
						}

						// 处理 is_assigned 字段
						const isAssigned = room.is_assigned !== undefined ? room.is_assigned : true;

						console.log(`[updateOrder] 房间订单 ${index + 1} (${room.room_number}) 的is_assigned:`, {
							原始值: room.is_assigned,
							处理后值: isAssigned
						});

						return {
							// 保留原有ID（如果存在）
							ord_room_id: room.ord_room_id,
							ord_id: ordId,
							room_id: room.room_id,
							room_number: room.room_number,
							spec_name: room.spec_name,
							room_night_price: room.room_night_price,
							daily_prices: dailyPrices,
							check_in_time: new Date(room.check_in_time).getTime(),
							check_in_time_str: room.check_in_time_str,
							check_out_time: new Date(room.check_out_time).getTime(),
							check_out_time_str: room.check_out_time_str,
							create_time: currentTime,
							is_assigned: isAssigned // 使用处理后的is_assigned 值
						};
					});

					// 构建支付记录数据
					const paymentOrdersData = (event.paymentOrders || []).map(payment => ({
						ord_id: ordId,
						ord_payments_id: generateId(),
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: payment.pay_amount,
						pay_remark: payment.pay_remark || '',
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						operator_id: payment.operator_id || event.operater_id // 使用操作员ID
					}));

					// 检查房间时间冲突（只检查已分配的房间）
					for (const room of roomOrdersData) {
						// 如果房间未分配，跳过冲突检查
						if (room.is_assigned !== true) {
							console.log(`[updateOrder] 跳过未分配房间的冲突检查：房间 ${room.room_number} 未分配，无需检查时间冲突`);
							continue;
						}

						console.log(`[updateOrder] 检查已分配房间的时间冲突：房间 ${room.room_number} 的时间冲突`);

						const conflictCheck = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: room.room_id,
								ord_id: dbCmd.neq(ordId), // 排除当前订单
								'order_info.ord_status': dbCmd.neq('已取消'),
								// 排除未分配的订单（取消分房的订单不占用房间）
								is_assigned: dbCmd.nin([false, 'false', 0]),
								$or: [{
									check_in_time: dbCmd.lt(room.check_out_time),
									check_out_time: dbCmd.gt(room.check_in_time)
								}]
							})
							.end();

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log(`[updateOrder] 发现时间冲突，无法更新订单:`, conflictCheck.data);
							return {
								code: -1,
								message: `房间在该时间段已有订单，无法更新订单`
							};
						}

						console.log(`[updateOrder] 房间 ${room.room_number} 通过冲突检查`);
					}
					// 开始更新数据库
					try {
						console.log('开始事务更新订单，ord_id:', ordId);
						console.log('订单更新数据:', JSON.stringify(orderUpdateData, null, 2));

						// 1. 更新订单主表
						const updateResult = await db.collection('fangtai_ord').where({
							ord_id: ordId
						}).update(orderUpdateData);

						console.log('订单主表更新结果:', updateResult);

						// 2. 更新房间订单（智能匹配：先按ID匹配，再按房间+时间匹配）
						const existingRooms = originalRoomOrders.data || []
						const existingPays = originalPayments.data || []

						// 获取所有涉及的房间号
						const allRoomIds = new Set();
						existingRooms.forEach(r => r.room_id && allRoomIds.add(r.room_id));
						roomOrdersData.forEach(r => r.room_id && allRoomIds.add(r.room_id));

						const roomNumberMap = {};
						if (allRoomIds.size > 0) {
							const roomInfoQuery = await db.collection('hotel_room').where({
								room_id: dbCmd.in([...allRoomIds])
							}).field({
								room_id: true,
								room_number: true
							}).get();

							(roomInfoQuery.data || []).forEach(room => {
								roomNumberMap[room.room_id] = room.room_number;
							});
						}

						const matchedIds = new Set()

						// 建立ID索引
						const idIndex = new Map()
						existingRooms.forEach(r => {
							if (r.ord_room_id) idIndex.set(String(r.ord_room_id), r)
							if (r._id) idIndex.set(String(r._id), r)
						})

						// 建立房间+时间索引
						const keyIndex = new Map()
						existingRooms.forEach(r => {
							const k = `${r.room_id}__${r.check_in_time_str}__${r.check_out_time_str}`
							keyIndex.set(k, r)
						})

						for (const incoming of roomOrdersData) {
							// 先尝试按ID匹配
							const tryIds = [incoming.ord_room_id, incoming._id].filter(Boolean).map(String)
							let target = null
							for (const tid of tryIds) { if (idIndex.has(tid)) { target = idIndex.get(tid); break } }

							if (!target) {
								const k = `${incoming.room_id}__${incoming.check_in_time_str}__${incoming.check_out_time_str}`
								target = keyIndex.get(k) || null
							}

							if (target) {
								// 更新现有房间订单
								const updateDoc = {}
								const fields = ['room_id', 'room_number', 'spec_name', 'room_night_price', 'check_in_time', 'check_in_time_str', 'check_out_time', 'check_out_time_str', 'is_assigned']
								fields.forEach(f => {
									const ov = target[f]
									const nv = incoming[f]
									if ((typeof ov === 'object' ? JSON.stringify(ov) : ov) !== (typeof nv === 'object' ? JSON.stringify(nv) : nv)) {
										console.log(`[updateOrder] 房间订单 ${incoming.room_number} 字段 ${f} 发生变化:`, { 旧值: ov, 新值: nv });
										updateDoc[f] = nv
									}
								})

								// 特殊处理 daily_prices
								const normalizeDaily = (val) => {
									try {
										if (!val) return {}
										if (typeof val === 'string') return JSON.parse(val || '{}') || {}
										if (typeof val === 'object') return val || {}
										return {}
									} catch (e) { return {} }
								}

								const oldDaily = normalizeDaily(target.daily_prices)
								const newDaily = normalizeDaily(incoming.daily_prices)

								if (JSON.stringify(oldDaily) !== JSON.stringify(newDaily)) {
									updateDoc.daily_prices = newDaily
								}

								if (Object.keys(updateDoc).length > 0) {
									console.log(`[updateOrder] 房间订单 ${incoming.room_number} 需要更新字段:`, updateDoc);

									const hasDaily = Object.prototype.hasOwnProperty.call(updateDoc, 'daily_prices')
									const dailyValue = hasDaily ? updateDoc.daily_prices : null
									if (hasDaily) delete updateDoc.daily_prices

									// 更新其他字段
									updateDoc.update_time = currentTime
									console.log(`[updateOrder] 执行更新操作，_id: ${target._id}，更新内容:`, updateDoc);
									const updateResult = await db.collection('fangtai_ord_room').doc(target._id).update(updateDoc)
									console.log(`[updateOrder] 更新结果:`, updateResult);

									// 单独更新 daily_prices
									if (hasDaily) {
										try {
											await db.collection('fangtai_ord_room').doc(target._id).update({ daily_prices: dbCmd.remove() })
										} catch (e) { console.warn('清空旧daily_prices 失败（忽略）:', e) }
										await db.collection('fangtai_ord_room').doc(target._id).update({ daily_prices: dailyValue, update_time: currentTime })
									}
								}

								matchedIds.add(String(target._id))
							} else {
								// 新增房间订单
								const toAdd = { ...incoming }
								toAdd.ord_room_id = toAdd.ord_room_id || generateId()
								console.log(`[updateOrder] 新增房间订单 ${toAdd.room_number}，is_assigned:`, toAdd.is_assigned);
								await db.collection('fangtai_ord_room').add(toAdd)

								const addLabel = roomNumberMap[incoming.room_id] || incoming.room_id // 使用房间号，如果查不到就用room_id
								addedRoomSummaries.push(`${addLabel} ${incoming.check_in_time_str || ''}~${incoming.check_out_time_str || ''}`)
							}
						}

						// 删除不再存在的房间订单
						for (const old of existingRooms) {
							if (!matchedIds.has(String(old._id))) {
								const stillExists = roomOrdersData.some(n => {
									const sameId = (n.ord_room_id && String(n.ord_room_id) === String(old.ord_room_id)) || (n._id && String(n._id) === String(old._id))
									const sameKey = n.room_id === old.room_id && n.check_in_time_str === old.check_in_time_str && n.check_out_time_str === old.check_out_time_str
									return sameId || sameKey
								})

								if (!stillExists) {
									await db.collection('fangtai_ord_room').doc(old._id).remove()
									const delLabel = roomNumberMap[old.room_id] || old.room_id // 使用房间号，如果查不到就用room_id
									deletedRoomSummaries.push(`${delLabel} ${old.check_in_time_str || ''}~${old.check_out_time_str || ''}`)
								}
							}
						}

						// 3. 更新支付记录（智能匹配：按支付ID匹配）
						const payIdIndex = new Map()
						existingPays.forEach(p => { if (p.ord_payments_id) payIdIndex.set(String(p.ord_payments_id), p) })

						const matchedPayIds = new Set()

						for (const incoming of (event.paymentOrders || [])) {
							const pid = incoming.ord_payments_id && String(incoming.ord_payments_id)
							if (pid && payIdIndex.has(pid)) {
								const target = payIdIndex.get(pid)
								const updateDoc = {};
								['pay_action', 'pay_type', 'pay_amount', 'pay_remark'].forEach(f => {
									if (incoming[f] != null && incoming[f] !== target[f]) updateDoc[f] = incoming[f]
								})

								if (Object.keys(updateDoc).length > 0) {
									updateDoc.update_time = currentTime
									await db.collection('fangtai_ord_payments').doc(target._id).update(updateDoc)
								}

								matchedPayIds.add(String(target._id))
							} else {
								// 新增支付记录
								const toAdd = {
									ord_id: ordId,
									ord_payments_id: generateId(),
									pay_action: incoming.pay_action,
									pay_type: incoming.pay_type,
									pay_amount: parseFloat(incoming.pay_amount) || 0,
									pay_remark: incoming.pay_remark || '',
									pay_time: currentTime,
									pay_time_str: currentTimeStr,
									operator_id: incoming.operator_id || event.operater_id // 使用操作员ID
								}
								await db.collection('fangtai_ord_payments').add(toAdd)
								addedPaymentSummaries.push(`${toAdd.pay_action}(${toAdd.pay_type}) 金额${toAdd.pay_amount}${toAdd.pay_remark ? ' 备注:' + toAdd.pay_remark : ''}`)
							}
						}

						// 删除不再存在的支付记录
						for (const old of existingPays) {
							if (!matchedPayIds.has(String(old._id))) {
								await db.collection('fangtai_ord_payments').doc(old._id).remove()
								deletedPaymentSummaries.push(`${old.pay_action}(${old.pay_type}) 金额${old.pay_amount}${old.pay_remark ? ' 备注:' + old.pay_remark : ''}`)
							}
						}

						// 4. 重新计算订单总价（基于更新后的房间订单）
						const updatedRoomsData = await db.collection('fangtai_ord_room').where({ ord_id: ordId }).get();
						let recalculatedTotalPrice = 0;

						(updatedRoomsData.data || []).forEach(room => {
							if (room.daily_prices && typeof room.daily_prices === 'object') {
								const dailySum = Object.values(room.daily_prices).reduce((sum, price) => sum + (parseFloat(price) || 0), 0);
								recalculatedTotalPrice += dailySum;
							} else {
								recalculatedTotalPrice += parseFloat(room.room_night_price) || 0;
							}
						});

						// 如果总价发生变化，更新订单主表
						if (recalculatedTotalPrice !== originalOrder.total_price) {
							await db.collection('fangtai_ord').where({ ord_id: ordId }).update({
								total_price: recalculatedTotalPrice,
								update_time: currentTime
							});
							changes.push(`订单金额从"${originalOrder.total_price}元"修改为"${recalculatedTotalPrice.toFixed(2)}元"`);
						}

						// 5. 补充房间和支付的变更摘要到changes
						if (addedRoomSummaries.length > 0) changes.push(`新增房间订单${addedRoomSummaries.length}间：${addedRoomSummaries.join('；')}`)
						if (deletedRoomSummaries.length > 0) changes.push(`删除房间订单${deletedRoomSummaries.length}间：${deletedRoomSummaries.join('；')}`)
						if (addedPaymentSummaries.length > 0) changes.push(`新增支付记录${addedPaymentSummaries.length}条：${addedPaymentSummaries.join('；')}`)
						if (deletedPaymentSummaries.length > 0) changes.push(`删除支付记录${deletedPaymentSummaries.length}条：${deletedPaymentSummaries.join('；')}`)

						const logDesc = changes.length > 0
							? `更新订单，变更内容：${changes.join('；')}`
							: `更新订单，无实质性变更`;
						// 记录订单日志
						const operaterId = event.operater_id;
						const logAccountId = event.account_id || operaterId;
						const logAccountType = event.account_type || 'hotel_operater';

						if (!logAccountId) {
							console.warn('updateOrder 缺少账号ID，无法记录日志');
						}

						// 获取更新后的数据用于日志
						try {
							const afterOrderData = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
							const afterRoomsData = await db.collection('fangtai_ord_room').where({ ord_id: ordId }).get()
							const afterPaysData = await db.collection('fangtai_ord_payments').where({ ord_id: ordId }).get()

							const detailForLogs = {
								before: {
									order: originalOrder,
									rooms: originalRoomOrders.data || [],
									payments: originalPayments.data || []
								},
								after: {
									order: (afterOrderData.data || [])[0] || null,
									rooms: afterRoomsData.data || [],
									payments: afterPaysData.data || []
								},
								remark: logDesc
							};

							// 记录订单日志
							await addFangtaiOrderLog(
								db,
								ordId,
								'更新订单',
								logDesc,
								logAccountId,
								logAccountType,
								detailForLogs
							);

							// 记录操作员日志
							const logsTimeStr = currentTimeStr
							await db.collection('hotel_operater_logs').add({
								logs_id: generateId(),
								logs_time: currentTime,
								logs_time_str: logsTimeStr,
								operater_id: operaterId,
								hotel_id: (originalOrder && originalOrder.hotel_id) || '', // 使用酒店ID
								action: '更新订单',
								detail: detailForLogs
							})
						} catch (logErr) { console.warn('updateOrder 日志记录失败（忽略）:', logErr) }

						// 重新计算订单支付汇总
						try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(updateOrder):', e) }

						// 返回成功结果
						return {
							code: 0,
							message: '订单更新成功',
							data: {
								ord_id: ordId
							}
						};

					} catch (e) {
						console.error('更新订单失败:', e);
						return {
							code: -2,
							message: '更新订单失败: ' + e.message
						};
					}

				} catch (e) {
					console.error('更新订单失败:', e);
					return {
						code: -2,
						message: '更新订单失败: ' + e.message
					};
				}



			case 'checkInOrder':
				// 办理入住
				if (!event.ord_id || !event.operater_id) {
					return {
						code: -1,
						message: '缺少必要参数'
					}
				}

				try {
					const ordId = event.ord_id;
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// 获取原始订单数据
					const originalOrderData = await db.collection('fangtai_ord').where({
						ord_id: ordId
					}).get();

					if (!originalOrderData.data || originalOrderData.data.length === 0) {
						return {
							code: -1,
							message: '订单不存在'
						};
					}

					const originalOrder = originalOrderData.data[0];
					const mainOrderStatusForCheckIn = originalOrder.ord_status || '';

					// 验证订单状态（只有待入住、部分入住的订单才能办理入住）
					if (!['待入住', '部分入住'].includes(mainOrderStatusForCheckIn)) {
						console.warn('订单状态不符合办理入住条件，当前状态为已入住或已退房或已取消，无法办理入住。订单详情:', mainOrderStatusForCheckIn)
					}

					// 获取原始房间订单
					const originalRoomOrders = await db.collection('fangtai_ord_room').where({
						ord_id: ordId
					}).get();

					if (!originalRoomOrders.data || originalRoomOrders.data.length === 0) {
						return {
							code: -1,
							message: '未找到房间订单'
						};
					}

					// 获取原始支付记录
					const originalPayments = await db.collection('fangtai_ord_payments').where({
						ord_id: ordId
					}).get();

					// 生成唯一ID函数
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					// 构建支付记录数据（过滤掉无效的支付记录）
					const validPayments = event.paymentOrders.filter(payment =>
						payment.pay_action && payment.pay_type && payment.pay_amount
					);

					// 区分已存在的收款记录和新增的收款记录
					// 已存在的记录（有 ord_payments_id 的）：不应该再次插入
					// 新增的记录（没有 ord_payments_id 的）：才需要插入
					const newPayments = validPayments.filter(payment => !payment.ord_payments_id);

					const paymentOrdersData = newPayments.map(payment => ({
						ord_id: ordId,
						ord_payments_id: generateId(),
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: parseFloat(payment.pay_amount),
						pay_remark: payment.pay_remark || '',
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						operator_id: payment.operator_id || event.operater_id, // 使用操作员ID
						hotel_id: originalOrder.hotel_id // 添加酒店ID
					}));

					try {
						console.log('开始办理入住，ord_id:', ordId);

						// 1. 更新房间订单状态为已入住
						// 如果前端传了selected_ord_room_ids，只更新选中的房间；否则更新所有房间
						const selectedIds = (event.selected_ord_room_ids || []).map(String)
						const roomsToUpdate = selectedIds.length > 0
							? originalRoomOrders.data.filter(r => selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id)))
							: originalRoomOrders.data

						console.log('checkIn 选中的房间IDs:', selectedIds, 'roomsToUpdate数量:', roomsToUpdate.length) // 调试日志：输出选中的房间

						// 验证房间状态（只有已预订的房间才能办理入住）
						const invalidCheckInRooms = roomsToUpdate.filter(r => {
							const status = (r.room_status || '').trim()
							if (!status) return false
							return status !== '已预订'
						})

						if (invalidCheckInRooms.length > 0) {
							return { code: -1, message: '只有已预订状态的房间才能办理入住' }
						}

						for (const roomOrder of roomsToUpdate) {
							// 使用ord_room_id或_id来定位房间订单
							const roomIdentifier = roomOrder.ord_room_id || roomOrder._id
							if (!roomIdentifier) {
								console.warn('跳过无效的房间订单（缺少房间订单ID）:', roomOrder)
								continue
							}

							await db.collection('fangtai_ord_room').where({
								$or: [
									{ ord_room_id: roomIdentifier },
									{ _id: roomIdentifier }
								]
							}).update({
								room_status: '已入住',
								// 记录实际入住时间
								actual_check_in_time: currentTime.getTime(),
								actual_check_in_time_str: currentTimeStr,
								update_time: currentTime
							})
						}

						// 2. 只插入新增的支付记录（不删除已存在的记录）
						if (paymentOrdersData.length > 0) {
							for (const paymentOrder of paymentOrdersData) {
								await db.collection('fangtai_ord_payments').add(paymentOrder);
							}
						}

						// 3. 更新订单主表状态（根据房间入住情况判断订单状态）
						const latestRoomsAfterCheckIn = await db.collection('fangtai_ord_room')
							.where({ ord_id: ordId }).get();

						const totalRoomsCount = latestRoomsAfterCheckIn.data.length; // 总房间数
						const checkedInCount = latestRoomsAfterCheckIn.data.filter(r => !!r.actual_check_in_time).length; // 已入住房间数

						let newOrderStatus = '待入住'; // 默认状态为待入住

						if (checkedInCount === 0) {
							newOrderStatus = '待入住';
						} else if (checkedInCount < totalRoomsCount) {
							newOrderStatus = '部分入住';
						} else {
							newOrderStatus = '已入住';
						}

						await db.collection('fangtai_ord').where({ ord_id: ordId }).update({ ord_status: newOrderStatus, update_time: currentTime });

						// 重新计算订单支付汇总
						try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(checkIn): ', e) }

						// 4. 记录操作日志
						const paymentDesc = paymentOrdersData.length > 0
							? `，新增${paymentOrdersData.length}条支付记录（${paymentOrdersData.map(p => `${p.pay_action}(${p.pay_type}) ${p.pay_amount}元`).join('；')})`
							: '';

						const logDesc = `办理入住成功，共${roomsToUpdate.length}间房${paymentDesc}`;

						// 获取房间号信息（用于日志）
						const roomIds = roomsToUpdate.map(r => r.room_id);
						const roomInfoQuery = await db.collection('hotel_room').where({
							room_id: db.command.in(roomIds)
						}).field({
							room_id: true,
							room_number: true
						}).get();

						const roomInfoMap = {};
						(roomInfoQuery.data || []).forEach(room => {
							roomInfoMap[room.room_id] = room.room_number;
						});

						// 构建日志详情（记录变更前后的状态）
						const beforeRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // 使用房间号，如果查不到就用room_id
							room_status: r.room_status,
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}));

						const afterRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // 使用房间号，如果查不到就用room_id
							room_status: '已入住',
							actual_check_in_time_str: currentTimeStr,
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}));

						const beforeDetail = {};
						const afterDetail = {};

						if (originalOrder.ord_status !== newOrderStatus) {
							beforeDetail.order_status = originalOrder.ord_status || '';
							afterDetail.order_status = newOrderStatus;
						}

						if (beforeRooms.length > 0) {
							beforeDetail.rooms = beforeRooms;
							afterDetail.rooms = afterRooms;
						}

						// 记录支付记录的变更（before 和 after）
						if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
							// before: 原有的支付记录
							beforeDetail.payment_orders = originalPayments.data.map(p => ({
								ord_payments_id: p.ord_payments_id,
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount,
								pay_remark: p.pay_remark || ''
							}));
						}

						if (paymentOrdersData.length > 0) {
							// after: 原有的 + 新增的支付记录
							const allPaymentsAfter = [
								...((originalPayments && originalPayments.data) || []),
								...paymentOrdersData
							];
							afterDetail.payment_orders = allPaymentsAfter.map(p => ({
								ord_payments_id: p.ord_payments_id,
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount,
								pay_remark: p.pay_remark || ''
							}));

							// 额外标记新增的支付记录
							afterDetail.payments_added = paymentOrdersData.map(p => ({
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount,
								pay_remark: p.pay_remark || ''
							}));
						} else if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
							// 如果没有新增，after 和 before 一样
							afterDetail.payment_orders = beforeDetail.payment_orders;
						}

						const detailForLogs = {
							before: beforeDetail,
							after: afterDetail,
							remark: logDesc
						};

						// 记录订单日志
						const accountIdForLogCheckIn = event.account_id || event.operater_id || '';
						const accountTypeForLogCheckIn = event.account_type || 'hotel_operater';

						// 记录订单日志
						await addFangtaiOrderLog(
							db,
							ordId,
							'办理入住',
							logDesc,
							accountIdForLogCheckIn,
							accountTypeForLogCheckIn,
							detailForLogs
						);

						// 记录操作员日志
						try {
							await addOperaterLog(
								db,
								(event.operater_id || ''),
								originalOrder.hotel_id,
								'办理入住',
								{
									ord_id: ordId,
									tenant_name: originalOrder.tenant_name || '',
									room_count: roomsToUpdate.length,
									payment_count: paymentOrdersData.length,
									new_order_status: newOrderStatus,
									before: beforeDetail,
									after: afterDetail,
									remark: logDesc
								}
							);
						} catch (logErr) {
							console.warn('[checkInOrder] 操作员日志记录失败（不影响主流程）:', logErr);
						}

						return {
							code: 0,
							message: '办理入住成功',
							data: {
								ord_id: ordId,
								payment_count: paymentOrdersData.length
							}
						};

					} catch (e) {
						console.error('办理入住失败:', e);
						return {
							code: -2,
							message: '办理入住失败: ' + e.message
						};
					}

				} catch (e) {
					console.error('办理入住失败:', e);
					return {
						code: -2,
						message: '办理入住失败: ' + e.message
					};
				}


			case 'checkOutOrder':
				// 办理退房
				if (!event.ord_id || !event.paymentOrders) {
					return {
						code: -1,
						message: '缺少必要参数'
					};
				}

				try {
					const ordId = event.ord_id;
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// 获取原始订单数据
					const originalOrderData = await db.collection('fangtai_ord').where({
						ord_id: ordId
					}).get();

					if (originalOrderData.data.length === 0) {
						return {
							code: -1,
							message: '订单不存在'
						};
					}

					const originalOrder = originalOrderData.data[0];
					const mainOrderStatus = originalOrder.ord_status || '';

					// 验证订单状态（只有已入住、部分退房的订单才能办理退房）
					if (!['已入住', '部分退房'].includes(mainOrderStatus)) {
						console.warn('订单状态不符合办理退房条件，当前状态为待入住或已退房或已取消，无法办理退房。订单详情:', mainOrderStatus);
					}

					// 获取原始房间订单
					const originalRoomOrders = await db.collection('fangtai_ord_room').where({
						ord_id: ordId
					}).get();

					console.log('获取到的房间订单数据:', originalRoomOrders.data);

					// 过滤掉无效的房间订单（没有room_id的）
					const validRoomOrders = originalRoomOrders.data.filter(roomOrder => {
						if (!roomOrder.room_id) {
							console.warn('跳过无room_id的房间订单，忽略:', roomOrder);
							return false;
						}
						return true;
					});

					console.log('过滤后有效的房间订单数量:', validRoomOrders.length);

					if (validRoomOrders.length === 0) {
						return {
							code: -1,
							message: '未找到有效的房间订单'
						};
					}

					// 获取原始支付记录
					const originalPayments = await db.collection('fangtai_ord_payments').where({
						ord_id: ordId
					}).get();

					// 生成唯一ID函数
					const generateId = () => {
						return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
					};

					// 构建支付记录数据（过滤掉无效的支付记录）
					const validPayments = event.paymentOrders.filter(payment => {
						return payment.pay_action && payment.pay_amount && payment.pay_type;
					});

					// 区分已存在的收款记录和新增的收款记录
					// 已存在的记录（有 ord_payments_id 的）：不应该再次插入
					// 新增的记录（没有 ord_payments_id 的）：才需要插入
					const newPayments = validPayments.filter(payment => !payment.ord_payments_id);

					const paymentOrdersData = newPayments.map(payment => ({
						ord_payments_id: generateId(),
						ord_id: ordId,
						pay_action: payment.pay_action,
						pay_amount: payment.pay_amount,
						pay_type: payment.pay_type,
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						pay_remark: payment.pay_remark || '',
						operator_id: payment.operator_id || event.operater_id, // 使用操作员ID
						hotel_id: originalOrder.hotel_id // 添加酒店ID
					}));

					try {
						console.log('开始办理退房，ord_id:', ordId);

						// 1. 更新房间订单状态为已退房
						// 如果前端传了selected_ord_room_ids，只更新选中的房间；否则更新所有房间
						const selectedIds = (event.selected_ord_room_ids || []).map(String)
						const roomsToUpdate = selectedIds.length > 0
							? validRoomOrders.filter(r => selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id)))
							: validRoomOrders

						// 验证选中的房间是否都是已入住状态
						const invalidSelected = roomsToUpdate.filter(r => r.room_status !== '已入住')
						if (invalidSelected.length > 0) {
							return { code: -1, message: '只有已入住状态的房间才能办理退房' }
						}

						for (const roomOrder of roomsToUpdate) {
							console.log('处理房间订单:', roomOrder);
							console.log('roomOrder.room_id:', roomOrder.room_id);
							console.log('roomOrder.ord_room_id:', roomOrder.ord_room_id);
							console.log('roomOrder._id:', roomOrder._id);

							// 使用ord_room_id或_id来定位房间订单
							const roomIdentifier = roomOrder.ord_room_id || roomOrder._id;
							if (!roomIdentifier) {
								console.warn('跳过无效的房间订单（缺少标识符）:', roomOrder);
								continue;
							}

							console.log('更新房间订单，使用标识符room_id:', roomOrder.room_id, 'roomIdentifier:', roomIdentifier);

							try {
								// 更新房间订单表
								const updateRoomResult = await db.collection('fangtai_ord_room')
									.where({
										$or: [
											{ ord_room_id: roomIdentifier },
											{ _id: roomIdentifier }
										]
									})
									.update({
										actual_check_out_time: currentTime.getTime(),
										actual_check_out_time_str: currentTimeStr,
										room_status: '已退房',
										update_time: currentTime
									});

								console.log('fangtai_ord_room更新结果:', updateRoomResult);

								// 更新酒店房间表状态为脏房（办理退房后需要清扫）
								const updateHotelRoomResult = await db.collection('hotel_room')
									.where({
										room_id: roomOrder.room_id
									})
									.update({
										room_status: '脏房'
									});

								console.log('hotel_room更新结果（已设置为脏房）:', updateHotelRoomResult);

							} catch (updateError) {
								console.error('更新房间订单或酒店房间状态失败:', updateError);
								console.error('roomOrder: ', JSON.stringify(roomOrder));
								throw updateError;
							}
						}

						// 2. 更新订单主表状态（根据房间退房情况判断订单状态）
						const latestRoomsAfterCheckOut = await db.collection('fangtai_ord_room')
							.where({ ord_id: ordId }).get();

						const totalRooms = latestRoomsAfterCheckOut.data.length;
						const checkedInRooms = latestRoomsAfterCheckOut.data.filter(r => r.room_status === '已入住').length; // 已入住房间数
						const checkedOutRooms = latestRoomsAfterCheckOut.data.filter(r => r.room_status === '已退房').length; // 已退房房间数

						let finalOrderStatus = '待入住'; // 默认待入住状态

						if (totalRooms > 0 && checkedOutRooms === totalRooms) {
							// 所有房间都已退房
							finalOrderStatus = '已退房';
						} else if (totalRooms > 0 && checkedInRooms === totalRooms) {
							// 所有房间都已入住
							finalOrderStatus = '已入住';
						} else if (checkedInRooms > 0 || checkedOutRooms > 0) {
							// 部分房间已入住或已退房
							finalOrderStatus = '部分退房';
						}

						await db.collection('fangtai_ord').where({ ord_id: ordId }).update({
							ord_status: finalOrderStatus,
							update_time: currentTime
						});

						// 3. 插入新的支付记录
						if (paymentOrdersData.length > 0) {
							await db.collection('fangtai_ord_payments').add(paymentOrdersData);
						}

						// 重新计算订单支付汇总
						try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(checkOut):', e) }

						// 4. 记录操作日志
						const operaterId = event.operater_id;
						const paymentDesc = paymentOrdersData.length > 0
							? `，新增${paymentOrdersData.length}条支付记录（${paymentOrdersData.map(p =>
								`${p.pay_action}(${p.pay_type}) ${p.pay_amount}元${p.pay_remark ? `，备注：${p.pay_remark}` : ''}`
							).join('；')})`
							: '';

						const logDesc = `办理退房成功，共${roomsToUpdate.length}间房${paymentDesc}`;

						const accountIdForLogCheckOut = event.account_id || event.operater_id || ''
						const accountTypeForLogCheckOut = event.account_type || 'hotel_operater'

						const originalOrderRow = originalOrderData.data[0] || {};

						// 获取房间号信息（用于日志）
						const roomIds = roomsToUpdate.map(r => r.room_id);
						const roomInfoQuery = await db.collection('hotel_room').where({
							room_id: db.command.in(roomIds)
						}).field({
							room_id: true,
							room_number: true
						}).get();

						const roomInfoMap = {};
						(roomInfoQuery.data || []).forEach(room => {
							roomInfoMap[room.room_id] = room.room_number;
						});

						// 构建日志详情（记录变更前后的状态）
						const beforeRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // 使用房间号，如果查不到就用room_id
							room_status: r.room_status,
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}));

						const afterRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // 使用房间号，如果查不到就用room_id
							room_status: '已退房',
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: currentTimeStr
						}));

						const beforeDetail = {};
						const afterDetail = {};

						if (originalOrderRow.ord_status !== finalOrderStatus) {
							beforeDetail.order_status = originalOrderRow.ord_status || '';
							afterDetail.order_status = finalOrderStatus;
						}

						if (beforeRooms.length > 0) {
							beforeDetail.rooms = beforeRooms;
							afterDetail.rooms = afterRooms;
						}

						// 记录支付记录的变更（before 和 after）
						if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
							// before: 原有的支付记录
							beforeDetail.payment_orders = originalPayments.data.map(p => ({
								ord_payments_id: p.ord_payments_id,
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount,
								pay_remark: p.pay_remark || ''
							}));
						}

						if (paymentOrdersData.length > 0) {
							// after: 原有的 + 新增的支付记录
							const allPaymentsAfter = [
								...((originalPayments && originalPayments.data) || []),
								...paymentOrdersData
							];
							afterDetail.payment_orders = allPaymentsAfter.map(p => ({
								ord_payments_id: p.ord_payments_id,
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount,
								pay_remark: p.pay_remark || ''
							}));

							// 额外标记新增的支付记录
							afterDetail.payments_added = paymentOrdersData.map(p => ({
								pay_action: p.pay_action,
								pay_type: p.pay_type,
								pay_amount: p.pay_amount,
								pay_remark: p.pay_remark || ''
							}));
						} else if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
							// 如果没有新增，after 和 before 一样
							afterDetail.payment_orders = beforeDetail.payment_orders;
						}

						const detailForLogs = {
							before: beforeDetail,
							after: afterDetail,
							remark: logDesc
						};

						await addFangtaiOrderLog(db, ordId, '办理退房', logDesc, accountIdForLogCheckOut, accountTypeForLogCheckOut, detailForLogs);

						// 记录操作员日志
						try {
							await addOperaterLog(
								db,
								operaterId,
								originalOrderRow.hotel_id,
								'办理退房',
								{
									ord_id: ordId,
									tenant_name: originalOrderRow.tenant_name || '',
									room_count: roomsToUpdate.length,
									payment_count: paymentOrdersData.length,
									new_order_status: finalOrderStatus,
									before: beforeDetail,
									after: afterDetail,
									remark: logDesc
								}
							);
						} catch (logErr) {
							console.warn('[checkOutOrder] 操作员日志记录失败（不影响主流程）:', logErr);
						}

						return {
							code: 0,
							message: '办理退房成功',
							data: {
								ord_id: ordId,
								payment_count: paymentOrdersData.length
							}
						};

					} catch (e) {
						console.error('办理退房失败:', e);
						return {
							code: -1,
							message: '办理退房失败: ' + e.message
						};
					}

				} catch (e) {
					console.error('办理退房失败（外层）:', e);
					return {
						code: -1,
						message: '办理退房失败: ' + e.message
					};
				}

			case 'cancelCheckIn':
				// 取消入住
				if (!event.ord_id) {
					return { code: -1, message: '缺少必要参数' }
				}

				try {
					const ordId = String(event.ord_id)
					const selectedIds = (event.selected_ord_room_ids || []).map(String)

					if (selectedIds.length === 0) {
						return { code: -1, message: '请选择要取消入住的房间' }
					}

					// 获取原始订单数据
					const originalOrderData = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
					if (!originalOrderData.data || originalOrderData.data.length === 0) {
						return { code: -1, message: '订单不存在' };
					}
					const originalOrder = originalOrderData.data[0];

					// 获取原始房间订单
					const originalRoomOrders = await db.collection('fangtai_ord_room').where({ ord_id: ordId }).get()
					const roomsToUpdate = originalRoomOrders.data.filter(r =>
						selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id))
					)

					if (roomsToUpdate.length === 0) {
						return { code: -1, message: '未找到要取消入住的房间' }
					}

					// 获取原始支付记录
					const originalPayments = await db.collection('fangtai_ord_payments').where({ ord_id: ordId }).get();

					const now = new Date()
					const currentTimeStr = toCNTimeStr(now)

					// 生成唯一ID函数
					const generateId = () => {
						return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
					};

					// 处理收款记录（如果前端传了 paymentOrders）
					let paymentOrdersData = [];
					if (event.paymentOrders && Array.isArray(event.paymentOrders)) {
						const validPayments = event.paymentOrders.filter(payment =>
							payment.pay_action && payment.pay_type && payment.pay_amount
						);

						// 区分已存在的收款记录和新增的收款记录
						const newPayments = validPayments.filter(payment => !payment.ord_payments_id);

						paymentOrdersData = newPayments.map(payment => ({
							ord_payments_id: generateId(),
							ord_id: ordId,
							pay_action: payment.pay_action,
							pay_type: payment.pay_type,
							pay_amount: parseFloat(payment.pay_amount),
							pay_remark: payment.pay_remark || '',
							pay_time: now,
							pay_time_str: currentTimeStr,
							operator_id: payment.operator_id || event.operater_id,
							hotel_id: originalOrder.hotel_id
						}));
					}

					// 更新房间状态为已预订（取消入住）
					for (const room of roomsToUpdate) {
						const key = room.ord_room_id || room._id
						await db.collection('fangtai_ord_room').where({
							$or: [{ ord_room_id: key }, { _id: key }]
						}).update({
							room_status: '已预订', // 取消入住后实际退回到已预订状态
							actual_check_in_time: null,
							actual_check_in_time_str: '',
							update_time: now
						})
					}

					// 插入新增的支付记录
					if (paymentOrdersData.length > 0) {
						for (const paymentOrder of paymentOrdersData) {
							await db.collection('fangtai_ord_payments').add(paymentOrder);
						}
					}

					// 重新计算订单状态
					const latest = await db.collection('fangtai_ord_room').where({ ord_id: ordId }).get()
					const total = latest.data.length
					const checkedIn = latest.data.filter(r => !!r.actual_check_in_time && (!r.actual_check_out_time)).length

					let newStatus = '待入住'
					if (checkedIn === 0) newStatus = '待入住'
					else if (checkedIn < total) newStatus = '部分入住'
					else newStatus = '已入住'

					await db.collection('fangtai_ord').where({ ord_id: ordId }).update({
						ord_status: newStatus,
						update_time: now
					})

					// 重新计算订单支付汇总
					try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(cancelCheckIn):', e) }

					// 记录操作日志
					const paymentDesc = paymentOrdersData.length > 0
						? `，新增${paymentOrdersData.length}条支付记录（${paymentOrdersData.map(p => `${p.pay_action}(${p.pay_type}) ${p.pay_amount}元`).join('；')})`
						: '';
					const logDescCancelIn = `取消入住成功，共${roomsToUpdate.length}间房恢复到已预订状态${paymentDesc}`

					const ordBeforeRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
					const originalCancelInOrder = (ordBeforeRes.data && ordBeforeRes.data[0]) || null

					const beforeCancelIn = {}
					const afterCancelIn = {}

					if (originalCancelInOrder && originalCancelInOrder.ord_status !== newStatus) {
						beforeCancelIn.order_status = originalCancelInOrder.ord_status || ''
						afterCancelIn.order_status = newStatus
					}

					// 记录支付记录的变更（before 和 after）
					if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
						// before: 原有的支付记录
						beforeCancelIn.payment_orders = originalPayments.data.map(p => ({
							ord_payments_id: p.ord_payments_id,
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: p.pay_amount,
							pay_remark: p.pay_remark || ''
						}));
					}

					if (paymentOrdersData.length > 0) {
						// after: 原有的 + 新增的支付记录
						const allPaymentsAfter = [
							...((originalPayments && originalPayments.data) || []),
							...paymentOrdersData
						];
						afterCancelIn.payment_orders = allPaymentsAfter.map(p => ({
							ord_payments_id: p.ord_payments_id,
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: p.pay_amount,
							pay_remark: p.pay_remark || ''
						}));

						// 额外标记新增的支付记录
						afterCancelIn.payments_added = paymentOrdersData.map(p => ({
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: p.pay_amount,
							pay_remark: p.pay_remark || ''
						}));
					} else if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
						// 如果没有新增，after 和 before 一样
						afterCancelIn.payment_orders = beforeCancelIn.payment_orders;
					}

					if (roomsToUpdate.length > 0) {
						const roomIdsForLog = Array.from(new Set(roomsToUpdate.map(r => r.room_id).filter(Boolean)))
						const roomNumberMap = {}

						if (roomIdsForLog.length > 0) {
							const roomInfoRes = await db.collection('hotel_room').where({
								room_id: dbCmd.in(roomIdsForLog)
							}).field({
								room_id: true,
								room_number: true
							}).get();

							(roomInfoRes.data || []).forEach(it => {
								roomNumberMap[it.room_id] = it.room_number || ''
							})
						}

						beforeCancelIn.rooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: r.room_number || roomNumberMap[r.room_id],
							room_status: r.room_status,
							actual_check_in_time_str: r.actual_check_in_time_str || ''
						}))

						afterCancelIn.rooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: r.room_number || roomNumberMap[r.room_id],
							room_status: '已预订',
							actual_check_in_time_str: ''
						}))
					}

					const accountIdForLog = event.account_id || event.operater_id || 'system'
					const accountTypeForLog = event.account_type || 'hotel_operater'

					const detailCancelIn = {
						before: beforeCancelIn,
						after: afterCancelIn,
						remark: logDescCancelIn
					}

					await addFangtaiOrderLog(db, ordId, '取消入住', logDescCancelIn, accountIdForLog, accountTypeForLog, detailCancelIn)

					// 记录操作员日志
					try {
						const ordRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
						if (ordRes.data && ordRes.data.length > 0) {
							await addOperaterLog(
								db,
								event.operater_id || 'system',
								ordRes.data[0].hotel_id,
								'取消入住',
								{
									operation_type: 'cancel_check_in',
									ord_id: ordId,
									tenant_name: ordRes.data[0].tenant_name || '',
									room_count: roomsToUpdate.length,
									new_order_status: newStatus,
									before: beforeCancelIn,
									after: afterCancelIn,
									remark: logDescCancelIn
								}
							);
						}
					} catch (logErr) {
						console.warn('[cancelCheckIn] 操作员日志记录失败（不影响主流程）:', logErr);
					}

					return { code: 0, message: '取消入住成功' }

				} catch (e) {
					console.error('取消入住失败:', e)
					return { code: -2, message: '取消入住失败: ' + e.message }
				}

			case 'cancelCheckOut':
				// 取消退房
				if (!event.ord_id) {
					return { code: -1, message: '缺少必要参数' }
				}

				try {
					const ordId = String(event.ord_id)
					const selectedIds = (event.selected_ord_room_ids || []).map(String)

					if (selectedIds.length === 0) {
						return { code: -1, message: '请选择要取消退房的房间' }
					}

					// 获取原始订单数据
					const originalOrderData = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
					if (!originalOrderData.data || originalOrderData.data.length === 0) {
						return { code: -1, message: '订单不存在' };
					}
					const originalOrder = originalOrderData.data[0];

					// 获取原始房间订单
					const originalRoomOrders = await db.collection('fangtai_ord_room').where({ ord_id: ordId }).get()
					const roomsToUpdate = originalRoomOrders.data.filter(r =>
						selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id))
					)

					if (roomsToUpdate.length === 0) {
						return { code: -1, message: '未找到要取消退房的房间' }
					}

					// 获取原始支付记录
					const originalPayments = await db.collection('fangtai_ord_payments').where({ ord_id: ordId }).get();

					const now = new Date()
					const currentTimeStr = toCNTimeStr(now)

					// 生成唯一ID函数
					const generateId = () => {
						return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
					};

					// 处理收款记录（如果前端传了 paymentOrders）
					let paymentOrdersData = [];
					if (event.paymentOrders && Array.isArray(event.paymentOrders)) {
						const validPayments = event.paymentOrders.filter(payment =>
							payment.pay_action && payment.pay_type && payment.pay_amount
						);

						// 区分已存在的收款记录和新增的收款记录
						const newPayments = validPayments.filter(payment => !payment.ord_payments_id);

						paymentOrdersData = newPayments.map(payment => ({
							ord_payments_id: generateId(),
							ord_id: ordId,
							pay_action: payment.pay_action,
							pay_type: payment.pay_type,
							pay_amount: parseFloat(payment.pay_amount),
							pay_remark: payment.pay_remark || '',
							pay_time: now,
							pay_time_str: currentTimeStr,
							operator_id: payment.operator_id || event.operater_id,
							hotel_id: originalOrder.hotel_id
						}));
					}

					// 更新房间状态为已入住（取消退房）
					for (const room of roomsToUpdate) {
						const key = room.ord_room_id || room._id
						await db.collection('fangtai_ord_room').where({
							$or: [{ ord_room_id: key }, { _id: key }]
						}).update({
							room_status: '已入住', // 取消退房后恢复到已入住状态，保留入住时间
							actual_check_out_time: null,
							actual_check_out_time_str: '',
							update_time: now
						})
					}

					// 插入新增的支付记录
					if (paymentOrdersData.length > 0) {
						for (const paymentOrder of paymentOrdersData) {
							await db.collection('fangtai_ord_payments').add(paymentOrder);
						}
					}

					// 重新计算订单状态
					const latest = await db.collection('fangtai_ord_room').where({ ord_id: ordId }).get()
					const total = latest.data.length
					const stillOccupying = latest.data.filter(r => r.actual_check_in_time && !r.actual_check_out_time).length

					let finalOrderStatus = '已退房'
					if (stillOccupying > 0 && stillOccupying < total) finalOrderStatus = '部分退房'
					else if (stillOccupying > 0) finalOrderStatus = '已入住'
					else finalOrderStatus = '已退房'

					await db.collection('fangtai_ord').where({ ord_id: ordId }).update({
						ord_status: finalOrderStatus,
						update_time: now
					})

					// 重新计算订单支付汇总
					try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(cancelCheckOut):', e) }

					// 记录操作日志
					const paymentDesc = paymentOrdersData.length > 0
						? `，新增${paymentOrdersData.length}条支付记录（${paymentOrdersData.map(p => `${p.pay_action}(${p.pay_type}) ${p.pay_amount}元`).join('；')})`
						: '';
					const logDescCancelOut = `取消退房成功，共${roomsToUpdate.length}间房恢复到已入住状态${paymentDesc}`

					const ordBeforeRes2 = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
					const originalCancelOutOrder = (ordBeforeRes2.data && ordBeforeRes2.data[0]) || null

					const beforeCancelOut = {}
					const afterCancelOut = {}

					if (originalCancelOutOrder && originalCancelOutOrder.ord_status !== finalOrderStatus) {
						beforeCancelOut.order_status = originalCancelOutOrder.ord_status || ''
						afterCancelOut.order_status = finalOrderStatus
					}

					// 记录支付记录的变更（before 和 after）
					if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
						// before: 原有的支付记录
						beforeCancelOut.payment_orders = originalPayments.data.map(p => ({
							ord_payments_id: p.ord_payments_id,
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: p.pay_amount,
							pay_remark: p.pay_remark || ''
						}));
					}

					if (paymentOrdersData.length > 0) {
						// after: 原有的 + 新增的支付记录
						const allPaymentsAfter = [
							...((originalPayments && originalPayments.data) || []),
							...paymentOrdersData
						];
						afterCancelOut.payment_orders = allPaymentsAfter.map(p => ({
							ord_payments_id: p.ord_payments_id,
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: p.pay_amount,
							pay_remark: p.pay_remark || ''
						}));

						// 额外标记新增的支付记录
						afterCancelOut.payments_added = paymentOrdersData.map(p => ({
							pay_action: p.pay_action,
							pay_type: p.pay_type,
							pay_amount: p.pay_amount,
							pay_remark: p.pay_remark || ''
						}));
					} else if (originalPayments && originalPayments.data && originalPayments.data.length > 0) {
						// 如果没有新增，after 和 before 一样
						afterCancelOut.payment_orders = beforeCancelOut.payment_orders;
					}

					if (roomsToUpdate.length > 0) {
						// 获取房间号信息（用于日志）
						const roomIdsForLog = Array.from(new Set(roomsToUpdate.map(r => r.room_id).filter(Boolean)));
						const roomNumberMap = {};

						if (roomIdsForLog.length > 0) {
							const roomInfoRes = await db.collection('hotel_room').where({
								room_id: dbCmd.in(roomIdsForLog)
							}).field({
								room_id: true,
								room_number: true
							}).get();

							(roomInfoRes.data || []).forEach(it => {
								roomNumberMap[it.room_id] = it.room_number || '';
							});
						}

						beforeCancelOut.rooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomNumberMap[r.room_id] || r.room_id, // 使用房间号，如果查不到就用room_id
							room_status: r.room_status,
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}))

						afterCancelOut.rooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomNumberMap[r.room_id] || r.room_id, // 使用房间号，如果查不到就用room_id
							room_status: '已入住',
							actual_check_out_time_str: ''
						}))
					}

					const detailCancelOut = {
						before: beforeCancelOut,
						after: afterCancelOut,
						remark: logDescCancelOut
					}

					const accountIdForLogCancelOut = event.account_id || event.operater_id || ''
					const accountTypeForLogCancelOut = event.account_type || 'hotel_operater'

					await addFangtaiOrderLog(db, ordId, '取消退房', logDescCancelOut, accountIdForLogCancelOut, accountTypeForLogCancelOut, detailCancelOut)

					// 记录操作员日志
					try {
						const ordRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
						if (ordRes.data && ordRes.data.length > 0) {
							await addOperaterLog(
								db,
								event.operater_id || 'system',
								ordRes.data[0].hotel_id,
								'取消退房',
								{
									operation_type: 'cancel_check_out',
									ord_id: ordId,
									tenant_name: ordRes.data[0].tenant_name || '',
									room_count: roomsToUpdate.length,
									new_order_status: finalOrderStatus,
									before: beforeCancelOut,
									after: afterCancelOut,
									remark: logDescCancelOut
								}
							);
						}
					} catch (logErr) {
						console.warn('[cancelCheckOut] 操作员日志记录失败（不影响主流程）:', logErr);
					}

					return { code: 0, message: '取消退房成功' }

				} catch (e) {
					console.error('取消退房失败:', e)
					return { code: -2, message: '取消退房失败: ' + e.message }
				}

			case 'cleanRoom':
				// 清扫房间
				if (!event.ord_id) {
					return {
						code: -1,
						message: '缺少必要参数'
					};
				}

				try {
					const ordId = event.ord_id;
					const currentTime = new Date();
					const currentTimeStr = currentTime.toISOString().replace('T', ' ').substr(0, 19);

					// 获取订单信息
					const orderData = await db.collection('fangtai_ord')
						.where({
							ord_id: ordId
						})
						.get();

					if (orderData.data.length === 0) {
						return {
							code: -1,
							message: '订单不存在'
						};
					}

					// 验证订单状态（只有已退房的订单才能清扫房间）
					if (orderData.data[0].ord_status !== '已退房') {
						return {
							code: -1,
							message: '只有已退房的订单才能清扫房间'
						};
					}

					// 获取房间订单
					const roomOrders = await db.collection('fangtai_ord_room').where({
						ord_id: ordId
					}).get();

					console.log('获取到的房间订单:', roomOrders.data);

					// 过滤掉无效的房间订单（没有room_id的）
					const validRoomOrders = roomOrders.data.filter(roomOrder => {
						if (!roomOrder.room_id) {
							console.warn('跳过无room_id的房间订单，忽略:', roomOrder);
							return false;
						}
						return true;
					});

					console.log('过滤后有效的房间订单数量:', validRoomOrders.length);

					if (validRoomOrders.length === 0) {
						return {
							code: -1,
							message: '未找到有效的房间订单'
						};
					}

					// 更新所有房间状态为干净
					for (const roomOrder of validRoomOrders) {
						console.log('处理房间订单:', roomOrder);
						console.log('roomOrder.room_id:', roomOrder.room_id);
						console.log('roomOrder.ord_room_id:', roomOrder.ord_room_id);
						console.log('roomOrder._id:', roomOrder._id);

						// 使用ord_room_id或_id来定位房间订单
						const roomIdentifier = roomOrder.ord_room_id || roomOrder._id;
						if (!roomIdentifier) {
							console.warn('跳过无效的房间订单（缺少标识符）:', roomOrder);
							continue;
						}

						console.log('更新房间状态，使用标识符room_id:', roomOrder.room_id, 'roomIdentifier:', roomIdentifier);

						try {
							// 更新酒店房间表状态为干净
							const updateHotelRoomResult = await db.collection('hotel_room').where({
								room_id: roomOrder.room_id
							}).update({
								room_status: '干净'
							});

							console.log('hotel_room更新结果:', updateHotelRoomResult);

						} catch (updateError) {
							console.error('更新房间状态失败:', updateError);
							console.error('roomOrder:', roomOrder);
							throw updateError;
						}
					}

					// 记录操作日志
					const accountIdForLogClean = event.account_id || event.operater_id || ''
					const accountTypeForLogClean = event.account_type || 'hotel_operater'

					// 获取房间号信息（用于日志）
					const roomIds = validRoomOrders.map(r => r.room_id);
					const roomNumberMap = {};

					if (roomIds.length > 0) {
						const roomInfoQuery = await db.collection('hotel_room').where({
							room_id: dbCmd.in(roomIds)
						}).field({
							room_id: true,
							room_number: true
						}).get();

						(roomInfoQuery.data || []).forEach(room => {
							roomNumberMap[room.room_id] = room.room_number;
						});
					}

					// 构建房间描述列表
					const roomDescriptions = validRoomOrders.map(room => {
						const roomNumber = roomNumberMap[room.room_id] || room.room_id;
						return roomNumber;
					});

					const logDesc = `清扫房间成功，已将以下房间标记为干净状态：${roomDescriptions.join('、')}`;

					// 记录订单日志
					await addFangtaiOrderLog(db, ordId, '清扫房间', logDesc, accountIdForLogClean, accountTypeForLogClean);

					// 记录操作员日志
					try {
						await addOperaterLog(
							db,
							event.operater_id,
							orderData.data[0].hotel_id,
							'清扫房间',
							{
								ord_id: ordId,
								room_count: validRoomOrders.length,
								room_numbers: roomDescriptions,
								remark: logDesc
							}
						);
					} catch (logErr) {
						console.warn('[cleanRoom] 操作员日志记录失败（不影响主流程）:', logErr);
					}

					return {
						code: 0,
						message: '清扫房间成功',
						data: {
							ord_id: ordId,
							room_count: roomOrders.data.length
						}
					};

				} catch (e) {
					console.error('清扫房间失败:', e);
					return {
						code: -1,
						message: '清扫房间失败: ' + e.message
					};
				}

			case 'initRoomStatus':
				try {
					// 初始化房间状态
					const updateResult = await db.collection('hotel_room').where({
						room_status: dbCmd.exists(false)
					}).update({
						room_status: '空闲'
					});

					return {
						code: 0,
						message: '初始化房间状态成功',
						data: {
							updated_count: updateResult.updated
						}
					};
				} catch (e) {
					console.error('初始化房间状态失败:', e);
					return {
						code: -1,
						message: '初始化房间状态失败: ' + e.message
					};
				}

			case 'updateRoomStatus':
				// 更新房间状态
				if (!event.room_id || !event.room_status) {
					console.error('缺少必要参数:', { room_id: event.room_id, room_status: event.room_status });
					return {
						code: -1,
						message: '缺少必要参数'
					};
				}

				try {
					const roomId = event.room_id;
					const roomStatus = event.room_status;
					const currentTime = new Date();
					const currentTimeStr = currentTime.toISOString().replace('T', ' ').substr(0, 19);

					console.log('开始更新房间状态:', { roomId, roomStatus, operater_id: event.operater_id });

					// 验证房间状态是否有效（根据 schema.json）
					const validStatuses = ['干净', '脏房'];
					if (!validStatuses.includes(roomStatus)) {
						console.error('无效的房间状态:', roomStatus);
						return {
							code: -1,
							message: '无效的房间状态'
						};
					}

					// 查询房间信息
					const roomResult = await db.collection('hotel_room')
						.where({ room_id: roomId })
						.get();

					console.log('房间查询结果:', roomResult);

					if (!roomResult.data || roomResult.data.length === 0) {
						console.error('房间不存在:', roomId);
						return {
							code: -1,
							message: '房间不存在'
						};
					}

					console.log('当前房间信息:', roomResult.data[0]);

					// 更新房间状态
					const updateResult = await db.collection('hotel_room')
						.where({ room_id: roomId })
						.update({ room_status: roomStatus });

					console.log('房间状态更新成功:', updateResult);

					// 记录操作日志
					const operaterId = event.operater_id || 'system';
					const logDesc = `将房间状态从"${roomResult.data[0].room_status || '未知'}"修改为"${roomStatus}"`;

					console.log('准备记录日志:', { operaterId, logDesc });

					try {
						const roomInfo = roomResult.data[0];
						await addOperaterLog(
							db,
							operaterId,
							roomInfo.hotel_id || event.hotel_id,
							'房间管理',
							{
								room_id: roomId,
								room_number: roomInfo.room_number || '',
								old_status: roomInfo.room_status || '',
								new_status: roomStatus,
								remark: logDesc
							}
						);
						console.log('操作日志记录成功');
					} catch (logError) {
						console.warn('记录操作日志失败，但不影响主流程:', logError);
					}

					return {
						code: 0,
						message: '房间状态更新成功'
					};

				} catch (e) {
					console.error('更新房间状态失败:', e);
					return {
						code: -1,
						message: '更新房间状态失败: ' + e.message
					};
				}

			case 'checkRoomTimeConflict':
				// 检查房间时间冲突
				if (!event.data || !event.data.room_id || !event.data.check_in_time || !event.data.check_out_time) {
					return {
						code: -1,
						message: '缺少必要参数'
					};
				}

				try {
					const { room_id, check_in_time, check_out_time, current_order_id } = event.data;

					console.log('检查房间时间冲突:', {
						room_id,
						newCheckIn: new Date(check_in_time).toISOString(),
						newCheckOut: new Date(check_out_time).toISOString()
					});

					console.log('当前订单ID:', current_order_id || '新建订单');

					// 查询该房间的所有订单记录
					const conflictCheck = await db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({
							from: 'fangtai_ord',
							localField: 'ord_id',
							foreignField: 'ord_id',
							as: 'order_info'
						})
						.lookup({
							from: 'hotel_room',
							localField: 'room_id',
							foreignField: 'room_id',
							as: 'room_info'
						})
						.match({
							room_id: room_id,
							'order_info.ord_status': dbCmd.nin(['已取消', '已退房']) // 排除已取消和已退房的订单
						})
						.sort({
							check_in_time: 1 // 按入住时间升序排序，方便查看时间线
						})
						.end();

					console.log('查询到的订单数量:', conflictCheck.data.length);
					console.log('订单详情:', conflictCheck.data.map(item => ({
						ord_id: item.ord_id,
						ord_status: item.order_info?.[0]?.ord_status,
						is_assigned: item.is_assigned,
						check_in: item.check_in_time_str,
						check_out: item.check_out_time_str
					})));

					console.log('开始逐个检查时间冲突');

					// 存储冲突的订单
					const conflicts = [];
					const processedOrders = new Set(); // 记录已处理的订单ID，避免重复
					const newCheckIn = new Date(check_in_time);
					const newCheckOut = new Date(check_out_time);

					console.log('新订单时间范围:', {
						newCheckIn: newCheckIn.toISOString(),
						newCheckOut: newCheckOut.toISOString()
					});

					for (const item of conflictCheck.data) {
						// 跳过未分配的订单
						if (item && item.is_assigned === false) {
							continue;
						}

						// 跳过已处理的订单
						if (processedOrders.has(item.ord_id)) {
							console.log('跳过已处理的订单:', item.ord_id);
							continue;
						}

						// 标记为已处理
						processedOrders.add(item.ord_id);

						const existingCheckIn = new Date(item.check_in_time);
						const existingCheckOut = new Date(item.check_out_time);

						// 只比较日期，不比较时间：将时间戳转换为纯日期
						const newCheckInDay = new Date(newCheckIn.getFullYear(), newCheckIn.getMonth(), newCheckIn.getDate());
						const newCheckOutDay = new Date(newCheckOut.getFullYear(), newCheckOut.getMonth(), newCheckOut.getDate());
						const existingCheckInDay = new Date(existingCheckIn.getFullYear(), existingCheckIn.getMonth(), existingCheckIn.getDate());
						const existingCheckOutDay = new Date(existingCheckOut.getFullYear(), existingCheckOut.getMonth(), existingCheckOut.getDate());

						// 判断是否是同一个订单（编辑订单时）
						const isSameOrder = current_order_id && item.ord_id === current_order_id;

						// 判断日期是否重叠（退房日不算占用）
						// 订单1占用：[入住日, 退房日)，订单2占用：[入住日, 退房日)
						// 重叠条件：订单1入住日 < 订单2退房日 AND 订单1退房日 > 订单2入住日
						const hasOverlap = newCheckInDay < existingCheckOutDay && newCheckOutDay > existingCheckInDay;

						// 判断是否冲突（重叠且不是同一订单）
						const isConflict = hasOverlap && !isSameOrder;

						// 判断重叠类型（基于日期）
						let overlapType = '无冲突';
						if (hasOverlap) {
							if (newCheckInDay.getTime() === existingCheckInDay.getTime() && newCheckOutDay.getTime() === existingCheckOutDay.getTime()) {
								overlapType = '完全相同';
							} else if (newCheckInDay >= existingCheckInDay && newCheckOutDay <= existingCheckOutDay) {
								overlapType = '新订单完全包含在现有订单内';
							} else if (existingCheckInDay >= newCheckInDay && existingCheckOutDay <= newCheckOutDay) {
								overlapType = '现有订单完全包含在新订单内';
							} else {
								overlapType = '部分重叠';
							}
						}

						console.log('=== 检查订单时间冲突 ===');
						console.log('订单ID:', item.ord_id);
						console.log('现有订单时间:', {
							checkIn: existingCheckIn.toISOString(),
							checkOut: existingCheckOut.toISOString()
						});
						console.log('新订单时间:', {
							checkIn: newCheckIn.toISOString(),
							checkOut: newCheckOut.toISOString()
						});
						console.log('冲突检查结果:', {
							condition1: `${newCheckIn.toISOString()} < ${existingCheckOut.toISOString()} = ${newCheckIn < existingCheckOut}`,
							condition2: `${newCheckOut.toISOString()} > ${existingCheckIn.toISOString()} = ${newCheckOut > existingCheckIn}`,
							hasOverlap: hasOverlap,
							isSameOrder: isSameOrder,
							isConflict: isConflict,
							overlapType: overlapType
						});
						console.log('==================');

						if (isConflict) {
							conflicts.push(item);
							console.log('*** 发现时间冲突 ***');
						} else if (isSameOrder) {
							console.log('*** 是同一个订单，允许修改时间（即使时间重叠也不算冲突） ***');
						}
					}

					console.log('时间冲突检查完成:', {
						totalOrders: conflictCheck.data.length,
						conflictsFound: conflicts.length,
						sameOrdersFound: conflicts.filter(item => {
							const existingCheckIn = new Date(item.check_in_time);
							const existingCheckOut = new Date(item.check_out_time);
							return newCheckIn.getTime() === existingCheckIn.getTime() &&
								newCheckOut.getTime() === existingCheckOut.getTime();
						}).length,
						uniqueOrders: processedOrders.size
					});

					// 如果有冲突，返回冲突信息
					if (conflicts.length > 0) {
						// 获取房间号
						const roomNumber = conflicts[0].room_info && conflicts[0].room_info.length > 0
							? conflicts[0].room_info[0].room_number
							: `未知房间（ID: ${room_id}）`;

						// 构建冲突订单详情
						const conflictDetails = conflicts.map(item => ({
							ord_id: item.ord_id, // 冲突订单的订单ID
							check_in_time: item.check_in_time,
							check_out_time: item.check_out_time,
							check_in_time_str: item.check_in_time_str,
							check_out_time_str: item.check_out_time_str
						}));

						console.log('返回冲突详情:', conflictDetails);
						console.log('冲突房间号:', roomNumber);

						return {
							code: 0,
							data: {
								hasConflict: true,
								roomNumber: roomNumber,
								roomId: room_id,
								conflictOrders: conflictDetails
							}
						};
					}

					console.log('没有发现时间冲突');

					return {
						code: 0,
						data: {
							hasConflict: false,
							roomNumber: '',
							roomId: room_id,
							conflictOrders: []
						}
					};

				} catch (e) {
					console.error('检查房间时间冲突失败:', e);
					return {
						code: -2,
						message: '检查失败: ' + e.message
					};
				}

			case 'findAvailableRoomBySpec':
				// 根据房型查找可用房间（OCR自动选房）
				if (!event.spec_id || !event.check_in_date || !event.check_out_date || !event.hotel_id) {
					return {
						code: -1,
						message: '缺少必要参数：spec_id, check_in_date, check_out_date, hotel_id'
					};
				}

				try {
					const { spec_id, check_in_date, check_out_date, hotel_id } = event;

					console.log('[findAvailableRoomBySpec] 查找可用房间:', {
						spec_id,
						check_in_date,
						check_out_date,
						hotel_id
					});

					// 1. 查询该房型下的所有房间
					const roomsRes = await db.collection('hotel_room')
						.where({
							hotel_room_spec_id: spec_id,
							hotel_id: hotel_id
						})
						.get();

					if (!roomsRes.data || roomsRes.data.length === 0) {
						console.log('[findAvailableRoomBySpec] 该房型没有配置房间');
						return {
							code: 1,
							message: '该房型暂无配置房间，请联系管理员'
						};
					}

					console.log('[findAvailableRoomBySpec] 找到房间数量:', roomsRes.data.length);

					// 2. 将日期字符串转换为时间戳（使用系统默认入住/退房时间）
					// 获取系统设置
					const settingsRes = await db.collection('hotel_settings')
						.where({ hotel_id: hotel_id })
						.get();

					let checkInTime = '14:00';
					let checkOutTime = '12:00';

					if (settingsRes.data && settingsRes.data.length > 0) {
						const settings = settingsRes.data[0];
						checkInTime = settings.check_in_time || '14:00';
						checkOutTime = settings.check_out_time || '12:00';
					}

					// 构造完整的日期时间字符串
					const checkInDateTimeStr = `${check_in_date} ${checkInTime}:00`;
					const checkOutDateTimeStr = `${check_out_date} ${checkOutTime}:00`;

					// 转换为时间戳
					const checkInTimestamp = new Date(checkInDateTimeStr.replace(/-/g, '/')).getTime();
					const checkOutTimestamp = new Date(checkOutDateTimeStr.replace(/-/g, '/')).getTime();

					console.log('[findAvailableRoomBySpec] 时间范围:', {
						checkInDateTimeStr,
						checkOutDateTimeStr,
						checkInTimestamp,
						checkOutTimestamp
					});

					// 3. 逐个检查房间是否有冲突
					for (const room of roomsRes.data) {
						const room_id = room.room_id;

						console.log('[findAvailableRoomBySpec] 检查房间:', room_id, room.room_number);

						// 查询该房间的所有订单记录
						const conflictCheck = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: room_id,
								is_assigned: true, // 只检查已分配的订单
								'order_info.ord_status': dbCmd.nin(['已取消', '已退房']) // 排除已取消和已退房的订单
							})
							.end();

						console.log('[findAvailableRoomBySpec] 房间', room.room_number, '的订单数量:', conflictCheck.data.length);

						// 检查是否有时间冲突
						let hasConflict = false;

						const newCheckIn = new Date(checkInTimestamp);
						const newCheckOut = new Date(checkOutTimestamp);

						// 只比较日期，不比较时间
						const newCheckInDay = new Date(newCheckIn.getFullYear(), newCheckIn.getMonth(), newCheckIn.getDate());
						const newCheckOutDay = new Date(newCheckOut.getFullYear(), newCheckOut.getMonth(), newCheckOut.getDate());

						for (const item of conflictCheck.data) {
							const existingCheckIn = new Date(item.check_in_time);
							const existingCheckOut = new Date(item.check_out_time);

							const existingCheckInDay = new Date(existingCheckIn.getFullYear(), existingCheckIn.getMonth(), existingCheckIn.getDate());
							const existingCheckOutDay = new Date(existingCheckOut.getFullYear(), existingCheckOut.getMonth(), existingCheckOut.getDate());

							// 判断日期是否重叠（退房日不算占用）
							// 重叠条件：订单1入住日 < 订单2退房日 AND 订单1退房日 > 订单2入住日
							const hasOverlap = newCheckInDay < existingCheckOutDay && newCheckOutDay > existingCheckInDay;

							if (hasOverlap) {
								hasConflict = true;
								console.log('[findAvailableRoomBySpec] 房间', room.room_number, '有冲突，订单:', item.ord_id);
								break;
							}
						}

						// 如果没有冲突，返回这个房间
						if (!hasConflict) {
							console.log('[findAvailableRoomBySpec] 找到可用房间:', room.room_number);
							return {
								code: 0,
								message: '找到可用房间',
								data: {
									room_id: room.room_id
								}
							};
						}
					}

					// 所有房间都有冲突
					console.log('[findAvailableRoomBySpec] 该房型所有房间都已订满');
					return {
						code: 1,
						message: '该房型已订满，暂无可用房间，请选择其他房型'
					};

				} catch (e) {
					console.error('[findAvailableRoomBySpec] 查找可用房间失败:', e);
					return {
						code: -2,
						message: '查找失败: ' + e.message
					};
				}

			case 'checkRoomTimeConflictWithDetails':
				// 检查房间时间冲突（带详细信息）
				if (!event.data || !event.data.room_id || !event.data.hotel_id || !event.data.check_in_time || !event.data.check_out_time) {
					return {
						code: -1,
						message: '缺少必要参数'
					};
				}

				try {
					const { room_id, hotel_id, check_in_time, check_out_time, current_order_id } = event.data;

					console.log('[checkRoomTimeConflictWithDetails] 检查房间时间冲突:', {
						room_id,
						hotel_id,
						newCheckIn: new Date(check_in_time).toISOString(),
						newCheckOut: new Date(check_out_time).toISOString(),
						currentOrderId: current_order_id || '新建订单'
					});

					// 查询该房间的所有订单记录
					const conflictCheck = await db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({
							from: 'fangtai_ord',
							localField: 'ord_id',
							foreignField: 'ord_id',
							as: 'order_info'
						})
						.lookup({
							from: 'hotel_room',
							localField: 'room_id',
							foreignField: 'room_id',
							as: 'room_info'
						})
						.match({
							room_id: room_id,
							// 排除已取消和已退房的订单
							'order_info.ord_status': dbCmd.nin(['已取消', '已退房'])
						})
						.sort({
							check_in_time: 1
						})
						.end();

					console.log('[checkRoomTimeConflictWithDetails] 查询到的订单数量:', conflictCheck.data.length);
					console.log('[checkRoomTimeConflictWithDetails] 订单详细信息（包含分配状态）:', JSON.stringify(conflictCheck.data.map(item => ({
						ord_id: item.ord_id,
						ord_room_id: item.ord_room_id,
						is_assigned: item.is_assigned,
						is_assigned_type: typeof item.is_assigned,
						room_status: item.room_status,
						check_in: item.check_in_time_str,
						check_out: item.check_out_time_str,
						tenant_name: item.order_info?.[0]?.tenant_name
					})), null, 2));

					// 存储冲突的订单
					const conflicts = [];
					const processedOrders = new Set(); // 记录已处理的订单ID
					const newCheckIn = new Date(check_in_time);
					const newCheckOut = new Date(check_out_time);

					console.log('[checkRoomTimeConflictWithDetails] 开始逐个检查订单时间冲突..');

					for (const item of conflictCheck.data) {
						console.log(`\n[checkRoomTimeConflictWithDetails] 检查订单: ${item.ord_id}:`);
						console.log(`  - is_assigned: ${item.is_assigned} (数据类型: ${typeof item.is_assigned})`);
						console.log(`  - is_assigned === true: ${item.is_assigned === true}`);
						console.log(`  - room_status: ${item.room_status}`);

						// 跳过未分配的订单（只检查已分配的订单）
						if (item.is_assigned !== true) {
							console.log(`  跳过未分配的订单（is_assigned=${item.is_assigned}）: ${item.ord_id}`);
							continue;
						}

						console.log(`  - 订单已分配（is_assigned=true），继续检查时间冲突..`);

						// 跳过当前正在编辑的订单
						if (current_order_id && item.ord_id === current_order_id) {
							console.log('[checkRoomTimeConflictWithDetails] 跳过当前订单:', item.ord_id);
							continue;
						}

						// 跳过已取消的订单
						if (item.room_status === '已取消') {
							console.log('[checkRoomTimeConflictWithDetails] 跳过已取消订单:', item.ord_id);
							continue;
						}

						// 跳过已处理的订单
						if (processedOrders.has(item.ord_id)) {
							continue;
						}
						processedOrders.add(item.ord_id);

						const existingCheckIn = new Date(item.check_in_time);
						const existingCheckOut = new Date(item.check_out_time);

						// 只比较日期，不比较时间：将时间戳转换为纯日期
						const newCheckInDay = new Date(newCheckIn.getFullYear(), newCheckIn.getMonth(), newCheckIn.getDate());
						const newCheckOutDay = new Date(newCheckOut.getFullYear(), newCheckOut.getMonth(), newCheckOut.getDate());
						const existingCheckInDay = new Date(existingCheckIn.getFullYear(), existingCheckIn.getMonth(), existingCheckIn.getDate());
						const existingCheckOutDay = new Date(existingCheckOut.getFullYear(), existingCheckOut.getMonth(), existingCheckOut.getDate());

						// 判断日期是否重叠（退房日不算占用）
						const hasOverlap = newCheckInDay < existingCheckOutDay && newCheckOutDay > existingCheckInDay;

						console.log('[checkRoomTimeConflictWithDetails] 检查订单时间:', {
							ord_id: item.ord_id,
							tenant_name: item.order_info?.[0]?.tenant_name,
							existing: `${existingCheckIn.toISOString()} - ${existingCheckOut.toISOString()}`,
							new: `${newCheckIn.toISOString()} - ${newCheckOut.toISOString()}`,
							hasOverlap
						});

						if (hasOverlap) {
							// 获取订单信息
							const orderInfo = item.order_info && item.order_info.length > 0 ? item.order_info[0] : {};

							conflicts.push({
								ord_id: item.ord_id,
								tenant_name: orderInfo.tenant_name || '未知客人',
								check_in_time: item.check_in_time,
								check_out_time: item.check_out_time,
								check_in_time_str: item.check_in_time_str,
								check_out_time_str: item.check_out_time_str,
								room_status: item.room_status
							});

							console.log('[checkRoomTimeConflictWithDetails] *** 发现时间冲突 ***');
						}
					}

					console.log('[checkRoomTimeConflictWithDetails] 时间冲突检查完成:', {
						totalOrders: conflictCheck.data.length,
						conflictsFound: conflicts.length
					});

					// 如果有冲突，返回冲突信息
					if (conflicts.length > 0) {
						return {
							code: 0,
							data: {
								hasConflict: true,
								conflictOrders: conflicts
							}
						};
					}

					console.log('[checkRoomTimeConflictWithDetails] 没有发现时间冲突');

					return {
						code: 0,
						data: {
							hasConflict: false,
							conflictOrders: []
						}
					};

				} catch (e) {
					console.error('[checkRoomTimeConflictWithDetails] 检查失败:', e);
					return {
						code: -2,
						message: '检查失败: ' + e.message
					};
				}

			case 'checkDateContinuity':
				// 检查日期连续性
				console.log('=== 开始检查日期连续性 ===');
				console.log('接收到的roomOrders:', JSON.stringify(event.roomOrders, null, 2));

				if (!event.roomOrders || !Array.isArray(event.roomOrders)) {
					console.log('参数错误：roomOrders必须是数组');
					return {
						code: -1,
						message: '缺少必要参数'
					};
				}

				try {
					const roomOrders = event.roomOrders;
					console.log(`开始处理 ${roomOrders.length} 个房间订单`);

					// 按房间ID分组
					const roomGroups = {};
					roomOrders.forEach(room => {
						if (!roomGroups[room.room_id]) {
							roomGroups[room.room_id] = [];
						}
						roomGroups[room.room_id].push(room);
					});

					console.log('按房间分组结果:', Object.keys(roomGroups).map(roomId => ({
						roomId,
						count: roomGroups[roomId].length
					})));

					// 存储分组后的订单
					const groupedOrders = [];

					// 遍历每个房间的订单
					Object.entries(roomGroups).forEach(([roomId, rooms]) => {
						console.log(`\n--- 处理房间 ${roomId}，共有 ${rooms.length} 个订单 ---`);

						if (rooms.length === 1) {
							// 单个订单，直接添加
							groupedOrders.push({
								rooms: rooms,
								type: 'single'
							});
						} else {
							// 多个订单，需要检查日期连续性
							const sortedRooms = rooms.sort((a, b) => new Date(a.check_in_time) - new Date(b.check_in_time));

							console.log(`房间 ${roomId} 按入住时间排序后的订单:`, sortedRooms.map(room => ({
								check_in_time: room.check_in_time,
								check_out_time: room.check_out_time,
								check_in_str: new Date(room.check_in_time).toISOString().split('T')[0],
								check_out_str: new Date(room.check_out_time).toISOString().split('T')[0]
							})));

							// 按日期连续性分组
							const dateGroups = [];
							let currentGroup = [sortedRooms[0]];

							console.log(`房间 ${roomId} 开始日期连续性检查，第一个订单:`, {
								check_in: new Date(sortedRooms[0].check_in_time).toISOString().split('T')[0],
								check_out: new Date(sortedRooms[0].check_out_time).toISOString().split('T')[0]
							});

							for (let i = 1; i < sortedRooms.length; i++) {
								const previousRoom = sortedRooms[i - 1];
								const currentRoom = sortedRooms[i];

								// 获取前一个订单的退房日期（只取日期部分，忽略时间）
								const previousCheckOutTime = new Date(previousRoom.check_out_time);
								const previousCheckOutDay = new Date(
									previousCheckOutTime.getFullYear(),
									previousCheckOutTime.getMonth(),
									previousCheckOutTime.getDate()
								);

								// 获取当前订单的入住日期（只取日期部分，忽略时间）
								const currentCheckInTime = new Date(currentRoom.check_in_time);
								const currentCheckInDay = new Date(
									currentCheckInTime.getFullYear(),
									currentCheckInTime.getMonth(),
									currentCheckInTime.getDate()
								);

								// 计算日期差（天数）
								const dayDiff = Math.floor((currentCheckInDay - previousCheckOutDay) / (1000 * 60 * 60 * 24));

								console.log(`房间 ${roomId} 第${i}个订单日期连续性检查:`, {
									"前一订单退房日期（日期部分）": previousCheckOutDay.toISOString().split('T')[0],
									"当前订单入住日期（日期部分）": currentCheckInDay.toISOString().split('T')[0],
									"日期差（天）": dayDiff,
									"前一订单退房时间（完整）": previousRoom.check_out_time,
									"当前订单入住时间（完整）": currentRoom.check_in_time
								});

								// 判断日期是否连续
								// dayDiff === 0 表示同一天（退房日期 = 入住日期，日期连续）
								if (dayDiff === 0) {
									// 日期连续，添加到当前组
									currentGroup.push(currentRoom);
									console.log(`房间 ${roomId} 日期连续，添加到当前组（当前组共 ${currentGroup.length} 个订单）`);
								} else {
									// 日期不连续，保存当前组，开始新组
									dateGroups.push(currentGroup);
									console.log(`日期不连续，保存当前组（共 ${currentGroup.length} 个订单）:`, currentGroup.map(room => ({
										check_in: new Date(room.check_in_time).toISOString().split('T')[0],
										check_out: new Date(room.check_out_time).toISOString().split('T')[0]
									})));

									// 开始新组
									currentGroup = [currentRoom];
									console.log(`开始新组:`, {
										check_in: new Date(currentRoom.check_in_time).toISOString().split('T')[0],
										check_out: new Date(currentRoom.check_out_time).toISOString().split('T')[0]
									});
								}
							}

							// 保存最后一组
							dateGroups.push(currentGroup);
							console.log(`房间 ${roomId} 最后一组（共 ${currentGroup.length} 个订单）:`, currentGroup.map(room => ({
								check_in: new Date(room.check_in_time).toISOString().split('T')[0],
								check_out: new Date(room.check_out_time).toISOString().split('T')[0]
							})));

							console.log(`房间 ${roomId} 日期分组完成:`, dateGroups.map((group, index) => ({
								组号: index + 1,
								订单数: group.length,
								订单: group.map(room => ({
									check_in: new Date(room.check_in_time).toISOString().split('T')[0],
									check_out: new Date(room.check_out_time).toISOString().split('T')[0]
								}))
							})));

							// 将每个日期组添加到结果中
							dateGroups.forEach((group, index) => {
								console.log(`房间 ${roomId} 第 ${index + 1} 组标记为连续订单（共${group.length}个订单）`);
								groupedOrders.push({
									rooms: group,
									type: 'continuous'
								});
							});
						}
					});

					console.log('\n=== 日期分组完成 ===');
					console.log('最终分组结果:', groupedOrders.map((group, index) => ({
						组号: index + 1,
						类型: group.type,
						订单数: group.rooms.length,
						订单: group.rooms.map(room => ({
							room_id: room.room_id,
							check_in: new Date(room.check_in_time).toISOString().split('T')[0],
							check_out: new Date(room.check_out_time).toISOString().split('T')[0]
						}))
					})));

					return {
						code: 0,
						data: {
							groupedOrders: groupedOrders
						}
					};

				} catch (e) {
					console.error('检查日期连续性失败:', e);
					return {
						code: -2,
						message: '检查失败: ' + e.message
					};
				}

			case 'deleteOrder':
				// 删除订单
				if (!event.ord_id) {
					return {
						code: -1,
						message: '缺少订单ID'
					};
				}

				try {
					const ordId = event.ord_id;
					console.log('开始删除订单:', ordId);

					// 查询订单信息
					const orderInfo = await db.collection('fangtai_ord').where({
						ord_id: ordId
					}).get();

					if (!orderInfo.data || orderInfo.data.length === 0) {
						return {
							code: -1,
							message: '订单不存在'
						};
					}

					const order = orderInfo.data[0];

					// 开始事务
					const transaction = await db.startTransaction();

					try {
						// 删除订单房间记录
						const roomDeleteResult = await transaction.collection('fangtai_ord_room')
							.where({ ord_id: ordId })
							.remove();

						console.log('删除订单房间记录成功:', roomDeleteResult);

						// 删除订单支付记录
						const paymentDeleteResult = await transaction.collection('fangtai_ord_payments')
							.where({ ord_id: ordId })
							.remove();

						console.log('删除订单支付记录成功:', paymentDeleteResult);

						// 删除订单主记录
						const orderDeleteResult = await transaction.collection('fangtai_ord')
							.where({ ord_id: ordId })
							.remove();

						console.log('删除订单主记录成功:', orderDeleteResult);

						// 提交事务
						await transaction.commit();

						// 记录操作日志
						const logDesc = `删除订单：客人"${order.tenant_name}"，删除了${roomDeleteResult.deleted || 0}条房间记录和${paymentDeleteResult.deleted || 0}条支付记录`;

						// 添加订单日志
						const operaterId = event.operater_id || '';
						await addFangtaiOrderLog(
							db,
							ordId,
							'删除订单',
							logDesc,
							operaterId,
							'hotel_operater'
						);

						console.log('订单删除成功:', ordId);

						return {
							code: 0,
							message: '删除订单成功',
							data: {
								ord_id: ordId,
								deleted_rooms: roomDeleteResult.deleted || 0,
								deleted_payments: paymentDeleteResult.deleted || 0
							}
						};

					} catch (transactionError) {
						// 事务失败，回滚
						await transaction.rollback();
						console.error('删除订单事务失败:', transactionError);
						throw transactionError;
					}

				} catch (e) {
					console.error('删除订单失败:', e);
					return {
						code: -2,
						message: '删除订单失败: ' + e.message
					};
				}

			case 'unassignRoom': {
				// 取消分配房间
				const { ord_room_id } = event;

				console.log('[unassignRoom] 接收到的参数:', {
					ord_room_id,
					rawEvent: {
						action: event.action,
						hotel_id: event.hotel_id,
						operater_id: event.operater_id
					}
				});

				if (!ord_room_id || (Array.isArray(ord_room_id) && ord_room_id.length === 0)) {
					console.warn('[unassignRoom] 参数错误：ord_room_id必须是非空字符串或非空数组');
					return { code: -1, message: '缺少必要参数' };
				}

				const ids = Array.isArray(ord_room_id) ? ord_room_id : [ord_room_id];
				console.log('[unassignRoom] 处理后的ord_room_id数组:', ids);

				try {
					// 查询房间订单记录
					console.log('[unassignRoom] 开始查询房间订单记录，查询条件:', { ord_room_id: dbCmd.in(ids) });

					const roomsQuery = await db.collection('fangtai_ord_room')
						.where({ ord_room_id: dbCmd.in(ids) })
						.get();

					console.log('[unassignRoom] 查询到的房间订单记录:', roomsQuery.data);

					if (!roomsQuery.data || roomsQuery.data.length === 0) {
						console.warn('[unassignRoom] 未找到对应的房间订单记录');
						return { code: -1, message: '未找到对应的房间订单' };
					}

					console.log('[unassignRoom] 开始更新房间分配状态');

					const res = await db.collection('fangtai_ord_room')
						.where({ ord_room_id: dbCmd.in(ids) })
						.update({ is_assigned: false });

					console.log('[unassignRoom] 更新结果:', res);

					if (res.updated === 0) {
						console.warn('[unassignRoom] 更新失败，没有记录被更新');
						return { code: -1, message: '更新失败' };
					}

					// 获取房间号信息
					const roomIds = roomsQuery.data.map(room => room.room_id);
					const roomNumberMap = {};

					if (roomIds.length > 0) {
						const roomInfoQuery = await db.collection('hotel_room')
							.where({ room_id: dbCmd.in(roomIds) })
							.field({ room_id: true, room_number: true })
							.get();

						(roomInfoQuery.data || []).forEach(room => {
							roomNumberMap[room.room_id] = room.room_number;
						});
					}

					// 构建日志描述
					const roomDescriptions = roomsQuery.data.map(room => {
						const roomNumber = roomNumberMap[room.room_id] || room.room_id;
						return `${roomNumber}(${room.check_in_time_str || ''}~${room.check_out_time_str || ''})`;
					});

					const logDesc = `取消分配了${res.updated || 0}个房间：${roomDescriptions.join('、')}`;

					// 获取订单ID
					const ordId = roomsQuery.data.length > 0 ? roomsQuery.data[0].ord_id : '';

					// 获取酒店ID
					let hotelId = event.hotel_id;
					if (!hotelId && ordId) {
						const orderQuery = await db.collection('fangtai_ord')
							.where({ ord_id: ordId })
							.get();

						if (orderQuery.data && orderQuery.data.length > 0) {
							hotelId = orderQuery.data[0].hotel_id;
						}
					}

					// 获取账号信息
					const accountIdForLog = event.account_id || event.operater_id || '';
					const accountTypeForLog = event.account_type || 'hotel_operater';

					// 添加订单日志
					if (ordId) {
						await addFangtaiOrderLog(
							db,
							ordId,
							'取消分配房间',
							logDesc,
							accountIdForLog,
							accountTypeForLog
						);
					}

					// 添加操作员日志
					try {
						await addOperaterLog(
							db,
							event.operater_id,
							hotelId,
							'取消分配房间',
							{
								ord_room_ids: ids,
								room_count: res.updated || 0,
								remark: logDesc
							}
						);
					} catch (logErr) {
						console.warn('[unassignRoom] 记录操作日志失败，但不影响主流程:', logErr);
					}

					return {
						code: 0,
						message: '取消分配成功',
						data: {
							updated: res.updated
						}
					};

				} catch (e) {
					console.error('[unassignRoom] 取消分配房间失败:', e);
					return { code: -2, message: '取消分配失败: ' + e.message };
				}
			}

			default:
				console.error('[fangtai-manage] 未知操作:', event.action);
				return {
					code: -500,
					message: '未知操作: ' + event.action
				};

		}
	} catch (e) {
		console.error('[fangtai-manage] 执行失败:', e);
		return {
			code: -500,
			message: '执行失败: ' + e.message
		};
	}
}; 