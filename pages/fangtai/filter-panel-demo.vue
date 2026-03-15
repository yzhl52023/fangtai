<template>
  <SettingLayout currentPage="logs">
    <view class="main-content">
      <!-- 标题栏 -->
      <view class="header-bar"></view>

      <!-- 过滤条件（与 operater-logs 一致） -->
      <view class="filter-bar">
        <!-- 操作员 -->
        <view class="filter-item channel-filter"> 
          <view class="channel-select-wrapper" @click="toggleOperaterPanel">
            <text class="channel-display">选择操作员</text>
            <text class="arrow">{{ showOperaterPanel ? '▲' : '▼' }}</text>
          </view>
          <view v-if="showOperaterPanel" class="channel-panel">
            <view class="panel-header">
              <text class="panel-title">选择操作员</text>
              <text class="close-btn" @click="cancelOperaterPanel">✕</text>
            </view>
            <view class="panel-content">
              <uni-data-checkbox
                v-model="tempOperaterIds"
                :localdata="operaterSelectData"
                multiple
                mode="tag"
              />
            </view>
            <view class="panel-footer">
              <button class="panel-btn cancel-btn" @click="clearOperaterPanel">清空</button>
              <button class="panel-btn" @click="selectAllOperaterPanel">全选</button>
              <button class="panel-btn confirm-btn" @click="confirmOperaterPanel">确定</button>
            </view>
          </view>
        </view>

        <!-- 操作类型 -->
        <view class="filter-item channel-filter"> 
          <view class="channel-select-wrapper" @click="toggleActionTypePanel">
            <text class="channel-display">选择操作类型</text>
            <text class="arrow">{{ showActionTypePanel ? '▲' : '▼' }}</text>
          </view>
          <view v-if="showActionTypePanel" class="channel-panel action-type-panel-large">
            <view class="panel-header">
              <text class="panel-title">选择操作类型 (已选 {{ tempActionTypes.length }}/{{ actionTypeSelectData.length }})</text>
              <text class="close-btn" @click="cancelActionTypePanel">✕</text>
            </view>
            <view class="panel-search">
              <input 
                class="search-input" 
                v-model="actionTypeSearchKeyword" 
                placeholder="搜索操作类型..." 
                @input="onActionTypeSearch"
              />
              <text v-if="actionTypeSearchKeyword" class="search-clear" @click="clearActionTypeSearch">✕</text>
            </view>
            <view class="panel-content-wrapper">
              <!-- 向上滚动按钮 -->
              <view v-if="showScrollHint && canScrollUp" class="scroll-btn scroll-btn-up" @click="scrollUp">
                <text class="scroll-btn-icon">▲</text>
              </view>
              
              <scroll-view 
                class="panel-scroll-container" 
                scroll-y 
                :scroll-top="scrollTop"
                @scroll="handleScroll"
              >
                <!-- Grid 布局容器 -->
                <view class="panel-content-grouped">
                  <!-- 调试信息 -->
                  <view v-if="actionTypeGroups.length > 0" class="debug-info">
                    <text style="font-size: 10px; color: #95a5a6;">共 {{ actionTypeGroups.length }} 个分组 | 5列网格布局</text>
                  </view>
                  
                  <!-- 分组显示 -->
                  <view v-for="(group, index) in actionTypeGroups" :key="index" class="action-group">
                    <view class="group-title">{{ group.title }} ({{ group.items.length }})</view>
                    <view class="group-items">
                      <view 
                        v-for="item in group.items" 
                        :key="item.value"
                        :class="['action-item', tempActionTypes.includes(item.value) ? 'selected' : '']"
                        @click="toggleActionType(item.value)"
                      >
                        <view class="checkbox-wrapper">
                          <view :class="['checkbox', tempActionTypes.includes(item.value) ? 'checked' : '']">
                            <text v-if="tempActionTypes.includes(item.value)" class="check-icon">✓</text>
                          </view>
                          <text class="action-text">{{ item.text }}</text>
                        </view>
                      </view>
                    </view>
                  </view>
                  <view v-if="actionTypeGroups.length === 0" class="empty-hint">
                    <text>未找到匹配的操作类型</text>
                  </view>
                </view>
              </scroll-view>
              
              <!-- 底部渐变提示遮罩 + 向下滚动按钮 -->
              <view v-if="showScrollHint && !isScrolledToBottom" class="scroll-hint-overlay">
                <view class="scroll-hint-text" @click="scrollDown">
                  <text class="hint-arrow">▼</text>
                  <text>点击向下滚动</text>
                </view>
              </view>
              
              <!-- 向下滚动按钮 -->
              <view v-if="showScrollHint && !isScrolledToBottom" class="scroll-btn scroll-btn-down" @click="scrollDown">
                <text class="scroll-btn-icon">▼</text>
              </view>
            </view>
            <view class="panel-footer">
              <button class="panel-btn cancel-btn" @click="clearActionTypePanel">清空</button>
              <button class="panel-btn" @click="selectAllActionTypePanel">全选</button>
              <button class="panel-btn confirm-btn" @click="confirmActionTypePanel">确定</button>
            </view>
          </view>
        </view>

        <!-- 开始/结束日期（uni-datetime-picker） -->
        <view class="filter-item"> 
          <uni-datetime-picker
            v-model="startDate"
            type="date"
            :clear-icon="true"
            placeholder="选择开始日期"
            @change="onStartDateChange"
            class="date-picker"
          />
        </view>
        <view class="filter-item"> 
          <uni-datetime-picker
            v-model="endDate"
            type="date"
            :clear-icon="true"
            placeholder="选择结束日期"
            @change="onEndDateChange"
            class="date-picker"
          />
          <button class="filter-btn search-btn inline-after-date" @click="searchLogs">查询</button>
          <button class="filter-btn reset-btn inline-after-date" @click="resetFilter">重置</button>
        </view>
      </view>

      <!-- 列表（与 operater-logs 一致） -->
      <view class="table-container">
        <view class="table-header">
          <view class="table-cell" style="width: 60px;">序号</view> <!-- 序号列表头（中文注释） -->
          <view class="table-cell" style="width: 180px;">操作时间</view>
          <view class="table-cell" style="width: 120px;">操作员</view>
          <view class="table-cell" style="width: 25%;">操作类型</view>
          <view class="table-cell" style="flex: 1;">操作详情</view>
        </view>

        <view class="table-body">
          <view
            v-for="(item, idx) in logList"  
            :key="item.logs_id"
            class="table-row"
            @click="showLogDetail(item)"
          >
            <view class="table-cell" style="width: 60px;">{{ (currentPage - 1) * pageSize + idx + 1 }}</view> <!-- 序号：根据分页与索引计算（中文注释） -->
            <view class="table-cell" style="width: 180px;">{{ item.logs_time_str || '-' }}</view>
            <view class="table-cell" style="width: 120px;">{{ item.operater_name || operatorName(item.operater_id) || '未知' }}</view>
            <view class="table-cell" style="width: 25%;">
              <text :class="['action-badge', getActionClass(item.action)]">{{ item.action || '-' }}</text>
            </view>
            <view class="table-cell detail-cell" style="flex: 1;">{{ getDetailText(item.detail, item.action) }}</view>
          </view>

          <view v-if="!logList.length" class="empty-state">
            <text>暂无日志数据</text>
          </view>
        </view>

        <view class="pagination" v-if="total > 0">
          <text class="pagination-info">共 {{ total }} 条记录</text>
          <view class="pagination-btns">
            <button class="pagination-btn" :disabled="currentPage === 1" @click="prevPage">上一页</button>
            <text class="pagination-current">{{ currentPage }} / {{ totalPages }}</text>
            <button class="pagination-btn" :disabled="currentPage === totalPages" @click="nextPage">下一页</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 详情弹窗 -->
    <uni-popup ref="detailPopup" type="center" :mask-click="true">
      <view class="popup-content detail-popup">
        <view class="popup-header">
          <text class="popup-title">日志详情</text>
          <text class="popup-close" @click="closeDetailPopup">✕</text>
        </view>
        <view class="popup-body">
          <view class="detail-item">
            <view class="detail-label">操作时间:</view>
            <view class="detail-value">{{ currentLog.logs_time_str }}</view>
          </view>
          <view class="detail-item">
            <view class="detail-label">操作员:</view>
            <view class="detail-value">{{ currentLog.operater_name || operatorName(currentLog.operater_id) || '未知' }}</view>
          </view>
          <view class="detail-item">
            <view class="detail-label">操作类型:</view>
            <view class="detail-value"><text :class="['action-badge', getActionClass(currentLog.action)]">{{ currentLog.action }}</text></view>
          </view>
          <view class="detail-item" v-if="currentLog.detail">
            <view class="detail-label">操作详情:</view>
            <view class="detail-value"><pre class="detail-json">{{ formatDetail(currentLog.detail) }}</pre></view>
          </view>
        </view>
        <view class="popup-footer">
            <button class="popup-btn confirm-btn" @click="copyDetail">复制详情</button>
          <button class="popup-btn cancel-btn" @click="closeDetailPopup">关闭</button>
        </view>
      </view>
    </uni-popup>
  </SettingLayout>
  
