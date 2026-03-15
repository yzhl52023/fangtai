'use strict';
const { nowBeijingMs, ensureTimestamp } = require('./timestamp-utils.js'); // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
const crypto = require('crypto')
const db = uniCloud.database()
const dbCmd = db.command
const $ = dbCmd.aggregate

// [Chinese comment removed]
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

// [Chinese comment removed]
	const before = Array.isArray(beforeList) ? beforeList : [];
	const after = Array.isArray(afterList) ? afterList : [];

	// [Chinese comment removed]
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

	// [Chinese comment removed]
	beforeMap.forEach((p, k) => {
		if (!afterMap.has(k)) {
			removed.push(p);
		}
	});

	// [Chinese comment removed]
	afterMap.forEach((p, k) => {
		if (!beforeMap.has(k)) {
			added.push(p);
		}
	});

	return { removed, added };
}

// [Chinese comment removed]
function parseCNDateTimeToTs(str) {
	try {
		if (!str) return undefined
		const s = String(str).trim()
		// [Chinese comment removed]
		const iso = s.replace(' ', 'T') + ':00+08:00'
		const ts = Date.parse(iso)
		if (!isNaN(ts)) return ts
		// [Chinese comment removed]
	} catch (e) { return undefined }
}

// [Chinese comment removed]
function generateRandomString(length) {
	const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
	let result = '';
	for (let i = 0; i < length; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
}

function hashPassword(password) {
	try {
		if (!password) return null
		return crypto.createHash('sha256').update(String(password)).digest('hex')
	} catch (e) {
		return null
	}
}

// [Chinese comment removed]
async function generateFangtaiOrderLogId(db) {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	const timestamp = now.getTime().toString().slice(-8);

	return `FTLOG_${year}${month}${day}_${timestamp}_${generateRandomString(4)}`;
}

// [Chinese comment removed]
async function addFangtaiOrderLog(db, ordId, action, desc, accountId, accountType, detail) {
	try {
		console.log('[LOG_TEXT]���ꨨ��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
			ordId,
			action,
			desc,
			accountId,
			accountType
		});

		const ordLogsId = await generateFangtaiOrderLogId(db);
		const currentTime = new Date();
		// [Chinese comment removed]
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
				// [Chinese comment removed]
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

		// [Chinese comment removed]
		if (!accountType) {
			accountType = 'hotel_operater';
		}

		// [Chinese comment removed]
			try {
				const operaterInfo = await db.collection('hotel_operater')
					.where({
						operater_id: accountId
					})
					.get();

				console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]', operaterInfo);

				if (!operaterInfo.data || operaterInfo.data.length === 0) {
					console.warn('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
				}
			} catch (e) {
				console.warn('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]���[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]:', e);
			}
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
		// [Chinese comment removed]
		if (detail && typeof detail === 'object') {
			logData.detail = detail;
		}

		console.log('��[LOG_TEXT]���ꨨ��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]:', logData);

		const result = await db.collection('fangtai_ord_logs').add(logData);
		console.log('��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]', result);

		return true;
	} catch (e) {
		console.error('[LOG_TEXT]���ꨨ��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]', e);
		return false;
	}
}

// [Chinese comment removed]
	try {
		// [Chinese comment removed]
		if (!operaterId || !hotelId || !action) {
			console.warn('[addOperaterLog] [LOG_TEXT]����1[LOG_TEXT]��[LOG_TEXT]|��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]);
			return false;
		}

		const currentTime = new Date();
		const currentTimeStr = toCNTimeStr(currentTime);
		const logsId = `HOLOG_${currentTime.getTime()}_${generateRandomString(6)}`;

		// [Chinese comment removed]

		const logData = {
			logs_id: logsId,
			logs_time: currentTime,
			logs_time_str: currentTimeStr,
			operater_id: operaterId,
			hotel_id: hotelId,
			action: action,
			detail: detailObj
		};

		console.log('��|[LOG_TEXT] [addOperaterLog] ��[LOG_TEXT]���ꨨ��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]', JSON.stringify(logData, null, 2));

		const addResult = await db.collection('hotel_operater_logs').add(logData);
		console.log('��[LOG_TEXT][addOperaterLog] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', addResult);

		// [Chinese comment removed]
			const checkResult = await db.collection('hotel_operater_logs')
				.where({ logs_id: logsId })
				.get();
			console.log('��|[LOG_TEXT]3 [addOperaterLog] [LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]', checkResult.data.length, '��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]);
			if (checkResult.data.length > 0) {
				console.log('��|[LOG_TEXT]3 [addOperaterLog] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(checkResult.data[0], null, 2));
			}
		} catch (checkErr) {
			console.error('��[LOG_TEXT] [addOperaterLog] [LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', checkErr);
		}

		return true;
	} catch (e) {
		console.error('[addOperaterLog] [LOG_TEXT]���ꨨ��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]', e);
		// [Chinese comment removed]
		return false;
	}
}

// [Chinese comment removed]
function normalizeOperaterLogDetail(action, detail) {
	const d = (detail && typeof detail === 'object') ? { ...detail } : {}
	const result = { object_type: '', object_id: '', operation: '', before: null, after: null, remark: d.remark || '' }
	const ensure = (obj) => (obj && typeof obj === 'object') ? obj : null
	switch (action) {
		case '��[TEXT]��[TEXT]':
		case '��[TEXT]��[TEXT]': {
			result.object_type = 'order'
			result.object_id = d.ord_id || d.order_id || ''
			result.operation = 'create'
			result.before = null
			result.after = ensure({ tenant_name: d.tenant_name, room_count: d.room_count, total_price: d.total_price, source: d.ord_from || d.source, pay_type: d.ord_pay_type || d.pay_type })
			result.remark = result.remark || '��[TEXT]��[TEXT]'
			break
		}
		case '��[TEXT]��[TEXT]': {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = 'delete'
			result.before = ensure({ tenant_name: d.tenant_name, room_count: d.room_count, total_price: d.total_price, status: d.status })
			result.after = null
			result.remark = result.remark || '��[TEXT]��[TEXT]'
			break
		}
		case '��[TEXT]��[TEXT]�졤[TEXT]��[TEXT]': {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = 'cancel'
			result.before = ensure({ status: d.before_status || '[TEXT]��[TEXT]a[TEXT] })
			result.after = ensure({ status: d.after_status || '[TEXT]��[TEXT] })
			break
		}
		case '��[TEXT]��[TEXT]��[TEXT]��[TEXT]':
		case '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]: {
			result.object_type = 'order'
			result.object_id = d.ord_id || ''
			result.operation = action === '��[TEXT]��[TEXT]��[TEXT]��[TEXT]' [TEXT] 'checkin' : 'checkout'
			result.before = ensure({ status: d.before_status })
			result.after = ensure({ status: d.after_status })
			break
		}
		case '��[TEXT]��[TEXT]��[TEXT]': {
			result.object_type = 'room'
			result.object_id = d.room_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '��[TEXT]��[TEXT]��[TEXT]-[TEXT]���': {
			result.object_type = 'spec'
			result.object_id = d.spec_id || d.a_hotel_spec_id || d.b_hotel_spec_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '��[TEXT]��[TEXT]': {
			result.object_type = 'acc'
			result.object_id = d.acc_id || ''
			result.operation = 'create'
			result.before = null
			result.after = ensure({ io_type: d.io_type, amount: d.amount, category: d.category, pay_type: d.pay_type, book_time_str: d.book_time_str })
			break
		}
		case '[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]': {
			result.object_type = 'hotel'
			result.object_id = d.hotel_id || ''
			result.operation = d.operation_type || 'update'
			result.before = ensure(d.before)
			result.after = ensure(d.after)
			break
		}
		case '[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]': {
			result.object_type = 'clean_task_batch'
			result.object_id = d.batch_id || ''
			result.operation = 'assign'
			result.before = null
			result.after = ensure({ ord_id: d.ord_id, clean_date: d.clean_date, assignments: d.assignments })
			break
		}
		case 'unassignRoom': {
			result.object_type = 'order_room'
			result.object_id = d.ord_room_id || ''
			result.operation = 'unassign'
			result.before = ensure({ is_assigned: true })
			result.after = ensure({ is_assigned: false })
			break
		}
		default: {
			// [Chinese comment removed]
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
async function recalcOrderPaySummary(ordId) {
	try {
		if (!ordId) return
		// [Chinese comment removed]
		const income = ['��[TEXT]��[TEXT]��[TEXT]', '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT], '��[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]']
		const expense = ['��[TEXT]a[TEXT]��[TEXT]��[TEXT]', '��[TEXT]a[TEXT]��[TEXT]]
		const agg = (pays.data || []).reduce((acc, p) => { const amt = Number(p.pay_amount) || 0; if (income.includes(p.pay_action)) acc.in += amt; else if (expense.includes(p.pay_action)) acc.out += amt; return acc }, { in: 0, out: 0 })
		const net = Number((agg.in - agg.out).toFixed(2))
		// [Chinese comment removed]
		const ordRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
		if (!ordRes.data || ordRes.data.length === 0) return
		const total = Number(ordRes.data[0].total_price) || 0
		const arrears = Number((total - net).toFixed(2))
		// [Chinese comment removed]
		const oldArr = Number(ordRes.data[0].arrears_amount)
		if (!isNaN(oldNet) && !isNaN(oldArr) && oldNet === net && oldArr === arrears) return
		await db.collection('fangtai_ord').doc(ordRes.data[0]._id).update({ net_paid: net, arrears_amount: arrears })
	} catch (e) { console.warn('[recalcOrderPaySummary] ��1[LOG_TEXT]��[LOG_TEXT]�� ord_id=', ordId, e) }
}
// [Chinese comment removed]
	try {
		const d = (evt && (evt.data || evt)) || {}
		return d && d.amount != null && d.category && d.pay_type && (d.hotel_id || evt.hotel_id) && (d.operater_id || evt.operater_id)
	} catch (e) { return false }
}
// [Chinese comment removed]
	const categories = ['[TEXT]��[TEXT]��[TEXT]o��[TEXT]��', '��[TEXT]-[TEXT]��[TEXT]', '��[TEXT]a[TEXT]��[TEXT]��[TEXT]2��', '��[TEXT]�ꨦ[TEXT]��[TEXT]��', '��[TEXT]��[TEXT]o����[TEXT], '��[TEXT]��[TEXT]2[TEXT]']
	const payTypes = ["��[TEXT]��[TEXT]", "[TEXT]����[TEXT]", "��[TEXT]2��[TEXT]1[TEXT], "POS��[TEXT]2��", "��[TEXT]��[TEXT]1a[TEXT]��[TEXT]1", "��[TEXT]����2[TEXT]�騦[TEXT]������[TEXT]��[TEXT]1", "��[TEXT]1[TEXT]��a[TEXT]��3[TEXT]��[TEXT]1", "[TEXT]o[TEXT]��[TEXT]��[TEXT]1", "[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1", "��[TEXT]��[TEXT]1", "��[TEXT]��[TEXT]", "��[TEXT]��[TEXT]2[TEXT]"]
	if (!data || !data.hotel_id || !data.operater_id) return { code: -1, message: '[TEXT]�� hotel_id ��[TEXT]��[TEXT]operater_id' }
	const amount = Number(data.amount || 0)
	if (!(amount > 0)) return { code: -1, message: '��[TEXT]2[TEXT]|[TEXT]��1[TEXT]��[TEXT]��[TEXT]0' }
	if (!categories.includes(data.category)) return { code: -1, message: '[TEXT]���[TEXT]-[TEXT]���[TEXT]��[TEXT] }
	if (!payTypes.includes(data.pay_type)) return { code: -1, message: '��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT] }
	const ioType = (data.io_type === '��[TEXT]-') [TEXT] '��[TEXT]-' : '��[TEXT]����o[TEXT]'
	const now = new Date()
	const timeStr = data.book_time || toCNTimeStr(now)
	const ts = (() => { try { return new Date(timeStr.replace(/-/g, '/')).getTime() } catch (e) { return now.getTime() } })()
	const accId = `ACC_${now.getTime()}_${generateRandomString(4)}`
	await db.collection('acc_book').add({ acc_id: accId, hotel_id: data.hotel_id, operater_id: data.operater_id, io_type: ioType, amount: Number(amount), book_time: ts, book_time_str: timeStr, category: data.category, pay_type: data.pay_type, remark: data.remark || '', create_time: now.getTime() })

	// [Chinese comment removed]
	try {
		const logNow = new Date()
		await db.collection('hotel_operater_logs').add({
			logs_id: `HLOG_${logNow.getTime()}_${generateRandomString(6)}`,
			logs_time: logNow,
			logs_time_str: toCNTimeStr(logNow),
			operater_id: data.operater_id,
			hotel_id: data.hotel_id,
			action: '��[TEXT]��[TEXT]',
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
		console.warn('[createAccBookInternal] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]', logErr)
	}

	return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { acc_id: accId } }
}

/**
 * ==================== [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]====================
 * ��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��̨�[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function getOperators_Report(event, db, dbCmd, $) {
	console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] getOperators [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', event);
	const { hotel_id } = event;

	if (!hotel_id) {
		return { code: -1, message: '[TEXT]��hotel_id��[TEXT]' };
	}

	try {
		// [Chinese comment removed]
			.aggregate()
			.match({
				hotel_id: hotel_id,
				status: '��[TEXT]|[TEXT]��[TEXT]��'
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

		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o:', res.data [LOG_TEXT] res.data.length : 0);
		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] ��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]', JSON.stringify(res.data || []).substring(0, 500));

		return {
			code: 0,
			data: res.data || []
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��] ��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]', error);
		return {
			code: -1,
			message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT] ' + error.message
		};
	}
}
/**
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 * [TEXT]��[TEXT]-[TEXT]angtai_ord_payments
 * ��[TEXT]��[TEXT]-[TEXT]angtai_ord��[TEXT]��[TEXT]1��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]1-otel_operater��[TEXT]��[TEXT]�̡�[TEXT]3��[TEXT]��[TEXT]a[TEXT]1[TEXT]erson��[TEXT]��[TEXT]�̡�[TEXT]3[TEXT]3[TEXT]��[TEXT] */
async function paymentFinance_Report(event, db, dbCmd, $) {
	console.error('==================== [[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]====================');
	console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]:', JSON.stringify(event, null, 2));

	const {
		hotel_id,
		date_a,
		date_b,
		ord_id,
		operator_ids,
		include_non_billable = false, // ��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]		page = 1,
		pageSize = 20
	} = event;

	if (!hotel_id) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��] [LOG_TEXT]��hotel_id��[LOG_TEXT]');
		return { code: -1, message: '[TEXT]��hotel_id��[TEXT]' };
	}

	try {
		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]1: ��[LOG_TEXT]��[LOG_TEXT] fangtai_ord_payments ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
		const rawPayments = await db.collection('fangtai_ord_payments').limit(5).get();
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] fangtai_ord_payments [LOG_TEXT]|a[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]imit 5��[LOG_TEXT]', rawPayments.data [LOG_TEXT] rawPayments.data.length : 0);

		if (rawPayments.data && rawPayments.data.length > 0) {
			rawPayments.data.forEach((item, index) => {
				console.error(`[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]{index + 1}��[LOG_TEXT]ord_id: ${item.ord_id}`);
				console.error(`[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]{index + 1}��[LOG_TEXT]pay_action: ${item.pay_action}`);
				console.error(`[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]{index + 1}��[LOG_TEXT]pay_time_str: "${item.pay_time_str}"`);
				console.error(`[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]{index + 1}��[LOG_TEXT]pay_time: ${item.pay_time} ([LOG_TEXT]����2[LOG_TEXT]��: ${typeof item.pay_time})`);
				console.error(`[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]{index + 1}��[LOG_TEXT]operator_id: ${item.operator_id}`);
				console.error('---');
			});
		} else {
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]fangtai_ord_payments [LOG_TEXT]�訨��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|��[LOG_TEXT]);
		}

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]1.1: ��[LOG_TEXT]��[LOG_TEXT] fangtai_ord [LOG_TEXT]..');
		const rawOrders = await db.collection('fangtai_ord').limit(3).get();
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] fangtai_ord [LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]imit 3��[LOG_TEXT]', rawOrders.data [LOG_TEXT] rawOrders.data.length : 0);
		if (rawOrders.data && rawOrders.data.length > 0) {
			rawOrders.data.forEach((item, index) => {
				console.error(`[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] fangtai_ord [LOG_TEXT]{index + 1}��[LOG_TEXT]`, {
					ord_id: item.ord_id,
					hotel_id: item.hotel_id,
					ord_status: item.ord_status
				});
			});
		} else {
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]fangtai_ord [LOG_TEXT]�訨��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
		}

		// [Chinese comment removed]
		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]2: [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���訦[LOG_TEXT]��[LOG_TEXT]..');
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

		// [Chinese comment removed]
		aggregation = aggregation.addFields({
			ord_info: $.arrayElemAt(['$ord_info', 0]),
			operator_info: $.arrayElemAt(['$operator_info', 0])
		});

		// [Chinese comment removed]
		aggregation = aggregation.lookup({
			from: 'person',
			localField: 'operator_info.person_id',
			foreignField: 'person_id',
			as: 'person_info'
		});

		// [Chinese comment removed]
			'ord_info.hotel_id': hotel_id
		};

		// [Chinese comment removed]
		if (!include_non_billable) {
			matchConditions.$or = [
				{ 'ord_info.ord_status': { $ne: '[TEXT]��[TEXT] } }, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]				{ 'ord_info.cancel_bill_needed': true } // ��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			];
		}

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]3: ��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]..');
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]���ID[LOG_TEXT]��a[LOG_TEXT]', hotel_id);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:', include_non_billable);
		if (!include_non_billable) {
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]cancel_bill_needed=false��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]3[LOG_TEXT]');
		} else {
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]');
		}

		// [Chinese comment removed]
			matchConditions.pay_time_str = {};

			if (date_a) {
				const startStr = date_a + ' 00:00:00';
				matchConditions.pay_time_str.$gte = startStr;
				console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]������[LOG_TEXT]��[LOG_TEXT]:', startStr);
			}

			if (date_b) {
				const endStr = date_b + ' 23:59:59';
				matchConditions.pay_time_str.$lte = endStr;
				console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��|[LOG_TEXT]��[LOG_TEXT]', endStr);
			}

			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(matchConditions.pay_time_str));
		}

		// [Chinese comment removed]
			matchConditions.ord_id = new RegExp(ord_id, 'i');
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]', ord_id);
		}

		// [Chinese comment removed]
			matchConditions.operator_id = { $in: operator_ids };
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]', operator_ids);
		}

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(matchConditions, null, 2));

		// [Chinese comment removed]

		// [Chinese comment removed]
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
			tenant_name: '$ord_info.tenant_name', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			ord_status: '$ord_info.ord_status' // [TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]		});

		// [Chinese comment removed]
		aggregation = aggregation.sort({
			pay_time_str: -1
		});

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]4: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
		// [Chinese comment removed]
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
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]�騦[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]�����[LOG_TEXT]:', total);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] count��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(countRes.data || []));

		if (total === 0) {
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]�騦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]���');
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]]   1. hotel_id ��[LOG_TEXT]��[LOG_TEXT]�訦[LOG_TEXT]);
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]]   2. pay_time_str ��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]);
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]]   3. ord_id ��[LOG_TEXT]��[LOG_TEXT]3��[LOG_TEXT]1a fangtai_ord [LOG_TEXT]�訨[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
		}

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]5: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] (page=' + page + ', pageSize=' + pageSize + ')...');
		const skip = (page - 1) * pageSize;
		aggregation = aggregation.skip(skip).limit(pageSize);

		const res = await aggregation.end();
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', res.data [LOG_TEXT] res.data.length : 0);
		if (res.data && res.data.length > 0) {
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]', JSON.stringify((res.data || []).slice(0, 3), null, 2));
		}

		// [Chinese comment removed]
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

		// [Chinese comment removed]
		let groupMap = new Map();
		if (groupIdSet.size > 0) {
			const groupIds = Array.from(groupIdSet);
			const groupRes = await db.collection('hotel_group')
				.where({ group_id: dbCmd.in(groupIds) })
				.field({ group_id: true, group_name: true })
				.get();
			(groupRes.data || []).forEach(g => {
				if (g && g.group_id) {
					groupMap.set(g.group_id, g.group_name || '��[TEXT]��[TEXT]');
				}
			});
		}

		// [Chinese comment removed]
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

		// [Chinese comment removed]
		list.forEach(row => {
			const oid = row.operator_id || '';
			if (!oid) return;
			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				const gname = groupMap.get(gid);
				if (gname) {
					row.operator_name = gname + '[TEXT]��[TEXT];
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]6: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
		const chartData = await calculateChartData_Report(event, db, dbCmd, $, matchConditions);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(chartData));

		console.error('==================== [[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT] ====================');
		return {
			code: 0,
			data: {
				list: list,
				total: total,
				chartData: chartData
			}
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��] ��[LOG_TEXT]�訦[LOG_TEXT]��:', error.stack);
		return {
			code: -1,
			message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}
/**
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��-[TEXT]��[TEXT]��[TEXT]2��[TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 */
async function calculateChartData_Report(event, db, dbCmd, $, matchConditions) {
	try {
		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(matchConditions));

		// [Chinese comment removed]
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
							$.eq(['$pay_action', '��[TEXT]��[TEXT]��[TEXT]']),
							$.eq(['$pay_action', '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]]),
							$.eq(['$pay_action', '��[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]'])
						]),
						then: '$pay_amount',
						else: 0
					})
				),
				totalExpense: $.sum(
					$.cond({
						if: $.or([
							$.eq(['$pay_action', '��[TEXT]a[TEXT]��[TEXT]��[TEXT]']),
							$.eq(['$pay_action', '��[TEXT]a[TEXT]��[TEXT]])
						]),
						then: '$pay_amount',
						else: 0
					})
				)
			})
			.end();

		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(statsRes.data || []));

		// [Chinese comment removed]
		const categories = [];
		const data = [];

		if (statsRes.data && statsRes.data.length > 0) {
			// [Chinese comment removed]

			// [Chinese comment removed]
			const statsMap = new Map();
			statsRes.data.forEach(item => {
				const payType = item._id || '��[TEXT]';
				const net = (item.totalIncome || 0) - (item.totalExpense || 0);
				statsMap.set(payType, net);
			});

			// [Chinese comment removed]
			payTypeOrder.forEach(payType => {
				if (statsMap.has(payType)) {
					categories.push(payType);
					data.push(statsMap.get(payType));
					statsMap.delete(payType); // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
				}
			});

			// [Chinese comment removed]
			otherPayTypes.forEach(payType => {
				categories.push(payType);
				data.push(statsMap.get(payType));
			});
		}

		return {
			categories: categories,
			series: [{
				name: '��[TEXT]����o[TEXT]-��[TEXT]-',
				data: data
			}]
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		return {
			categories: [],
			series: [{
				name: '��[TEXT]����o[TEXT]-��[TEXT]-',
				data: []
			}]
		};
	}
}

/**
 * [TEXT]��[TEXT]-Excel��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 */
async function exportPaymentFinance_Report(event, db, dbCmd, $) {
	console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] exportPaymentFinance [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', event);

	const {
		hotel_id,
		date_a,
		date_b,
		ord_id,
		operator_ids,
		include_non_billable = false // ��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]	} = event;

	if (!hotel_id) {
		return { code: -1, message: '[TEXT]��hotel_id��[TEXT]' };
	}

	try {
		// [Chinese comment removed]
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

		// [Chinese comment removed]
		if (!include_non_billable) {
			matchConditions.$or = [
				{ 'ord_info.ord_status': { $ne: '[TEXT]��[TEXT] } }, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]				{ 'ord_info.cancel_bill_needed': true } // ��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			];
		}

		// [Chinese comment removed]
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
			tenant_name: '$ord_info.tenant_name', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			ord_status: '$ord_info.ord_status' // [TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]		});

		// [Chinese comment removed]
		aggregation = aggregation.sort({
			pay_time_str: -1
		});

		// [Chinese comment removed]
		const list = res.data || [];

		// [Chinese comment removed]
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
					groupMap.set(g.group_id, g.group_name || '��[TEXT]��[TEXT]');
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
					row.operator_name = gname + '[TEXT]��[TEXT];
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', list.length);

		return {
			code: 0,
			data: {
				list: list,
				url: null
			},
			message: '��[TEXT]��[TEXT]��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]lsx[TEXT]��[TEXT]3[TEXT]����[TEXT]
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		return {
			code: -1,
			message: '[TEXT]��[TEXT]-[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}
/**
 * [TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]�����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function accbookFinance_Report(event, db, dbCmd, $) {
	console.error('==================== [[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]====================');
	console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]:', JSON.stringify(event, null, 2));

	const {
		hotel_id,
		date_a,
		date_b,
		io_type, // ��[TEXT]����o[TEXT]/��[TEXT]-/null��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
		operator_ids,
		page = 1,
		pageSize = 20
	} = event;

	if (!hotel_id) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��] [LOG_TEXT]��hotel_id��[LOG_TEXT]');
		return { code: -1, message: '[TEXT]��hotel_id��[TEXT]' };
	}

	try {
		// [Chinese comment removed]
		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]1: [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���訦[LOG_TEXT]��[LOG_TEXT]..');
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

		// [Chinese comment removed]
		aggregation = aggregation.addFields({
			hotel_info: $.arrayElemAt(['$hotel_info', 0]),
			operator_info: $.arrayElemAt(['$operator_info', 0])
		});

		// [Chinese comment removed]
		aggregation = aggregation.lookup({
			from: 'person',
			localField: 'operator_info.person_id',
			foreignField: 'person_id',
			as: 'person_info'
		});

		// [Chinese comment removed]
			hotel_id: hotel_id
		};

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]2: ��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]..');
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]���ID[LOG_TEXT]��a[LOG_TEXT]', hotel_id);

		// [Chinese comment removed]
			matchConditions.book_time_str = {};

			if (date_a) {
				const startStr = date_a + ' 00:00:00';
				matchConditions.book_time_str.$gte = startStr;
				console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]������[LOG_TEXT]��[LOG_TEXT]:', startStr);
			}

			if (date_b) {
				const endStr = date_b + ' 23:59:59';
				matchConditions.book_time_str.$lte = endStr;
				console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��|[LOG_TEXT]��[LOG_TEXT]', endStr);
			}

			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(matchConditions.book_time_str));
		}

		// [Chinese comment removed]
			matchConditions.io_type = io_type;
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]', io_type);
		}

		// [Chinese comment removed]
			matchConditions.operater_id = { $in: operator_ids };
			console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]', operator_ids);
		}

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(matchConditions, null, 2));

		// [Chinese comment removed]

		// [Chinese comment removed]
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

		// [Chinese comment removed]
		aggregation = aggregation.sort({
			book_time_str: -1
		});

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]3: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
		// [Chinese comment removed]
		const countRes = await db.collection('acc_book')
			.aggregate()
			.match(matchConditions)
			.count('total')
			.end();

		const total = countRes.data && countRes.data.length > 0 ? countRes.data[0].total : 0;
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]�騦[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]�����[LOG_TEXT]:', total);
		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]4: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] (page=' + page + ', pageSize=' + pageSize + ')...');
		const skip = (page - 1) * pageSize;
		aggregation = aggregation.skip(skip).limit(pageSize);
		const res = await aggregation.end();
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', res.data [LOG_TEXT] res.data.length : 0);

		// [Chinese comment removed]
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

		// [Chinese comment removed]
		let groupMap = new Map();
		if (groupIdSet.size > 0) {
			const groupIds = Array.from(groupIdSet);
			const groupRes = await db.collection('hotel_group')
				.where({ group_id: dbCmd.in(groupIds) })
				.field({ group_id: true, group_name: true })
				.get();
			(groupRes.data || []).forEach(g => {
				if (g && g.group_id) {
					groupMap.set(g.group_id, g.group_name || '��[TEXT]��[TEXT]');
				}
			});
		}

		// [Chinese comment removed]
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

		// [Chinese comment removed]
		list.forEach(row => {
			const oid = row.operater_id || '';
			if (!oid) return;
			if (typeof oid === 'string' && oid.indexOf('GROUP_ADMIN_') === 0) {
				const gid = oid.substring('GROUP_ADMIN_'.length);
				const gname = groupMap.get(gid);
				if (gname) {
					row.operator_name = gname + '[TEXT]��[TEXT];
				}
			} else {
				const name = operaterMap.get(oid);
				if (name) {
					row.operator_name = name;
				}
			}
		});

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]5: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
		const chartData = await calculateAccbookChartData_Report(event, db, dbCmd, $, matchConditions);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(chartData));

		console.error('==================== [[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT] ====================');
		return {
			code: 0,
			data: {
				list: res.data || [],
				total: total,
				chartData: chartData
			}
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��] ��[LOG_TEXT]�訦[LOG_TEXT]��:', error.stack);
		return {
			code: -1,
			message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}

/**
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]��[TEXT]1[TEXT]��㨦[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]2o[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function calculateAccbookChartData_Report(event, db, dbCmd, $, matchConditions) {
	try {
		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(matchConditions));

		// [Chinese comment removed]
		const statsRes = await db.collection('acc_book')
			.aggregate()
			.match(matchConditions)
			.group({
				_id: '$pay_type',
				totalIncome: $.sum(
					$.cond({
						if: $.eq(['$io_type', '��[TEXT]����o[TEXT]']),
						then: '$amount',
						else: 0
					})
				),
				totalExpense: $.sum(
					$.cond({
						if: $.eq(['$io_type', '��[TEXT]-']),
						then: '$amount',
						else: 0
					})
				)
			})
			.end();

		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(statsRes.data || []));

		// [Chinese comment removed]
		const categories = [];
		const data = [];

		if (statsRes.data && statsRes.data.length > 0) {
			// [Chinese comment removed]

			// [Chinese comment removed]
			const statsMap = new Map();
			statsRes.data.forEach(item => {
				const payType = item._id || '��[TEXT]';
				const net = (item.totalIncome || 0) - (item.totalExpense || 0);
				statsMap.set(payType, net);
			});

			// [Chinese comment removed]
			payTypeOrder.forEach(payType => {
				if (statsMap.has(payType)) {
					categories.push(payType);
					data.push(statsMap.get(payType));
					statsMap.delete(payType); // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
				}
			});

			// [Chinese comment removed]
			otherPayTypes.forEach(payType => {
				categories.push(payType);
				data.push(statsMap.get(payType));
			});
		}

		return {
			categories: categories,
			series: [{
				name: '��[TEXT]����o[TEXT]-��[TEXT]-',
				data: data
			}]
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		return {
			categories: [],
			series: [{
				name: '��[TEXT]����o[TEXT]-��[TEXT]-',
				data: []
			}]
		};
	}
}

/**
 * [TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]�����[TEXT]a[TEXT]��[TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 */
async function exportAccbookFinance_Report(event, db, dbCmd, $) {
	console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]-[LOG_TEXT]��] exportAccbookFinance [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', event);

	const {
		hotel_id,
		date_a,
		date_b,
		io_type, // ��[TEXT]����o[TEXT]/��[TEXT]-/null��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
		operator_ids
	} = event;

	if (!hotel_id) {
		return { code: -1, message: '[TEXT]��hotel_id��[TEXT]' };
	}

	try {
		// [Chinese comment removed]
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

		// [Chinese comment removed]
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

		// [Chinese comment removed]
			matchConditions.io_type = io_type;
		}

		// [Chinese comment removed]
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
			operator_name: $.arrayElemAt(['$person_info.name', 0])
		});

		// [Chinese comment removed]
		aggregation = aggregation.sort({
			book_time_str: -1
		});

		// [Chinese comment removed]

		console.log('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]-[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', res.data [LOG_TEXT] res.data.length : 0);

		return {
			code: 0,
			data: {
				list: res.data || [],
				url: null
			},
			message: '��[TEXT]��[TEXT]��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]lsx[TEXT]��[TEXT]3[TEXT]����[TEXT]
		};
	} catch (error) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��] [LOG_TEXT]��[LOG_TEXT]-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		return {
			code: -1,
			message: '[TEXT]��[TEXT]-[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}

/**
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function dashboardReport(event, db, dbCmd, $) {
	console.error('==================== [[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]====================');
	console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]:', JSON.stringify(event, null, 2));

	const {
		hotel_id,
		dateA,
		dateB,
		granularity = 'daily',
		rangeMode,
		room_statuses,
		channels,
		spec_ids,
		pay_types,
		keyword,
		show_arrear
	} = event;

	if (!hotel_id) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��] [LOG_TEXT]��hotel_id��[LOG_TEXT]');
		return { code: -1, message: '[TEXT]��hotel_id��[TEXT]' };
	}

	if (!dateA || !dateB) {
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��] [LOG_TEXT]����[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]');
		return { code: -1, message: '[TEXT]����[TEXT]|[TEXT]1[TEXT]��[TEXT]' };
	}

	try {
		// [Chinese comment removed]
			hotel_id: hotel_id
		};

		// [Chinese comment removed]
		const startDateStr = dateA + ' 00:00:00';
		const endDateStr = dateB + ' 23:59:59';
		baseMatch.ord_time_str = {
			$gte: startDateStr,
			$lte: endDateStr
		};

		// [Chinese comment removed]
			baseMatch.ord_status = dbCmd.in(room_statuses);
		}

		// [Chinese comment removed]
			baseMatch.ord_from = dbCmd.in(channels);
		}

		// [Chinese comment removed]
			baseMatch.ord_pay_type = dbCmd.in(pay_types);
		}

		// [Chinese comment removed]
		if (keyword && keyword.trim()) {
			const keywordPattern = new RegExp(keyword.trim(), 'i');
			baseMatch.$or = [
				{ tenant_name: keywordPattern },
				{ phone_no: keywordPattern }
			];
		}

		// [Chinese comment removed]
		if (show_arrear) {
			baseMatch.arrears_amount = dbCmd.gt(0);
		}

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(baseMatch, null, 2));

		// [Chinese comment removed]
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
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]:', allOrders.length);

		// [Chinese comment removed]
			if (ord.ord_status === '[TEXT]��[TEXT] && ord.cancel_bill_needed === false) {
				return false; // ��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			}
			return true;
		});

		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', validOrders.length);

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] [LOG_TEXT]��1[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]', summary);

		// [Chinese comment removed]
		const daily = await calculateDaily(validOrders, granularity, dateA, dateB);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', daily.length);

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]:', byPayType.length, '[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]:', byChannel.length, '[LOG_TEXT]-��[LOG_TEXT]);

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', bySpec.length, '[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]');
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
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
		console.error('[[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��] ��[LOG_TEXT]�訦[LOG_TEXT]��:', error.stack);
		return {
			code: -1,
			message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}
/**
 * [TEXT]��1[TEXT]��a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function calculateSummary(db, dbCmd, hotel_id, validOrders, allOrders, dateA, dateB) {
	// [Chinese comment removed]

	// [Chinese comment removed]

	// [Chinese comment removed]
	const cancelRate = allOrders.length > 0 ? cancelledOrders / allOrders.length : 0;

	// [Chinese comment removed]
	const revenue = validOrders.reduce((sum, ord) => sum + (ord.total_price || 0), 0);

	// [Chinese comment removed]
	const arrearsAmount = validOrders.reduce((sum, ord) => sum + (ord.arrears_amount || 0), 0);

	// [Chinese comment removed]
	let roomNights = 0;
	let occupiedRoomNights = 0;

	// [Chinese comment removed]
	const startDate = new Date(dateA);
	const endDate = new Date(dateB);
	const dayCount = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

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

		// [Chinese comment removed]
			if (room.check_in_time && room.check_out_time) {
				const checkIn = new Date(room.check_in_time);
				const checkOut = new Date(room.check_out_time);
				const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
				roomNights += nights > 0 ? nights : 0;

				// [Chinese comment removed]
				if (room.room_status === '[TEXT]�̡�[TEXT] || room.room_status === '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]) {
					// [Chinese comment removed]
					const overlapStart = checkIn > startDate ? checkIn : startDate;
					const overlapEnd = checkOut < endDate ? checkOut : endDate;

					// [Chinese comment removed]
					if (overlapStart < overlapEnd) {
						const overlapNights = Math.ceil((overlapEnd - overlapStart) / (1000 * 60 * 60 * 24));
						occupiedRoomNights += overlapNights > 0 ? overlapNights : 0;
					}
				}
			}
		});
	}

	// [Chinese comment removed]
	const hotelRoomsRes = await db.collection('hotel_room')
		.where({ hotel_id: hotel_id })
		.count();
	const totalRooms = hotelRoomsRes.total || 0;

	// [Chinese comment removed]
	const occupancy = (totalRooms > 0 && dayCount > 0)
		? occupiedRoomNights / (totalRooms * dayCount)
		: 0;

	// [Chinese comment removed]
	const adr = roomNights > 0 ? revenue / roomNights : 0;

	// [Chinese comment removed]
	const revpar = (totalRooms > 0 && dayCount > 0)
		? revenue / (totalRooms * dayCount)
		: 0;

	return {
		orders,
		cancelled_orders: cancelledOrders,
		cancel_rate: cancelRate,
		room_nights: roomNights,
		occupancy,
		revenue,
		adr,
		revpar,
		arrears_amount: arrearsAmount
	};
}

/**
 * [TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 */
async function calculateDaily(validOrders, granularity, dateA, dateB) {
	if (granularity === 'weekly') {
		// [Chinese comment removed]
		return calculateWeekly(validOrders, dateA, dateB);
	}

	// [Chinese comment removed]
	const dailyMap = new Map();

	validOrders.forEach(ord => {
		// [Chinese comment removed]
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

	// [Chinese comment removed]
	const daily = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return daily;
}

/**
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 */
function calculateWeekly(validOrders, dateA, dateB) {
	const weeklyMap = new Map();

	validOrders.forEach(ord => {
		const dateStr = ord.ord_time_str ? ord.ord_time_str.substring(0, 10) : '';
		if (!dateStr) return;

		// [Chinese comment removed]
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

	// [Chinese comment removed]
	const weekly = Array.from(weeklyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return weekly;
}

/**
 * ��[TEXT]3��[TEXT]��[TEXT]|[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
function getWeekKey(date) {
	const day = date.getDay();
	const diff = day === 0 [TEXT] -6 : 1 - day; // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]	const monday = new Date(date);
	monday.setDate(date.getDate() + diff);

	const sunday = new Date(monday);
	sunday.setDate(monday.getDate() + 6);

	const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	return `${fmt(monday)}~${fmt(sunday)}`;
}

/**
 * [TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]�騦[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function calculateDailyStatusStack(allOrders, granularity, dateA, dateB) {
	if (granularity === 'weekly') {
		// [Chinese comment removed]
		return calculateWeeklyStatusStack(allOrders, dateA, dateB);
	}

	// [Chinese comment removed]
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

		// [Chinese comment removed]
		if (ord.ord_status === '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT] || ord.ord_status === '[TEXT]��[TEXT]) {
			dayData.reserved += 1;
		} else if (ord.ord_status === '[TEXT]�̡�[TEXT] || ord.ord_status === '��[TEXT]��[TEXT]��[TEXT]��[TEXT]') {
			dayData.occupied += 1;
		} else if (ord.ord_status === '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT] || ord.ord_status === '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]) {
			dayData.checkout += 1;
		} else if (ord.ord_status === '[TEXT]��[TEXT]) {
			dayData.cancelled += 1;
		}
	});

	// [Chinese comment removed]
	const daily = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return daily;
}

/**
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]�騦[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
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

		if (ord.ord_status === '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT] || ord.ord_status === '[TEXT]��[TEXT]) {
			weekData.reserved += 1;
		} else if (ord.ord_status === '[TEXT]�̡�[TEXT] || ord.ord_status === '��[TEXT]��[TEXT]��[TEXT]��[TEXT]') {
			weekData.occupied += 1;
		} else if (ord.ord_status === '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT] || ord.ord_status === '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]) {
			weekData.checkout += 1;
		} else if (ord.ord_status === '[TEXT]��[TEXT]) {
			weekData.cancelled += 1;
		}
	});

	const weekly = Array.from(weeklyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

	return weekly;
}

/**
 * ��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]2o[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] * [TEXT]��[TEXT]fangtai_ord_payments [TEXT]|[TEXT]��[TEXT]��[TEXT]�����[TEXT]��[TEXT]
 */
async function calculateByPayType(db, dbCmd, validOrders) {
	console.error('[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2o[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', validOrders.length);

	if (validOrders.length === 0) {
		console.error('[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]3[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
		return [];
	}

	const ordIds = validOrders.map(ord => ord.ord_id);
	console.error('[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]ID��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]5[LOG_TEXT]��[LOG_TEXT]:', ordIds.slice(0, 5));

	// [Chinese comment removed]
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
	console.error('[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]:', payments.length);

	// [Chinese comment removed]
	if (payments.length === 0) {
		console.error('[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]1-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]2��[LOG_TEXT]');
		return [];
	}
	// [Chinese comment removed]

	payments.forEach((payment, index) => {
		const payType = payment.pay_type || '��[TEXT]';
		const payAmount = payment.pay_amount || 0;

		// [Chinese comment removed]
			console.error(`[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]2��[LOG_TEXT] ${index + 1}:`, {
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
				count: 0, // ��[TEXT]2��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]				total_amount: 0 // ��[TEXT]���[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			});
		}

		const data = payTypeMap.get(payType);
		data.count += 1;
		data.total_amount += payAmount;
	});
	// [Chinese comment removed]

	console.error('[��[LOG_TEXT]2��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(payTypes, null, 2));

	return payTypes;
}

/**
 * ��[TEXT]��[TEXT]-��[TEXT]2o[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
async function calculateByChannel(validOrders) {
	const channelMap = new Map();

	validOrders.forEach(ord => {
		const channel = ord.ord_from || '��[TEXT]';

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

	// [Chinese comment removed]

	return byChannel;
}
/**
 * ��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]2o[TEXT]�騦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 * ��[TEXT]o[TEXT]��[TEXT]��[TEXT]-[TEXT]angtai_ord_room -> hotel_room -> hotel_room_spec
 * [TEXT]��[TEXT]��[TEXT]��[TEXT]���[TEXT]��[TEXT]3[TEXT]�쨦[TEXT]��[TEXT] room_night_price
 */
async function calculateBySpec(db, dbCmd, validOrders) {
	console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ========== [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2o[LOG_TEXT]==========');
	console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', validOrders.length);
	const ordIds = validOrders.map(ord => ord.ord_id);
	console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]ID��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]5[LOG_TEXT]��[LOG_TEXT]:', ordIds.slice(0, 5));

	if (ordIds.length === 0) {
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]3[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
		return [];
	}

	try {
		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]1: ��[LOG_TEXT]��[LOG_TEXT] fangtai_ord_room');

		// [Chinese comment removed]
		const totalRoomsRes = await db.collection('fangtai_ord_room')
			.count();
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] fangtai_ord_room [LOG_TEXT]|a[LOG_TEXT]�����[LOG_TEXT]:', totalRoomsRes.total);

		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: db.command.in(ordIds)
			})
			.get();

		const ordRooms = ordRoomsRes.data || [];
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]:', ordRooms.length);

		if (ordRooms.length > 0) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]�쨦[LOG_TEXT]', {
				ord_room_id: ordRooms[0].ord_room_id,
				ord_id: ordRooms[0].ord_id,
				room_id: ordRooms[0].room_id,
				room_night_price: ordRooms[0].room_night_price
			});
		} else {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]1-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]..');

			// [Chinese comment removed]
			if (ordIds.length > 0) {
				const firstOrdId = ordIds[0];
				console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]D:', firstOrdId);

				const testRoomRes = await db.collection('fangtai_ord_room')
					.where({
						ord_id: firstOrdId
					})
					.get();

				console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', testRoomRes.data.length);
				if (testRoomRes.data.length > 0) {
					console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', testRoomRes.data[0]);
				}
			}

			return [];
		}

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]2: [LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]);

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] fangtai_ord_room ��[LOG_TEXT]��[LOG_TEXT]1��:', {
			ord_room_id: sampleOrdRoom.ord_room_id,
			room_id: sampleOrdRoom.room_id,
			room_id_type: typeof sampleOrdRoom.room_id
		});

		// [Chinese comment removed]
		const hotelRoomRes = await db.collection('hotel_room')
			.where({
				room_id: sampleOrdRoom.room_id
			})
			.get();

		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] hotel_room [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]����[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]room_id:', {
			room_id: sampleOrdRoom.room_id,
			found: hotelRoomRes.data.length > 0,
			data: hotelRoomRes.data.length > 0 ? hotelRoomRes.data[0] : null
		});

		// [Chinese comment removed]
			.limit(1)
			.get();

		if (hotelRoomSampleRes.data.length > 0) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] hotel_room [LOG_TEXT]|[LOG_TEXT]����[LOG_TEXT]�����[LOG_TEXT]', {
				room_id: hotelRoomSampleRes.data[0].room_id,
				room_id_type: typeof hotelRoomSampleRes.data[0].room_id,
				hotel_room_spec_id: hotelRoomSampleRes.data[0].hotel_room_spec_id
			});
		}

		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]3: ��[LOG_TEXT]-[LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ggregate ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]');

		// [Chinese comment removed]
		// [Chinese comment removed]
		const roomIds = ordRooms.map(r => r.room_id);
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT] room_id ��[LOG_TEXT]��[LOG_TEXT]o:', roomIds.length);

		// [Chinese comment removed]
			.where({
				room_id: dbCmd.in(roomIds)
			})
			.get();

		const hotelRooms = hotelRoomsRes.data || [];
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]hotel_room [LOG_TEXT]��[LOG_TEXT]', hotelRooms.length);

		if (hotelRooms.length === 0) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]�訦[LOG_TEXT]-��otel_room [LOG_TEXT]�訨[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
			return [];
		}

		// [Chinese comment removed]
		const specIds = [...new Set(hotelRooms.map(r => r.hotel_room_spec_id).filter(id => id))];
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��ID:', specIds);

		// [Chinese comment removed]
		const specsRes = await db.collection('hotel_room_spec')
			.where({
				hotel_spec_id: dbCmd.in(specIds)
			})
			.get();

		const specs = specsRes.data || [];
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]hotel_room_spec [LOG_TEXT]��[LOG_TEXT]', specs.length);

		if (specs.length === 0) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]�訦[LOG_TEXT]-��otel_room_spec [LOG_TEXT]�訨[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��o��[LOG_TEXT]��[LOG_TEXT]��');
			return [];
		}

		// [Chinese comment removed]
		const roomToSpecMap = new Map();
		hotelRooms.forEach(room => {
			roomToSpecMap.set(room.room_id, room.hotel_room_spec_id);
		});

		const specMap = new Map();
		specs.forEach(spec => {
			specMap.set(spec.hotel_spec_id, spec);
		});

		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]');

		// [Chinese comment removed]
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

		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]:', rooms.length);

		if (rooms.length === 0) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]');
			return [];
		}

		// [Chinese comment removed]
			console.error(`[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]${i + 1} ��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]`, JSON.stringify(rooms[i], null, 2));
		}

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] [LOG_TEXT]��[LOG_TEXT]4: ��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�騦[LOG_TEXT]');
		const revenueMap = new Map();

		rooms.forEach((room, index) => {
			const specId = room.spec_id || 'unknown';
			const specName = room.spec_name || '��[TEXT]';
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

		// [Chinese comment removed]
		const bySpec = Array.from(revenueMap.values()).sort((a, b) => b.revenue - a.revenue);

		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]2o[LOG_TEXT]2����[LOG_TEXT]', JSON.stringify(bySpec, null, 2));
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ========== [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT] ==========');

		return bySpec;
	} catch (error) {
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��:', error);
		console.error('[��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]�訦[LOG_TEXT]��:', error.stack);
		return [];
	}
}

