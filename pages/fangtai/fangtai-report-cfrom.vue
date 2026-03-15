<template>
  <!-- 页面根容器（中文注释） -->
  <view class="container">
    <!-- 顶部导航（中文注释） -->
    <FangtaiNavHeader active="reports" />

    <!-- 页面主体：左侧导航 + 右侧内容（中文注释） -->
    <view class="layout">
      <!-- 左侧导航：统一使用 FangtaiReportNav 组件（中文注释） -->
      <FangtaiReportNav active="cfrom" />

      <!-- 右侧主体（中文注释） -->
      <scroll-view class="main" scroll-y="true">
        <!-- 筛选条（中文注释） -->
        <view class="filters">
          <view class="filter-row">
            <!-- 时间快捷选择（中文注释） -->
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
            <!-- 起始日期（中文注释） -->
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
            <!-- 结束日期（中文注释） -->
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
            <!-- 查询按钮（中文注释） -->
            <view class="filter-item">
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
          <!-- 提示文字（中文注释） -->
          <view class="filter-tip">
            <text>按预计入离时间进行统计（已预订、已入住、已退房房间均统计）</text>
          </view>
        </view>

        <!-- Tab切换（中文注释） -->
        <view class="tab-container">
          <view
            :class="['tab-btn', currentTab === 'chart' ? 'active' : '']"
            @click="switchTab('chart')"
          >
            订单来源占比
          </view>
          <view
            :class="['tab-btn', currentTab === 'detail' ? 'active' : '']"
            @click="switchTab('detail')"
          >
            订单来源明细
          </view>
        </view>

        <!-- 订单来源占比（饼图）（中文注释） -->
        <view v-if="currentTab === 'chart'" class="chart-section">
          <!-- 订单数占比（中文注释） -->
          <view class="chart-block">
            <view class="chart-title">订单数占比</view>
            <view class="chart-wrap">
              <qiun-data-charts
                v-if="
                  !loading &&
                  chartData.orderCount.series.length > 0 &&
                  chartData.orderCount.series[0].data &&
                  chartData.orderCount.series[0].data.length > 0
                "
                :key="'order-' + chartVersion"
                type="pie"
                :opts="pieOpts"
                :chartData="chartData.orderCount"
              />
              <view v-else class="no-chart-data">{{
                loading ? '加载中...' : '暂无数据'
              }}</view>
            </view>
          </view>

          <!-- 间夜数占比（中文注释） -->
          <view class="chart-block">
            <view class="chart-title">间夜数占比</view>
            <view class="chart-wrap">
              <qiun-data-charts
                v-if="
                  !loading &&
                  chartData.nightCount.series.length > 0 &&
                  chartData.nightCount.series[0].data &&
                  chartData.nightCount.series[0].data.length > 0
                "
                :key="'night-' + chartVersion"
                type="pie"
                :opts="pieOpts"
                :chartData="chartData.nightCount"
              />
              <view v-else class="no-chart-data">{{
                loading ? '加载中...' : '暂无数据'
              }}</view>
            </view>
          </view>

          <!-- 总房费占比（中文注释） -->
          <view class="chart-block">
            <view class="chart-title">总房费占比</view>
            <view class="chart-wrap">
              <qiun-data-charts
                v-if="
                  !loading &&
                  chartData.totalRevenue.series.length > 0 &&
                  chartData.totalRevenue.series[0].data &&
                  chartData.totalRevenue.series[0].data.length > 0
                "
                :key="'revenue-' + chartVersion"
                type="pie"
                :opts="pieOpts"
                :chartData="chartData.totalRevenue"
              />
              <view v-else class="no-chart-data">{{
                loading ? '加载中...' : '暂无数据'
              }}</view>
            </view>
          </view>
        </view>

        <!-- 订单来源明细（表格）（中文注释） -->
        <view v-if="currentTab === 'detail'" class="table-section">
          <view class="table-container">
            <view class="table-header">
              <view class="th th-from" @click="handleSort('ord_from')">
                来源类型
                <text class="sort-icon">{{ getSortIcon('ord_from') }}</text>
              </view>
              <view class="th th-pay-type" @click="handleSort('ord_pay_type')">
                预订类型
                <text class="sort-icon">{{ getSortIcon('ord_pay_type') }}</text>
              </view>
              <view class="th th-count" @click="handleSort('order_count')">
                订单数
                <text class="sort-icon">{{ getSortIcon('order_count') }}</text>
              </view>
              <view class="th th-nights" @click="handleSort('night_count')">
                间夜数
                <text class="sort-icon">{{ getSortIcon('night_count') }}</text>
              </view>
              <view class="th th-revenue" @click="handleSort('total_revenue')">
                总房费
                <text class="sort-icon">{{
                  getSortIcon('total_revenue')
                }}</text>
              </view>
            </view>
            <view
              class="table-body"
              v-if="!loading && paginatedData.length > 0"
            >
              <view
                class="table-row"
                v-for="(row, idx) in paginatedData"
                :key="idx"
              >
                <view class="td td-from">{{ row.ord_from || '-' }}</view>
                <view class="td td-pay-type">{{
                  row.ord_pay_type || '-'
                }}</view>
                <view class="td td-count">
                  {{ row.order_count }}
                  <text class="percent">({{ row.order_percent }})</text>
                </view>
                <view class="td td-nights">
                  {{ row.night_count }}
                  <text class="percent">({{ row.night_percent }})</text>
                </view>
                <view class="td td-revenue">
                  ¥{{ formatMoney(row.total_revenue) }}
                  <text class="percent">({{ row.revenue_percent }})</text>
                </view>
              </view>
            </view>
            <view class="loading-state" v-else-if="loading">
              <text>加载中...</text>
            </view>
            <view class="no-data" v-else>
              <text>暂无数据</text>
            </view>
          </view>

          <!-- 分页（中文注释） -->
          <view class="pager" v-if="totalPages > 1">
            <button
              class="pg-btn"
              :disabled="currentPage <= 1"
              @click="changePage(currentPage - 1)"
            >
              上一页
            </button>
            <view class="page-numbers">
              <view
                v-for="(p, idx) in pageNumbers"
                :key="idx"
                :class="[
                  'page-num',
                  p === currentPage ? 'active' : '',
                  p === '...' ? 'ellipsis' : '',
                ]"
                @click="goToPage(p)"
              >
                {{ p }}
              </view>
            </view>
            <button
              class="pg-btn"
              :disabled="currentPage >= totalPages"
              @click="changePage(currentPage + 1)"
            >
              下一页
            </button>
            <text class="pg-info"
              >共 {{ totalCount }} 条，第 {{ currentPage }}/{{
                totalPages
              }}
              页</text
            >
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 统计说明弹窗（中文注释） -->
    <view
      v-if="showExplanation"
      class="explanation-mask"
      @click="showExplanation = false"
    >
      <view class="explanation-modal" @click.stop>
        <view class="explanation-header">
          <text class="explanation-title">📊 客源统计报表 - 统计说明</text>
          <text class="explanation-close" @click="showExplanation = false"
            >✕</text
          >
        </view>
        <view class="explanation-body">
          <view class="explanation-section">
            <text class="section-title">📌 数据来源</text>
            <text class="section-text"
              >客源统计报表分析客人的来源渠道和预订类型，帮助了解客户的构成情况。</text
            >
            <text class="section-text"
              >数据来源于已预订、已入住、已退房的客房订单，按预计入离时间统计。</text
            >
          </view>

          <view class="explanation-section">
            <text class="section-title">⏰ 统计时间说明</text>
            <text class="section-text"
              >• <text class="highlight">统计基准</text>：按<text
                class="highlight"
                >预计入离时间</text
              >进行统计</text
            >
            <text class="section-text"
              >•
              <text class="highlight">统计范围</text
              >：统计 room_status 为「已预订」「已入住」「已退房」的房间订单</text
            >
            <text class="section-text"
              >• 筛选日期范围时，判断预计入离时间是否与选定区间有重叠</text
            >
          </view>

          <view class="explanation-section">
            <text class="section-title">💰 统计规则</text>
            <text class="section-text"
              >•
              <text class="highlight">统计范围</text
              >：统计已预订、已入住、已退房（room_status='已预订'/'已入住'/'已退房'）的房间</text
            >
            <text class="section-text"
              >•
              <text class="highlight">时间筛选</text
              >：根据预计入离时间判断是否在查询期间内</text
            >
            <text class="section-text"
              >•
              <text class="highlight">来源类型</text
              >：订单的预订来源，如携程、美团、飞猪等</text
            >
            <text class="section-text"
              >•
              <text class="highlight">预订类型</text
              >：付款方式，如到店现付、全额预付等</text
            >
          </view>

          <view class="explanation-section">
            <text class="section-title">📊 统计维度</text>
            <text class="section-text"
              >•
              <text class="highlight">订单数</text
              >：每个来源渠道的订单数量及占比</text
            >
            <text class="section-text"
              >•
              <text class="highlight">间夜数</text
              >：每个来源渠道的总入住天数及占比</text
            >
            <text class="section-text"
              >•
              <text class="highlight">总房费</text
              >：每个来源渠道的总销售额及占比</text
            >
          </view>

          <view class="explanation-section">
            <text class="section-title">🎯 两种视图</text>
            <text class="section-text"
              >•
              <text class="highlight">订单来源占比</text
              >：用饼图直观展示各渠道的占比情况</text
            >
            <text class="section-text"
              >•
              <text class="highlight">订单来源明细</text
              >：用表格详细列出每个渠道的具体数据</text
            >
          </view>

          <view class="explanation-section">
            <text class="section-title">💡 使用建议</text>
            <text class="section-text"
              >• 了解哪些渠道带来的客源最多，重点维护这些渠道</text
            >
            <text class="section-text"
              >• 对比不同渠道的客单价，优化渠道策略</text
            >
            <text class="section-text"
              >• 定期查看客源变化趋势，及时调整运营策略</text
            >
            <text class="section-text"
              >• 结合出租率和销售报表，全面分析经营状况</text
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
  </view>