</template>

<script>
import SettingLayout from './components/SettingLayout.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'

export default {
  components: { SettingLayout, uniPopup, 'uni-datetime-picker': uniDatetimePicker },
  data() {
    return {
      operaterInfo: {},
      hotelInfo: {},

      // 列表
      logList: [],
      total: 0,
      currentPage: 1,
      pageSize: 15,

      // 过滤
      operaterSelectData: [],
      selectedOperaterIds: [],
      tempOperaterIds: [],
      showOperaterPanel: false,

      actionTypeOptions: ['登录系统','切换酒店','办理入住','新增订单','删除订单','取消订单','修改订单','确认订单','完成订单','办理退房','办理换房','取消分房','修改保洁','分配保洁','回滚状态','回滚余额','房型维护','新增房型','修改房型','删除房型','房间管理','新增记账','系统设置','新增操作员','修改操作员','删除操作员','分配权限','绑定门锁','解绑门锁','新增门锁密码','修改门锁密码','删除门锁密码','重命名门锁','修改门锁管理密码','配置门锁常开模式','设置门锁自动上锁','修改门锁设置','新增清洁员','清洁员区域优先级设置','任务特殊定价','安排清扫','审核清扫订单','分配清扫任务'],
      actionTypeSelectData: [],
      actionTypeGroups: [],
      actionTypeSearchKeyword: '',
      selectedActionTypes: [],
      tempActionTypes: [],
      showActionTypePanel: false,
      showScrollHint: false,
      isScrolledToBottom: false,
      canScrollUp: false,
      scrollTop: 0,

      startDate: '',
      endDate: '',

      // 详情
      currentLog: {}
    }
  },
  computed: {
    operatorMap() {
      const m = {}
      ;(this.operaterSelectData || []).forEach(it => { m[it.value] = it.text })
      return m
    },
    selectedOperaterText() {
      if (!this.selectedOperaterIds.length) return '全部'
      const names = this.selectedOperaterIds.map(id => this.operatorMap[id] || id)
      return names.length <= 3 ? names.join('、') : `已选${names.length}个`
    },
    selectedActionTypeText() {
      if (!this.selectedActionTypes.length) return '全部'
      return this.selectedActionTypes.length <= 3 ? this.selectedActionTypes.join('、') : `已选${this.selectedActionTypes.length}个`
    },
    totalPages() {
      return Math.ceil(this.total / this.pageSize) || 1
    }
  },
  onLoad() {
    this.checkLoginStatus()
    this.initDateRange()
    this.actionTypeSelectData = this.actionTypeOptions.map(t => ({ value: t, text: t }))
    this.initActionTypeGroups()
    this.loadOperaters().then(() => this.loadLogs())
  },
  methods: {
    // 复制当前日志详情到剪贴板（中文注释）
    async copyDetail() {
      try {
        const detail = this.currentLog && this.currentLog.detail
        const text = typeof detail === 'string' ? detail : (detail ? JSON.stringify(detail, null, 2) : '-')
        // 优先使用 uni 的剪贴板 API（中文注释）
        if (uni && typeof uni.setClipboardData === 'function') {
          await new Promise((resolve, reject) => {
            try {
              uni.setClipboardData({ data: text, success: resolve, fail: reject })
            } catch (e) { reject(e) }
          })
          uni.showToast({ title: '已复制', icon: 'success' })
          return
        }
        // H5 兜底（中文注释）
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.left = '-9999px'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        uni && uni.showToast ? uni.showToast({ title: '已复制', icon: 'success' }) : void 0
      } catch (e) {
        try { uni && uni.showToast && uni.showToast({ title: '复制失败', icon: 'none' }) } catch (_) {}
        console.error('copyDetail failed:', e)
      }
    },
    // 统一读取当前酒店ID（兼容 hotel_id/_id/id，中文注释）
    currentHotelId() {
      const h = this.hotelInfo || {}
      return h.hotel_id || h._id || h.id || ''
    },
    // 登录检查
    checkLoginStatus() {
      const operaterInfo = uni.getStorageSync('fangtai_operater')
      const hotelInfo = uni.getStorageSync('fangtai_hotel')
      if (!operaterInfo || !hotelInfo) {
        uni.redirectTo({ url: '/pages/fangtai/login' })
        return false
      }
      this.operaterInfo = operaterInfo
      this.hotelInfo = hotelInfo
      // 调试：打印当前 hotel_id（中文注释）
      try {
        console.log('[filter-panel] cache hotel object =', this.hotelInfo) // 打印缓存中的酒店对象（中文注释）
        console.log('[filter-panel] hotel_id =', this.hotelInfo && (this.hotelInfo.hotel_id || this.hotelInfo._id || this.hotelInfo.id)) // 打印解析出的hotel_id（中文注释）
      } catch (e) {}
      return true
    },
    // 操作员
    async loadOperaters() {
      try {
        const { result } = await uniCloud.callFunction({
          name: 'operater-manage',
          data: { action: 'getOperaterList', data: { group_id: this.operaterInfo.group_id, hotel_id: this.currentHotelId(), page: 1, pageSize: 100 } }
        })
        if (result && result.code === 0) {
          const rows = (result.data && result.data.list) || []
          const items = rows.map(r => ({ value: r.operater_id, text: r.person_name || r.name || r.account }))
          const admin = { value: 'GROUP_ADMIN_' + this.operaterInfo.group_id, text: '集团管理员' }
          this.operaterSelectData = [admin, ...items]
        }
      } catch (e) {
        console.error('load operators failed:', e)
      }
    },
    operatorName(id) {
      return this.operatorMap[id] || id
    },
    // 面板交互-操作员
    toggleOperaterPanel() { this.showOperaterPanel = !this.showOperaterPanel; if (this.showOperaterPanel) this.tempOperaterIds = [...this.selectedOperaterIds] },
    cancelOperaterPanel() { this.showOperaterPanel = false },
    clearOperaterPanel() { this.tempOperaterIds = [] },
    selectAllOperaterPanel() { this.tempOperaterIds = this.operaterSelectData.map(i => i.value) },
    confirmOperaterPanel() { this.selectedOperaterIds = [...this.tempOperaterIds]; this.showOperaterPanel = false; this.currentPage = 1; this.loadLogs() },

    // 初始化操作类型分组
    initActionTypeGroups() {
      const groups = [
        { title: '系统操作', items: ['登录系统', '切换酒店', '系统设置'] },
        { title: '订单管理', items: ['办理入住', '新增订单', '删除订单', '取消订单', '修改订单', '确认订单', '完成订单', '办理退房', '办理换房', '取消分房'] },
        { title: '保洁管理', items: ['修改保洁', '分配保洁'] },
        { title: '房间管理', items: ['房型维护', '新增房型', '修改房型', '删除房型', '房间管理'] },
        { title: '财务管理', items: ['新增记账', '回滚余额'] },
        { title: '操作员管理', items: ['新增操作员', '修改操作员', '删除操作员', '分配权限'] },
        { title: '门锁管理', items: ['绑定门锁', '解绑门锁', '新增门锁密码', '修改门锁密码', '删除门锁密码', '重命名门锁', '修改门锁管理密码', '配置门锁常开模式', '设置门锁自动上锁', '修改门锁设置'] },
        { title: '清扫管理', items: ['新增清洁员', '清洁员区域优先级设置', '任务特殊定价', '安排清扫', '审核清扫订单', '分配清扫任务'] },
        { title: '其他操作', items: ['回滚状态'] }
      ]
      
      this.actionTypeGroups = groups.map(g => ({
        title: g.title,
        items: g.items.map(text => ({ value: text, text }))
      }))
      
      console.log('[调试] 初始化分组完成，共', this.actionTypeGroups.length, '个分组')
      console.log('[调试] 分组详情:', this.actionTypeGroups.map(g => `${g.title}(${g.items.length}项)`).join(', '))
    },
    // 面板交互-操作类型
    toggleActionTypePanel() { 
      this.showActionTypePanel = !this.showActionTypePanel
      if (this.showActionTypePanel) {
        this.tempActionTypes = [...this.selectedActionTypes]
        this.actionTypeSearchKeyword = ''
        this.initActionTypeGroups()
        this.showScrollHint = false
        this.isScrolledToBottom = false
        this.canScrollUp = false
        this.scrollTop = 0
        // 延迟检查是否需要显示滚动提示
        this.$nextTick(() => {
          setTimeout(() => {
            this.checkScrollHint()
          }, 100)
        })
      }
    },
    cancelActionTypePanel() { 
      this.showActionTypePanel = false
      this.actionTypeSearchKeyword = ''
      this.initActionTypeGroups()
      this.scrollTop = 0
      this.canScrollUp = false
    },
    clearActionTypePanel() { this.tempActionTypes = [] },
    selectAllActionTypePanel() { 
      // 选择所有当前可见的项目（考虑搜索过滤）
      const allVisibleItems = this.actionTypeGroups.flatMap(group => group.items.map(item => item.value))
      this.tempActionTypes = [...new Set([...this.tempActionTypes, ...allVisibleItems])]
    },
    confirmActionTypePanel() { 
      this.selectedActionTypes = [...this.tempActionTypes]
      this.showActionTypePanel = false
      this.actionTypeSearchKeyword = ''
      this.currentPage = 1
      this.loadLogs()
    },
    // 切换单个操作类型
    toggleActionType(value) {
      const index = this.tempActionTypes.indexOf(value)
      if (index > -1) {
        this.tempActionTypes.splice(index, 1)
      } else {
        this.tempActionTypes.push(value)
      }
    },
    // 搜索操作类型
    onActionTypeSearch() {
      const keyword = (this.actionTypeSearchKeyword || '').trim().toLowerCase()
      if (!keyword) {
        this.initActionTypeGroups()
      } else {
        const allItems = []
        this.actionTypeSelectData.forEach(item => {
          if (item.text.toLowerCase().includes(keyword)) {
            allItems.push(item)
          }
        })
        
        if (allItems.length > 0) {
          this.actionTypeGroups = [{
            title: `搜索结果 (${allItems.length})`,
            items: allItems
          }]
        } else {
          this.actionTypeGroups = []
        }
      }
    },
    clearActionTypeSearch() {
      this.actionTypeSearchKeyword = ''
      this.initActionTypeGroups()
      this.$nextTick(() => {
        setTimeout(() => {
          this.checkScrollHint()
        }, 100)
      })
    },
    // 检查是否需要显示滚动提示
    checkScrollHint() {
      try {
        const query = uni.createSelectorQuery().in(this)
        query.select('.panel-content-grouped').boundingClientRect(data => {
          if (data && data.height) {
            // 如果内容高度超过可视高度，显示滚动提示
            console.log('[调试] 内容实际高度:', data.height, 'px | 最大高度: 600px')
            console.log('[调试] Grid列数: 5 | 分组数:', this.actionTypeGroups.length)
            this.showScrollHint = data.height > 600
            this.isScrolledToBottom = false
          }
        }).exec()
      } catch (e) {
        console.log('checkScrollHint error:', e)
      }
    },
    // 处理滚动事件
    handleScroll(e) {
      try {
        const scrollTop = e.detail.scrollTop || 0
        const scrollHeight = e.detail.scrollHeight || 0
        const clientHeight = 600 // max-height
        
        // 判断是否可以向上滚动
        this.canScrollUp = scrollTop > 20
        
        // 判断是否滚动到底部（留10px容差）
        this.isScrolledToBottom = (scrollTop + clientHeight >= scrollHeight - 10)
      } catch (e) {
        console.log('handleScroll error:', e)
      }
    },
    // 向下滚动（一次200px）
    scrollDown() {
      this.scrollTop += 200
    },
    // 向上滚动（一次200px）
    scrollUp() {
      this.scrollTop = Math.max(0, this.scrollTop - 200)
    },

    // 日期
    initDateRange() {
      const now = new Date()
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const start = new Date(end)
      start.setDate(start.getDate() - 7)
      this.startDate = this.formatDate(start)
      this.endDate = this.formatDate(end)
    },
    formatDate(d) { const y = d.getFullYear(); const m = String(d.getMonth()+1).padStart(2,'0'); const day = String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${day}` },
    onStartDateChange(e) { this.startDate = (typeof e === 'string') ? e : (e && e.detail && e.detail.value) || this.startDate },
    onEndDateChange(e) { this.endDate = (typeof e === 'string') ? e : (e && e.detail && e.detail.value) || this.endDate },

    // 查询/重置
    searchLogs() { this.currentPage = 1; this.loadLogs() },
    resetFilter() { this.selectedOperaterIds = []; this.selectedActionTypes = []; this.initDateRange(); this.currentPage = 1; this.loadLogs() },

    // 列表
    async loadLogs() {
      try {
        uni.showLoading({ title: '加载中...' })
        const start_ts = this.startDate ? new Date(this.startDate + ' 00:00:00').getTime() : 0
        const end_ts = this.endDate ? new Date(this.endDate + ' 23:59:59').getTime() : 0
        // 调试：在查询前打印 hotel_id 与请求参数（中文注释）
        const debug_hotel_id = this.currentHotelId() // 统一获取 hotel_id（中文注释）
        try {
          console.log('[filter-panel] current hotel object before query =', this.hotelInfo) // 打印当前酒店对象（中文注释）
          console.log('[filter-panel] using hotel_id for logs =', debug_hotel_id) // 明确打印用于查询的hotel_id（中文注释）
          console.log('[filter-panel] query range (string) =', { startDate: this.startDate, endDate: this.endDate }) // 日期字符串（中文注释）
          console.log('[filter-panel] query range (timestamp) =', { start_ts, end_ts }) // 时间戳范围（中文注释）
          console.log('[filter-panel] filters =', {
            operater_ids: this.selectedOperaterIds,
            action_types: this.selectedActionTypes
          }) // 其他筛选（中文注释）
          // 额外打印完整的筛选详情与分页参数，避免控制台省略号（中文注释）
          console.log('[filter-panel] operater_ids detail =', JSON.stringify(this.selectedOperaterIds || []))
          console.log('[filter-panel] action_types detail =', JSON.stringify(this.selectedActionTypes || []))
          console.log('[filter-panel] page info =', { page: this.currentPage, pageSize: this.pageSize })
        } catch (e) {}
        const { result } = await uniCloud.callFunction({ // 统一调用合并后的云函数（中文注释）
          name: 'operater-manage', // 使用 operater-manage（中文注释）
          data: { // 统一参数结构（中文注释）
            action: 'listLogs', // 查询日志动作（中文注释）
            data: { // 业务参数（中文注释）
              page: this.currentPage, // 页码（中文注释）
              pageSize: this.pageSize, // 每页数量（中文注释）
              hotel_id: debug_hotel_id, // 酒店ID（中文注释）
              operater_ids: this.selectedOperaterIds, // 操作员ID数组（中文注释）
              action_types: this.selectedActionTypes, // 操作类型数组（中文注释）
              start_ts, // 开始时间戳（中文注释）
              end_ts // 结束时间戳（中文注释）
            }
          }
        })
        if (result && result.code === 0) {
          this.logList = (result.data && result.data.list) || []
          this.total = (result.data && result.data.total) || 0
          try {
            console.log('[filter-panel] result total =', this.total, 'firstRow.hotel_id =', (this.logList[0] && this.logList[0].hotel_id) || null) // 返回统计与首条酒店ID（中文注释）
            console.log('[filter-panel] result list length =', this.logList.length)
            // 打印当前页所有日志的关键信息，便于比对某条日志是否在结果集中（中文注释）
            console.log('[filter-panel] result logs snapshot =', (this.logList || []).map(it => ({
              logs_id: it.logs_id,
              operater_id: it.operater_id,
              operater_name: it.operater_name,
              hotel_id: it.hotel_id,
              action: it.action,
              logs_time: it.logs_time,
              logs_time_str: it.logs_time_str
            })))
          } catch (e) {}
        } else {
          this.logList = []
          this.total = 0
          uni.showToast({ title: (result && result.message) || '查询失败', icon: 'none' })
        }
      } catch (e) {
        console.error('loadLogs error:', e)
        this.logList = []
        this.total = 0
        uni.showToast({ title: '查询失败', icon: 'none' })
      } finally { uni.hideLoading() }
    },
    changePage(p) { this.currentPage = Math.max(1, Math.min(p, this.totalPages)); this.loadLogs() },
    prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadLogs() } },
    nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadLogs() } },

    // 样式/详情辅助
    getActionClass(action) {
      const m = { 
        '登录系统':'action-login',
        '切换酒店':'action-switch',
        '办理入住':'action-checkin',
        '办理退房':'action-checkout',
        '办理换房':'action-edit',
        '取消分房':'action-edit',
        '房型维护':'action-edit',
        '新增订单':'action-add',
        '创建订单':'action-add',
        '修改订单':'action-edit',
        '删除订单':'action-delete',
        '取消订单':'action-delete',
        '确认订单':'action-checkin',
        '完成订单':'action-checkin',
        '修改保洁':'action-edit',
        '分配保洁':'action-edit',
        '回滚状态':'action-edit',
        '回滚余额':'action-edit',
        '新增房型':'action-add',
        '修改房型':'action-edit',
        '删除房型':'action-delete',
        '房间管理':'action-edit',
        '新增记账':'action-add',
        '系统设置':'action-default',
        '新增操作员':'action-add',
        '修改操作员':'action-edit',
        '删除操作员':'action-delete',
        '分配权限':'action-permission',
        '绑定门锁':'action-add',
        '解绑门锁':'action-delete',
        '新增门锁密码':'action-add',
        '修改门锁密码':'action-edit',
        '删除门锁密码':'action-delete',
        '重命名门锁':'action-edit',
        '修改门锁管理密码':'action-edit',
        '配置门锁常开模式':'action-edit',
        '设置门锁自动上锁':'action-edit',
        '修改门锁设置':'action-edit',
        '新增清洁员':'action-add',
        '清洁员区域优先级设置':'action-edit',
        '任务特殊定价':'action-edit',
        '安排清扫':'action-add',
        '审核清扫订单':'action-checkin',
        '分配清扫任务':'action-edit'
      }
      return m[action] || 'action-default'
    },
    // 构造对象标签（中文注释）
    _objectLabel(d) {
      try {
        if (!d || typeof d !== 'object') return ''
        const t = d.object_type || d.type || ''
        const id = d.object_id || d.ord_id || d.order_id || d.ord_room_id || d.room_id || d.lock_id || ''
        if (!t && !id) return ''
        return `${t || 'object'}#${id}`
      } catch (_) { return '' }
    },
    // 从 after/obj/before 依次取字段（中文注释）
    _pick(detail, keys = []) {
      try {
        const obj = detail || {}
        const before = obj.before || {}
        const after = obj.after || {}
        for (const k of keys) {
          if (after && after[k] != null) return after[k]
          if (obj && obj[k] != null) return obj[k]
          if (before && before[k] != null) return before[k]
        }
        return undefined
      } catch (_) { return undefined }
    },
    // 从 remark 中尝试抓取金额或关键字段（中文注释）
    _parseAmountFromRemark(remark) {
      if (!remark || typeof remark !== 'string') return undefined
      // 匹配形如 44元、¥333、金额111.00元（中文注释）
      const m = remark.match(/(?:¥|金额)?\s*(\d+(?:\.\d+)?)\s*元/)
      return m ? Number(m[1]) : undefined
    },
    // 计算 before/after 差异（中文注释）
    _diffBeforeAfter(before, after) {
      try {
        const b = (before && typeof before === 'object') ? before : {}
        const a = (after && typeof after === 'object') ? after : {}
        const keys = Array.from(new Set([ ...Object.keys(b), ...Object.keys(a) ]))
        const changes = []
        keys.forEach(k => {
          const bv = b[k]
          const av = a[k]
          const eq = (JSON.stringify(bv) === JSON.stringify(av))
          if (!eq) changes.push(`${k}: ${bv === undefined ? '∅' : bv} -> ${av === undefined ? '∅' : av}`)
        })
        return changes
      } catch (_) { return [] }
    },
    // 针对不同 action 生成更可读的摘要（中文注释）
    getDetailText(detail, action) {
      try {
      if (!detail) return '-'
      if (typeof detail === 'string') return detail
        // 如果有 remark 但也有标准结构，优先在 remark 前补充结构摘要（中文注释）
        const obj = detail || {}
        const label = this._objectLabel(obj)
        const op = obj.operation || obj.operation_type || ''
        const before = obj.before
        const after = obj.after
        const remark = obj.remark || ''

        // 动作特化（中文注释）
        switch (action) {
          case '新增订单': {
            const name = (after && after.tenant_name) || obj.tenant_name

            // 房间数：优先 after.room_count -> obj.room_count -> after.fangtai_ord_room.length
            let cnt = (after && after.room_count) || obj.room_count
            if ((cnt == null || cnt === 0) && after && Array.isArray(after.fangtai_ord_room)) {
              cnt = after.fangtai_ord_room.length
            }

            // 总价：优先 after.total_price -> obj.total_price -> after.fangtai_ord.total_price
            let price = (after && after.total_price) || obj.total_price
            if ((price == null || price === 0) && after && after.fangtai_ord && after.fangtai_ord.total_price != null) {
              price = after.fangtai_ord.total_price
            }

            return `新建订单：客人「${name || '-'}」，房间数 ${cnt || 0}，总价 ${price || 0}`
          }
          case '删除订单': {
            const name = (before && before.tenant_name) || obj.tenant_name
            return `删除订单：客人「${name || '-'}」`
          }
          case '取消订单': {
            return `取消订单：状态 ${before && before.status || '-'} -> ${after && after.status || '已取消'}`
          }
          case '办理入住':
          case '办理退房': {
            const to = action === '办理入住' ? '已入住' : '已退房'
            const ord = this._pick(obj, ['ord_id','order_id'])
            const name = this._pick(obj, ['tenant_name'])
            const rc = this._pick(obj, ['room_count'])
            const payCnt = this._pick(obj, ['payment_count'])
            const amount = this._parseAmountFromRemark(remark)
            const parts = []
            if (ord) parts.push(`订单 ${ord}`)
            if (name) parts.push(`客人「${name}」`)
            if (rc!=null) parts.push(`房间数 ${rc}`)
            parts.push(`状态 ${before && before.status || '-'} -> ${after && after.status || to}`)
            if (payCnt!=null) parts.push(`收款 ${payCnt} 笔`)
            if (amount!=null) parts.push(`金额 ${amount}`)
            return `${action}：${parts.join('，')}`
          }
          case '房间管理': {
            const changes = this._diffBeforeAfter(before, after)
            return `房间管理${label ? `（${label}）` : ''}：${changes.join('；') || (remark || '-')}`
          }
          case '房型维护': {
            const changes = this._diffBeforeAfter(before, after)
            return `房型维护${label ? `（${label}）` : ''}：${changes.join('；') || (remark || '-')}`
          }
          // 门锁类（中文注释）
          case '绑定门锁': {
            const rn = (after && after.room_number) || obj.room_number
            const ln = (after && after.lock_name) || obj.lock_name
            return `绑定门锁：门锁「${ln || obj.lock_id}」 -> 房间「${rn || obj.room_id}」`
          }
          case '解绑门锁': {
            const rn = (before && before.room_number) || obj.room_number
            const ln = (obj.lock_name) || (before && before.lock_name)
            return `解绑门锁：门锁「${ln || obj.lock_id}」 x 房间「${rn || obj.room_id}」`
          }
          case '新增门锁密码': {
            const name = (after && after.password_name) || obj.password_name
            return `新增门锁密码：名称「${name || '-'}」`
          }
          case '修改门锁密码': {
            const name = (after && after.password_name) || obj.password_name
            const ch = this._diffBeforeAfter(before, after)
            return `修改门锁密码：名称「${name || '-'}」，${ch.join('；') || '参数变更'}`
          }
          case '删除门锁密码': {
            const name = (before && before.password_name) || obj.password_name
            return `删除门锁密码：名称「${name || '-'}」`
          }
          case '重命名门锁': {
            const oldn = (before && before.lock_name)
            const newn = (after && after.lock_name)
            return `重命名门锁：${oldn || obj.old_name || '-'} -> ${newn || obj.new_name || '-'}`
          }
          case '配置门锁常开模式': {
            const pm = (after && after.passage_mode) || obj.passage_mode
            return `常开模式：${pm || '-'}，时间 ${ (after && (after.start_time+'-'+after.end_time)) || '' }`
          }
          case '设置门锁自动上锁': {
            const ch = this._diffBeforeAfter(before, after)
            return `自动上锁：${ch.join('；') || (remark || '-')}`
          }
          case '修改门锁设置': {
            const st = (after && after.setting_type) || obj.setting_type
            const sv = (after && after.setting_value) || obj.setting_value
            return `修改门锁设置：类型 ${st}，值 ${sv}`
          }
          // —— 房型 ——
          case '新增房型': {
            const name = (after && (after.spec_name || after.name)) || obj.spec_name
            return `新增房型：${name || '-'}`
          }
          case '修改房型': {
            const name = ((before && (before.spec_name||before.name)) || obj.spec_name) + ''
            const changes = this._diffBeforeAfter(before, after)
            return `修改房型：${name || '-'}，${changes.join('；') || '参数变更'}`
          }
          case '删除房型': {
            const name = (before && (before.spec_name||before.name)) || obj.spec_name
            return `删除房型：${name || '-'}`
          }
          // —— 记账 ——
          case '新增记账': {
            const io = (after && after.io_type) || obj.io_type
            const amt = (after && after.amount) || obj.amount
            const cat = (after && after.category) || obj.category
            return `新增记账：${io || '-'} ${amt || 0}，分类 ${cat || '-'}`
          }
          // —— 操作员与权限 ——
          case '新增操作员': {
            const acc = (after && after.account) || obj.account
            const name = (after && after.name) || obj.name
            return `新增操作员：${name || '-'}（${acc || '-'}）`
          }
          case '修改操作员': {
            const acc = ((before && before.account) || obj.account) + ''
            const ch = this._diffBeforeAfter(before, after)
            return `修改操作员：${acc || '-'}，${ch.join('；') || '参数变更'}`
          }
          case '删除操作员': {
            const acc = (before && before.account) || obj.account
            const name = (before && before.name) || obj.name
            return `删除操作员：${name || '-'}（${acc || '-'}）`
          }
          case '分配权限': {
            const added = Array.isArray(obj.added) ? obj.added.length : (Array.isArray((after||{}).added)?(after||{}).added.length:undefined)
            const removed = Array.isArray(obj.removed) ? obj.removed.length : (Array.isArray((after||{}).removed)?(after||{}).removed.length:undefined)
            return `分配权限：新增 ${added||0}，移除 ${removed||0}`
          }
          // —— 清洁员与任务定价/优先级 ——
          case '新增清洁员': {
            const name = (after && after.cleaner_name) || obj.cleaner_name
            return `新增清洁员：${name || '-'}`
          }
          case '清洁员区域优先级设置': {
            const ch = this._diffBeforeAfter(before, after)
            return `清洁员区域优先级：${ch.join('；') || (remark || '-')}`
          }
          case '任务特殊定价': {
            const ch = this._diffBeforeAfter(before, after)
            return `任务特殊定价：${ch.join('；') || (remark || '-')}`
          }
          // —— 清扫审核/任务分配 ——
          case '审核清扫订单': {
            const bs = (before && before.status) || obj.before_status || '待确认'
            const as = (after && after.status) || obj.after_status || '未完成'
            const cnt = obj.count || (after && after.count)
            return `审核清扫：${bs} -> ${as}${cnt?`，共 ${cnt} 单`:''}`
          }
          case '分配清扫任务': {
            const r = (after && after.room_id) || obj.room_id
            const c = (after && after.cleaner_id) || obj.cleaner_id
            return `分配清扫任务：房间 ${r || '-'} -> 清洁员 ${c || '-'}`
          }
          // —— 登录/切换酒店/回滚 ——
          case '登录系统': {
            const op = this.currentLog && (this.currentLog.operater_name || this.currentLog.operater_id)
            return `登录系统：${op || ''}`
          }
          case '切换酒店': {
            const from = (before && before.hotel_id) || obj.from_hotel_id
            const to = (after && after.hotel_id) || obj.to_hotel_id || this.currentHotelId()
            return `切换酒店：${from || '-'} -> ${to || '-'}`
          }
          case '回滚状态':
          case '回滚余额': {
            const ch = this._diffBeforeAfter(before, after)
            return `${action}：${ch.join('；') || (remark || '-')}`
          }
        }

        // 通用：若有标准结构则输出对象+操作+差异（中文注释）
        if (label || op) {
          const changes = this._diffBeforeAfter(before, after)
          const head = `${label ? `对象 ${label} | ` : ''}${op ? `操作 ${op}` : ''}`.replace(/\s*\|\s*$/, '')
          const tail = changes.length ? ` | 变更：${changes.join('；')}` : (remark || '')
          return (head + (tail ? ` ${tail}` : '')).trim() || remark || '-'
        }

        return remark || '-'
      } catch (e) {
        return '-'
      }
    },
    showLogDetail(row) { this.currentLog = row || {}; this.$refs.detailPopup.open() },
    closeDetailPopup() { this.$refs.detailPopup.close() },
    formatDetail(detail) { if (!detail) return '-'; if (typeof detail === 'string') return detail; try { return JSON.stringify(detail, null, 2) } catch(e) { return '-' } }
  }
}
</script>

