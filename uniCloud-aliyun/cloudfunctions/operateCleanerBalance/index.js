'use strict';

// 引入数据库
const db = uniCloud.database();
// 引入数据库操作符
const dbCmd = db.command;
// 使用内置方法生成ID
function generateUUID() {
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
		var r = Math.random() * 16 | 0,
			v = c == 'x' ? r : (r & 0x3 | 0x8);
		return v.toString(16);
	});
}

exports.main = async (event, context) => {
	// 获取客户端参数
	const { cleaner_id, admin_id, amount, type, remark } = event;
	
	// 参数校验
	if (!cleaner_id) {
		return {
			code: 1,
			message: '清扫人员ID不能为空'
		};
	}
	
	if (!admin_id) {
		return {
			code: 1,
			message: '管理员ID不能为空'
		};
	}
	
	if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
		return {
			code: 1,
			message: '操作金额必须是大于0的数字'
		};
	}
	
	if (type !== '增加' && type !== '扣除') {
		return {
			code: 1,
			message: '操作类型必须是增加或扣除'
		};
	}
	
	try {
		// 先在事务外部查询清扫人员
		console.log('查询清扫人员，ID:', cleaner_id);
		
		// 查询清扫人员信息
		const cleanerResult = await db.collection('cleaner').where({
			cleaner_id: cleaner_id
		}).get();
		
		console.log('查询结果:', cleanerResult);
		
		// 检查清扫人员是否存在
		if (!cleanerResult.data || cleanerResult.data.length === 0) {
			console.log('清扫人员不存在，返回错误');
			return {
				code: 1,
				message: '清扫人员不存在'
			};
		}
		
		// 获取当前余额
		const cleanerInfo = cleanerResult.data[0];
		const currentBalance = cleanerInfo.balance || 0;
		
		// 计算新余额
		let newBalance = currentBalance;
		if (type === '增加') {
			newBalance = currentBalance + Number(amount);
		} else {
			newBalance = currentBalance - Number(amount);
		}
		
		// 生成记录ID
		const record_id = generateUUID();
		const currentTime = new Date();
		
		// 创建余额变动记录
		await db.collection('cleaner_balance_record').add({
			record_id,
			cleaner_id,
			admin_id,
			amount: Number(amount),
			type,
			remark: remark || '',
			create_time: currentTime
		});
		
		// 更新清扫人员余额
		await db.collection('cleaner').where({
			cleaner_id: cleaner_id
		}).update({
			balance: newBalance
		});
		
		// 返回成功结果
		return {
			code: 0,
			message: '操作成功',
			data: {
				balance: newBalance
			}
		};
	} catch (e) {
		console.error(e);
		return {
			code: 1,
			message: '操作失败：' + e.message
		};
	}
}; 