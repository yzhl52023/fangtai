// 系统菜单配置
export const menuList = [
  { id: 'dashboard', title: '系统首页', path: '/pages/index/index' },
  { id: 'hotel', title: '酒店管理', path: '/pages/hotel/hotel' },
  { id: 'order', title: '订单管理', path: '/pages/order/order' },
  { id: 'cleaner', title: '清扫人员', path: '/pages/cleaner/cleaner' },
  { id: 'person', title: '人员信息', path: '/pages/person/person' },
  { id: 'area', title: '区域管理', path: '/pages/area/area' },
  { id: 'product', title: '商品任务', path: '/pages/product/product' },
  { id: 'room', title: '房型规格', path: '/pages/room-spec/room-spec' },
  { id: 'announcement', title: '公告管理', path: '/pages/announcement/announcement' }
  // ,{ id: 'system', title: '系统设置', path: '/pages/system/system' }
];

// 默认导出，兼容不同的导入方式
export default {
  menuList
}; 