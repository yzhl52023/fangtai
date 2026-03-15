<template>
  <!-- 财务收支记录页面（中文注释） -->
  <view class="finance-order-page">
    <!-- 顶部导航（中文注释） -->
    <FangtaiNavHeader active="reports" />

    <!-- 页面主体：左侧导航 + 右侧内容（中文注释） -->
    <view class="layout">
      <!-- 左侧导航：统一使用 FangtaiReportNav 组件（中文注释） -->
      <FangtaiReportNav active="order_finance" />

      <!-- 右侧主体（中文注释） -->
      <scroll-view class="main" scroll-y="true">
        <!-- 查询条件（中文注释） -->
        <view class="filters">
          <view class="filter-row">
            <!-- 日期快捷选择（中文注释） -->
            <view class="filter-item">
              <!-- #ifdef H5 -->
              <select
                class="date-shortcut-select"
                v-model="dateShortcutIndex"
                @change="onDateShortcutChangeNative"
              >
                <option
                  v-for="(item, index) in dateShortcuts"
                  :key="index"
                  :value="index"
                >
                  {{ item.label }}
                </option>
              </select>
              <!-- #endif -->
              <!-- #ifndef H5 -->
              <picker
                mode="selector"
                :range="dateShortcuts"
                range-key="label"
                :value="dateShortcutIndex"
                @change="onDateShortcutChange"
              >
                <view class="select">{{
                  dateShortcuts[dateShortcutIndex].label
                }}</view>
              </picker>
              <!-- #endif -->
            </view>

            <!-- 日期A（中文注释） -->
            <view class="filter-item">
              <uni-datetime-picker
                v-model="dateA"
                type="date"
                :clear-icon="true"
                placeholder="开始日期"
                @change="onDateAChange"
                class="date-picker"
              />
            </view>

            <!-- 至（中文注释） -->
            <view class="filter-item">
              <text class="label">至</text>
            </view>

            <!-- 日期B（中文注释） -->
            <view class="filter-item">
              <uni-datetime-picker
                v-model="dateB"
                type="date"
                :clear-icon="true"
                placeholder="结束日期"
                @change="onDateBChange"
                class="date-picker"
              />
            </view>

            <!-- 订单号（中文注释） -->
            <view class="filter-item">
              <input
                class="text-input"
                v-model="orderNoFilter"
                placeholder="输入订单号"
                @confirm="handleQuery"
              />
            </view>

            <!-- 操作人（多选，使用模态弹窗，中文注释） -->
            <view class="filter-item">
              <view class="operator-select-wrapper" @click="openOperatorModal">
                <text class="operator-display">{{ operatorDisplayText }}</text>
                <text class="arrow">▼</text>
              </view>
            </view>

            <!-- 包含不计财务（中文注释） -->
            <view class="filter-item">
              <checkbox-group @change="onIncludeNonBillableChange">
                <label class="chk">
                  <checkbox value="include" :checked="includeNonBillable" />
                  包含不计财务
                </label>
              </checkbox-group>
              <!-- 查询按钮（中文注释） -->
              <button class="query-btn" @click="handleQuery">查询</button>
            </view>

            <!-- 弹性空白（中文注释） -->
            <view class="filter-spacer"></view>

            <!-- 导出Excel按钮（中文注释） -->
            <view class="filter-item">
              <button class="export-btn" @click="handleExportExcel">
                <text class="export-icon">📊</text>
                <text>导出Excel</text>
              </button>
            </view>

            <!-- 统计说明按钮（中文注释） -->
            <view class="filter-item">
              <button class="help-btn" @click="showExplanation = true">
                <text class="help-icon">❓</text>
                <text>统计说明</text>
              </button>
            </view>
          </view>
        </view>

        <!-- 统计数字：按支付类型分类统计（中文注释） -->
        <view class="stats-container" v-if="chartData.categories.length > 0">
          <view class="stats-header">
            <text class="stats-title">支付方式统计（收入 - 支出）</text>
          </view>
          <view class="stats-grid">
            <view
              class="stat-item"
              v-for="(category, index) in chartData.categories"
              :key="index"
            >
              <text class="stat-label">{{ category }}</text>
              <text
                class="stat-value"
                :class="
                  chartData.series[0].data[index] >= 0 ? 'positive' : 'negative'
                "
              >
                ¥{{ formatMoney(chartData.series[0].data[index]) }}
              </text>
            </view>
          </view>
        </view>

        <!-- 数据列表（中文注释） -->
        <view class="detail-table">
          <view class="table-header">
            <text class="th th-ord-id">订单号</text>
            <text class="th th-tenant">登记名</text>
            <text class="th th-type">类型</text>
            <text class="th th-amount">金额</text>
            <text class="th th-pay-type">支付方式</text>
            <text class="th th-time">记账时间</text>
            <text class="th th-operator">操作员</text>
            <text class="th th-status">订单状态</text>
            <text class="th th-action">操作</text>
          </view>
          <view class="table-body" v-if="!loading && paymentList.length > 0">
            <view
              class="table-row"
              v-for="(payment, index) in paymentList"
              :key="payment.ord_payments_id"
            >
              <text class="td td-ord-id">{{ payment.ord_id || '-' }}</text>
              <text class="td td-tenant">{{ payment.tenant_name || '-' }}</text>
              <text
                :class="[
                  'td',
                  'td-type',
                  ['退押金', '退款'].indexOf(payment.pay_action) !== -1
                    ? 'negative'
                    : 'positive',
                ]"
              >
                {{ payment.pay_action || '-' }}
              </text>
              <text
                :class="[
                  'td',
                  'td-amount',
                  ['退押金', '退款'].indexOf(payment.pay_action) !== -1
                    ? 'negative'
                    : 'positive',
                ]"
              >
                ¥{{ formatMoney(payment.pay_amount) }}
              </text>
              <text class="td td-pay-type">{{ payment.pay_type || '-' }}</text>
              <text class="td td-time">{{ payment.pay_time_str || '-' }}</text>
              <text class="td td-operator">{{
                payment.operator_name || '-'
              }}</text>
              <text class="td td-status">{{ payment.ord_status || '-' }}</text>
              <view class="td td-action">
                <text
                  class="action-link"
                  @click="viewOrderDetail(payment.ord_id)"
                  >查看详细</text
                >
              </view>
            </view>
          </view>
          <view class="loading-state" v-else-if="loading">
            <text class="loading-text">加载中...</text>
          </view>
          <view class="no-data" v-else>暂无数据</view>
        </view>

        <!-- 分页（参考 fangtai-order-index.vue，中文注释） -->
        <view class="pager" v-if="total > 0">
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

        <!-- 订单详情弹窗（只读模式，参考 fangtai-order-index.vue，中文注释） -->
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
                :fromPageProp="'finance-order'"
                :readOnly="true"
                @close="closeViewOrderModal"
              />
            </view>
          </view>
        </uni-popup>

        <!-- 操作人选择弹窗（中文注释） -->
        <view
          v-if="showOperatorModal"
          class="operator-modal-mask"
          @click="closeOperatorModal"
        >
          <view class="operator-modal" @click.stop>
            <view class="operator-modal-header">
              <text class="operator-modal-title">选择操作人</text>
              <text class="operator-modal-close" @click="closeOperatorModal"
                >✕</text
              >
            </view>
            <view class="operator-modal-body">
              <!-- 使用自定义 checkbox UI，完全抛弃 uni-app 的 checkbox 组件（中文注释） -->
              <view
                v-for="option in operatorOptions"
                :key="option.value"
                class="operator-modal-item"
                @click="toggleOperatorItem(option.value)"
              >
                <view
                  :class="[
                    'custom-checkbox',
                    tempOperators.includes(option.value) ? 'checked' : '',
                  ]"
                >
                  <text
                    v-if="tempOperators.includes(option.value)"
                    class="check-icon"
                    >✓</text
                  >
                </view>
                <text class="operator-modal-label">{{ option.text }}</text>
              </view>
            </view>
            <view class="operator-modal-footer">
              <button
                class="operator-modal-btn cancel"
                @click="cancelOperatorModal"
              >
                取消
              </button>
              <button
                class="operator-modal-btn confirm"
                @click="confirmOperatorModal"
              >
                确定
              </button>
            </view>
          </view>
        </view>

        <!-- 统计说明弹窗（中文注释） -->
        <view
          v-if="showExplanation"
          class="explanation-mask"
          @click="showExplanation = false"
        >
          <view class="explanation-modal" @click.stop>
            <view class="explanation-header">
              <text class="explanation-title"
                >📊 订单收支财务报表 - 统计说明</text
              >
              <text class="explanation-close" @click="showExplanation = false"
                >✕</text
              >
            </view>
            <view class="explanation-body">
              <view class="explanation-section">
                <text class="section-title">📌 数据来源</text>
                <text class="section-text"
                  >订单收支记录的是所有客房订单的收款和退款情况，包括房费、押金、额外消费等。</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">⏰ 统计时间说明</text>
                <text class="section-text"
                  >• <text class="highlight">统计基准</text>：按<text
                    class="highlight"
                    >收支记账时间</text
                  >（payment_time）进行统计</text
                >
                <text class="section-text"
                  >• 筛选日期范围时，判断收支记账时间是否在选定区间内</text
                >
                <text class="section-text"
                  >• 收支记账时间是操作员办理收款/退款时的时间</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">💰 统计规则</text>
                <text class="section-text"
                  >•
                  <text class="highlight">收款类型</text
                  >：收款、收押金、其他消费（算作收入）</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">退款类型</text
                  >：退押金、退款（算作支出）</text
                >
                <text class="section-text"
                  >• <text class="highlight">净收益</text>：所有收入 -
                  所有支出</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">📊 支付方式统计</text>
                <text class="section-text"
                  >按不同支付方式（现金、微信、支付宝、POS等）分别统计收支，计算每种支付方式的净收益。</text
                >
                <text class="section-text"
                  >帮助您了解客人使用的支付偏好和各支付渠道的资金情况。</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">🔍 筛选功能</text>
                <text class="section-text"
                  >•
                  <text class="highlight">日期范围</text
                  >：根据记账时间筛选，只统计指定时间段的收支</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">订单号</text
                  >：查看特定订单的所有收支记录</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">操作人</text
                  >：查看特定操作员经手的收支</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">包含不计财务</text
                  >：可选择是否包含标记为"不计入财务"的记录</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">💡 使用建议</text>
                <text class="section-text"
                  >• 每笔收款和退款都会自动记录，无需手动添加</text
                >
                <text class="section-text"
                  >• 定期核对报表，确保收支与实际对账</text
                >
                <text class="section-text"
                  >• 点击"查看详细"可跳转到订单详情，查看完整信息</text
                >
                <text class="section-text"
                  >• 订单收支与记账本收支是分开统计的，互不影响</text
                >
              </view>
            </view>
            <view class="explanation-footer">
              <button class="explanation-btn" @click="showExplanation = false">
                知道了
              </button>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
