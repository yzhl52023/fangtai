<template>
  <!-- 清扫左侧菜单：清扫管理 + 清扫报表 -->
  <view class="menu-root"> <!-- 根容器 -->
    <!-- 清扫管理分组 -->
    <text class="menu-title">清扫管理</text>
    <view class="menu-group">
      <view :class="['menu-item', active==='tasks' ? 'active' : '']" @click="goTasks">清扫任务</view> <!-- 清扫任务 -->
      <view :class="['menu-item', active==='cleaners' ? 'active' : '']" @click="goCleaners">清扫人员</view> <!-- 清扫人员 -->
      <view :class="['menu-item', active==='pricing' ? 'active' : '']" @click="goPricing">房型定价</view> <!-- 房型定价 -->
    </view>
    
     
  </view>
</template>

<script>
export default { // 导出组件
  name: 'CleanNavMenu', // 组件名
  props: { // 属性
    active: { type: String, default: 'tasks' } // 当前激活：tasks/cleaners
  },
  methods: { // 方法
    goTasks() { // 跳清扫任务
      uni.redirectTo({ url: '/pages/fangtai/fangtai-clean-index' }) // 跳转
    },
    goCleaners() { // 跳清扫人员
      uni.redirectTo({ url: '/pages/fangtai/fangtai-cleaner-lst' }) // 跳转
    },
    goPricing() { // 跳房型定价
      uni.redirectTo({ url: '/pages/fangtai/cleaner-task-room-price' }) // 跳转
    },
    goCleanStat() { // 跳清扫统计报表
      uni.redirectTo({ url: '/pages/fangtai/report-clean-statistics' }) // 跳转
    },
    goStaffPerf() { // 跳人员绩效报表
      uni.redirectTo({ url: '/pages/fangtai/report-staff-performance' }) // 跳转
    },
    goPricingAnalysis() { // 跳定价分析报表
      uni.redirectTo({ url: '/pages/fangtai/report-pricing-analysis' }) // 跳转
    }
  }
}
</script>

<style scoped>
/* 与 SettingLayout.vue 左侧菜单样式保持一致（中文注释） */
.menu-root { width: 220px; min-width: 220px; background: #fff; border-right: 1px solid #e1e5e9; padding: 12px; height: 100%; overflow-y: auto; box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05); }
.menu-title { display: block; color: #2c3e50; font-weight: 600; font-size: 13px; margin: 12px 0 8px; }
.menu-group { margin-bottom: 16px; }
.menu-item { height: 36px; line-height: 36px; padding: 0 12px; border-radius: 6px; font-size: 14px; color: #34495e; cursor: pointer; transition: all 0.3s ease; margin-bottom: 4px; }
.menu-item:hover { background: #f3f6fa; color: #2980b9; transform: translateX(2px); }
.menu-item.active { background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: #fff; font-weight: 500; box-shadow: 0 2px 6px rgba(52, 152, 219, 0.3); }
</style>



