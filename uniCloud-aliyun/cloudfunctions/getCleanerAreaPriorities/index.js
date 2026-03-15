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
			code: -1,
			message: '清扫人员ID不能为空'
		};
	}
	
	try {
		// 先获取清扫人员信息，包括关联的区域
		const cleanerResult = await db.collection('cleaner')
			.where({ cleaner_id })
			.get();
			
		if (cleanerResult.data.length === 0) {
			return {
				code: -1,
				message: '未找到清扫人员信息'
			};
		}
		
		const cleaner = cleanerResult.data[0];
		
		// 获取清扫人员关联的所有区域ID
		let areaIds = [];
		if (cleaner.area_id && cleaner.area_id.includes(',')) {
			areaIds = cleaner.area_id.split(',');
		} else if (cleaner.area_id) {
			areaIds = [cleaner.area_id];
		}
		
		// 获取所有区域信息
		const areaResult = await db.collection('cleaning_area')
			.where({
				area_id: db.command.in(areaIds)
			})
			.get();
			
		const areas = areaResult.data;
		
		// 获取该清扫人员的所有区域优先级记录
		const prioritiesResult = await db.collection('cleaner_area_priority')
			.where({ cleaner_id })
			.get();
			
		const priorities = prioritiesResult.data;
		
		// 构建区域优先级映射
		const priorityMap = {};
		priorities.forEach(item => {
			priorityMap[item.area_id] = item;
		});
		
		// 组合区域信息和优先级
		const areaWithPriorities = areas.map(area => {
			const priority = priorityMap[area.area_id] 
				? priorityMap[area.area_id].priority 
				: (cleaner.priority || 5); // 如果没有特定区域优先级，使用清扫人员的默认优先级
				
			return {
				area_id: area.area_id,
				area_name: area.name,
				priority
			};
		});
		
		// 返回成功响应
		return {
			code: 0,
			message: '获取清扫人员区域优先级成功',
			data: {
				cleaner_id: cleaner.cleaner_id,
				account: cleaner.account,
				default_priority: cleaner.priority || 5,
				areas: areaWithPriorities
			}
		};
	} catch (error) {
		// 返回错误响应
		console.error('获取清扫人员区域优先级失败', error);
		return {
			code: -1,
			message: '获取清扫人员区域优先级失败：' + error.message,
			error: error
		};
	}
}; 