// 导入组件（中文注释）
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'
import FangtaiReportNav from './components/FangtaiReportNav.vue'
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
import uniDataCheckbox from '@/uni_modules/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import OpOrder from '@/pages/fangtai/op-order.vue' // 引入订单详情组件（中文注释）

export default {
  components: {
    FangtaiNavHeader,
    FangtaiReportNav,
    uniDatetimePicker,
    uniDataCheckbox,
    uniPopup,
    OpOrder,
  },
  async onLoad() {
    // 页面权限守卫：订单收支报表 P004（resource_code: fangtai_finance_order）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] onLoad fangtai-finance-order')
      const ok = await guardPage('fangtai_finance_order')
      if (!ok) return
    } catch (e) {
      console.warn(
        '[page-guard] fangtai_finance_order failed or not loaded:',
        e
      )
    }
  },
  async onShow() {
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] onShow fangtai-finance-order')
      const ok = await guardPage('fangtai_finance_order')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] onShow fangtai_finance_order failed:', e)
    }
  },
  data() {
    return {
      // 日期快捷选择（中文注释）
      dateShortcuts: [
        { label: '今天', value: 'today' },
        { label: '昨天', value: 'yesterday' },
        { label: '本周', value: 'week' },
        { label: '本月', value: 'month' },
        { label: '过去7天', value: 'last7' },
        { label: '过去30天', value: 'last30' },
        { label: '自定义日期', value: 'custom' },
      ],
      dateShortcutIndex: 5, // 默认过去30天（中文注释）

      // 筛选条件（中文注释）
      dateA: '',
      dateB: '',
      orderNoFilter: '', // 订单号筛选（中文注释）
      selectedOperators: [], // 选中的操作人ID列表（中文注释）
      includeNonBillable: false, // 是否包含不计财务的订单（中文注释）

      // 操作人多选（使用模态弹窗，中文注释）
      showOperatorModal: false,
      tempOperators: [],
      operatorOptions: [], // 操作人选项列表（中文注释）

      // 收支列表（中文注释）
      paymentList: [],
      loading: false,

      // 分页（中文注释）
      page: 1,
      pageSize: 20,
      total: 0,
      totalPages: 1,

      // 统计图表数据（中文注释）
      chartData: {
        categories: [],
        series: [
          {
            name: '收入-支出',
            data: [],
          },
        ],
      },
      chartOpts: {
        color: ['#3498db'],
        padding: [15, 15, 0, 5],
        enableScroll: false,
        legend: {},
        xAxis: {
          disableGrid: true,
        },
        yAxis: {
          data: [
            {
              min: 0,
            },
          ],
        },
        extra: {
          column: {
            type: 'group',
            width: 30,
            activeBgColor: '#000000',
            activeBgOpacity: 0.08,
          },
        },
      },

      // 订单详情弹窗（中文注释）
      showViewOrderModal: false,
      viewOrderModalParams: {
        ordId: '',
        startDate: '',
        endDate: '',
      },

      // 统计说明弹窗（中文注释）
      showExplanation: false,
    }
  },
  computed: {
    // 操作人显示文本（中文注释）
    operatorDisplayText() {
      if (!this.selectedOperators || this.selectedOperators.length === 0) {
        return '全部操作人'
      }
      if (this.selectedOperators.length === 1) {
        const operator = this.operatorOptions.find(
          (op) => op.value === this.selectedOperators[0]
        )
        return operator ? operator.text : '全部操作人'
      }
      return `已选${this.selectedOperators.length}个操作人`
    },

    // 计算分页页码数组（中文注释）
    pageNumbers() {
      const total = this.totalPages
      const current = this.page
      const delta = 2 // 当前页前后显示2页（中文注释）
      const range = []
      const rangeWithDots = []

      for (let i = 1; i <= total; i++) {
        if (
          i === 1 ||
          i === total ||
          (i >= current - delta && i <= current + delta)
        ) {
          range.push(i)
        }
      }

      let prev = 0
      for (const i of range) {
        if (prev && i - prev > 1) {
          rangeWithDots.push('...')
        }
        rangeWithDots.push(i)
        prev = i
      }

      return rangeWithDots
    },
  },
  watch: {
    // 监控 tempOperators 的变化（中文注释）
    tempOperators: {
      handler(newVal, oldVal) {
        console.log('[调试] tempOperators 发生变化')
        console.log('[调试] 旧值:', JSON.stringify(oldVal))
        console.log('[调试] 新值:', JSON.stringify(newVal))
      },
      deep: true,
    },
    // 监控 operatorOptions 的变化（中文注释）
    operatorOptions: {
      handler(newVal) {
        console.log('[调试] operatorOptions 已加载，数量:', newVal.length)
        console.log('[调试] operatorOptions 内容:', JSON.stringify(newVal))
      },
      deep: true,
    },
  },
  async created() {
    // 创建期先做权限守卫，避免未授权时先发请求（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] created fangtai-finance-order')
      const ok = await guardPage('fangtai_finance_order')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] created fangtai_finance_order failed:', e)
    }
    // 初始化默认时间范围（过去30天）（中文注释）
    this.applyDateShortcut('last30')
    // 加载操作人列表（中文注释）
    this.loadOperators()
    // 加载数据（中文注释）
    this.loadData()
  },
  methods: {
    // 应用日期快捷选择（中文注释）
    applyDateShortcut(value) {
      const today = new Date()
      const dateB = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      ) // 今天结束（中文注释）
      let dateA = new Date(dateB) // 开始日期（中文注释）

      switch (value) {
        case 'today':
          dateA = new Date(dateB)
          break
        case 'yesterday':
          dateA = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() - 1
          )
          dateB.setDate(dateB.getDate() - 1)
          break
        case 'week':
          const day = today.getDay()
          const diff = day === 0 ? 6 : day - 1 // 周一为一周开始（中文注释）
          dateA.setDate(dateB.getDate() - diff)
          break
        case 'month':
          dateA = new Date(today.getFullYear(), today.getMonth(), 1)
          break
        case 'last7':
          dateA.setDate(dateB.getDate() - 6)
          break
        case 'last30':
          dateA.setDate(dateB.getDate() - 29)
          break
        case 'custom':
          // 自定义不修改日期（中文注释）
          return
      }

      this.dateA = this.formatDate(dateA)
      this.dateB = this.formatDate(dateB)
    },

    // 日期快捷选择变化（中文注释）
    onDateShortcutChange(e) {
      this.dateShortcutIndex = e.detail.value
      const shortcut = this.dateShortcuts[this.dateShortcutIndex]
      this.applyDateShortcut(shortcut.value)
    },

    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onDateShortcutChangeNative(e) {
      // v-model 已经自动更新了 dateShortcutIndex
      const shortcut = this.dateShortcuts[this.dateShortcutIndex]
      this.applyDateShortcut(shortcut.value)
    },
    // #endif

    // 格式化日期（中文注释）
    formatDate(date) {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(date.getDate()).padStart(2, '0')}`
    },

    // 日期变化事件（中文注释）
    onDateAChange(e) {
      this.dateA = e || ''
      // 手动修改日期时，切换到自定义模式（中文注释）
      this.dateShortcutIndex = 6
    },
    onDateBChange(e) {
      this.dateB = e || ''
      // 手动修改日期时，切换到自定义模式（中文注释）
      this.dateShortcutIndex = 6
    },

    // 加载操作人列表（中文注释）
    async loadOperators() {
      try {
        const operaterInfo = uni.getStorageSync('fangtai_operater') || {}
        const hotelInfo = uni.getStorageSync('fangtai_hotel') || {}

        // 统一读取当前酒店ID（兼容 hotel_id/_id/id，中文注释）
        const hotelId =
          hotelInfo.hotel_id || hotelInfo._id || hotelInfo.id || ''

        console.log(
          '[财务收支-前端] 加载操作人列表，group_id =',
          operaterInfo.group_id,
          'hotel_id =',
          hotelId
        )

        // 调用 operater-manage 云函数获取集团管理员 + 酒店操作员列表（中文注释）
        const { result } = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: 'getOperaterList',
            data: {
              group_id: operaterInfo.group_id,
              hotel_id: hotelId,
              page: 1,
              pageSize: 100,
            },
          },
        })

        console.log('[财务收支-前端] getOperaterList 返回结果:', result)

        if (result && result.code === 0) {
          const rows = (result.data && result.data.list) || []

          // 酒店操作员列表（中文注释）
          const items = rows.map((r) => ({
            value: r.operater_id,
            text: r.person_name || r.name || r.account,
          }))

          // 集团管理员（作为一个虚拟操作人选项，中文注释）
          const admin = operaterInfo.group_id
            ? {
                value: 'GROUP_ADMIN_' + operaterInfo.group_id,
                text: '集团管理员',
              }
            : null

          this.operatorOptions = admin ? [admin, ...items] : items
        }
      } catch (e) {
        console.error('加载操作人列表失败:', e)
      }
    },

    // 打开操作人选择弹窗（中文注释）
    openOperatorModal() {
      console.log('[调试] openOperatorModal 被调用')
      this.tempOperators = [...this.selectedOperators]
      this.showOperatorModal = true
      console.log(
        '[调试] tempOperators 初始化为:',
        JSON.stringify(this.tempOperators)
      )
    },

    // 关闭操作人选择弹窗（中文注释）
    closeOperatorModal() {
      console.log('[调试] closeOperatorModal 被调用')
      this.showOperatorModal = false
    },

    // 切换操作人选项（中文注释）
    toggleOperatorItem(value) {
      console.log('[调试] toggleOperatorItem 被调用，value:', value)
      const index = this.tempOperators.indexOf(value)
      if (index > -1) {
        // 已选中，取消选中
        this.tempOperators.splice(index, 1)
        console.log(
          '[调试] 取消选中，tempOperators:',
          JSON.stringify(this.tempOperators)
        )
      } else {
        // 未选中，添加选中
        this.tempOperators.push(value)
        console.log(
          '[调试] 添加选中，tempOperators:',
          JSON.stringify(this.tempOperators)
        )
      }
    },

    // 取消操作人选择（中文注释）
    cancelOperatorModal() {
      console.log('[调试] cancelOperatorModal 被调用')
      this.tempOperators = []
      this.showOperatorModal = false
    },

    // 确认操作人选择（中文注释）
    confirmOperatorModal() {
      console.log('[调试] confirmOperatorModal 被调用')
      console.log('[调试] tempOperators:', JSON.stringify(this.tempOperators))
      this.selectedOperators = [...this.tempOperators]
      console.log(
        '[调试] selectedOperators 已更新为:',
        JSON.stringify(this.selectedOperators)
      )
      this.showOperatorModal = false
    },

    // 包含不计财务勾选框变化（中文注释）
    onIncludeNonBillableChange(e) {
      this.includeNonBillable = e.detail.value.includes('include')
    },

    // 查询按钮（中文注释）
    handleQuery() {
      this.page = 1
      this.loadData()
    },

    // 加载数据（中文注释）
    async loadData() {
      this.loading = true

      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}

        // 调用云函数获取收支数据（中文注释）
        console.log('[前端-调试] ========== 准备调用 paymentFinance ==========')
        console.log('[前端-调试] 查询参数:', {
          hotel_id: hotel.hotel_id,
          date_a: this.dateA,
          date_b: this.dateB,
          ord_id: this.orderNoFilter,
          operator_ids: this.selectedOperators,
          page: this.page,
          pageSize: this.pageSize,
        })

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'paymentFinance',
            hotel_id: hotel.hotel_id || '',
            date_a: this.dateA,
            date_b: this.dateB,
            ord_id: this.orderNoFilter,
            operator_ids:
              this.selectedOperators.length > 0 ? this.selectedOperators : null,
            include_non_billable: this.includeNonBillable, // 是否包含不计财务（中文注释）
            page: this.page,
            pageSize: this.pageSize,
          },
        })

        console.log(
          '[前端-调试] paymentFinance 返回结果:',
          JSON.stringify(result, null, 2)
        )

        if (result && result.code === 0) {
          console.log('[前端-调试] 查询成功！')
          console.log(
            '[前端-调试] 数据列表长度:',
            result.data.list ? result.data.list.length : 0
          )
          console.log('[前端-调试] 总记录数:', result.data.total)
          console.log('[前端-调试] 图表数据:', result.data.chartData)

          // 更新收支列表（中文注释）
          this.paymentList = result.data.list || []
          this.total = result.data.total || 0
          this.totalPages = Math.ceil(this.total / this.pageSize)

          // 更新统计图表数据（中文注释）
          if (result.data.chartData) {
            this.chartData = result.data.chartData
          }
        } else {
          console.error('[前端-调试] 查询失败！result:', result)
          uni.showToast({
            title: result.message || '加载数据失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error('加载数据失败:', e)
        uni.showToast({
          title: '加载数据失败',
          icon: 'none',
        })
      } finally {
        this.loading = false
      }
    },

    // 换页（中文注释）
    changePage(newPage) {
      if (newPage < 1 || newPage > this.totalPages) return
      this.page = newPage
      this.loadData()
    },

    // 跳转到指定页（中文注释）
    goToPage(p) {
      if (p === '...') return
      this.changePage(p)
    },

    // 查看订单详情（中文注释）
    viewOrderDetail(ordId) {
      if (!ordId) {
        uni.showToast({
          title: '订单ID为空',
          icon: 'none',
        })
        return
      }

      this.viewOrderModalParams = {
        ordId: ordId,
        startDate: this.dateA,
        endDate: this.dateB,
      }
      this.showViewOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.open()
        } catch (e) {
          console.error('打开弹窗失败:', e)
        }
      })
    },

    // 关闭订单详情弹窗（中文注释）
    closeViewOrderModal() {
      this.showViewOrderModal = false
      try {
        this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.close()
      } catch (e) {}
    },

    // 导出Excel（使用HTML Table + CSV方式，中文注释）
    async handleExportExcel() {
      try {
        uni.showLoading({ title: '正在导出...' })

        const hotel = uni.getStorageSync('fangtai_hotel') || {}

        // 调用云函数获取全部数据（中文注释）
        console.log('[前端-调试] 准备导出Excel')
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'exportPaymentFinance',
            hotel_id: hotel.hotel_id || '',
            date_a: this.dateA,
            date_b: this.dateB,
            ord_id: this.orderNoFilter,
            operator_ids:
              this.selectedOperators.length > 0 ? this.selectedOperators : null,
            include_non_billable: this.includeNonBillable, // 是否包含不计财务（中文注释）
          },
        })

        uni.hideLoading()

        if (result && result.code === 0 && result.data.list) {
          // 生成CSV内容（中文注释）
          const list = result.data.list

          // CSV表头（中文注释）
          let csvContent = '\uFEFF' // 添加BOM以支持中文（中文注释）
          csvContent +=
            '订单号,登记名,类型,金额,支付方式,记账时间,操作员,订单状态\n'

          // CSV数据行（中文注释）
          list.forEach((payment) => {
            const row = [
              payment.ord_id || '-',
              payment.tenant_name || '-',
              payment.pay_action || '-',
              this.formatMoney(payment.pay_amount),
              payment.pay_type || '-',
              payment.pay_time_str || '-',
              payment.operator_name || '-',
              payment.ord_status || '-',
            ]
            csvContent += row.map((cell) => `"${cell}"`).join(',') + '\n'
          })

          // 在H5平台下载CSV文件（中文注释）
          // #ifdef H5
          const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;',
          })
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = `财务收支记录_${this.dateA}_${this.dateB}.csv`
          link.click()
          URL.revokeObjectURL(link.href)

          uni.showToast({
            title: '导出成功',
            icon: 'success',
          })
          // #endif

          // #ifndef H5
          uni.showToast({
            title: 'Excel导出仅支持H5平台',
            icon: 'none',
          })
          // #endif
        } else {
          uni.showToast({
            title: result.message || '获取数据失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('导出失败:', e)
        uni.showToast({
          title: '导出失败: ' + e.message,
          icon: 'none',
        })
      }
    },

    // 获取收支类型样式类（中文注释）
    getPayActionClass(payAction) {
      const negativeTypes = ['退押金', '退款']
      return negativeTypes.includes(payAction) ? 'negative' : 'positive'
    },

    // 格式化金额（中文注释）
    formatMoney(value) {
      const num = Number(value) || 0
      return num.toFixed(2)
    },
  },
}
</script>

<style scoped>
/* 页面整体布局（中文注释） */
.finance-order-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* 主体区域左右布局（中文注释） */
.layout {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

/* 右侧内容滚动区域（中文注释） */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 12px;
  overflow-y: auto;
}

/* 旧容器样式（保留以防外部引用，中文注释） */
.finance-order-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

/* 顶部右侧操作区域样式（中文注释） */
/* 顶部右侧操作区域已迁移到筛选条内，删除旧样式（中文注释） */

/* 筛选条样式（中文注释） */
.filters {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.filter-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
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

.filter-item .chk {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #2c3e50;
}

.filter-item .select {
  min-width: 120px;
  padding: 6px 12px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
}

/* #ifdef H5 */
/* H5 平台原生 select 下拉框样式（中文注释） */
.date-shortcut-select {
  min-width: 120px;
  height: 32px;
  padding: 0 12px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  color: #2c3e50;
  cursor: pointer;
  outline: none;
}
.date-shortcut-select:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
.date-shortcut-select:hover {
  border-color: #3498db;
}
/* #endif */

/* 右侧弹性空白（中文注释） */
.filter-spacer {
  flex: 1;
  min-width: 20px;
}

.date-picker {
  width: 140px;
}

.text-input {
  width: 150px;
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
}

/* 操作人筛选（多选，中文注释） */
.operator-filter {
  position: relative;
}

.operator-select-wrapper {
  min-width: 140px;
  padding: 6px 12px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.operator-display {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow {
  margin-left: 8px;
  font-size: 10px;
  color: #999;
}

.operator-panel {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 10000;
  min-width: 300px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #e8ecef;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}

.close-btn {
  font-size: 18px;
  color: #999;
  cursor: pointer;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}

.panel-content {
  padding: 12px;
  max-height: 300px;
  overflow-y: auto;
}

/* 原生 checkbox 样式 */
.operator-checkbox-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 4px;
  margin-bottom: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.operator-checkbox-item:hover {
  background: #f5f5f5;
}

.operator-checkbox-label {
  margin-left: 8px;
  font-size: 13px;
  color: #2c3e50;
}

.panel-footer {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid #e8ecef;
}

.panel-btn {
  flex: 1;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}

.cancel-btn {
  background: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.confirm-btn {
  background: #3498db;
  color: #fff;
  border: none;
}

.query-btn {
  height: 32px;
  padding: 0 20px;
  border: 1px solid #3498db;
  color: #fff;
  border-radius: 4px;
  background: #3498db;
  font-size: 13px;
  line-height: 32px;
  cursor: pointer;
}

.query-btn:hover {
  background: #2980b9;
}

/* 统计数字样式（中文注释） */
.stats-container {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.stats-header {
  margin-bottom: 12px;
}

.stats-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}

.stats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.stat-item {
  flex: 0 0 calc(20% - 10px);
  min-width: 120px;
  padding: 12px 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border: 1px solid #e8ecef;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-label {
  font-size: 12px;
  color: #5a6c7d;
  font-weight: 500;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
}

.stat-value.positive {
  color: #27ae60;
}

.stat-value.negative {
  color: #e74c3c;
}

/* 导出按钮样式（与记账本统一，中文注释） */
.export-btn {
  height: 32px;
  padding: 0 10px;
  background: #27ae60;
  color: #fff;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  line-height: 32px;
}

.export-btn:hover {
  background: #229954;
}

.export-icon {
  font-size: 13px;
}

/* 统计说明按钮（与记账本统一，中文注释） */
.help-btn {
  height: 32px;
  padding: 0 10px;
  background: #f39c12;
  color: #fff;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  line-height: 32px;
}

.help-btn:hover {
  background: #e67e22;
}

.help-icon {
  font-size: 13px;
}

/* 明细表样式（中文注释） */
.detail-table {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 18% 10% 8% 9% 10% 15% 10% 10% 10%;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 1px solid #e8ecef;
}

.table-body {
  max-height: 500px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 18% 10% 8% 9% 10% 15% 10% 10% 10%;
  border-bottom: 1px solid #f5f5f5;
}

.table-row:hover {
  background: rgba(235, 243, 253, 0.3);
}

.th,
.td {
  padding: 12px 8px;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.th {
  color: #5a6c7d;
  font-weight: 600;
}

.td {
  color: #2c3e50;
}

/* 类型和金额样式（中文注释） */
.td.positive {
  color: #27ae60;
  font-weight: 700;
  background: rgba(39, 174, 96, 0.08);
  border-radius: 4px;
}

.td.negative {
  color: #e74c3c;
  font-weight: 700;
  background: rgba(231, 76, 60, 0.08);
  border-radius: 4px;
}

.action-link {
  color: #3498db;
  cursor: pointer;
  text-decoration: underline;
}

.action-link:hover {
  color: #2980b9;
}

.loading-state {
  padding: 60px 0;
  text-align: center;
  color: #5a6c7d;
  font-size: 14px;
}

.no-data {
  padding: 60px 0;
  text-align: center;
  color: #95a5a6;
  font-size: 14px;
}

/* 分页样式（参考 fangtai-order-index.vue，中文注释） */
.pager {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
}

.pg-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #2c3e50;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.pg-btn:hover:not(:disabled) {
  color: #3498db;
  border-color: #3498db;
  background: #ebf3fd;
}

.pg-btn:disabled {
  color: #bdc3c7;
  cursor: not-allowed;
  opacity: 0.6;
}

.page-numbers {
  display: flex;
  gap: 6px;
  flex: 1;
}

.page-num {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #2c3e50;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 36px;
  text-align: center;
}

.page-num:hover:not(.ellipsis):not(.active) {
  color: #3498db;
  border-color: #3498db;
  background: #ebf3fd;
}

.page-num.active {
  color: #fff;
  background: #3498db;
  border-color: #3498db;
}

.page-num.ellipsis {
  border: none;
  cursor: default;
}

.pg-info {
  font-size: 13px;
  color: #5a6c7d;
  white-space: nowrap;
}

/* 统计说明弹窗（中文注释） */
.explanation-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.explanation-modal {
  width: 680px;
  max-width: 90vw;
  max-height: 85vh;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.explanation-header {
  padding: 18px 24px;
  border-bottom: 1px solid #e8ecef;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.explanation-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.explanation-close {
  font-size: 24px;
  color: #fff;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.explanation-close:hover {
  opacity: 1;
}

.explanation-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.explanation-section {
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.explanation-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.section-text {
  font-size: 13px;
  line-height: 1.6;
  color: #5a6c7d;
}

.highlight {
  color: #3498db;
  font-weight: 600;
}

.explanation-footer {
  padding: 16px 24px;
  border-top: 1px solid #e8ecef;
  display: flex;
  justify-content: center;
}

.explanation-btn {
  padding: 10px 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.explanation-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

/* 操作人选择模态弹窗样式 */
.operator-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.operator-modal {
  width: 400px;
  max-width: 90vw;
  max-height: 70vh;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.operator-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e8ecef;
  background: #f8f9fa;
}

.operator-modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.operator-modal-close {
  font-size: 24px;
  color: #999;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.operator-modal-close:hover {
  background: #e8ecef;
  color: #333;
}

.operator-modal-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.operator-modal-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
  user-select: none;
}

.operator-modal-item:hover {
  background: #f5f7fa;
  border-color: #e8ecef;
}

/* 自定义 checkbox 样式（中文注释） */
.custom-checkbox {
  width: 18px;
  height: 18px;
  border: 2px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
  background: #fff;
}

.custom-checkbox.checked {
  background: #3498db;
  border-color: #3498db;
}

.check-icon {
  color: #fff;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}

.operator-modal-label {
  margin-left: 10px;
  font-size: 14px;
  color: #2c3e50;
  flex: 1;
  pointer-events: none;
}

.operator-modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #e8ecef;
  background: #f8f9fa;
}

.operator-modal-btn {
  flex: 1;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.3s;
}

.operator-modal-btn.cancel {
  background: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.operator-modal-btn.cancel:hover {
  background: #f5f5f5;
  border-color: #bbb;
}

.operator-modal-btn.confirm {
  background: #3498db;
  color: #fff;
}

.operator-modal-btn.confirm:hover {
  background: #2980b9;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}
</style>
