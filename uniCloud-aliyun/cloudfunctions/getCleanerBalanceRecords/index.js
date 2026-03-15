'use strict';

// 引入数据库
const db = uniCloud.database();
const dbCmd = db.command;
const $ = db.command.aggregate;

// 格式化时间显示
function formatTime(time) {
	try {
		const date = new Date(time);
		return date.toLocaleString('zh-CN', { 
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: true
		});
	} catch (error) {
		console.error('时间格式化错误:', error);
		return '时间格式错误';
	}
}

exports.main = async (event, context) => {
	console.log('接收到的参数:', event);
	
	// 获取客户端参数
	const { cleaner_id, type, page = 1, pageSize = 10 } = event;
	
	// 参数校验
	if (!cleaner_id) {
		return {
			code: 1,
			message: '清扫人员ID不能为空'
		}
	}
	
	// 构建查询条件
	const matchCondition = {
		cleaner_id: cleaner_id
	};
	
	// 如果指定了类型，则添加类型过滤
	if (type === '增加' || type === '扣除') {
		matchCondition.type = type;
	}
	
	console.log('查询条件:', matchCondition);
	
	try {
		// 使用聚合操作来查询数据
		const aggregateResult = await db.collection('cleaner_balance_record')
			.aggregate()
			.match(matchCondition)
			.sort({
				create_time: -1 // 直接使用 create_time 降序排序
			})
			.skip((page - 1) * pageSize)
			.limit(pageSize)
			.lookup({
				from: 'admin',
				localField: 'admin_id',
				foreignField: 'admin_id',
				as: 'admin_info'
			})
			.project({
				_id: 1,
				record_id: 1,
				cleaner_id: 1,
				amount: 1,
				type: 1,
				balance: 1,
				remark: 1,
				create_time: 1,
				admin_id: 1,
				admin_name: $.arrayElemAt(['$admin_info.name', 0])
			})
			.end();
			
		console.log('聚合查询结果 (按时间排序):');
		aggregateResult.data.forEach((item, index) => {
			console.log(`记录 ${index + 1}:`, {
				create_time: item.create_time,
				create_time_format: formatTime(item.create_time),
				record_id: item.record_id || '未设置',
				amount: item.amount,
				type: item.type
			});
		});
			
		// 获取总记录数
		const countResult = await db.collection('cleaner_balance_record')
			.where(matchCondition)
			.count();
			
		const total = countResult.total || 0;
		
		// 处理返回的数据
		const formattedList = aggregateResult.data.map(item => ({
			...item,
			create_time_format: formatTime(item.create_time)
		}));
		
		console.log('最终记录列表 (返回给前端):');
		formattedList.forEach((item, index) => {
			console.log(`记录 ${index + 1}:`, {
				create_time: item.create_time,
				create_time_format: item.create_time_format,
				record_id: item.record_id || '未设置',
				amount: item.amount,
				type: item.type
			});
		});
			
		return {
			code: 0,
			message: '查询成功',
			data: {
				list: formattedList,
				total,
				page,
				pageSize
			}
		};
	} catch (error) {
		console.error('查询出错:', error);
		return {
			code: 1,
			message: '查询失败: ' + error.message
		};
	}
}; 