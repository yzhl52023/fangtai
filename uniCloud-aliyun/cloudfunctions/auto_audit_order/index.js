'use strict';

const db = uniCloud.database()
const dbCmd = db.command
const $ = dbCmd.aggregate

// 工具函数：将时间戳转为北京时间 YYYY-MM-DD 字符串
function getBeijingDateStr(ts) {
	const date = new Date(ts + 8 * 60 * 60 * 1000);
	return date.toISOString().slice(0, 10);
}

// 调试日志函数
function log(message, data = null) {
	const logMessage = data ? `${message}: ${JSON.stringify(data, null, 2)}` : message
	console.log(`[${new Date().toISOString()}] ${logMessage}`)
}

// 时间调试函数
function debugTime(date) {
	if (!date) return null
	try {
		const d = new Date(date)
		return {
			iso: d.toISOString(),
			timestamp: d.getTime(),
			year: d.getFullYear(),
			month: d.getMonth() + 1,
			day: d.getDate(),
			hours: d.getHours(),
			minutes: d.getMinutes(),
			seconds: d.getSeconds()
		}
	} catch (e) {
		return {
			error: 'Invalid date',
			originalValue: date
		}
	}
}

// 生成日志ID
async function generateOrderLogId() {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	const timestamp = now.getTime().toString().slice(-8);
	return `LOG_${year}${month}${day}_${timestamp}_${Math.random().toString(36).substr(2, 4)}`;
}

// 预加载所有基础数据
async function preloadBaseData(areaIds, targetDate) {
	log('开始预加载基础数据...')
	
	// 并行加载所有基础数据
	const [
		cleanerPriorities,
		allCleaners,
		allCleanerPersonInfo,
		allHotelRooms,
		allDailyOrders
	] = await Promise.all([
		// 加载所有区域的清扫人员优先级
		db.collection('cleaner_area_priority')
			.where({
				area_id: dbCmd.in(areaIds)
			})
			.orderBy('priority', 'desc')
			.get(),
		
		// 加载所有可用清扫人员
		db.collection('cleaner')
			.where({
				status: '可接单'
			})
			.get(),
		
		// 加载所有清扫人员的个人信息
		db.collection('cleaner')
			.aggregate()
			.match({
				status: '可接单'
			})
			.lookup({
				from: 'person',
				localField: 'person_id',
				foreignField: 'person_id',
				as: 'person_info'
			})
			.end(),
		
		// 加载所有酒店房间信息
		db.collection('hotel_room').get(),
		
		// 加载当日所有清扫人员的订单统计
		db.collection('hotel_order_room')
			.aggregate()
			.match({
				cleaner_id: dbCmd.neq('')
			})
			.lookup({
				from: 'hotel_order',
				localField: 'order_id',
				foreignField: 'order_id',
				as: 'order_info'
			})
			.match({
				'order_info.order_date_str': targetDate
			})
			.end()
	]);
	
	// 构建缓存数据结构
	const cache = {
		// 按区域分组的清扫人员优先级
		cleanerPriorities: {},
		// 按区域和类型分组的清扫人员
		cleanersByAreaAndType: {},
		// 清扫人员详细信息映射
		cleanerInfoMap: {},
		// 房间信息映射
		roomInfoMap: {},
		// 清扫人员当日订单数统计
		cleanerDailyOrderCount: {}
	};
	
	// 处理清扫人员优先级
	cleanerPriorities.data.forEach(priority => {
		if (!cache.cleanerPriorities[priority.area_id]) {
			cache.cleanerPriorities[priority.area_id] = [];
		}
		cache.cleanerPriorities[priority.area_id].push(priority);
	});
	
	// 处理清扫人员信息
	allCleaners.data.forEach(cleaner => {
		// 检查区域匹配
		const matchedAreas = areaIds.filter(areaId => 
			cleaner.area_id && cleaner.area_id.includes(areaId)
		);
		
		matchedAreas.forEach(areaId => {
			const key = `${areaId}_${cleaner.type}`;
			if (!cache.cleanersByAreaAndType[key]) {
				cache.cleanersByAreaAndType[key] = [];
			}
			cache.cleanersByAreaAndType[key].push(cleaner);
		});
	});
	
	// 处理清扫人员详细信息
	allCleanerPersonInfo.data.forEach(cleaner => {
		cache.cleanerInfoMap[cleaner.cleaner_id] = {
			name: cleaner.person_info[0]?.name || '未知',
			...cleaner
		};
	});
	
	// 处理房间信息
	allHotelRooms.data.forEach(room => {
		cache.roomInfoMap[room.room_id] = room;
	});
	
	// 处理清扫人员当日订单统计
	cache.cleanerDailyOrderCount = {};
	allDailyOrders.data.forEach(orderRoom => {
		const cleanerId = orderRoom.cleaner_id;
		if (cleanerId) {
			cache.cleanerDailyOrderCount[cleanerId] = (cache.cleanerDailyOrderCount[cleanerId] || 0) + 1;
		}
	});
	
	log('基础数据预加载完成', {
		priorities_areas: Object.keys(cache.cleanerPriorities).length,
		cleaner_area_types: Object.keys(cache.cleanersByAreaAndType).length,
		cleaner_info_count: Object.keys(cache.cleanerInfoMap).length,
		room_info_count: Object.keys(cache.roomInfoMap).length,
		daily_order_stats: Object.keys(cache.cleanerDailyOrderCount).length
	});
	
	return cache;
}

