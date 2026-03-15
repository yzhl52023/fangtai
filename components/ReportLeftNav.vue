<template>
  <!-- 左侧导航组件根元素（中文注释） -->
  <view class="sidebar"> <!-- 统一使用与原页面相同的 class，保证样式一致（中文注释） -->
    <!-- 财务报表分组标题（中文注释） -->
    <text class="side-title">财务报表</text>
    <!-- 财务报表按钮分组（中文注释） -->
    <view class="side-group">
      <!-- 订单收支按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'order_finance' ? 'active' : '']" @click="goOrderFinance">订单收支</view>
      <!-- 记账本按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'account_book' ? 'active' : '']" @click="goAccountBook">记账本</view>
    </view>

    <!-- 运营报表分组标题（中文注释） -->
    <text class="side-title">运营报表</text>
    <!-- 运营报表按钮分组（中文注释） -->
    <view class="side-group">
      <!-- 运营数据（总览）按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'operation_index' ? 'active' : '']" @click="goOperationIndex">运营数据</view>
      <!-- 客房销售按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'room' ? 'active' : '']" @click="goRoomSales">客房销售</view>
      <!-- 出租率统计按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'chuzulv' ? 'active' : '']" @click="goChuzulv">出租率统计</view>
      <!-- 客源统计按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'cfrom' ? 'active' : '']" @click="goCfrom">客源统计</view>
    </view>

    <!-- 清扫报表分组标题（中文注释） -->
    <text class="side-title">清扫报表</text>
    <!-- 清扫报表按钮分组（中文注释） -->
    <view class="side-group">
      <!-- 清扫统计按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'clean_statistics' ? 'active' : '']" @click="goCleanStatistics">清扫统计</view>
      <!-- 人员绩效按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'staff_performance' ? 'active' : '']" @click="goStaffPerformance">人员绩效</view>
      <!-- 定价分析按钮（中文注释） -->
      <view :class="['side-btn', activeKey === 'pricing_analysis' ? 'active' : '']" @click="goPricingAnalysis">定价分析</view>
    </view>
  </view>
  
</template>

<script>
export default {
  // 组件名称（中文注释）
  name: 'ReportLeftNav',
  // 接收外部传入的激活键值（中文注释）
  props: {
    // activeKey：当前激活的导航项，可选：order_finance/account_book/operation_index/room/chuzulv/cfrom（中文注释）
    active: { type: String, default: 'operation_index' }
  },
  computed: {
    // 规范化激活键，空值时回退到 operation_index（中文注释）
    activeKey() { return this.active && this.active.length ? this.active : 'operation_index' }
  },
  methods: {
    // 跳转到财务-订单收支（中文注释）
    goOrderFinance() { uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index?report=order_finance' }) },
    // 跳转到财务-记账本（中文注释）
    goAccountBook() { uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index?report=account_book' }) },
    // 跳转到运营-总览（中文注释）
    goOperationIndex() { uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index' }) },
    // 跳转到运营-客房销售（中文注释）
    goRoomSales() { uni.redirectTo({ url: '/pages/fangtai/fangtai-report-room' }) },
    // 跳转到运营-出租率统计（中文注释）
    goChuzulv() { uni.redirectTo({ url: '/pages/fangtai/fangtai-report-chuzulv' }) },
    // 跳转到运营-客源统计（中文注释）
    goCfrom() { uni.redirectTo({ url: '/pages/fangtai/fangtai-report-cfrom' }) },
    // 跳转到清扫-清扫统计报表（中文注释）
    goCleanStatistics() { uni.redirectTo({ url: '/pages/fangtai/report-clean-statistics' }) },
    // 跳转到清扫-人员绩效报表（中文注释）
    goStaffPerformance() { uni.redirectTo({ url: '/pages/fangtai/report-staff-performance' }) },
    // 跳转到清扫-定价分析报表（中文注释）
    goPricingAnalysis() { uni.redirectTo({ url: '/pages/fangtai/report-pricing-analysis' }) }
  }
}
</script>

<style scoped>
/* 侧边栏容器样式（中文注释） */
.sidebar { 
  width: 220px; 
  min-width: 220px; 
  background: #fffacd !important; /* 临时黄色背景，方便调试 */
  border-right: 3px solid #ff0000 !important; /* 临时红色边框，方便调试 */
  padding: 14px 10px; 
  box-sizing: border-box; 
  overflow-y: auto; 
  height: 100%;
}
/* 分组标题样式（中文注释） */
.side-title { display: block; color: #2c3e50; font-weight: 600; font-size: 13px; margin: 8px 0; }
/* 分组容器样式（中文注释） */
.side-group { display: grid; grid-row-gap: 8px; margin: 10px 0 16px; }
/* 按钮样式（中文注释） */
.side-btn { height: 36px; line-height: 36px; font-size: 13px; color: #5a6c7d; border: 1px solid #e1e5e9; border-radius: 6px; text-align: center; background: #fff; cursor: pointer; transition: all .2s ease; }
/* 按钮悬浮样式（中文注释） */
.side-btn:hover { color: #2980b9; border-color: #cfe1f5; background: #f5faff; }
/* 按钮激活样式（中文注释） */
.side-btn.active { color: #fff; background: #3498db; border-color: #3498db; font-weight: 500; }
</style>