</template>

<script>
// 组件导入（中文注释）
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'
import FangtaiReportNav from './components/FangtaiReportNav.vue'
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
import QiunDataCharts from '@/uni_modules/qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue'

export default {
  components: {
    FangtaiNavHeader,
    FangtaiReportNav,
    uniDatetimePicker,
    'qiun-data-charts': QiunDataCharts,
  },
  onLoad() {
    // 页面权限守卫：客源统计报表 P003_1（resource_code: fangtai_report_cfrom）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      guardPage('fangtai_report_cfrom')
    } catch (e) {
      console.warn('[page-guard] fangtai_report_cfrom failed or not loaded:', e)
    }
  },
  data() {
    return {
      // 筛选条件（中文注释）
      dateShortcuts: [
        { label: '本月', value: 'month' },
        { label: '近7天', value: '7d' },
        { label: '近30天', value: '30d' },
        { label: '自定义', value: 'custom' },
      ],
      dateShortcutIndex: 0,
      dateA: '',
      dateB: '',

      // Tab状态（中文注释）
      currentTab: 'chart', // 'chart' | 'detail'

      // 页面状态（中文注释）
      loading: false,

      // 图表数据（中文注释）
      chartData: {
        orderCount: { series: [] },
        nightCount: { series: [] },
        totalRevenue: { series: [] },
      },
      pieOpts: {
        legend: {
          show: true,
          position: 'right',
          fontSize: 14, // 增大图例字体（中文注释）
          fontColor: '#333', // 深色文字更清晰（中文注释）
          itemGap: 12, // 增加图例项间距（中文注释）
          margin: 10, // 增加图例边距（中文注释）
          lineHeight: 22, // 增加行高（中文注释）
        },
        animation: false,
        pixelRatio: 1,
        padding: [15, 15, 15, 15],
        dataLabel: true,
        extra: {
          pie: {
            activeRadius: 10,
            offsetAngle: 0,
          },
        },
      },
      chartVersion: 0,

      // 表格数据（中文注释）
      tableData: [],
      sortField: '',
      sortOrder: '', // 'asc' | 'desc'

      // 分页（中文注释）
      currentPage: 1,
      pageSize: 20,
      totalCount: 0,
      totalPages: 0,

      // 统计说明弹窗（中文注释）
      showExplanation: false,
    }
  },
  computed: {
    // 分页数据（中文注释）
    paginatedData() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.tableData.slice(start, end)
    },
    // 分页页码（中文注释）
    pageNumbers() {
      const total = this.totalPages
      const current = this.currentPage
      const delta = 2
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
  created() {
    console.log('📄 客源统计页面初始化')
    // 初始化默认时间（本月）（中文注释）
    this.applyDateShortcut('month')
    console.log('📅 默认日期范围:', this.dateA, '至', this.dateB)
    // 查询数据（中文注释）
    this.fetchCfromData()
  },
  methods: {
    // 应用时间快捷选项（中文注释）
    applyDateShortcut(value) {
      const today = new Date()
      let start = new Date(today)
      let end = new Date(today)

      if (value === 'month') {
        start = new Date(today.getFullYear(), today.getMonth(), 1)
      } else if (value === '7d') {
        start.setDate(today.getDate() - 6)
      } else if (value === '30d') {
        start.setDate(today.getDate() - 29)
      }

      const fmt = (d) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(d.getDate()).padStart(2, '0')}`
      this.dateA = fmt(start)
      this.dateB = fmt(end)
    },

    // 时间快捷选项变化（中文注释）
    onDateShortcutChange(e) {
      this.dateShortcutIndex = e.detail.value
      const option = this.dateShortcuts[this.dateShortcutIndex]
      if (option.value !== 'custom') {
        this.applyDateShortcut(option.value)
      }
    },
    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onDateShortcutChangeNative(e) {
      const option = this.dateShortcuts[this.dateShortcutIndex]
      if (option.value !== 'custom') {
        this.applyDateShortcut(option.value)
      }
    },
    // #endif

    // 日期变化（中文注释）
    onDateAChange(e) {
      this.dateA = e || ''
      this.dateShortcutIndex = 3
    },
    onDateBChange(e) {
      this.dateB = e || ''
      this.dateShortcutIndex = 3
    },

    // Tab切换（中文注释）
    switchTab(tab) {
      if (this.currentTab === tab) return
      this.currentTab = tab
    },

    // 查询按钮（中文注释）
    handleQuery() {
      console.log('🔍 点击查询按钮')
      this.currentPage = 1
      this.fetchCfromData()
    },

    // 将日期统一转为 YYYY-MM-DD 字符串（云函数要求），兼容时间戳与字符串（中文注释）
    normalizeReportDate(val) {
      if (val == null || val === '') return ''
      if (typeof val === 'number') {
        const d = new Date(val)
        if (Number.isNaN(d.getTime())) return ''
        const y = d.getFullYear()
        const m = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        return `${y}-${m}-${day}`
      }
      const str = String(val).trim()
      if (!str) return ''
      const parsed = new Date(str.replace(/-/g, '/'))
      if (Number.isNaN(parsed.getTime())) return str
      const y = parsed.getFullYear()
      const m = String(parsed.getMonth() + 1).padStart(2, '0')
      const day = String(parsed.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    },

    // 查询客源统计数据（中文注释）
    async fetchCfromData() {
      console.log('========== 客源统计查询开始 ==========')
      this.loading = true
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        // 调试：原始绑定值及类型（中文注释）
        console.log('[cfrom][DEBUG] 原始日期 dateA:', this.dateA, '类型:', typeof this.dateA)
        console.log('[cfrom][DEBUG] 原始日期 dateB:', this.dateB, '类型:', typeof this.dateB)

        const date_a = this.normalizeReportDate(this.dateA)
        const date_b = this.normalizeReportDate(this.dateB)

        console.log('[cfrom][DEBUG] 规范化后 date_a:', date_a, 'date_b:', date_b)

        if (!date_a || !date_b) {
          console.warn('[cfrom][DEBUG] 日期为空，已拦截请求')
          uni.showToast({ title: '请选择开始和结束日期', icon: 'none' })
          this.loading = false
          return
        }

        const payload = {
          action: 'cfromReport',
          hotel_id: hotel.hotel_id,
          date_a,
          date_b,
        }
        console.log('[cfrom][DEBUG] 请求参数 payload:', JSON.stringify(payload))

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: payload,
        })

        // 调试：完整响应结构（不打印大数组内容，只打印关键字段）（中文注释）
        console.log('[cfrom][DEBUG] 响应 result.code:', result?.code, 'result.message:', result?.message)
        if (result && typeof result.data === 'object') {
          const data = result.data
          const tableLen = (data.tableData || []).length
          const orderSeries = (data.chartOrderCount || {}).series || []
          const orderDataLen = (orderSeries[0] || {}).data?.length || 0
          console.log('[cfrom][DEBUG] 响应 data: tableData.length=', tableLen, ', chartOrderCount.series[0].data.length=', orderDataLen)
          console.log('[cfrom][DEBUG] 响应 result 完整键:', result ? Object.keys(result) : 'null')
        } else {
          console.log('[cfrom][DEBUG] 响应 result 全文:', JSON.stringify(result))
        }

        if (result && result.code === 0) {
          const data = result.data || {}

          // 更新图表数据（中文注释）
          this.chartData.orderCount = data.chartOrderCount || { series: [] }
          this.chartData.nightCount = data.chartNightCount || { series: [] }
          this.chartData.totalRevenue = data.chartTotalRevenue || { series: [] }
          this.chartVersion++

          // 更新表格数据（中文注释）
          this.tableData = data.tableData || []
          this.totalCount = this.tableData.length
          this.totalPages = Math.ceil(this.totalCount / this.pageSize)

          const chartDataCount = (
            this.chartData.orderCount.series[0]?.data || []
          ).length
          console.log(
            '数据统计: 表格',
            this.tableData.length,
            '条, 图表分类',
            chartDataCount,
            '个'
          )

          if (this.tableData.length === 0) {
            console.warn('[cfrom][DEBUG] 无数据可能原因: 1. 日期格式需为 YYYY-MM-DD 2. 该日期范围内需有已预订/已入住/已退房的房间')
            uni.showToast({
              title: '暂无数据，请检查日期范围或订单状态',
              icon: 'none',
              duration: 3000,
            })
          } else {
            uni.showToast({ title: '查询成功', icon: 'success' })
          }
        } else {
          console.error('查询失败:', result)
          uni.showToast({ title: result.message || '查询失败', icon: 'none' })
        }
      } catch (e) {
        console.error('查询异常:', e)
        uni.showToast({ title: '查询失败: ' + e.message, icon: 'none' })
      } finally {
        this.loading = false
        console.log('========== 查询结束 ==========')
      }
    },

    // 排序（中文注释）
    handleSort(field) {
      if (this.sortField === field) {
        // 切换排序顺序（中文注释）
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc'
      } else {
        this.sortField = field
        this.sortOrder = 'desc'
      }

      // 执行排序（中文注释）
      this.tableData.sort((a, b) => {
        let valA = a[field]
        let valB = b[field]

        if (
          field === 'order_count' ||
          field === 'night_count' ||
          field === 'total_revenue'
        ) {
          valA = Number(valA) || 0
          valB = Number(valB) || 0
        }

        if (this.sortOrder === 'asc') {
          return valA > valB ? 1 : -1
        } else {
          return valA < valB ? 1 : -1
        }
      })

      this.currentPage = 1
    },

    // 获取排序图标（中文注释）
    getSortIcon(field) {
      if (this.sortField !== field) return '↕'
      return this.sortOrder === 'asc' ? '↑' : '↓'
    },

    // 分页（中文注释）
    changePage(page) {
      if (page < 1 || page > this.totalPages) return
      this.currentPage = page
    },
    goToPage(p) {
      if (p === '...') return
      this.changePage(p)
    },

    // 导出Excel（中文注释）
    async handleExportExcel() {
      try {
        uni.showLoading({ title: '正在导出...' })

        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'exportCfromReport',
            hotel_id: hotel.hotel_id,
            date_a: this.dateA,
            date_b: this.dateB,
          },
        })

        uni.hideLoading()

        if (result && result.code === 0 && result.data) {
          const data = result.data
          let csvContent = '\uFEFF' // BOM

          // 表头（中文注释）
          csvContent +=
            '来源类型,预订类型,订单数,订单占比,间夜数,间夜占比,总房费,房费占比\n'

          // 数据行（中文注释）
          data.tableData.forEach((row) => {
            const cells = [
              row.ord_from || '-',
              row.ord_pay_type || '-',
              row.order_count,
              row.order_percent,
              row.night_count,
              row.night_percent,
              this.formatMoney(row.total_revenue),
              row.revenue_percent,
            ]
            csvContent += cells.map((c) => `"${c}"`).join(',') + '\n'
          })

          // #ifdef H5
          const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;',
          })
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = `客源统计_${this.dateA}_${this.dateB}.csv`
          link.click()
          URL.revokeObjectURL(link.href)
          uni.showToast({ title: '导出成功', icon: 'success' })
          // #endif

          // #ifndef H5
          uni.showToast({ title: 'Excel导出仅支持H5平台', icon: 'none' })
          // #endif
        } else {
          uni.showToast({ title: result.message || '导出失败', icon: 'none' })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('导出失败:', e)
        uni.showToast({ title: '导出失败', icon: 'none' })
      }
    },

    // 格式化金额（中文注释）
    formatMoney(value) {
      const n = Number(value) || 0
      return n.toFixed(2)
    },

    // 跳转到财务报表（中文注释）
    async goToFinanceReport(type) {
      try {
        const { guardPage } = require('@/utils/permission.js')
        const map = {
          order_finance: {
            url: '/pages/fangtai/fangtai-finance-order',
            code: 'fangtai_finance_order',
          },
          account_book: {
            url: '/pages/fangtai/fangtai-finance-accbook',
            code: 'fangtai_finance_accbook',
          },
        }
        const cfg = map[type] || map.order_finance
        console.log('[nav] goToFinanceReport ->', cfg)
        const ok = await guardPage(cfg.code)
        if (!ok) return
        uni.redirectTo({ url: cfg.url })
      } catch (e) {
        console.warn('[nav] guard for finance report failed:', e)
        uni.redirectTo({ url: '/pages/fangtai/fangtai-finance-order' })
      }
    },
    // 跳转到运营报表（中文注释）
    async goToOperationReport() {
      try {
        console.log(
          '[nav] goToOperationReport -> /pages/fangtai/fangtai-report-index'
        )
      } catch (e) {}
      try {
        const { guardPage } = require('@/utils/permission.js')
        const ok = await guardPage('fangtai_report_index')
        if (!ok) return
      } catch (e) {
        console.warn('[nav] guard for operation report failed:', e)
      }
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index' })
    },
    // 跳转到客房销售（中文注释）
    goToRoomSales() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-room' })
    },
    // 跳转到出租率统计（中文注释）
    goToChuzulv() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-chuzulv' })
    },
  },
}
</script>

<style scoped>
/* 布局基础（中文注释） */
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}
.layout {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}
.sidebar {
  width: 200px;
  min-width: 200px;
  padding: 10px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-right: 1px solid #e1e5e9;
  overflow-y: auto;
}
.side-title {
  display: block;
  font-size: 13px;
  color: #2c3e50;
  font-weight: 600;
  margin-bottom: 10px;
  margin-top: 16px;
}
.side-title:first-child {
  margin-top: 0;
}
.side-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
}
.side-btn {
  height: 32px;
  line-height: 32px;
  padding: 0 12px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #fff;
  color: #5a6c7d;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.side-btn:hover {
  border-color: #3498db;
  color: #2980b9;
  background: #ebf3fd;
}
.side-btn.active {
  border-color: #3498db;
  background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
  color: #fff;
  font-weight: 600;
}
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px;
  overflow-y: auto;
}

/* 筛选条（中文注释） */
.filters {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  margin-bottom: 10px;
}
.filter-row {
  display: flex;
  gap: 12px;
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
.filter-spacer {
  flex: 1;
  min-width: 20px;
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
}
/* #ifdef H5 */
/* H5 平台原生 select 下拉框样式（中文注释） */
.date-shortcut-select {
  min-width: 100px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #2c3e50;
  font-size: 12px;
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
.date-picker {
  width: 150px;
}
.query-btn {
  height: 32px;
  padding: 0 20px;
  border: 1px solid #3498db;
  background: #3498db;
  color: #fff;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}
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

/* 统计说明按钮（中文注释） */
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

.filter-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #95a5a6;
}

/* Tab切换（中文注释） */
.tab-container {
  display: flex;
  gap: 0;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px 6px 0 0;
  overflow: hidden;
  margin-bottom: 0;
}
.tab-btn {
  flex: 1;
  height: 40px;
  line-height: 40px;
  text-align: center;
  font-size: 13px;
  color: #5a6c7d;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.2s;
  border-right: 1px solid #e8ecef;
}
.tab-btn:last-child {
  border-right: none;
}
.tab-btn.active {
  background: #fff;
  color: #3498db;
  font-weight: 600;
  border-bottom: 2px solid #3498db;
}

/* 图表区域（中文注释） */
.chart-section {
  background: #fff;
  border: 1px solid #e8ecef;
  border-top: none;
  border-radius: 0 0 6px 6px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.chart-block {
  display: flex;
  flex-direction: column;
}
.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 10px;
}
.chart-wrap {
  height: 300px;
}
.no-chart-data {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #95a5a6;
  font-size: 14px;
}

/* 表格区域（中文注释） */
.table-section {
  background: #fff;
  border: 1px solid #e8ecef;
  border-top: none;
  border-radius: 0 0 6px 6px;
  padding: 0;
}
.table-container {
  overflow: hidden;
}
.table-header {
  display: grid;
  grid-template-columns: 15% 15% 20% 20% 30%;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 2px solid #e8ecef;
}
.table-body {
  max-height: 500px;
  overflow-y: auto;
}
.table-row {
  display: grid;
  grid-template-columns: 15% 15% 20% 20% 30%;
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
  cursor: pointer;
}
.th {
  color: #5a6c7d;
  font-weight: 600;
  user-select: none;
}
.td {
  color: #2c3e50;
}
.sort-icon {
  font-size: 10px;
  margin-left: 4px;
}
.percent {
  font-size: 11px;
  color: #95a5a6;
  margin-left: 4px;
}

/* 分页（中文注释） */
.pager {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #e8ecef;
}
.pg-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #2c3e50;
  font-size: 13px;
  cursor: pointer;
}
.pg-btn:disabled {
  color: #bdc3c7;
  opacity: 0.6;
  cursor: not-allowed;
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
  min-width: 36px;
  text-align: center;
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

.loading-state,
.no-data {
  padding: 60px 0;
  text-align: center;
  color: #95a5a6;
  font-size: 14px;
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
</style>