// 优化后的清扫人员分配函数
async function assignCleanerOptimized({
	cleanerType,
	areaId,
	orderRoom,
	logData,
	cache
}) {
	log(`尝试分配${cleanerType}清扫人员...`)
	
	// 从缓存获取数据
	const priorities = cache.cleanerPriorities[areaId] || [];
	const cleaners = cache.cleanersByAreaAndType[`${areaId}_${cleanerType}`] || [];
	
	log(`可用${cleanerType}清扫人员查询结果`, {
		count: cleaners.length,
		area_id: areaId,
		cleaner_type: cleanerType
	});
	
	let selectedCleaner = null;
	
	if (cleanerType === '全职') {
		// 按优先级尝试分配全职清扫人员
		for (const priority of priorities) {
			const cleaner = cleaners.find(c => c.cleaner_id === priority.cleaner_id);
			if (!cleaner) {
				continue;
			}
			
			if (canAssignCleaner(cleaner, cache)) {
				selectedCleaner = cleaner;
				break;
			}
		}
		
		// 如果按优先级分配失败，尝试剩余的全职人员
		if (!selectedCleaner) {
			const priorityCleanerIds = new Set(priorities.map(p => p.cleaner_id));
			const remainingCleaners = cleaners.filter(c => !priorityCleanerIds.has(c.cleaner_id));
			
			for (const cleaner of remainingCleaners) {
				if (canAssignCleaner(cleaner, cache)) {
					selectedCleaner = cleaner;
					break;
				}
			}
		}
	} else {
		// 兼职人员按顺序尝试
		for (const cleaner of cleaners) {
			if (canAssignCleaner(cleaner, cache)) {
				selectedCleaner = cleaner;
				break;
			}
		}
	}
	
	if (selectedCleaner) {
		// 更新缓存中的订单统计
		cache.cleanerDailyOrderCount[selectedCleaner.cleaner_id] = 
			(cache.cleanerDailyOrderCount[selectedCleaner.cleaner_id] || 0) + 1;
		
		// 返回分配信息
		const cleanerInfo = cache.cleanerInfoMap[selectedCleaner.cleaner_id];
		const roomInfo = cache.roomInfoMap[orderRoom.hotel_room_id];
		
		logData.success_count++;
		logData.affected_orders.push(orderRoom.room_detail_id);
		
		log('分配成功', {
			cleaner_id: selectedCleaner.cleaner_id,
			room_detail_id: orderRoom.room_detail_id
		});
		
		return {
			cleaner: selectedCleaner,
			cleanerName: cleanerInfo?.name || '未知',
			roomNumber: roomInfo?.room_number || '未知'
		};
	}
	
	log(`${cleanerType}清扫人员分配失败`);
	return null;
}

// 检查清扫人员是否可以接单
function canAssignCleaner(cleaner, cache) {
	const currentOrderCount = cache.cleanerDailyOrderCount[cleaner.cleaner_id] || 0;
	return currentOrderCount < cleaner.daily_room_limit;
}

