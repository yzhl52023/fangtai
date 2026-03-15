<template>
  <view class="container">
    <!-- 顶部导航栏 -->
    <view class="nav-header">
      <view class="left">
        <text class="hotel-name">金康民宿 - 样式预览</text>
        <view class="tabs">
          <view class="tab-item active">房态</view>
          <view class="tab-item">订单</view>
          <view class="tab-item">清扫</view>
          <view class="tab-item">报表</view>
          <view class="tab-item">设置</view>
        </view>
      </view>
      <view class="right">
        <view class="time-settings">
          <text class="time-label">入住</text>
          <text class="time-value">14:00</text>
          <text class="time-divider">|</text>
          <text class="time-label">退房</text>
          <text class="time-value">12:00</text>
        </view>
        <text class="divider">|</text>
        <text class="operator-name">管理员</text>
        <button class="logout-btn">退出</button>
      </view>
    </view>

    <!-- 主要内容区域 -->
    <view class="main-content">
      <view class="content-wrapper">
        <view class="unified-table">
          <view class="table-content">
            <view class="table-body">
              <!-- 表头行 -->
              <view class="table-row header-row">
                <view class="fixed-columns">
                  <view class="date-selector">
                    <view class="date-picker">
                      <text class="calendar-text">01/07 - 01/12</text>
                      <text class="calendar-icon">▼</text>
                    </view>
                    <view class="nav-buttons">
                      <button class="nav-btn">&lt;</button>
                      <button class="nav-btn">&gt;</button>
                    </view>
                  </view>
                </view>
                <view class="status-columns header-dates">
                  <view class="date-column today">
                    <text class="day">7</text>
                    <text class="week">三</text>
                    <text class="month">1月</text>
                  </view>
                  <view class="date-column">
                    <text class="day">8</text>
                    <text class="week">四</text>
                  </view>
                  <view class="date-column">
                    <text class="day">9</text>
                    <text class="week">五</text>
                  </view>
                  <view class="date-column">
                    <text class="day">10</text>
                    <text class="week">六</text>
                  </view>
                  <view class="date-column">
                    <text class="day">11</text>
                    <text class="week">日</text>
                  </view>
                  <view class="date-column">
                    <text class="day">12</text>
                    <text class="week">一</text>
                  </view>
                </view>
              </view>

              <!-- 房型分组：大床房 -->
              <view class="type-group">
                <view class="type-name-cell">
                  <text class="type-name">大床房</text>
                </view>
                <view class="rooms-list">
                  <!-- 房间 101 -->
                  <view class="table-row">
                    <view class="room-number-container room-clean">
                      <text class="room-number">101</text>
                      <text class="room-status clean">干净</text>
                    </view>
                    <view class="status-columns">
                      <view class="status-cell reserved today">
                        <view class="order-info">
                          <text class="guest-name">张三</text>
                          <text class="order-source">美团</text>
                          <view class="order-badges">
                            <text class="order-label">🌟</text>
                            <text class="pay-type-badge">预付</text>
                          </view>
                        </view>
                      </view>
                      <view class="status-cell reserved"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell occupied">
                        <view class="order-info">
                          <text class="guest-name">李四</text>
                          <text class="order-source">携程</text>
                          <view class="order-badges">
                            <text class="pay-type-badge">到付</text>
                            <text class="arrears-badge">欠</text>
                          </view>
                        </view>
                      </view>
                      <view class="status-cell occupied"></view>
                    </view>
                  </view>

                  <!-- 房间 102 -->
                  <view class="table-row">
                    <view class="room-number-container room-dirty">
                      <text class="room-number">102</text>
                      <text class="room-status dirty">脏房</text>
                    </view>
                    <view class="status-columns">
                      <view class="status-cell checkout today">
                        <view class="order-info">
                          <text class="guest-name">王五</text>
                          <text class="order-source">飞猪</text>
                        </view>
                      </view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell reserved">
                        <view class="order-info">
                          <text class="guest-name">赵六</text>
                          <text class="order-source">直客</text>
                          <view class="order-badges">
                            <text class="order-label">❤️</text>
                          </view>
                        </view>
                      </view>
                      <view class="status-cell reserved"></view>
                      <view class="status-cell reserved"></view>
                    </view>
                  </view>

                  <!-- 房间 103 -->
                  <view class="table-row">
                    <view class="room-number-container">
                      <text class="room-number">103</text>
                    </view>
                    <view class="status-columns">
                      <view class="status-cell maintenance today">
                        <view class="order-info">
                          <text class="guest-name">维修房</text>
                          <text class="order-source">管理员</text>
                        </view>
                      </view>
                      <view class="status-cell maintenance"></view>
                      <view class="status-cell maintenance"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 房型分组：双床房 -->
              <view class="type-group alt">
                <view class="type-name-cell">
                  <text class="type-name">双床房</text>
                </view>
                <view class="rooms-list">
                  <!-- 房间 201 -->
                  <view class="table-row">
                    <view class="room-number-container room-clean">
                      <text class="room-number">201</text>
                      <text class="room-status clean">干净</text>
                    </view>
                    <view class="status-columns">
                      <view class="status-cell empty today"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell occupied">
                        <view class="order-info">
                          <text class="guest-name">孙七</text>
                          <text class="order-source">美团</text>
                        </view>
                      </view>
                      <view class="status-cell occupied"></view>
                      <view class="status-cell checkout">
                        <view class="order-info">
                          <text class="guest-name">周八</text>
                          <text class="order-source">携程</text>
                        </view>
                      </view>
                      <view class="status-cell empty"></view>
                    </view>
                  </view>

                  <!-- 房间 202 -->
                  <view class="table-row">
                    <view class="room-number-container">
                      <text class="room-number">202</text>
                    </view>
                    <view class="status-columns">
                      <view class="status-cell selected today">
                        <text class="check-mark">✓</text>
                      </view>
                      <view class="status-cell selected">
                        <text class="check-mark">✓</text>
                      </view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                      <view class="status-cell empty"></view>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 状态图例 -->
    <view class="legend-bar">
      <view class="legend-item">
        <view class="legend-color reserved"></view>
        <text class="legend-text">待入住</text>
      </view>
      <view class="legend-item">
        <view class="legend-color occupied"></view>
        <text class="legend-text">已入住</text>
      </view>
      <view class="legend-item">
        <view class="legend-color checkout"></view>
        <text class="legend-text">已退房</text>
      </view>
      <view class="legend-item">
        <view class="legend-color maintenance"></view>
        <text class="legend-text">维修房</text>
      </view>
      <view class="legend-item">
        <view class="legend-color selected"></view>
        <text class="legend-text">已选中</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
