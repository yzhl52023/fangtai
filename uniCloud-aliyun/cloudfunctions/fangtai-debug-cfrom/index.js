'use strict';

// 调试专用云函数：用于对比某个订单在 fangtai_ord 与 fangtai_ord_room 中的数据，
// 并复现 cfromReport 中的 SQL/条件，方便精准排查（中文注释）

const db = uniCloud.database(); // 获取数据库实例（中文注释）
const dbCmd = db.command; // 获取命令对象（中文注释）

exports.main = async (event, context) => {
	// 1. 订单ID：调试版默认使用你提供的订单ID（可通过传参覆盖）（中文注释）
	const defaultOrdId = '1773398116860xl2jdkfwv'; // 调试默认订单ID（中文注释）
	const ordId = (event && event.ord_id) ? String(event.ord_id) : defaultOrdId;

	// 2. 调试用日期范围：默认用 2026-03-01 ~ 2026-03-14，可通过传参覆盖（中文注释）
	const date_a = (event && event.date_a) ? String(event.date_a) : '2026-03-01';
	const date_b = (event && event.date_b) ? String(event.date_b) : '2026-03-14';

	// 转成时间戳（与 cfromReport 中完全一致）（中文注释）
	const rangeStartTs = new Date(date_a + ' 00:00:00').getTime();
	const rangeEndTs = new Date(date_b + ' 23:59:59').getTime();
	const stringRangeStart = `${date_a} 00:00`;
	const stringRangeEnd = `${date_b} 23:59`;

	console.log('[debug-cfrom] ord_id =', ordId, ' date_a =', date_a, ' date_b =', date_b);
	console.log('[debug-cfrom] rangeStartTs =', rangeStartTs, 'rangeEndTs =', rangeEndTs);

	try {
		// 一、打印订单主表（中文注释）
		const ordRes = await db.collection('fangtai_ord')
			.where({ ord_id: ordId })
			.get();
		const ordList = ordRes.data || [];
		console.log('[debug-cfrom] fangtai_ord 记录数量 =', ordList.length);
		if (ordList.length > 0) {
			console.log('[debug-cfrom] fangtai_ord 记录内容 =', JSON.stringify(ordList[0], null, 2));
		}

		// 二、打印房间明细（不带任何过滤）（中文注释）
		const roomResAll = await db.collection('fangtai_ord_room')
			.where({ ord_id: ordId })
			.get();
		const roomListAll = roomResAll.data || [];
		console.log('[debug-cfrom] fangtai_ord_room 全部记录数量 =', roomListAll.length);
		console.log('[debug-cfrom] fangtai_ord_room 全部记录内容 =', JSON.stringify(roomListAll, null, 2));

		// 三、构造与 cfromReport 等价的「SQL 语句」字符串，方便你在脑子里对比（中文注释）
		const sqlBase = `
SELECT *
FROM fangtai_ord_room
WHERE ord_id = '${ordId}'
  AND room_status IN ('已预订','已入住','已退房')
`.trim();

		const sqlTsFilter = `
${sqlBase}
  AND check_in_time  <= ${rangeEndTs}
  AND check_out_time >= ${rangeStartTs};
`.trim();

		const sqlStrFilter = `
${sqlBase}
  AND check_in_time_str  <= '${stringRangeEnd}'
  AND check_out_time_str >= '${stringRangeStart}';
`.trim();

		const sqlCombined = `
${sqlBase}
  AND (
        (check_in_time  <= ${rangeEndTs} AND check_out_time >= ${rangeStartTs})
     OR (check_in_time_str <= '${stringRangeEnd}' AND check_out_time_str >= '${stringRangeStart}')
      );
`.trim();

		console.log('====== 等价 SQL(基础) ======\n' + sqlBase);
		console.log('====== 等价 SQL(时间戳过滤) ======\n' + sqlTsFilter);
		console.log('====== 等价 SQL(字符串过滤) ======\n' + sqlStrFilter);
		console.log('====== 等价 SQL(最终组合条件) ======\n' + sqlCombined);

		// 四、实际按三种条件分别在 DB 里跑一遍，打印结果（中文注释）

		// 1) 仅按 ord_id + room_status（不带时间）（中文注释）
		const baseRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: ordId,
				room_status: dbCmd.in(['已预订', '已入住', '已退房'])
			})
			.get();
		const baseRooms = baseRoomsRes.data || [];
		console.log('[debug-cfrom] Step1-base 条件结果数量 =', baseRooms.length);

		// 2) 只按时间戳过滤（中文注释）
		const tsRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: ordId,
				room_status: dbCmd.in(['已预订', '已入住', '已退房']),
				check_in_time: dbCmd.lte(rangeEndTs),
				check_out_time: dbCmd.gte(rangeStartTs)
			})
			.get();
		const tsRooms = tsRoomsRes.data || [];
		console.log('[debug-cfrom] Step2-ts 条件结果数量 =', tsRooms.length);
		if (tsRooms.length > 0) {
			console.log('[debug-cfrom] Step2-ts 样本 =', JSON.stringify(tsRooms, null, 2));
		}

		// 3) 只按字符串过滤（中文注释）
		const strRoomsRes = await db.collection('fangtai_ord_room')
			.where({
				ord_id: ordId,
				room_status: dbCmd.in(['已预订', '已入住', '已退房']),
				check_in_time_str: dbCmd.lte(stringRangeEnd),
				check_out_time_str: dbCmd.gte(stringRangeStart)
			})
			.get();
		const strRooms = strRoomsRes.data || [];
		console.log('[debug-cfrom] Step3-str 条件结果数量 =', strRooms.length);
		if (strRooms.length > 0) {
			console.log('[debug-cfrom] Step3-str 样本 =', JSON.stringify(strRooms, null, 2));
		}

		// 4) 组合条件 OR：与 cfromReport 现在使用的条件完全一致（中文注释）
		const combinedRoomsRes = await db.collection('fangtai_ord_room')
			.where(
				dbCmd.and([
					{ ord_id: ordId },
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
			.get();
		const combinedRooms = combinedRoomsRes.data || [];
		console.log('[debug-cfrom] Step4-combined 最终条件结果数量 =', combinedRooms.length);
		if (combinedRooms.length > 0) {
			console.log('[debug-cfrom] Step4-combined 样本 =', JSON.stringify(combinedRooms, null, 2));
		}

		// 返回结构化数据（中文注释）
		return {
			code: 0,
			message: '调试查询成功',
			data: {
				ord: ordList,
				rooms_all: roomListAll,
				rooms_base: baseRooms,
				rooms_ts: tsRooms,
				rooms_str: strRooms,
				rooms_combined: combinedRooms,
				sql: {
					base: sqlBase,
					ts: sqlTsFilter,
					str: sqlStrFilter,
					combined: sqlCombined
				}
			}
		};
	} catch (e) {
		console.error('[debug-cfrom] 调试查询异常:', e);
		return {
			code: -2,
			message: '调试查询失败: ' + e.message
		};
	}
};