// 批量处理订单更新
async function batchUpdateOrders(orderUpdates) {
	if (orderUpdates.length === 0) return;
	
	log('开始批量更新订单', { count: orderUpdates.length });
	
	const transaction = await db.startTransaction();
	
	try {
		// 批量更新订单状态
		for (const update of orderUpdates) {
			await transaction.collection('hotel_order')
				.doc(update.orderId)
				.update({
					status: '未完成'
				});
		}
		
		// 批量添加订单日志
		const logPromises = orderUpdates.map(async (update) => {
			const logId = await generateOrderLogId();
			return transaction.collection('hotel_order_logs').add({
				order_logs_id: logId,
				order_id: update.orderNumber,
				action: '确认订单',
				desc: '系统自动审核：订单状态从待确认更新为未完成',
				account_id: 'system',
				account_type: 'admin',
				action_time: Date.now()
			});
		});
		
		await Promise.all(logPromises);
		await transaction.commit();
		
		log('批量更新订单完成');
	} catch (error) {
		await transaction.rollback();
		throw error;
	}
}

// 批量处理房间分配和价格更新
async function batchUpdateRooms(roomUpdates) {
	if (roomUpdates.length === 0) return;
	
	log('开始批量更新房间', { count: roomUpdates.length });
	
	const transaction = await db.startTransaction();
	
	try {
		// 批量更新房间分配和价格
		for (const update of roomUpdates) {
			const updateData = {};
			
			if (update.cleanerId) {
				updateData.cleaner_id = update.cleanerId;
			}
			
			if (update.price !== undefined && update.laborPrice !== undefined) {
				updateData.price = update.price;
				updateData.labor_price = update.laborPrice;
			}
			
			if (Object.keys(updateData).length > 0) {
				await transaction.collection('hotel_order_room')
					.doc(update.roomId)
					.update(updateData);
			}
		}
		
		// 批量添加分配日志
		const logPromises = roomUpdates
			.filter(update => update.cleanerId)
			.map(async (update) => {
				const logId = await generateOrderLogId();
				return transaction.collection('hotel_order_logs').add({
					order_logs_id: logId,
					order_id: update.orderNumber,
					action: '分配保洁',
					desc: `系统自动分配清扫人员：房间${update.roomNumber}分配给清扫人员${update.cleanerName}(ID:${update.cleanerId})`,
					account_id: 'system',
					account_type: 'admin',
					action_time: Date.now()
				});
			});
		
		await Promise.all(logPromises);
		await transaction.commit();
		
		log('批量更新房间完成');
	} catch (error) {
		await transaction.rollback();
		throw error;
	}
}

