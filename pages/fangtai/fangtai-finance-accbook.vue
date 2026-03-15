<template>
  <!-- 记账本财务报表页面（中文注释） -->
  <view class="finance-accbook-page">
    <!-- 顶部导航（中文注释） -->
    <FangtaiNavHeader active="reports" />

    <!-- 页面主体：左侧导航 + 右侧内容（中文注释） -->
    <view class="layout">
      <!-- 左侧导航：统一使用 FangtaiReportNav 组件（中文注释） -->
      <FangtaiReportNav active="account_book" />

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

            <!-- 收支类型（中文注释） -->
            <view class="filter-item">
              <!-- #ifdef H5 -->
              <select
                class="io-type-select"
                v-model="ioTypeIndex"
                @change="onIoTypeChangeNative"
              >
                <option
                  v-for="(item, index) in ioTypeOptions"
                  :key="index"
                  :value="index"
                >
                  {{ item }}
                </option>
              </select>
              <!-- #endif -->
              <!-- #ifndef H5 -->
              <picker
                mode="selector"
                :range="ioTypeOptions"
                :value="ioTypeIndex"
                @change="onIoTypeChange"
              >
                <view class="select">{{ ioTypeOptions[ioTypeIndex] }}</view>
              </picker>
              <!-- #endif -->
            </view>

            <!-- 操作人（多选，中文注释） -->
            <view class="filter-item operator-filter">
              <view
                class="operator-select-wrapper"
                @click="toggleOperatorPanel"
              >
                <text class="operator-display">{{ operatorDisplayText }}</text>
                <text class="arrow">{{ showOperatorPanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showOperatorPanel" class="operator-panel">
                <view class="panel-header">
                  <text class="panel-title">选择操作人</text>
                  <text class="close-btn" @click="toggleOperatorPanel">✕</text>
                </view>
                <view class="panel-content">
                  <uni-data-checkbox
                    v-model="tempOperators"
                    :localdata="operatorOptions"
                    multiple
                    mode="tag"
                  ></uni-data-checkbox>
                </view>
                <view class="panel-footer">
                  <button
                    class="panel-btn cancel-btn"
                    @click="clearOperatorPanel"
                  >
                    ✕ 取消选择
                  </button>
                  <button
                    class="panel-btn confirm-btn"
                    @click="confirmOperatorPanel"
                  >
                    √ 确定
                  </button>
                </view>
              </view>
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
            <text class="th th-acc-id">订单号</text>
            <text class="th th-type">类型</text>
            <text class="th th-amount">金额</text>
            <text class="th th-time">录入时间</text>
            <text class="th th-category">消费类型</text>
            <text class="th th-pay-type">支付方式</text>
            <text class="th th-operator">操作员</text>
            <text class="th th-remark">备注</text>
          </view>
          <view class="table-body" v-if="!loading && accbookList.length > 0">
            <view
              class="table-row"
              v-for="(record, index) in accbookList"
              :key="record.acc_id"
            >
              <text class="td td-acc-id">{{ record.acc_id || '-' }}</text>
              <text
                :class="[
                  'td',
                  'td-type',
                  record.io_type === '收入'
                    ? 'positive'
                    : record.io_type === '支出'
                    ? 'negative'
                    : '',
                ]"
              >
                {{ record.io_type || '-' }}
              </text>
              <text
                :class="[
                  'td',
                  'td-amount',
                  record.io_type === '收入'
                    ? 'positive'
                    : record.io_type === '支出'
                    ? 'negative'
                    : '',
                ]"
              >
                ¥{{ formatMoney(record.amount) }}
              </text>
              <text class="td td-time">{{ record.book_time_str || '-' }}</text>
              <text class="td td-category">{{ record.category || '-' }}</text>
              <text class="td td-pay-type">{{ record.pay_type || '-' }}</text>
              <text class="td td-operator">{{
                record.operator_name || '-'
              }}</text>
              <text class="td td-remark">{{ record.remark || '-' }}</text>
            </view>
          </view>
          <view class="loading-state" v-else-if="loading">
            <text class="loading-text">加载中...</text>
          </view>
          <view class="no-data" v-else>暂无数据</view>
        </view>

        <!-- 分页（中文注释） -->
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

        <!-- 统计说明弹窗（中文注释） -->
        <view
          v-if="showExplanation"
          class="explanation-mask"
          @click="showExplanation = false"
        >
          <view class="explanation-modal" @click.stop>
            <view class="explanation-header">
              <text class="explanation-title"
                >📊 记账本财务报表 - 统计说明</text
              >
              <text class="explanation-close" @click="showExplanation = false"
                >✕</text
              >
            </view>
            <view class="explanation-body">
              <view class="explanation-section">
                <text class="section-title">📌 数据来源</text>
                <text class="section-text"
                  >记账本记录的是日常经营中的各类收支，比如购买物品、支付费用、收取额外款项等，这些与订单无关的日常流水。</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">⏰ 统计时间说明</text>
                <text class="section-text"
                  >• <text class="highlight">统计基准</text>：按<text
                    class="highlight"
                    >记账时间</text
                  >（book_time）进行统计</text
                >
                <text class="section-text"
                  >• 筛选日期范围时，判断记账时间是否在选定区间内</text
                >
                <text class="section-text"
                  >• 记账时间由操作员在录入时指定，可以是过去或当前时间</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">💰 统计规则</text>
                <text class="section-text"
                  >•
                  <text class="highlight">收入</text
                  >：记录酒店除订单外的其他收入，如餐饮、商品销售等</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">支出</text
                  >：记录酒店的各类支出，如采购、维修、杂费等</text
                >
                <text class="section-text"
                  >• <text class="highlight">净收益</text>：收入 -
                  支出，正数表示盈利，负数表示亏损</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">📊 支付方式统计</text>
                <text class="section-text"
                  >按不同支付方式（现金、微信、支付宝等）分别统计收入和支出，计算每种支付方式的净收益。</text
                >
                <text class="section-text"
                  >帮助您了解不同支付方式的资金流向，方便对账和财务管理。</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">🔍 筛选功能</text>
                <text class="section-text"
                  >•
                  <text class="highlight">日期范围</text
                  >：只统计指定时间段内的记录</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">收支类型</text
                  >：可只看收入、只看支出，或查看全部</text
                >
                <text class="section-text"
                  >•
                  <text class="highlight">操作人</text
                  >：查看特定操作员录入的记录</text
                >
              </view>

              <view class="explanation-section">
                <text class="section-title">💡 使用建议</text>
                <text class="section-text"
                  >• 及时记录每笔收支，保持账目清晰</text
                >
                <text class="section-text"
                  >• 定期导出报表，用于财务对账和分析</text
                >
                <text class="section-text"
                  >•
                  注意区分订单收支（在订单财务报表）和日常收支（记账本）</text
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

