<template>
  <!-- 清扫任务统计报表页面 -->
  <view class="container">
    <FangtaiNavHeader active="reports" />
    <view class="layout">
      <FangtaiReportNav active="clean_task_report" />
      <scroll-view class="main" scroll-y="true">
        <view class="filters">
          <view class="filter-row">
            <!-- 时段选择 -->
            <view class="filter-item">
              <!-- #ifdef H5 -->
              <select
                class="period-select"
                v-model="periodIndex"
                @change="onPeriodChangeNative"
              >
                <option
                  v-for="(item, index) in periodOptions"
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
                :range="periodOptions"
                range-key="label"
                :value="periodIndex"
                @change="onPeriodChange"
              >
                <view class="select">{{
                  periodOptions[periodIndex].label
                }}</view>
              </picker>
              <!-- #endif -->
            </view>
            <!-- 开始日期 -->
            <view class="filter-item">
              <text class="label">开始日期</text>
              <uni-datetime-picker
                v-model="dateStart"
                type="date"
                :clear-icon="false"
                class="date-picker"
                @change="onDateChange('start')"
              />
            </view>
            <!-- 结束日期 -->
            <view class="filter-item">
              <text class="label">至</text>
              <uni-datetime-picker
                v-model="dateEnd"
                type="date"
                :clear-icon="false"
                class="date-picker"
                @change="onDateChange('end')"
              />
            </view>
            <!-- 查询按钮 -->
            <view class="filter-item">
              <button class="query-btn" @click="handleQuery">查询</button>
            </view>
            <view class="filter-spacer"></view>
            <view class="filter-item">
              <button class="export-btn" @click="exportExcel">
                <text class="export-icon"> 📊 </text>
                <text>导出Excel</text>
              </button>
            </view>
          </view>
        </view>

        <!-- 订单统计 -->
        <view class="section-card">
          <view class="section-header">
            <text class="section-title">订单统计</text>
          </view>
          <view class="kpi-row">
            <view class="kpi-card">
              <text class="kpi-label">订单总量</text>
              <text class="kpi-value">{{ orderSummary.total }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">待确认</text>
              <text class="kpi-value">{{ orderSummary.pending_confirm }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">未完成</text>
              <text class="kpi-value">{{ orderSummary.unfinished }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">已完成</text>
              <text class="kpi-value">{{ orderSummary.completed }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">已取消</text>
              <text class="kpi-value">{{ orderSummary.cancelled }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">订单完成率</text>
              <text class="kpi-value">{{
                formatPercent(orderSummary.completionRate)
              }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">人工总计</text>
              <text class="kpi-value">{{
                formatMoney(orderSummary.totalLaborAmount)
              }}</text>
            </view>
          </view>
        </view>

        <!-- 房间清扫统计 -->
        <view class="section-card">
          <view class="section-header">
            <text class="section-title">房间清扫统计</text>
          </view>
          <view class="kpi-row">
            <view class="kpi-card">
              <text class="kpi-label">清扫房间总量</text>
              <text class="kpi-value">{{ roomSummary.total }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">待接单</text>
              <text class="kpi-value">{{ roomSummary.waiting_accept }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">待打扫</text>
              <text class="kpi-value">{{ roomSummary.waiting_clean }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">已打扫</text>
              <text class="kpi-value">{{ roomSummary.cleaned }}</text>
            </view>
            <view class="kpi-card">
              <text class="kpi-label">清扫完成率</text>
              <text class="kpi-value">{{
                formatPercent(roomSummary.completionRate)
              }}</text>
            </view>
          </view>
        </view>

        <!-- 订单/房间趋势 -->
        <view class="section-card">
          <view class="section-header">
            <text class="section-title">订单 / 房间趋势</text>
          </view>
          <view class="chart-wrapper">
            <view v-if="trendChart.categories.length" class="chart-scroll">
              <view
                class="chart-inner"
                :style="{ width: getChartWidth(trendChart.categories) + 'px' }"
              >
                <qiun-data-charts
                  type="column"
                  :chartData="trendChart"
                  :opts="chartOpts"
                />
              </view>
            </view>
            <view v-else class="chart-empty">暂无趋势数据</view>
          </view>
        </view>

        <!-- 人工总计趋势 -->
        <view class="section-card">
          <view class="section-header">
            <text class="section-title">人工总计趋势</text>
          </view>
          <view class="chart-wrapper">
            <view v-if="laborChart.categories.length" class="chart-scroll">
              <view
                class="chart-inner"
                :style="{ width: getChartWidth(laborChart.categories) + 'px' }"
              >
                <qiun-data-charts
                  type="column"
                  :chartData="laborChart"
                  :opts="chartOpts"
                />
              </view>
            </view>
            <view v-else class="chart-empty">暂无人工总计数据</view>
          </view>
        </view>

        <!-- 按任务产品分类 -->
        <view class="section-card">
          <view class="section-header">
            <text class="section-title">按任务产品分类</text>
          </view>
          <view class="chart-wrapper">
            <view v-if="productChart.categories.length" class="chart-scroll">
              <view
                class="chart-inner"
                :style="{
                  width: getChartWidth(productChart.categories) + 'px',
                }"
              >
                <qiun-data-charts
                  type="column"
                  :chartData="productChart"
                  :opts="chartOpts"
                />
              </view>
            </view>
            <view v-else class="chart-empty">暂无任务产品数据</view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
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
  data() {
    return {
      loading: false,
      // 时段选项
      periodOptions: [
        { label: '今日', value: 'today' },
        { label: '昨日', value: 'yesterday' },
        { label: '本周', value: 'week' },
        { label: '本月', value: 'month' },
        { label: '近30天', value: '30d' },
        { label: '近3个月', value: '3m' },
      ],
      periodIndex: 4,
      dateStart: '',
      dateEnd: '',
      // 汇总数据
      orderSummary: {
        total: 0,
        pending_confirm: 0,
        unfinished: 0,
        completed: 0,
        cancelled: 0,
        completionRate: 0,
        totalLaborAmount: 0,
      },
      roomSummary: {
        total: 0,
        waiting_accept: 0,
        waiting_clean: 0,
        cleaned: 0,
        completionRate: 0,
      },
      // 图表数据
      orderChart: { categories: [], series: [] },
      roomChart: { categories: [], series: [] },
      laborChart: { categories: [], series: [] },
      trendChart: { categories: [], series: [] },
      productChart: { categories: [], series: [] },
      chartOpts: {
        legend: { show: true },
        animation: false,
        xAxis: { disableGrid: false, rotateLabel: 45, fontSize: 10 },
        yAxis: { disableGrid: false },
      },
    }
  },
  created() {
    this.applyPeriod(this.periodOptions[this.periodIndex].value)
    this.fetchData()
  },
  methods: {
    // 时段选择变化
    onPeriodChange(e) {
      const idx = e.detail.value
      this.periodIndex = Number(idx)
      const val = this.periodOptions[this.periodIndex].value
      this.applyPeriod(val)
      this.fetchData()
    },
    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onPeriodChangeNative(e) {
      const val = this.periodOptions[this.periodIndex].value
      this.applyPeriod(val)
      this.fetchData()
    },
    // #endif
    // 根据时段设置开始/结束日期
    applyPeriod(val) {
      const now = new Date()
      const todayStr = this.formatDateYMD(now)
      if (val === 'today') {
        this.dateStart = todayStr
        this.dateEnd = todayStr
      } else if (val === 'yesterday') {
        const d = new Date(now)
        d.setDate(d.getDate() - 1)
        const y = this.formatDateYMD(d)
        this.dateStart = y
        this.dateEnd = y
      } else if (val === 'week') {
        const d = new Date(now)
        const day = d.getDay() || 7 // 周一为1，周日为7
        d.setDate(d.getDate() - (day - 1))
        this.dateStart = this.formatDateYMD(d)
        this.dateEnd = todayStr
      } else if (val === 'month') {
        const d = new Date(now)
        d.setDate(1)
        this.dateStart = this.formatDateYMD(d)
        this.dateEnd = todayStr
      } else if (val === '30d') {
        const d = new Date(now)
        d.setDate(d.getDate() - 29)
        this.dateStart = this.formatDateYMD(d)
        this.dateEnd = todayStr
      } else if (val === '3m') {
        const d = new Date(now)
        d.setMonth(d.getMonth() - 3)
        this.dateStart = this.formatDateYMD(d)
        this.dateEnd = todayStr
      }
    },
    // 日期手动修改时，只更新日期，不改时段标签
    onDateChange(which) {
      // 可按需设置 periodIndex 为自定义，这里先保持当前选择
    },
    // 查询
    handleQuery() {
      this.fetchData()
    },
    // 请求后端统计
    async fetchData() {
      if (!this.dateStart || !this.dateEnd) {
        return
      }
      try {
        this.loading = true
        uni.showLoading({ title: '加载中...' })
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const payload = {
          action: 'clean-order-report',
          hotel_id: hotel.hotel_id,
          start_date: this.dateStart,
          end_date: this.dateEnd,
        }
        console.log('[clean-order-report] 请求参数:', payload)
        const { result } = await uniCloud.callFunction({
          name: 'cleaner-manage',
          data: payload,
        })
        console.log('[clean-order-report] 云函数返回:', result)
        if (result && result.code === 0 && result.data) {
          const {
            orderSummary,
            roomSummary,
            orderSeries,
            roomSeries,
            laborSeries,
            trendSeries,
            productSeries,
          } = result.data
          this.orderSummary = Object.assign(
            this.orderSummary,
            orderSummary || {}
          )
          this.roomSummary = Object.assign(this.roomSummary, roomSummary || {})
          this.orderChart = orderSeries || { categories: [], series: [] }
          this.roomChart = roomSeries || { categories: [], series: [] }
          this.laborChart = laborSeries || { categories: [], series: [] }
          this.trendChart = trendSeries || { categories: [], series: [] }
          this.productChart = productSeries || { categories: [], series: [] }
        } else {
          uni.showToast({
            title: (result && result.message) || '加载失败',
            icon: 'none',
          })
        }
      } catch (err) {
        console.error('[clean-order-report] 异常:', err)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
        uni.hideLoading()
      }
    },
    // 导出当前统计为 CSV（Excel 可直接打开）
    exportExcel() {
      const rows = []
      rows.push(['清扫任务统计'])
      rows.push(['时间范围', `${this.dateStart} 至 ${this.dateEnd}`])
      rows.push([])
      rows.push(['订单统计'])
      rows.push(['订单总量', this.orderSummary.total])
      rows.push(['待确认', this.orderSummary.pending_confirm])
      rows.push(['未完成', this.orderSummary.unfinished])
      rows.push(['已完成', this.orderSummary.completed])
      rows.push(['已取消', this.orderSummary.cancelled])
      rows.push([
        '订单完成率',
        this.formatPercent(this.orderSummary.completionRate),
      ])
      rows.push([
        '人工总计',
        this.formatMoney(this.orderSummary.totalLaborAmount),
      ])
      rows.push([])
      rows.push(['房间清扫统计'])
      rows.push(['清扫房间总量', this.roomSummary.total])
      rows.push(['待接单', this.roomSummary.waiting_accept])
      rows.push(['待打扫', this.roomSummary.waiting_clean])
      rows.push(['已打扫', this.roomSummary.cleaned])
      rows.push([
        '清扫完成率',
        this.formatPercent(this.roomSummary.completionRate),
      ])

      const csv = rows
        .map((r) =>
          r.map((x) => `"${String(x || '').replace(/"/g, '""')}"`).join(',')
        )
        .join('\n')
      const fileName = `clean-order-report-${this.dateStart || ''}_${
        this.dateEnd || ''
      }.csv`

      if (typeof document !== 'undefined') {
        const blob = new Blob(['\ufeff' + csv], {
          type: 'text/csv;charset=utf-8;',
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = fileName
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
        uni.showToast({ title: '导出成功', icon: 'none' })
      } else {
        uni.showToast({ title: '当前平台暂不支持导出', icon: 'none' })
      }
    },
    // 工具方法
    getChartWidth(categories) {
      const count = (categories && categories.length) || 0
      const per = 100
      const base = 800
      return Math.max(base, count * per)
    },
    formatDateYMD(d) {
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    },
    formatPercent(v) {
      const n = Number(v || 0)
      return (n * 100).toFixed(2) + '%'
    },
    formatMoney(v) {
      const n = Number(v || 0)
      return '¥' + n.toFixed(2)
    },
  },
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #f5f7fa;
}
.layout {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 10px 20px;
  background: #f5f7fa;
  box-sizing: border-box;
  overflow-y: scroll;
  overflow-x: hidden;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}
.header-actions {
  display: flex;
  gap: 10px;
}
.filters {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  margin-bottom: 10px;
}
.filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
.filter-item {
  display: flex;
  align-items: center;
  gap: 6px;
}
.label {
  font-size: 12px;
  color: #5a6c7d;
}
.select {
  min-width: 100px;
  height: 32px;
  line-height: 32px;
  padding: 0 8px;
  border-radius: 4px;
  border: 1px solid #d5dbdb;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  font-size: 12px;
  color: #2c3e50;
}
/* #ifdef H5 */
/* H5 平台原生 select 下拉框样式（中文注释） */
.period-select {
  min-width: 100px;
  height: 32px;
  padding: 0 8px;
  border-radius: 4px;
  border: 1px solid #d5dbdb;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  font-size: 12px;
  color: #2c3e50;
  cursor: pointer;
  outline: none;
}
.period-select:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
.period-select:hover {
  border-color: #3498db;
}
/* #endif */
.date-picker {
  width: 170px;
}
.query-btn {
  height: 32px;
  padding: 0 16px;
  font-size: 13px;
  border-radius: 4px;
  border: 1px solid #3498db;
  color: #2980b9;
  background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%);
}
.filter-spacer {
  flex: 1;
  min-width: 20px;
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
.section-card {
  background: #fff;
  border-radius: 8px;
  padding: 14px 16px 20px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}
.kpi-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}
.kpi-card {
  min-width: 120px;
  padding: 8px 10px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1px solid #e1e5e9;
}
.kpi-label {
  font-size: 12px;
  color: #7f8c8d;
}
.kpi-value {
  display: block;
  margin-top: 4px;
  font-size: 16px;
  font-weight: 600;
  color: #34495e;
}
.chart-wrapper {
  border-top: 1px solid #eef1f3;
  padding-top: 12px;
}
.chart-scroll {
  width: 100%;
  overflow-x: scroll;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f8f9fa;
}
.chart-scroll::-webkit-scrollbar {
  height: 8px;
  background-color: rgba(0, 0, 0, 0.03);
}
.chart-scroll::-webkit-scrollbar-track {
  background: #f8f9fa;
  border-radius: 4px;
}
.chart-scroll::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}
.chart-inner {
  height: 260px;
  min-width: 800px;
}
.chart-empty {
  text-align: center;
  color: #909399;
  padding: 40px 0;
  font-size: 13px;
}

/* 主内容垂直滚动条样式，参考 op-order.vue 的 .main-content */
.main::-webkit-scrollbar {
  width: 10px;
  background-color: rgba(0, 0, 0, 0.03);
}
.main::-webkit-scrollbar-track {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 5px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}
.main::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #adb5bd 0%, #6c757d 100%);
  border-radius: 5px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}
.main {
  scrollbar-width: thin;
  scrollbar-color: #6c757d #f8f9fa;
}
</style>
