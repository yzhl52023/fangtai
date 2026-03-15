'use strict';
const db = uniCloud.database();
const dbCmd = db.command;
const $ = db.command.aggregate;

// 云函数入口函数
exports.main = async (event, context) => {
	// 获取数据库引用
	const db = uniCloud.database();
	const dbCmd = db.command;
	const $ = db.command.aggregate;
	
	// 从参数中获取订单ID
	const { order_id } = event;
	
	console.log('接收到订单ID:', order_id);
	
	if (!order_id) {
		return {
			code: -1,
			message: '缺少订单ID参数'
		};
	}
	
	try {
		// 获取订单信息
		const orderResult = await db.collection('hotel_order')
			.where({
				order_id: order_id
			})
			.get();
		
		console.log('查询订单信息结果:', orderResult);
		
		if (!orderResult.data || orderResult.data.length === 0) {
			return {
				code: -1,
				message: '未找到订单信息'
			};
		}
		
		const orderInfo = orderResult.data[0];
		console.log('订单基本信息:', orderInfo);
		
		// 获取酒店信息以获取区域ID
		const hotelResult = await db.collection('hotel')
			.where({
				hotel_id: orderInfo.hotel_id
			})
			.get();
			
		console.log('查询酒店信息结果:', hotelResult);
		
		if (!hotelResult.data || hotelResult.data.length === 0) {
			return {
				code: -1,
				message: '未找到酒店信息'
			};
		}
		
		const hotelInfo = hotelResult.data[0];
		const area_id = hotelInfo.area_id;
		
		if (!area_id) {
			return {
				code: -1,
				message: '酒店区域ID未设置'
			};
		}
		
		console.log('酒店所在区域ID:', area_id);
		
		// 获取可在指定区域工作的所有清洁人员
		// 查询所有清洁人员记录
		const allCleanersResult = await db.collection('cleaner')
			.aggregate()
			.lookup({
				from: 'person',
				localField: 'person_id',
				foreignField: 'person_id',
				as: 'person_info'
			})
			.unwind({
				path: '$person_info',
				preserveNullAndEmptyArrays: true
			})
			.project({
				cleaner_id: 1,
				account: 1,
				status: 1,
				type: 1,
				area_id: 1,
				name: '$person_info.name',
				phone: '$person_info.phone',
				daily_room_limit: 1,
				priority: 1
			})
			.end();
		
		// 手动过滤包含指定area_id的清洁人员
		const cleanersData = allCleanersResult.data.filter(cleaner => {
			// 检查cleaner的area_id是否包含hotel的area_id
			if (!cleaner.area_id) return false;
			
			// 分割清洁人员的区域ID
			const cleanerAreaIds = cleaner.area_id.split(',').map(id => id.trim());
			
			// 检查是否包含酒店的区域ID
			return cleanerAreaIds.includes(area_id);
		});
		
		console.log('可在指定区域工作的清洁人员数量:', cleanersData.length);
		
		if (!cleanersData || cleanersData.length === 0) {
			return {
				code: 0,
				message: '暂无该区域的清洁人员',
				data: {
					orderInfo: orderInfo,
					cleanerList: []
				}
			};
		}
		
		// 获取清洁人员在当前区域的优先级信息
		const cleanerIds = cleanersData.map(cleaner => cleaner.cleaner_id);
		const areaPriorityResult = await db.collection('cleaner_area_priority')
			.where({
				cleaner_id: dbCmd.in(cleanerIds),
				area_id: area_id
			})
			.get();
		
		console.log('清洁人员区域优先级查询结果:', areaPriorityResult);
		
		// 创建一个映射，用于快速查找清洁人员在特定区域的优先级
		const areaPriorityMap = {};
		if (areaPriorityResult.data && areaPriorityResult.data.length > 0) {
			areaPriorityResult.data.forEach(priority => {
				areaPriorityMap[priority.cleaner_id] = priority.priority;
			});
		}
		
		// 添加区域优先级信息到清洁人员数据中
		cleanersData.forEach(cleaner => {
			cleaner.area_priority = areaPriorityMap[cleaner.cleaner_id] || 0;
		});
		
		// 查询指定日期的所有订单
		console.log('要查询的订单日期:', orderInfo.order_date);
		
		const dailyOrdersResult = await db.collection('hotel_order')
			.where({
				order_date: orderInfo.order_date
			})
			.get();
		
		const dailyOrders = dailyOrdersResult.data;
		console.log(`日期为${orderInfo.order_date}的所有订单数量:`, dailyOrders.length);
		
		// 提取所有订单ID
		const dailyOrderIds = dailyOrders.map(order => order.order_id);
		
		// 获取带有统计数的清洁人员列表
		const quanzhi_list = [];
		
		for (const cleaner of cleanersData) {
			// 查询该清洁人员在指定日期下的所有房间订单数量
			const roomResult = await db.collection('hotel_order_room')
				.where({
					cleaner_id: cleaner.cleaner_id,
					order_id: dbCmd.in(dailyOrderIds)
				})
				.get();
			
			const roomCount = roomResult.data.length;
			console.log(`清洁人员${cleaner.cleaner_id}在${orderInfo.order_date}日期的房间记录数:`, roomCount);
			
			// 如果有记录，显示详细统计
			if (roomCount > 0) {
				// 按订单ID分组统计
				const orderCounts = {};
				roomResult.data.forEach(room => {
					if (!orderCounts[room.order_id]) {
						orderCounts[room.order_id] = 0;
					}
					orderCounts[room.order_id]++;
				});
				console.log(`清洁人员${cleaner.cleaner_id}各订单房间数明细:`, orderCounts);
			}
			
			// 添加接单数
			quanzhi_list.push({
				...cleaner,
				date_limit_num: roomCount
			});
		}
		
		console.log('带有接单统计的清洁人员列表:', quanzhi_list);
		
		// 排序：优先区域优先级，再是全局优先级，当优先级相同时，已接单少的排在前面
		quanzhi_list.sort((a, b) => {
			// 首先按区域优先级排序（高到低）
			if (a.area_priority !== b.area_priority) {
				return b.area_priority - a.area_priority;
			}
			// 其次按全局优先级排序（高到低）
			if (a.priority !== b.priority) {
				return b.priority - a.priority;
			}
			// 最后按已接单数排序（少到多）
			return a.date_limit_num - b.date_limit_num;
		});
		
		return {
			code: 0,
			message: '获取清洁人员接单情况成功',
			data: {
				orderInfo: orderInfo,
				cleanerList: quanzhi_list
			}
		};
	} catch (e) {
		console.error('获取清洁人员接单情况异常:', e);
		return {
			code: -1,
			message: '获取清洁人员接单情况异常: ' + e.message
		};
	}
}; 