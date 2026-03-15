<template>
  <view class="admin-header">
    <view class="header-left">
      <image class="logo" src="/static/logo.png"></image>
      <text class="system-title">酒店清扫管理系统</text>
    </view>
    <view class="header-right">
      <text class="admin-name">{{adminInfo.name || '管理员'}}</text>
      <button class="logout-btn" @click="handleLogout">退出登录</button>
    </view>
  </view>
</template>

<script>
import { menuList } from '@/config/menu.js'

export default {
  name: 'TopHeader',
  props: {
    adminInfo: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      activeMenu: 'dashboard',
      menuList,
    }
  },
  methods: {
    // 退出登录
    handleLogout() {
      this.$emit('logout');
    }
  }
}
</script>

<style>
/* 顶部导航样式 */
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  background-color: #001529;
  color: #fff;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-left .logo {
  width: 30px;
  height: 30px;
  margin-right: 10px;
}

.system-title {
  font-size: 18px;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
}

.admin-name {
  margin-right: 15px;
  font-size: 14px;
}

.logout-btn {
  background-color: transparent;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  font-size: 12px;
  padding: 0 10px;
  height: 30px;
  line-height: 28px;
}
</style> 