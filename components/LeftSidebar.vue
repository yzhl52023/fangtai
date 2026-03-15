<template>
  <view class="admin-sidebar">
    <view 
      v-for="(menu, index) in menuList" 
      :key="index" 
      class="menu-item" 
      :class="{ active: activeMenu === menu.id }"
      @click="handleMenuClick(menu.id)"
    >
      <text class="menu-title">{{menu.title}}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'LeftSidebar',
  props: {
    menuList: {
      type: Array,
      default: () => []
    },
    activeMenu: {
      type: String,
      default: 'dashboard'
    }
  },
  methods: {
    // 处理菜单点击
    handleMenuClick(menuId) {
      if (menuId === this.activeMenu) return;
      
      // 查找菜单项及其路径
      const menuItem = this.menuList.find(item => item.id === menuId);
      
      if (menuItem && menuItem.path) {
        // 有定义路径，进行跳转
        uni.redirectTo({
          url: menuItem.path
        });
        
        // 触发事件，通知父组件菜单已切换
        this.$emit('menuSwitch', menuId);
      } else {
        // 暂未实现的功能
        uni.showToast({
          title: `${menuItem ? menuItem.title : menuId}功能待实现`,
          icon: 'none'
        });
      }
    }
  }
}
</script>

<style>
/* 左侧菜单样式 */
.admin-sidebar {
  width: 200px;
  background-color: #001529;
  color: #fff;
  overflow-y: auto;
}

.menu-item {
  padding: 15px 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.menu-item:hover {
  background-color: #1890ff;
}

.menu-item.active {
  background-color: #1890ff;
}

.menu-title {
  font-size: 14px;
}
</style> 