/**
 * [TEXT]��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
 */
async function calculateDetails(db, validOrders, granularity, dateA, dateB) {
	// [Chinese comment removed]

	validOrders.forEach(ord => {
		const dateStr = ord.ord_time_str ? ord.ord_time_str.substring(0, 10) : '';
		const channel = ord.ord_from || '��[TEXT]';

		if (!dateStr) return;

		const key = `${dateStr}_${channel}`;

		if (!detailMap.has(key)) {
			detailMap.set(key, {
				date: dateStr,
				channel,
				orders: 0,
				revenue: 0,
				cancelled_orders: 0
			});
		}

		const detail = detailMap.get(key);
		detail.orders += 1;
		detail.revenue += ord.total_price || 0;

		if (ord.ord_status === '[TEXT]��[TEXT]) {
			detail.cancelled_orders += 1;
		}
	});

	// [Chinese comment removed]
	const details = Array.from(detailMap.values()).map(detail => {
		const cancelRate = detail.orders > 0 ? detail.cancelled_orders / detail.orders : 0;
		return {
			...detail,
			spec_name: '-', // [TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			room_nights: 0, // [TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]			occupancy: 0,
			adr: 0,
			revpar: 0,
			cancel_rate: cancelRate
		};
	});

	// [Chinese comment removed]

	return details;
}
/**
 * ��[TEXT]|��a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT] */
function buildMockDashboardData(dateA, dateB, granularity) {
	const today = new Date();
	const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

	if (granularity === 'weekly') {
		// [Chinese comment removed]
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
			{ channel: '��[TEXT]��[TEXT]1a[TEXT]', revenue: 18000 },
			{ channel: '[TEXT]o[TEXT]��[TEXT]', revenue: 15000 },
			{ channel: '��[TEXT]����2[TEXT]�騦[TEXT]������[TEXT]', revenue: 9000 },
			{ channel: '[TEXT]��[TEXT]��[TEXT]��[TEXT]', revenue: 6000 }
		];

		const bySpec = [
			{ spec_id: 'A', spec_name: '[TEXT]�㣤��[TEXT]��[TEXT], revenue: 18000 },
			{ spec_id: 'B', spec_name: '��[TEXT]��[TEXT]�㣤��[TEXT]��[TEXT], revenue: 21000 },
			{ spec_id: 'C', spec_name: '[TEXT]��[TEXT]��[TEXT]��', revenue: 12000 }
		];

		const details = weeks.map(w => ({
			date: w.label,
			channel: '��[TEXT]��[TEXT]1a[TEXT]',
			spec_name: '[TEXT]�㣤��[TEXT]��[TEXT],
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

	// [Chinese comment removed]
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
		{ channel: '��[TEXT]��[TEXT]1a[TEXT]', revenue: Math.round(total * 0.3) },
		{ channel: '[TEXT]o[TEXT]��[TEXT]', revenue: Math.round(total * 0.27) },
		{ channel: '��[TEXT]����2[TEXT]�騦[TEXT]������[TEXT]', revenue: Math.round(total * 0.22) },
		{ channel: '[TEXT]��[TEXT]��[TEXT]��[TEXT]', revenue: Math.round(total * 0.21) }
	];

	const bySpec = [
		{ spec_id: 'A', spec_name: '[TEXT]�㣤��[TEXT]��[TEXT], revenue: Math.round(total * 0.34) },
		{ spec_id: 'B', spec_name: '��[TEXT]��[TEXT]�㣤��[TEXT]��[TEXT], revenue: Math.round(total * 0.41) },
		{ spec_id: 'C', spec_name: '[TEXT]��[TEXT]��[TEXT]��', revenue: Math.round(total * 0.25) }
	];

	const details = days.map(d => ({
		date: d.date,
		channel: '��[TEXT]��[TEXT]1a[TEXT]',
		spec_name: '[TEXT]�㣤��[TEXT]��[TEXT],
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
// [Chinese comment removed]
/**
 * [TEXT]1[TEXT]�쨦[TEXT]a[TEXT]��[TEXT]���[TEXT] * @param {Object} event - [TEXT]��[TEXT]�㨦[TEXT]
 * @param {Object} db - ��[TEXT]��[TEXT]��[TEXT]3[TEXT] * @param {Object} dbCmd - ��[TEXT]��[TEXT]��[TEXT]3[TEXT]��[TEXT] * @param {Object} $ - ��[TEXT]��[TEXT]��[TEXT]��[TEXT] * @returns {Object} [TEXT]��[TEXT]��[TEXT]
 */
async function roomSalesReport(event, db, dbCmd, $) {
	console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ========== [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]==========');
	console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(event, null, 2));

	try {
		const { hotel_id, dateA, dateB, spec_ids } = event;

		// [Chinese comment removed]
		if (!hotel_id) {
			console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]hotel_id');
			return { code: -1, message: '[TEXT]����[TEXT]��[TEXT]���ID' };
		}
		if (!dateA || !dateB) {
			console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
			return { code: -1, message: '[TEXT]����[TEXT]|[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]' };
		}

		// [Chinese comment removed]
		const dateRange = generateDateRange(dateA, dateB);
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', dateRange);

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]1: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
		const roomsQuery = db.collection('hotel_room')
			.where({ hotel_id })
			.field({ room_id: true, room_number: true, hotel_room_spec_id: true });

		const roomsRes = await roomsQuery.get();
		const rooms = roomsRes.data || [];
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]:', rooms.length);

		if (rooms.length === 0) {
			console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]1-��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
			return {
				code: 0,
				data: { dateRange, groups: [], dailyTotals: {} }
			};
		}

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]2: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]');
		const specIds = [...new Set(rooms.map(r => r.hotel_room_spec_id).filter(id => id))];
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��ID��[LOG_TEXT]��[LOG_TEXT]:', specIds);

		const specsQuery = db.collection('hotel_room_spec')
			.where({ hotel_spec_id: dbCmd.in(specIds) })
			.field({ hotel_spec_id: true, hotel_spec_name: true, sort_order: true });

		const specsRes = await specsQuery.get();
		const specs = specsRes.data || [];
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]:', specs.length);

		// [Chinese comment removed]
		const specMap = new Map();
		specs.forEach(spec => {
			specMap.set(spec.hotel_spec_id, spec);
		});

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]3: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
		const roomIds = rooms.map(r => r.room_id);

		const ordRoomsQuery = db.collection('fangtai_ord_room')
			.where({
				room_id: dbCmd.in(roomIds),
				room_status: dbCmd.neq('[TEXT]��[TEXT]),
				check_in_time_str: dbCmd.lte(dateB + ' 23:59:59'),
				check_out_time_str: dbCmd.gte(dateA + ' 00:00:00')
			})
			.field({
				ord_room_id: true,
				room_id: true,
				daily_prices: true,
				check_in_time_str: true,
				check_out_time_str: true
			});

		const ordRoomsRes = await ordRoomsQuery.get();
		const ordRooms = ordRoomsRes.data || [];
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]:', ordRooms.length);
		if (ordRooms.length > 0) {
			console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]', JSON.stringify(ordRooms[0], null, 2));
		}

		// [Chinese comment removed]

		// [Chinese comment removed]
		const dailyTotals = {}; // date -> total_amount

		// [Chinese comment removed]
		rooms.forEach(room => {
			const spec = specMap.get(room.hotel_room_spec_id);
			if (!spec) return; // [TEXT]o[TEXT]1[TEXT]��[TEXT]a[TEXT]1[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]
			// [Chinese comment removed]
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

		// [Chinese comment removed]
			dailyTotals[date] = 0;
		});

		// [Chinese comment removed]
			const roomData = roomSalesMap.get(ordRoom.room_id);
			if (!roomData) return; // [TEXT]o[TEXT]1[TEXT]1a[TEXT]��a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]
			const dailyPrices = ordRoom.daily_prices || {};

			// [Chinese comment removed]
			if (index < 3) {
				console.error(`[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${index + 1} (${ordRoom.room_id}) ��[LOG_TEXT]��[LOG_TEXT]daily_prices:`, JSON.stringify(dailyPrices, null, 2));
			}

			// [Chinese comment removed]
			for (const [date, price] of Object.entries(dailyPrices)) {
				// [Chinese comment removed]
				if (dateRange.includes(date)) {
					// [Chinese comment removed]
					const numPrice = Number(price) || 0;
					roomData.daily_sales[date] = (roomData.daily_sales[date] || 0) + numPrice;
					dailyTotals[date] = (dailyTotals[date] || 0) + numPrice;
				}
			}
		});

		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
		// [Chinese comment removed]
		roomSalesMap.forEach((roomData, roomId) => {
			if (debugCount < 3) {
				console.error(`[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomData.room_number} (${roomData.room_id}) ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�騦[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]`, JSON.stringify(roomData.daily_sales, null, 2));
				debugCount++;
			}
		});

		// [Chinese comment removed]
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] [LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(dailyTotals, null, 2));

		// [Chinese comment removed]
		const groupMap = new Map(); // spec_id -> { spec_id, spec_name, sort_order, rooms: [] }

		roomSalesMap.forEach(roomData => {
			if (!groupMap.has(roomData.spec_id)) {
				groupMap.set(roomData.spec_id, {
					spec_id: roomData.spec_id,
					spec_name: roomData.spec_name,
					sort_order: roomData.sort_order,
					rooms: []
				});
			}

			groupMap.get(roomData.spec_id).rooms.push({
				room_id: roomData.room_id,
				room_number: roomData.room_number,
				daily_sales: roomData.daily_sales
			});
		});
		// [Chinese comment removed]
		const groups = Array.from(groupMap.values())
			.sort((a, b) => {
				// [Chinese comment removed]
					return a.sort_order - b.sort_order;
				}
				return (a.spec_name || '').localeCompare(b.spec_name || '');
			})
			.map(group => {
				// [Chinese comment removed]
					return (a.room_number || '').localeCompare(b.room_number || '', 'zh-CN', { numeric: true });
				});
				return group;
			});

		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]', groups.length);
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ========== ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT] ==========');

		// [Chinese comment removed]
		return {
			code: 0,
			message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
			data: {
				dateRange,
				groups,
				dailyTotals
			}
		};

	} catch (error) {
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]��:', error);
		console.error('[[LOG_TEXT]1[LOG_TEXT]�쨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT] ��[LOG_TEXT]�訦[LOG_TEXT]��:', error.stack);
		return {
			code: -2,
			message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}

/**
 * ��[TEXT]��[TEXT]��[TEXT]|[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]
 * @param {String} startDate - [TEXT]��[TEXT]3��[TEXT]��[TEXT]|[TEXT]1[TEXT] yyyy-MM-dd
 * @param {String} endDate - [TEXT]��[TEXT]��[TEXT]|[TEXT]1[TEXT] yyyy-MM-dd
 * @returns {Array} ��[TEXT]|[TEXT]1[TEXT]��[TEXT]2[TEXT]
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
// [Chinese comment removed]

// [Chinese comment removed]
/**
 * ��[TEXT]��[TEXT]1[TEXT]�訦[TEXT]2o[TEXT]a[TEXT]���[TEXT] * @param {Object} event - [TEXT]��[TEXT]�㨦[TEXT]
 * @param {Object} db - ��[TEXT]��[TEXT]��[TEXT]3[TEXT] * @param {Object} dbCmd - ��[TEXT]��[TEXT]��[TEXT]3[TEXT]��[TEXT] * @returns {Object} [TEXT]��[TEXT]��[TEXT]
 */
async function chuzulvReport(event, db, dbCmd) {
	console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ========== [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]==========');
	console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(event, null, 2));

	try {
		const { hotel_id, start_datetime, end_datetime } = event;

		// [Chinese comment removed]
		if (!hotel_id) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]hotel_id');
			return { code: -1, message: '[TEXT]����[TEXT]��[TEXT]���ID' };
		}
		if (!start_datetime || !end_datetime) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
			return { code: -1, message: '[TEXT]����[TEXT]|[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]' };
		}

		// [Chinese comment removed]
		const startDate = start_datetime.substring(0, 10);
		const endDate = end_datetime.substring(0, 10);

		// [Chinese comment removed]
		const dateRange = generateDateRange(startDate, endDate);
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', dateRange);

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]1: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
		const roomsRes = await db.collection('hotel_room')
			.where({
				hotel_id,
				room_status: dbCmd.neq('[TEXT]��')
			})
			.field({ room_id: true, hotel_room_spec_id: true })
			.get();

		const rooms = roomsRes.data || [];
		const totalRoomCount = rooms.length;
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', totalRoomCount);

		if (totalRoomCount === 0) {
			console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]��訦[LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
			return {
				code: 0,
				data: { dailyData: [], specList: [] }
			};
		}

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]2: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]');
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

		// [Chinese comment removed]
		const specRoomCount = new Map();
		rooms.forEach(room => {
			const specId = room.hotel_room_spec_id;
			if (specId) {
				specRoomCount.set(specId, (specRoomCount.get(specId) || 0) + 1);
			}
		});

		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]', specs.length);

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]3: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
		const roomIds = rooms.map(r => r.room_id);

		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				room_id: dbCmd.in(roomIds),
				room_status: dbCmd.neq('[TEXT]��[TEXT])
			})
			.field({
				ord_room_id: true,
				room_id: true,
				daily_prices: true
			})
			.get();

		const ordRooms = ordRoomsRes.data || [];
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', ordRooms.length);

		// [Chinese comment removed]

		// [Chinese comment removed]
		const roomSpecMap = new Map();
		rooms.forEach(room => {
			roomSpecMap.set(room.room_id, room.hotel_room_spec_id);
		});

		// [Chinese comment removed]
		const dailySpecRentedRooms = new Map(); // date -> Map(spec_id -> Set(room_id))

		dateRange.forEach(date => {
			dailyRentedRooms.set(date, new Set());
			dailySpecRentedRooms.set(date, new Map());

			// [Chinese comment removed]
			specIds.forEach(specId => {
				const specRentedMap = dailySpecRentedRooms.get(date);
				specRentedMap.set(specId, new Set());
			});
		});

		// [Chinese comment removed]
			const dailyPrices = ordRoom.daily_prices || {};
			const roomId = ordRoom.room_id;
			const specId = roomSpecMap.get(roomId);

			// [Chinese comment removed]
			for (const date in dailyPrices) {
				if (dateRange.includes(date)) {
					// [Chinese comment removed]

					// [Chinese comment removed]
						const specRentedMap = dailySpecRentedRooms.get(date);
						if (specRentedMap.has(specId)) {
							specRentedMap.get(specId).add(roomId);
						}
					}
				}
			}
		});

		// [Chinese comment removed]
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� [LOG_TEXT]��[LOG_TEXT]5: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
		const dailyData = [];

		dateRange.forEach(date => {
			const rentedCount = dailyRentedRooms.get(date).size;
			const hotelRate = totalRoomCount > 0 ? ((rentedCount / totalRoomCount) * 100).toFixed(2) + '%' : '0.00%';

			// [Chinese comment removed]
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

		// [Chinese comment removed]
		dailyData.reverse();

		// [Chinese comment removed]
		const specList = specs
			.sort((a, b) => {
				if (a.sort_order !== b.sort_order) {
					return (a.sort_order || 999) - (b.sort_order || 999);
				}
				return (a.hotel_spec_name || '').localeCompare(b.hotel_spec_name || '');
			})
			.map(spec => ({
				spec_id: spec.hotel_spec_id,
				spec_name: spec.hotel_spec_name
			}));

		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', dailyData.length, '[LOG_TEXT]);
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ========== ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT] ==========');

		return {
			code: 0,
			message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
			data: {
				dailyData,
				specList
			}
		};

	} catch (error) {
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]��:', error);
		console.error('[��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]�訦[LOG_TEXT]2o[LOG_TEXT]�� ��[LOG_TEXT]�訦[LOG_TEXT]��:', error.stack);
		return {
			code: -2,
			message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}

/**
 * [TEXT]��[TEXT]-��[TEXT]��[TEXT]1[TEXT]�訦[TEXT]2o[TEXT]a[TEXT]���[TEXT] */
async function exportChuzulvReport(event, db, dbCmd) {
	// [Chinese comment removed]
	const result = await chuzulvReport(event, db, dbCmd);
	return result;
}
// [Chinese comment removed]
// [Chinese comment removed]
/**
 * [TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]
 * @param {Object} event - [TEXT]��[TEXT]�㨦[TEXT]
 * @param {Object} db - ��[TEXT]��[TEXT]��[TEXT]3[TEXT] * @param {Object} dbCmd - ��[TEXT]��[TEXT]��[TEXT]3[TEXT]��[TEXT] * @returns {Object} [TEXT]��[TEXT]��[TEXT]
 */
async function cfromReport(event, db, dbCmd) {
	console.error('========== [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ==========');

	try {
		const { hotel_id, date_a, date_b } = event;

		// [Chinese comment removed]
		if (!hotel_id) {
			return { code: -1, message: '[TEXT]����[TEXT]��[TEXT]���ID' };
		}
		if (!date_a || !date_b) {
			return { code: -1, message: '[TEXT]����[TEXT]|[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]' };
		}

		console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', hotel_id, date_a, '��[LOG_TEXT]��[LOG_TEXT], date_b);

		// [Chinese comment removed]
		const ordersRes = await db.collection('fangtai_ord')
			.where({
				hotel_id,
				ord_status: dbCmd.neq('[TEXT]��[TEXT])
			})
			.field({
				ord_id: true,
				ord_from: true,
				ord_pay_type: true,
				total_price: true
			})
			.get();

		const orders = ordersRes.data || [];
		console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', orders.length, '[LOG_TEXT]);

		if (orders.length === 0) {
			console.error('��[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
			return {
				code: 0,
				message: '[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]o[TEXT]1��[TEXT]��[TEXT]1[TEXT],
				data: {
					chartOrderCount: { series: [] },
					chartNightCount: { series: [] },
					chartTotalRevenue: { series: [] },
					tableData: []
				}
			};
		}
		// [Chinese comment removed]
		const ordIds = orders.map(o => o.ord_id);
		const ordRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: dbCmd.in(ordIds),
				room_status: dbCmd.in(['[TEXT]�̡�[TEXT], '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]])
			})
			.field({
				ord_room_id: true,
				ord_id: true,
				check_in_time: true,
				check_out_time: true,
				daily_prices: true
			})
			.get();

		const ordRooms = ordRoomsRes.data || [];
		console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]�쨦[LOG_TEXT]', ordRooms.length, '[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');

		if (ordRooms.length === 0) {
			console.error('��[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]�䨨����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');
			return {
				code: 0,
				message: '��[TEXT]���[TEXT]�̡�[TEXT]��[TEXT]��a[TEXT]a[TEXT]��[TEXT]�䨨����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
				data: {
					chartOrderCount: { series: [] },
					chartNightCount: { series: [] },
					chartTotalRevenue: { series: [] },
					tableData: []
				}
			};
		}

		// [Chinese comment removed]
		const orderMap = new Map();
		orders.forEach(ord => {
			orderMap.set(ord.ord_id, ord);
		});

		// [Chinese comment removed]
		const statsMap = new Map();
		const ordCounted = new Map();
		let processedRooms = 0;
		let skippedRooms = 0;

		ordRooms.forEach((ordRoom) => {
			const order = orderMap.get(ordRoom.ord_id);
			if (!order) return;

			const dailyPrices = ordRoom.daily_prices || {};

			// [Chinese comment removed]
			for (const date in dailyPrices) {
				if (date >= date_a && date <= date_b) {
					hasInRange = true;
					break;
				}
			}

			if (!hasInRange) {
				skippedRooms++;
				return;
			}

			processedRooms++;
			const key = `${order.ord_from}|${order.ord_pay_type}`;

			// [Chinese comment removed]
				statsMap.set(key, {
					ord_from: order.ord_from,
					ord_pay_type: order.ord_pay_type,
					order_count: 0,
					night_count: 0,
					total_revenue: 0
				});
			}

			const stats = statsMap.get(key);

			// [Chinese comment removed]
				ordCounted.set(key, new Set());
			}
			if (!ordCounted.get(key).has(ordRoom.ord_id)) {
				ordCounted.get(key).add(ordRoom.ord_id);
				stats.order_count++;
				stats.total_revenue += Number(order.total_price) || 0;
			}

			// [Chinese comment removed]
				if (date >= date_a && date <= date_b) {
					stats.night_count++;
				}
			}
		});

		console.error('[LOG_TEXT]��[LOG_TEXT]: ��[LOG_TEXT]��[LOG_TEXT]��', processedRooms, '[LOG_TEXT] [LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]', skippedRooms, '[LOG_TEXT] ��[LOG_TEXT]2[LOG_TEXT]', statsMap.size, '[LOG_TEXT]);

		// [Chinese comment removed]
		let totalNights = 0;
		let totalRevenue = 0;

		statsMap.forEach(stats => {
			totalOrders += stats.order_count;
			totalNights += stats.night_count;
			totalRevenue += stats.total_revenue;
		});

		console.error('[LOG_TEXT]��1[LOG_TEXT]��a[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]', totalOrders, '[LOG_TEXT] ��[LOG_TEXT]', totalNights, '[LOG_TEXT] ��[LOG_TEXT]�䨨[LOG_TEXT]��[LOG_TEXT]', totalRevenue.toFixed(2), '��[LOG_TEXT]);

		// [Chinese comment removed]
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

		// [Chinese comment removed]
		tableData.sort((a, b) => b.order_count - a.order_count);

		// [Chinese comment removed]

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

		// [Chinese comment removed]
		const fromArray = Array.from(fromStatsMap.entries()).map(([from, stats]) => ({
			from,
			...stats
		})).sort((a, b) => b.order_count - a.order_count);

		// [Chinese comment removed]
		const chartOrderCount = {
			series: [{
				data: fromArray.map(item => ({
					name: item.from,
					value: item.order_count
				}))
			}]
		};

		// [Chinese comment removed]
			series: [{
				data: fromArray.map(item => ({
					name: item.from,
					value: item.night_count
				}))
			}]
		};

		// [Chinese comment removed]
			series: [{
				data: fromArray.map(item => ({
					name: item.from,
					value: item.total_revenue
				}))
			}]
		};

		console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]: [LOG_TEXT]|[LOG_TEXT]', tableData.length, '��[LOG_TEXT] ��[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]', fromArray.length, '[LOG_TEXT]);

		return {
			code: 0,
			message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
			data: {
				chartOrderCount,
				chartNightCount,
				chartTotalRevenue,
				tableData
			}
		};

	} catch (error) {
		console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��:', error.message);
		return {
			code: -2,
			message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
		};
	}
}

/**
 * [TEXT]��[TEXT]-[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]
 */
async function exportCfromReport(event, db, dbCmd) {
	// [Chinese comment removed]
	const result = await cfromReport(event, db, dbCmd);
	return result;
}
// [Chinese comment removed]

// [Chinese comment removed]

