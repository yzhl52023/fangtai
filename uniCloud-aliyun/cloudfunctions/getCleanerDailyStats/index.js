'use strict';
const db = uniCloud.database();
const dbCmd = db.command;
const $ = db.command.aggregate;

exports.main = async (event, context) => {
  const { cleaner_id } = event;
  
  if (!cleaner_id) {
    return {
      success: false,
      message: '清洁工ID不能为空'
    };
  }
  
  try {
    // 获取今天的开始和结束时间
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // 转换为时间戳格式（毫秒）
    const startTimestamp = today.getTime();
    const endTimestamp = tomorrow.getTime();
    
    console.log('统计日期范围:', startTimestamp, '至', endTimestamp);
    console.log('清洁工ID:', cleaner_id);
    
    // 查询各种状态的订单数量
    const pendingRooms = await getStatusRoomCount(cleaner_id,'未完成', '待接单', startTimestamp, endTimestamp);
    const inProgressRooms = await getStatusRoomCount(cleaner_id, '未完成', '待打扫', startTimestamp, endTimestamp);
    const completedRooms = await getStatusRoomCount(cleaner_id, '未完成,已完成', '已打扫', startTimestamp, endTimestamp);
    
    // 计算总数
    const total = pendingRooms + inProgressRooms + completedRooms;
    
    return {
      success: true,
      data: {
        pending: pendingRooms,
        inProgress: inProgressRooms,
        completed: completedRooms,
        total: total
      }
    };
  } catch (e) {
    console.error('获取清洁工今日统计数据失败:', e);
    return {
      success: false,
      message: '获取统计数据失败',
      error: e.message
    };
  }
};

// 辅助函数：获取指定状态的房间数量
async function getStatusRoomCount(cleaner_id, order_status, status, startTimestamp, endTimestamp) {
  const db = uniCloud.database();
  const dbCmd = db.command;
  const $ = db.command.aggregate;
		
  console.log(`开始查询 cleaner_id: ${cleaner_id}, room_status: ${status}, order_status: ${order_status} 的房间`);
  console.log(`时间范围: ${startTimestamp} 至 ${endTimestamp}`);
		
  try {
    // 处理可能包含多个状态的情况
    const orderStatusArray = order_status.split(',');
    
    // 使用聚合操作进行关联查询
    const result = await db.collection('hotel_order_room')
      .aggregate()
      // 根据清洁工ID和房间状态筛选
      .match({
        cleaner_id: cleaner_id,
        status: status
      })
      // 关联hotel_order表
      .lookup({
        from: 'hotel_order',
        localField: 'order_id',
        foreignField: 'order_id',
        as: 'orderInfo'
      })
      // 展开orderInfo数组
      .unwind('$orderInfo')
      // 筛选今天创建的订单和订单状态
      .match({
        'orderInfo.create_time': dbCmd.gte(startTimestamp).and(dbCmd.lt(endTimestamp)),
        'orderInfo.status': dbCmd.in(orderStatusArray)
      })
      // 计数
      .count('total')
      .end();
    
    console.log(`查询结果: ${JSON.stringify(result)}`);
    
    // 如果没有数据，返回0
    if (!result.data || result.data.length === 0) {
      console.log(`没有找到符合条件的数据: cleaner_id=${cleaner_id}, room_status=${status}, order_status=${order_status}`);
      return 0;
    }
    
    return result.data[0].total;
  } catch (error) {
    console.error(`查询出错: ${error}`);
    return 0;
  }
} 