// 主函数
exports.main = async (event, context) => {
	try {
		log('开始执行自动审核任务')
		
		// 获取当前北京时间的日期字符串
		const todayStr = getBeijingDateStr(Date.now());
		log('使用的目标日期字符串', { todayStr });
		
		// 检查系统设置
		log('正在检查系统设置...')
		const systemSetting = await db.collection('system_settings')
			.where({
				setting_key: 'auto_audit_order'
			})
			.get()
		
		if (!systemSetting.data.length || systemSetting.data[0].setting_value !== 'true') {
			log('自动审核未开启')
			return {
				code: 0,
				message: '自动审核未开启'
			}
		}

		// 查询待确认的订单及相关信息
		log('正在查询待确认订单及相关信息...')
		const ordersWithInfo = await db.collection('hotel_order')
			.aggregate()
			.match({
				status: '待确认',
				order_date_str: todayStr
			})
			.lookup({
				from: 'hotel',
				localField: 'hotel_id',
				foreignField: 'hotel_id',
				as: 'hotel_info'
			})
			.lookup({
				from: 'hotel_order_room',
				localField: 'order_id',
				foreignField: 'order_id',
				as: 'room_info'
			})
			.end()

		log('待确认订单查询结果', {
			count: ordersWithInfo.data.length,
			queryDateStr: todayStr
		})

		if (!ordersWithInfo.data.length) {
			log('没有需要处理的订单')
			return {
				code: 0,
				message: '没有需要处理的订单'
			}
		}

		// 提取所有区域ID
		const areaIds = [...new Set(
			ordersWithInfo.data
				.filter(order => order.hotel_info && order.hotel_info.length > 0)
				.map(order => order.hotel_info[0].area_id)
				.filter(Boolean)
		)];
		
		// 预加载基础数据
		const cache = await preloadBaseData(areaIds, todayStr);
		
		// 并行获取价格信息
		const allProductSpecs = await db.collection('task_product_spec').get();
		const allPriceCalendars = await db.collection('task_product_price_calendar').get();
		
		// 构建价格缓存
		const priceCache = {
			specs: {},
			calendars: {}
		};
		
		allProductSpecs.data.forEach(spec => {
			const key = `${spec.product_id}_${spec.room_spec_id}`;
			priceCache.specs[key] = spec;
		});
		
		const nowTimestamp = Date.now();
		allPriceCalendars.data.forEach(calendar => {
			if (calendar.start_date <= nowTimestamp && calendar.end_date >= nowTimestamp) {
				const key = `${calendar.task_product_id}_${calendar.room_spec_id}`;
				priceCache.calendars[key] = calendar;
			}
		});

		// 初始化日志数据
		const logData = {
			task_time: new Date(),
			task_type: 'auto_confirm',
			status: 'success',
			affected_orders: [],
			success_count: 0,
			error_count: 0
		}

		// 准备批量更新数据
		const orderUpdates = [];
		const roomUpdates = [];
		
		// 处理每个订单
		for (const orderData of ordersWithInfo.data) {
			log('开始处理订单', {
				order_id: orderData.order_id,
				hotel_id: orderData.hotel_id
			});
			
			// 检查酒店信息
			if (!orderData.hotel_info || !orderData.hotel_info.length) {
				log('未找到酒店信息，跳过订单');
				logData.error_count++;
				continue;
			}
			
			const areaId = orderData.hotel_info[0].area_id;
			
			// 添加到订单更新列表
			orderUpdates.push({
				orderId: orderData._id,
				orderNumber: orderData.order_id
			});
			
			// 处理房间分配
			const unassignedRooms = orderData.room_info.filter(room => 
				!room.cleaner_id || room.cleaner_id === ''
			);
			
			for (const room of unassignedRooms) {
				log('开始处理房间', {
					room_detail_id: room.room_detail_id
				});
				
				// 尝试分配清扫人员
				let assignResult = await assignCleanerOptimized({
					cleanerType: '全职',
					areaId,
					orderRoom: room,
					logData,
					cache
				});
				
				if (!assignResult) {
					assignResult = await assignCleanerOptimized({
						cleanerType: '兼职',
						areaId,
						orderRoom: room,
						logData,
						cache
					});
				}
				
				// 获取价格信息
				const roomInfo = cache.roomInfoMap[room.hotel_room_id];
				let price, laborPrice;
				
				if (roomInfo) {
					const specId = roomInfo.spec_id;
					const calendarKey = `${orderData.product_id}_${specId}`;
					const specKey = `${orderData.product_id}_${specId}`;
					
					if (priceCache.calendars[calendarKey]) {
						price = priceCache.calendars[calendarKey].price;
						laborPrice = priceCache.calendars[calendarKey].labor_price;
						log('使用日历价格');
					} else if (priceCache.specs[specKey]) {
						price = priceCache.specs[specKey].price;
						laborPrice = priceCache.specs[specKey].labor_price;
						log('使用默认规格价格');
					}
				}
				
				// 添加到房间更新列表
				const roomUpdate = {
					roomId: room._id,
					orderNumber: orderData.order_id,
					price,
					laborPrice
				};
				
				if (assignResult) {
					roomUpdate.cleanerId = assignResult.cleaner.cleaner_id;
					roomUpdate.cleanerName = assignResult.cleanerName;
					roomUpdate.roomNumber = assignResult.roomNumber;
				} else {
					log('房间未能分配清扫人员', {
						room_detail_id: room.room_detail_id
					});
					logData.error_count++;
					logData.affected_orders.push(room.room_detail_id);
				}
				
				roomUpdates.push(roomUpdate);
			}
		}

		// 批量执行更新操作
		await Promise.all([
			batchUpdateOrders(orderUpdates),
			batchUpdateRooms(roomUpdates)
		]);

		// 记录总体日志
		log('记录任务日志', logData)
		try {
			await db.collection('scheduled_task_logs').add(logData)
		} catch (logError) {
			log('记录日志失败', { error: logError.message })
		}

		log('自动审核完成', {
			success_count: logData.success_count,
			error_count: logData.error_count
		})

		return {
			code: 0,
			message: '自动审核完成',
			data: logData
		}

	} catch (error) {
		// 记录错误日志
		log('任务执行失败', {
			error: error.message,
			stack: error.stack
		})
		
		try {
			await db.collection('scheduled_task_logs')
				.add({
					task_time: new Date(),
					task_type: 'auto_confirm',
					status: 'error',
					affected_orders: [],
					success_count: 0,
					error_count: 0,
					error_message: error.message
				})
		} catch (logError) {
			log('记录错误日志失败', { error: logError.message })
		}

		return {
			code: -1,
			message: error.message
		}
	}
} 