exports.main = async (event, context) => {
	// [Chinese comment removed]
		// [Chinese comment removed]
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
		return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]' }
	}

	// [Chinese comment removed]
		console.log('[fangtai-manage] action =', event.action, ' keys=', Object.keys(event || {}))
	} catch (e) { }

	try {
		// [Chinese comment removed]
		const __rawAction = String(event.action || '')
		const __normAction = __rawAction.replace(/[^a-zA-Z]/g, '').toLowerCase()
		if (__normAction === 'createaccbook' || (__normAction.includes('accbook') && __normAction.includes('create'))) {
			const data = event.data || {}
			return await createAccBookInternal(data)
		}
		switch (event.action) {
			case 'getOperators':
				// [Chinese comment removed]
				return await getOperators_Report(event, db, dbCmd, $)
			case 'paymentFinance':
				// [Chinese comment removed]
				return await paymentFinance_Report(event, db, dbCmd, $)
			case 'exportPaymentFinance':
				// [Chinese comment removed]
			case 'accbookFinance':
				// [Chinese comment removed]
			case 'exportAccbookFinance':
				// [Chinese comment removed]
			case 'roomSalesReport':
				// [Chinese comment removed]
			case 'cfromReport':
				// [Chinese comment removed]
				return await cfromReport(event, db, dbCmd)
			case 'exportCfromReport':
				// [Chinese comment removed]
			case 'chuzulvReport':
				// [Chinese comment removed]
			case 'exportChuzulvReport':
				// [Chinese comment removed]
			case 'dashboard':
				try {
					const _ = dbCmd // [TEXT]1[TEXT]��[TEXT] _ [TEXT]dbCmd��[TEXT]2[TEXT]D[TEXT]��[TEXT]��[TEXT]1-[TEXT]1[TEXT]��[TEXT]��[TEXT]
					console.log('========================================')
					console.log('[dashboard] Step 1: ��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]��1[LOG_TEXT])
					console.log('[dashboard] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]�ꨦ[LOG_TEXT]:', JSON.stringify(event, null, 2))
					console.log('[dashboard] hotel_id:', event.hotel_id)
					console.log('[dashboard] dateA:', event.dateA)
					console.log('[dashboard] dateB:', event.dateB)
					console.log('[dashboard] room_statuses:', event.room_statuses)
					console.log('[dashboard] channels:', event.channels)
					console.log('[dashboard] pay_types:', event.pay_types)
					console.log('========================================')
					const { hotel_id, dateA, dateB, rangeMode, granularity } = event
					if (!hotel_id) {
						console.error('[dashboard] Error: [LOG_TEXT]�� hotel_id') // DEBUG
						return { code: -1, message: '[TEXT]�� hotel_id' }
					}

					// [Chinese comment removed]
					let startTime, endTime
					const today = new Date()
					if (rangeMode === 'all') {
						startTime = 0
						endTime = 4102415999000 // 2100��a[TEXT]					} else if (dateA && dateB) {
						startTime = new Date(dateA + ' 00:00:00').getTime()
						endTime = new Date(dateB + ' 23:59:59').getTime()
					} else {
						// [Chinese comment removed]
						const start = new Date()
						start.setDate(end.getDate() - 29)
						start.setHours(0, 0, 0, 0)
						end.setHours(23, 59, 59, 999)
						startTime = start.getTime()
						endTime = end.getTime()
					}
					console.log('[dashboard] Step 2: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', { startTime, endTime, dateA, dateB }) // DEBUG

					// [Chinese comment removed]
					const ordersRes = await db.collection('fangtai_ord')
						.where({ hotel_id: hotel_id })
						.limit(2000)
						.get()
					const allOrders = ordersRes.data || []

					// [Chinese comment removed]
					const orderMap = {}
					allOrders.forEach(o => { orderMap[o.ord_id] = o })

					console.log('[dashboard] Step 3: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]', allOrders.length)

					// [Chinese comment removed]
					allOrders.forEach(o => {
						const s = o.ord_status || '��[TEXT]'
						ordStatusDist[s] = (ordStatusDist[s] || 0) + 1
					})
					console.log('[dashboard] Step 3.1: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT], ordStatusDist)

					// [Chinese comment removed]
						console.log('[dashboard] Step 3.2: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]�ꨦ[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]')
						allOrders.slice(0, 3).forEach((o, i) => {
							console.log(`  [LOG_TEXT]��[LOG_TEXT]${i + 1}��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:`, JSON.stringify(o, null, 2))
						})
					}

					// [Chinese comment removed]
					const allRoomOrdersResNoFilter = await db.collection('fangtai_ord_room')
						.limit(5)
						.get()

					console.log('[dashboard] Step 3.5.1: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]:', allRoomOrdersResNoFilter.data.length)
					if (allRoomOrdersResNoFilter.data.length > 0) {
						console.log('[dashboard] Step 3.5.2: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]�騦[LOG_TEXT]')
						allRoomOrdersResNoFilter.data.slice(0, 3).forEach((ro, i) => {
							console.log(`  [LOG_TEXT]${i + 1}:`, JSON.stringify({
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

					// [Chinese comment removed]
					console.log('[dashboard] Step 3.6: ��[LOG_TEXT]��[LOG_TEXT]hotel_id ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT], hotel_id =', hotel_id)
					const allRoomOrdersRes = await db.collection('fangtai_ord_room')
						.where({ hotel_id: hotel_id })
						.limit(5)
						.get()

					console.log('[dashboard] Step 3.7: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]5��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]:', allRoomOrdersRes.data.length)
					if (allRoomOrdersRes.data.length > 0) {
						console.log('[dashboard] Step 3.7: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:')
						allRoomOrdersRes.data.forEach((ro, i) => {
							console.log(`  [LOG_TEXT]${i + 1}:`, JSON.stringify({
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
						console.log('[dashboard] ��[LOG_TEXT] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��̨�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]')
					}

					// [Chinese comment removed]
					// [Chinese comment removed]
					const endDateObj = new Date(endTime)
					const startDateStr = `${startDateObj.getFullYear()}-${String(startDateObj.getMonth() + 1).padStart(2, '0')}-${String(startDateObj.getDate()).padStart(2, '0')} 00:00`
					const endDateStr = `${endDateObj.getFullYear()}-${String(endDateObj.getMonth() + 1).padStart(2, '0')}-${String(endDateObj.getDate()).padStart(2, '0')} 23:59`

					console.log('[dashboard] Step 3.8: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT], {
						startDateStr,
						endDateStr
					})
					console.log('[dashboard] Step 3.9: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]�騦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]room_id [LOG_TEXT] fangtai_ord_room��[LOG_TEXT], {
						hotel_id,
						startDateStr,
						endDateStr
					})

					// [Chinese comment removed]
					const hotelRoomsRes = await db.collection('hotel_room')
						.where({ hotel_id })
						.field({ room_id: true })
						.get()
					const hotelRoomIds = (hotelRoomsRes.data || []).map(r => r.room_id).filter(Boolean)
					console.log('[dashboard] Step 3.10: hotel_room ��[LOG_TEXT]��[LOG_TEXT]o:', (hotelRoomsRes.data || []).length, 'roomIds ��[LOG_TEXT]��[LOG_TEXT]o:', hotelRoomIds.length)

					let roomOrdersRes
					if (hotelRoomIds.length === 0) {
						console.log('[dashboard] Step 3.11: [LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT])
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
					console.log('[dashboard] Step 4: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��|��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]', roomOrders.length)

					// [Chinese comment removed]
					if (roomOrders.length > 0) {
						console.log('[dashboard] Step 4.1: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]����[LOG_TEXT]')
						roomOrders.slice(0, 3).forEach((ro, i) => {
							console.log(`  ��[LOG_TEXT]${i + 1}:`, JSON.stringify({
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
						console.log('[dashboard] ��[LOG_TEXT] [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT])
						console.log('[dashboard] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]��:', {
							hotel_id,
							startTime,
							endTime,
							'check_in_time <= endTime': endTime,
							'check_out_time >= startTime': startTime
						})
					}

					// [Chinese comment removed]
					roomOrders.forEach(ro => {
						const s = ro.room_status || '��[TEXT]'
						statusDistBefore[s] = (statusDistBefore[s] || 0) + 1
					})
					console.log('[dashboard] Step 4.1: [LOG_TEXT]��[LOG_TEXT]�訦[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT], statusDistBefore)

					// [Chinese comment removed]
					// [Chinese comment removed]
						const ord = orderMap[ro.ord_id]
						if (!ord) return false // [TEXT]��[TEXT]����[TEXT]|[TEXT]��[TEXT]��[TEXT]�訦[TEXT]o[TEXT]						const roomStatus = ro.room_status || ''
						const isCancelledRoom = roomStatus === '[TEXT]��[TEXT]
						const isMaintenanceRoom = roomStatus === '[TEXT]��'
						const hasStatusFilter = Array.isArray(event.room_statuses) && event.room_statuses.length > 0
						const wantCancelled = hasStatusFilter && event.room_statuses.includes('[TEXT]��[TEXT])

						// [Chinese comment removed]
						if (isMaintenanceRoom) return false

						// [Chinese comment removed]
						if (isCancelledRoom && !wantCancelled) return false

						// [Chinese comment removed]
							if (!event.room_statuses.includes(roomStatus)) return false
						}
						// [Chinese comment removed]
							if (!event.channels.includes(ord.ord_from)) return false
						}
						// [Chinese comment removed]
							if (!event.pay_types.includes(ord.ord_pay_type)) return false
						}
						// [Chinese comment removed]
							const kw = event.keyword.toLowerCase()
							const match = (ord.tenant_name && ord.tenant_name.toLowerCase().includes(kw)) ||
								(ord.phone_no && ord.phone_no.includes(kw)) ||
								(ord.ord_id && ord.ord_id.toLowerCase().includes(kw))
							if (!match) return false
						}
						// [Chinese comment removed]
							if (!ord.arrears_amount || ord.arrears_amount <= 0) return false
						}

						return true
					})

					// [Chinese comment removed]
					roomOrders.forEach(ro => {
						const s = ro.room_status || '��[TEXT]'
						statusDistAfter[s] = (statusDistAfter[s] || 0) + 1
					})
					console.log('[dashboard] Step 5: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]', roomOrders.length)
					console.log('[dashboard] Step 5.1: [LOG_TEXT]��[LOG_TEXT]�訦[LOG_TEXT]o��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT], statusDistAfter)

					// [Chinese comment removed]
					const d = new Date(startTime)
					const endD = new Date(endTime)
					while (d <= endD) {
						const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
						queryDates.push(ds)
						d.setDate(d.getDate() + 1)
					}
					console.log('[dashboard] Step 6: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]', queryDates.length) // DEBUG

					// [Chinese comment removed]
						orders: 0,
						cancelled_orders: 0,
						cancel_rate: 0,
						// [Chinese comment removed]
						// [Chinese comment removed]
						// [Chinese comment removed]
						// [Chinese comment removed]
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

					// [Chinese comment removed]
					const specRes = await db.collection('hotel_room_spec')
						.where({ hotel_id: hotel_id })
						.get()
					const specIdToName = {}
					specRes.data.forEach(s => {
						specIdToName[s.hotel_spec_id] = s.hotel_spec_name
					})

					// [Chinese comment removed]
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

					// [Chinese comment removed]
					let debugSampleCount = 0 // ��[TEXT]��|��[TEXT]��[TEXT]3��[TEXT]a[TEXT]����[TEXT]					let totalRevenueAccumulated = 0 // [TEXT]��[TEXT]��[TEXT]��[TEXT]					let totalNightsAccumulated = 0 // [TEXT]��[TEXT]��[TEXT]��[TEXT]

					console.log('[dashboard] Step 6.1: [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomOrders.length)
					console.log('[dashboard] Step 6.2: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]10[LOG_TEXT]��[LOG_TEXT]:', queryDates.slice(0, 10))

					roomOrders.forEach((ro, idx) => {
						const ord = orderMap[ro.ord_id]
						if (!ord) {
							if (idx < 3) console.log(`[dashboard] ��[LOG_TEXT] ��[LOG_TEXT] ${idx} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT] ord_id:`, ro.ord_id)
							return
						}

						const roomStatus = ro.room_status || ''
						const isCancelledRoom = roomStatus === '[TEXT]��[TEXT]
						const isMaintenanceRoom = roomStatus === '[TEXT]��'

						// [Chinese comment removed]
						if (isMaintenanceRoom) {
							if (idx < 3) console.log('[dashboard] [LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ord_room_id:', ro.ord_room_id)
							return
						}

						// [Chinese comment removed]
						ordIdSet.add(ro.ord_id)

						// [Chinese comment removed]
							if (idx < 3) console.log('[dashboard] [LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]2[LOG_TEXT]a[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ord_room_id:', ro.ord_room_id)
							return
						}

						// [Chinese comment removed]
						let revenueForThisRoom = 0
						let nightsForThisRoom = 0
						let dailyPricesObj = null

						// [Chinese comment removed]
							console.log(`[dashboard] ========== [LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1�� ${debugSampleCount + 1} ==========`)
							console.log(`  ord_room_id: ${ro.ord_room_id}`)
							console.log(`  ord_id: ${ro.ord_id}`)
							console.log(`  room_status: ${ro.room_status}`)
							console.log(`  room_night_price: ${ro.room_night_price}`)
							console.log(`  daily_prices [LOG_TEXT]����2[LOG_TEXT]��: ${typeof ro.daily_prices}`)
							console.log(`  daily_prices ��[LOG_TEXT]`, ro.daily_prices)
							debugSampleCount++
						}

						// [Chinese comment removed]
							dailyPricesObj = ro.daily_prices

							if (debugSampleCount <= 3) {
								console.log(`  daily_prices [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`, Object.keys(dailyPricesObj))
							}
						} else {
							if (debugSampleCount <= 3) {
								console.log(`  ��[LOG_TEXT] daily_prices [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|����[LOG_TEXT]��3)
							}
						}

						if (dailyPricesObj && typeof dailyPricesObj === 'object') {
							// [Chinese comment removed]
							queryDates.forEach(date => {
								if (dailyPricesObj[date] !== undefined) {
									const price = Number(dailyPricesObj[date]) || 0
									revenueForThisRoom += price
									nightsForThisRoom++
									if (debugSampleCount <= 3) {
										matchedDates.push(`${date}:?��?${price}`)
									}
								}
							})

							// [Chinese comment removed]
							if (debugSampleCount <= 3) {
								console.log(`  ��[LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:`, matchedDates)
								console.log(`  [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]: ${nightsForThisRoom}��[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]${revenueForThisRoom}`)
								console.log(`========================================`)
							}
						} else {
							// [Chinese comment removed]
							// [Chinese comment removed]
							const roCheckOutMs = ro.check_out_time instanceof Date ? ro.check_out_time.getTime() : ro.check_out_time
							const roStart = Math.max(roCheckInMs, startTime)
							const roEnd = Math.min(roCheckOutMs, endTime)
							const msPerDay = 24 * 60 * 60 * 1000
							nightsForThisRoom = Math.max(0, Math.ceil((roEnd - roStart) / msPerDay))
							revenueForThisRoom = ro.room_night_price || 0

							console.log('[dashboard] [LOG_TEXT]�̡ꨨ����[LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]oa[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', {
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

						// [Chinese comment removed]
						const checkInDate = new Date(ro.check_in_time)
						const dayStr = `${checkInDate.getFullYear()}-${String(checkInDate.getMonth() + 1).padStart(2, '0')}-${String(checkInDate.getDate()).padStart(2, '0')}`
						if (!dailyMap[dayStr]) dailyMap[dayStr] = { date: dayStr, revenue: 0, orders: 0 }
						dailyMap[dayStr].revenue += revenueForThisRoom

						// [Chinese comment removed]
						if (!channelMap[ch]) channelMap[ch] = { channel: ch, revenue: 0, count: 0 }
						channelMap[ch].revenue += revenueForThisRoom

						// [Chinese comment removed]
						if (!payTypeMap[pt]) payTypeMap[pt] = { pay_type: pt, total_amount: 0 }
						payTypeMap[pt].total_amount += revenueForThisRoom

						// [Chinese comment removed]
						const sname = specIdToName[sid] || '��[TEXT]��[TEXT]��[TEXT]��'
						if (!specMap[sid]) specMap[sid] = { spec_id: sid, spec_name: sname, revenue: 0 }
						specMap[sid].revenue += revenueForThisRoom
					})

					console.log('[dashboard] Step 6.3: ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]')
					console.log('[dashboard] Step 6.4: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]1:', summary.revenue)
					console.log('[dashboard] Step 6.5: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', summary.room_nights)

					// [Chinese comment removed]
					console.log('[dashboard] Step 6.6: ��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]1��[LOG_TEXT]:', summary.orders)

					// [Chinese comment removed]
					let orderTotalRevenue = 0
					ordIdSet.forEach(oid => {
						const o = orderMap[oid]
						if (o && o.total_price) {
							orderTotalRevenue += Number(o.total_price) || 0
						}
					})
					summary.order_total_revenue = orderTotalRevenue
					console.log('[dashboard] Step 6.6.1: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]order_total_revenue):', summary.order_total_revenue)

					// [Chinese comment removed]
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
								if (action === '��[TEXT]a[TEXT]��[TEXT] || action === '��[TEXT]a[TEXT]��[TEXT]��[TEXT]') {
									// [Chinese comment removed]
									paidMap[oid] -= amt
								} else {
									// [Chinese comment removed]
									paidMap[oid] += amt
								}
							})
							ordIdSet.forEach(oid => {
								if (paidMap[oid]) {
									orderActualPaid += paidMap[oid]
								}
							})
							console.log('[dashboard] Step 6.6.2: [LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]o[LOG_TEXT]a����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT](order_actual_paid):', orderActualPaid)
						} catch (payErr) {
							console.error('[dashboard] [LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]o[LOG_TEXT]a����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', payErr)
						}
					}
					summary.order_actual_paid = orderActualPaid
					// [Chinese comment removed]
					summary.arrears_amount = summary.order_total_revenue - summary.order_actual_paid
					console.log('[dashboard] Step 6.6.3: [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]���[LOG_TEXT]arrears_amount):', summary.arrears_amount)

					// [Chinese comment removed]
					allOrders.forEach(o => {
						if (o.ord_status === '[TEXT]��[TEXT]) summary.cancelled_orders++
					})
					summary.cancel_rate = allOrders.length > 0 ? summary.cancelled_orders / allOrders.length : 0
					console.log('[dashboard] Step 6.7: ��[LOG_TEXT]��[LOG_TEXT]�졤[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', summary.cancelled_orders)
					console.log('[dashboard] Step 6.8: [LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]���[LOG_TEXT]', summary.arrears_amount)

					// [Chinese comment removed]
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

					// [Chinese comment removed]
					summary.adr = summary.room_nights > 0 ? summary.revenue / summary.room_nights : 0

					try {
						const countRes = await db.collection('hotel_room').where({ hotel_id: hotel_id }).count()
						const totalRooms = countRes.total || 0
						const msPerDay = 24 * 60 * 60 * 1000
						const daysCount = Math.max(1, Math.ceil((endTime - startTime + 1000) / msPerDay))
						const totalAvailableRoomNights = totalRooms * daysCount

						if (totalAvailableRoomNights > 0) {
							summary.occupancy = summary.room_nights / totalAvailableRoomNights
							summary.revpar = summary.revenue / totalAvailableRoomNights
						}
						console.log('[dashboard] Step 7: KPI[LOG_TEXT]', { totalRooms, daysCount, totalAvailableRoomNights }) // DEBUG
					} catch (kpiErr) {
						console.error('[dashboard] KPI[LOG_TEXT]��[LOG_TEXT]����|', kpiErr)
					}

					const resultData = {
						summary,
						daily,
						byChannel,
						byPayType,
						bySpec
					}

					// [Chinese comment removed]
					console.log('[dashboard] summary:', JSON.stringify(summary))
					console.log('[dashboard] daily ��[LOG_TEXT]a[LOG_TEXT]:', daily.length)
					console.log('[dashboard] byChannel ��[LOG_TEXT]a[LOG_TEXT]:', byChannel.length, byChannel)
					console.log('[dashboard] byPayType ��[LOG_TEXT]a[LOG_TEXT]:', byPayType.length, byPayType)
					console.log('[dashboard] bySpec ��[LOG_TEXT]a[LOG_TEXT]:', bySpec.length, bySpec)
					console.log('[dashboard] =====================================')

					console.log('[dashboard] Step 8: ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]3[LOG_TEXT], JSON.stringify({ summary, dailyCount: daily.length })) // DEBUG

					return {
						code: 0,
						message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: resultData
					}

				} catch (e) {
					console.error('[dashboard] EXCEPTION:', e) // DEBUG
					return { code: -2, message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}

			case 'geocodeToMarkerLink':
				try {
					// [Chinese comment removed]
					// [Chinese comment removed]
					const address = (event && event.address) || ''
					const name = (event && event.name) || ''
					const city = (event && event.city) || ''
					const persist = !!(event && event.persist) // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]hotel��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const hotel_id = event && event.hotel_id
					if (!address || !address.trim()) {
						return { code: -1, message: '[TEXT]����[TEXT]|[TEXT]��[TEXT] address' }
					}
					// [Chinese comment removed]
					const AMAP_KEY = process.env.AMAP_WEB_KEY || ''
					if (!AMAP_KEY) {
						// [Chinese comment removed]
						const q = encodeURIComponent(address.trim())
						return { code: 0, data: { marker_link: q ? `https://uri.amap.com/search?keyword=${q}&coordinate=gaode&src=hotel&callnative=0` : '', used_fallback: true } }
					}
					// [Chinese comment removed]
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
					// [Chinese comment removed]
					if (persist && hotel_id && !isNaN(lng) && !isNaN(lat)) {
						try { await db.collection('hotel').where({ hotel_id }).update({ amap_lng: lng, amap_lat: lat }) } catch (e) { }
					}
					const nm = encodeURIComponent((name || address).trim())
					const link = `https://uri.amap.com/marker?position=${lng},${lat}&name=${nm}&coordinate=gaode&callnative=0`
					return { code: 0, data: { lng, lat, marker_link: link, used_fallback: false } }
				} catch (e) {
					return { code: -2, message: '��[TEXT]|[TEXT]��[TEXT]����|: ' + e.message }
				}

			case 'shortenUrl':
				try {
					const longUrl = (event && event.url) || ''
					if (!longUrl) return { code: -1, message: 'url required' }
					const AMAP_KEY = process.env.AMAP_WEB_KEY || ''
					if (!AMAP_KEY) return { code: -1, message: '[TEXT]��AMAP_WEB_KEY' }
					const resp = await uniCloud.httpclient.request('https://restapi.amap.com/v3/assistant/shorturl', {
						method: 'POST',
						dataType: 'json',
						data: { key: AMAP_KEY, url: longUrl },
						timeout: 5000,
						headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
					})
					const body = resp && resp.data ? resp.data : null
					if (!body || body.status !== '1' || !body.shorturl) {
						return { code: -1, message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����|' }
					}
					return { code: 0, data: { shorturl: body.shorturl } }
				} catch (e) {
					return { code: -2, message: 'shortenUrl failed: ' + e.message }
				}
			case 'getOperaterName':
				try {
					// [Chinese comment removed]
						return {
							code: -1,
							message: '[TEXT]����[TEXT]��[TEXT]��-D'
						};
					}

					// [Chinese comment removed]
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
							message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]�̡�[TEXT]3[TEXT]��[TEXT]a[TEXT]'
						};
					}

					return {
						code: 0,
						message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��o[TEXT]��[TEXT]��[TEXT],
						data: {
							name: operaterResult.data[0].name || '��[TEXT]'
						}
					};

				} catch (e) {
					console.error('��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��o[LOG_TEXT]��[LOG_TEXT]', e);
					return {
						code: -2,
						message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��o[TEXT]��[TEXT] ' + e.message
					};
				}

			case 'getHotelProfile':
				try {
					const hotelId = event.hotel_id
					if (!hotelId) {
						return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' }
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
						return { code: -1, message: '��[TEXT]��[TEXT]���[TEXT]����[TEXT]|[TEXT] }
					}
					const info = aggRes.data[0] || {}
					return {
						code: 0,
						message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: info
					}
				} catch (e) {
					console.error('��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e)
					return { code: -2, message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]���[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}

			case 'updateHotelProfile':
				try {
					const hotelId = event.hotel_id
					const operaterId = event.operater_id
					const payload = event.payload || {}
					if (!hotelId) return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' }
					if (!operaterId) return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] operater_id' }
					if (!payload || typeof payload !== 'object') return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] payload' }

					const hotelRes = await db.collection('hotel').where({ hotel_id: hotelId }).limit(1).get()
					if (!hotelRes.data || hotelRes.data.length === 0) {
						return { code: -1, message: '��[TEXT]��[TEXT]���[TEXT]����[TEXT]|[TEXT] }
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
							return { code: -1, message: '[TEXT]����[TEXT]��[TEXT] }
						}
						const isGroupAdmin = typeof operaterId === 'string' && operaterId.indexOf('GROUP_ADMIN_') === 0
						if (isGroupAdmin) {
							const groupId = operaterId.substring('GROUP_ADMIN_'.length)
							if (!groupId) {
								return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��-D��[TEXT]3[TEXT]��' }
							}
							const groupRes = await db.collection('hotel_group').where({ group_id: groupId }).limit(1).get()
							if (!groupRes.data || groupRes.data.length === 0) {
								return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��1[TEXT]��o[TEXT]1a' }
							}
							const group = groupRes.data[0]
							const stored = String(group.admin_password || '')
							const oldPlain = String(payload.password_old)
							const oldHash = hashPassword(payload.password_old)
							const isSha256 = /^[a-f0-9]{64}$/i.test(stored)
							const match = isSha256 ? (oldHash && stored === oldHash) : (stored === oldPlain)
							if (!match) {
								return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]' }
							}
							const newHash = hashPassword(payload.password_new)
							if (!newHash) {
								return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
							}
							await db.collection('hotel_group').doc(group._id).update({ admin_password: newHash })
							passwordChanged = true
						} else {
							const operRes = await db.collection('hotel_operater').where({ operater_id: operaterId }).limit(1).get()
							if (!operRes.data || operRes.data.length === 0) {
								return { code: -1, message: '��[TEXT]��[TEXT]��1[TEXT]��o[TEXT]1a' }
							}
							const oper = operRes.data[0]
							const oldHash = hashPassword(payload.password_old)
							if (!oldHash || oldHash !== oper.password) {
								return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]' }
							}
							const newHash = hashPassword(payload.password_new)
							if (!newHash) {
								return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
							}
							await db.collection('hotel_operater').doc(oper._id).update({ password: newHash })
							passwordChanged = true
						}
					}

					if (Object.keys(upd).length === 0 && !passwordChanged) {
						return { code: 0, message: '��[TEXT]2[TEXT]��[TEXT], data: { hotel_id: hotelId } }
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
						await addOperaterLogStrict(db, operaterId, hotelId, '[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]', detail)
					} catch (logErr) {
						console.error('[updateHotelProfile] ��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]����|:', logErr)
					}

					return { code: 0, message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { hotel_id: hotelId } }
				} catch (e) {
					console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e)
					return { code: -2, message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]���[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}

			case 'getSystemSettings':
				try {
					// [Chinese comment removed]
					const settingKeys = event.keys || event.setting_keys || [];

					// [Chinese comment removed]
					const condition = settingKeys.length > 0 ? {
						setting_key: dbCmd.in(settingKeys)
					} : {};

					// [Chinese comment removed]
					const settingsResult = await db.collection('system_settings')
						.where(condition)
						.get();

					// [Chinese comment removed]
					const settingsMap = {};
					settingsResult.data.forEach(setting => {
						settingsMap[setting.setting_key] = setting.setting_value;
					});

					return {
						code: 0,
						message: '��[TEXT]3��[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: settingsMap
					};
				} catch (e) {
					console.error('��[LOG_TEXT]3��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]2o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: 500,
						message: '��[TEXT]3��[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}

			case 'updateSystemSettings':
				// [Chinese comment removed]
					const { settings, operater_id, before, after } = event

					// [Chinese comment removed]
					if (!settings || typeof settings !== 'object') {
						return { code: -1, message: '[TEXT]�� settings ��[TEXT]' }
					}
					if (!operater_id) {
						return { code: -1, message: '[TEXT]�� operater_id ��[TEXT]' }
					}

					const now = Date.now()
					const settingKeys = Object.keys(settings)

					// [Chinese comment removed]
					for (const key of settingKeys) {
						const value = settings[key]

						// [Chinese comment removed]
						const existingResult = await db.collection('system_settings')
							.where({ setting_key: key })
							.get()

						if (existingResult.data && existingResult.data.length > 0) {
							// [Chinese comment removed]
							await db.collection('system_settings')
								.where({ setting_key: key })
								.update({
									setting_value: value,
									update_time: now,
									update_admin_id: operater_id
								})
						} else {
							// [Chinese comment removed]
							await db.collection('system_settings').add({
								setting_id: settingId,
								setting_key: key,
								setting_value: value,
								update_time: now,
								update_admin_id: operater_id
							})
						}
					}

					// [Chinese comment removed]
					try {
						const logsId = `HOP_${now}_${Math.random().toString(36).slice(2, 6)}`
						// [Chinese comment removed]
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
							action: '[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]',
							detail: {
								before: before || {},
								after: after || {},
								remark: `��[TEXT]-[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]: ${settingKeys.join(', ')}`
							}
						})
					} catch (logError) {
						console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]����|:', logError)
						// [Chinese comment removed]
					}

					return {
						code: 0,
						message: '��[TEXT]-[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]'
					}
				} catch (e) {
					console.error('��[LOG_TEXT]-[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]2o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e)
					return {
						code: -2,
						message: '��[TEXT]-[TEXT]����[TEXT]��[TEXT]2o[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					}
				}

			case 'getRoomListWithSpec':
				// [Chinese comment removed]
						code: -1, // ��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' // ��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}
				}
			// [Chinese comment removed]
					// [Chinese comment removed]
		case 'getRoomSpecList':
			// [Chinese comment removed]
			if (!event.hotel_id) {
				return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' }
			}
			try {
				const specRes = await db.collection('hotel_room_spec')
					.where({ hotel_id: event.hotel_id })
					.orderBy('sort_order', 'asc')
					.get()
				
				return { 
					code: 0, 
					message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]', 
					data: specRes.data || [] 
				}
			} catch (e) {
				console.error('getRoomSpecList error:', e)
				return { code: -2, message: '��[TEXT]3��[TEXT]��[TEXT]����|: ' + e.message }
			}
		
case 'roomManageList':
				// [Chinese comment removed]
				if (!event.hotel_id) {
					return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' }
				}
				try {
					// [Chinese comment removed]
					const specRes = await db.collection('hotel_room_spec').where({ hotel_id: event.hotel_id }).get()
					// [Chinese comment removed]
					// [Chinese comment removed]
					for (const s of (specRes.data || [])) {
						specMap[s.hotel_spec_id] = {
							id: s.hotel_spec_id,
							name: s.hotel_spec_name,
							area: s.area,
							beds_num: s.beds_num,
							retail_price: s.retail_price,
							sort_order: (typeof s.sort_order === 'number' && !isNaN(s.sort_order)) ? s.sort_order : Number.MAX_SAFE_INTEGER,
							create_time: s.create_time, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o[TEXT]��-��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							rooms: []
						}
					}
					for (const r of (roomRes.data || [])) {
						const sid = r.hotel_room_spec_id || r.spec_id || 'UNKNOWN'
						if (!specMap[sid]) {
							// [Chinese comment removed]
						}
						specMap[sid].rooms.push({ room_id: r.room_id, room_number: r.room_number, room_status: r.room_status, hotel_room_spec_id: r.hotel_room_spec_id || sid })
					}
					// [Chinese comment removed]
					const arr = Object.values(specMap).sort((a, b) => {
						const s1 = (typeof a.sort_order === 'number' && !isNaN(a.sort_order)) ? a.sort_order : Number.MAX_SAFE_INTEGER
						const s2 = (typeof b.sort_order === 'number' && !isNaN(b.sort_order)) ? b.sort_order : Number.MAX_SAFE_INTEGER
						return s1 - s2
					})
					return { code: 0, message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: arr }
				} catch (e) {
					console.error('roomManageList error:', e)
					return { code: -2, message: '��[TEXT]3��[TEXT]��[TEXT]����|: ' + e.message }
				}

			case 'roomSpecCreate':
				// [Chinese comment removed]
					const { hotel_id, hotel_spec_name, area, beds_num, retail_price } = event
					if (!hotel_id || !hotel_spec_name) return { code: -1, message: '[TEXT]�� hotel_id ��[TEXT]��[TEXT]hotel_spec_name' }
					try {
						const nowTs = Date.now()
						const hotel_spec_id = `HSPEC_${nowTs}_${Math.random().toString(36).slice(2, 6)}`
						const sortOrder = Number(event.sort_order)
						await db.collection('hotel_room_spec').add({ hotel_spec_id, hotel_spec_name, hotel_id, beds_num: String(beds_num || ''), area: String(area || ''), retail_price: Number(retail_price || 0), sort_order: isNaN(sortOrder) ? 0 : sortOrder, create_time: nowTs, create_time_str: toCNTimeStr(new Date(nowTs)) })
						return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { hotel_spec_id } }
					} catch (e) {
						return { code: -2, message: '��[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomSpecGet':
				// [Chinese comment removed]
					const { hotel_spec_id, hotel_id } = event
					if (!hotel_spec_id) return { code: -1, message: '[TEXT]�� hotel_spec_id' }
					try {
						// [Chinese comment removed]
						const where = hotel_id ? { hotel_spec_id, hotel_id } : { hotel_spec_id }
						const res = await db.collection('hotel_room_spec').where(where).get()
						if (!res.data || res.data.length === 0) return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]����[TEXT]|[TEXT] }
						const doc = res.data[0]
						const so = Number(doc.sort_order)
						return {
							code: 0, message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: {
								hotel_spec_id: doc.hotel_spec_id,
								hotel_spec_name: doc.hotel_spec_name,
								area: doc.area,
								beds_num: doc.beds_num,
								sort_order: isNaN(so) ? 0 : so,
								retail_price: doc.retail_price
							}
						}
					} catch (e) {
						return { code: -2, message: '��[TEXT]3��[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomSpecUpdate':
				// [Chinese comment removed]
					const { hotel_spec_id, hotel_id } = event
					if (!hotel_spec_id) return { code: -1, message: '[TEXT]�� hotel_spec_id' }
					const data = {}
					if (event.hotel_spec_name != null) data.hotel_spec_name = event.hotel_spec_name
					if (event.area != null) data.area = String(event.area)
					if (event.beds_num != null) data.beds_num = String(event.beds_num)
					if (event.retail_price != null) data.retail_price = Number(event.retail_price)
					if (event.sort_order != null) { const so = Number(event.sort_order); data.sort_order = isNaN(so) ? 0 : so }
					try {
						// [Chinese comment removed]
						const where = hotel_id ? { hotel_spec_id, hotel_id } : { hotel_spec_id }
						await db.collection('hotel_room_spec').where(where).update(data)
						return { code: 0, message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '��[TEXT]-[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomSpecDelete':
				// [Chinese comment removed]
				{
					const { hotel_spec_id } = event
					if (!hotel_spec_id) return { code: -1, message: '[TEXT]�� hotel_spec_id' }
					try {
						const cnt = await db.collection('hotel_room').where({ hotel_room_spec_id: hotel_spec_id }).count()
						if (cnt.total > 0) return { code: -1, message: '[TEXT]|[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]���[TEXT]��[TEXT]1��[TEXT] }
						await db.collection('hotel_room_spec').where({ hotel_spec_id }).remove()
						return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '��[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomCreate':
				// [Chinese comment removed]
				{
					const { hotel_id, hotel_room_spec_id, room_number, remark } = event
					if (!hotel_id || !hotel_room_spec_id || !room_number) return { code: -1, message: '[TEXT]�� hotel_id/hotel_room_spec_id/room_number' }
					// [Chinese comment removed]
					try {
						const specCnt = await db.collection('hotel_room_spec').where({ hotel_spec_id: hotel_room_spec_id }).count()
						if (specCnt.total === 0) {
							return { code: -1, message: '��[TEXT]3[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]-D��[TEXT]-��otel_room_spec_id [TEXT]����[TEXT]|[TEXT] }
						}
					} catch (e) {
						return { code: -2, message: '��[TEXT]��[TEXT]����[TEXT]��[TEXT]����|: ' + e.message }
					}
					try {
						const dup = await db.collection('hotel_room').where({ hotel_id, room_number }).count()
						if (dup.total > 0) return { code: -1, message: '[TEXT]|[TEXT]�쨦[TEXT]3��[TEXT]��o[TEXT]1a' }
						const room_id = `ROOM_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
						// [Chinese comment removed]
						await db.collection('hotel_room').add({ room_id, hotel_id, hotel_room_spec_id, room_number, room_status: '��a[TEXT]��', remark: remark || '' })
						return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { room_id } }
					} catch (e) {
						return { code: -2, message: '��[TEXT]��[TEXT]����|: ' + e.message }
					}
				}
			case 'roomUpdate':
				// [Chinese comment removed]
				{
					const { room_id } = event
					if (!room_id) return { code: -1, message: '[TEXT]�� room_id' }
					const upd = {}
					if (event.room_number != null) upd.room_number = String(event.room_number)
					if (event.hotel_room_spec_id != null) {
						// [Chinese comment removed]
						try {
							const specCnt = await db.collection('hotel_room_spec').where({ hotel_spec_id: event.hotel_room_spec_id }).count()
							if (specCnt.total === 0) {
								return { code: -1, message: '��[TEXT]3[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]-D��[TEXT]-��otel_room_spec_id [TEXT]����[TEXT]|[TEXT] }
							}
						} catch (e) {
							return { code: -2, message: '��[TEXT]��[TEXT]����[TEXT]��[TEXT]����|: ' + e.message }
						}
						upd.hotel_room_spec_id = event.hotel_room_spec_id
						upd.spec_id = event.hotel_room_spec_id
					}
					if (event.room_status != null) upd.room_status = String(event.room_status)
					if (event.remark != null) upd.remark = String(event.remark)
					try {
						// [Chinese comment removed]
						if (upd.room_number) {
							const curr = await db.collection('hotel_room').where({ room_id }).get()
							if (curr.data && curr.data.length > 0) {
								const hid = curr.data[0].hotel_id
								const dup = await db.collection('hotel_room').where({ hotel_id: hid, room_number: upd.room_number, room_id: dbCmd.neq(room_id) }).count()
								if (dup.total > 0) return { code: -1, message: '[TEXT]|[TEXT]�쨦[TEXT]3��[TEXT]��o[TEXT]1a' }
							}
						}
						await db.collection('hotel_room').where({ room_id }).update(upd)
						return { code: 0, message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '��[TEXT]-[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomMoveToSpec':
				// [Chinese comment removed]
					const { room_id, target_hotel_spec_id, operater_id } = event // [TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					if (!room_id || !target_hotel_spec_id) return { code: -1, message: '[TEXT]�� room_id ��[TEXT]��[TEXT]target_hotel_spec_id' } // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					try {
						// [Chinese comment removed]
						if (!roomRes.data || roomRes.data.length === 0) return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]����[TEXT]|[TEXT] }
						const room = roomRes.data[0]
						// [Chinese comment removed]
						if (specCnt.total === 0) return { code: -1, message: '��[TEXT]�ꨦ[TEXT]��[TEXT]��[TEXT]����[TEXT]|[TEXT] }
						// [Chinese comment removed]
						await db.collection('hotel_room').where({ room_id }).update({ hotel_room_spec_id: target_hotel_spec_id })
						// [Chinese comment removed]
						try {
							const now = Date.now()
							await db.collection('hotel_operater_logs').add({
								logs_id: 'HOP_' + now + '_' + Math.random().toString(36).slice(2, 6),
								logs_time: now,
								logs_time_str: toCNTimeStr(new Date(now)),
								operater_id: operater_id || '',
								hotel_id: room.hotel_id, // ��[TEXT]��[TEXT]���ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								action: '��[TEXT]��[TEXT]��[TEXT]',
								detail: {
									before: { hotel_room_spec_id: room.hotel_room_spec_id, room_id: room_id },
									after: { hotel_room_spec_id: target_hotel_spec_id, room_id: room_id },
									remark: '[TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]a[TEXT]
								}
							})
						} catch (e) {
							// [Chinese comment removed]
							console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]����|:', e)
						}
						return { code: 0, message: '[TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '[TEXT]����2[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
					}
				}
			case 'roomSpecSwapOrder':
				// [Chinese comment removed]
					const { a_hotel_spec_id, b_hotel_spec_id, operater_id } = event // [TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					if (!a_hotel_spec_id || !b_hotel_spec_id) return { code: -1, message: '[TEXT]�� a_hotel_spec_id ��[TEXT]��[TEXT]b_hotel_spec_id' } // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					try {
						const aRes = await db.collection('hotel_room_spec').where({ hotel_spec_id: a_hotel_spec_id }).get()
						const bRes = await db.collection('hotel_room_spec').where({ hotel_spec_id: b_hotel_spec_id }).get()
						if (!aRes.data || aRes.data.length === 0 || !bRes.data || bRes.data.length === 0) return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]����[TEXT]|[TEXT] }
						const a = aRes.data[0]
						const b = bRes.data[0]
						const aOrder = (typeof a.sort_order === 'number' && !isNaN(a.sort_order)) ? a.sort_order : 0
						const bOrder = (typeof b.sort_order === 'number' && !isNaN(b.sort_order)) ? b.sort_order : 0
						// [Chinese comment removed]
						await db.collection('hotel_room_spec').where({ hotel_spec_id: a_hotel_spec_id }).update({ sort_order: bOrder })
						await db.collection('hotel_room_spec').where({ hotel_spec_id: b_hotel_spec_id }).update({ sort_order: aOrder })
						// [Chinese comment removed]
							const now = Date.now()
							await db.collection('hotel_operater_logs').add({
								logs_id: 'HOP_' + now + '_' + Math.random().toString(36).slice(2, 6),
								logs_time: now,
								logs_time_str: toCNTimeStr(new Date(now)),
								operater_id: operater_id || '',
								hotel_id: a.hotel_id, // ��[TEXT]��[TEXT]���ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								action: '��[TEXT]��[TEXT]��[TEXT]-[TEXT]���',
								detail: {
									operation_type: 'swap_spec_order',
									before: {
										[a_hotel_spec_id]: { sort_order: aOrder, spec_name: a.spec_name || '' },
										[b_hotel_spec_id]: { sort_order: bOrder, spec_name: b.spec_name || '' }
									},
									after: {
										[a_hotel_spec_id]: { sort_order: bOrder, spec_name: a.spec_name || '' },
										[b_hotel_spec_id]: { sort_order: aOrder, spec_name: b.spec_name || '' }
									},
									remark: '[TEXT]��[TEXT]��2��[TEXT]��[TEXT]����[TEXT]2[TEXT]��[TEXT]o[TEXT]��-'
								}
							})
						} catch (e) { }
						return { code: 0, message: '[TEXT]��[TEXT]��2��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '[TEXT]��[TEXT]��2[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomSpecReorder':
				// [Chinese comment removed]
				{
					const { hotel_id, ordered_spec_ids = [], operater_id } = event
					if (!hotel_id || !Array.isArray(ordered_spec_ids) || ordered_spec_ids.length === 0) return { code: -1, message: '[TEXT]�� hotel_id ��[TEXT]��[TEXT]ordered_spec_ids' }
					try {
						// [Chinese comment removed]
						const beforeRes = await db.collection('hotel_room_spec').where({ hotel_id }).get()
						const before = (beforeRes.data || []).map(it => ({ hotel_spec_id: it.hotel_spec_id, sort_order: (typeof it.sort_order === 'number' && !isNaN(it.sort_order)) ? it.sort_order : 0 }))
						// [Chinese comment removed]
							await db.collection('hotel_room_spec').where({ hotel_spec_id: ordered_spec_ids[i] }).update({ sort_order: i })
						}
						// [Chinese comment removed]
							const now = Date.now()
							await db.collection('hotel_operater_logs').add({
								logs_id: 'HOP_' + now + '_' + Math.random().toString(36).slice(2, 6),
								logs_time: now,
								logs_time_str: toCNTimeStr(new Date(now)),
								operater_id: operater_id || '',
								hotel_id: hotel_id, // ��[TEXT]��[TEXT]���ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								action: '��[TEXT]��[TEXT]��[TEXT]-[TEXT]���',
								detail: {
									before,
									after: ordered_spec_ids.map((id, idx) => ({ hotel_spec_id: id, sort_order: idx })),
									remark: '��[TEXT]��[TEXT]����[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]'
								}
							})
						} catch (e) { }
						return { code: 0, message: '��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '��[TEXT]2[TEXT]��[TEXT]����|: ' + e.message }
					}
				}

			case 'roomDelete':
				// [Chinese comment removed]
				{
					const { room_id } = event
					if (!room_id) return { code: -1, message: '[TEXT]�� room_id' }
					try {
						// [Chinese comment removed]
						if (refCnt.total > 0) {
							return { code: -1, message: '[TEXT]|[TEXT]�쨦[TEXT]����[TEXT]|[TEXT]��[TEXT]1��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]3[TEXT]��[TEXT]' }
						}
						await db.collection('hotel_room').where({ room_id }).remove()
						return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
					} catch (e) {
						return { code: -2, message: '��[TEXT]��[TEXT]����|: ' + e.message }
					}
				}
			case 'createAccBook':
			case 'accBookCreate':
			case 'acc_book_create':
				// [Chinese comment removed]
				try { // ��[TEXT]1[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const data = event.data || {} // [TEXT]����2[TEXT]��[TEXT]a[TEXT]��|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					if (!data.hotel_id || !data.operater_id) { // ��[TEXT]��[TEXT]��[TEXT]���[TEXT]o��[TEXT]��[TEXT]�̡�[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						return { code: -1, message: '[TEXT]�� hotel_id ��[TEXT]��[TEXT]operater_id' } // [TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}
					const amount = Number(data.amount || 0) // ��[TEXT]2[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]					if (!(amount > 0)) { // ��[TEXT]2[TEXT]|[TEXT]��1[TEXT]��[TEXT]��[TEXT]0��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						return { code: -1, message: '��[TEXT]2[TEXT]|[TEXT]��1[TEXT]��[TEXT]��[TEXT]0' } // [TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}
					const categories = ['[TEXT]��[TEXT]��[TEXT]o��[TEXT]��', '��[TEXT]-[TEXT]��[TEXT]', '��[TEXT]a[TEXT]��[TEXT]��[TEXT]2��', '��[TEXT]�ꨦ[TEXT]��[TEXT]��', '��[TEXT]��[TEXT]o����[TEXT], '��[TEXT]��[TEXT]2[TEXT]'] // [TEXT]���[TEXT]-[TEXT]��㨦[TEXT]��[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					if (!categories.includes(data.category)) { // ��[TEXT]���[TEXT]-[TEXT]��㨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						return { code: -1, message: '[TEXT]���[TEXT]-[TEXT]���[TEXT]��[TEXT] } // [TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}
					const payTypes = ["��[TEXT]��[TEXT]", "[TEXT]����[TEXT]", "��[TEXT]2��[TEXT]1[TEXT], "POS��[TEXT]2��", "��[TEXT]��[TEXT]1a[TEXT]��[TEXT]1", "��[TEXT]����2[TEXT]�騦[TEXT]������[TEXT]��[TEXT]1", "��[TEXT]1[TEXT]��a[TEXT]��3[TEXT]��[TEXT]1", "[TEXT]o[TEXT]��[TEXT]��[TEXT]1", "[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1", "��[TEXT]��[TEXT]1", "��[TEXT]��[TEXT]", "��[TEXT]��[TEXT]2[TEXT]"] // ��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					if (!payTypes.includes(data.pay_type)) { // ��[TEXT]��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						return { code: -1, message: '��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT] } // [TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}
					const ioType = (data.io_type === '��[TEXT]-') [TEXT] '��[TEXT]-' : '��[TEXT]����o[TEXT]' // ��[TEXT]��[TEXT]��[TEXT]����2[TEXT]����[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]					const now = new Date() // �����[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const timeStr = data.book_time || toCNTimeStr(now) // ��[TEXT]|[TEXT]���[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const ts = (() => { try { return new Date(timeStr.replace(/-/g, '/')).getTime() } catch (e) { return now.getTime() } })() // [TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]					const accId = `ACC_${now.getTime()}_${generateRandomString(4)}` // ��[TEXT]��[TEXT]-��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const doc = { // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						acc_id: accId, // [TEXT]-��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						hotel_id: data.hotel_id, // ��[TEXT]��[TEXT]���ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						operater_id: data.operater_id, // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						io_type: ioType, // ��[TEXT]��[TEXT]��[TEXT]����2[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						amount: amount, // ��[TEXT]2[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						book_time: ts, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						book_time_str: timeStr, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						category: data.category, // [TEXT]���[TEXT]-[TEXT]���[TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						pay_type: data.pay_type, // ��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						remark: data.remark || '', // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						create_time: now.getTime() // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]					}
					await db.collection('acc_book').add(doc) // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]
					// [Chinese comment removed]
					try {
						const logNow = new Date()
						await db.collection('hotel_operater_logs').add({
							logs_id: `HLOG_${logNow.getTime()}_${generateRandomString(6)}`,
							logs_time: logNow,
							logs_time_str: toCNTimeStr(logNow),
							operater_id: data.operater_id,
							hotel_id: data.hotel_id,
							action: '��[TEXT]��[TEXT]',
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
						console.warn('[createAccBook] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]', logErr)
					}

					return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { acc_id: accId } } // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
				} catch (e) { // [TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					return { code: 500, message: '��[TEXT]��[TEXT]����|: ' + e.message } // [TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
				}

			case 'getOrderData':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					// [Chinese comment removed]

					// [Chinese comment removed]
					const startDate = dates[0] // ��[TEXT]a[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]: 2025-08-27
					const endDate = dates[dates.length - 1] // ��[TEXT]a[TEXT]��[TEXT]��-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]: 2025-09-17

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', { startDate, endDate, hotel_id: event.hotel_id });

					// [Chinese comment removed]
					const queryEndCondition = endDate + ' 23:59';      // yyyy-mm-dd hh:mm
					console.log('��|[LOG_TEXT]3 ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]��:', {
						��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]2[TEXT]��: `check_in_time_str <= '${queryEndCondition}'`,
						[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]a[TEXT]2[TEXT]��: `check_out_time_str > '${queryStartCondition}'`,
						��[TEXT]��[TEXT]���ID: event.hotel_id
					});


					// [Chinese comment removed]
					const orderResult = await db.collection('fangtai_ord_room')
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
							// [Chinese comment removed]
							// [Chinese comment removed]
							'order_info.ord_status': dbCmd.neq('[TEXT]��[TEXT]),
							// [Chinese comment removed]
							// [Chinese comment removed]
								// [Chinese comment removed]
								// [Chinese comment removed]
							]
						})
						.project({
							_id: 1, // [TEXT]��[TEXT] _id [TEXT]��[TEXT]��[TEXT]�̡�[TEXT]����[TEXT] ord_room_id ��[TEXT]��[TEXT]1[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							ord_room_id: 1,
							ord_id: 1,
							room_id: 1,
							check_in_time_str: 1,
							check_out_time_str: 1,
							room_status: 1, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��3[TEXT]1[TEXT]��[TEXT]��[TEXT]fangtai_ord_room ��[TEXT]��[TEXT]room_status��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							is_assigned: 1, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��-[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							room_night_price: 1, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]3[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							daily_prices: 1, // ��[TEXT]��[TEXT]��-[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							'order_info.tenant_name': 1,
							'order_info.total_price': 1, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]3[TEXT]����[TEXT]2[TEXT]��[TEXT]��[TEXT]o��[TEXT]��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							'order_info.ord_from': 1,
							'order_info.ord_status': 1,
							'order_info.ord_label': 1,
							'order_info.ord_pay_type': 1,
							'room_info.room_number': 1
						})
						.end()

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o:', orderResult.data.length);

					// [Chinese comment removed]
					try {
						const unassigned = (orderResult.data || []).filter(x => x && x.is_assigned === false)
						if (unassigned.length > 0) {
							const grouped = unassigned.reduce((acc, it) => {
								const rid = it.room_id
								if (!acc[rid]) acc[rid] = []
								acc[rid].push({ ord_id: it.ord_id, ord_room_id: it.ord_room_id || it._id, check_in_time_str: it.check_in_time_str, check_out_time_str: it.check_out_time_str })
								return acc
							}, {})
							console.log('[LOG_TEXT]-[LOG_TEXT]��|��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1-��[LOG_TEXT]�쨦[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT](��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]:', grouped)
						} else {
							console.log('[LOG_TEXT]-[LOG_TEXT]��|��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]is_assigned=false ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT])
						}
					} catch (e) { console.warn('��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�䨨[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��1[LOG_TEXT]):', e) }
					// [Chinese comment removed]
					if (orderResult.data.length > 0) {
						console.log('��|[LOG_TEXT]3 ��[LOG_TEXT]o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����:', {
							[TEXT]�䨦[TEXT]a[TEXT]��[TEXT]1[TEXT] orderResult.data[0],
							��[TEXT]��[TEXT]��rd_room_id: orderResult.data[0].ord_room_id != null
						})

						// [Chinese comment removed]
							��[TEXT]��[TEXT]��[TEXT]1��[TEXT]: orderResult.data.length,
							[TEXT]�䨦[TEXT]a[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT] Object.keys(orderResult.data[0]),
							��[TEXT]��[TEXT]��rd_room_id: orderResult.data[0].ord_room_id != null,
							ord_room_id��[TEXT] orderResult.data[0].ord_room_id
						}
						console.log('��|[LOG_TEXT]��[LOG_TEXT] [LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2�㨦[LOG_TEXT]:', debugInfo)
					}

					// [Chinese comment removed]
					try {
						const rawStatuses = orderResult.data.map(it => ({ ord_room_id: (it.ord_room_id || it._id), room_status: it.room_status }))
						console.log('fangtai_ord_room.room_status ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', rawStatuses)
					} catch (e) { console.warn('��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT] room_status ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|(��1[LOG_TEXT]):', e) }

					// [Chinese comment removed]
					const orderIds = Array.from(new Set(orderResult.data.map(i => i.ord_id))).filter(Boolean) // ��[TEXT]3|��[TEXT]��ord_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const orderTotalMap = {} // ord_id => total_price��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					orderResult.data.forEach(i => { // ��[TEXT]��[TEXT]��[TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]3[TEXT]����[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						const total = (i.order_info && i.order_info[0] && Number(i.order_info[0].total_price)) || 0 // [TEXT]����2[TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]3[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						if (i.ord_id && !(i.ord_id in orderTotalMap)) orderTotalMap[i.ord_id] = total // [TEXT]���[TEXT]��[TEXT]��[TEXT]aa[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]					})

					// [Chinese comment removed]
					if (orderIds.length > 0) {
						const paymentsRes = await db.collection('fangtai_ord_payments')
							.where({ ord_id: dbCmd.in(orderIds) })
							.get() // ��[TEXT]-[TEXT]��[TEXT]����2[TEXT]��[TEXT]o[TEXT]1a��[TEXT]-[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o[TEXT]2��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						const incomeActions = ['��[TEXT]��[TEXT]��[TEXT]', '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT], '��[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]'] // ��[TEXT]����o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						const expenseActions = ['��[TEXT]a[TEXT]��[TEXT]��[TEXT]', '��[TEXT]a[TEXT]��[TEXT]] // ��[TEXT]-��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						paymentAggMap = paymentsRes.data.reduce((acc, p) => { // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							const oid = p.ord_id
							if (!oid) return acc // ��[TEXT]rd_id[TEXT]o[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							if (!acc[oid]) acc[oid] = { income: 0, expense: 0, netPaid: 0 } // ��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							const amt = Number(p.pay_amount) || 0 // ��[TEXT]2[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							if (incomeActions.includes(p.pay_action)) acc[oid].income += amt // [TEXT]��[TEXT]��[TEXT]��[TEXT]����o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							else if (expenseActions.includes(p.pay_action)) acc[oid].expense += amt // [TEXT]��[TEXT]��[TEXT]��[TEXT]-��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							acc[oid].netPaid = acc[oid].income - acc[oid].expense // [TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							return acc
						}, {})
					}

					// [Chinese comment removed]
						const ordId = item.ord_id // �����[TEXT]3[TEXT]��[TEXT]����2[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						const totalPrice = Number(orderTotalMap[ordId] || 0) // [TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]3[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						const agg = paymentAggMap[ordId] || { income: 0, expense: 0, netPaid: 0 } // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						const arrears = Math.max(0, parseFloat((totalPrice - agg.netPaid).toFixed(2))) // [TEXT]��[TEXT]3[TEXT]��[TEXT]2[TEXT]|[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]�����[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						return { // [TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]o��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_room_id: (item.ord_room_id || item._id), // [TEXT]�̡ꨨ����[TEXT]��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]oa[TEXT]a[TEXT]_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_id: ordId, // [TEXT]����2[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_id: item.room_id, // ��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_number: item.room_info[0][TEXT].room_number, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							check_in_time_str: item.check_in_time_str, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							check_out_time_str: item.check_out_time_str, // [TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							room_night_price: item.room_night_price, // ��[TEXT]��[TEXT]��[TEXT]3[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							daily_prices: item.daily_prices, // [TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							tenant_name: item.order_info[0][TEXT].tenant_name, // [TEXT]1[TEXT]-[TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_from: item.order_info[0][TEXT].ord_from, // ��[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_status: item.order_info[0][TEXT].ord_status, // [TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							room_status: (item.room_status || '[TEXT]��[TEXT]), // ��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]��a[TEXT]��㨦[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]2��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]1[TEXT]1[TEXT] undefined��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							is_assigned: (typeof item.is_assigned === 'boolean' [TEXT] item.is_assigned : true), // ��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]2��[TEXT]rue��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_label: item.order_info[0][TEXT].ord_label, // ��[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_pay_type: item.order_info[0][TEXT].ord_pay_type, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							total_price: totalPrice, // [TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]3[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							is_arrears: arrears > 0, // ��[TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							arrears_amount: arrears // [TEXT]��[TEXT]3[TEXT]��[TEXT]2[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						}
					});

					// [Chinese comment removed]
						console.log('fangtai_ord_room.room_status ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', processedData.map(it => ({ ord_room_id: it.ord_room_id, room_status: it.room_status })))
					} catch (e) { console.warn('��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]room_status ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|(��1[LOG_TEXT]):', e) }

					console.log('[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', processedData.length, '��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]);

					return {
						code: 0,
						message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: processedData
					};

				} catch (error) {
					console.error('��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', error);
					return {
						code: -2,
						message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����|: ' + error.message
					};
				}
			case 'updateOrderRoom':
				// [Chinese comment removed]
				console.log('��|[LOG_TEXT]3 updateOrderRoom [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]..')
				console.log('��|[LOG_TEXT]3 ��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', JSON.stringify(event, null, 2))

				// [Chinese comment removed]
					!event.check_in_time_str || !event.check_out_time || !event.check_out_time_str) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����1[LOG_TEXT]��[LOG_TEXT]|��[LOG_TEXT]:', {
						ord_room_id: event.ord_room_id,
						new_room_id: event.new_room_id,
						check_in_time: event.check_in_time,
						check_in_time_str: event.check_in_time_str,
						check_out_time: event.check_out_time,
						check_out_time_str: event.check_out_time_str
					})
					return {
						code: -1,
						message: '[TEXT]����[TEXT]-[TEXT]��[TEXT]��a[TEXT]��[TEXT]a[TEXT]��[TEXT](ord_room_id, new_room_id, check_in/out_time��1[TEXT]��[TEXT])'
					}
				}

				console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��3[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��rd_room_id:', event.ord_room_id)

				try {
					// [Chinese comment removed]
					if (event.ord_room_id.startsWith('temp_')) {
						console.warn('��[LOG_TEXT] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]����[LOG_TEXT]a[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]ord_room_id��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]����[LOG_TEXT]1[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]ord_room_id[LOG_TEXT]��[LOG_TEXT]!')

						// [Chinese comment removed]
						const parts = event.ord_room_id.split('_')
						if (parts.length >= 3) {
							const extractedOrdId = parts[1]
							const extractedRoomId = parts.slice(2).join('_') // room_id��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]a[LOG_TEXT]							console.log('��|[LOG_TEXT]3 [LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]D��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', { extractedOrdId, extractedRoomId })

							// [Chinese comment removed]
								ord_id: extractedOrdId,
								room_id: extractedRoomId
							}
							// [Chinese comment removed]
							if (event.source_check_in_time_str && event.source_check_out_time_str) {
								fallbackCondition.check_in_time_str = event.source_check_in_time_str
								fallbackCondition.check_out_time_str = event.source_check_out_time_str
							}
							const fallbackQuery = await db.collection('fangtai_ord_room')
								.where(fallbackCondition)
								.get()

							console.log('��|[LOG_TEXT]3 [LOG_TEXT]�訦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', {
								��[TEXT]|[TEXT]��[TEXT]��[TEXT]a[TEXT]2[TEXT]��: { ord_id: extractedOrdId, room_id: extractedRoomId },
								��[TEXT]��[TEXT]��[TEXT]��[TEXT] fallbackQuery.data.length,
								[TEXT]: fallbackQuery.data
							})

							if (fallbackQuery.data && fallbackQuery.data.length > 0) {
								// [Chinese comment removed]
								let chosen = fallbackQuery.data[0]
								if (fallbackQuery.data.length > 1 && event.source_check_in_time_str && event.source_check_out_time_str) {
									const exact = fallbackQuery.data.find(r => r.check_in_time_str === event.source_check_in_time_str && r.check_out_time_str === event.source_check_out_time_str)
									if (exact) chosen = exact
								}
								console.log('��[LOG_TEXT]��[LOG_TEXT]��3[LOG_TEXT]1[LOG_TEXT]ord_id+room_id��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]..')
								// [Chinese comment removed]
								event.ord_room_id = chosen._id // [TEXT]�̡ꨨ����[TEXT]��MongoDB��[TEXT]��[TEXT]id
								console.log('��|[LOG_TEXT]�� [LOG_TEXT]��ord_room_id��[LOG_TEXT]��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]_id:', event.ord_room_id)
							} else {
								return {
									code: -1,
									message: `��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT] (ord_id: ${extractedOrdId}, room_id: ${extractedRoomId})`
								}
							}
						} else {
							return {
								code: -1,
								message: '[TEXT]-[TEXT]��[TEXT]ord_room_id��[TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]���[TEXT]��[TEXT]D[TEXT]��[TEXT]
							}
						}
					}

					// [Chinese comment removed]
					const roomOrderInfo = await db.collection('fangtai_ord_room')
						.where({
							$or: [
								{ ord_room_id: event.ord_room_id },
								{ _id: event.ord_room_id } // [TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]MongoDB _id
							]
						})
						.get()

					console.log('��|[LOG_TEXT]3 ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', {
						��[TEXT]��[TEXT]��[TEXT]a[TEXT]2[TEXT]��: event.ord_room_id,
						��[TEXT]��[TEXT]��[TEXT]��[TEXT] roomOrderInfo.data.length,
						[TEXT]: roomOrderInfo.data
					})

					if (!roomOrderInfo.data || roomOrderInfo.data.length === 0) {
						// [Chinese comment removed]
						console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]�����[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]..')

						const allRecords = await db.collection('fangtai_ord_room')
							.limit(5)
							.get()

						console.log('��|[LOG_TEXT]3 ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]', allRecords.data)
						console.log('��|[LOG_TEXT]3 [LOG_TEXT]��o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', allRecords.data.map(r => Object.keys(r)))

						return {
							code: -1,
							message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]|[TEXT],
							debug: {
								��[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]rd_room_id: event.ord_room_id,
								��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]�����[TEXT] allRecords.data.slice(0, 2),
								[TEXT]��[TEXT]: allRecords.data.length
							}
						}
					}

					const roomOrder = roomOrderInfo.data[0]
					// [Chinese comment removed]

					// [Chinese comment removed]
						.where({
							ord_id: roomOrder.ord_id
						})
						.get()

					if (!orderInfo.data || orderInfo.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]1��[TEXT]��o[TEXT]1a'
						}
					}

					const order = orderInfo.data[0]
					if (order.ord_status === '[TEXT]��[TEXT] || order.ord_status === '[TEXT]��[TEXT]��[TEXT]) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]1��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]'
						}
					}

					// [Chinese comment removed]
					const checkOutTime = new Date(event.check_out_time)

					const conflictCheck = await db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({
							from: 'fangtai_ord',
							localField: 'ord_id',
							foreignField: 'ord_id',
							as: 'order_info'
						})
						.match({
							room_id: event.new_room_id,
							// [Chinese comment removed]
							_id: dbCmd.neq(event.ord_room_id),
							ord_id: dbCmd.neq(roomOrder.ord_id),
							'order_info.ord_status': dbCmd.neq('[TEXT]��[TEXT]),
							$or: [
								{
									check_in_time: dbCmd.lt(checkOutTime),
									check_out_time: dbCmd.gt(checkInTime)
								}
							]
						})
						.end()

					console.log('��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]ord_id)[LOG_TEXT]��[LOG_TEXT]:', {
						new_room_id: event.new_room_id,
						ord_room_id: event.ord_room_id,
						ord_id_self: roomOrder.ord_id,
						checkInTime: event.check_in_time_str,
						checkOutTime: event.check_out_time_str,
						conflicts: conflictCheck.data.map(r => ({ ord_id: r.ord_id, ord_room_id: r.ord_room_id, check_in_time: r.check_in_time, check_out_time: r.check_out_time }))
					})

					if (conflictCheck.data && conflictCheck.data.length > 0) {
						return {
							code: -1,
							message: '��[TEXT]�ꨦ[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]-[TEXT]|[TEXT]
						}
					}

					// [Chinese comment removed]
						// [Chinese comment removed]
						console.log('��|[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]-��id/ord_room_id:', event.ord_room_id)
						const updateResult = await db.collection('fangtai_ord_room')
							.where({
								$or: [
									{ _id: event.ord_room_id },
									{ ord_room_id: event.ord_room_id }
								]
							})
							.update({
								room_id: event.new_room_id,
								check_in_time: checkInTime,
								check_in_time_str: event.check_in_time_str,
								check_out_time: checkOutTime,
								check_out_time_str: event.check_out_time_str,
								update_time: nowBeijingMs()
							})
						console.log('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]:', updateResult)

						// [Chinese comment removed]
						try {
							const afterQ = await db.collection('fangtai_ord_room')
								.where({
									$or: [
										{ _id: event.ord_room_id },
										{ ord_room_id: event.ord_room_id }
									]
								})
								.get()
							updatedAfter = (afterQ.data && afterQ.data[0]) || null
						} catch (aftErr) {
							console.warn('[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', aftErr)
						}
						// [Chinese comment removed]
						try {
							// [Chinese comment removed]
								.where({ ord_id: roomOrder.ord_id })
								.get()

							// [Chinese comment removed]
							const [oldRoomInfo, newRoomInfo] = await Promise.all([
								db.collection('hotel_room').where({ room_id: roomOrder.room_id }).get(),
								db.collection('hotel_room').where({ room_id: event.new_room_id }).get()
							])

							const mainOrder = mainOrderInfo.data[0] || {}
							const oldRoom = oldRoomInfo.data[0] || {}
							const newRoom = newRoomInfo.data[0] || {}

							await db.collection('hotel_operater_logs').add({
								logs_id: Date.now().toString() + Math.random().toString(36).slice(2, 10), // ��[TEXT]��[TEXT]1[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								logs_time: nowBeijingMs(), // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								logs_time_str: new Date().toISOString().replace('T', ' ').slice(0, 19), // ��[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								operater_id: event.operater_id || '', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								hotel_id: (mainOrder.hotel_id || oldRoom.hotel_id || newRoom.hotel_id || ''), // ��[TEXT]��[TEXT]���ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								action: '[TEXT]��[TEXT]��[TEXT]', // ��[TEXT]��[TEXT]����2[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								detail: {
									operation_type: 'drag_room_order', // ��[TEXT]����2[TEXT]����[TEXT]��-[TEXT]��[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]									ord_id: roomOrder.ord_id, // [TEXT]1��[TEXT]D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									tenant_name: mainOrder.tenant_name || '��[TEXT]1[TEXT]-[TEXT]��[TEXT]', // [TEXT]1[TEXT]-[TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									before: {
										ord_room_id: event.ord_room_id, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										room_id: roomOrder.room_id, // ��[TEXT]�쨦[TEXT]��[TEXT]D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										room_number: oldRoom.room_number || '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', // ��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										check_in_time: roomOrder.check_in_time_str, // ��[TEXT]��[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]										check_out_time: roomOrder.check_out_time_str // ��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]									},
									after: {
										ord_room_id: event.ord_room_id, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										room_id: event.new_room_id, // ��[TEXT]�쨦[TEXT]��[TEXT]D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										room_number: newRoom.room_number || '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', // ��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										check_in_time: event.check_in_time_str, // ��[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]										check_out_time: event.check_out_time_str // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]									},
									summary: `��[TEXT]��[TEXT]��[TEXT]�ꨦ[TEXT]{mainOrder.tenant_name || '[TEXT]1[TEXT]-[TEXT]��[TEXT]'}��[TEXT]��[TEXT]1��[TEXT]2[TEXT]${oldRoom.room_number || '��[TEXT]�쨦[TEXT]}(${roomOrder.check_in_time_str}~${roomOrder.check_out_time_str})[TEXT]�ꨦ[TEXT]{newRoom.room_number || '��[TEXT]�쨦[TEXT]}(${event.check_in_time_str}~${event.check_out_time_str})`, // ��[TEXT]��[TEXT]��[TEXT]|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									remark: '��[TEXT]��3[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�ꨦ[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]/[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]' // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								}
							})
							console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT] hotel_operater_logs')

							// [Chinese comment removed]
								await db.collection('fangtai_ord_logs').add({
									ord_logs_id: Date.now().toString() + Math.random().toString(36).slice(2, 10), // [TEXT]��[TEXT]��[TEXT]��[TEXT]1[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									ord_id: roomOrder.ord_id, // ��[TEXT]��[TEXT]a[TEXT]1��[TEXT]D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									action: '[TEXT]��[TEXT]��[TEXT]', // ��[TEXT]��[TEXT]��[TEXT]����2[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									desc: `��[TEXT]��[TEXT]��[TEXT]�ꨦ[TEXT]{mainOrder.tenant_name || '[TEXT]1[TEXT]-[TEXT]��[TEXT]'}��[TEXT]��[TEXT]1��[TEXT]2[TEXT]${oldRoom.room_number || '��[TEXT]�쨦[TEXT]}(${roomOrder.check_in_time_str}~${roomOrder.check_out_time_str})[TEXT]�ꨦ[TEXT]{newRoom.room_number || '��[TEXT]�쨦[TEXT]}(${event.check_in_time_str}~${event.check_out_time_str})`, // ��[TEXT]2[TEXT]��[TEXT]a��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									account_id: event.operater_id || '', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									account_type: 'hotel_operater', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]									action_time: nowBeijingMs(), // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									action_time_str: new Date().toISOString().replace('T', ' ').slice(0, 19), // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]									detail: {
										operation_type: 'drag_room_order', // ��[TEXT]����2[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										tenant_name: mainOrder.tenant_name || '��[TEXT]1[TEXT]-[TEXT]��[TEXT]', // [TEXT]1[TEXT]-[TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
										before: {
											room_number: oldRoom.room_number || '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', // ��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
											check_in_time: roomOrder.check_in_time_str, // ��[TEXT]��[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]											check_out_time: roomOrder.check_out_time_str // ��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]										},
										after: {
											room_number: newRoom.room_number || '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', // ��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
											check_in_time: event.check_in_time_str, // ��[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]											check_out_time: event.check_out_time_str // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]										},
										remark: '��[TEXT]��3[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�ꨦ[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]/[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]' // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									}
								})
								console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]fangtai_ord_logs [LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]')
							} catch (ordLogErr) {
								console.warn('��[LOG_TEXT]��[LOG_TEXT]fangtai_ord_logs[LOG_TEXT]��[LOG_TEXT]����|([LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', ordLogErr)
							}
						} catch (logErr) {
							console.warn('��[LOG_TEXT]��[LOG_TEXT]hotel_operater_logs[LOG_TEXT]��[LOG_TEXT]����|([LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr)
						}

						// [Chinese comment removed]
						// await transaction.commit()

						return {
							code: 0,
							message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]',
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
						// [Chinese comment removed]
						throw e
					}

				} catch (e) {
					console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e)
					return {
						code: -2,
						message: '��[TEXT]��[TEXT]����|',
						error: e.message
					}
				}

			case 'testData':
				try {
					console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��...');

					// [Chinese comment removed]
						.limit(10)
						.get();

					console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', ordersResult);

					// [Chinese comment removed]
						.limit(10)
						.get();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomOrdersResult);

					// [Chinese comment removed]
						.limit(10)
						.get();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', paymentsResult);

					return {
						code: 0,
						message: '[TEXT]����[TEXT]-[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: {
							orders: ordersResult.data,
							roomOrders: roomOrdersResult.data,
							payments: paymentsResult.data
						}
					};

				} catch (e) {
					console.error('[LOG_TEXT]����[LOG_TEXT]-[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '[TEXT]����[TEXT]-[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}

			case 'ping':
				// [Chinese comment removed]
					code: 0,
					message: '[TEXT]��[TEXT]����[TEXT]1[TEXT]��[TEXT]o[TEXT]|[TEXT]��[TEXT],
					data: {
						timestamp: new Date().toISOString(),
						received_params: event
					}
				};
			case 'debugOrdRoomId':
				// [Chinese comment removed]
				try {
					console.log('��|[LOG_TEXT]3 [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]-[LOG_TEXT]rd_room_id��[LOG_TEXT]��[LOG_TEXT]...')

					// [Chinese comment removed]
						.limit(5)
						.get()

					console.log('��|[LOG_TEXT]3 ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', rawData.data)

					// [Chinese comment removed]

					return {
						code: 0,
						message: '[TEXT]-[TEXT]����[TEXT]��[TEXT]1[TEXT]��[TEXT]',
						data: {
							��[TEXT]��[TEXT]��[TEXT]��[TEXT] rawData.data.length,
							��[TEXT]��[TEXT]a[TEXT]��[TEXT]1[TEXT] rawData.data,
							��[TEXT]��[TEXT]��rd_room_id[TEXT]��[TEXT]: hasOrdRoomId,
							[TEXT]��[TEXT]|[TEXT]a[TEXT]��[TEXT] rawData.data.map(item => ({
								ord_id: item.ord_id,
								ord_room_id: item.ord_room_id,
								room_id: item.room_id,
								��[TEXT]��a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT] Object.keys(item)
							}))
						}
					}
				} catch (e) {
					return {
						code: -1,
						message: '[TEXT]-[TEXT]����[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					}
				}
			case 'getOrderDetailLite':
				// [Chinese comment removed]
				// [Chinese comment removed]
				// [Chinese comment removed]
				if (!event.ord_id) {
					return { code: -1, message: '[TEXT]��[TEXT]��[TEXT]ID��[TEXT]' } // ��1[TEXT]��[TEXT]|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
				}
				try {
					const ordId = event.ord_id // [TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					// [Chinese comment removed]
						// [Chinese comment removed]
							.where({ ord_id: ordId })
							.field({
								ord_id: 1, // [TEXT]-��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								total_price: 1, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								net_paid: 1, // [TEXT]1[TEXT]��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								ord_pay_type: 1, // ��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								ord_status: 1, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								arrears_amount: 1 // [TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							})
							.get(),
						// [Chinese comment removed]
						db.collection('fangtai_ord_room')
							.aggregate()
							.match({ ord_id: ordId })
							.lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room' })
							.addFields({ room_info: $.arrayElemAt(['$room', 0]) })
							.lookup({ from: 'room_spec', localField: 'room_info.spec_id', foreignField: 'spec_id', as: 'spec' })
							.addFields({ spec_info: $.arrayElemAt(['$spec', 0]) })
							.project({
								_ord: '$ord_id', // [TEXT]-[TEXT]����[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								ord_room_id: $.ifNull(['$ord_room_id', '$_id']), // ��[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								room_id: 1, // ��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								room_number: '$room_info.room_number', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								spec_name: '$spec_info.name', // ��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								check_in_time: 1, // [TEXT]a[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								check_in_time_str: 1, // [TEXT]a[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								check_out_time: 1, // [TEXT]a[TEXT]3[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								check_out_time_str: 1, // [TEXT]a[TEXT]3[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								actual_check_in_time: 1, // [TEXT]1[TEXT]o[TEXT]a����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								actual_check_in_time_str: 1, // [TEXT]1[TEXT]o[TEXT]a����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								actual_check_out_time: 1, // [TEXT]1[TEXT]o[TEXT]a����[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								actual_check_out_time_str: 1, // [TEXT]1[TEXT]o[TEXT]a����[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								room_night_price: 1, // ��[TEXT]��[TEXT]3[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								daily_prices: 1, // [TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								room_status: $.ifNull(['$room_status', '[TEXT]��[TEXT]]) // ��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							})
							.end()
					])
					// [Chinese comment removed]
					const roomOrders = (roomAgg && roomAgg.data) ? roomAgg.data : []
					return {
						code: 0, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						message: 'ok', // ��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						data: { orderInfo, roomOrders } // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}
				} catch (e) {
					return { code: -2, message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message } // [TEXT]��[TEXT]��[TEXT]��3��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
				}

			case 'getOrderDetail':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]��[TEXT]��[TEXT]ID��[TEXT]'
					}
				}

				try {
					console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]-[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ord_id:', event.ord_id);

					// [Chinese comment removed]
					const orderResult = await db.collection('fangtai_ord')
						.where({
							ord_id: event.ord_id
						})
						.get();

					console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', orderResult);

					if (!orderResult.data || orderResult.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					const orderInfo = orderResult.data[0];
					console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', orderInfo);

					// [Chinese comment removed]
					const roomOrdersResult = await db.collection('fangtai_ord_room')
						.where({
							ord_id: event.ord_id
						})
						.get();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomOrdersResult);
					// [Chinese comment removed]
					const roomOrders = [];
					for (const roomOrder of roomOrdersResult.data) {
						// [Chinese comment removed]
						const roomResult = await db.collection('hotel_room')
							.where({
								room_id: roomOrder.room_id
							})
							.get();

						let roomInfo = {};
						let specInfo = {};

						if (roomResult.data && roomResult.data.length > 0) {
							roomInfo = roomResult.data[0];

							// [Chinese comment removed]
							if (roomInfo.spec_id) {
								const specResult = await db.collection('room_spec')
									.where({
										spec_id: roomInfo.spec_id
									})
									.get();

								if (specResult.data && specResult.data.length > 0) {
									specInfo = specResult.data[0];
								}
							}
						}
						// [Chinese comment removed]
						// [Chinese comment removed]
						let isAssigned = false; // [TEXT]|[TEXT]��[TEXT]1-��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						try {
							const raw = roomOrder.is_assigned;
							console.log(`[getOrderDetail] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomInfo.room_number || roomOrder.room_id} ��[LOG_TEXT]��[LOG_TEXT]is_assigned ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`, raw, '[LOG_TEXT]����2[LOG_TEXT]��:', typeof raw);

							// [Chinese comment removed]
							if (raw === true || raw === 'true' || raw === 1 || raw === '1') {
								isAssigned = true;
							}

							console.log(`[getOrderDetail] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomInfo.room_number || roomOrder.room_id} ��[LOG_TEXT]��[LOG_TEXT]is_assigned [LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]`, isAssigned);
						} catch (e) {
							console.error('[getOrderDetail] [LOG_TEXT]-[LOG_TEXT] is_assigned [LOG_TEXT]��[LOG_TEXT]����|:', e);
						}
						roomOrders.push({
							ord_room_id: (roomOrder.ord_room_id || roomOrder._id), // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							ord_id: roomOrder.ord_id, // [TEXT]1��[TEXT]D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_id: roomOrder.room_id, // ��[TEXT]��[TEXT]��[TEXT]ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_number: roomInfo.room_number || '', // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							spec_name: specInfo.name || '', // ��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							check_in_time: roomOrder.check_in_time, // [TEXT]a[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							check_in_time_str: roomOrder.check_in_time_str, // [TEXT]a[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							check_out_time: roomOrder.check_out_time, // [TEXT]a[TEXT]3[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]��[TEXT]-1[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							check_out_time_str: roomOrder.check_out_time_str, // [TEXT]a[TEXT]3[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							// [TEXT]1[TEXT]o[TEXT]a����[TEXT]��[TEXT]��[TEXT]�̡�[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							actual_check_in_time: roomOrder.actual_check_in_time || null,
							actual_check_in_time_str: roomOrder.actual_check_in_time_str || '',
							actual_check_out_time: roomOrder.actual_check_out_time || null,
							actual_check_out_time_str: roomOrder.actual_check_out_time_str || '',
							room_night_price: roomOrder.room_night_price, // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							daily_prices: roomOrder.daily_prices, // [TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							// [Chinese comment removed]
							// [Chinese comment removed]
							is_assigned: isAssigned,
							hotel_room: roomInfo // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]otel_room[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]						});
					}

					console.log('[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', roomOrders);

					// [Chinese comment removed]
					const paymentOrdersResult = await db.collection('fangtai_ord_payments')
						.where({
							ord_id: event.ord_id
						})
						.orderBy('pay_time', 'asc')
						.get();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', paymentOrdersResult);

					const paymentOrders = paymentOrdersResult.data.map(payment => ({
						ord_payments_id: payment.ord_payments_id,
						ord_id: payment.ord_id,
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: payment.pay_amount,
						pay_remark: payment.pay_remark,
						pay_time: payment.pay_time,
						pay_time_str: payment.pay_time_str
					}));

					// [Chinese comment removed]
					console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ord_id:', event.ord_id);

					// [Chinese comment removed]
					const orderLogsResult = await db.collection('fangtai_ord_logs')
						.where({
							ord_id: event.ord_id
						})
						.orderBy('action_time', 'desc')
						.get();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]:', orderLogsResult);

					// [Chinese comment removed]
					const orderLogs = await Promise.all(orderLogsResult.data.map(async (log) => {
						let operaterName = '[TEXT]����[TEXT]��[TEXT]2o';
						let operaterInfo = null;
						let personInfo = null;

						if (log.account_type === 'hotel_operater' && log.account_id) {
							// [Chinese comment removed]
								.where({
									operater_id: log.account_id
								})
								.get();

							console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', operaterResult);

							if (operaterResult.data && operaterResult.data.length > 0) {
								operaterInfo = operaterResult.data[0];

								// [Chinese comment removed]
								const personResult = await db.collection('person')
									.where({
										person_id: operaterInfo.person_id
									})
									.get();

								console.log('[LOG_TEXT]��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', personResult);

								if (personResult.data && personResult.data.length > 0) {
									personInfo = personResult.data[0];
									operaterName = personInfo.name;
								}
							}
						}
						// [Chinese comment removed]
							const groupId = log.account_id.replace('GROUP_ADMIN_', '');
							if (groupId) {
								const groupResult = await db.collection('hotel_group')
									.where({
										group_id: groupId
									})
									.get();
								console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', groupResult);
								if (groupResult.data && groupResult.data.length > 0) {
									const groupInfo = groupResult.data[0];
									operaterName = (groupInfo.group_name || groupInfo.name || '') + '[TEXT]��[TEXT];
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

					console.log('[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]:', JSON.stringify(orderLogs, null, 2));

					const result = {
						code: 0,
						message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: {
							orderInfo: orderInfo,
							roomOrders: roomOrders,
							paymentOrders: paymentOrders,
							orderLogs: orderLogs
						}
					};

					console.log('��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', result);

					return result;

				} catch (e) {
					console.error('��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '��[TEXT]3��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}
			case 'createSingleOrder':
				// [Chinese comment removed]
					const baseOrderData = event.baseOrderData // [TEXT]����2[TEXT]��[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const roomsInput = Array.isArray(event.rooms) [TEXT] event.rooms : [] // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const paymentOrders = Array.isArray(event.paymentOrders) [TEXT] event.paymentOrders : [] // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					if (!baseOrderData || roomsInput.length === 0) {
						return { code: -1, message: 'missing baseOrderData or rooms' }
					}
					// [Chinese comment removed]
					const genId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9)
					const ordId = genId()
					const currentTime = new Date()
					const currentTimeStr = currentTime.toISOString().replace('T', ' ').substr(0, 19)
					// [Chinese comment removed]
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
							room_status: room.room_status || '[TEXT]��[TEXT],
							is_assigned: true // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						})
					}
					// [Chinese comment removed]
						const conflict = await db.collection('fangtai_ord_room')
							.aggregate()
							.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
							.match({
								room_id: room.room_id,
								'order_info.ord_status': dbCmd.neq('[TEXT]��[TEXT]),
								is_assigned: dbCmd.neq(false),
								$or: [{ check_in_time: dbCmd.lt(room.check_out_time), check_out_time: dbCmd.gt(room.check_in_time) }]
							})
							.end()
						if (conflict.data && conflict.data.length > 0) {
							return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]-[TEXT]|[TEXT], data: { debug_conflicts: (conflict.data || []).map(it => ({ ord_id: it.ord_id, ord_room_id: it.ord_room_id || it._id, is_assigned: it.is_assigned, check_in_time_str: it.check_in_time_str, check_out_time_str: it.check_out_time_str })) } }
						}
					}
					// [Chinese comment removed]
					const orderData = { ord_id: ordId, ...baseOrderData, total_price: totalPrice, ord_time_str: currentTimeStr, create_time: nowBeijingMs(), ord_status: '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT] }
					// [Chinese comment removed]
					const tx = await db.startTransaction()
					try {
						await tx.collection('fangtai_ord').add(orderData)
						for (const room of roomOrdersData) { await tx.collection('fangtai_ord_room').add(room) }
						if (paymentOrders.length > 0) {
							for (const p of paymentOrders) {
								await tx.collection('fangtai_ord_payments').add({
									ord_payments_id: genId(), ord_id: ordId,
									pay_action: p.pay_action, pay_type: p.pay_type,
									pay_amount: parseFloat(p.pay_amount) || 0,
									pay_remark: p.pay_remark || '',
									pay_time: nowBeijingMs(), pay_time_str: currentTimeStr,
									operator_id: p.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								})
							}
						}
						await tx.commit()
						// [Chinese comment removed]

						// [Chinese comment removed]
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
							console.warn('[createSingleOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|([LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', snapErr)
						}
						const snapshotTotal = (orderSnapshot && typeof orderSnapshot.total_price === 'number') ? orderSnapshot.total_price : totalPrice
						const snapshotNetPaid = (orderSnapshot && typeof orderSnapshot.net_paid === 'number') ? orderSnapshot.net_paid : 0
						const snapshotArrears = (orderSnapshot && typeof orderSnapshot.arrears_amount === 'number') ? orderSnapshot.arrears_amount : (snapshotTotal - snapshotNetPaid)
						// [Chinese comment removed]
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
						// [Chinese comment removed]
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
						// [Chinese comment removed]
						const logDetail = {
							before: null,
							after: detailAfter,
							remark: `��[TEXT]��[TEXT]��[TEXT]{detailAfter.tenant_name || '[TEXT]1[TEXT]-[TEXT]��[TEXT]'}��[TEXT]{detailAfter.room_count}��[TEXT]-[TEXT]�쨦[TEXT]��[TEXT]a[TEXT]��[TEXT]3[TEXT]��${detailAfter.total_price}��[TEXT]
						}

						// [Chinese comment removed]
						try {
							await addOperaterLog(
								db,
								event.operater_id || baseOrderData.operator_id,
								baseOrderData.hotel_id,
								'��[TEXT]��[TEXT]',
								logDetail
							);
						} catch (logErr) {
							console.warn('[createSingleOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}

						// [Chinese comment removed]
						try {
							const accountIdForLog = event.account_id || event.operater_id || baseOrderData.operator_id || ''
							const accountTypeForLog = event.account_type || 'hotel_operater'
							await addFangtaiOrderLog(
								db,
								ordId,
								'��[TEXT]��[TEXT]',
								logDetail.remark,
								accountIdForLog,
								accountTypeForLog,
								logDetail
							)
						} catch (ordLogErr) {
							console.warn('[createSingleOrder] ��[LOG_TEXT]fangtai_ord_logs[LOG_TEXT]��[LOG_TEXT]����|([LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', ordLogErr)
						}

						return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { ord_id: ordId, room_count: roomOrdersData.length } }
					} catch (e) {
						await tx.rollback()
						return { code: -2, message: '��[TEXT]��[TEXT]����|: ' + e.message }
					}
				} catch (e) {
					return { code: -2, message: '��[TEXT]��[TEXT]����|: ' + e.message }
				}
			case 'resolveOrderLogAccounts':
				// [Chinese comment removed]
					const groupIds = Array.isArray(event.group_ids) ? event.group_ids.filter(Boolean) : []
					const operaterIds = Array.isArray(event.operater_ids) ? event.operater_ids.filter(Boolean) : []
					let groupMap = {}
					let operaterMap = {}
					if (groupIds.length > 0) {
						const gRes = await db.collection('hotel_group').where({ group_id: dbCmd.in(groupIds) }).get()
						groupMap = (gRes.data || []).reduce((acc, g) => {
							acc[g.group_id] = { group_id: g.group_id, group_name: g.group_name || g.name || '' }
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
							personMap = (pRes.data || []).reduce((acc, p) => { acc[p.person_id] = p; return acc }, {})
						}
						operaterMap = operaters.reduce((acc, o) => {
							const p = o.person_id ? personMap[o.person_id] : null
							const name = (p && p.name) || o.name || o.account || ''
							acc[o.operater_id] = { operater_id: o.operater_id, name }
							return acc
						}, {})
					}
					return { code: 0, message: 'ok', data: { groupMap, operaterMap } }
				} catch (e) {
					return { code: -2, message: '[TEXT]��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}
			case 'getOrderStatistics':
				// [Chinese comment removed]
				try {
					const hotelId = event.hotel_id
					if (!hotelId) return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' }

					// [Chinese comment removed]
					const today = new Date()
					const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

					// [Chinese comment removed]
					const stats = {
						today_not_checkin: 0,
						today_checked_in: 0,
						today_not_checkout: 0,
						today_checked_out: 0,
						current_inhouse: 0,
						current_arrears: 0,
						all_cancelled: 0
					}

					// [Chinese comment removed]
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							room_status: '[TEXT]��[TEXT],
							check_in_time_str: new RegExp(`^${todayStr}`),
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							'order.hotel_id': hotelId
						})
						.end()
					stats.today_not_checkin = notCheckinRes.data.length

					// [Chinese comment removed]
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							room_status: '[TEXT]�̡�[TEXT],
							check_in_time_str: new RegExp(`^${todayStr}`),
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							'order.hotel_id': hotelId
						})
						.end()
					stats.today_checked_in = checkedInRes.data.length
					try { console.log('[getOrderStatistics][diag] today_checked_in:', { hotelId, todayStr, count: stats.today_checked_in, sample: (checkedInRes.data || []).slice(0, 5).map(x => ({ ord_id: x.ord_id, room_id: x.room_id, check_in_time_str: x.check_in_time_str })) }) } catch (e) { }

					// [Chinese comment removed]
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							room_status: '[TEXT]�̡�[TEXT],
							check_out_time_str: new RegExp(`^${todayStr}`),
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							'order.hotel_id': hotelId,
							$or: [
								{ actual_check_out_time_str: '' },
								{ actual_check_out_time_str: null },
								{ actual_check_out_time_str: dbCmd.exists(false) }
							]
						})
						.end()
					stats.today_not_checkout = notCheckoutRes.data.length

					// [Chinese comment removed]
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							room_status: '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT],
							actual_check_out_time_str: new RegExp(`^${todayStr}`),
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							'order.hotel_id': hotelId
						})
						.end()
					stats.today_checked_out = checkedOutRes.data.length

					// [Chinese comment removed]
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							room_status: '[TEXT]�̡�[TEXT],
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							'order.hotel_id': hotelId
						})
						.end()
					stats.current_inhouse = inhouseRes.data.length

					// [Chinese comment removed]
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							'order.hotel_id': hotelId,
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							room_status: '[TEXT]��[TEXT]
						})
						.count('c')
						.end()
					stats.all_cancelled = (cancelledRes.data && cancelledRes.data[0] && cancelledRes.data[0].c) || 0

					// [Chinese comment removed]
					const arrearsAgg = await db.collection('fangtai_ord_room')
						.aggregate()
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
						.match({
							'order.hotel_id': hotelId,
							'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]),
							$or: [
								{ 'order.arrears_amount': dbCmd.gt(0) },
								{ $expr: $.gt([$.subtract(['$order.total_price', '$order.net_paid']), 0]) }
							]
						})
						.count('c')
						.end()
					stats.current_arrears = (arrearsAgg.data && arrearsAgg.data[0] && arrearsAgg.data[0].c) || 0

					return { code: 0, message: '[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: stats }
				} catch (e) {
					console.error('getOrderStatistics ��[LOG_TEXT]��:', e)
					return { code: -2, message: '[TEXT]��[TEXT]����|: ' + e.message }
				}
			case 'queryOrders':
				// [Chinese comment removed]
				try {
					const hotelId = event.hotel_id
					if (!hotelId) return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT] hotel_id' }
					const timeType = String(event.timeType || '') // planned/actual/order��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const rangeMode = String(event.rangeMode || '30d') // '30d' | 'all'��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const dateA = String(event.dateA || '')
					const dateB = String(event.dateB || '')
					const roomStatuses = Array.isArray(event.room_statuses) ? event.room_statuses.map(v => String(v)).filter(v => v) : []
					const channels = Array.isArray(event.channels) ? event.channels.map(v => String(v)) : []
					const specIds = Array.isArray(event.spec_ids) ? event.spec_ids.map(v => String(v)) : []
					const payTypes = Array.isArray(event.pay_types) ? event.pay_types.map(v => String(v)) : []
					const keyword = (event.keyword || '').trim()
					const showArrear = Boolean(event.show_arrear) // ��[TEXT]��[TEXT]��[TEXT]o[TEXT]��[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]					const quick = String(event.quick || 'all') // all/today_not_checkin/today_checked_in/today_not_checkout/today_checked_out/current_inhouse/current_arrears/all_cancelled��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const page = Math.max(1, parseInt(event.page || 1))
					const pageSize = Math.max(1, Math.min(100, parseInt(event.pageSize || 20)))
					try { console.log('[queryOrders] ��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��:', { hotelId, timeType, rangeMode, dateA, dateB, roomStatuses, channels, specIds, payTypes, keyword, showArrear, quick, page, pageSize }) } catch (e) { }
					// [Chinese comment removed]
					const normalizeRange = (a, b) => {
						const isDateOnly = /^\d{4}-\d{2}-\d{2}$/
						const toStart = (s) => isDateOnly.test(s) ? `${s} 00:00` : s
						const toEnd = (s) => isDateOnly.test(s) ? `${s} 23:59:59` : s
						return { start: toStart(String(a || '')), end: toEnd(String(b || '')) }
					}
					let { start: rangeStart, end: rangeEnd } = normalizeRange(dateA, dateB)
					// [Chinese comment removed]
					if (!dateA && !dateB && rangeMode === '30d') {
						const end = new Date()
						const start = new Date()
						start.setDate(end.getDate() - 29) // [TEXT]0[TEXT]a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
						rangeStart = `${fmt(start)} 00:00`
						rangeEnd = `${fmt(end)} 23:59:59`
					}
					// [Chinese comment removed]
					// [Chinese comment removed]
					const safeChannels = channels.filter(x => typeof x === 'string' && x.trim() !== '')
					const safePayTypes = payTypes.filter(x => typeof x === 'string' && x.trim() !== '')
					const safeSpecIds = specIds.filter(x => typeof x === 'string' && x.trim() !== '')
					// [Chinese comment removed]
					const whereParts = []
					whereParts.push(`order.hotel_id='${hotelId}'`)
					if (roomStatuses.length > 0) whereParts.push(`room_status IN (${roomStatuses.map(s => `'${s}'`).join(',')})`)
					if (safeChannels.length > 0) whereParts.push(`order.ord_from IN (${safeChannels.map(s => `'${s}'`).join(',')})`)
					if (safePayTypes.length > 0) whereParts.push(`order.ord_pay_type IN (${safePayTypes.map(s => `'${s}'`).join(',')})`)
					if (safeSpecIds.length > 0) whereParts.push(`spec.hotel_spec_id IN (${safeSpecIds.map(s => `'${s}'`).join(',')})`)
					if (keyword) {
						const escape = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
						const kw = escape(keyword)
						whereParts.push(`(order.tenant_name REGEXP '.*${kw}.*' OR order.phone_no REGEXP '.*${kw}.*' OR order.ord_id REGEXP '.*${kw}.*' OR room.room_number REGEXP '.*${kw}.*')`)
					}
					if (quick === 'all_cancelled') whereParts.push(`order.ord_status='[TEXT]��[TEXT]`)
					if (quick === 'today_not_checkin') whereParts.push(`room_status='[TEXT]��[TEXT] AND check_in_time_str LIKE '${new Date().toISOString().slice(0, 10)}%'`)
					if (quick === 'today_checked_in') whereParts.push(`room_status='[TEXT]�̡�[TEXT] AND check_in_time_str LIKE '${new Date().toISOString().slice(0, 10)}%'`)
					if (quick === 'today_not_checkout') whereParts.push(`room_status='[TEXT]�̡�[TEXT] AND check_out_time_str LIKE '${new Date().toISOString().slice(0, 10)}%' AND (actual_check_out_time_str='' OR actual_check_out_time_str IS NULL)`)
					if (quick === 'today_checked_out') whereParts.push(`room_status='[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT] AND actual_check_out_time_str LIKE '${new Date().toISOString().slice(0, 10)}%'`)
					if (quick === 'current_inhouse') whereParts.push(`room_status='[TEXT]�̡�[TEXT]`)
					if (quick === 'current_arrears' || showArrear) whereParts.push(`order.arrears_amount > 0 OR (order.total_price - order.net_paid) > 0`)
					// [Chinese comment removed]
					if (timeType && dateA && dateB && !hasQuickFilterForSQL) {
						if (timeType === 'planned') whereParts.push(`check_in_time_str>='${rangeStart}' AND check_out_time_str<='${rangeEnd}'`)
						else if (timeType === 'actual') whereParts.push(`actual_check_in_time_str>='${rangeStart}' AND actual_check_out_time_str<='${rangeEnd}'`)
						else if (timeType === 'order') whereParts.push(`order.ord_time_str>='${rangeStart}' AND order.ord_time_str<='${rangeEnd}'`)
					}
					const skipRows = (page - 1) * pageSize
					const pseudoSQL = `SELECT <fields> FROM fangtai_ord_room AS r LEFT JOIN fangtai_ord AS order ON r.ord_id=order.ord_id LEFT JOIN hotel_room AS room ON r.room_id=room.room_id LEFT JOIN hotel_room_spec AS spec ON room.hotel_room_spec_id=spec.hotel_spec_id WHERE ${whereParts.join(' AND ')} ORDER BY order.create_time DESC SKIP ${skipRows} LIMIT ${pageSize}`
					try { console.log('[queryOrders] pseudoSQL ->', pseudoSQL) } catch (e) { }
					// [Chinese comment removed]
						.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
						.lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room_info' })
						.addFields({ order: $.arrayElemAt(['$order_info', 0]), room: $.arrayElemAt(['$room_info', 0]) })
						.lookup({ from: 'hotel_room_spec', localField: 'room.hotel_room_spec_id', foreignField: 'hotel_spec_id', as: 'spec_info' })
						.addFields({ spec: $.arrayElemAt(['$spec_info', 0]) })
						.match({ 'order.hotel_id': hotelId })
					const applyMatches = (aggInst) => {
						let a = aggInst
						// [Chinese comment removed]
						// [Chinese comment removed]
						if (channels.length > 0) {
							try { console.log('[queryOrders] [LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡ꨨ����[LOG_TEXT]�� in:', channels) } catch (e) { }
							// [Chinese comment removed]
						}
						if (payTypes.length > 0) a = a.match({ 'order.ord_pay_type': dbCmd.in(safePayTypes) })
						// [Chinese comment removed]
						if (quick === 'current_arrears' || showArrear) {
							a = a.match({
								$or: [
									{ 'order.arrears_amount': dbCmd.gt(0) },
									{ $expr: $.gt([$.subtract(['$order.total_price', '$order.net_paid']), 0]) }
								]
							})
						}
						if (specIds.length > 0) a = a.match({ 'spec.hotel_spec_id': dbCmd.in(safeSpecIds) })
						if (quick === 'current_arrears' || showArrear) {
							a = a.match({
								$or: [
									{ 'order.arrears_amount': dbCmd.gt(0) },
									{ $expr: $.gt([$.subtract(['$order.total_price', '$order.net_paid']), 0]) }
								]
							})
						}
						if (keyword) {
							// [Chinese comment removed]
							const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
							const reg = new RegExp(`.*${escapeRegExp(keyword)}.*`, 'i')
							a = a.match({
								$or: [
									{ 'order.tenant_name': reg },
									{ 'order.phone_no': reg },
									{ 'order.ord_id': reg },
									{ 'room.room_number': reg }
								]
							})
						}
						// [Chinese comment removed]
						const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()
						const hasQuickFilter = ['today_not_checkin', 'today_checked_in', 'today_not_checkout', 'today_checked_out', 'current_inhouse', 'all_cancelled', 'current_arrears'].includes(quick)
						if (quick === 'all_cancelled') a = a.match({ room_status: '[TEXT]��[TEXT] })
						if (quick === 'today_not_checkin') a = a.match({ room_status: '[TEXT]��[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
						if (quick === 'today_checked_in') a = a.match({ room_status: '[TEXT]�̡�[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
						if (quick === 'today_not_checkout') a = a.match({ room_status: '[TEXT]�̡�[TEXT], check_out_time_str: new RegExp('^' + todayStr), $or: [{ actual_check_out_time_str: '' }, { actual_check_out_time_str: null }, { actual_check_out_time_str: dbCmd.exists(false) }] })
						if (quick === 'today_checked_out') a = a.match({ room_status: '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT], actual_check_out_time_str: new RegExp('^' + todayStr) })
						if (quick === 'current_inhouse') a = a.match({ room_status: '[TEXT]�̡�[TEXT] })
						// [Chinese comment removed]
							if (dateA && dateB) {
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
							} else if (dateA && !dateB) { // ��[TEXT]-[TEXT]��[TEXT]aa[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]								if (timeType === 'planned') a = a.match({ check_out_time_str: dbCmd.gt(rangeStart) }) // [TEXT]���[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]								else if (timeType === 'actual') a = a.match({ actual_check_out_time_str: dbCmd.gt(rangeStart) }) // [TEXT]1[TEXT]o[TEXT]a��[TEXT]����2[TEXT]��̨�[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]								else if (timeType === 'order') a = a.match({ 'order.ord_time_str': dbCmd.gte(rangeStart) }) // [TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]							} else if (!dateA && dateB) { // ��[TEXT]��[TEXT]1[TEXT]a[TEXT]a[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]1[TEXT]
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.lte(rangeEnd) }) // [TEXT]���[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.lte(rangeEnd) }) // [TEXT]1[TEXT]o[TEXT]a����[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]
								else if (timeType === 'order') a = a.match({ 'order.ord_time_str': dbCmd.lte(rangeEnd) }) // [TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]
							} else if (rangeMode === '30d' && !dateA && !dateB) {
								if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
								else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
							}
						}
						return a
					}
					// [Chinese comment removed]
						let a = aggInst
						if (roomStatuses.length > 0) a = a.match({ room_status: dbCmd.in(roomStatuses) })
						if (channels.length > 0) a = a.match({ 'order.ord_from': dbCmd.in(safeChannels) })
						if (payTypes.length > 0) a = a.match({ 'order.ord_pay_type': dbCmd.in(safePayTypes) })
						if (specIds.length > 0) a = a.match({ 'spec.hotel_spec_id': dbCmd.in(safeSpecIds) })
						const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()
						const hasQuickFilter = ['today_not_checkin', 'today_checked_in', 'today_not_checkout', 'today_checked_out', 'current_inhouse', 'all_cancelled', 'current_arrears'].includes(quick)
						if (quick === 'all_cancelled') a = a.match({ room_status: '[TEXT]��[TEXT] })
						if (quick === 'today_not_checkin') a = a.match({ room_status: '[TEXT]��[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
						if (quick === 'today_checked_in') a = a.match({ room_status: '[TEXT]�̡�[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
						if (quick === 'today_not_checkout') a = a.match({ room_status: '[TEXT]�̡�[TEXT], check_out_time_str: new RegExp('^' + todayStr), $or: [{ actual_check_out_time_str: '' }, { actual_check_out_time_str: null }, { actual_check_out_time_str: dbCmd.exists(false) }] })
						if (quick === 'today_checked_out') a = a.match({ room_status: '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT], actual_check_out_time_str: new RegExp('^' + todayStr) })
						if (quick === 'current_inhouse') a = a.match({ room_status: '[TEXT]�̡�[TEXT] })
						if (timeType && dateA && dateB && !hasQuickFilter) {
							if (timeType === 'planned') a = a.match({ check_in_time_str: dbCmd.gte(rangeStart), check_out_time_str: dbCmd.lte(rangeEnd) })
							else if (timeType === 'actual') a = a.match({ actual_check_in_time_str: dbCmd.gte(rangeStart), actual_check_out_time_str: dbCmd.lte(rangeEnd) })
							else if (timeType === 'order') a = a.match({ $and: [{ 'order.ord_time_str': dbCmd.gte(rangeStart) }, { 'order.ord_time_str': dbCmd.lte(rangeEnd) }] })
						}
						return a
					}
					// [Chinese comment removed]
					let count = 0
					try {
						const cnt = await applyMatches(buildAgg()).count('total').end()
						count = (cnt && cnt.data && cnt.data[0] && cnt.data[0].total) || 0
						// [Chinese comment removed]
						if (quick === 'current_arrears' || showArrear) {
							const preview = await applyMatches(buildAgg()).project({
								total_price: 1,
								'order.total_price': 1,
								'order.net_paid': 1,
								net_paid: 1
							}).limit(300).end()
							const rowsPreview = (preview && preview.data) || []
							const calc = (r) => {
								const tp = (typeof r.total_price === 'number' [TEXT] r.total_price : undefined) [TEXT] (r.order && typeof r.order.total_price === 'number' [TEXT] r.order.total_price : 0)
								const np = (typeof r.net_paid === 'number' [TEXT] r.net_paid : undefined) [TEXT] (r.order && typeof r.order.net_paid === 'number' [TEXT] r.order.net_paid : 0)
								return tp - np
							}
							const memCount = rowsPreview.filter(r => calc(r) > 0).length
							try { console.log('[queryOrders] [LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]a[LOG_TEXT](��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]a[LOG_TEXT])=', memCount, 'DB[LOG_TEXT]��[LOG_TEXT]=', count) } catch (e) { }
						}
						try { console.log('[queryOrders] [LOG_TEXT]a[LOG_TEXT]-[LOG_TEXT]�� total=', count) } catch (e) { }
					} catch (e) { count = 0 }
					// [Chinese comment removed]
					let agg = applyMatches(buildAgg()).sort({ 'order.create_time': -1 })
					// [Chinese comment removed]
					const skip2 = (page - 1) * pageSize
					const listRes = await agg.skip(skip2).limit(pageSize).project({
						ord_id: 1,
						room_id: 1,
						room_status: 1,
						is_assigned: 1, // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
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
						console.log('[queryOrders] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��(��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', resultCh)
					} catch (e) { }
					// [Chinese comment removed]
					if (keyword && rows.length === 0) {
						try { console.log('[queryOrders] ��[LOG_TEXT]-[LOG_TEXT]aB��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1a[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]D[LOG_TEXT]��[LOG_TEXT]oallback��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��') } catch (e) { }
						const listRes2 = await applyMatchesNoKeyword(buildAgg()).limit(200).project({
							ord_id: 1, room_id: 1, room_status: 1, is_assigned: 1,
							order: 1, room: 1, spec: 1,
							check_in_time_str: 1, check_out_time_str: 1,
							actual_check_in_time_str: 1, actual_check_out_time_str: 1
						}).end()
						const kw = String(keyword).toLowerCase()
						const contains = (s) => String(s || '').toLowerCase().includes(kw)
						rows = (listRes2.data || []).filter(r => contains(r.order && r.order.tenant_name) || contains(r.order && r.order.phone_no) || contains(r.ord_id) || contains(r.room && r.room.room_number))
					}
					// [Chinese comment removed]
					let paidMap = {}
					if (ordIds.length > 0) {
						const pays = await db.collection('fangtai_ord_payments').where({ ord_id: dbCmd.in(ordIds) }).get()
						const income = ['��[TEXT]��[TEXT]��[TEXT]', '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT], '��[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]']
						const expense = ['��[TEXT]a[TEXT]��[TEXT]��[TEXT]', '��[TEXT]a[TEXT]��[TEXT]]
						paidMap = pays.data.reduce((acc, p) => { const id = p.ord_id; if (!acc[id]) acc[id] = { in: 0, out: 0 }; const amt = Number(p.pay_amount) || 0; if (income.includes(p.pay_action)) acc[id].in += amt; else if (expense.includes(p.pay_action)) acc[id].out += amt; return acc }, {})
					}
					// [Chinese comment removed]
					try {
						console.log('[queryOrders] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]', rows.length)
						const assignedStats = rows.reduce((acc, r) => {
							const val = r.is_assigned
							const key = `${typeof val}_${JSON.stringify(val)}`
							acc[key] = (acc[key] || 0) + 1
							return acc
						}, {})
						console.log('[queryOrders] is_assigned [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��:', assignedStats)
						// [Chinese comment removed]
							ord_id: r.ord_id,
							room_number: r.room && r.room.room_number,
							is_assigned_raw: r.is_assigned,
							is_assigned_type: typeof r.is_assigned
						})))
					} catch (e) { }

					rows = rows.map(r => {
						const ordId = r.ord_id || (r.order && r.order.ord_id)
						const totalPrice = Number((r.order && r.order.total_price) || 0)
						const agg = paidMap[ordId] || { in: 0, out: 0 }
						const netPaid = agg.in - agg.out
						// [Chinese comment removed]
						let isAssignedBool = true // [TEXT]|[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						if (isAssignedValue === false || isAssignedValue === 'false' || isAssignedValue === 0 || isAssignedValue === '0') {
							isAssignedBool = false // ��[TEXT]��[TEXT]�졤��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							console.log('[queryOrders] ��|[LOG_TEXT]1[LOG_TEXT] ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�졤��[LOG_TEXT]��[LOG_TEXT]:', {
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
							// [Chinese comment removed]
							ord_status: (r.order && r.order.ord_status) || '', // [TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							cancel_bill_needed: (typeof (r.order && r.order.cancel_bill_needed) === 'boolean' [TEXT] r.order.cancel_bill_needed : false) // ��[TEXT]a[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						}
					})
					// [Chinese comment removed]
					try {
						const unassignedRows = rows.filter(x => x.is_assigned === false)
						if (unassignedRows.length > 0) {
							console.log('[queryOrders] ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�졤��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]:', unassignedRows.length, '��[LOG_TEXT])
							console.log('[queryOrders] ��[LOG_TEXT]��[LOG_TEXT]�졤��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����:', unassignedRows.slice(0, 2).map(x => ({
								ord_id: x.ord_id,
								room_number: x.room_number,
								is_assigned: x.is_assigned,
								tenant_name: x.tenant_name
							})))
						} else {
							console.log('[queryOrders] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT])
						}
					} catch (e) {
						console.warn('[queryOrders] [LOG_TEXT]-[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]3[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]����|:', e)
					}
					// [Chinese comment removed]
					if (quick === 'current_arrears' || showArrear) {
						rows = rows.filter(x => {
							const tp = (typeof x.total_price === 'number' [TEXT] x.total_price : undefined) [TEXT] (x.order && typeof x.order.total_price === 'number' [TEXT] x.order.total_price : 0)
							const np = (typeof x.net_paid === 'number' [TEXT] x.net_paid : undefined) [TEXT] (x.order && typeof x.order.net_paid === 'number' [TEXT] x.order.net_paid : 0)
							return (tp - np) > 0
						})
					}
					const totalFinal = (quick === 'current_arrears' || showArrear) ? count : count
					// [Chinese comment removed]
					try {
						if (quick === 'today_not_checkin' && totalFinal === 0) {
							const todayStr = (() => { const d = new Date(); const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${y}-${m}-${day}` })()
							const diag = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.lookup({ from: 'hotel_room', localField: 'room_id', foreignField: 'room_id', as: 'room_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]), room: $.arrayElemAt(['$room_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]), room_status: '[TEXT]��[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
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
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]), room_status: '[TEXT]�̡�[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
								.project({ _id: 0, ord_id: 1, room_id: 1, room_number: '$room.room_number', check_in_time_str: 1 })
								.limit(10)
								.end()
							// [Chinese comment removed]
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]) })
								.count('c').end()
							const statusCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]), room_status: '[TEXT]�̡�[TEXT] })
								.count('c').end()
							const dateCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]), check_in_time_str: new RegExp('^' + todayStr) })
								.count('c').end()
							const bothCnt = await db.collection('fangtai_ord_room').aggregate()
								.lookup({ from: 'fangtai_ord', localField: 'ord_id', foreignField: 'ord_id', as: 'order_info' })
								.addFields({ order: $.arrayElemAt(['$order_info', 0]) })
								.match({ 'order.hotel_id': hotelId, 'order.tenant_name': dbCmd.neq('[TEXT]����[TEXT]��[TEXT]), room_status: '[TEXT]�̡�[TEXT], check_in_time_str: new RegExp('^' + todayStr) })
								.count('c').end()
							debug = {
								quick, today: todayStr, diag_count: (diag2.data || []).length, sample: diag2.data || [], counters: {
									base: (baseCnt.data && baseCnt.data[0] && baseCnt.data[0].c) || 0,
									status: (statusCnt.data && statusCnt.data[0] && statusCnt.data[0].c) || 0,
									date: (dateCnt.data && dateCnt.data[0] && dateCnt.data[0].c) || 0,
									both: (bothCnt.data && bothCnt.data[0] && bothCnt.data[0].c) || 0
								}
							}
							try { console.log('[queryOrders][diag] today_checked_in:', debug) } catch (e) { }
						}
					} catch (dbgErr) { console.warn('[queryOrders] diag error:', dbgErr) }
					return { code: 0, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]', data: { list: rows, total: totalFinal, debug } }
				} catch (e) {
					console.error('queryOrders ��[LOG_TEXT]��:', e)
					return { code: -2, message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}
			case 'createOrder':
				// [Chinese comment removed]
				console.log('��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]:', {
					orderData: event.orderData,
					roomOrders: event.roomOrders,
					paymentOrders: event.paymentOrders,
					operater_id: event.operater_id
				});

				if (!event.orderData || !event.roomOrders) {
					console.log('��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]);
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					// [Chinese comment removed]
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					const ordId = generateId();
					const currentTime = new Date();
					// [Chinese comment removed]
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

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]', {
						ordId,
						currentTime: currentTimeStr,
						roomOrdersCount: event.roomOrders.length
					});

					// [Chinese comment removed]
					const orderData = {
						ord_id: ordId,
						...event.orderData,
						ord_time_str: currentTimeStr,
						create_time: currentTime,
						ord_status: '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]
					};

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]', orderData);

					// [Chinese comment removed]
					const roomOrdersData = event.roomOrders.map(room => {
						// [Chinese comment removed]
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
							console.warn('daily_prices [LOG_TEXT]��[LOG_TEXT]����|:', e);
							dailyPricesObj = {};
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
							daily_prices: dailyPricesObj,
							room_status: room.room_status,
							is_assigned: true // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						};
					});

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]', roomOrdersData.map(room => ({
						ord_room_id: room.ord_room_id,
						room_id: room.room_id,
						check_in: room.check_in_time_str,
						check_out: room.check_out_time_str,
						room_status: room.room_status
					})));

					// [Chinese comment removed]
					const paymentOrdersData = event.paymentOrders ? event.paymentOrders.map(payment => ({
						ord_payments_id: generateId(),
						ord_id: ordId,
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: payment.pay_amount,
						pay_remark: payment.pay_remark,
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						operator_id: payment.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					})) : [];

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]', paymentOrdersData);

					// [Chinese comment removed]
					for (const room of roomOrdersData) {
						console.log(`[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]�쨦[LOG_TEXT]${room.room_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`, {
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
								'order_info.ord_status': dbCmd.neq('[TEXT]��[TEXT]),
								// [Chinese comment removed]
								// [Chinese comment removed]
								is_assigned: dbCmd.nin([false, 'false', 0]),
								$or: [
									{
										check_in_time: dbCmd.lt(room.check_out_time),
										check_out_time: dbCmd.gt(room.check_in_time)
									}
								]
							})
							.end();

						// [Chinese comment removed]
							console.log('[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', conflictCheck.data.length)
							console.log('[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]:', (conflictCheck.data || []).map(it => ({
								ord_id: it.ord_id,
								ord_room_id: it.ord_room_id || it._id,
								is_assigned: it.is_assigned,
								room_status: it.room_status,
								check_in_time_str: it.check_in_time_str,
								check_out_time_str: it.check_out_time_str
							})))
						} catch (dbgErr) { console.warn('[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��|��[LOG_TEXT]��1[LOG_TEXT]):', dbgErr) }

						console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${room.room_id} ��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]1-��[LOG_TEXT]��):`, conflictCheck.data);
						try {
							console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]-[LOG_TEXT]��:', conflictCheck.data.map(it => ({ ord_id: it.ord_id, ord_room_id: it.ord_room_id || it._id, is_assigned: it.is_assigned, check_in_str: it.check_in_time_str, check_out_str: it.check_out_time_str })));
						} catch (e) { }

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${room.room_id} [LOG_TEXT]��o[LOG_TEXT]1a��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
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
								console.log('��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]����[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT](createOrder):', debugConflicts);
							} catch (e) { }
							return {
								code: -1,
								message: `��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]-[TEXT]|[TEXT],
								data: { debug_conflicts: debugConflicts }
							};
						}
					}

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��3[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]���訦[LOG_TEXT]1��[LOG_TEXT]..');

					// [Chinese comment removed]

					try {
						// [Chinese comment removed]
						console.log('1. ��[LOG_TEXT]1��[LOG_TEXT]..');
						await transaction.collection('fangtai_ord').add(orderData);
						console.log('[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]);

						// [Chinese comment removed]
						console.log('2. ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
						for (const roomOrder of roomOrdersData) {
							await transaction.collection('fangtai_ord_room').add(roomOrder);
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomOrder.ord_room_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
						}

						// [Chinese comment removed]
							console.log('3. ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
							for (const paymentOrder of paymentOrdersData) {
								await transaction.collection('fangtai_ord_payments').add(paymentOrder);
								console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${paymentOrder.ord_payments_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
							}
						}

						// [Chinese comment removed]
						console.log('��[LOG_TEXT]a[LOG_TEXT]��|[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]...');
						await transaction.commit();
						console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��|��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]');

						// [Chinese comment removed]
						const roomCount = roomOrdersData.length;
						const paymentCount = paymentOrdersData.length;
						const totalPrice = orderData.total_price || 0;

						const logDesc = `��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]1��[TEXT]a[TEXT]��[TEXT]3[TEXT]����[TEXT]{totalPrice}��[TEXT]��[TEXT]��[TEXT]-[TEXT]${roomCount}[TEXT]�쨦[TEXT]{paymentCount > 0 [TEXT] `��[TEXT]{paymentCount}��[TEXT]a[TEXT]1[TEXT]��[TEXT]�����[TEXT]�� : ''}`;
						// [Chinese comment removed]
						const accountIdForLogCreate = event.account_id || event.operater_id || ''
						const accountTypeForLogCreate = event.account_type || 'hotel_operater'
						await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]', logDesc, accountIdForLogCreate, accountTypeForLogCreate);

						console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]2����[LOG_TEXT]);
						// [Chinese comment removed]
						return {
							code: 0,
							message: '[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
							data: {
								ord_id: ordId
							}
						};

					} catch (e) {
						// [Chinese comment removed]
						await transaction.rollback();
						throw e;
					}

				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}
			case 'createBatchOrders':
				// [Chinese comment removed]
				console.log('��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]:', {
					baseOrderData: event.baseOrderData,
					groupedOrders: event.groupedOrders,
					paymentOrders: event.paymentOrders,
					operater_id: event.operater_id
				});

				if (!event.baseOrderData || !event.groupedOrders || !Array.isArray(event.groupedOrders)) {
					console.log('��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]);
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					// [Chinese comment removed]
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					console.log(`��[LOG_TEXT]��[LOG_TEXT] ${event.groupedOrders.length} [LOG_TEXT]1��[LOG_TEXT]2[LOG_TEXT]`);

					// [Chinese comment removed]
					const allRoomOrdersData = [];
					const allPaymentOrdersData = [];
					const createdOrderIds = [];

					// [Chinese comment removed]
						const group = event.groupedOrders[i];
						const ordId = generateId();
						createdOrderIds.push(ordId);

						console.log(`��[LOG_TEXT]${i + 1} [LOG_TEXT]1��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]1��[LOG_TEXT]D: ${ordId}`);

						// [Chinese comment removed]
						const roomOrders = group.rooms.map(room => {
							// [Chinese comment removed]
							let dailyPrices = room.daily_prices;
							if (dailyPrices) {
								if (typeof dailyPrices === 'string') {
									try {
										JSON.parse(dailyPrices);
									} catch (e) {
										console.warn('daily_prices [LOG_TEXT]��[LOG_TEXT]����|:', e);
										dailyPrices = '{}';
									}
								} else if (typeof dailyPrices === 'object') {
									try {
										dailyPrices = JSON.stringify(dailyPrices);
									} catch (e) {
										console.warn('daily_prices [LOG_TEXT]��[LOG_TEXT]��2[LOG_TEXT]��[LOG_TEXT]����|:', e);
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
								room_status: room.room_status || '[TEXT]��[TEXT],
								is_assigned: true // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]							};
						});
						// [Chinese comment removed]
						const groupTotalPrice = roomOrders.reduce((sum, room) => {
							let dailyPricesObj = {};
							try {
								dailyPricesObj = typeof room.daily_prices === 'string' ?
									JSON.parse(room.daily_prices) : room.daily_prices || {};
							} catch (e) {
								console.warn('[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
							}
							const roomPrice = Object.values(dailyPricesObj)
								.reduce((roomSum, price) => roomSum + (parseFloat(price) || 0), 0);
							return sum + roomPrice;
						}, 0);

						// [Chinese comment removed]
						const orderData = {
							ord_id: ordId,
							...event.baseOrderData,
							total_price: groupTotalPrice,
							ord_time_str: currentTimeStr,
							create_time: currentTime,
							ord_status: '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]
						};

						allOrdersData.push(orderData);
						allRoomOrdersData.push(...roomOrders);

						console.log(`[LOG_TEXT]${i + 1} [LOG_TEXT]1��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]:`, {
							ordId,
							roomCount: roomOrders.length,
							totalPrice: groupTotalPrice
						});
					}

					// [Chinese comment removed]
					if (event.paymentOrders && event.paymentOrders.length > 0) {
						createdOrderIds.forEach(ordId => {
							const paymentOrders = event.paymentOrders.map(payment => ({
								ord_payments_id: generateId(),
								ord_id: ordId,
								pay_action: payment.pay_action,
								pay_type: payment.pay_type,
								pay_amount: payment.pay_amount,
								pay_remark: payment.pay_remark,
								pay_time: currentTime,
								pay_time_str: currentTimeStr,
								operator_id: payment.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							}));
							allPaymentOrdersData.push(...paymentOrders);
						});
					}

					console.log('��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
						[TEXT]��[TEXT]��[TEXT]��[TEXT]o: allOrdersData.length,
						��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o: allRoomOrdersData.length,
						��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o: allPaymentOrdersData.length
					});

					// [Chinese comment removed]
					const internalConflicts = [];

					// [Chinese comment removed]
					allRoomOrdersData.forEach((roomOrder, index) => {
						if (!roomGroupsCheck[roomOrder.room_id]) {
							roomGroupsCheck[roomOrder.room_id] = [];
						}
						roomGroupsCheck[roomOrder.room_id].push({
							...roomOrder,
							index: index
						});
					});

					console.log('��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]D��[LOG_TEXT]2[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT]', Object.keys(roomGroupsCheck).map(roomId => ({
						roomId,
						count: roomGroupsCheck[roomId].length
					})));

					// [Chinese comment removed]
						if (rooms.length <= 1) {
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} ��[LOG_TEXT]1[LOG_TEXT] ${rooms.length} [LOG_TEXT]1��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|);
							continue;
						}

						console.log(`[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]�쨦[LOG_TEXT]${roomId} ��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT] (${rooms.length} [LOG_TEXT]1��[LOG_TEXT]`);

						// [Chinese comment removed]
							for (let j = i + 1; j < rooms.length; j++) {
								const room1 = rooms[i];
								const room2 = rooms[j];

								const room1CheckIn = new Date(room1.check_in_time);
								const room1CheckOut = new Date(room1.check_out_time);
								const room2CheckIn = new Date(room2.check_in_time);
								const room2CheckOut = new Date(room2.check_out_time);

								console.log(`[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT] ${i + 1} vs ${j + 1}:`, {
									[TEXT]��[TEXT]1: `${room1.check_in_time_str} ��[TEXT]��[TEXT]${room1.check_out_time_str}`,
									[TEXT]��[TEXT]2: `${room2.check_in_time_str} ��[TEXT]��[TEXT]${room2.check_out_time_str}`
								});

								// [Chinese comment removed]

								if (hasOverlap) {
									console.log(`��|[LOG_TEXT]��[LOG_TEXT] ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]:`, {
										��[TEXT]��[TEXT]��[TEXT]: roomId,
										[TEXT]��[TEXT]1: `${room1.check_in_time_str} ��[TEXT]��[TEXT]${room1.check_out_time_str}`,
										[TEXT]��[TEXT]2: `${room2.check_in_time_str} ��[TEXT]��[TEXT]${room2.check_out_time_str}`,
										��[TEXT]2[TEXT]��[TEXT]a[TEXT]2[TEXT]��: {
											condition1: `${room1CheckIn.toISOString()} < ${room2CheckOut.toISOString()} = ${room1CheckIn < room2CheckOut}`,
											condition2: `${room1CheckOut.toISOString()} > ${room2CheckIn.toISOString()} = ${room1CheckOut > room2CheckIn}`
										}
									});

									return {
										code: -1,
										message: `��[TEXT]��[TEXT]��[TEXT]��o[TEXT]1a��[TEXT]��[TEXT]�䨦[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]{room1.check_in_time_str} ��[TEXT]��[TEXT]${room1.check_out_time_str} [TEXT]${room2.check_in_time_str} ��[TEXT]��[TEXT]${room2.check_out_time_str} ��[TEXT]2[TEXT]`
									};
								} else {
									console.log(`��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT]);
								}
							}
						}
					}

					console.log('��[LOG_TEXT]��[LOG_TEXT]�䨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��3[LOG_TEXT]1[LOG_TEXT]');

					// [Chinese comment removed]
					for (const roomOrder of allRoomOrdersData) {
						console.log(`[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]�쨦[LOG_TEXT]${roomOrder.room_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`, {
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
								'order_info.ord_status': dbCmd.neq('[TEXT]��[TEXT]),
								// [Chinese comment removed]
								$or: [
									{
										check_in_time: dbCmd.lt(roomOrder.check_out_time),
										check_out_time: dbCmd.gt(roomOrder.check_in_time)
									}
								]
							})
							.end();

						console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomOrder.room_id} ��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]1-��[LOG_TEXT]��):`, conflictCheck.data);
						try {
							console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]-[LOG_TEXT]��:', conflictCheck.data.map(it => ({ ord_id: it.ord_id, ord_room_id: it.ord_room_id || it._id, is_assigned: it.is_assigned, check_in_str: it.check_in_time_str, check_out_str: it.check_out_time_str })));
						} catch (e) { }

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomOrder.room_id} [LOG_TEXT]��o[LOG_TEXT]1a��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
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
								console.log('��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]����[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT](createBatchOrders):', debugConflicts);
							} catch (e) { }
							return {
								code: -1,
								message: `��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]-[TEXT]|[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��`,
								data: { debug_conflicts: debugConflicts }
							};
						}
					}

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��3[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�㡧��[LOG_TEXT]a[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]���訦[LOG_TEXT]1��[LOG_TEXT]..');

					// [Chinese comment removed]
					const transaction = await db.startTransaction();

					try {
						console.log('=== [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]�㡧��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]===');

						// [Chinese comment removed]
						console.log('1. ��[LOG_TEXT]1��[LOG_TEXT]..');
						for (const orderData of allOrdersData) {
							await transaction.collection('fangtai_ord').add(orderData);
							console.log(`[LOG_TEXT]1��[LOG_TEXT]${orderData.ord_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
						}

						// [Chinese comment removed]
						for (const roomOrder of allRoomOrdersData) {
							await transaction.collection('fangtai_ord_room').add(roomOrder);
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomOrder.ord_room_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
						}

						// [Chinese comment removed]
						if (allPaymentOrdersData.length > 0) {
							console.log('3. ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]...');
							for (const paymentOrder of allPaymentOrdersData) {
								await transaction.collection('fangtai_ord_payments').add(paymentOrder);
								console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${paymentOrder.ord_payments_id} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]`);
							}
						}

						// [Chinese comment removed]
						console.log('��[LOG_TEXT]a[LOG_TEXT]��|[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]...');
						await transaction.commit();
						console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��|��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);

						// [Chinese comment removed]
							const ordId = createdOrderIds[i];
							const orderData = allOrdersData[i];
							const roomCount = allRoomOrdersData.filter(room => room.ord_id === ordId).length;
							const paymentCount = allPaymentOrdersData.filter(payment => payment.ord_id === ordId).length;

							const logDesc = `��[TEXT]��[TEXT]o��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]1��[TEXT]a[TEXT]��[TEXT]3[TEXT]����[TEXT]{orderData.total_price}��[TEXT]��[TEXT]��[TEXT]-[TEXT]${roomCount}[TEXT]�쨦[TEXT]{paymentCount > 0 [TEXT] `��[TEXT]{paymentCount}��[TEXT]a[TEXT]1[TEXT]��[TEXT]�����[TEXT]�� : ''}`;
							const accountIdForLogBatch = event.account_id || event.operater_id || ''
							const accountTypeForLogBatch = event.account_type || 'hotel_operater'
							await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]', logDesc, accountIdForLogBatch, accountTypeForLogBatch);
						}

						// [Chinese comment removed]
						try {
							const totalRooms = allRoomOrdersData.length;
							const totalOrders = createdOrderIds.length;
							await addOperaterLog(
								db,
								event.operater_id,
								event.baseOrderData.hotel_id,
								'��[TEXT]��[TEXT]',
								{
									operation_type: 'batch_create',
									order_count: totalOrders,
									room_count: totalRooms,
									order_ids: createdOrderIds,
									remark: `��[TEXT]��[TEXT]o��[TEXT]${totalOrders}[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]{totalRooms}��[TEXT]-[TEXT]��`
								}
							);
						} catch (logErr) {
							console.warn('[createBatchOrders] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}

						console.log('��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]2����[LOG_TEXT]);
						return {
							code: 0,
							message: '��[TEXT]��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
							data: {
								created_orders: createdOrderIds,
								order_count: createdOrderIds.length,
								room_count: allRoomOrdersData.length,
								payment_count: allPaymentOrdersData.length
							}
						};
					} catch (e) {
						// [Chinese comment removed]
						await transaction.rollback();
						console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
						throw e;
					}

				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '��[TEXT]��[TEXT]o��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}
			case 'createMaintenanceOrder':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					// [Chinese comment removed]
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					const ordId = generateId();
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// [Chinese comment removed]
					const orderData = {
						ord_id: ordId,
						hotel_id: event.hotel_id,
						tenant_name: '[TEXT]����[TEXT]��[TEXT],
						tenant_type: '��[TEXT]-[TEXT]',
						card_type: '',
						card_no: '',
						phone_no: '',
						total_price: 0,
						ord_label: '',
						ord_from: '[TEXT]����[TEXT]��[TEXT]2o',
						ord_pay_type: '��[TEXT]��̨�[TEXT]����[TEXT]2��',
						ord_time_str: currentTimeStr,
						create_time: currentTime,
						ord_status: '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT],
						remark: '[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]
					};

					// [Chinese comment removed]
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
							room_status: '[TEXT]��',
							is_assigned: true // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						};
					});

					// [Chinese comment removed]
					// [Chinese comment removed]
					for (const room of roomOrdersData) {
						console.log('��|[LOG_TEXT]3 [[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
							room_id: room.room_id,
							check_in_time_str: room.check_in_time_str,
							check_out_time_str: room.check_out_time_str
						});

						// [Chinese comment removed]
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

						console.log(`��|[LOG_TEXT]3 [[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${room.room_id} ��[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]`, allOrdersInRange.data.length, '��[LOG_TEXT]);
						if (allOrdersInRange.data && allOrdersInRange.data.length > 0) {
							allOrdersInRange.data.forEach((order, idx) => {
								const orderInfo = order.order_info && order.order_info[0];
								const debugInfo = {
									ord_id: order.ord_id,
									ord_room_id: order.ord_room_id,
									is_assigned: order.is_assigned,
									is_assigned[TEXT]����2[TEXT]��: typeof order.is_assigned,
									room_status: order.room_status,
									ord_status: orderInfo [TEXT] orderInfo.ord_status : '��[TEXT]�쨦[TEXT]��[TEXT],
									tenant_name: orderInfo [TEXT] orderInfo.tenant_name : '��[TEXT]',
									check_in: order.check_in_time_str,
									check_out: order.check_out_time_str,
									[TEXT]��[TEXT]��[TEXT]��[TEXT] (order.is_assigned === false || order.room_status === '[TEXT]��[TEXT] || (orderInfo && orderInfo.ord_status === '[TEXT]��[TEXT])) [TEXT] '��[TEXT] : '��[TEXT]
								};
								console.log(`��|[LOG_TEXT]3 [[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT] ${idx + 1}:`);
								console.table([debugInfo]);
								console.log('[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', JSON.stringify(debugInfo, null, 2));
							});
						}

						// [Chinese comment removed]
						const maintenanceCheckOutDate = room.check_out_time_str.split(' ')[0]; // "2025-10-07"

						console.log('��|[LOG_TEXT]3 [[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] [LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
							��[TEXT]��[TEXT]��[TEXT]|[TEXT]1[TEXT]: maintenanceCheckInDate,
							��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT] maintenanceCheckOutDate
						});

						// [Chinese comment removed]
							.aggregate()
							.lookup({
								from: 'fangtai_ord',
								localField: 'ord_id',
								foreignField: 'ord_id',
								as: 'order_info'
							})
							.match({
								room_id: room.room_id,
								// [Chinese comment removed]
								// [Chinese comment removed]
								room_status: dbCmd.nin(['[TEXT]��[TEXT], '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]]),
								// [Chinese comment removed]
								is_assigned: dbCmd.nin([false, 'false', 0, '0'])
							})
							.sort({
								check_in_time: 1 // ��[TEXT]��[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]							})
							.end();

						// [Chinese comment removed]
						const conflictData = (allConflictCheck.data || []).filter(order => {
							const orderCheckInDate = order.check_in_time_str.split(' ')[0];
							const orderCheckOutDate = order.check_out_time_str.split(' ')[0];

							// [Chinese comment removed]

							if (hasConflict) {
								console.log('��|[LOG_TEXT]3 [[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', {
									[TEXT]��[TEXT]��[TEXT]��[TEXT]: orderCheckInDate,
									[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT] orderCheckOutDate,
									[TEXT]����[TEXT]��[TEXT]�̡�[TEXT] maintenanceCheckInDate,
									[TEXT]����[TEXT]��[TEXT]a[TEXT]a[TEXT]��[TEXT]��[TEXT] maintenanceCheckOutDate
								});
							}

							return hasConflict;
						});

						const conflictCheck = { data: conflictData };

						console.log(`��|[LOG_TEXT]3 [[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]�訦[LOG_TEXT]o��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:`, conflictCheck.data.length, '��[LOG_TEXT]);

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log('��[LOG_TEXT][[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', conflictCheck.data);
							// [Chinese comment removed]
								const orderInfo = it.order_info && it.order_info[0];
								return {
									ord_id: it.ord_id,
									ord_room_id: it.ord_room_id || it._id,
									is_assigned: it.is_assigned,
									room_status: it.room_status,
									ord_status: orderInfo [TEXT] orderInfo.ord_status : '��[TEXT]',
									check_in_time_str: it.check_in_time_str,
									check_out_time_str: it.check_out_time_str
								};
							})
							return {
								code: -1,
								message: `��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]-[TEXT]|[TEXT],
								data: { conflict: conflictSummary }
							};
						} else {
							console.log('��[LOG_TEXT][[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��3[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��訦[LOG_TEXT]��[LOG_TEXT]');
						}
					}

					// [Chinese comment removed]

					try {
						// [Chinese comment removed]
						await transaction.collection('fangtai_ord').add(orderData);

						// [Chinese comment removed]
						for (const roomOrder of roomOrdersData) {
							await transaction.collection('fangtai_ord_room').add(roomOrder);
						}

						// [Chinese comment removed]
						// [Chinese comment removed]
						await transaction.commit();

						// [Chinese comment removed]
						const roomCount = roomOrdersData.length;
						const logDesc = `��[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]${roomCount}[TEXT]�쨦[TEXT]��[TEXT];
						const accountIdForLogMaintenance = event.account_id || event.operater_id || ''
						const accountTypeForLogMaintenance = event.account_type || 'hotel_operater'
						await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]', logDesc, accountIdForLogMaintenance, accountTypeForLogMaintenance);

						// [Chinese comment removed]
						try {
							console.log('��|[LOG_TEXT] [��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT], {
								operater_id: event.operater_id,
								hotel_id: event.hotel_id,
								action: '��[TEXT]��[TEXT]',
								ord_id: ordId,
								room_count: roomCount
							});

							await addOperaterLogStrict(
								db,
								event.operater_id,
								event.hotel_id,
								'��[TEXT]��[TEXT]',
								{
									operation_type: 'create_maintenance',
									ord_id: ordId,
									room_count: roomCount,
									room_ids: roomOrdersData.map(r => r.room_id),
									remark: `��[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]a[TEXT]��[TEXT]��[TEXT]-[TEXT]${roomCount}[TEXT]�쨦[TEXT]��[TEXT]
								}
							);

							console.log('��[LOG_TEXT][��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]��[LOG_TEXT]);
						} catch (logErr) {
							console.error('��[LOG_TEXT][createMaintenanceOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]', logErr);
							console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(logErr));
						}

						return {
							code: 0,
							message: '[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]��[TEXT]����[TEXT]��[TEXT],
							data: {
								ord_id: ordId
							}
						};

					} catch (e) {
						// [Chinese comment removed]
						throw e;
					}

				} catch (e) {
					console.error('��[LOG_TEXT]����[LOG_TEXT]�䨨[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', e);
					return {
						code: -2,
						message: '��[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT] ' + e.message
					};
				}

			case 'cancelMaintenanceOrder':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', event.ord_id);

					// [Chinese comment removed]
						.where({
							ord_id: event.ord_id,
							tenant_name: '[TEXT]����[TEXT]��[TEXT],
							ord_status: dbCmd.neq('[TEXT]��[TEXT])
						})
						.get();

					if (!orderCheck.data || orderCheck.data.length === 0) {
						return {
							code: -1,
							message: '��[TEXT]��[TEXT]��[TEXT]1[TEXT]��[TEXT]��[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]
						};
					}
					// [Chinese comment removed]

					try {
						// [Chinese comment removed]
						await transaction.collection('fangtai_ord')
							.doc(orderData._id)
							.update({
								ord_status: '[TEXT]��[TEXT],
								update_time: new Date()
							});

						// [Chinese comment removed]
							.where({
								ord_id: event.ord_id
							})
							.get();

						if (roomOrdersResult.data && roomOrdersResult.data.length > 0) {
							for (const roomOrder of roomOrdersResult.data) {
								await transaction.collection('fangtai_ord_room')
									.doc(roomOrder._id)
									.update({
										room_status: '[TEXT]��[TEXT],
										update_time: new Date()
									});
							}
						}

						// [Chinese comment removed]
							.where({
								ord_id: event.ord_id
							})
							.get();

						if (paymentCheck.data && paymentCheck.data.length > 0) {
							for (const payment of paymentCheck.data) {
								await transaction.collection('fangtai_ord_payments')
									.doc(payment._id)
									.update({
										payment_status: '[TEXT]��[TEXT],
										update_time: new Date()
									});
							}
						}

						// [Chinese comment removed]
						await transaction.commit();

						// [Chinese comment removed]
						await addFangtaiOrderLog(db, event.ord_id, '��[TEXT]��[TEXT]�졤[TEXT]��[TEXT]', logDesc, event.operater_id, 'hotel_operater');

						// [Chinese comment removed]
						try {
							await addOperaterLog(
								db,
								event.operater_id,
								event.hotel_id,
								'��[TEXT]��[TEXT]',
								{
									operation_type: 'cancel_maintenance',
									ord_id: event.ord_id,
									remark: '��[TEXT]��[TEXT]�졤[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]
								}
							);
						} catch (logErr) {
							console.warn('[cancelMaintenanceOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}

						return {
							code: 0,
							message: '[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT]��[TEXT]��[TEXT]�졤',
							data: {
								ord_id: event.ord_id
							}
						};

					} catch (e) {
						// [Chinese comment removed]
						throw e;
					}

				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]�졤[LOG_TEXT]����[LOG_TEXT]�䨨[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', e);
					return {
						code: -2,
						message: '��[TEXT]��[TEXT]�졤[TEXT]����[TEXT]�䨨[TEXT]��[TEXT]1��[TEXT] ' + e.message
					};
				}
			case 'cancelOrder':
				// [Chinese comment removed]
				if (!event.ord_id || !event.operater_id) {
					return { code: -1, message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]' }
				}
				try {
					const allowReasons = ["[TEXT]1[TEXT]-[TEXT]��[TEXT]���[TEXT]��[TEXT]", "[TEXT]1[TEXT]-[TEXT]��[TEXT]���[TEXT]-[TEXT]3��[TEXT]��[TEXT]�졤", "[TEXT]a[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]", "[TEXT]�ꨦ[TEXT]��[TEXT]a[TEXT], "��[TEXT]2[TEXT]2[TEXT]��[TEXT]", "��[TEXT]��[TEXT]2[TEXT]"]
					const cancelBillNeeded = !!event.cancel_bill_needed
					const cancelReason = allowReasons.includes(event.cancel_reason) [TEXT] event.cancel_reason : '��[TEXT]��[TEXT]2[TEXT]'

					// [Chinese comment removed]
					const ordRes = await db.collection('fangtai_ord').where({ ord_id: event.ord_id }).get()
					if (!ordRes.data || ordRes.data.length === 0) {
						return { code: -1, message: '[TEXT]��[TEXT]����[TEXT]|[TEXT] }
					}

					const currentTime = new Date()
					const currentTimeStr = toCNTimeStr(currentTime)

					// [Chinese comment removed]
					await db.collection('fangtai_ord').doc(ordRes.data[0]._id).update({
						ord_status: '[TEXT]��[TEXT],
						cancel_bill_needed: cancelBillNeeded,
						cancel_reason: cancelReason,
						cancel_time: currentTime,
						cancel_time_str: currentTimeStr,
						update_time: currentTime
					})

					// [Chinese comment removed]
					const roomsRes = await db.collection('fangtai_ord_room').where({ ord_id: event.ord_id }).get()
					if (roomsRes.data && roomsRes.data.length > 0) {
						// [Chinese comment removed]
							return db.collection('fangtai_ord_room').doc(room._id).update({
								room_status: '[TEXT]��[TEXT],
								update_time: currentTime
							})
						})
						await Promise.all(roomUpdatePromises)
						console.log(`[cancelOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]${roomsRes.data.length} [LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]������[LOG_TEXT]"[LOG_TEXT]��[LOG_TEXT]`)
					}

					const logDesc = `��[TEXT]��[TEXT]�졤[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]���${cancelReason}��[TEXT]����[TEXT]a[TEXT]3[TEXT]��[TEXT]-[TEXT]���${cancelBillNeeded [TEXT] '��[TEXT]a[TEXT] : '[TEXT]}`

					// [Chinese comment removed]
					const accountIdForLog = event.account_id || event.operater_id;
					const accountTypeForLog = event.account_type || 'hotel_operater';

					await addFangtaiOrderLog(db, event.ord_id, '��[TEXT]��[TEXT]�졤[TEXT]��[TEXT]', logDesc, accountIdForLog, accountTypeForLog)

					// [Chinese comment removed]
					try {
						await addOperaterLog(
							db,
							event.operater_id,
							ordRes.data[0].hotel_id,
							'��[TEXT]��[TEXT]',
							{
								ord_id: event.ord_id,
								cancel_reason: cancelReason,
								cancel_bill_needed: cancelBillNeeded,
								tenant_name: ordRes.data[0].tenant_name || '',
								remark: `��[TEXT]��[TEXT]�졤[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]���${cancelReason}��[TEXT]����[TEXT]a[TEXT]3[TEXT]��[TEXT]-[TEXT]���${cancelBillNeeded [TEXT] '��[TEXT]a[TEXT] : '[TEXT]}`
							}
						);
					} catch (logErr) {
						console.warn('[cancelOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
					}

					return { code: 0, message: '[TEXT]��[TEXT]��[TEXT], data: { ord_id: event.ord_id } }
				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]�졤[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e)
					return { code: -2, message: '��[TEXT]��[TEXT]�졤[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}
			case 'updateOrder':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					console.log('========================================');
					console.log('[updateOrder] ��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:');
					event.roomOrders.forEach((room, index) => {
						console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${index + 1}:`);
						console.log(`  - ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${room.room_number}`);
						console.log(`  - is_assigned: ${room.is_assigned}`);
						console.log(`  - is_assigned [LOG_TEXT]����2[LOG_TEXT]��: ${typeof room.is_assigned}`);
						console.log(`  - is_assigned === true: ${room.is_assigned === true}`);
						console.log(`  - is_assigned === false: ${room.is_assigned === false}`);
					});
					console.log('========================================');

					const ordId = event.orderData.ord_id;
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// [Chinese comment removed]
					const originalOrderData = await db.collection('fangtai_ord')
						.where({
							ord_id: ordId
						})
						.get();

					if (!originalOrderData.data || originalOrderData.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					const originalOrder = originalOrderData.data[0];

					// [Chinese comment removed]
					const originalRoomOrders = await db.collection('fangtai_ord_room')
						.where({
							ord_id: ordId
						})
						.get();

					// [Chinese comment removed]
					const originalPayments = await db.collection('fangtai_ord_payments')
						.where({
							ord_id: ordId
						})
						.get();

					// [Chinese comment removed]
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					// [Chinese comment removed]
						...event.orderData,
						update_time: currentTime
					};
					delete orderUpdateData.ord_id;
					delete orderUpdateData._id;
					delete orderUpdateData.create_time;

					// [Chinese comment removed]
					const changes = [];
					const deletedRoomSummaries = [] // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const addedRoomSummaries = []   // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const deletedPaymentSummaries = [] // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					const addedPaymentSummaries = []   // [TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]

					// [Chinese comment removed]
					if (orderUpdateData.tenant_name !== originalOrder.tenant_name) {
						changes.push(`[TEXT]1[TEXT]-[TEXT]��[TEXT]3[TEXT]��[TEXT]${originalOrder.tenant_name}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.tenant_name}"`);
					}
					if (orderUpdateData.tenant_type !== originalOrder.tenant_type) {
						changes.push(`[TEXT]�̡�[TEXT]1[TEXT]����2[TEXT]��[TEXT]��[TEXT]${originalOrder.tenant_type}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.tenant_type}"`);
					}
					if (orderUpdateData.phone_no !== originalOrder.phone_no) {
						changes.push(`��[TEXT]��[TEXT]o[TEXT]��[TEXT]��[TEXT]2[TEXT]"${originalOrder.phone_no}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.phone_no}"`);
					}
					if (orderUpdateData.card_type !== originalOrder.card_type) {
						changes.push(`[TEXT]��[TEXT]��[TEXT]����2[TEXT]��[TEXT]��[TEXT]${originalOrder.card_type}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.card_type}"`);
					}
					if (orderUpdateData.card_no !== originalOrder.card_no) {
						changes.push(`[TEXT]��[TEXT]�騦[TEXT]��[TEXT]2[TEXT]"${originalOrder.card_no}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.card_no}"`);
					}
					if (orderUpdateData.ord_from !== originalOrder.ord_from) {
						changes.push(`[TEXT]1[TEXT]��[TEXT]|[TEXT]��[TEXT]��[TEXT]${originalOrder.ord_from}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.ord_from}"`);
					}
					if (orderUpdateData.ord_pay_type !== originalOrder.ord_pay_type) {
						changes.push(`��[TEXT]2����[TEXT]��[TEXT]��[TEXT]��[TEXT]${originalOrder.ord_pay_type}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.ord_pay_type}"`);
					}
					if (orderUpdateData.ord_label !== originalOrder.ord_label) {
						changes.push(`��[TEXT]a[TEXT]��[TEXT]${originalOrder.ord_label || '��[TEXT]}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.ord_label || '��[TEXT]}"`);
					}
					if (orderUpdateData.remark !== originalOrder.remark) {
						changes.push(`[TEXT]��[TEXT]��[TEXT]${originalOrder.remark || '��[TEXT]}"��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.remark || '��[TEXT]}"`);
					}
					if (orderUpdateData.total_price !== originalOrder.total_price) {
						changes.push(`��[TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]${originalOrder.total_price}��[TEXT]��[TEXT]��[TEXT]����[TEXT]"${orderUpdateData.total_price}��[TEXT]`);
					}

					// [Chinese comment removed]
					const originalRoomCount = originalRoomOrders.data.length;
					const newRoomCount = event.roomOrders.length;
					if (originalRoomCount !== newRoomCount) {
						// [Chinese comment removed]
						const originalRooms = await Promise.all(originalRoomOrders.data.map(async (room) => {
							const roomInfo = await db.collection('hotel_room')
								.where({
									room_id: room.room_id
								})
								.get();

							// [Chinese comment removed]
							let dailyPrices = {};
							try {
								dailyPrices = typeof room.daily_prices === 'string' ?
									JSON.parse(room.daily_prices) : room.daily_prices || {};
							} catch (e) {
								console.warn('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]���[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
							}

							// [Chinese comment removed]
							const sortedPrices = Object.entries(dailyPrices)
								.sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
								.map(([date, price]) => `${date.split('T')[0]}:${price}��[TEXT]);

							return {
								roomNumber: roomInfo.data[0]?.room_number || room.room_id,
								dailyPrices: sortedPrices
							};
						}));

						// [Chinese comment removed]
							const roomInfo = await db.collection('hotel_room')
								.where({
									room_id: room.room_id
								})
								.get();

							// [Chinese comment removed]
							let dailyPrices = {};
							try {
								dailyPrices = typeof room.daily_prices === 'string' ?
									JSON.parse(room.daily_prices) : room.daily_prices || {};
							} catch (e) {
								console.warn('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]', e);
							}

							// [Chinese comment removed]
							const sortedPrices = Object.entries(dailyPrices)
								.sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
								.map(([date, price]) => `${date.split('T')[0]}:${price}��[TEXT]);

							return {
								roomNumber: roomInfo.data[0]?.room_number || room.room_id,
								dailyPrices: sortedPrices
							};
						}));

						// [Chinese comment removed]
						const roomChangeDesc = `��[TEXT]��[TEXT]��[TEXT]��[TEXT]{originalRoomCount}��[TEXT]-[TEXT]{newRoomCount}��[TEXT]��[TEXT]���\n` +
							`��[TEXT]-[TEXT]��[TEXT]���${originalRooms.map(r =>
								`${r.roomNumber}(${r.dailyPrices.length > 0 [TEXT] r.dailyPrices.join('��[TEXT]) : '��[TEXT]3[TEXT]��[TEXT]��[TEXT]����[TEXT]})`
							).join('��[TEXT]2[TEXT]n')}\n` +
							`��[TEXT]-[TEXT]��[TEXT]o��[TEXT]���${newRooms.map(r =>
								`${r.roomNumber}(${r.dailyPrices.length > 0 [TEXT] r.dailyPrices.join('��[TEXT]) : '��[TEXT]3[TEXT]��[TEXT]��[TEXT]����[TEXT]})`
							).join('��[TEXT]2[TEXT]n')}`;
						changes.push(roomChangeDesc);
					}
					// [Chinese comment removed]
					const originalPaymentCount = originalPayments.data.length;
					const newPaymentCount = event.paymentOrders ? event.paymentOrders.length : 0;
					if (originalPaymentCount !== newPaymentCount) {
						// [Chinese comment removed]
						const originalTotal = originalPayments.data.reduce((sum, payment) => sum + (payment.pay_amount || 0), 0);

						// [Chinese comment removed]
						const newTotal = event.paymentOrders ? event.paymentOrders.reduce((sum, payment) => sum + (parseFloat(payment.pay_amount) || 0), 0) : 0;

						// [Chinese comment removed]
						const paymentChangeDesc = `��[TEXT]��[TEXT]��[TEXT]��[TEXT]{originalPaymentCount}��[TEXT]��[TEXT]${originalTotal}��[TEXT]��[TEXT]��[TEXT]����[TEXT]${newPaymentCount}��[TEXT]��[TEXT]${newTotal}��[TEXT]`;
						changes.push(paymentChangeDesc);

						// [Chinese comment removed]
							const newPayments = event.paymentOrders.slice(originalPaymentCount);
							const newPaymentsDesc = newPayments.map(p =>
								`${p.pay_action}(${p.pay_type}) ${p.pay_amount}��[TEXT]{p.pay_remark [TEXT] `��[TEXT]��[TEXT]��[TEXT]���${p.pay_remark}` : ''}`
							).join('��[TEXT]);
							changes.push(`��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]{newPaymentsDesc}`);
						}
					}

					// [Chinese comment removed]
					const roomOrdersData = event.roomOrders.map((room, index) => {
						// [Chinese comment removed]
						let dailyPrices = room.daily_prices;
						if (dailyPrices) {
							if (typeof dailyPrices === 'string') {
								try {
									// [Chinese comment removed]
									JSON.parse(dailyPrices);
								} catch (e) {
									console.warn('daily_prices [LOG_TEXT]��[LOG_TEXT]����|:', e);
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

						// [Chinese comment removed]
						const isAssigned = room.is_assigned !== undefined ? room.is_assigned : true;

						console.log(`[updateOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${index + 1} (${room.room_number}) ��[LOG_TEXT]��[LOG_TEXT]is_assigned:`, {
							��[TEXT]��[TEXT]3[TEXT]�̨�[TEXT]��[TEXT]a[TEXT] room.is_assigned,
							��[TEXT]a[TEXT]1[TEXT]��[TEXT]��[TEXT] isAssigned
						});

						return {
							// [Chinese comment removed]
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
							is_assigned: isAssigned // [TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]3[TEXT]�̨�[TEXT]��[TEXT]is_assigned ��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						};
					});

					// [Chinese comment removed]
					const paymentOrdersData = (event.paymentOrders || []).map(payment => ({
						ord_id: ordId,
						ord_payments_id: generateId(),
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: payment.pay_amount,
						pay_remark: payment.pay_remark || '',
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						operator_id: payment.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}));

					// [Chinese comment removed]
					for (const room of roomOrdersData) {
						// [Chinese comment removed]
						if (room.is_assigned !== true) {
							console.log(`[updateOrder] [LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]${room.room_number} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]����[LOG_TEXT]a[LOG_TEXT]);
							continue;
						}

						console.log(`[updateOrder] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${room.room_number} ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��);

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
								ord_id: dbCmd.neq(ordId), // ��[TEXT]o[TEXT]�����[TEXT]3[TEXT]��[TEXT]��[TEXT]
								'order_info.ord_status': dbCmd.neq('[TEXT]��[TEXT]),
								// [Chinese comment removed]
								$or: [
									{
										check_in_time: dbCmd.lt(room.check_out_time),
										check_out_time: dbCmd.gt(room.check_in_time)
									}
								]
							})
							.end();

						if (conflictCheck.data && conflictCheck.data.length > 0) {
							console.log(`[updateOrder] ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:`, conflictCheck.data);
							return {
								code: -1,
								message: `��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]-[TEXT]|[TEXT]
							};
						}

						console.log(`[updateOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${room.room_number} ��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��);
					}
					try {
						console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ord_id:', ordId);
						console.log('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', JSON.stringify(orderUpdateData, null, 2));

						// [Chinese comment removed]
						const updateResult = await db.collection('fangtai_ord')
							.where({
								ord_id: ordId
							})
							.update(orderUpdateData);

						console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:', updateResult);

						// [Chinese comment removed]
						const existingRooms = originalRoomOrders.data || []

						// [Chinese comment removed]
						const allRoomIds = new Set();
						existingRooms.forEach(r => r.room_id && allRoomIds.add(r.room_id));
						roomOrdersData.forEach(r => r.room_id && allRoomIds.add(r.room_id));

						const roomNumberMap = {};
						if (allRoomIds.size > 0) {
							const roomInfoQuery = await db.collection('hotel_room')
								.where({
									room_id: dbCmd.in([...allRoomIds])
								})
								.field({
									room_id: true,
									room_number: true
								})
								.get();
							(roomInfoQuery.data || []).forEach(room => {
								roomNumberMap[room.room_id] = room.room_number;
							});
						}

						const matchedIds = new Set()
						// [Chinese comment removed]
						existingRooms.forEach(r => {
							if (r.ord_room_id) idIndex.set(String(r.ord_room_id), r)
							if (r._id) idIndex.set(String(r._id), r)
						})
						// [Chinese comment removed]
						const keyIndex = new Map()
						existingRooms.forEach(r => {
							const k = `${r.room_id}__${r.check_in_time_str}__${r.check_out_time_str}`
							keyIndex.set(k, r)
						})

						for (const incoming of roomOrdersData) {
							// [Chinese comment removed]
							const tryIds = [incoming.ord_room_id, incoming._id].filter(Boolean).map(String)
							let target = null
							for (const tid of tryIds) { if (idIndex.has(tid)) { target = idIndex.get(tid); break } }
							if (!target) {
								const k = `${incoming.room_id}__${incoming.check_in_time_str}__${incoming.check_out_time_str}`
								target = keyIndex.get(k) || null
							}

							if (target) {
								// [Chinese comment removed]
								const updateDoc = {}
								const fields = ['room_id', 'room_number', 'spec_name', 'room_night_price', 'check_in_time', 'check_in_time_str', 'check_out_time', 'check_out_time_str', 'is_assigned']
								fields.forEach(f => {
									const ov = target[f]
									const nv = incoming[f]
									if ((typeof ov === 'object' ? JSON.stringify(ov) : ov) !== (typeof nv === 'object' ? JSON.stringify(nv) : nv)) {
										console.log(`[updateOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${incoming.room_number} [LOG_TEXT]��[LOG_TEXT] ${f} ��[LOG_TEXT]��[LOG_TEXT]��o[LOG_TEXT]��2:`, { ��[LOG_TEXT]a[LOG_TEXT] ov, ��[LOG_TEXT]a[LOG_TEXT] nv });
										updateDoc[f] = nv
									}
								})
								// [Chinese comment removed]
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
									console.log(`[updateOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${incoming.room_number} ��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:`, updateDoc);
									const hasDaily = Object.prototype.hasOwnProperty.call(updateDoc, 'daily_prices')
									const dailyValue = hasDaily ? updateDoc.daily_prices : null
									if (hasDaily) delete updateDoc.daily_prices
									// [Chinese comment removed]
										updateDoc.update_time = currentTime
										console.log(`[updateOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]id: ${target._id}��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]`, updateDoc);
										const updateResult = await db.collection('fangtai_ord_room').doc(target._id).update(updateDoc)
										console.log(`[updateOrder] ��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:`, updateResult);
									}
									// [Chinese comment removed]
									if (hasDaily) {
										try {
											await db.collection('fangtai_ord_room').doc(target._id).update({ daily_prices: dbCmd.remove() })
										} catch (e) { console.warn('[LOG_TEXT]���[LOG_TEXT]-D[LOG_TEXT]��[LOG_TEXT]daily_prices [LOG_TEXT]��[LOG_TEXT]����|(��1[LOG_TEXT]):', e) }
										await db.collection('fangtai_ord_room').doc(target._id).update({ daily_prices: dailyValue, update_time: currentTime })
									}
								}
								matchedIds.add(String(target._id))
							} else {
								// [Chinese comment removed]
								const toAdd = { ...incoming }
								toAdd.ord_room_id = toAdd.ord_room_id || generateId()
								console.log(`[updateOrder] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${toAdd.room_number}��[LOG_TEXT]��s_assigned:`, toAdd.is_assigned);
								await db.collection('fangtai_ord_room').add(toAdd)
								const addLabel = roomNumberMap[incoming.room_id] || incoming.room_id // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								addedRoomSummaries.push(`${addLabel} ${incoming.check_in_time_str || ''}~${incoming.check_out_time_str || ''}`)
							}
						}
						// [Chinese comment removed]
						for (const old of existingRooms) {
							if (!matchedIds.has(String(old._id))) {
								const stillExists = roomOrdersData.some(n => {
									const sameId = (n.ord_room_id && String(n.ord_room_id) === String(old.ord_room_id)) || (n._id && String(n._id) === String(old._id))
									const sameKey = n.room_id === old.room_id && n.check_in_time_str === old.check_in_time_str && n.check_out_time_str === old.check_out_time_str
									return sameId || sameKey
								})
								if (!stillExists) {
									await db.collection('fangtai_ord_room').doc(old._id).remove()
									const delLabel = roomNumberMap[old.room_id] || old.room_id // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
									deletedRoomSummaries.push(`${delLabel} ${old.check_in_time_str || ''}~${old.check_out_time_str || ''}`)
								}
							}
						}

						// [Chinese comment removed]
						const payIdIndex = new Map()
						existingPays.forEach(p => { if (p.ord_payments_id) payIdIndex.set(String(p.ord_payments_id), p) })
						const matchedPayIds = new Set()

						for (const incoming of (event.paymentOrders || [])) {
							const pid = incoming.ord_payments_id && String(incoming.ord_payments_id)
							if (pid && payIdIndex.has(pid)) {
								const target = payIdIndex.get(pid)
								const updateDoc = {}
									;['pay_action', 'pay_type', 'pay_amount', 'pay_remark'].forEach(f => {
										if (incoming[f] != null && incoming[f] !== target[f]) updateDoc[f] = incoming[f]
									})
								if (Object.keys(updateDoc).length > 0) {
									updateDoc.update_time = currentTime
									await db.collection('fangtai_ord_payments').doc(target._id).update(updateDoc)
								}
								matchedPayIds.add(String(target._id))
							} else {
								// [Chinese comment removed]
								const toAdd = {
									ord_id: ordId,
									ord_payments_id: generateId(),
									pay_action: incoming.pay_action,
									pay_type: incoming.pay_type,
									pay_amount: parseFloat(incoming.pay_amount) || 0,
									pay_remark: incoming.pay_remark || '',
									pay_time: currentTime,
									pay_time_str: currentTimeStr,
									operator_id: incoming.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								}
								await db.collection('fangtai_ord_payments').add(toAdd)
								addedPaymentSummaries.push(`${toAdd.pay_action}(${toAdd.pay_type}) [TEXT]��[TEXT]${toAdd.pay_amount}${toAdd.pay_remark [TEXT] ' [TEXT]��[TEXT]:' + toAdd.pay_remark : ''}`)
							}
						}
						for (const old of existingPays) {
							if (!matchedPayIds.has(String(old._id))) {
								// [Chinese comment removed]
								deletedPaymentSummaries.push(`${old.pay_action}(${old.pay_type}) [TEXT]��[TEXT]${old.pay_amount}${old.pay_remark [TEXT] ' [TEXT]��[TEXT]:' + old.pay_remark : ''}`)
							}
						}

						// [Chinese comment removed]
						let recalculatedTotalPrice = 0;
						(updatedRoomsData.data || []).forEach(room => {
							if (room.daily_prices && typeof room.daily_prices === 'object') {
								const dailySum = Object.values(room.daily_prices).reduce((sum, price) => sum + (parseFloat(price) || 0), 0);
								recalculatedTotalPrice += dailySum;
							} else {
								recalculatedTotalPrice += parseFloat(room.room_night_price) || 0;
							}
						});

						// [Chinese comment removed]
						if (recalculatedTotalPrice !== originalOrder.total_price) {
							await db.collection('fangtai_ord').where({ ord_id: ordId }).update({
								total_price: recalculatedTotalPrice,
								update_time: currentTime
							});
							changes.push(`��[TEXT]��[TEXT]3[TEXT]��[TEXT]��[TEXT]${originalOrder.total_price}��[TEXT]��[TEXT]��[TEXT]����[TEXT]"${recalculatedTotalPrice.toFixed(2)}��[TEXT]`);
						}

						// [Chinese comment removed]
						// [Chinese comment removed]
						if (addedRoomSummaries.length > 0) changes.push(`��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]${addedRoomSummaries.length}��[TEXT]a[TEXT]���${addedRoomSummaries.join('��[TEXT])}`)
						if (deletedRoomSummaries.length > 0) changes.push(`��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]${deletedRoomSummaries.length}��[TEXT]a[TEXT]���${deletedRoomSummaries.join('��[TEXT])}`)
						if (addedPaymentSummaries.length > 0) changes.push(`��[TEXT]��[TEXT]��[TEXT]��[TEXT]${addedPaymentSummaries.length}��[TEXT]a[TEXT]���${addedPaymentSummaries.join('��[TEXT])}`)
						if (deletedPaymentSummaries.length > 0) changes.push(`��[TEXT]��[TEXT]��[TEXT]��[TEXT]${deletedPaymentSummaries.length}��[TEXT]a[TEXT]���${deletedPaymentSummaries.join('��[TEXT])}`)

						const logDesc = changes.length > 0
							[TEXT] `[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]1[TEXT]���${changes.join('��[TEXT])}��[TEXT]
							: `[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1-��[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT];

						// [Chinese comment removed]
						const operaterId = event.operater_id;
						const logAccountId = event.account_id || operaterId;
						const logAccountType = event.account_type || 'hotel_operater';
						if (!logAccountId) {
							console.warn('updateOrder ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1a[LOG_TEXT]');
						}

						// [Chinese comment removed]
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

							// [Chinese comment removed]
								db,
								ordId,
								'[TEXT]��[TEXT]��[TEXT]',
								logDesc,
								logAccountId,
								logAccountType,
								detailForLogs
							);

							// [Chinese comment removed]
							const logsTimeStr = currentTimeStr
							await db.collection('hotel_operater_logs').add({
								logs_id: generateId(),
								logs_time: currentTime,
								logs_time_str: logsTimeStr,
								operater_id: operaterId,
								hotel_id: (originalOrder && originalOrder.hotel_id) || '', // ��[TEXT]��[TEXT]���ID��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								action: '[TEXT]��[TEXT]��[TEXT]',
								detail: detailForLogs
							})
						} catch (logErr) { console.warn('updateOrder ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|(��1[LOG_TEXT]):', logErr) }

						// [Chinese comment removed]
						try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(updateOrder):', e) }

						// [Chinese comment removed]
						return {
							code: 0,
							message: '[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]',
							data: {
								ord_id: ordId
							}
						};

					} catch (e) {
						console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
						return {
							code: -2,
							message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
						};
					}

				} catch (e) {
					console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}
			case 'checkInOrder':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					}
				}

				try {
					const ordId = event.ord_id;
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// [Chinese comment removed]
					const originalOrderData = await db.collection('fangtai_ord')
						.where({
							ord_id: ordId
						})
						.get();

					if (!originalOrderData.data || originalOrderData.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					const originalOrder = originalOrderData.data[0];

					// [Chinese comment removed]
					if (!['[TEXT]����[TEXT]-[TEXT]�̡�[TEXT], '��[TEXT]��[TEXT]��[TEXT]��[TEXT]'].includes(mainOrderStatusForCheckIn)) {
						console.warn('[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]a[LOG_TEXT]����[LOG_TEXT]-[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', mainOrderStatusForCheckIn)
					}

					// [Chinese comment removed]
					const originalRoomOrders = await db.collection('fangtai_ord_room')
						.where({
							ord_id: ordId
						})
						.get();

					if (!originalRoomOrders.data || originalRoomOrders.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]��[TEXT]a[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]'
						};
					}

					// [Chinese comment removed]
					const originalPayments = await db.collection('fangtai_ord_payments')
						.where({
							ord_id: ordId
						})
						.get();

					// [Chinese comment removed]
					const generateId = () => {
						return Date.now().toString() + Math.random().toString(36).substr(2, 9);
					}

					// [Chinese comment removed]
					const validPayments = event.paymentOrders.filter(payment =>
						payment.pay_action && payment.pay_type && payment.pay_amount
					);

					const paymentOrdersData = validPayments.map(payment => ({
						ord_id: ordId,
						ord_payments_id: generateId(),
						pay_action: payment.pay_action,
						pay_type: payment.pay_type,
						pay_amount: parseFloat(payment.pay_amount),
						pay_remark: payment.pay_remark || '',
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						operator_id: payment.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}));
					try {
						console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ord_id:', ordId);

						// [Chinese comment removed]
						// [Chinese comment removed]
						const selectedIds = (event.selected_ord_room_ids || []).map(String)
						const roomsToUpdate = selectedIds.length > 0
							? originalRoomOrders.data.filter(r => selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id)))
							: originalRoomOrders.data

						console.log('checkIn ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]IDs:', selectedIds, 'roomsToUpdate��[LOG_TEXT]3:', roomsToUpdate.length) // [LOG_TEXT]-[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]

						// [Chinese comment removed]
						const invalidCheckInRooms = roomsToUpdate.filter(r => {
							const status = (r.room_status || '').trim()
							if (!status) return false
							return status !== '[TEXT]��[TEXT]
						})
						if (invalidCheckInRooms.length > 0) {
							return { code: -1, message: '[TEXT]��[TEXT]-[TEXT]���[TEXT]1��[TEXT]��[TEXT]�쨦[TEXT]2��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
						}
						for (const roomOrder of roomsToUpdate) {
							// [Chinese comment removed]
							const roomIdentifier = roomOrder.ord_room_id || roomOrder._id
							if (!roomIdentifier) {
								console.warn('[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]����[LOG_TEXT]�䨦[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]', roomOrder)
								continue
							}
							await db.collection('fangtai_ord_room')
								.where({
									$or: [
										{ ord_room_id: roomIdentifier },
										{ _id: roomIdentifier }
									]
								})
								.update({
									// [Chinese comment removed]
									actual_check_in_time: currentTime.getTime(),
									actual_check_in_time_str: currentTimeStr,
									// [Chinese comment removed]
								})
						}

						// [Chinese comment removed]
						await db.collection('fangtai_ord_payments')
							.where({
								ord_id: ordId
							})
							.remove();

						// [Chinese comment removed]
							await db.collection('fangtai_ord_payments').add(paymentOrder);
						}

						// [Chinese comment removed]
							.where({ ord_id: ordId })
							.get();
						const totalRoomsCount = latestRoomsAfterCheckIn.data.length; // ��[TEXT]�쨦[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						const checkedInCount = latestRoomsAfterCheckIn.data.filter(r => !!r.actual_check_in_time).length; // [TEXT]��[TEXT]-[TEXT]�̡�[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						let newOrderStatus = '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]; // [TEXT]|[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						if (checkedInCount === 0) {
							newOrderStatus = '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT];
						} else if (checkedInCount < totalRoomsCount) {
							newOrderStatus = '��[TEXT]��[TEXT]��[TEXT]��[TEXT]';
						} else {
							newOrderStatus = '[TEXT]�̡�[TEXT];
						}
						await db.collection('fangtai_ord')
							.where({ ord_id: ordId })
							.update({ ord_status: newOrderStatus, update_time: currentTime });
						// [Chinese comment removed]
						try { await recalcOrderPaySummary(ordId) } catch (e) { console.warn('recalc ignore(checkIn):', e) }

						// [Chinese comment removed]
							[TEXT] `��[TEXT]��[TEXT]1[TEXT]��[TEXT]�����[TEXT]a[TEXT]���${paymentOrdersData.map(p =>
								`${p.pay_action}(${p.pay_type}) ${p.pay_amount}��[TEXT]{p.pay_remark [TEXT] `��[TEXT]��[TEXT]��[TEXT]���${p.pay_remark}` : ''}`
							).join('��[TEXT])}`
							: '';

						const logDesc = `��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]${paymentDesc}`;

						// [Chinese comment removed]
						const roomIds = roomsToUpdate.map(r => r.room_id);
						const roomInfoQuery = await db.collection('hotel_room')
							.where({
								room_id: db.command.in(roomIds)
							})
							.field({
								room_id: true,
								room_number: true
							})
							.get();

						const roomInfoMap = {};
						(roomInfoQuery.data || []).forEach(room => {
							roomInfoMap[room.room_id] = room.room_number;
						});

						// [Chinese comment removed]
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_status: r.room_status,
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}));
						const afterRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_status: '[TEXT]�̡�[TEXT],
							actual_check_in_time_str: currentTimeStr,
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}));

						// [Chinese comment removed]
						const { removed: removedPayments, added: addedPayments } = diffPayments(
							(originalPayments && originalPayments.data) || [],
							paymentOrdersData || []
						);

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
						if (removedPayments.length > 0) {
							beforeDetail.payments_removed = removedPayments;
						}
						if (addedPayments.length > 0) {
							afterDetail.payments_added = addedPayments;
						}
						const detailForLogs = {
							before: beforeDetail,
							after: afterDetail,
							remark: logDesc
						};

						// [Chinese comment removed]
						const accountIdForLogCheckIn = event.account_id || event.operater_id || '';
						const accountTypeForLogCheckIn = event.account_type || 'hotel_operater';

						// [Chinese comment removed]
						await addFangtaiOrderLog(
							db,
							ordId,
							'��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
							logDesc,
							accountIdForLogCheckIn,
							accountTypeForLogCheckIn,
							detailForLogs
						);

						// [Chinese comment removed]
						try {
							await addOperaterLog(
								db,
								(event.operater_id || ''),
								originalOrder.hotel_id,
								'��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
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
							console.warn('[checkInOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}

						return {
							code: 0,
							message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
							data: {
								ord_id: ordId,
								payment_count: paymentOrdersData.length
							}
						};

					} catch (e) {
						console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
						return {
							code: -2,
							message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
						};
					}

				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}

			case 'checkOutOrder':
				if (!event.ord_id || !event.paymentOrders) {
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					};
				}

				try {
					const ordId = event.ord_id;
					const currentTime = new Date();
					const currentTimeStr = toCNTimeStr(currentTime);

					// [Chinese comment removed]
					const originalOrderData = await db.collection('fangtai_ord')
						.where({
							ord_id: ordId
						})
						.get();

					if (originalOrderData.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					// [Chinese comment removed]
					if (!['[TEXT]�̡�[TEXT], '��[TEXT]��[TEXT]��[TEXT]��[TEXT]'].includes(mainOrderStatus)) {
						console.warn('[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]a[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', mainOrderStatus);
					}

					// [Chinese comment removed]
					const originalRoomOrders = await db.collection('fangtai_ord_room')
						.where({
							ord_id: ordId
						})
						.get();

					console.log('��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', originalRoomOrders.data);

					// [Chinese comment removed]
						if (!roomOrder.room_id) {
							console.warn('[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��room_id��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', roomOrder);
							return false;
						}
						return true;
					});

					console.log('��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]', validRoomOrders.length);

					if (validRoomOrders.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]a[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]1��[TEXT]
						};
					}

					// [Chinese comment removed]
					const originalPayments = await db.collection('fangtai_ord_payments')
						.where({
							ord_id: ordId
						})
						.get();

					// [Chinese comment removed]
					const generateId = () => {
						return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
					};

					// [Chinese comment removed]
					const validPayments = event.paymentOrders.filter(payment => {
						return payment.pay_action && payment.pay_amount && payment.pay_type;
					});

					const paymentOrdersData = validPayments.map(payment => ({
						pay_id: generateId(),
						ord_id: ordId,
						pay_action: payment.pay_action,
						pay_amount: payment.pay_amount,
						pay_type: payment.pay_type,
						pay_time: currentTime,
						pay_time_str: currentTimeStr,
						pay_remark: payment.pay_remark || '',
						create_time: currentTime,
						update_time: currentTime,
						operator_id: payment.operator_id || event.operater_id // ��[TEXT]��[TEXT]��-D��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
					}));
					try {
						console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ord_id:', ordId);

						// [Chinese comment removed]
						const selectedIds = (event.selected_ord_room_ids || []).map(String)
						const roomsToUpdate = selectedIds.length > 0
							? validRoomOrders.filter(r => selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id)))
							: validRoomOrders

						// [Chinese comment removed]
						if (invalidSelected.length > 0) {
							return { code: -1, message: '[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]2��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT] }
						}

						for (const roomOrder of roomsToUpdate) {
							console.log('[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomOrder);
							console.log('roomOrder.room_id:', roomOrder.room_id);
							console.log('roomOrder.ord_room_id:', roomOrder.ord_room_id);
							console.log('roomOrder._id:', roomOrder._id);

							// [Chinese comment removed]
							const roomIdentifier = roomOrder.ord_room_id || roomOrder._id;
							if (!roomIdentifier) {
								console.warn('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�䨦[LOG_TEXT]a[LOG_TEXT]:', roomOrder);
								continue;
							}

							console.log('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]room_id:', roomOrder.room_id, 'roomIdentifier:', roomIdentifier);

							try {
								// [Chinese comment removed]
									.where({
										$or: [
											{ ord_room_id: roomIdentifier },
											{ _id: roomIdentifier }
										]
									})
									.update({
										actual_check_out_time: currentTime.getTime(),
										actual_check_out_time_str: currentTimeStr,
										room_status: '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT],
										update_time: currentTime
									});
								console.log('fangtai_ord_room��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:', updateRoomResult);

								// [Chinese comment removed]
									.where({
										room_id: roomOrder.room_id
									})
									.update({
										room_status: '��[TEXT]��[TEXT]��'
									});
								console.log('hotel_room��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:', updateHotelRoomResult);

							} catch (updateError) {
								console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]', updateError);
								console.error('roomOrder:', roomOrder);
								throw updateError;
							}
						}

						// [Chinese comment removed]
							.where({
								ord_id: ordId
							})
							.remove();

						// [Chinese comment removed]
						const totalRooms = latestRooms.data.length; // ��[TEXT]�쨦[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
						const checkedOutRooms = latestRooms.data.filter(r => r.room_status === '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]).length; // [TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						const checkedInRooms = latestRooms.data.filter(r => r.room_status === '[TEXT]�̡�[TEXT]).length; // [TEXT]�̡�[TEXT]��[TEXT]2[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						let finalOrderStatus = '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]; // [TEXT]|[TEXT]��[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]						if (totalRooms > 0 && checkedOutRooms === totalRooms) {
							// [Chinese comment removed]
						} else if (totalRooms > 0 && checkedInRooms === totalRooms) {
							// [Chinese comment removed]
							finalOrderStatus = '[TEXT]�̡�[TEXT];
						} else if (checkedInRooms > 0 || checkedOutRooms > 0) {
							// [Chinese comment removed]
						}
						await db.collection('fangtai_ord')
							.where({ ord_id: ordId })
							.update({
								ord_status: finalOrderStatus,
								update_time: currentTime
							});

						// [Chinese comment removed]
						if (paymentOrdersData.length > 0) {
							await db.collection('fangtai_ord_payments').add(paymentOrdersData);
						}

						// [Chinese comment removed]
							[TEXT] `��[TEXT]��[TEXT]1[TEXT]��[TEXT]�����[TEXT]a[TEXT]���${paymentOrdersData.map(p =>
								`${p.pay_action}(${p.pay_type}) ${p.pay_amount}��[TEXT]{p.pay_remark [TEXT] `��[TEXT]��[TEXT]��[TEXT]���${p.pay_remark}` : ''}`
							).join('��[TEXT])}`
							: '';

						const logDesc = `��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]{paymentDesc}`;
						const accountIdForLogCheckOut = event.account_id || event.operater_id || ''
						const accountTypeForLogCheckOut = event.account_type || 'hotel_operater'
						const originalOrderRow = originalOrderData.data[0] || {};

						// [Chinese comment removed]
						const roomIds = roomsToUpdate.map(r => r.room_id);
						const roomInfoQuery = await db.collection('hotel_room')
							.where({
								room_id: db.command.in(roomIds)
							})
							.field({
								room_id: true,
								room_number: true
							})
							.get();

						const roomInfoMap = {};
						(roomInfoQuery.data || []).forEach(room => {
							roomInfoMap[room.room_id] = room.room_number;
						});

						// [Chinese comment removed]
						const beforeRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_status: r.room_status,
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}));
						const afterRooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomInfoMap[r.room_id] || r.room_id, // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_status: '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT],
							actual_check_in_time_str: r.actual_check_in_time_str || '',
							actual_check_out_time_str: currentTimeStr
						}));

						// [Chinese comment removed]
							(originalPayments && originalPayments.data) || [],
							paymentOrdersData || []
						);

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
						if (removedPayments.length > 0) {
							beforeDetail.payments_removed = removedPayments;
						}
						if (addedPayments.length > 0) {
							afterDetail.payments_added = addedPayments;
						}
						const detailForLogs = {
							before: beforeDetail,
							after: afterDetail,
							remark: logDesc
						};

						await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT], logDesc, accountIdForLogCheckOut, accountTypeForLogCheckOut, detailForLogs);
						// [Chinese comment removed]
						try {
							await addOperaterLog(
								db,
								operaterId,
								originalOrderRow.hotel_id,
								'��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT],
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
							console.warn('[checkOutOrder] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}

						return {
							code: 0,
							message: '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT],
							data: {
								ord_id: ordId,
								payment_count: paymentOrdersData.length
							}
						};

					} catch (e) {
						console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', e);
						return {
							code: -1,
							message: '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT] ' + e.message
						};
					}

				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', e);
					return {
						code: -1,
						message: '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT] ' + e.message
					};
				}
			case 'cancelCheckIn':
				// [Chinese comment removed]
				if (!event.ord_id) {
					return { code: -1, message: '[TEXT]��[TEXT]��[TEXT]ID��[TEXT]' }
				}
				try {
					const ordId = String(event.ord_id)
					const selectedIds = (event.selected_ord_room_ids || []).map(String)
					if (selectedIds.length === 0) {
						return { code: -1, message: '[TEXT]a[TEXT]��[TEXT]����[TEXT]��[TEXT]2[TEXT]��[TEXT]a[TEXT]��[TEXT]a[TEXT]�쨦[TEXT]-[TEXT]��[TEXT] }
					}
					// [Chinese comment removed]
					// [Chinese comment removed]
					const roomsToUpdate = allRoomsRes.data.filter(r => selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id)))
					// [Chinese comment removed]
					if (!allValid) {
						return { code: -1, message: '[TEXT]��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]2��[TEXT]��[TEXT]�졤��[TEXT]��[TEXT]' }
					}
					const now = new Date()
					for (const room of roomsToUpdate) {
						const key = room.ord_room_id || room._id
						await db.collection('fangtai_ord_room')
							.where({ $or: [{ ord_room_id: key }, { _id: key }] })
							.update({
								room_status: '[TEXT]��[TEXT], // ��[TEXT]��[TEXT]oa[TEXT]a[TEXT]���[TEXT]1��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								actual_check_in_time: null, // [TEXT]��[TEXT]��a[TEXT]1[TEXT]o[TEXT]a����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								actual_check_in_time_str: '', // [TEXT]��[TEXT]��a[TEXT]1[TEXT]o[TEXT]a����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]������[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								update_time: now
							})
					}
					// [Chinese comment removed]
					const total = latest.data.length
					const checkedIn = latest.data.filter(r => !!r.actual_check_in_time && (!r.actual_check_out_time)).length
					let newStatus = '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]
					if (checkedIn === 0) newStatus = '[TEXT]����[TEXT]-[TEXT]�̡�[TEXT]
					else if (checkedIn < total) newStatus = '��[TEXT]��[TEXT]��[TEXT]��[TEXT]'
					else newStatus = '[TEXT]�̡�[TEXT]
					await db.collection('fangtai_ord').where({ ord_id: ordId }).update({ ord_status: newStatus, update_time: now })

					// [Chinese comment removed]
					const logDescCancelIn = `��[TEXT]��[TEXT]�졤��[TEXT]��[TEXT]��[TEXT]{roomsToUpdate.length}��[TEXT]a[TEXT]��[TEXT]����[TEXT]��[TEXT]
					const ordBeforeRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
					const originalCancelInOrder = (ordBeforeRes.data && ordBeforeRes.data[0]) || null
					const beforeCancelIn = {}
					const afterCancelIn = {}
					if (originalCancelInOrder && originalCancelInOrder.ord_status !== newStatus) {
						beforeCancelIn.order_status = originalCancelInOrder.ord_status || ''
						afterCancelIn.order_status = newStatus
					}
					if (roomsToUpdate.length > 0) {
						const roomIdsForLog = Array.from(new Set(roomsToUpdate.map(r => r.room_id).filter(Boolean)))
						const roomNumberMap = {}
						if (roomIdsForLog.length > 0) {
							const roomInfoRes = await db.collection('hotel_room')
								.where({ room_id: dbCmd.in(roomIdsForLog) })
								.field({ room_id: true, room_number: true })
								.get()
								; (roomInfoRes.data || []).forEach(it => {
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
							room_status: '[TEXT]��[TEXT],
							actual_check_in_time_str: ''
						}))
					}

					const accountIdForLog = event.account_id || event.operater_id || 'system'
					const accountTypeForLog = event.account_type || 'hotel_operater'
					const detailCancelIn = { before: beforeCancelIn, after: afterCancelIn, remark: logDescCancelIn }
					await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]�졤��[TEXT]��[TEXT]', logDescCancelIn, accountIdForLog, accountTypeForLog, detailCancelIn)

					// [Chinese comment removed]
					try {
						const ordRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
						if (ordRes.data && ordRes.data.length > 0) {
							await addOperaterLog(
								db,
								event.operater_id || 'system',
								ordRes.data[0].hotel_id,
								'��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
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
						console.warn('[cancelCheckIn] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
					}

					return { code: 0, message: '��[TEXT]��[TEXT]�졤��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]' }
				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]�졤��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e)
					return { code: -2, message: '��[TEXT]��[TEXT]�졤��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message }
				}

			case 'cancelCheckOut':
				// [Chinese comment removed]
					return { code: -1, message: '[TEXT]��[TEXT]��[TEXT]ID��[TEXT]' }
				}
				try {
					const ordId = String(event.ord_id)
					const selectedIds = (event.selected_ord_room_ids || []).map(String)
					if (selectedIds.length === 0) {
						return { code: -1, message: '[TEXT]a[TEXT]��[TEXT]����[TEXT]��[TEXT]2[TEXT]��[TEXT]a[TEXT]��[TEXT]a[TEXT]�쨦[TEXT]-[TEXT]��[TEXT] }
					}
					// [Chinese comment removed]
					const roomsToUpdate = allRoomsRes.data.filter(r => selectedIds.includes(String(r.ord_room_id)) || selectedIds.includes(String(r._id)))
					// [Chinese comment removed]
					if (!allValid) {
						return { code: -1, message: '[TEXT]��[TEXT]-[TEXT]��[TEXT]a[TEXT]��[TEXT]�䨨����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT] }
					}
					const now = new Date()
					for (const room of roomsToUpdate) {
						const key = room.ord_room_id || room._id
						await db.collection('fangtai_ord_room')
							.where({ $or: [{ ord_room_id: key }, { _id: key }] })
							.update({
								room_status: '[TEXT]�̡�[TEXT], // ��[TEXT]��[TEXT]oa[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								actual_check_out_time: null, // [TEXT]��[TEXT]��a[TEXT]1[TEXT]o[TEXT]a����[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�䨦[TEXT]								actual_check_out_time_str: '', // [TEXT]��[TEXT]��a[TEXT]1[TEXT]o[TEXT]a����[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��|[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
								update_time: now
							})
					}
					// [Chinese comment removed]
					const total = latest.data.length
					const stillOccupying = latest.data.filter(r => r.actual_check_in_time && !r.actual_check_out_time).length
					let finalOrderStatus = '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]
					if (stillOccupying > 0 && stillOccupying < total) finalOrderStatus = '��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]
					else if (stillOccupying > 0) finalOrderStatus = '[TEXT]�̡�[TEXT]
					else finalOrderStatus = '[TEXT]��a[TEXT]a[TEXT]��[TEXT]��[TEXT]
					await db.collection('fangtai_ord').where({ ord_id: ordId }).update({ ord_status: finalOrderStatus, update_time: now })
					// [Chinese comment removed]
					const logDescCancelOut = `��[TEXT]��[TEXT]�졤��[TEXT]a[TEXT]��[TEXT]��[TEXT]���${roomsToUpdate.length}��[TEXT]a[TEXT]��[TEXT]����[TEXT]�̡�[TEXT]��
					const ordBeforeRes2 = await db.collection('fangtai_ord').where({ ord_id: ordId }).get()
					const originalCancelOutOrder = (ordBeforeRes2.data && ordBeforeRes2.data[0]) || null
					const beforeCancelOut = {}
					const afterCancelOut = {}
					if (originalCancelOutOrder && originalCancelOutOrder.ord_status !== finalOrderStatus) {
						beforeCancelOut.order_status = originalCancelOutOrder.ord_status || ''
						afterCancelOut.order_status = finalOrderStatus
					}
					if (roomsToUpdate.length > 0) {
						// [Chinese comment removed]
						const roomIdsForLog = Array.from(new Set(roomsToUpdate.map(r => r.room_id).filter(Boolean)));
						const roomNumberMap = {};
						if (roomIdsForLog.length > 0) {
							const roomInfoRes = await db.collection('hotel_room')
								.where({ room_id: dbCmd.in(roomIdsForLog) })
								.field({ room_id: true, room_number: true })
								.get();
							(roomInfoRes.data || []).forEach(it => {
								roomNumberMap[it.room_id] = it.room_number || '';
							});
						}

						beforeCancelOut.rooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomNumberMap[r.room_id] || r.room_id, // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_status: r.room_status,
							actual_check_out_time_str: r.actual_check_out_time_str || ''
						}))
						afterCancelOut.rooms = roomsToUpdate.map(r => ({
							ord_room_id: r.ord_room_id || r._id || '',
							room_id: r.room_id,
							room_number: roomNumberMap[r.room_id] || r.room_id, // [TEXT]��[TEXT]��o[TEXT]�̡ꨨ����[TEXT]�訦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]room_id��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]
							room_status: '[TEXT]�̡�[TEXT],
							actual_check_out_time_str: ''
						}))
					}
					const detailCancelOut = { before: beforeCancelOut, after: afterCancelOut, remark: logDescCancelOut }
					const accountIdForLogCancelOut = event.account_id || event.operater_id || ''
					const accountTypeForLogCancelOut = event.account_type || 'hotel_operater'
					await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]�졤��[TEXT]a[TEXT]��[TEXT]��[TEXT], logDescCancelOut, accountIdForLogCancelOut, accountTypeForLogCancelOut, detailCancelOut)

					// [Chinese comment removed]
					try {
						const ordRes = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
						if (ordRes.data && ordRes.data.length > 0) {
							await addOperaterLog(
								db,
								event.operater_id || 'system',
								ordRes.data[0].hotel_id,
								'��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT],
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
						console.warn('[cancelCheckOut] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
					}

					return { code: 0, message: '��[TEXT]��[TEXT]�졤��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT] }
				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]�졤��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', e)
					return { code: -2, message: '��[TEXT]��[TEXT]�졤��[TEXT]a[TEXT]��[TEXT]��[TEXT] ' + e.message }
				}

			case 'cleanRoom':
				if (!event.ord_id) {
					return {
						code: -1,
						message: '[TEXT]��[TEXT]��[TEXT]ID��[TEXT]'
					};
				}
				try {
					const ordId = event.ord_id;
					const currentTime = new Date();
					const currentTimeStr = currentTime.toISOString().replace('T', ' ').substr(0, 19);

					// [Chinese comment removed]
						.where({
							ord_id: ordId
						})
						.get();

					if (orderData.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					if (orderData.data[0].ord_status !== '[TEXT]�̡�[TEXT]) {
						return {
							code: -1,
							message: '��[TEXT]1[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]'
						};
					}

					// [Chinese comment removed]
					const roomOrders = await db.collection('fangtai_ord_room')
						.where({
							ord_id: ordId
						})
						.get();

					console.log('��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomOrders.data);

					// [Chinese comment removed]
						if (!roomOrder.room_id) {
							console.warn('[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��room_id��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', roomOrder);
							return false;
						}
						return true;
					});

					console.log('��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]', validRoomOrders.length);

					if (validRoomOrders.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]a[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]1��[TEXT]
						};
					}

					// [Chinese comment removed]
					for (const roomOrder of validRoomOrders) {
						console.log('[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomOrder);
						console.log('roomOrder.room_id:', roomOrder.room_id);
						console.log('roomOrder.ord_room_id:', roomOrder.ord_room_id);
						console.log('roomOrder._id:', roomOrder._id);

						// [Chinese comment removed]
						const roomIdentifier = roomOrder.ord_room_id || roomOrder._id;
						if (!roomIdentifier) {
							console.warn('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]�䨦[LOG_TEXT]a[LOG_TEXT]:', roomOrder);
							continue;
						}

						console.log('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]room_id:', roomOrder.room_id, 'roomIdentifier:', roomIdentifier);

						try {
							// [Chinese comment removed]
							const updateHotelRoomResult = await db.collection('hotel_room')
								.where({
									room_id: roomOrder.room_id
								})
								.update({
									room_status: '��[TEXT]��[TEXT]��'
								});
							console.log('hotel_room��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:', updateHotelRoomResult);

						} catch (updateError) {
							console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]', updateError);
							console.error('roomOrder:', roomOrder);
							throw updateError;
						}
					}

					// [Chinese comment removed]
					const accountIdForLogClean = event.account_id || event.operater_id || ''
					const accountTypeForLogClean = event.account_type || 'hotel_operater'

					// [Chinese comment removed]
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

					// [Chinese comment removed]
					const roomDescriptions = validRoomOrders.map(room => {
						const roomNumber = roomNumberMap[room.room_id] || room.room_id;
						return roomNumber;
					});
					const logDesc = `��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]-[TEXT]��[TEXT]�㨦[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]{roomDescriptions.join('��[TEXT])}`;

					// [Chinese comment removed]
					await addFangtaiOrderLog(db, ordId, '[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]', logDesc, accountIdForLogClean, accountTypeForLogClean);

					// [Chinese comment removed]
						try {
							await addOperaterLog(
								db,
								event.operater_id,
								orderData.data[0].hotel_id,
								'[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
								{
									ord_id: ordId,
									room_count: validRoomOrders.length,
									room_numbers: roomDescriptions,
									remark: logDesc
								}
							);
						} catch (logErr) {
							console.warn('[cleanRoom] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}
					}

					return {
						code: 0,
						message: '[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
						data: {
							ord_id: ordId,
							room_count: roomOrders.data.length
						}
					};

				} catch (e) {
					console.error('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -1,
						message: '[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}

			case 'initRoomStatus':
				try {
					// [Chinese comment removed]
					const updateResult = await db.collection('hotel_room')
						.where({
							room_status: dbCmd.exists(false)
						})
						.update({
							room_status: '��a[TEXT]��'
						});

					return {
						code: 0,
						message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]��[TEXT]a[TEXT]��2��[TEXT]��[TEXT]��[TEXT]',
						data: {
							updated_count: updateResult.updated
						}
					};
				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', e);
					return {
						code: -1,
						message: '��[TEXT]��[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT] ' + e.message
					};
				}
			case 'updateRoomStatus':
				// [Chinese comment removed]
					console.error('[LOG_TEXT]����1[LOG_TEXT]��[LOG_TEXT]|��[LOG_TEXT]:', { room_id: event.room_id, room_status: event.room_status });
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					};
				}

				try {
					const roomId = event.room_id;
					const roomStatus = event.room_status;
					const currentTime = new Date();
					const currentTimeStr = currentTime.toISOString().replace('T', ' ').substr(0, 19);

					console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', { roomId, roomStatus, operater_id: event.operater_id });

					// [Chinese comment removed]
					if (!validStatuses.includes(roomStatus)) {
						console.error('��[LOG_TEXT]3[LOG_TEXT]����[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]', roomStatus);
						return {
							code: -1,
							message: '��[TEXT]3[TEXT]����[TEXT]��[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��[TEXT]a[TEXT]
						};
					}

					// [Chinese comment removed]
						.where({
							room_id: roomId
						})
						.get();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomResult);

					if (!roomResult.data || roomResult.data.length === 0) {
						console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]|[LOG_TEXT]', roomId);
						return {
							code: -1,
							message: '��[TEXT]��[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomResult.data[0]);

					// [Chinese comment removed]
						.where({
							room_id: roomId
						})
						.update({
							room_status: roomStatus
						});

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', updateResult);

					// [Chinese comment removed]
					const operaterId = event.operater_id || 'system';
					const logDesc = `��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]������[TEXT]"${roomStatus}"`;

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]:', { operaterId, logDesc });

					try {
						const roomInfo = roomResult.data[0];
						await addOperaterLog(
							db,
							operaterId,
							roomInfo.hotel_id || event.hotel_id,
							'��[TEXT]��[TEXT]��[TEXT]-[TEXT]���',
							{
								room_id: roomId,
								room_number: roomInfo.room_number || '',
								old_status: roomInfo.room_status || '',
								new_status: roomStatus,
								remark: logDesc
							}
						);
						console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]');
					} catch (logError) {
						console.warn('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]����|��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', logError);
					}

					return {
						code: 0,
						message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT],
						data: {
							room_id: roomId,
							room_status: roomStatus,
							update_time: currentTimeStr
						}
					};

				} catch (e) {
					console.error('��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]', e);
					return {
						code: -1,
						message: '��[TEXT]-[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��a[TEXT] ' + e.message
					};
				}
			case 'checkRoomTimeConflict':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					};
				}

				try {
					const { room_id, check_in_time, check_out_time, current_order_id } = event.data;

					console.log('[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
						room_id,
						newCheckIn: new Date(check_in_time).toISOString(),
						newCheckOut: new Date(check_out_time).toISOString()
					});
					console.log('�����[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]ID:', current_order_id || '��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);

					// [Chinese comment removed]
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
							'order_info.ord_status': dbCmd.nin(['[TEXT]��[TEXT], '[TEXT]��[TEXT]��[TEXT]]) // ��[TEXT]o[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]
						})
						.sort({
							check_in_time: 1 // ��[TEXT]��[TEXT]�̡�[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]						})
						.end();

					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o:', conflictCheck.data.length);
					console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', conflictCheck.data.map(item => ({
						ord_id: item.ord_id,
						ord_status: item.order_info?.[0]?.ord_status,
						is_assigned: item.is_assigned,
						check_in: item.check_in_time_str,
						check_out: item.check_out_time_str
					})));
					console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);

					// [Chinese comment removed]
					const processedOrders = new Set(); // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]
					const newCheckIn = new Date(check_in_time);
					const newCheckOut = new Date(check_out_time);

					console.log('��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
						newCheckIn: newCheckIn.toISOString(),
						newCheckOut: newCheckOut.toISOString()
					});

					for (const item of conflictCheck.data) {
						// [Chinese comment removed]
						if (item && item.is_assigned === false) {
							continue;
						}
						// [Chinese comment removed]
							console.log('[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]�����[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', item.ord_id);
							continue;
						}

						// [Chinese comment removed]
							console.log('[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]:', item.ord_id);
							continue;
						}
						processedOrders.add(item.ord_id);

						const existingCheckIn = new Date(item.check_in_time);
						const existingCheckOut = new Date(item.check_out_time);

						// [Chinese comment removed]
						// [Chinese comment removed]
						// [Chinese comment removed]
						const isSameOrder = newCheckIn.getTime() === existingCheckIn.getTime() &&
							newCheckOut.getTime() === existingCheckOut.getTime();

						// [Chinese comment removed]

						// [Chinese comment removed]
						const isConflict = hasOverlap && !isSameOrder;

						// [Chinese comment removed]
						const overlapType = isSameOrder
							[TEXT] '[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]'
							: newCheckIn.getTime() === existingCheckIn.getTime() && newCheckOut.getTime() === existingCheckOut.getTime()
								[TEXT] '[TEXT]1[TEXT]��[TEXT]��[TEXT]2[TEXT]'
								: newCheckIn >= existingCheckIn && newCheckOut <= existingCheckOut
									[TEXT] '��[TEXT]1��[TEXT]|��[TEXT]-[TEXT]'
									: existingCheckIn >= newCheckIn && existingCheckOut <= newCheckOut
										[TEXT] '��[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]
										: '��[TEXT]��[TEXT]��[TEXT]2[TEXT]';

						console.log('=== [LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]===');
						console.log('[LOG_TEXT]��[LOG_TEXT]ID:', item.ord_id);
						console.log('��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', {
							checkIn: existingCheckIn.toISOString(),
							checkOut: existingCheckOut.toISOString()
						});
						console.log('��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
							checkIn: newCheckIn.toISOString(),
							checkOut: newCheckOut.toISOString()
						});
						console.log('��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]:', {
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
							console.log('*** ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ***');
						} else if (isSameOrder) {
							console.log('*** ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2��[LOG_TEXT]3��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]2��[LOG_TEXT]a[LOG_TEXT]��| ***');
						}
					}

					console.log('��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', {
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

					// [Chinese comment removed]
					if (conflicts.length > 0) {
						// [Chinese comment removed]
							? conflicts[0].room_info[0].room_number
							: `��[TEXT]��[TEXT]��[TEXT]ID: ${room_id}`;

						// [Chinese comment removed]
							ord_id: item.ord_id, // [TEXT]���ꨨ��2[TEXT]��[TEXT]��[TEXT]ID
							check_in_time: item.check_in_time,
							check_out_time: item.check_out_time,
							check_in_time_str: item.check_in_time_str,
							check_out_time_str: item.check_out_time_str
						}));

						console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', conflictDetails);
						console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', roomNumber);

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

					console.log('��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]���[LOG_TEXT]1');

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
					console.error('[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', e);
					return {
						code: -2,
						message: '[TEXT]|[TEXT]a[TEXT]��[TEXT]|[TEXT]�쨦[TEXT]-[TEXT]��[TEXT]��[TEXT] ' + e.message
					};
				}

			case 'checkRoomTimeConflictWithDetails':
				// [Chinese comment removed]
				if (!event.data || !event.data.room_id || !event.data.hotel_id || !event.data.check_in_time || !event.data.check_out_time) {
					return {
						code: -1,
						message: '[TEXT]����1[TEXT]��[TEXT]|��[TEXT]'
					};
				}

				try {
					const { room_id, hotel_id, check_in_time, check_out_time, current_order_id } = event.data;

					console.log('[checkRoomTimeConflictWithDetails] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', {
						room_id,
						hotel_id,
						newCheckIn: new Date(check_in_time).toISOString(),
						newCheckOut: new Date(check_out_time).toISOString(),
						currentOrderId: current_order_id || '��[TEXT]��[TEXT]��[TEXT]
					});

					// [Chinese comment removed]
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
							// [Chinese comment removed]
							'order_info.ord_status': dbCmd.nin(['[TEXT]��[TEXT], '[TEXT]��[TEXT]��[TEXT]]),
							// [Chinese comment removed]
						})
						.sort({
							check_in_time: 1
						})
						.end();

					console.log('[checkRoomTimeConflictWithDetails] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o:', conflictCheck.data.length);
					console.log('[checkRoomTimeConflictWithDetails] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', JSON.stringify(conflictCheck.data.map(item => ({
						ord_id: item.ord_id,
						ord_room_id: item.ord_room_id,
						is_assigned: item.is_assigned,
						is_assigned_type: typeof item.is_assigned,
						room_status: item.room_status,
						check_in: item.check_in_time_str,
						check_out: item.check_out_time_str,
						tenant_name: item.order_info?.[0]?.tenant_name
					})), null, 2));

					// [Chinese comment removed]
					const processedOrders = new Set(); // ��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]
					const newCheckIn = new Date(check_in_time);
					const newCheckOut = new Date(check_out_time);

					console.log('[checkRoomTimeConflictWithDetails] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]a��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]..');
					for (const item of conflictCheck.data) {
						console.log(`\n[checkRoomTimeConflictWithDetails] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]${item.ord_id}:`);
						console.log(`  - is_assigned: ${item.is_assigned} ([LOG_TEXT]����2[LOG_TEXT]��: ${typeof item.is_assigned})`);
						console.log(`  - is_assigned === true: ${item.is_assigned === true}`);
						console.log(`  - room_status: ${item.room_status}`);

						// [Chinese comment removed]
						if (item.is_assigned !== true) {
							console.log(`  ��[LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]s_assigned=${item.is_assigned}��[LOG_TEXT] ${item.ord_id}`);
							continue;
						}
						console.log(`  - [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]is_assigned=true��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]..`);

						// [Chinese comment removed]
							console.log('[checkRoomTimeConflictWithDetails] [LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]�����[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', item.ord_id);
							continue;
						}

						// [Chinese comment removed]
							console.log('[checkRoomTimeConflictWithDetails] [LOG_TEXT]o[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]', item.ord_id);
							continue;
						}

						// [Chinese comment removed]
						if (processedOrders.has(item.ord_id)) {
							continue;
						}
						processedOrders.add(item.ord_id);

						const existingCheckIn = new Date(item.check_in_time);
						const existingCheckOut = new Date(item.check_out_time);

						// [Chinese comment removed]

						console.log('[checkRoomTimeConflictWithDetails] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]', {
							ord_id: item.ord_id,
							tenant_name: item.order_info?.[0]?.tenant_name,
							existing: `${existingCheckIn.toISOString()} - ${existingCheckOut.toISOString()}`,
							new: `${newCheckIn.toISOString()} - ${newCheckOut.toISOString()}`,
							hasOverlap
						});

						if (hasOverlap) {
							// [Chinese comment removed]
							const orderInfo = item.order_info && item.order_info.length > 0 ? item.order_info[0] : {};

							conflicts.push({
								ord_id: item.ord_id,
								tenant_name: orderInfo.tenant_name || '��[TEXT]1[TEXT]-[TEXT]��[TEXT]',
								check_in_time: item.check_in_time,
								check_out_time: item.check_out_time,
								check_in_time_str: item.check_in_time_str,
								check_out_time_str: item.check_out_time_str,
								room_status: item.room_status
							});
							console.log('[checkRoomTimeConflictWithDetails] *** ��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ***');
						}
					}

					console.log('[checkRoomTimeConflictWithDetails] ��[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2����[LOG_TEXT]', {
						totalOrders: conflictCheck.data.length,
						conflictsFound: conflicts.length
					});

					// [Chinese comment removed]
					if (conflicts.length > 0) {
						return {
							code: 0,
							data: {
								hasConflict: true,
								conflictOrders: conflicts
							}
						};
					}

					console.log('[checkRoomTimeConflictWithDetails] ��[LOG_TEXT]��[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);

					return {
						code: 0,
						data: {
							hasConflict: false,
							conflictOrders: []
						}
					};

				} catch (e) {
					console.error('[checkRoomTimeConflictWithDetails] [LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]', e);
					return {
						code: -2,
						message: '[TEXT]|[TEXT]a[TEXT]��[TEXT]|[TEXT]�쨦[TEXT]-[TEXT]��[TEXT]��[TEXT] ' + e.message
					};
				}

			case 'checkDateContinuity':
				// [Chinese comment removed]
				console.log('=== [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]a[LOG_TEXT]===');
				console.log('��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]roomOrders:', JSON.stringify(event.roomOrders, null, 2));

				if (!event.roomOrders || !Array.isArray(event.roomOrders)) {
					console.log('��[LOG_TEXT]�訦[LOG_TEXT]���[LOG_TEXT]����[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]);
					return {
						code: -1,
						message: '[TEXT]����[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]'
					};
				}
				try {
					const roomOrders = event.roomOrders;
					console.log(`��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]|[LOG_TEXT]1��[LOG_TEXT]${roomOrders.length} [LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]1��[LOG_TEXT]��);

					// [Chinese comment removed]
					const roomGroups = {};
					roomOrders.forEach(room => {
						if (!roomGroups[room.room_id]) {
							roomGroups[room.room_id] = [];
						}
						roomGroups[room.room_id].push(room);
					});

					console.log('��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]D��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]:', Object.keys(roomGroups).map(roomId => ({
						roomId,
						count: roomGroups[roomId].length
					})));

					// [Chinese comment removed]

					Object.entries(roomGroups).forEach(([roomId, rooms]) => {
						console.log(`\n--- [LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId}��[LOG_TEXT]��[LOG_TEXT] ${rooms.length} [LOG_TEXT]�����[LOG_TEXT]---`);

						if (rooms.length === 1) {
							// [Chinese comment removed]
							groupedOrders.push({
								rooms: rooms,
								type: 'single'
							});
						} else {
							// [Chinese comment removed]

							const sortedRooms = rooms.sort((a, b) => new Date(a.check_in_time) - new Date(b.check_in_time));
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} ��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]`, sortedRooms.map(room => ({
								check_in_time: room.check_in_time,
								check_out_time: room.check_out_time,
								check_in_str: new Date(room.check_in_time).toISOString().split('T')[0],
								check_out_str: new Date(room.check_out_time).toISOString().split('T')[0]
							})));

							// [Chinese comment removed]
							const dateGroups = [];
							let currentGroup = [sortedRooms[0]];
							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]�����[LOG_TEXT]`, {
								check_in: new Date(sortedRooms[0].check_in_time).toISOString().split('T')[0],
								check_out: new Date(sortedRooms[0].check_out_time).toISOString().split('T')[0]
							});

							for (let i = 1; i < sortedRooms.length; i++) {
								const previousRoom = sortedRooms[i - 1];
								const currentRoom = sortedRooms[i];

								// [Chinese comment removed]
								const previousCheckOutTime = new Date(previousRoom.check_out_time);
								const previousCheckOutDay = new Date(previousCheckOutTime.getFullYear(), previousCheckOutTime.getMonth(), previousCheckOutTime.getDate());

								// [Chinese comment removed]
								const currentCheckInDay = new Date(currentCheckInTime.getFullYear(), currentCheckInTime.getMonth(), currentCheckInTime.getDate());

								// [Chinese comment removed]

								console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} [LOG_TEXT]${i} [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]`, {
									"��[TEXT]��[TEXT]�쨦[TEXT]a[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]: previousCheckOutDay.toISOString().split('T')[0],
									"�����[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]|[TEXT]1[TEXT]": currentCheckInDay.toISOString().split('T')[0],
									"��[TEXT]|[TEXT]1[TEXT]: dayDiff,
									"��[TEXT]��[TEXT]�쨦[TEXT]a[TEXT]a[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]: previousRoom.check_out_time,
									"�����[TEXT]3[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]": currentRoom.check_in_time
								});

								// [Chinese comment removed]
								// [Chinese comment removed]
								if (dayDiff === 0) {
									// [Chinese comment removed]
									console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} ��[LOG_TEXT]|[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]�����[LOG_TEXT]3[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]1a��[LOG_TEXT]-[LOG_TEXT] ${currentGroup.length} [LOG_TEXT]�����[LOG_TEXT]��);
								} else {
									// [Chinese comment removed]

									// [Chinese comment removed]
									console.log(`[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT] ${currentGroup.length} [LOG_TEXT]�����[LOG_TEXT]`, currentGroup.map(room => ({
										check_in: new Date(room.check_in_time).toISOString().split('T')[0],
										check_out: new Date(room.check_out_time).toISOString().split('T')[0]
									})));

									// [Chinese comment removed]
									console.log(`[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]:`, {
										check_in: new Date(currentRoom.check_in_time).toISOString().split('T')[0],
										check_out: new Date(currentRoom.check_out_time).toISOString().split('T')[0]
									});
								}
							}

							// [Chinese comment removed]
								console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} [LOG_TEXT]���ꨨ��2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT] ${currentGroup.length} [LOG_TEXT]�����[LOG_TEXT]`, currentGroup.map(room => ({
									check_in: new Date(room.check_in_time).toISOString().split('T')[0],
									check_out: new Date(room.check_out_time).toISOString().split('T')[0]
								})));
								dateGroups.push(currentGroup);
							}

							console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} ��[LOG_TEXT]a[LOG_TEXT]-[LOG_TEXT]2����[LOG_TEXT]`, dateGroups.map((group, index) => ({
								[TEXT]: index + 1,
								[TEXT]��[TEXT] group.length,
								[TEXT]: group.map(room => ({
									check_in: new Date(room.check_in_time).toISOString().split('T')[0],
									check_out: new Date(room.check_out_time).toISOString().split('T')[0]
								}))
							})));

							// [Chinese comment removed]
							dateGroups.forEach((group, index) => {
								console.log(`��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT] ${roomId} [LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT] ${index + 1} [LOG_TEXT]��[LOG_TEXT]���訦[LOG_TEXT]1��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]${group.length} [LOG_TEXT]�����[LOG_TEXT]��);
								groupedOrders.push({
									rooms: group,
									type: 'continuous'
								});
							});
						}
					});

					console.log('\n=== ��[LOG_TEXT]a[LOG_TEXT]-[LOG_TEXT]2����[LOG_TEXT]===');
					console.log(`��[LOG_TEXT]����2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]${groupedOrders.length} [LOG_TEXT]1��[LOG_TEXT]2[LOG_TEXT]:`, groupedOrders.map((group, index) => ({
						[TEXT]: index + 1,
						[TEXT]����2[TEXT]��: group.type,
						��[TEXT]��[TEXT]��[TEXT]��[TEXT] group.rooms.length,
						��[TEXT]��[TEXT]��[TEXT]: group.rooms.map(room => ({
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
					console.error('[LOG_TEXT]|[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]|[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]a[LOG_TEXT]', e);
					return {
						code: -2,
						message: '[TEXT]|[TEXT]a[TEXT]��[TEXT]|[TEXT]��[TEXT]��[TEXT]1[TEXT]a[TEXT] ' + e.message
					};
				}

			case 'deleteOrder':
				// [Chinese comment removed]
					return {
						code: -1,
						message: '[TEXT]��[TEXT]��[TEXT]ID��[TEXT]'
					};
				}

				try {
					const ordId = event.ord_id;
					console.log('[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]a[LOG_TEXT]1��[LOG_TEXT]1��[LOG_TEXT]', ordId);

					// [Chinese comment removed]
					const orderInfo = await db.collection('fangtai_ord')
						.where({
							ord_id: ordId
						})
						.get();

					if (!orderInfo.data || orderInfo.data.length === 0) {
						return {
							code: -1,
							message: '[TEXT]��[TEXT]����[TEXT]|[TEXT]
						};
					}

					const order = orderInfo.data[0];

					// [Chinese comment removed]

					try {
						// [Chinese comment removed]
						const roomDeleteResult = await transaction.collection('fangtai_ord_room')
							.where({
								ord_id: ordId
							})
							.remove();

						console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', roomDeleteResult);

						// [Chinese comment removed]
						const paymentDeleteResult = await transaction.collection('fangtai_ord_payments')
							.where({
								ord_id: ordId
							})
							.remove();

						console.log('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', paymentDeleteResult);

						// [Chinese comment removed]
							.where({
								ord_id: ordId
							})
							.remove();

						console.log('[LOG_TEXT]1��[LOG_TEXT]1��[LOG_TEXT]2����[LOG_TEXT]', orderDeleteResult);

						// [Chinese comment removed]
						await transaction.commit();

						// [Chinese comment removed]
						const logDesc = `��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]1��[TEXT]��[TEXT]-[TEXT]��[TEXT]���[TEXT]1[TEXT]-[TEXT]��[TEXT]3[TEXT]"${order.tenant_name}"��[TEXT]��[TEXT]�쨦[TEXT]-[TEXT]��[TEXT]2[TEXT]{roomDeleteResult.deleted || 0}��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]${paymentDeleteResult.deleted || 0}��[TEXT]|;

						// [Chinese comment removed]
						const operaterId = event.operater_id || '';

						await addFangtaiOrderLog(
							db,
							ordId,
							'��[TEXT]��[TEXT]',
							logDesc,
							operaterId,
							'hotel_operater'
						);

						console.log('[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]:', ordId);

						return {
							code: 0,
							message: '[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]',
							data: {
								ord_id: ordId,
								deleted_rooms: roomDeleteResult.deleted || 0,
								deleted_payments: paymentDeleteResult.deleted || 0
							}
						};

					} catch (transactionError) {
						// [Chinese comment removed]
						await transaction.rollback();
						console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', transactionError);
						throw transactionError;
					}
				} catch (e) {
					console.error('��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����|:', e);
					return {
						code: -2,
						message: '��[TEXT]��[TEXT]��[TEXT]����|: ' + e.message
					};
				}

			case 'unassignRoom': {
				// [Chinese comment removed]
				const { ord_room_id } = event;
				console.log('[unassignRoom] ��[LOG_TEXT]����o[LOG_TEXT]��[LOG_TEXT]�㨦[LOG_TEXT]:', {
					ord_room_id,
					rawEvent: {
						action: event.action,
						hotel_id: event.hotel_id,
						operater_id: event.operater_id
					}
				});
				if (!ord_room_id || (Array.isArray(ord_room_id) && ord_room_id.length === 0)) {
					console.warn('[unassignRoom] ��[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��-[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]oD��[LOG_TEXT]2[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o[LOG_TEXT]��[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
					return { code: -1, message: '��[TEXT]��[TEXT]1[TEXT]��-[TEXT]�쨦[TEXT]-[TEXT]��[TEXT]oD' };
				}
				const ids = Array.isArray(ord_room_id) ? ord_room_id : [ord_room_id];
				console.log('[unassignRoom] ��[LOG_TEXT]2[LOG_TEXT]�騦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]oD��[LOG_TEXT]��[LOG_TEXT]:', ids);
				try {
					// [Chinese comment removed]
					console.log('[unassignRoom] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]2[LOG_TEXT]��:', { ord_room_id: dbCmd.in(ids) });
					const roomsQuery = await db.collection('fangtai_ord_room')
						.where({ ord_room_id: dbCmd.in(ids) })
						.get();
					console.log('[unassignRoom] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]:', roomsQuery.data);

					if (!roomsQuery.data || roomsQuery.data.length === 0) {
						console.warn('[unassignRoom] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]o��[LOG_TEXT]2[LOG_TEXT]');
						return { code: -1, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]o��[TEXT]2[TEXT]��[TEXT]2[TEXT]|[TEXT]a[TEXT]��[TEXT]|[TEXT]�쨦[TEXT]��[TEXT]D��[TEXT]��[TEXT]a[TEXT]' };
					}

					console.log('[unassignRoom] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�쨦[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
					const res = await db.collection('fangtai_ord_room')
						.where({ ord_room_id: dbCmd.in(ids) })
						.update({ is_assigned: false });
					console.log('[unassignRoom] ��[LOG_TEXT]-[LOG_TEXT]��[LOG_TEXT]:', res);

					if (res.updated === 0) {
						console.warn('[unassignRoom] [LOG_TEXT]��[LOG_TEXT]a[LOG_TEXT]1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]);
						return { code: -1, message: '[TEXT]��[TEXT]a[TEXT]1[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]2[TEXT]��[TEXT]1-��[TEXT]�訦[TEXT]��[TEXT]��a[TEXT] };
					}

					// [Chinese comment removed]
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

					// [Chinese comment removed]
					const roomDescriptions = roomsQuery.data.map(room => {
						const roomNumber = roomNumberMap[room.room_id] || room.room_id;
						return `${roomNumber}(${room.check_in_time_str || ''}~${room.check_out_time_str || ''})`;
					});
					const logDesc = `��[TEXT]��[TEXT]�졤��[TEXT]��${res.updated || 0}[TEXT]�쨦[TEXT]��[TEXT]���${roomDescriptions.join('��[TEXT])}`;

					// [Chinese comment removed]
					const ordId = roomsQuery.data.length > 0 ? roomsQuery.data[0].ord_id : '';

					// [Chinese comment removed]
					if (!hotelId && ordId) {
						const orderQuery = await db.collection('fangtai_ord').where({ ord_id: ordId }).get();
						if (orderQuery.data && orderQuery.data.length > 0) {
							hotelId = orderQuery.data[0].hotel_id;
						}
					}

					// [Chinese comment removed]
					const accountIdForLog = event.account_id || event.operater_id || '';
					const accountTypeForLog = event.account_type || 'hotel_operater';

					// [Chinese comment removed]
					if (ordId) {
						await addFangtaiOrderLog(db, ordId, '��[TEXT]��[TEXT]�졤��[TEXT]��', logDesc, accountIdForLog, accountTypeForLog);
					}

					// [Chinese comment removed]
						try {
							await addOperaterLog(
								db,
								event.operater_id,
								hotelId,
								'��[TEXT]��[TEXT]�졤��[TEXT]��',
								{
									ord_room_ids: ids,
									room_count: res.updated || 0,
									remark: logDesc
								}
							);
						} catch (logErr) {
							console.warn('[unassignRoom] [LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��1[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]����[LOG_TEXT]oa[LOG_TEXT]):', logErr);
						}
					}

					return { code: 0, message: `[TEXT]��[TEXT]{res.updated || 0}[TEXT]�쨦[TEXT]��[TEXT]��[TEXT]��` };
				} catch (e) {
					console.error('[unassignRoom] ��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]��[LOG_TEXT]�̡�[LOG_TEXT]', e);
					return { code: -2, message: '��[TEXT]��[TEXT]��[TEXT]��[TEXT]��[TEXT]�̡�[TEXT], error: String(e) };
				}
			}
		}
	} catch (e) {
		console.error('[fangtai-manage] ��[LOG_TEXT]��[LOG_TEXT]��:', e);
		return {
			code: -500,
			message: 'fangtai-manage [TEXT]��[TEXT]����[TEXT]�䨦[TEXT] ' + e.message
		};
	}
}; 
