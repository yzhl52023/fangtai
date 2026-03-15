<template>
  <view class="detail-container"> <!-- 详情容器（中文注释） -->
    <view class="detail-header"> <!-- 顶部标题区域（中文注释） -->
      <text class="title">订单详情</text> <!-- 标题文本（中文注释） -->
      <view class="spacer" /> <!-- 占位拉伸（中文注释） -->
      <button v-if="canRollback" class="rollback-btn" @click="showRollbackModal">回滚状态</button> <!-- 回滚按钮（中文注释） -->
      <button class="close-btn" @click="handleClose">关闭</button> <!-- 关闭按钮（中文注释） -->
    </view>

    <!-- Tab 切换（参考 order-detail.vue，中文注释） -->
    <view class="tabs">
      <view :class="['tab', currentTab===0?'active':'']" @click="switchTab(0)">订单详情</view>
      <view :class="['tab', currentTab===1?'active':'']" @click="switchTab(1)">操作日志</view>
    </view>

    <scroll-view scroll-y class="detail-body" v-show="currentTab===0"> <!-- 详情页签（中文注释） -->
      <view v-if="loading" class="state">加载中...</view>
      <view v-else-if="!order || !order.order_id" class="state">暂无数据</view>
      <view v-else class="section">
        <view class="row"><text class="label">订单号</text><text class="val">{{ order.order_id }}</text></view>
        <view class="row"><text class="label">订单状态</text><text class="val">{{ order.status }}</text></view>
        <view class="row"><text class="label">酒店名称</text><text class="val">{{ order.hotel_info && order.hotel_info.name || '' }}</text></view>
        <view class="row"><text class="label">所属区域</text><text class="val">{{ order.area_info && order.area_info.name || '' }}</text></view>
        <view class="row"><text class="label">商品名称</text><text class="val">{{ order.product_info && order.product_info.product_name || '' }}</text></view>
        <view class="row"><text class="label">用工总价</text><text class="val">{{ formatMoney(order.total_labor_price) }}</text></view>
        <view class="row"><text class="label">下单日期</text><text class="val">{{ formatDate(order.create_time) }}</text></view>
        <view class="row"><text class="label">订单日期</text><text class="val">{{ formatDate(order.order_date) }}</text></view>
        <view class="row"><text class="label">完成时间</text><text class="val">{{ formatDate(order.complete_time) }}</text></view>
        <view class="row"><text class="label">取消时间</text><text class="val">{{ formatDate(order.cancel_time) }}</text></view>
        <view class="row"><text class="label">备注</text><text class="val">{{ order.remark || '-' }}</text></view>
      </view>
    </scroll-view>

    <!-- 操作日志页签（中文注释） -->
    <scroll-view scroll-y class="detail-body" v-show="currentTab===1">
      <view v-if="logsLoading" class="state">加载日志...</view>
      <view v-else-if="!orderLogs.length" class="state">暂无操作日志</view>
      <view v-else class="logs">
        <view class="log-item" v-for="(log, idx) in orderLogs" :key="log.order_logs_id || idx">
          <view class="log-head">
            <text class="log-action">{{ log.action }}</text>
            <text class="log-time">{{ formatDate(log.action_time) }}</text>
          </view>
          <view class="log-desc">{{ log.desc }}</view>
        </view>
      </view>
    </scroll-view>

    <!-- 回滚状态弹窗（中文注释） -->
    <view class="modal" v-if="showRollback">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">回滚订单状态</text>
          <text class="modal-close" @click="closeRollbackModal">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">当前状态:</text>
            <text class="current-status">{{ order && order.status || '' }}</text>
          </view>
          <view class="form-item">
            <text class="form-label">选择回滚状态:</text>
            <view class="chip-row">
              <view 
                v-for="s in statusOptions" 
                :key="'chip_'+s" 
                :class="['status-chip', selectedStatus===s?'selected':'']" 
                @click.stop="chooseStatus(s)" @tap.stop="chooseStatus(s)">
                {{ s }}
              </view>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="cancel-btn" @click="closeRollbackModal">取消</button>
          <button class="confirm-btn" :disabled="!selectedStatus" @click="confirmRollback">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import UniDataSelect from '@/uni_modules/uni-data-select/components/uni-data-select/uni-data-select.vue'
