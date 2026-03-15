<template>
  <view class="container">
    <FangtaiNavHeader active="orders" />
    <view class="body">
      <!-- 左侧菜单（7%） -->
      <view class="sidebar">
        <view
          :class="['menu-item', quick === 'all' ? 'active' : '']"
          @click="handleQuick('all')"
          >全部</view
        >
        <view
          :class="['menu-item', quick === 'today_not_checkin' ? 'active' : '']"
          @click="handleQuick('today_not_checkin')"
        >
          今日未入住
          <text class="count">({{ statistics.today_not_checkin }})</text>
        </view>
        <view
          :class="['menu-item', quick === 'today_checked_in' ? 'active' : '']"
          @click="handleQuick('today_checked_in')"
        >
          今日已入住
          <text class="count">({{ statistics.today_checked_in }})</text>
        </view>
        <view
          :class="['menu-item', quick === 'today_not_checkout' ? 'active' : '']"
          @click="handleQuick('today_not_checkout')"
        >
          今日未离店
          <text class="count">({{ statistics.today_not_checkout }})</text>
        </view>
        <view
          :class="['menu-item', quick === 'today_checked_out' ? 'active' : '']"
          @click="handleQuick('today_checked_out')"
        >
          今日已离店
          <text class="count">({{ statistics.today_checked_out }})</text>
        </view>
        <view
          :class="['menu-item', quick === 'current_inhouse' ? 'active' : '']"
          @click="handleQuick('current_inhouse')"
        >
          当前在店 <text class="count">({{ statistics.current_inhouse }})</text>
        </view>
        <view
          :class="['menu-item', quick === 'current_arrears' ? 'active' : '']"
          @click="handleQuick('current_arrears')"
        >
          当前欠款 <text class="count">({{ statistics.current_arrears }})</text>
        </view>
        <view
          :class="['menu-item', quick === 'all_cancelled' ? 'active' : '']"
          @click="handleQuick('all_cancelled')"
        >
          所有取消 <text class="count">({{ statistics.all_cancelled }})</text>
        </view>
      </view>

      <!-- 右侧内容（97%） -->
      <view class="main">
        <!-- 筛选条 -->
        <view class="filters">
          <view class="filter-row">
            <view class="filter-item">
              <!-- #ifdef H5 -->
              <!-- H5平台使用原生select元素（中文注释） -->
              <select class="select" @change="onTimeTypeChangeNative">
                <option
                  v-for="(item, index) in timeTypeOptions"
                  :key="index"
                  :value="index"
                  :selected="timeTypeIndex === index"
                >
                  {{ item }}
                </option>
              </select>
              <!-- #endif -->
              <!-- #ifndef H5 -->
              <!-- 非H5平台使用picker组件（中文注释） -->
              <picker
                mode="selector"
                :range="timeTypeOptions"
                :value="timeTypeIndex"
                @change="onTimeTypeChange"
              >
                <view class="select">{{ timeTypeOptions[timeTypeIndex] }}</view>
              </picker>
              <!-- #endif -->
            </view>
            <view class="filter-item">
              <uni-datetime-picker
                v-model="dateA"
                type="date"
                :clear-icon="true"
                placeholder="选择日期"
                @change="onDateAChange"
                class="date-picker"
              />
            </view>
            <view class="filter-item">
              <text class="label">至</text>
              <uni-datetime-picker
                v-model="dateB"
                type="date"
                :clear-icon="true"
                placeholder="选择日期"
                @change="onDateBChange"
                class="date-picker"
              />
            </view>

            <!-- 房间状态 -->
            <view class="filter-item channel-filter">
              <view
                class="channel-select-wrapper"
                @click="toggleRoomStatusPanel"
              >
                <text class="channel-display">{{ roomStatusDisplayText }}</text>
                <text class="arrow">{{ showRoomStatusPanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showRoomStatusPanel" class="channel-panel">
                <view class="panel-header">
                  <text class="panel-title">选择房间状态</text>
                  <text class="close-btn" @click="cancelRoomStatusPanel"
                    >✕</text
                  >
                </view>
                <view class="panel-content">
                  <uni-data-checkbox
                    v-model="tempRoomStatuses"
                    :localdata="roomStatusSelectData"
                    multiple
                    mode="tag"
                  ></uni-data-checkbox>
                </view>
                <view class="panel-footer">
                  <button
                    class="panel-btn cancel-btn"
                    @click="clearRoomStatusPanel"
                  >
                    ✕ 取消选择
                  </button>
                  <button
                    class="panel-btn confirm-btn"
                    @click="confirmRoomStatusPanel"
                  >
                    √ 确定
                  </button>
                </view>
              </view>
            </view>

            <!-- 渠道 -->
            <view class="filter-item channel-filter">
              <view class="channel-select-wrapper" @click="toggleChannelPanel">
                <text class="channel-display">{{ channelDisplayText }}</text>
                <text class="arrow">{{ showChannelPanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showChannelPanel" class="channel-panel">
                <view class="panel-header">
                  <text class="panel-title">选择渠道</text>
                  <text class="close-btn" @click="cancelChannelPanel">✕</text>
                </view>
                <view class="panel-content">
                  <uni-data-checkbox
                    v-model="tempChannels"
                    :localdata="channelSelectData"
                    multiple
                    mode="tag"
                  ></uni-data-checkbox>
                </view>
                <view class="panel-footer">
                  <button
                    class="panel-btn cancel-btn"
                    @click="clearChannelPanel"
                  >
                    ✕ 取消选择
                  </button>
                  <button
                    class="panel-btn confirm-btn"
                    @click="confirmChannelPanel"
                  >
                    √ 确定
                  </button>
                </view>
              </view>
            </view>

            <!-- 房型 -->
            <view class="filter-item channel-filter">
              <view class="channel-select-wrapper" @click="toggleRoomTypePanel">
                <text class="channel-display">{{ roomTypeDisplayText }}</text>
                <text class="arrow">{{ showRoomTypePanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showRoomTypePanel" class="channel-panel">
                <view class="panel-header">
                  <text class="panel-title">选择房型</text>
                  <text class="close-btn" @click="cancelRoomTypePanel">✕</text>
                </view>
                <view class="panel-content">
                  <uni-data-checkbox
                    v-model="tempSpecIds"
                    :localdata="roomTypeSelectData"
                    multiple
                    mode="tag"
                  ></uni-data-checkbox>
                </view>
                <view class="panel-footer">
                  <button
                    class="panel-btn cancel-btn"
                    @click="clearRoomTypePanel"
                  >
                    ✕ 取消选择
                  </button>
                  <button
                    class="panel-btn confirm-btn"
                    @click="confirmRoomTypePanel"
                  >
                    √ 确定
                  </button>
                </view>
              </view>
            </view>

            <!-- 支付类型 -->
            <view class="filter-item channel-filter">
              <view class="channel-select-wrapper" @click="togglePayTypePanel">
                <text class="channel-display">{{ payTypeDisplayText }}</text>
                <text class="arrow">{{ showPayTypePanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showPayTypePanel" class="channel-panel">
                <view class="panel-header">
                  <text class="panel-title">选择支付类型</text>
                  <text class="close-btn" @click="cancelPayTypePanel">✕</text>
                </view>
                <view class="panel-content">
                  <uni-data-checkbox
                    v-model="tempPayTypes"
                    :localdata="payTypeSelectData"
                    multiple
                    mode="tag"
                  ></uni-data-checkbox>
                </view>
                <view class="panel-footer">
                  <button
                    class="panel-btn cancel-btn"
                    @click="clearPayTypePanel"
                  >
                    ✕ 取消选择
                  </button>
                  <button
                    class="panel-btn confirm-btn"
                    @click="confirmPayTypePanel"
                  >
                    √ 确定
                  </button>
                </view>
              </view>
            </view>

            <!-- 欠款筛选 -->
            <view class="filter-item">
              <checkbox-group @change="onArrearChange">
                <label class="chk">
                  <checkbox value="arrear" :checked="showArrear" /> 欠款
                </label>
              </checkbox-group>
            </view>

            <!-- 综合查询 -->
            <view class="filter-item keyword">
              <input
                class="input"
                v-model="keyword"
                placeholder="综合查询：姓名/电话/订单号/房间号/同行人员"
              />
            </view>

            <!-- 查询按钮 -->
            <button class="query-btn" @click="handleQuery">查询</button>
          </view>
        </view>

        <!-- 列表 -->
        <view class="table">
          <view class="thead">
            <text class="th th-badges">标识</text>
            <text class="th">房客姓名</text>
            <text class="th">手机号</text>
            <text class="th">房号</text>
            <text class="th">房型</text>
            <text class="th">房间状态</text>
            <text class="th">预住时间</text>
            <text class="th">预离时间</text>
            <text class="th">实住时间</text>
            <text class="th">实离时间</text>
            <text class="th">订单总价</text>
            <text class="th">已收金额</text>
            <text class="th">支付类型</text>
            <text class="th">来客渠道</text>
            <text class="th">订单号</text>
          </view>
          <view class="tbody">
            <!-- 骨架屏加载状态（中文注释） -->
            <view v-if="loading" class="skeleton-wrapper">
              <view class="skeleton-row" v-for="i in 5" :key="i">
                <view class="skeleton-cell" v-for="j in 15" :key="j">
                  <view class="skeleton-block"></view>
                </view>
              </view>
            </view>
            <view v-else-if="!rows.length" class="state">暂无数据</view>
            <view
              class="tr tr-clickable tr-with-tooltip"
              v-for="(row, idx) in rows"
              :key="row.ord_id + '_' + row.room_number + '_' + idx"
              @mouseenter="onRowMouseEnter(row, idx)"
              @mouseleave="onRowMouseLeave"
              @click="viewDetail(row)"
            >
              <!-- 标识列（中文注释） -->
              <view class="td td-badges td-tooltip-anchor">
                <!-- 同行人员悬浮 tips（有内容时显示） -->
                <view
                  v-if="hoverRowKey === rowKey(row, idx) && (row.companion_info || '').trim()"
                  class="companion-tooltip"
                >
                  同行人员：{{ row.companion_info }}
                </view>
                <view class="badges-wrapper">
                  <!-- 取消分房标识（中文注释） -->
                  <view
                    v-if="row.is_assigned === false"
                    class="badge badge-unassigned"
                    title="取消分房"
                    >取消分房</view
                  >
                  <!-- 财务计入标识（中文注释） -->
                  <view
                    v-if="showFinancialBadge(row)"
                    :class="[
                      'badge',
                      row.cancel_bill_needed
                        ? 'badge-included'
                        : 'badge-excluded',
                    ]"
                    :title="row.cancel_bill_needed ? '计入财务' : '不计入财务'"
                  >
                    {{ row.cancel_bill_needed ? '计入财务' : '不计入财务' }}
                  </view>
                </view>
              </view>
              <text class="td">{{ row.tenant_name }}</text>
              <text class="td">{{ row.phone_no }}</text>
              <text class="td">{{ row.room_number }}</text>
              <text class="td">{{ row.hotel_spec_name }}</text>
              <text class="td" :class="getRoomStatusClass(row.room_status)">{{
                row.room_status
              }}</text>
              <text class="td">{{ row.check_in_time_str }}</text>
              <text class="td">{{ row.check_out_time_str }}</text>
              <text class="td">{{ row.actual_check_in_time_str }}</text>
              <text class="td">{{ row.actual_check_out_time_str }}</text>
              <text class="td">{{ formatMoney(row.total_price) }}</text>
              <text class="td">{{ formatMoney(row.net_paid) }}</text>
              <text class="td">{{ row.ord_pay_type }}</text>
              <text class="td">{{ row.ord_from }}</text>
              <text class="td">{{ row.ord_id }}</text>
            </view>
          </view>
        </view>

        <!-- 分页 -->
        <view class="pager">
          <!-- 上一页（中文注释） -->
          <button
            class="pg-btn"
            :disabled="page <= 1"
            @click="changePage(page - 1)"
          >
            上一页
          </button>

          <!-- 数字页码（含省略号 …，中文注释） -->
          <view class="page-numbers">
            <view
              v-for="(p, idx) in pageNumbers"
              :key="idx"
              :class="[
                'page-num',
                p === page ? 'active' : '',
                p === '...' ? 'ellipsis' : '',
              ]"
              @click="goToPage(p)"
            >
              {{ p }}
            </view>
          </view>

          <!-- 下一页（中文注释） -->
          <button
            class="pg-btn"
            :disabled="page >= totalPages"
            @click="changePage(page + 1)"
          >
            下一页
          </button>

          <!-- 分页信息（中文注释） -->
          <text class="pg-info"
            >共 {{ total }} 条，第 {{ page }}/{{ totalPages }} 页</text
          >
        </view>
      </view>
    </view>

    <!-- 订单详情弹窗（中文注释） -->
    <uni-popup
      ref="viewOrderPopup"
      type="center"
      :mask-click="false"
      v-if="showViewOrderModal"
    >
      <view
        style="
          width: 1750px;
          max-width: 98vw;
          height: 94vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: hidden; height: 100%">
          <OpOrder
            :isModal="true"
            :ordIdProp="viewOrderModalParams.ordId"
            :startDateProp="viewOrderModalParams.startDate"
            :endDateProp="viewOrderModalParams.endDate"
            :fromPageProp="'order-list'"
            @close="closeViewOrderModal"
            @needRefresh="handleNeedRefresh"
          />
        </view>
      </view>
    </uni-popup>

    <!-- OCR 预览弹窗（中文注释） -->
    <uni-popup
      ref="ocrPreviewPopup"
      type="center"
      :mask-click="false"
      v-if="showOcrPreviewModal"
      class="ocr-preview-popup"
    >
      <view
        style="
          width: 1167px;
          max-width: 98vw;
          height: 92vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 9999;
        "
      >
        <view
          style="
            flex: 1;
            overflow: hidden;
            height: 100%;
            position: relative;
            z-index: 9999;
          "
        >
          <OcrPreview
            :isModal="true"
            @close="closeOcrPreviewModal"
            @success="handleOcrPreviewSuccess"
          />
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'
import OpOrder from '@/pages/fangtai/op-order.vue' // 引入订单详情子组件（中文注释）
import OcrPreview from '@/pages/fangtai/ocr-preview.vue' // 引入 OCR 预览子组件（中文注释）
export default {
  components: {
    uniPopup,
    FangtaiNavHeader,
    OpOrder, // 注册订单详情子组件（中文注释）
    OcrPreview, // 注册 OCR 预览子组件（中文注释）
  },
  onLoad() {
    // 页面权限守卫：订单列表 P002（resource_code: fangtai_order_index）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js') // 动态引入（中文注释）
      guardPage('fangtai_order_index') // 校验页面权限（中文注释）
    } catch (e) {
      console.warn('[page-guard] fangtai_order_index failed or not loaded:', e)
    }
  },
  data() {
    return {
      // 左侧快捷项（中文注释）
      quick: 'all',
      // 统计数据（中文注释）
      statistics: {
        today_not_checkin: 0,
        today_checked_in: 0,
        today_not_checkout: 0,
        today_checked_out: 0,
        current_inhouse: 0,
        current_arrears: 0,
        all_cancelled: 0,
      },
      // 筛选（中文注释）
      timeTypeOptions: ['预计入离时间', '实际入离时间', '下单时间'],
      timeTypeIndex: 0, // planned/actual/order
      dateA: '',
      dateB: '',
      roomStatusOptions: ['已预订', '已入住', '已退房', '已取消'],
      roomStatusSelectData: [],
      roomStatuses: [],
      tempRoomStatuses: [],
      channelOptions: [
        '线下客人',
        '携程',
        '去哪儿网',
        '飞猪',
        '美团',
        '艺龙',
        '同城',
        '途家',
        '大众点评',
        'booking',
        '小猪短租',
        '美团酒店',
        '智行',
      ],
      channelSelectData: [],
      channels: [],
      tempChannels: [],
      payTypeOptions: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      payTypeSelectData: [],
      payTypes: [],
      tempPayTypes: [],
      // 时间范围模式（中文注释）
      rangeModeOptions: ['近30天', '全部历史'],
      rangeModeIndex: 0,
      roomTypeOptions: [], // {id,name}
      roomTypeSelectData: [],
      specIds: [],
      tempSpecIds: [],
      keyword: '',
      hoverRowKey: null, // 当前鼠标悬停的行 key，用于显示同行人员 tips（中文注释）
      showArrear: false, // 是否只显示欠款订单（中文注释）
      showRoomStatusPanel: false,
      showChannelPanel: false,
      showRoomTypePanel: false,
      showPayTypePanel: false,
      // 列表与分页（中文注释）
      page: 1,
      pageSize: 20,
      rows: [],
      total: 0, // 总记录数（中文注释）
      loading: false,
      // 自动审核设置（来自 hotel.auto_shenhe_clean，中文注释）
      autoAuditEnabled: false,
      // 订单详情弹窗控制（中文注释）
      showViewOrderModal: false,
      viewOrderModalParams: { ordId: '', startDate: '', endDate: '' },
      // OCR 预览弹窗控制（中文注释）
      showOcrPreviewModal: false,
    }
  },
  computed: {
    // 房间状态显示文本（中文注释）
    roomStatusDisplayText() {
      if (this.roomStatuses.length === 0) return '房间状态（不限）'
      if (this.roomStatuses.length === this.roomStatusOptions.length)
        return '全部状态'
      if (this.roomStatuses.length <= 2) return this.roomStatuses.join('、')
      return `已选${this.roomStatuses.length}个状态`
    },
    // 渠道下拉显示文本（中文注释）
    channelDisplayText() {
      if (this.channels.length === 0) return '来客渠道（不限）'
      if (this.channels.length === this.channelOptions.length) return '全部渠道'
      if (this.channels.length <= 3) return this.channels.join('、')
      return `已选${this.channels.length}个渠道`
    },
    // 房型显示文本（中文注释）
    roomTypeDisplayText() {
      if (this.specIds.length === 0) return '房型（不限）'
      if (this.specIds.length === this.roomTypeOptions.length) return '全部房型'
      if (this.specIds.length <= 2) {
        return this.roomTypeOptions
          .filter((rt) => this.specIds.includes(rt.id))
          .map((rt) => rt.name)
          .join('、')
      }
      return `已选${this.specIds.length}个房型`
    },
    // 支付类型显示文本（中文注释）
    payTypeDisplayText() {
      if (this.payTypes.length === 0) return '支付类型（不限）'
      if (this.payTypes.length === this.payTypeOptions.length)
        return '全部支付类型'
      if (this.payTypes.length <= 2) return this.payTypes.join('、')
      return `已选${this.payTypes.length}个支付类型`
    },
    // 总页数（中文注释）
    totalPages() {
      return Math.max(1, Math.ceil(this.total / this.pageSize))
    },
    // 页码列表（中文注释）
    pageNumbers() {
      const total = this.totalPages
      const current = this.page
      const pages = []

      if (total <= 7) {
        // 总页数少于等于7页，全部显示（中文注释）
        for (let i = 1; i <= total; i++) {
          pages.push(i)
        }
      } else {
        // 总页数大于7页，显示当前页前后各2页（中文注释）
        if (current <= 4) {
          // 当前页靠前（中文注释）
          for (let i = 1; i <= 5; i++) {
            pages.push(i)
          }
          pages.push('...')
          pages.push(total)
        } else if (current >= total - 3) {
          // 当前页靠后（中文注释）
          pages.push(1)
          pages.push('...')
          for (let i = total - 4; i <= total; i++) {
            pages.push(i)
          }
        } else {
          // 当前页在中间（中文注释）
          pages.push(1)
          pages.push('...')
          for (let i = current - 1; i <= current + 1; i++) {
            pages.push(i)
          }
          pages.push('...')
          pages.push(total)
        }
      }

      return pages
    },
  },
  created() {
    // 初始化下拉数据为 uni-data-checkbox 格式（中文注释）
    this.roomStatusSelectData = this.roomStatusOptions.map((item) => ({
      value: item,
      text: item,
    }))
    this.channelSelectData = this.channelOptions.map((item) => ({
      value: item,
      text: item,
    }))
    this.payTypeSelectData = this.payTypeOptions.map((item) => ({
      value: item,
      text: item,
    }))
    this.loadRoomTypes()
    this.loadStatistics() // 加载统计数据（中文注释）
    this.loadAutoAuditSetting() // 加载酒店自动审核设置（中文注释）
    this.fetch()
  },
  methods: {
    // 读取酒店自动审核设置（hotel.auto_shenhe_clean）（中文注释）
    async loadAutoAuditSetting() {
      try {
        // 捕获异常避免影响页面（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取当前酒店缓存（中文注释）
        const hotelId = hotel && hotel.hotel_id // 解析酒店ID（中文注释）
        if (!hotelId) {
          this.autoAuditEnabled = false
          return
        } // 无酒店ID则设为false（中文注释）
        const { result } = await uniCloud.callFunction({
          // 调用云函数读取设置（中文注释）
          name: 'fangtai_cleaner_manage', // 云函数名称（中文注释）
          data: { action: 'get_auto_shenhe_clean', hotel_id: hotelId }, // 传参：酒店ID（中文注释）
        })
        if (result && result.code === 0 && result.data) {
          // 校验返回（中文注释）
          this.autoAuditEnabled = !!result.data.auto_shenhe_clean // 布尔归一化（中文注释）
        } else {
          this.autoAuditEnabled = false // 失败兜底（中文注释）
        }
        try {
          console.log('[OrderIndex] autoAuditEnabled=', this.autoAuditEnabled)
        } catch (e) {}
      } catch (e) {
        this.autoAuditEnabled = false // 异常兜底（中文注释）
      }
    },
    // 加载统计数据（中文注释）
    async loadStatistics() {
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        if (!hotel.hotel_id) return

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getOrderStatistics',
            hotel_id: hotel.hotel_id,
          },
        })

        if (result && result.code === 0 && result.data) {
          this.statistics = result.data
        }
      } catch (e) {
        console.error('加载统计数据失败:', e)
      }
    },
    // 房间状态面板（中文注释）
    toggleRoomStatusPanel() {
      if (!this.showRoomStatusPanel) {
        this.tempRoomStatuses = this.roomStatuses.slice()
      }
      this.showRoomStatusPanel = !this.showRoomStatusPanel
    },
    confirmRoomStatusPanel() {
      this.roomStatuses = this.tempRoomStatuses.slice()
      this.showRoomStatusPanel = false
    },
    clearRoomStatusPanel() {
      this.roomStatuses = []
      this.tempRoomStatuses = []
      this.showRoomStatusPanel = false
    },
    cancelRoomStatusPanel() {
      this.showRoomStatusPanel = false
    },
    // 渠道面板（中文注释）
    toggleChannelPanel() {
      if (!this.showChannelPanel) {
        this.tempChannels = this.channels.slice()
      }
      this.showChannelPanel = !this.showChannelPanel
    },
    confirmChannelPanel() {
      this.channels = this.tempChannels.slice()
      this.showChannelPanel = false
    },
    clearChannelPanel() {
      this.channels = []
      this.tempChannels = []
      this.showChannelPanel = false
    },
    cancelChannelPanel() {
      this.showChannelPanel = false
    },
    // 房型面板（中文注释）
    toggleRoomTypePanel() {
      if (!this.showRoomTypePanel) {
        this.tempSpecIds = this.specIds.slice()
      }
      this.showRoomTypePanel = !this.showRoomTypePanel
    },
    confirmRoomTypePanel() {
      this.specIds = this.tempSpecIds.slice()
      this.showRoomTypePanel = false
    },
    clearRoomTypePanel() {
      this.specIds = []
      this.tempSpecIds = []
      this.showRoomTypePanel = false
    },
    cancelRoomTypePanel() {
      this.showRoomTypePanel = false
    },
    // 支付类型面板（中文注释）
    togglePayTypePanel() {
      if (!this.showPayTypePanel) {
        this.tempPayTypes = this.payTypes.slice()
      }
      this.showPayTypePanel = !this.showPayTypePanel
    },
    confirmPayTypePanel() {
      this.payTypes = this.tempPayTypes.slice()
      this.showPayTypePanel = false
    },
    clearPayTypePanel() {
      this.payTypes = []
      this.tempPayTypes = []
      this.showPayTypePanel = false
    },
    cancelPayTypePanel() {
      this.showPayTypePanel = false
    },
    onArrearChange(e) {
      // 如果选中了"欠款"，showArrear=true；否则=false（中文注释）
      this.showArrear = e.detail.value.includes('arrear')
    },
    onTimeTypeChange(e) {
      this.timeTypeIndex = e.detail.value
    },
    // H5平台原生select的change事件处理（中文注释）
    onTimeTypeChangeNative(e) {
      const val = e.target ? e.target.value : 0
      this.timeTypeIndex = Number(val) || 0
    },
    onDateAChange(e) {
      // uni-datetime-picker 直接返回日期字符串，不在 e.detail.value 中（中文注释）
      this.dateA = e || ''
    },
    onDateBChange(e) {
      // uni-datetime-picker 直接返回日期字符串，不在 e.detail.value 中（中文注释）
      this.dateB = e || ''
    },
    onRangeModeChange(e) {
      // 从原生select事件中获取选中的索引值（中文注释）
      const val = e.target ? e.target.value : e.detail ? e.detail.value : 0
      this.rangeModeIndex = Number(val) || 0
      console.log('[onRangeModeChange] 触发了！')
      console.log('[onRangeModeChange] 当前值:', this.rangeModeIndex)
      console.log(
        '[onRangeModeChange] 当前选项:',
        this.rangeModeOptions[this.rangeModeIndex]
      )
      // 触发查询（中文注释）
      this.page = 1
      this.fetch()
    },
    onRoomStatusChange(e) {
      this.roomStatusIndex = e.detail.value
    },
    // 工具：toggle 选中（中文注释）
    onToggle(arr, val) {
      const i = arr.indexOf(val)
      if (i === -1) arr.push(val)
      else arr.splice(i, 1)
    },
    // 加载房型（中文注释）
    async loadRoomTypes() {
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        if (!hotel.hotel_id) return
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'getRoomListWithSpec', hotel_id: hotel.hotel_id },
        })
        if (result && result.code === 0) {
          this.roomTypeOptions = (result.data || []).map((g) => ({
            id: g.hotel_spec_id || g.id,
            name: g.hotel_spec_name || g.name,
          }))
          // 初始化房型选择数据（中文注释）
          this.roomTypeSelectData = this.roomTypeOptions.map((rt) => ({
            value: rt.id,
            text: rt.name,
          }))
        }
      } catch (e) {}
    },
    // 拼装并查询（中文注释）
    async fetch() {
      try {
        this.loading = true
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const timeTypeMap = ['planned', 'actual', 'order']
        const payload = {
          action: 'queryOrders',
          hotel_id: hotel.hotel_id,
          timeType: timeTypeMap[this.timeTypeIndex] || '',
          dateA: this.dateA,
          dateB: this.dateB,
          rangeMode: this.rangeModeIndex === 0 ? '30d' : 'all', // 时间范围模式（中文注释）
          room_statuses: this.roomStatuses,
          channels: this.channels,
          spec_ids: this.specIds,
          pay_types: this.payTypes,
          keyword: this.keyword,
          show_arrear: this.showArrear, // 是否只显示欠款订单（中文注释）
          quick: this.quick,
          page: this.page,
          pageSize: this.pageSize,
        }

        // ===== 关键字“综合查询”调试日志开始（中文注释） =====
        try {
          console.log('🟦[OrderIndex][DEBUG-keyword] 本次查询关键字原始值:', this.keyword)
          console.log(
            '🟦[OrderIndex][DEBUG-keyword] 关键字类型/长度:',
            typeof this.keyword,
            this.keyword ? this.keyword.length : 0
          )
          console.log(
            '🟦[OrderIndex][DEBUG-keyword] 关键字按字符遍历:',
            (this.keyword || '')
              .split('')
              .map((ch, idx) => ({
                idx,
                ch,
                codePoint: ch.codePointAt(0),
              }))
          )
          console.log(
            '🟦[OrderIndex][DEBUG-keyword] 关键字 URL 编码:',
            encodeURIComponent(this.keyword || '')
          )
          console.log(
            '🟦[OrderIndex][DEBUG-keyword] 即将发送的 payload.keyword:',
            payload.keyword
          )
        } catch (e) {
          console.warn('[OrderIndex][DEBUG-keyword] 关键字调试日志输出失败:', e)
        }
        // ===== 关键字“综合查询”调试日志结束（中文注释） =====

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: payload,
        })
        if (result && result.code === 0) {
          // 后端已过滤维修房订单，直接使用返回数据（中文注释）
          this.rows = (result.data && result.data.list) || []
          this.total = (result.data && result.data.total) || 0 // 获取总记录数（中文注释）
          // 调试：打印后端 debug（中文注释）
          try {
            if (result.data && result.data.debug) {
              console.log(
                '[OrderIndex][DEBUG] 后端诊断信息:',
                JSON.stringify(result.data.debug, null, 2)
              )
            }
            console.log('[OrderIndex] 本次查询统计:', {
              quick: this.quick,
              timeTypeIndex: this.timeTypeIndex,
              dateA: this.dateA,
              dateB: this.dateB,
              rows: this.rows.length,
              total: this.total,
            })

            // ===== 关键字“综合查询”结果调试：查看房客姓名中包含“张”的记录（中文注释） =====
            try {
              const kw = (this.keyword || '').trim()
              const hasZhangInKw = kw.includes('张')
              const rowsWithZhang = (this.rows || []).filter(
                (x) =>
                  (x.tenant_name && String(x.tenant_name).includes('张')) ||
                  (x.room_guest_name && String(x.room_guest_name).includes('张'))
              )
              console.log('🟩[OrderIndex][DEBUG-keyword] 当前关键字:', kw)
              console.log(
                '🟩[OrderIndex][DEBUG-keyword] 关键字中是否包含“张”:',
                hasZhangInKw
              )
              console.log(
                '🟩[OrderIndex][DEBUG-keyword] 本次返回数据总条数:',
                (this.rows || []).length
              )
              console.log(
                '🟩[OrderIndex][DEBUG-keyword] 返回数据中房客姓名含“张”的条数:',
                rowsWithZhang.length
              )
              console.log(
                '🟩[OrderIndex][DEBUG-keyword] 含“张”的记录示例(最多前5条):',
                rowsWithZhang.slice(0, 5).map((x) => ({
                  ord_id: x.ord_id,
                  tenant_name: x.tenant_name,
                  room_guest_name: x.room_guest_name,
                  phone_no: x.phone_no,
                }))
              )
            } catch (e) {
              console.warn(
                '[OrderIndex][DEBUG-keyword] 结果调试日志输出失败(检查含“张”的记录):',
                e
              )
            }
            // ===== 关键字“综合查询”结果调试结束（中文注释） =====
          } catch (e) {}

          // 调试：查看取消分房的数据（中文注释）
          try {
            const unassignedRows = this.rows.filter(
              (x) => x.is_assigned === false
            )
            if (unassignedRows.length > 0) {
              console.log(
                '🔍 前端接收到取消分房数据:',
                unassignedRows.length,
                '条'
              )
              console.log('🔍 取消分房数据示例:', unassignedRows.slice(0, 2))
            } else {
              console.log(
                '🔍 前端未接收到取消分房数据，总数据条数:',
                this.rows.length
              )
              // 检查前3条数据的 is_assigned 字段（中文注释）
              if (this.rows.length > 0) {
                console.log(
                  '🔍 前3条数据的 is_assigned 值:',
                  this.rows.slice(0, 3).map((x) => ({
                    ord_id: x.ord_id,
                    is_assigned: x.is_assigned,
                    type: typeof x.is_assigned,
                  }))
                )
              }
            }
          } catch (e) {
            console.warn('调试日志输出失败:', e)
          }
        } else {
          this.rows = []
          this.total = 0
          uni.showToast({ title: result.message || '查询失败', icon: 'none' })
        }
      } catch (e) {
        this.rows = []
        uni.showToast({ title: '查询失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    // 查询按钮（重置左侧菜单到全部）（中文注释）
    handleQuery() {
      this.quick = 'all'
      this.page = 1
      this.fetch()
      this.loadStatistics() // 查询后重新加载统计（中文注释）
    },
    // 左侧快捷（中文注释）
    handleQuick(code) {
      this.quick = code
      this.page = 1

      // 根据快捷菜单项，自动填充右侧筛选条件（中文注释）
      const today = new Date()
      const todayStr = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

      // 先清空所有筛选条件（中文注释）
      this.timeTypeIndex = 0
      this.dateA = ''
      this.dateB = ''
      this.roomStatuses = []
      this.tempRoomStatuses = []
      this.channels = []
      this.tempChannels = []
      this.specIds = []
      this.tempSpecIds = []
      this.payTypes = []
      this.tempPayTypes = []
      this.showArrear = false
      this.keyword = ''

      // 根据快捷菜单项设置对应的筛选条件（中文注释）
      if (code === 'all') {
        // 全部：已经清空所有条件（中文注释）
      } else if (code === 'today_not_checkin') {
        // 今日未入住：check_in_time_str = 当日，且 room_status = "已预订"
        this.timeTypeIndex = 0 // 预计入离时间
        this.dateA = todayStr
        this.dateB = todayStr
        this.roomStatuses = ['已预订']
        this.tempRoomStatuses = ['已预订']
      } else if (code === 'today_checked_in') {
        // 今日已入住：check_in_time_str = 当日，且 room_status IN ("已入住", "已退房")
        this.timeTypeIndex = 0 // 预计入离时间（与后端统计一致）
        this.dateA = todayStr
        this.dateB = todayStr
        // 为了与左侧统计和用户预期一致，右侧房间状态也显示为“已入住”（中文注释）
        this.roomStatuses = ['已入住', '已退房']
        this.tempRoomStatuses = ['已入住', '已退房']
      } else if (code === 'today_not_checkout') {
        // 今日未离店：房间状态=已入住，预计离店时间=今天（中文注释）
        this.timeTypeIndex = 0 // 预计入离时间
        this.dateA = todayStr
        this.dateB = todayStr
        this.roomStatuses = ['已预订', '已入住']
        this.tempRoomStatuses = ['已预订', '已入住']
      } else if (code === 'today_checked_out') {
        // 今日已离店：check_out_time_str = 当日，且 room_status = "已退房"
        this.timeTypeIndex = 0 // 预计入离时间（与后端统计一致）
        this.dateA = todayStr
        this.dateB = todayStr
        this.roomStatuses = ['已退房']
        this.tempRoomStatuses = ['已退房']
      } else if (code === 'current_inhouse') {
        // 当前在店：房间状态=已入住（中文注释）
        this.roomStatuses = ['已入住']
        this.tempRoomStatuses = ['已入住']
      } else if (code === 'current_arrears') {
        // 当前欠款：勾选欠款复选框（中文注释）
        this.showArrear = true
      } else if (code === 'all_cancelled') {
        // 所有取消：按主单取消展示明细；右侧不叠加房间状态，避免漏出（中文注释）
        this.roomStatuses = ['已取消']
        this.tempRoomStatuses = ['已取消']
      }

      // 自动触发查询（中文注释）
      this.fetch()
    },
    changePage(p) {
      this.page = Math.max(1, Math.min(p, this.totalPages))
      this.fetch()
    },
    // 跳转到首页（中文注释）
    goToFirstPage() {
      if (this.page > 1) {
        this.page = 1
        this.fetch()
      }
    },
    // 跳转到末页（中文注释）
    goToLastPage() {
      if (this.page < this.totalPages) {
        this.page = this.totalPages
        this.fetch()
      }
    },
    // 跳转到指定页（中文注释）
    goToPage(p) {
      if (p !== '...' && p !== this.page) {
        this.page = p
        this.fetch()
      }
    },
    formatMoney(v) {
      return typeof v === 'number' ? v.toFixed(2) : (Number(v) || 0).toFixed(2)
    },
    // 列表行唯一 key（与 v-for :key 一致，用于悬浮 tips）（中文注释）
    rowKey(row, idx) {
      return (row && row.ord_id) + '_' + (row && row.room_number) + '_' + idx
    },
    onRowMouseEnter(row, idx) {
      this.hoverRowKey = this.rowKey(row, idx)
    },
    onRowMouseLeave() {
      this.hoverRowKey = null
    },
    // 获取房间状态的样式类（中文注释）
    getRoomStatusClass(status) {
      const statusMap = {
        已预订: 'status-reserved',
        已入住: 'status-occupied',
        已退房: 'status-checkout',
        已取消: 'status-cancelled',
        维修: 'status-maintenance',
      }
      return statusMap[status] || ''
    },
    // 判断是否显示财务计入标识（中文注释）
    showFinancialBadge(row) {
      // 只有当订单状态或房间状态为"已取消"时才显示财务标识（中文注释）
      return row.ord_status === '已取消' || row.room_status === '已取消'
    },
    // 查看详情（中文注释）
    viewDetail(row) {
      if (!row || !row.ord_id) return

      // 获取日期范围参数（使用当前筛选的日期范围）（中文注释）
      const startDate = this.dateA || ''
      const endDate = this.dateB || ''

      // 弹窗方式打开订单详情（中文注释）
      this.viewOrderModalParams = { ordId: row.ord_id, startDate, endDate }
      this.showViewOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.open()
        } catch (e) {
          console.warn('打开弹窗失败:', e)
        }
      })
    },
    // 关闭订单详情弹窗（中文注释）
    closeViewOrderModal() {
      this.showViewOrderModal = false
      try {
        this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.close()
      } catch (e) {}
      // 关闭弹窗后重新加载列表和统计数据（中文注释）
      this.fetch()
      this.loadStatistics()
    },

    // 打开 OCR 预览弹窗（从导航栏触发）（中文注释）
    openOcrPreviewFromHeader() {
      console.log('🔍 [OrderIndex] 收到导航栏 OCR 按钮点击事件')
      this.showOcrPreviewModal = true
      this.$nextTick(() => {
        try {
          this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.open()
        } catch (e) {
          console.warn('打开 OCR 弹窗失败:', e)
        }
      })
    },

    // 关闭 OCR 预览弹窗（中文注释）
    closeOcrPreviewModal() {
      this.showOcrPreviewModal = false
      try {
        this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.close()
      } catch (e) {}
    },

    // 处理 OCR 识别成功（中文注释）
    handleOcrPreviewSuccess(data) {
      console.log('✅ [OrderIndex] OCR 识别成功:', data)
      // 关闭 OCR 弹窗
      this.closeOcrPreviewModal()
      // 刷新订单列表
      this.fetch()
      this.loadStatistics()
    },

    // 处理需要刷新的事件（来自子弹窗操作，如办理入住/退房/编辑等）（中文注释）
    handleNeedRefresh(data) {
      console.log('[DEBUG-OrderIndex] ===== 收到 needRefresh 事件 =====')
      console.log('[DEBUG-OrderIndex] 事件数据:', data)
      console.log('[DEBUG-OrderIndex] fromPage:', data.fromPage)
      console.log('[DEBUG-OrderIndex] 当前查询条件:', {
        quick: this.quick,
        timeTypeIndex: this.timeTypeIndex,
        dateA: this.dateA,
        dateB: this.dateB,
        roomStatuses: this.roomStatuses,
        channels: this.channels,
        specIds: this.specIds,
        payTypes: this.payTypes,
        showArrear: this.showArrear,
        keyword: this.keyword,
        page: this.page,
      })

      // 只有来源是 'order-list' 的事件才刷新订单列表页面（中文注释）
      if (data.fromPage === 'order-list') {
        console.log(
          '[DEBUG-OrderIndex] 是从订单列表页打开的，开始刷新订单列表数据...'
        )
        // 立即刷新列表和统计数据（带当前查询条件，中文注释）
        this.fetch()
        this.loadStatistics()

        // 显示操作成功提示（中文注释）
        if (data && data.action) {
          const actionMap = {
            check_in: '办理入住',
            check_out: '办理退房',
            cancel_check_in: '取消入住',
            cancel_check_out: '取消退房',
            edit_order: '编辑订单',
            cancel_order: '取消订单',
          }
          const actionName = actionMap[data.action] || '操作'
          console.log(`[DEBUG-OrderIndex] ${actionName}成功，订单列表已刷新`)
        }
      } else {
        console.log(
          '[DEBUG-OrderIndex] 不是从订单列表页打开的 (fromPage=' +
            data.fromPage +
            ')，不刷新订单列表数据'
        )
      }
      console.log('[DEBUG-OrderIndex] ===== needRefresh 处理完成 =====')
    },
  },
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
/* 与 SettingLayout.vue 左侧菜单样式保持一致（中文注释） */
.sidebar {
  width: 220px;
  min-width: 220px;
  background: #fff;
  border-right: 1px solid #e1e5e9;
  padding: 12px;
  overflow-y: auto;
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
  display: flex;
  justify-content: space-between;
  align-items: center;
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
.menu-item .count {
  font-size: 11px;
  color: #7f8c8d;
  margin-left: 4px;
  font-weight: 600;
}
.menu-item:hover .count {
  color: #3498db;
}
.menu-item.active .count {
  color: #ffffff;
}
.main {
  flex: 1;
  padding: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.filters {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}
.filter-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.filter-item {
  display: flex;
  align-items: center;
  gap: 6px;
}
.filter-item .label {
  color: #5a6c7d;
  font-size: 12px;
}
.select {
  min-width: 100px;
  height: 32px;
  line-height: 32px;
  padding: 0 8px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #2c3e50;
  font-size: 12px;
  cursor: pointer;
  user-select: none;
}
.date-picker {
  width: 150px;
}
.multi-box {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  max-width: 560px;
}
.chk {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #2c3e50;
}
.filter-item.keyword {
  flex: 1;
  min-width: 200px;
}
.input {
  flex: 1;
  height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 12px;
}
.query-btn {
  height: 32px;
  padding: 0 16px;
  border: 1px solid #3498db;
  color: #2980b9;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%);
  font-size: 13px;
  line-height: 32px;
}
.table {
  margin-top: 10px;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  overflow: visible;
  display: flex;
  flex-direction: column;
}
.thead,
.tr {
  display: grid;
  grid-template-columns: 70px 120px 100px 90px 110px 80px 150px 150px 150px 150px 110px 110px 80px 70px 200px;
  align-items: center;
}
.tr-with-tooltip {
  position: relative;
}
.companion-tooltip {
  position: absolute;
  left: 0;
  bottom: 100%;
  margin-bottom: 4px;
  padding: 8px 12px;
  max-width: 320px;
  background: #333;
  color: #fff;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-line;
  word-break: break-all;
  border-radius: 6px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
  z-index: 100;
  pointer-events: none;
}
.thead {
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 1px solid #e8ecef;
  color: #5a6c7d;
  font-size: 12px;
  font-weight: 600;
}
.tbody {
  max-height: calc(100vh - 260px);
  min-height: calc(
    94vh - 260px
  ); /* 设置最小高度，参考弹窗高度94vh，确保combox下拉框有足够空间显示（中文注释） */
  overflow: auto;
}
.td,
.th {
  padding: 8px 10px;
  color: #2c3e50;
  font-size: 12px;
}
.td {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.state {
  padding: 40px;
  text-align: center;
  color: #95a5a6;
  font-size: 14px;
}

/* 标识列样式（中文注释） */
.td-badges {
  padding: 4px 6px !important;
  overflow: visible !important;
}
.td-tooltip-anchor {
  position: relative;
}
.badges-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
}
.badge {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
  text-align: center;
  cursor: help;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  min-width: 40px;
}
/* 取消分房标识 - 橙色（中文注释） */
.badge-unassigned {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: #ffffff;
  border: 1px solid #ef6c00;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
}
.badge-unassigned:hover {
  background: linear-gradient(135deg, #fb8c00 0%, #e65100 100%);
  transform: scale(1.05);
  box-shadow: 0 2px 4px rgba(255, 152, 0, 0.4);
}
/* 计入财务标识 - 绿色（中文注释） */
.badge-included {
  background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
  color: #ffffff;
  border: 1px solid #2e7d32;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
}
.badge-included:hover {
  background: linear-gradient(135deg, #43a047 0%, #2e7d32 100%);
  transform: scale(1.05);
  box-shadow: 0 2px 4px rgba(76, 175, 80, 0.4);
}
/* 不计入财务标识 - 红色（中文注释） */
.badge-excluded {
  background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  color: #ffffff;
  border: 1px solid #c62828;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
}
.badge-excluded:hover {
  background: linear-gradient(135deg, #e53935 0%, #c62828 100%);
  transform: scale(1.05);
  box-shadow: 0 2px 4px rgba(244, 67, 54, 0.4);
}

/* 房间状态样式（参照index.vue的颜色定义）（中文注释） */
.td.status-reserved,
.td.status-occupied,
.td.status-checkout,
.td.status-cancelled,
.td.status-maintenance {
  font-weight: 600;
  text-align: center;
  border-radius: 4px;
  padding: 6px 8px;
  font-size: 11px;
  display: inline-block;
  min-width: 60px;
}

/* 已预订状态 - 绿色渐变（中文注释） */
.td.status-reserved {
  background: linear-gradient(135deg, #58d68d 0%, #27ae60 100%);
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  box-shadow: 0 1px 3px rgba(88, 214, 141, 0.3);
}

/* 已入住状态 - 粉红色渐变（中文注释） */
.td.status-occupied {
  background: linear-gradient(135deg, #ffb6c1 0%, #ff9fac 100%);
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  box-shadow: 0 1px 3px rgba(255, 182, 193, 0.3);
}

/* 已退房状态 - 天蓝色渐变（中文注释） */
.td.status-checkout {
  background: linear-gradient(135deg, #87ceeb 0%, #5f9ea0 100%);
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  box-shadow: 0 1px 3px rgba(135, 206, 235, 0.3);
}

/* 已取消状态 - 浅灰色渐变（中文注释） */
.td.status-cancelled {
  background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
  color: #424242;
  border: 1px solid #9e9e9e;
  text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 维修状态 - 深灰色渐变（中文注释） */
.td.status-maintenance {
  background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
  color: #424242;
  border: 1px solid #9e9e9e;
  text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 骨架屏样式（中文注释） */
.skeleton-wrapper {
  width: 100%;
  padding: 0;
}
.skeleton-row {
  display: grid;
  grid-template-columns: 70px 120px 100px 90px 110px 80px 150px 150px 150px 150px 110px 110px 80px 70px 200px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f1f3f5;
}
.skeleton-row:nth-child(even) {
  background: rgba(235, 243, 253, 0.25);
}
.skeleton-cell {
  padding: 8px 10px;
}
.skeleton-block {
  height: 16px;
  background: linear-gradient(90deg, #e8ecef 25%, #f8f9fa 50%, #e8ecef 75%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
.tr:nth-child(even) {
  background: rgba(235, 243, 253, 0.25);
}
.tr:hover {
  background: rgba(52, 152, 219, 0.15);
} /* 鼠标悬停高亮效果（中文注释） */
/* 可点击行样式（中文注释） */
.tr-clickable {
  cursor: pointer;
  transition: all 0.2s ease;
}
.tr-clickable:hover {
  background: linear-gradient(90deg, #e3f2fd 0%, #f5f5f5 100%);
  transform: translateX(2px);
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.15);
}
.pager {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-btn {
  min-width: 36px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #5a6c7d;
  font-size: 13px;
  transition: all 0.2s;
}
.pg-btn:hover:not(:disabled) {
  border-color: #3498db;
  color: #2980b9;
  background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
}
.pg-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.page-numbers {
  display: flex;
  align-items: center;
  gap: 6px;
}
.page-num {
  min-width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #fff;
  color: #5a6c7d;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.page-num:hover:not(.ellipsis):not(.active) {
  border-color: #3498db;
  color: #2980b9;
  background: #ebf3fd;
}
.page-num.active {
  border-color: #3498db;
  background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
  color: #fff;
  font-weight: 600;
}
.page-num.ellipsis {
  border: none;
  background: transparent;
  cursor: default;
  pointer-events: none;
}
.pg-info {
  color: #5a6c7d;
  font-size: 12px;
  margin-left: 8px;
}
.select-wrapper {
  min-width: 160px;
  height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #2c3e50;
  cursor: pointer;
}
.select-wrapper:active {
  opacity: 0.85;
}
.select-wrapper::after {
  display: none;
}
.select-text {
  flex: 1;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.select-arrow {
  color: #5a6c7d;
  font-size: 10px;
  margin-left: 6px;
}

/* 渠道筛选样式（中文注释） */
.channel-filter {
  position: relative;
  flex-direction: column !important;
  align-items: flex-start !important;
}
.channel-select-wrapper {
  min-width: 120px;
  height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #2c3e50;
  cursor: pointer;
}
.channel-select-wrapper:hover {
  border-color: #3498db;
}
.channel-display {
  flex: 1;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.arrow {
  color: #5a6c7d;
  font-size: 10px;
  margin-left: 6px;
}
.channel-panel {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 99999; /* 提高层级，确保不被容器遮挡（中文注释） */
  min-width: 300px;
  max-height: 360px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #e8ecef;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}
.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: #2c3e50;
}
.close-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  color: #5a6c7d;
  transition: all 0.2s;
}
.close-btn:hover {
  background: #e8ecef;
  color: #2c3e50;
}
.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}
.panel-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-top: 1px solid #e8ecef;
  background: #f8f9fa;
}
.panel-btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cancel-btn {
  border: 1px solid #d5dbdb;
  background: #fff;
  color: #5a6c7d;
}
.cancel-btn:hover {
  background: #f8f9fa;
  border-color: #c1c7cd;
}
.confirm-btn {
  border: 1px solid #3498db;
  background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
  color: #fff;
}
.confirm-btn:hover {
  background: linear-gradient(180deg, #2980b9 0%, #2471a3 100%);
}
/* 面板内容区滚动条样式（中文注释） */
.panel-content::-webkit-scrollbar {
  width: 8px;
}
.panel-content::-webkit-scrollbar-track {
  background: #f1f3f5;
  border-radius: 4px;
}
.panel-content::-webkit-scrollbar-thumb {
  background: #adb5bd;
  border-radius: 4px;
}
.panel-content::-webkit-scrollbar-thumb:hover {
  background: #868e96;
}

/* 弹窗样式（中文注释） */
::v-deep .uni-popup {
  z-index: 8000; /* 模态弹窗层级：6000-9999 范围 */
}
::v-deep .uni-popup__mask {
  background-color: rgba(44, 62, 80, 0.4);
  backdrop-filter: blur(3px);
  z-index: 8000; /* 遮罩层与弹窗同级 */
}
::v-deep .uni-popup__wrapper {
  position: fixed;
  z-index: 8001; /* 弹窗内容层级 */
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