// ==================== 颜色变量定义 ====================
$bg-page: #f8f9fa;
$bg-card: #ffffff;
$bg-header: #ffffff;

$color-primary: #3498db;
$color-primary-dark: #2980b9;
$color-primary-light: #e8f4fd;

$color-text-primary: #2c3e50;
$color-text-secondary: #7f8c8d;
$color-text-light: #bdc3c7;

$border-color: #e8ecef;
$border-color-light: #f0f0f0;

// 状态颜色
$color-reserved: #27ae60;
$color-reserved-bg: #d5f5e3;
$color-occupied: #e74c3c;
$color-occupied-bg: #fadbd8;
$color-checkout: #3498db;
$color-checkout-bg: #d6eaf8;
$color-maintenance: #95a5a6;
$color-maintenance-bg: #eaeded;

// ==================== 基础容器 ====================
.container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: $bg-page;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

// ==================== 顶部导航栏 ====================
.nav-header {
  height: 48px;
  background-color: $bg-header;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid $border-color;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);

  .left {
    display: flex;
    align-items: center;

    .hotel-name {
      width: 300px;
      font-size: 15px;
      font-weight: 600;
      color: $color-text-primary;
      margin-right: 24px;
    }

    .tabs {
      display: flex;
      align-items: center;

      .tab-item {
        padding: 0 16px;
        height: 48px;
        line-height: 48px;
        font-size: 13px;
        color: $color-text-secondary;
        cursor: pointer;
        position: relative;
        transition: all 0.2s ease;
        border-radius: 4px 4px 0 0;

        &:hover {
          color: $color-primary;
          background-color: $color-primary-light;
        }

        &.active {
          color: $color-primary-dark;
          font-weight: 500;
          background-color: $bg-card;

          &:after {
            content: '';
            position: absolute;
            top: 0;
            left: 20%;
            width: 60%;
            height: 3px;
            background-color: $color-primary;
            border-radius: 0 0 2px 2px;
          }
        }
      }
    }
  }

  .right {
    display: flex;
    align-items: center;

    .time-settings {
      display: flex;
      align-items: center;
      margin-right: 10px;
      padding: 4px 10px;
      background-color: $bg-page;
      border-radius: 6px;
      border: 1px solid $border-color;

      .time-label {
        font-size: 13px;
        color: $color-text-secondary;
        margin-right: 4px;
      }

      .time-value {
        font-size: 13px;
        color: $color-primary;
        font-weight: 500;
        margin-right: 8px;
      }

      .time-divider {
        color: $color-text-light;
        margin: 0 8px;
      }
    }

    .divider {
      margin: 0 10px;
      color: $color-text-light;
    }

    .operator-name {
      font-size: 13px;
      color: $color-text-primary;
      font-weight: 500;
    }

    .logout-btn {
      padding: 6px 14px;
      font-size: 13px;
      color: $color-text-secondary;
      background-color: $bg-card;
      border: 1px solid $border-color;
      border-radius: 6px;
      transition: all 0.2s ease;
      cursor: pointer;
      margin-left: 10px;

      &:hover {
        color: #e74c3c;
        background-color: #fef5f5;
        border-color: #e74c3c;
      }
    }
  }
}