<style scoped>
.main-content { width: 100%; }
.header-bar { margin-bottom: 20px; }
.header-bar .title { font-size: 24px; font-weight: 600; color: #2c3e50; }

.filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 10px; background: #ffffff; border-radius: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); margin-bottom: 10px; }
.filter-item { display: flex; align-items: center; gap: 8px; position: relative; }
.filter-label { font-size: 14px; color: #2c3e50; white-space: nowrap; }
.date-picker { min-width: 160px; }

.table-container { background: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); overflow: hidden; }
.table-header, .table-row { display: flex; align-items: center; border-bottom: 1px solid #e8ecef; }
.table-header { background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%); font-weight: 600; color: #2c3e50; padding: 15px 0; }
.table-cell { padding: 0 10px; font-size: 13px; color: #2c3e50; }
.detail-cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.table-row { padding: 12px 0; transition: background-color 0.2s ease; cursor: pointer; }
.table-row:hover { background: rgba(235, 243, 253, 0.5); }

.filter-btn { height: 32px; padding: 0 14px; font-size: 13px; border-radius: 4px; transition: all 0.2s ease; border: 1px solid #d5dbdb; background: linear-gradient(180deg,#fff 0%,#f8f9fa 100%); color:#2c3e50; }
.filter-btn.search-btn { border: 1px solid #3498db; color:#2980b9; background: linear-gradient(180deg,#ffffff 0%, #ebf3fd 100%); }
.filter-btn.reset-btn { background:#ecf0f1; color:#2c3e50; border: 1px solid #d5dbdb; }

.action-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; }
.action-login { background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%); color: #fff; }
.action-switch { background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%); color: #fff; }
.action-checkin, .action-add { background: linear-gradient(135deg, #55efc4 0%, #00b894 100%); color: #fff; }
.action-edit { background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%); color: #2d3436; }
.action-delete { background: linear-gradient(135deg, #ff7675 0%, #d63031 100%); color: #fff; }
.action-checkout { background: linear-gradient(135deg, #fab1a0 0%, #e17055 100%); color: #fff; }
.action-permission { background: linear-gradient(135deg, #fd79a8 0%, #e84393 100%); color: #fff; }
.action-default { background: linear-gradient(135deg, #dfe6e9 0%, #b2bec3 100%); color: #2d3436; }

.empty-state { text-align: center; padding: 60px 0; color: #95a5a6; font-size: 14px; }
.pagination { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-top: 1px solid #e8ecef; }
.pagination-info { font-size: 14px; color: #2c3e50; }
.pagination-btns { display: flex; align-items: center; gap: 15px; }
.pagination-btn { padding: 6px 16px; font-size: 13px; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: #ffffff; border: none; border-radius: 4px; }
.pagination-btn:disabled { background: #ecf0f1; color: #95a5a6; }

/* 面板样式（与 operater-logs 一致） */
.channel-filter { flex-direction: column; align-items: flex-start; }
.channel-select-wrapper { min-width: 140px; height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; display: flex; align-items: center; justify-content: space-between; padding: 0 8px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); color: #2c3e50; cursor: pointer; }
.channel-select-wrapper:hover { border-color: #3498db; }
.channel-display { flex: 1; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.arrow { color: #5a6c7d; font-size: 10px; margin-left: 6px; }
.channel-panel { position: absolute; top: 100%; left: 0; margin-top: 4px; background: #fff; border: 1px solid #d5dbdb; border-radius: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 2000; min-width: 300px; max-height: 500px; display: flex; flex-direction: column; }
.action-type-panel-large { min-width: 1000px; max-width: 95vw; max-height: none; }
.panel-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-bottom: 1px solid #e8ecef; background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%); }
.panel-title { font-size: 13px; font-weight: 600; color: #2c3e50; }
.close-btn { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 4px; cursor: pointer; font-size: 18px; color: #5a6c7d; transition: all 0.2s; }
.close-btn:hover { background: #e8ecef; color: #2c3e50; }
/* add left padding for operator selection panel content to avoid edge hugging */
.channel-panel .panel-content { padding-left: 12px; }
/* 搜索框 */
.panel-search { padding: 10px 12px; border-bottom: 1px solid #e8ecef; background: #fff; display: flex; align-items: center; gap: 8px; }
.search-input { flex: 1; height: 32px; line-height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 10px; font-size: 12px; background: #f8f9fa; transition: all 0.2s; }
.search-input:focus { border-color: #3498db; background: #fff; outline: none; }
.search-clear { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #e8ecef; color: #5a6c7d; font-size: 12px; cursor: pointer; transition: all 0.2s; }
.search-clear:hover { background: #d5dbdb; color: #2c3e50; }
/* 内容包装器 */
.panel-content-wrapper { position: relative; flex: 1; overflow: hidden; }
/* 滚动容器 */
.panel-scroll-container { max-height: 600px; overflow-y: scroll; overflow-x: hidden; }
/* 网格布局容器 */
.panel-content-grouped { padding: 12px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
/* 调试信息 */
.debug-info { grid-column: 1 / -1; padding: 8px 12px; background: linear-gradient(135deg, #fff3cd 0%, #fff9e6 100%); border: 1px solid #ffc107; border-radius: 4px; margin-bottom: 8px; text-align: center; }
.action-group { background: #f8f9fa; border: 1px solid #e8ecef; border-radius: 6px; padding: 8px; }
.group-title { font-size: 12px; font-weight: 600; color: #2980b9; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid #d5dbdb; }
.group-items { display: flex; flex-direction: column; gap: 3px; }
.action-item { padding: 5px 6px; border-radius: 4px; cursor: pointer; transition: all 0.2s; background: #fff; border: 1px solid transparent; }
.action-item:hover { background: #ebf3fd; border-color: #3498db; }
.action-item.selected { background: linear-gradient(135deg, #ebf3fd 0%, #d6eaf8 100%); border-color: #3498db; }
.checkbox-wrapper { display: flex; align-items: center; gap: 6px; }
.checkbox { width: 14px; height: 14px; border: 2px solid #d5dbdb; border-radius: 3px; display: flex; align-items: center; justify-content: center; background: #fff; transition: all 0.2s; flex-shrink: 0; }
.checkbox.checked { background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); border-color: #2980b9; }
.check-icon { color: #fff; font-size: 10px; font-weight: bold; }
.action-text { font-size: 11px; color: #2c3e50; user-select: none; line-height: 1.3; }
.empty-hint { text-align: center; padding: 40px 20px; color: #95a5a6; font-size: 13px; grid-column: 1 / -1; }
/* 滚动条始终可见 */
.panel-scroll-container::-webkit-scrollbar { width: 10px; }
.panel-scroll-container::-webkit-scrollbar-track { background: #e8ecef; border-radius: 5px; border: 1px solid #d5dbdb; }
.panel-scroll-container::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #95a5a6 0%, #7f8c8d 100%); border-radius: 5px; border: 1px solid #7f8c8d; }
.panel-scroll-container::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #7f8c8d 0%, #5a6c7d 100%); }
/* 滚动按钮 */
.scroll-btn { position: absolute; right: 20px; width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); box-shadow: 0 4px 12px rgba(52, 152, 219, 0.4); display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 100; transition: all 0.3s ease; border: 2px solid #fff; }
.scroll-btn:hover { background: linear-gradient(135deg, #2980b9 0%, #21618c 100%); box-shadow: 0 6px 16px rgba(52, 152, 219, 0.6); transform: scale(1.1); }
.scroll-btn:active { transform: scale(0.95); }
.scroll-btn-up { top: 10px; animation: slide-down 0.3s ease; }
.scroll-btn-down { bottom: 10px; animation: slide-up 0.3s ease; }
.scroll-btn-icon { color: #fff; font-size: 18px; font-weight: bold; user-select: none; }
@keyframes slide-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slide-down { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
/* 底部渐变提示遮罩 */
.scroll-hint-overlay { position: absolute; bottom: 0; left: 0; right: 0; height: 80px; background: linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.95) 60%, rgba(255,255,255,0.98) 100%); pointer-events: auto; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 10px; animation: fade-in 0.3s ease; cursor: pointer; }
.scroll-hint-text { display: flex; flex-direction: column; align-items: center; gap: 4px; color: #3498db; font-size: 12px; font-weight: 500; text-shadow: 0 1px 2px rgba(255,255,255,0.8); pointer-events: none; }
.hint-arrow { font-size: 16px; animation: bounce 1.5s infinite; }
@keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
.panel-footer { display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 10px 12px; border-top: 1px solid #e8ecef; background: #f8f9fa; }
.panel-btn { height: 32px; padding: 0 16px; border-radius: 4px; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
.cancel-btn { border: 1px solid #d5dbdb; background: #fff; color: #5a6c7d; }
.cancel-btn:hover { background: #f8f9fa; border-color: #c1c7cd; }
.confirm-btn { border: 1px solid #3498db; background: linear-gradient(180deg,#3498db 0%,#2980b9 100%); color: #fff; }
.confirm-btn:hover { background: linear-gradient(180deg,#2980b9 0%,#2471a3 100%); }

/* 详情弹窗 */
.popup-content { width: 700px; max-height: 80vh; background: #fff; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
.popup-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #e8ecef; }
.popup-title { font-size: 18px; font-weight: 600; color: #2c3e50; }
.popup-close { font-size: 24px; color: #95a5a6; cursor: pointer; }
.popup-body { flex: 1; overflow-y: auto; padding: 20px; }
.detail-item { margin-bottom: 20px; }
.detail-label { font-size: 14px; font-weight: 600; color: #2c3e50; margin-bottom: 8px; }
.detail-value { font-size: 14px; color: #2c3e50; }
.detail-json { margin: 0; padding: 10px; background: #2c3e50; color: #55efc4; border-radius: 4px; overflow-x: auto; font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.6; }
.detail-json { user-select: text; -webkit-user-select: text; }
.popup-footer { display: flex; justify-content: flex-end; gap: 12px; padding: 20px; border-top: 1px solid #e8ecef; }
</style>
