'use strict';

// 云函数入口函数
exports.main = async (event, context) => {
	// 获取数据库引用
	const db = uniCloud.database();
	const $ = db.command.aggregate;
	
	// 解构请求参数
	const { keyword = '', page = 1, pageSize = 20 } = event;
	
	// 计算分页参数
	const skip = (page - 1) * pageSize;
	
	// 构建查询条件
	let matchCondition = {};
	
	// 如果传入了关键词，进行模糊查询
	if (keyword) {
		try {
			// 先获取匹配人员名称的person_id列表
			const personResult = await db.collection('person')
				.where({
					name: new RegExp(keyword, 'i') // 姓名模糊匹配
				})
				.field({ person_id: true })
				.get();
				
			const personIds = personResult.data.map(item => item.person_id);
			
			// 构建查询条件: 账号匹配 或 person_id在personIds数组中
			matchCondition = db.command.or([
				{
					account: new RegExp(keyword, 'i') // 账号模糊匹配
				},
				{
					person_id: db.command.in(personIds) // 使用已获取的personIds数组
				}
			]);
		} catch (error) {
			console.error('搜索条件构建失败:', error);
			// 如果获取personIds失败，仅使用account匹配
			matchCondition = {
				account: new RegExp(keyword, 'i')
			};
		}
	} else {
		matchCondition = {}; // 无搜索条件
	}
	
	try {
		// 获取所有区域信息，用于处理多区域名称显示
		const areaCollection = db.collection('cleaning_area');
		const areaResult = await areaCollection.field({ area_id: true, name: true }).get();
		const areaMap = {};
		areaResult.data.forEach(area => {
			areaMap[area.area_id] = area.name;
		});
		
		// 使用聚合查询进行表连接
		const cleanerCollection = db.collection('cleaner');
		
		// 查询总数
		const countResult = await cleanerCollection.where(matchCondition).count();
		const total = countResult.total;
		
		// 执行聚合查询
		const aggregateResult = await cleanerCollection
			.aggregate()
			.lookup({
				from: 'person',
				localField: 'person_id',
				foreignField: 'person_id',
				as: 'personInfo'
			})
			.match(matchCondition) // 搜索条件放在lookup后面，这样可以对关联表进行搜索
			.project({
				// 选择需要的字段并处理外联表的字段
				cleaner_id: 1,
				account: 1,
				status: 1,
				balance: 1,
				type: 1,
				introduction: 1,
				area_id: 1,
				person_id: 1,
				create_time: 1,
				daily_room_limit: 1,
				priority: 1,
				// 从person表获取name
				person_name: $.arrayElemAt(['$personInfo.name', 0])
			})
			.sort({
				create_time: -1 // 按创建时间倒序排序
			})
			.skip(skip)
			.limit(pageSize)
			.end();
		
		// 处理区域名称显示，支持多区域
		const cleanerList = aggregateResult.data.map(cleaner => {
			// 如果area_id包含逗号，说明是多区域
			if (cleaner.area_id && cleaner.area_id.includes(',')) {
				// 分割区域ID并映射为区域名称
				const areaIds = cleaner.area_id.split(',');
				const areaNames = areaIds.map(id => areaMap[id] || '未知区域').join('、');
				return {
					...cleaner,
					area_name: areaNames
				};
			} else {
				// 单个区域的情况
				return {
					...cleaner,
					area_name: areaMap[cleaner.area_id] || '未知区域'
				};
			}
		});
			
		// 返回成功响应
		return {
			code: 0,
			message: '获取清扫人员列表成功',
			data: {
				list: cleanerList,
				total,
				page: Number(page),
				pageSize: Number(pageSize)
			}
		};
	} catch (error) {
		// 返回错误响应
		console.error('获取清扫人员列表失败', error);
		return {
			code: -1,
			message: '获取清扫人员列表失败：' + error.message,
			error: error
		};
	}
}; 