// ==================== 主内容区域 ====================
.main-content {
  flex: 1;
  overflow: hidden;
  padding: 8px;

  .content-wrapper {
    height: 100%;
    width: 100%;
    overflow: hidden;
  }

  .unified-table {
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: $bg-card;
    border-radius: 10px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .table-content {
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .table-body {
        flex: 1;
        overflow: auto;
        padding-bottom: 10px;

        &::-webkit-scrollbar {
          height: 10px;
          width: 10px;
        }

        &::-webkit-scrollbar-thumb {
          background-color: darken($color-primary-light, 15%);
          border-radius: 5px;
          border: 2px solid $bg-page;

          &:hover {
            background-color: $color-primary;
          }
        }

        &::-webkit-scrollbar-track {
          background-color: $bg-page;
          border-radius: 5px;
        }
      }
    }
  }
}

// ==================== 表头行 ====================
.header-row {
  display: flex;
  height: 96px;
  border-bottom: 1px solid $border-color;
  background-color: $bg-card;
  position: sticky;
  top: 0;
  z-index: 20;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  .fixed-columns {
    display: flex;
    flex-shrink: 0;
    width: 205px;
    border-right: 1px solid $border-color;
    background-color: $bg-card;
    position: sticky;
    left: 0;
    z-index: 5;

    .date-selector {
      height: 100%;
      display: flex;
      flex-direction: column;
      background-color: $bg-card;
      margin-left: 14px;
      width: 180px;
      border-radius: 8px;
      border: 1px solid $border-color;

      .date-picker {
        flex: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 12px;
        cursor: pointer;
        border-bottom: 1px solid $border-color-light;
        border-radius: 8px 8px 0 0;

        .calendar-text {
          font-size: 14px;
          color: $color-text-primary;
          font-weight: 500;
        }

        .calendar-icon {
          font-size: 12px;
          color: $color-text-secondary;
          margin-left: 4px;
        }

        &:hover {
          background-color: $color-primary-light;
          .calendar-text,
          .calendar-icon {
            color: $color-primary;
          }
        }
      }

      .nav-buttons {
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 0 12px;
        background-color: $bg-page;
        border-radius: 0 0 8px 8px;

        .nav-btn {
          padding: 0 14px;
          height: 28px;
          line-height: 26px;
          font-size: 12px;
          color: $color-text-secondary;
          cursor: pointer;
          border: 1px solid $border-color;
          border-radius: 6px;
          background-color: $bg-card;
          transition: all 0.2s ease;
          font-weight: 500;

          &:hover {
            color: $color-primary;
            border-color: $color-primary;
            background-color: $color-primary-light;
          }
        }
      }
    }
  }

  .header-dates {
    display: flex;
  }
}

// ==================== 日期列样式 ====================
.status-columns {
  display: flex;
  flex-shrink: 0;

  .date-column {
    text-align: center;
    padding: 8px 2px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 90px;
    flex: none;
    box-sizing: border-box;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: $color-primary-light;
    }

    &.today {
      background-color: $color-primary;

      .day,
      .week,
      .month {
        color: #ffffff;
      }
    }

    .day {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      color: $color-text-primary;
    }

    .week {
      font-size: 12px;
      color: $color-text-secondary;
      line-height: 1.4;
      margin-top: 2px;
      font-weight: 500;
    }

    .month {
      font-size: 12px;
      color: $color-text-secondary;
      line-height: 1.4;
      margin-top: 2px;
      font-weight: 500;
    }
  }
}

// ==================== 房型分组 ====================
.type-group {
  display: flex;
  border-bottom: 1px solid $border-color;

  &.alt {
    background-color: rgba($bg-page, 0.5);
  }

  .type-name-cell {
    width: 44px;
    min-width: 44px;
    flex: none;
    position: sticky;
    left: 0;
    z-index: 15;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: $bg-page;
    border-right: 1px solid $border-color;

    .type-name {
      writing-mode: vertical-rl;
      text-orientation: upright;
      text-align: center;
      font-size: 13px;
      letter-spacing: 2px;
      font-weight: 600;
      color: $color-text-primary;
    }
  }

  .rooms-list {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}

// ==================== 房间行样式 ====================
.table-row {
  display: flex;
  height: 64px;
  border-bottom: 1px solid $border-color-light;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: rgba($color-primary, 0.02);
  }
}

