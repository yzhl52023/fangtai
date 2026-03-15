'use strict';

// 云函数入口函数
exports.main = async (event, context) => {
	// 获取数据库引用
	const db = uniCloud.database();
	const collection = db.collection('cleaner_area_priority');
	
	// 解构请求参数
	const { 
		cleaner_id, 
		area_priorities // 格式: [{area_id: 'xxx', priority: 5}, ...]
	} = event;
	
	// 参数验证
	if (!cleaner_id) {
		return {
			code: -1,
			message: '清扫人员ID不能为空'
		};
	}
	
	if (!area_priorities || !Array.isArray(area_priorities) || area_priorities.length === 0) {
		return {
			code: -1,
			message: '区域优先级数据不能为空'
		};
	}
	
	try {
		// 获取当前清扫人员的所有区域优先级记录
		const existingPriorities = await collection.where({
			cleaner_id
		}).get();
		
		// 创建现有记录的映射，用于快速查找
		const existingMap = {};
		existingPriorities.data.forEach(item => {
			existingMap[item.area_id] = item;
		});
		
		// 处理每个区域的优先级
		const updateResults = [];
		const now = new Date();
		
		for (const areaPriority of area_priorities) {
			const { area_id, priority } = areaPriority;
			
			// 验证数据
			if (!area_id || !priority) {
				continue; // 跳过无效数据
			}
			
			const priorityNum = Number(priority);
			if (isNaN(priorityNum)) {
				continue; // 跳过无效数据
			}
			
			// 检查是否已存在该区域的优先级设置
			if (existingMap[area_id]) {
				// 更新现有记录
				const updateResult = await collection.doc(existingMap[area_id]._id).update({
					priority: priorityNum,
					update_time: now
				});
				updateResults.push({
					area_id,
					result: 'updated',
					updated: updateResult.updated
				});
			} else {
				// 创建新记录
				const priority_id = 'PRIORITY_' + Date.now().toString() + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
				const insertResult = await collection.add({
					priority_id,
					cleaner_id,
					area_id,
					priority: priorityNum,
					create_time: now,
					update_time: now
				});
				updateResults.push({
					area_id,
					result: 'added',
					id: insertResult.id
				});
			}
		}
		
		// 返回成功响应
		return {
			code: 0,
			message: '保存清扫人员区域优先级成功',
			data: updateResults
		};
	} catch (error) {
		// 返回错误响应
		console.error('保存清扫人员区域优先级失败', error);
		return {
			code: -1,
			message: '保存清扫人员区域优先级失败：' + error.message,
			error: error
		};
	}
}; 