export default { // 导出组件（中文注释）
  name: 'CleanerOrderDetail', // 组件名（中文注释）
  components: { UniDataSelect },
  props: { // 接收参数（中文注释）
    isModal: { type: Boolean, default: false }, // 是否为弹窗内使用（中文注释）
    orderIdProp: { type: String, default: '' } // 订单ID（中文注释）
  },
  data() { // 本地数据（中文注释）
    return { loading: false, order: null, currentTab: 0, logsLoading: false, orderLogs: [], showRollback: false, statusOptions: ['待确认','未完成','已完成','已取消'], statusIndex: -1, selectedStatus: '', showStatusDropdown: false } // 加载与日志状态（中文注释）
  },
  watch: { // 监听属性变化（中文注释）
    orderIdProp: { immediate: true, handler(val) { // 订单ID变化时加载（中文注释）
      if (val) { this.fetchDetail(val); if (this.currentTab === 1) this.loadLogs(val) } // 调用加载（中文注释）
    }}
  },
  computed: { // 计算属性（中文注释）
    canRollback() { // 是否显示回滚（中文注释）
      try {
        const op = uni.getStorageSync('fangtai_operater') || {}
        return !!op && !!op.operater_id
      } catch(e) { return false }
    },
    statusSelectData() { // 将状态映射为 uni-data-select 所需结构（中文注释）
      return this.statusOptions.map(s => ({ value: s, text: s }))
    }
  },
  methods: { // 方法集合（中文注释）
    switchTab(tab) { // 切换页签（中文注释）
      this.currentTab = tab
      if (tab === 1) { this.loadLogs(this.orderIdProp) }
    },
    handleClose() { // 关闭并让父级刷新（中文注释）
      this.$emit('close')
    },
    async fetchDetail(orderId) { // 加载详情（中文注释）
      try { // 捕获异常（中文注释）
        this.loading = true // 标记加载（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取当前酒店（中文注释）
        if (!hotel || !hotel.hotel_id) { // 缺少酒店（中文注释）
          uni.showToast({ title: '未获取到酒店信息，请重新登录', icon: 'none' }) // 提示（中文注释）
          this.loading = false
          return
        }
        const { result } = await uniCloud.callFunction({ // 调用云函数（中文注释）
          name: 'fangtai_cleaner_manage', // 云函数名（中文注释）
          data: { action: 'order_get_detail', hotel_id: hotel.hotel_id, order_id: orderId } // 动作与参数（中文注释）
        })
        if (result && result.code === 0) { // 成功（中文注释）
          this.order = result.data || null // 赋值（中文注释）
        } else { // 失败（中文注释）
          this.order = null // 清空（中文注释）
          uni.showToast({ title: result && result.message || '加载失败', icon: 'none' }) // 提示（中文注释）
        }
      } catch (e) { // 异常（中文注释）
        this.order = null // 清空（中文注释）
        uni.showToast({ title: '加载失败', icon: 'none' }) // 提示（中文注释）
      } finally { // 收尾（中文注释）
        this.loading = false // 结束加载（中文注释）
      }
    },
    async loadLogs(orderId) { // 加载操作日志（中文注释）
      if (!orderId) return
      try {
        this.logsLoading = true
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: { action: 'order_get_logs', hotel_id: hotel.hotel_id || '', order_id: orderId }
        })
        if (result && result.code === 0) {
          this.orderLogs = Array.isArray(result.data) ? result.data : []
        } else {
          this.orderLogs = []
        }
      } catch(e) { this.orderLogs = [] } finally { this.logsLoading = false }
    },
    // 回滚弹窗控制（中文注释）
    showRollbackModal() { this.showRollback = true; this.statusIndex = -1; this.selectedStatus = '' },
    closeRollbackModal() { this.showRollback = false; this.statusIndex = -1; this.selectedStatus = '' },
    handleStatusChange(e) { this.statusIndex = e.detail.value; this.selectedStatus = this.statusOptions[this.statusIndex] || '' },
    onStatusSelectChange(val) { this.selectedStatus = val },
    toggleStatusDropdown() { this.showStatusDropdown = !this.showStatusDropdown },
    chooseStatus(s) { this.selectedStatus = s; this.showStatusDropdown = false },
    async confirmRollback() { // 确认回滚（中文注释）
      if (!this.selectedStatus || !this.orderIdProp) { uni.showToast({ title: '请选择状态', icon: 'none' }); return }
      try {
        uni.showLoading({ title: '处理中...' })
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const operater = uni.getStorageSync('fangtai_operater') || {}
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: { action: 'order_rollback_status', hotel_id: hotel.hotel_id || '', order_id: this.orderIdProp, rollback_status: this.selectedStatus, account_id: operater.operater_id || '', account_type: 'operater' }
        })
        if (result && result.code === 0) {
          uni.showToast({ title: '状态回滚成功', icon: 'success' })
          this.closeRollbackModal()
          await this.fetchDetail(this.orderIdProp)
          if (this.currentTab === 1) await this.loadLogs(this.orderIdProp)
          try { this.$emit('needRefresh', { fromPage: 'order-list', action: 'edit_order' }) } catch(e) {}
        } else {
          throw new Error((result && result.message) || '操作失败')
        }
      } catch(e) {
        uni.showToast({ title: e.message || '操作失败', icon: 'none' })
      } finally { uni.hideLoading() }
    },
    formatDate(ts) { // 简单格式化日期（中文注释）
      if (!ts) return '' // 空值（中文注释）
      try { // 捕获（中文注释）
        const t = typeof ts === 'number' ? ts : (new Date(ts)).getTime() // 统一毫秒（中文注释）
        if (!t || isNaN(t)) return '' // 无效（中文注释）
        const d = new Date(t) // 对象（中文注释）
        const y = d.getFullYear() // 年（中文注释）
        const m = String(d.getMonth()+1).padStart(2,'0') // 月（中文注释）
        const day = String(d.getDate()).padStart(2,'0') // 日（中文注释）
        const hh = String(d.getHours()).padStart(2,'0') // 时（中文注释）
        const mm = String(d.getMinutes()).padStart(2,'0') // 分（中文注释）
        const ss = String(d.getSeconds()).padStart(2,'0') // 秒（中文注释）
        return `${y}-${m}-${day} ${hh}:${mm}:${ss}` // 输出（中文注释）
      } catch(e) { return '' } // 异常返回空（中文注释）
    },
    formatMoney(v) { // 金额格式化（中文注释）
      const n = Number(v) // 转数值（中文注释）
      if (!isFinite(n)) return '0.00' // 非数字（中文注释）
      return n.toFixed(2) // 两位小数（中文注释）
    }
  }
}
</script>