// ==================== 房间号容器 ====================
.room-number-container {
  width: 160px;
  min-width: 160px;
  flex: none;
  position: sticky;
  left: 44px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: $bg-card;
  border-right: 1px solid $border-color;
  cursor: pointer;
  transition: all 0.2s ease;

  &.room-clean {
    background-color: lighten($color-reserved-bg, 3%);
    border-right: 2px solid $color-reserved;

    &:hover {
      background-color: $color-reserved-bg;
    }
  }

  &.room-dirty {
    background-color: lighten($color-occupied-bg, 3%);
    border-right: 2px solid $color-occupied;

    &:hover {
      background-color: $color-occupied-bg;
    }
  }

  &:hover {
    background-color: $color-primary-light;
  }

  .room-number {
    font-size: 14px;
    color: $color-text-primary;
    font-weight: 600;
  }

  .room-status {
    font-size: 10px;
    padding: 2px 8px;
    border-radius: 10px;
    margin-top: 2px;
    font-weight: 500;

    &.clean {
      background-color: $color-reserved;
      color: white;
    }

    &.dirty {
      background-color: $color-occupied;
      color: white;
    }
  }
}

// ==================== 状态单元格样式 ====================
.status-cell {
  width: 90px;
  flex: none;
  box-sizing: border-box;
  border-right: 1px solid $border-color-light;
  padding: 4px;
  cursor: pointer;
  position: relative;
  z-index: 2;
  transition: all 0.2s ease;

  &.today {
    background-color: rgba($color-primary, 0.04);
  }

  &.empty {
    background-color: $bg-card;

    &:hover {
      background-color: $color-primary-light;
    }
  }

  &.reserved {
    background-color: $color-reserved-bg;
    border-left: 3px solid $color-reserved;
    color: darken($color-reserved, 10%);

    &:hover {
      background-color: darken($color-reserved-bg, 5%);
    }
  }

  &.occupied {
    background-color: $color-occupied-bg;
    border-left: 3px solid $color-occupied;
    color: darken($color-occupied, 10%);

    &:hover {
      background-color: darken($color-occupied-bg, 5%);
    }
  }

  &.checkout {
    background-color: $color-checkout-bg;
    border-left: 3px solid $color-checkout;
    color: darken($color-checkout, 10%);

    &:hover {
      background-color: darken($color-checkout-bg, 5%);
    }
  }

  &.maintenance {
    background-color: $color-maintenance-bg;
    border-left: 3px solid $color-maintenance;
    color: darken($color-maintenance, 20%);

    &:hover {
      background-color: darken($color-maintenance-bg, 5%);
    }
  }

  &.selected {
    background-color: rgba($color-primary, 0.15);
    border: 2px solid $color-primary;
    box-shadow: 0 0 0 2px rgba($color-primary, 0.2);

    .check-mark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 24px;
      color: $color-primary;
      font-weight: bold;
    }
  }
}

// ==================== 订单信息样式 ====================
.order-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  height: 100%;
  font-size: 12px;
  padding-left: 8px;
  padding-right: 4px;
  overflow: hidden;

  .guest-name {
    font-weight: 600;
    margin-bottom: 2px;
    text-align: left;
    width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: $color-text-primary;
  }

  .order-source {
    font-size: 11px;
    opacity: 0.85;
    font-weight: 500;
    margin-bottom: 2px;
    text-align: left;
    width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: $color-text-secondary;
  }

  .order-badges {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 4px;
    margin-top: 2px;
    width: 100%;

    .order-label {
      font-size: 14px;
      line-height: 1;
    }

    .pay-type-badge {
      font-size: 10px;
      font-weight: 600;
      color: $color-text-secondary;
      background-color: rgba(0, 0, 0, 0.08);
      padding: 1px 4px;
      border-radius: 3px;
      line-height: 1.2;
    }

    .arrears-badge {
      font-size: 9px;
      font-weight: 700;
      color: #ffffff;
      background-color: $color-occupied;
      padding: 1px 4px;
      border-radius: 3px;
      line-height: 1.2;
    }
  }
}

// ==================== 状态图例 ====================
.legend-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 12px 16px;
  background-color: $bg-card;
  border-top: 1px solid $border-color;

  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;

    .legend-color {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      border-left: 3px solid;

      &.reserved {
        background-color: $color-reserved-bg;
        border-left-color: $color-reserved;
      }

      &.occupied {
        background-color: $color-occupied-bg;
        border-left-color: $color-occupied;
      }

      &.checkout {
        background-color: $color-checkout-bg;
        border-left-color: $color-checkout;
      }

      &.maintenance {
        background-color: $color-maintenance-bg;
        border-left-color: $color-maintenance;
      }

      &.selected {
        background-color: rgba($color-primary, 0.15);
        border: 2px solid $color-primary;
        border-left-width: 2px;
      }
    }

    .legend-text {
      font-size: 12px;
      color: $color-text-secondary;
    }
  }
}
</style>
