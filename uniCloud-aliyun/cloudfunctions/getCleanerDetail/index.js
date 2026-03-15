'use strict';

// 云函数入口函数
exports.main = async (event, context) => {
	// 获取数据库引用
	const db = uniCloud.database();
	const $ = db.command.aggregate;
	
	// 解构请求参数
	const { cleaner_id } = event;
	
	// 参数验证
	if (!cleaner_id) {
		return {
			code: 1,
			message: '清扫人员ID不能为空'
		};
	}
	
	try {
		// 使用聚合查询获取清扫人员详细信息，包括关联数据
		const cleanerResult = await db.collection('cleaner')
			.aggregate()
			.match({
				cleaner_id: cleaner_id
			})
			.lookup({
				from: 'person',
				localField: 'person_id',
				foreignField: 'person_id',
				as: 'person_info'
			})
			.project({
				cleaner_id: 1,
				account: 1,
				status: 1,
				balance: 1,
				type: 1,
				introduction: 1,
				area_id: 1,
				daily_room_limit: 1,
				priority: 1,
				create_time: 1,
				person_name: $.arrayElemAt(['$person_info.name', 0]),
				person_phone: $.arrayElemAt(['$person_info.phone', 0]),
				person_id_card: $.arrayElemAt(['$person_info.id_card', 0]),
				person_address: $.arrayElemAt(['$person_info.address', 0])
			})
			.end();
			
		if (!cleanerResult.data || cleanerResult.data.length === 0) {
			return {
				code: 1,
				message: '清扫人员不存在'
			};
		}
		
		// 获取区域信息
		if (cleanerResult.data[0].area_id) {
			// 分割area_id字符串为数组
			const areaIds = cleanerResult.data[0].area_id.split(',');
			
			// 查询区域信息
			const areaResult = await db.collection('cleaning_area')
				.where({
					area_id: db.command.in(areaIds)
				})
				.field({
					area_id: 1,
					name: 1
				})
				.get();
				
			// 添加区域信息到结果中
			cleanerResult.data[0].areas = areaResult.data || [];
			
			// 计算区域名称字符串
			const areaNames = (areaResult.data || []).map(area => area.name);
			cleanerResult.data[0].area_name = areaNames.join(', ');
		} else {
			cleanerResult.data[0].areas = [];
			cleanerResult.data[0].area_name = '';
		}
		
		try {
			// 尝试获取余额记录表，如果不存在则创建
			const balanceRecordsExist = await db.collection('cleaner_balance_record').where({
				cleaner_id: cleaner_id
			}).limit(1).get();
			
			// 获取最近5条余额记录
			if (balanceRecordsExist && balanceRecordsExist.data && balanceRecordsExist.data.length > 0) {
				const recentRecords = await db.collection('cleaner_balance_record')
					.aggregate()
					.match({
						cleaner_id: cleaner_id
					})
					.lookup({
						from: 'admin',
						localField: 'admin_id',
						foreignField: 'admin_id',
						as: 'admin_info'
					})
					.project({
						record_id: 1,
						cleaner_id: 1,
						amount: 1,
						type: 1,
						remark: 1,
						create_time: 1,
						admin_name: $.arrayElemAt(['$admin_info.name', 0])
					})
					.sort({
						create_time: -1 // 按时间倒序
					})
					.limit(5)
					.end();
					
				// 添加最近余额记录到结果中
				cleanerResult.data[0].recent_balance_records = recentRecords.data || [];
			} else {
				// 没有余额记录
				cleanerResult.data[0].recent_balance_records = [];
			}
		} catch (balanceError) {
			// 如果发生错误（可能是表不存在），设置为空数组
			console.error('获取余额记录失败:', balanceError);
			cleanerResult.data[0].recent_balance_records = [];
		}
		
		return {
			code: 0,
			message: '获取成功',
			data: cleanerResult.data[0]
		};
	} catch (e) {
		console.error(e);
		return {
			code: 1,
			message: '获取数据失败：' + e.message
		};
	}
}; 