<style scoped>
.detail-container { display: flex; flex-direction: column; width: 100%; height: 100%; background: #fff; } /* 容器 */
.detail-header { display: flex; align-items: center; padding: 10px 12px; border-bottom: 1px solid #e8ecef; }
.title { font-size: 14px; font-weight: 600; color: #2c3e50; }
.spacer { flex: 1; }
.close-btn { height: 28px; line-height: 28px; padding: 0 12px; font-size: 12px; border: 1px solid #d5dbdb; background: #fff; border-radius: 4px; }
.rollback-btn { height: 28px; line-height: 28px; padding: 0 12px; font-size: 12px; border: 1px solid #dcdfe6; background: #fff; border-radius: 4px; margin-right: 8px; }
.detail-body { flex: 1; overflow: auto; padding: 12px; }
.state { padding: 24px; text-align: center; color: #7f8c8d; font-size: 12px; }
.section { display: grid; grid-template-columns: 120px 1fr; grid-row-gap: 8px; grid-column-gap: 10px; }
.row { display: contents; }
.label { color: #5a6c7d; font-size: 12px; text-align: right; padding-right: 6px; }
.val { color: #2c3e50; font-size: 12px; }
.tabs { display: flex; border-bottom: 1px solid #e8ecef; background: #fafafa; width: calc(100% - 5px); margin: 0 auto; }
.tab { padding: 8px 12px; cursor: pointer; font-size: 12px; color: #5a6c7d; }
.tab.active { color: #2980b9; border-bottom: 2px solid #2980b9; }
.logs { padding: 8px 0; display: flex; flex-direction: column; gap: 10px; }
.log-item { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 10px; width: 66.6667%; align-self: flex-start; }
.log-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.log-action { font-size: 12px; color: #2d8cf0; font-weight: 600; }
.log-time { font-size: 12px; color: #95a5a6; }
.log-desc { font-size: 12px; color: #2c3e50; }

/* 弹窗样式（中文注释） */
.modal { position: fixed; left: 0; top: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.modal-content { width: 460px; max-width: 95vw; background: #fff; border-radius: 8px; overflow: hidden; }
.modal-header { padding: 12px 14px; border-bottom: 1px solid #e8ecef; display: flex; align-items: center; justify-content: space-between; }
.modal-title { font-size: 14px; color: #2c3e50; font-weight: 600; }
.modal-close { font-size: 18px; color: #7f8c8d; cursor: pointer; padding: 0 6px; }
.modal-body { padding: 14px; }
.form-item { margin-bottom: 10px; }
.form-item { position: relative; }
.form-label { display: block; margin-bottom: 6px; color: #5a6c7d; font-size: 12px; }
.current-status { display: inline-block; padding: 2px 8px; background: #f5f7fa; border: 1px solid #e8ecef; border-radius: 4px; font-size: 12px; color: #2c3e50; }
.picker-value { height: 32px; line-height: 32px; border: 1px solid #dcdfe6; border-radius: 4px; padding: 0 10px; }
.modal-footer { padding: 12px 14px; border-top: 1px solid #e8ecef; display: flex; justify-content: flex-end; gap: 10px; }
.cancel-btn { height: 30px; padding: 0 14px; border: 1px solid #dcdfe6; background: #fff; border-radius: 4px; font-size: 12px; color: #606266; }
.confirm-btn { height: 30px; padding: 0 14px; border: 1px solid #3498db; background: #3498db; border-radius: 4px; color: #fff; font-size: 12px; }
.confirm-btn:disabled { opacity: .6; cursor: not-allowed; }

/* 简易下拉选择样式（中文注释） */
/* 单选 Chips（中文注释） */
.chip-row { display: flex; gap: 10px; flex-wrap: wrap; }
.status-chip { min-width: 64px; padding: 6px 10px; border: 1px solid #dcdfe6; border-radius: 6px; background: #fff; color: #606266; font-size: 12px; text-align: center; cursor: pointer; }
.status-chip.selected { border-color: #3498db; background: #ecf5ff; color: #2980b9; }
/* 删除“取消选择/确定”按钮样式，保留空行避免样式抖动（中文注释） */
/* 删除调试额外按钮样式（保留空定义避免渲染异常） */

/* scrollbars */
.detail-body::-webkit-scrollbar { width: 10px; }
.detail-body::-webkit-scrollbar-track { background: #f1f3f5; border-radius: 6px; }
.detail-body::-webkit-scrollbar-thumb { background: #adb5bd; border-radius: 6px; }
.detail-body::-webkit-scrollbar-thumb:hover { background: #868e96; }
</style>

