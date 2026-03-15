<template>
  <!-- 人员清扫绩效报表页面 -->
  <view class="container">
    <FangtaiNavHeader active="reports" />
    <view class="layout">
      <FangtaiReportNav active="clean_staff_performance" />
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

        <!-- 清洁员绩效列表 -->
        <view class="section-card">
          <view class="section-header">
            <text class="section-title">清洁员绩效列表</text>
          </view>
          <view v-if="list.length" class="table-wrapper">
            <view class="table-inner">
              <view class="table-row table-header">
                <text class="cell cell-name">清洁员</text>
                <text class="cell">每日上限</text>
                <text class="cell">总房间数</text>
                <text v-for="p in products" :key="p.product_id" class="cell">{{
                  p.product_name || p.product_id
                }}</text>
                <text class="cell">已完成</text>
                <text class="cell">完成率</text>
                <text class="cell">工作日数</text>
                <text class="cell">工作日使用率</text>
                <text class="cell">总佣金收入</text>
              </view>
              <view class="table-body">
                <view
                  class="table-row"
                  v-for="item in list"
                  :key="item.cleaner_id"
                >
                  <text class="cell cell-name">{{
                    item.cleaner_name || item.cleaner_account || item.cleaner_id
                  }}</text>
                  <text class="cell">{{ item.daily_room_limit }}</text>
                  <text class="cell">{{ item.total_rooms }}</text>
                  <text
                    v-for="p in products"
                    :key="p.product_id"
                    class="cell"
                    >{{
                      (item.product_counts &&
                        item.product_counts[p.product_id]) ||
                      0
                    }}</text
                  >
                  <text class="cell">{{ item.completed_rooms }}</text>
                  <text class="cell">{{
                    formatPercent(item.completion_rate)
                  }}</text>
                  <text class="cell">{{ item.work_days }}</text>
                  <text class="cell">{{ formatPercent(item.work_usage) }}</text>
                  <text class="cell">{{
                    formatMoney(item.total_commission)
                  }}</text>
                </view>
              </view>
            </view>
          </view>
          <view v-else class="table-empty">当前条件下没有清洁员绩效数据</view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'
import FangtaiReportNav from './components/FangtaiReportNav.vue'
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'

export default {
  components: { FangtaiNavHeader, FangtaiReportNav, uniDatetimePicker },
  data() {
    return {
      loading: false,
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
      summary: {
        total_cleaners: 0,
        active_cleaners: 0,
        total_rooms: 0,
        completed_rooms: 0,
        total_commission: 0,
      },
      list: [],
      products: [],
    }
  },
  created() {
    this.applyPeriod(this.periodOptions[this.periodIndex].value)
    this.fetchData()
  },
  methods: {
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
        const day = d.getDay() || 7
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
    onDateChange(which) {
      // 手动改日期时暂不改变 periodIndex，只按新日期查询
    },
    handleQuery() {
      this.fetchData()
    },
    async fetchData() {
      if (!this.dateStart || !this.dateEnd) return
      try {
        this.loading = true
        uni.showLoading({ title: '加载中...' })
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const payload = {
          action: 'report-cleaner-performance',
          hotel_id: hotel.hotel_id,
          start_date: this.dateStart,
          end_date: this.dateEnd,
        }
        const { result } = await uniCloud.callFunction({
          name: 'cleaner-manage',
          data: payload,
        })
        if (result && result.code === 0 && result.data) {
          const { summary, list, products } = result.data
          this.summary = Object.assign(this.summary, summary || {})
          this.list = Array.isArray(list) ? list : []
          this.products = Array.isArray(products) ? products : []
        } else {
          uni.showToast({
            title: (result && result.message) || '加载失败',
            icon: 'none',
          })
        }
      } catch (err) {
        console.error('[clean-staff-performance] 异常:', err)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
        uni.hideLoading()
      }
    },
    exportExcel() {
      const rows = []
      rows.push(['人员清扫绩效统计'])
      rows.push(['时间范围', `${this.dateStart} 至 ${this.dateEnd}`])
      rows.push([])
      const header = ['清洁员', '每日上限', '总打扫房间数']
      this.products.forEach((p) => {
        header.push((p.product_name || p.product_id) + '房间数')
      })
      header.push(
        '已完成房间数',
        '完成率',
        '工作日数',
        '工作日使用率',
        '总佣金收入'
      )
      rows.push(header)
      this.list.forEach((item) => {
        const productCols = this.products.map((p) => {
          return (item.product_counts && item.product_counts[p.product_id]) || 0
        })
        rows.push([
          item.cleaner_name || item.cleaner_account || item.cleaner_id,
          item.daily_room_limit,
          item.total_rooms,
          ...productCols,
          item.completed_rooms,
          this.formatPercent(item.completion_rate),
          item.work_days,
          this.formatPercent(item.work_usage),
          this.formatMoney(item.total_commission),
        ])
      })

      const csv = rows
        .map((r) =>
          r.map((x) => `"${String(x || '').replace(/"/g, '""')}"`).join(',')
        )
        .join('\n')
      const fileName = `clean-staff-performance-${this.dateStart || ''}_${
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
.table-wrapper {
  border-top: 1px solid #eef1f3;
  margin-top: 8px;
  overflow-x: auto;
}
.table-inner {
  min-width: 900px;
}
.table-row {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f2f5;
}
.table-header {
  background: #f8fafc;
  font-weight: 600;
  color: #5a6c7d;
}
.cell {
  font-size: 13px;
  color: #34495e;
  padding: 0 6px;
  flex: 0 0 110px;
  box-sizing: border-box;
}
.cell-name {
  flex: 0 0 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.table-body {
  max-height: none;
}
.table-empty {
  text-align: center;
  color: #909399;
  padding: 40px 0;
  font-size: 13px;
}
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