export default {
  components: {
    FangtaiNavHeader,
    FangtaiReportNav,
    uniDatetimePicker,
    uniDataCheckbox,
  },
  async onLoad() {
    // 页面权限守卫：记账本报表 P0004（resource_code: fangtai_finance_accbook）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] onLoad fangtai-finance-accbook')
      const ok = await guardPage('fangtai_finance_accbook')
      if (!ok) return
    } catch (e) {
      console.warn(
        '[page-guard] fangtai_finance_accbook failed or not loaded:',
        e
      )
    }
  },
  async onShow() {
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] onShow fangtai-finance-accbook')
      const ok = await guardPage('fangtai_finance_accbook')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] onShow fangtai_finance_accbook failed:', e)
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

      // 收支类型选择（中文注释）
      ioTypeOptions: ['全部', '收入', '支出'],
      ioTypeIndex: 0, // 默认全部（中文注释）

      // 筛选条件（中文注释）
      dateA: '',
      dateB: '',
      selectedOperators: [], // 选中的操作人ID列表（中文注释）

      // 操作人多选（中文注释）
      showOperatorPanel: false,
      tempOperators: [],
      operatorOptions: [], // 操作人选项列表（中文注释）

      // 记账列表（中文注释）
      accbookList: [],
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
  async created() {
    // 创建期先做权限守卫，避免未授权时先发请求（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] created fangtai-finance-accbook')
      const ok = await guardPage('fangtai_finance_accbook')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] created fangtai_finance_accbook failed:', e)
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
      const shortcut = this.dateShortcuts[this.dateShortcutIndex]
      this.applyDateShortcut(shortcut.value)
    },
    // #endif

    // 收支类型变化（中文注释）
    onIoTypeChange(e) {
      this.ioTypeIndex = e.detail.value
    },
    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onIoTypeChangeNative(e) {
      // v-model 已经自动更新了 ioTypeIndex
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
          '[记账本-前端] 加载操作人列表，group_id =',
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

        console.log('[记账本-前端] getOperaterList 返回结果:', result)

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

    // 切换操作人面板（中文注释）
    toggleOperatorPanel() {
      this.showOperatorPanel = !this.showOperatorPanel
      if (this.showOperatorPanel) {
        this.tempOperators = [...this.selectedOperators]
      }
    },

    // 清空操作人选择（中文注释）
    clearOperatorPanel() {
      this.tempOperators = []
    },

    // 确认操作人选择（中文注释）
    confirmOperatorPanel() {
      this.selectedOperators = [...this.tempOperators]
      this.showOperatorPanel = false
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

        // 获取收支类型（中文注释）
        let ioType = null
        if (this.ioTypeIndex === 1) {
          ioType = '收入'
        } else if (this.ioTypeIndex === 2) {
          ioType = '支出'
        }

        // 调用云函数获取记账数据（中文注释）
        console.log(
          '[记账本-前端] ========== 准备调用 accbookFinance =========='
        )
        console.log('[记账本-前端] 查询参数:', {
          hotel_id: hotel.hotel_id,
          date_a: this.dateA,
          date_b: this.dateB,
          io_type: ioType,
          operator_ids: this.selectedOperators,
          page: this.page,
          pageSize: this.pageSize,
        })

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'accbookFinance',
            hotel_id: hotel.hotel_id || '',
            date_a: this.dateA,
            date_b: this.dateB,
            io_type: ioType,
            operator_ids:
              this.selectedOperators.length > 0 ? this.selectedOperators : null,
            page: this.page,
            pageSize: this.pageSize,
          },
        })

        console.log(
          '[记账本-前端] accbookFinance 返回结果:',
          JSON.stringify(result, null, 2)
        )

        if (result && result.code === 0) {
          console.log('[记账本-前端] 查询成功！')
          console.log(
            '[记账本-前端] 数据列表长度:',
            result.data.list ? result.data.list.length : 0
          )
          console.log('[记账本-前端] 总记录数:', result.data.total)
          console.log('[记账本-前端] 图表数据:', result.data.chartData)

          // 更新记账列表（中文注释）
          this.accbookList = result.data.list || []
          this.total = result.data.total || 0
          this.totalPages = Math.ceil(this.total / this.pageSize)

          // 更新统计图表数据（中文注释）
          if (result.data.chartData) {
            this.chartData = result.data.chartData
          }
        } else {
          console.error('[记账本-前端] 查询失败！result:', result)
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

    // 导出Excel（使用HTML Table + CSV方式，中文注释）
    async handleExportExcel() {
      try {
        uni.showLoading({ title: '正在导出...' })

        const hotel = uni.getStorageSync('fangtai_hotel') || {}

        // 获取收支类型（中文注释）
        let ioType = null
        if (this.ioTypeIndex === 1) {
          ioType = '收入'
        } else if (this.ioTypeIndex === 2) {
          ioType = '支出'
        }

        // 调用云函数获取全部数据（中文注释）
        console.log('[记账本-前端] 准备导出Excel')
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'exportAccbookFinance',
            hotel_id: hotel.hotel_id || '',
            date_a: this.dateA,
            date_b: this.dateB,
            io_type: ioType,
            operator_ids:
              this.selectedOperators.length > 0 ? this.selectedOperators : null,
          },
        })

        uni.hideLoading()

        if (result && result.code === 0 && result.data.list) {
          // 生成CSV内容（中文注释）
          const list = result.data.list

          // CSV表头（中文注释）
          let csvContent = '\uFEFF' // 添加BOM以支持中文（中文注释）
          csvContent +=
            '订单号,类型,金额,录入时间,消费类型,支付方式,操作员,备注\n'

          // CSV数据行（中文注释）
          list.forEach((record) => {
            const row = [
              record.acc_id || '-',
              record.io_type || '-',
              this.formatMoney(record.amount),
              record.book_time_str || '-',
              record.category || '-',
              record.pay_type || '-',
              record.operator_name || '-',
              record.remark || '-',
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
          link.download = `记账本财务记录_${this.dateA}_${this.dateB}.csv`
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
    getIoTypeClass(ioType) {
      return ioType === '支出' ? 'negative' : 'positive'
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
.finance-accbook-page {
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
.finance-accbook-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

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

.filter-spacer {
  flex: 1;
  min-width: 20px;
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
.date-shortcut-select,
.io-type-select {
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
.date-shortcut-select:focus,
.io-type-select:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
.date-shortcut-select:hover,
.io-type-select:hover {
  border-color: #3498db;
}
/* #endif */

.date-picker {
  width: 140px;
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
  z-index: 1000;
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

/* 导出按钮样式（中文注释） */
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

/* 明细表样式（中文注释） */
.detail-table {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 15% 8% 10% 15% 12% 10% 8% 22%;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 1px solid #e8ecef;
}

.table-body {
  max-height: 500px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 15% 8% 10% 15% 12% 10% 8% 22%;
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

/* 分页样式（中文注释） */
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
