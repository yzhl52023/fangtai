<template>
  <!-- 设置中心通用布局（中文注释） -->
  <view class="container">
    <!-- 顶部导航（中文注释） -->
    <FangtaiNavHeader active="settings" />

    <!-- 主体布局：左侧菜单 + 右侧内容（中文注释） -->
    <view class="layout">
      <!-- 左侧菜单（中文注释） -->
      <view class="sidebar">
        <view 
          :class="['menu-item', currentPage==='system' ? 'active' : '']" 
          @click="goPage('system')"
        >
          系统设置
        </view>
        <view 
          :class="['menu-item', currentPage==='room' ? 'active' : '']" 
          @click="goPage('room')"
        >
          房间管理
        </view>
        <view 
          :class="['menu-item', currentPage==='operater' ? 'active' : '']" 
          @click="goPage('operater')"
        >
          操作员管理
        </view>
        <view 
          :class="['menu-item', currentPage==='logs' ? 'active' : '']" 
          @click="goPage('logs')"
        >
          操作日志
        </view>
      </view>

      <!-- 右侧内容区域（中文注释） -->
      <scroll-view class="main" scroll-y="true">
        <slot></slot>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import FangtaiNavHeader from './FangtaiNavHeader.vue'; // 引入头部导航组件（中文注释）
import { hasLocalResourceCode, hasLocalResource } from '@/utils/permission.js'; // 引入权限工具方法（中文注释）

export default {
  name: 'SettingLayout',
  components: { FangtaiNavHeader },
  
  props: {
    // 当前页面标识：room/system/operater/logs（中文注释）
    currentPage: {
      type: String,
      default: 'system'
    }
  },
  
  data() {
    return {
      canManageOperater: false // 是否有操作员管理权限（中文注释）
    };
  },
  
  created() {
    this.checkPermissions();
  },
  
  methods: {
    // 检查权限（中文注释）
    checkPermissions() {
      try {
        const operaterInfo = uni.getStorageSync('fangtai_operater') || {}; // 当前操作员信息（中文注释）
        const permissions = uni.getStorageSync('fangtai_permissions'); // 本地权限对象（中文注释）
        
        // 调试：打印权限信息（中文注释）
        console.log('[SettingLayout] 权限调试信息:');
        console.log('  操作员信息:', operaterInfo);
        console.log('  权限对象:', permissions);
        console.log('  权限类型:', typeof permissions);
        
        // 统一优先使用资源编码判断（operater_manage），兼容旧版资源ID（A004）（中文注释）
        const byCode = hasLocalResourceCode('operater_manage'); // 通过资源编码判断（中文注释）
        const byId = hasLocalResource('A004'); // 兼容旧数据的资源ID判断（修正为A004）（中文注释）
        
        console.log('  operater_manage (byCode):', byCode);
        console.log('  A004 (byId):', byId);
        
        // 集团管理员或全量权限兜底（中文注释）
        const isAdmin = (permissions === 'all') || !!operaterInfo.is_group_admin; // 是否为管理员（中文注释）
        console.log('  是否管理员:', isAdmin);
        
        this.canManageOperater = !!(byCode || byId || isAdmin); // 赋值最终结果（中文注释）
        console.log('  最终权限结果 canManageOperater:', this.canManageOperater);
      } catch (e) {
        console.error('检查权限失败:', e);
      }
    },
    
    // 页面跳转（中文注释）
    goPage(page) {
      // 无权限弹窗提醒并阻止跳转（中文注释）
      if (page === 'operater' && !this.canManageOperater) {
        try { uni.showModal({ title: '无访问权限', content: '当前账号未被授权访问操作员管理，请联系管理员。', showCancel: false }); } catch (e) {}
        return;
      }
      // 操作日志权限校验（中文注释）
      if (page === 'logs') {
        try {
          const byCodeLogs = hasLocalResourceCode('operater_logs');
          const byIdLogs = hasLocalResource('P009'); // 检查资源ID P009
          const allowLogs = byCodeLogs || byIdLogs;
          
          console.log('[SettingLayout] 操作日志权限检查:');
          console.log('  operater_logs (byCode):', byCodeLogs);
          console.log('  P009 (byId):', byIdLogs);
          console.log('  最终结果 allowLogs:', allowLogs);
          
          if (!allowLogs) {
            uni.showModal({ title: '无访问权限', content: '当前账号未被授权访问操作日志，请联系管理员。', showCancel: false });
            return;
          }
        } catch (e) {
          console.error('操作日志权限检查失败:', e);
        }
      }
      const urlMap = {
        room: '/pages/fangtai/room_manage',
        system: '/pages/fangtai/setting',
        operater: '/pages/fangtai/operater-manage',
        logs: '/pages/fangtai/filter-panel-demo' // 操作日志改为跳转 DEMO 页面（中文注释）
      };
      
      const url = urlMap[page];
      if (url && this.currentPage !== page) {
        uni.redirectTo({ url });
      }
    }
  }
};
</script>

<style scoped>
/* 容器布局（中文注释） */
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.layout {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
}

/* 左侧菜单（中文注释） */
.sidebar {
  width: 220px;
  min-width: 220px;
  background: #fff;
  border-right: 1px solid #e1e5e9;
  padding: 12px;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
}

.menu-item {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
  border-radius: 6px;
  font-size: 14px;
  color: #34495e;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 4px;
}

.menu-item:hover {
  background: #f3f6fa;
  color: #2980b9;
  transform: translateX(2px);
}

.menu-item.active {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: #fff;
  font-weight: 500;
  box-shadow: 0 2px 6px rgba(52, 152, 219, 0.3);
}

/* 无权限时禁用样式（中文注释） */
/* 取消禁用样式：始终允许点击，由逻辑拦截（中文注释） */

/* 右侧内容区（中文注释） */
.main {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>

