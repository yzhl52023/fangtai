<template>
  <view class="index-page">
    <!-- 顶部区域 -->
    <view class="header-section">
      <view class="logo-area">
        <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
        <text class="app-title">阿狸满房态管理系统</text>
        <text class="app-subtitle">Aliman Hotel Room Status Management</text>
      </view>
    </view>

    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <text class="avatar-text">管</text>
      </view>
      <view class="user-info">
        <text class="user-name">管理员</text>
        <text class="user-hotel">金康民宿</text>
      </view>
      <view class="user-status">
        <view class="status-dot"></view>
        <text class="status-text">在线</text>
      </view>
    </view>

    <!-- 今日概览 -->
    <view class="overview-section">
      <text class="section-title">今日概览</text>
      <view class="overview-cards">
        <view class="overview-card">
          <text class="card-number">12</text>
          <text class="card-label">待清扫</text>
        </view>
        <view class="overview-card">
          <text class="card-number">5</text>
          <text class="card-label">今日入住</text>
        </view>
        <view class="overview-card">
          <text class="card-number">3</text>
          <text class="card-label">今日退房</text>
        </view>
        <view class="overview-card">
          <text class="card-number">8</text>
          <text class="card-label">空闲房间</text>
        </view>
      </view>
    </view>

    <!-- 快捷功能 -->
    <view class="quick-actions">
      <text class="section-title">快捷功能</text>
      <view class="action-grid">
        <view class="action-item">
          <view class="action-icon icon-room">
            <text class="icon-text">🏠</text>
          </view>
          <text class="action-label">房态管理</text>
        </view>
        <view class="action-item">
          <view class="action-icon icon-order">
            <text class="icon-text">📋</text>
          </view>
          <text class="action-label">订单管理</text>
        </view>
        <view class="action-item">
          <view class="action-icon icon-clean">
            <text class="icon-text">🧹</text>
          </view>
          <text class="action-label">清扫任务</text>
        </view>
        <view class="action-item">
          <view class="action-icon icon-report">
            <text class="icon-text">📊</text>
          </view>
          <text class="action-label">数据报表</text>
        </view>
        <view class="action-item">
          <view class="action-icon icon-lock">
            <text class="icon-text">🔐</text>
          </view>
          <text class="action-label">智能门锁</text>
        </view>
        <view class="action-item">
          <view class="action-icon icon-setting">
            <text class="icon-text">⚙️</text>
          </view>
          <text class="action-label">系统设置</text>
        </view>
      </view>
    </view>

    <!-- 待办事项 -->
    <view class="todo-section">
      <view class="section-header">
        <text class="section-title">待办事项</text>
        <text class="view-all">查看全部 ></text>
      </view>
      <view class="todo-list">
        <view class="todo-item">
          <view class="todo-dot dot-urgent"></view>
          <view class="todo-content">
            <text class="todo-title">301房间待清扫</text>
            <text class="todo-time">预计入住: 14:00</text>
          </view>
          <view class="todo-action">
            <text class="action-btn">处理</text>
          </view>
        </view>
        <view class="todo-item">
          <view class="todo-dot dot-normal"></view>
          <view class="todo-content">
            <text class="todo-title">502房间退房确认</text>
            <text class="todo-time">退房时间: 12:00</text>
          </view>
          <view class="todo-action">
            <text class="action-btn">处理</text>
          </view>
        </view>
        <view class="todo-item">
          <view class="todo-dot dot-info"></view>
          <view class="todo-content">
            <text class="todo-title">新订单待确认</text>
            <text class="todo-time">来源: 美团</text>
          </view>
          <view class="todo-action">
            <text class="action-btn">处理</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部版权 -->
    <view class="footer">
      <text class="footer-text">© 2024 阿狸满房态管理系统</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      // 静态演示数据
    }
  },
}
</script>

<style scoped>
/* 页面整体样式 */
.index-page {
  min-height: 100vh;
  background-color: #f8f9fa;
  padding: 0 16px 24px;
  box-sizing: border-box;
}

/* 顶部区域 */
.header-section {
  padding: 40px 0 24px;
  text-align: center;
}

.logo-area {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo {
  width: 64px;
  height: 64px;
  margin-bottom: 12px;
}

.app-title {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.app-subtitle {
  font-size: 12px;
  color: #7f8c8d;
}

/* 用户信息卡片 */
.user-card {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.user-avatar {
  width: 48px;
  height: 48px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.avatar-text {
  font-size: 18px;
  color: #ffffff;
  font-weight: 600;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 16px;
  color: #ffffff;
  font-weight: 600;
  margin-bottom: 2px;
}

.user-hotel {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.user-status {
  display: flex;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.2);
  padding: 4px 10px;
  border-radius: 12px;
}

.status-dot {
  width: 6px;
  height: 6px;
  background-color: #2ecc71;
  border-radius: 50%;
  margin-right: 4px;
}

.status-text {
  font-size: 12px;
  color: #ffffff;
}

/* 今日概览 */
.overview-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
}

.overview-cards {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.overview-card {
  flex: 1;
  background-color: #ffffff;
  border-radius: 10px;
  padding: 14px 8px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-number {
  font-size: 24px;
  font-weight: 700;
  color: #3498db;
  display: block;
  margin-bottom: 4px;
}

.card-label {
  font-size: 11px;
  color: #7f8c8d;
}

/* 快捷功能 */
.quick-actions {
  margin-bottom: 20px;
}

.action-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.action-item {
  width: calc(33.33% - 8px);
  background-color: #ffffff;
  border-radius: 10px;
  padding: 16px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.action-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.icon-room {
  background-color: #e8f4fd;
}
.icon-order {
  background-color: #fef3e2;
}
.icon-clean {
  background-color: #e8f8f0;
}
.icon-report {
  background-color: #f3e8fd;
}
.icon-lock {
  background-color: #fde8e8;
}
.icon-setting {
  background-color: #e8e8fd;
}

.icon-text {
  font-size: 22px;
}

.action-label {
  font-size: 12px;
  color: #2c3e50;
}

/* 待办事项 */
.todo-section {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.view-all {
  font-size: 13px;
  color: #3498db;
}

.todo-list {
  background-color: #ffffff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 12px;
}

.dot-urgent {
  background-color: #e74c3c;
}
.dot-normal {
  background-color: #f39c12;
}
.dot-info {
  background-color: #3498db;
}

.todo-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.todo-title {
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 2px;
}

.todo-time {
  font-size: 12px;
  color: #7f8c8d;
}

.todo-action {
  margin-left: 12px;
}

.action-btn {
  font-size: 13px;
  color: #3498db;
  padding: 6px 12px;
  background-color: #e8f4fd;
  border-radius: 6px;
}

/* 底部版权 */
.footer {
  text-align: center;
  padding: 20px 0;
}

.footer-text {
  font-size: 12px;
  color: #bdc3c7;
}
</style>
