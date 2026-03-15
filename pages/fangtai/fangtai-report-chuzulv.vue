<template>
  <!-- 页面根容器（中文注释） -->
  <view class="container">
    <!-- 顶部导航（中文注释） -->
    <FangtaiNavHeader active="reports" />

    <!-- 页面主体：左侧导航 + 右侧内容（中文注释） -->
    <view class="layout">
      <!-- 左侧导航：统一使用 FangtaiReportNav 组件（中文注释） -->
      <FangtaiReportNav active="chuzulv" />

      <!-- 右侧主体（中文注释） -->
      <scroll-view class="main" scroll-y="true">
        <!-- 筛选条（中文注释） -->
        <view class="filters">
          <view class="filter-row">
            <!-- 起始日期时间（中文注释） -->
            <view class="filter-item">
              <uni-datetime-picker 
                v-model="startDateTime" 
                type="datetime"
                :clear-icon="true"
                placeholder="起始日期时间"
                @change="onStartDateTimeChange"
                class="datetime-picker"
              />
            </view>
            <!-- 至（中文注释） -->
            <view class="filter-item">
              <text class="label">至</text>
            </view>
            <!-- 结束日期时间（中文注释） -->
            <view class="filter-item">
              <uni-datetime-picker 
                v-model="endDateTime" 
                type="datetime"
                :clear-icon="true"
                placeholder="结束日期时间"
                @change="onEndDateTimeChange"
                class="datetime-picker"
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
            <text>按类型入住的订单时间起迄查询出租时间出计算出租率</text>
          </view>
        </view>

        <!-- Tab切换（中文注释） -->
        <view class="tab-container">
          <view 
            :class="['tab-btn', currentTab === 'hotel' ? 'active' : '']" 
            @click="switchTab('hotel')"
          >
            门店出租率
          </view>
          <view 
            :class="['tab-btn', currentTab === 'spec' ? 'active' : '']" 
            @click="switchTab('spec')"
          >
            房型出租率
          </view>
        </view>

        <!-- 折线图（中文注释） -->
        <view class="chart-container">
          <view class="chart-wrap">
            <qiun-data-charts 
              v-if="chartData.categories.length > 0"
              :key="'chuzulv-' + chartVersion" 
              type="line" 
              :opts="chartOpts" 
              :chartData="chartData"
            />
            <view v-else class="no-chart-data">暂无数据</view>
          </view>
        </view>

        <!-- 数据表格（中文注释） -->
        <view class="table-container">
          <view class="table-header">
            <view class="table-row">
              <text class="th th-date">日期</text>
              <template v-if="currentTab === 'hotel'">
                <text class="th th-rate">出租率</text>
              </template>
              <template v-else>
                <text class="th th-rate" v-for="spec in specList" :key="spec.spec_id">
                  {{ spec.spec_name }}
                </text>
              </template>
            </view>
          </view>
          <view class="table-body" v-if="!loading && tableData.length > 0">
            <view class="table-row" v-for="row in paginatedData" :key="row.date">
              <text class="td td-date">{{ row.date }}</text>
              <template v-if="currentTab === 'hotel'">
                <text class="td td-rate">{{ row.rate }}</text>
              </template>
              <template v-else>
                <text class="td td-rate" v-for="spec in specList" :key="spec.spec_id">
                  {{ row.specRates[spec.spec_id] || '0.00%' }}
                </text>
              </template>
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
          <button class="pg-btn" :disabled="currentPage <= 1" @click="changePage(currentPage - 1)">上一页</button>
          <view class="page-numbers">
            <view 
              v-for="(p, idx) in pageNumbers" 
              :key="idx"
              :class="['page-num', p === currentPage ? 'active' : '', p === '...' ? 'ellipsis' : '']"
              @click="goToPage(p)"
            >
              {{ p }}
            </view>
          </view>
          <button class="pg-btn" :disabled="currentPage >= totalPages" @click="changePage(currentPage + 1)">下一页</button>
          <text class="pg-info">共 {{ totalCount }} 条，第 {{ currentPage }}/{{ totalPages }} 页</text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 统计说明弹窗（中文注释） -->
    <view v-if="showExplanation" class="explanation-mask" @click="showExplanation = false">
      <view class="explanation-modal" @click.stop>
        <view class="explanation-header">
          <text class="explanation-title">📊 出租率统计报表 - 统计说明</text>
          <text class="explanation-close" @click="showExplanation = false">✕</text>
        </view>
        <view class="explanation-body">
          <view class="explanation-section">
            <text class="section-title">📌 数据来源</text>
            <text class="section-text">出租率统计报表分析房间的使用情况，帮助了解酒店的经营效率。</text>
            <text class="section-text">数据基于订单的入住时间和离店时间区间进行统计。</text>
          </view>
          
          <view class="explanation-section">
            <text class="section-title">⏰ 统计时间说明</text>
            <text class="section-text">• <text class="highlight">统计基准</text>：按<text class="highlight">订单的入住时间到离店时间区间</text>进行统计</text>
            <text class="section-text">• 支持精确到日期时间（如2024-01-01 14:00至2024-01-10 12:00）</text>
            <text class="section-text">• 计算每一天有多少房间被订单占用，从而得出出租率</text>
          </view>
          
          <view class="explanation-section">
            <text class="section-title">💰 统计规则</text>
            <text class="section-text">• <text class="highlight">出租率计算</text>：出租率 = 已出租房间数 / 总房间数 × 100%</text>
            <text class="section-text">• <text class="highlight">统计时间</text>：可精确到日期时间，如2024-01-01 14:00至2024-01-10 12:00</text>
            <text class="section-text">• <text class="highlight">门店出租率</text>：统计整个酒店的平均出租率</text>
            <text class="section-text">• <text class="highlight">房型出租率</text>：按房型分别统计，了解不同房型的受欢迎程度</text>
          </view>
          
          <view class="explanation-section">
            <text class="section-title">📊 两种视图</text>
            <text class="section-text">• <text class="highlight">门店出租率</text>：查看整体经营状况的趋势图</text>
            <text class="section-text">• <text class="highlight">房型出租率</text>：对比不同房型的出租情况，优化房型配置</text>
          </view>
          
          <view class="explanation-section">
            <text class="section-title">📈 数据展示</text>
            <text class="section-text">• <text class="highlight">折线图</text>：直观展示出租率随时间的变化趋势</text>
            <text class="section-text">• <text class="highlight">明细表格</text>：列出每一天的具体出租率数据</text>
            <text class="section-text">• <text class="highlight">分页显示</text>：支持翻页查看不同日期段的数据</text>
          </view>
          
          <view class="explanation-section">
            <text class="section-title">💡 使用建议</text>
            <text class="section-text">• 了解淡旺季规律，提前做好运营准备</text>
            <text class="section-text">• 对比不同房型出租率，调整房型结构和定价</text>
            <text class="section-text">• 出租率低时考虑促销活动，提高入住率</text>
            <text class="section-text">• 结合销售报表和客源统计，全面分析经营状况</text>
          </view>
        </view>
        <view class="explanation-footer">
          <button class="explanation-btn" @click="showExplanation = false">知道了</button>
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
    'qiun-data-charts': QiunDataCharts
  },
  onLoad() {
    // 页面权限守卫：出租率报表 P003_2（resource_code: fangtai_report_chuzulv）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      guardPage('fangtai_report_chuzulv')
    } catch (e) { console.warn('[page-guard] fangtai_report_chuzulv failed or not loaded:', e) }
  },
  data() {
    return {
      // 筛选条件（中文注释）
      startDateTime: '',
      endDateTime: '',
      
      // Tab状态（中文注释）
      currentTab: 'hotel', // 'hotel' | 'spec'
      
      // 页面状态（中文注释）
      loading: false,
      
      // 图表数据（中文注释）
      chartData: { categories: [], series: [] },
      chartOpts: {
        legend: { show: true },
        animation: false,
        pixelRatio: 1,
        padding: [15, 15, 0, 15],
        dataLabel: false,
        yAxis: {
          data: [{
            min: 0,
            max: 100,
            format: (val) => val + '%'
          }]
        }
      },
      chartVersion: 0,
      
      // 表格数据（中文注释）
      tableData: [],
      specList: [], // 房型列表（中文注释）
      
      // 分页（中文注释）
      currentPage: 1,
      pageSize: 20,
      totalCount: 0,
      totalPages: 0,
      
      // 统计说明弹窗（中文注释）
      showExplanation: false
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
        if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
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
    }
  },
  created() {
    // 初始化默认时间（近30天）（中文注释）
    this.initDefaultDateTime()
    // 查询数据（中文注释）
    this.fetchChuzulvData()
  },
  methods: {
    // 初始化默认时间（中文注释）
    initDefaultDateTime() {
      const now = new Date()
      const end = new Date(now)
      const start = new Date(now)
      start.setDate(start.getDate() - 29)
      
      // 起始时间 00:00:00（中文注释）
      start.setHours(0, 0, 0, 0)
      this.startDateTime = this.formatDateTime(start)
      
      // 结束时间 23:59:59（中文注释）
      end.setHours(23, 59, 59, 999)
      this.endDateTime = this.formatDateTime(end)
    },
    
    // 格式化日期时间（中文注释）
    formatDateTime(date) {
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const d = String(date.getDate()).padStart(2, '0')
      const h = String(date.getHours()).padStart(2, '0')
      const min = String(date.getMinutes()).padStart(2, '0')
      const s = String(date.getSeconds()).padStart(2, '0')
      return `${y}-${m}-${d} ${h}:${min}:${s}`
    },
    
    // 日期时间变化（中文注释）
    onStartDateTimeChange(e) {
      this.startDateTime = e || ''
    },
    onEndDateTimeChange(e) {
      this.endDateTime = e || ''
    },
    
    // Tab切换（中文注释）
    switchTab(tab) {
      if (this.currentTab === tab) return
      this.currentTab = tab
      this.currentPage = 1
      this.updateChartAndTable()
    },
    
    // 查询按钮（中文注释）
    handleQuery() {
      this.currentPage = 1
      this.fetchChuzulvData()
    },
    
    // 查询出租率数据（中文注释）
    async fetchChuzulvData() {
      this.loading = true
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'chuzulvReport',
            hotel_id: hotel.hotel_id,
            start_datetime: this.startDateTime,
            end_datetime: this.endDateTime
          }
        })
        console.log('[出租率] 云函数返回:', result)
        if (result && result.code === 0) {
          const data = result.data || {}
          console.log('[出租率] dailyData 长度:', (data.dailyData || []).length, 'specList 长度:', (data.specList || []).length)
          this.tableData = data.dailyData || []
          this.specList = data.specList || []
          this.totalCount = this.tableData.length
          this.totalPages = Math.ceil(this.totalCount / this.pageSize)
          this.updateChartAndTable()
        } else {
          uni.showToast({ title: (result && result.message) || '查询失败', icon: 'none' })
        }
      } catch (e) {
        console.error('查询出租率失败:', e)
        uni.showToast({ title: '查询失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    
    // 更新图表和表格（中文注释）
    updateChartAndTable() {
      if (this.currentTab === 'hotel') {
        // 门店出租率（中文注释）
        this.chartData = {
          categories: this.tableData.map(row => row.date.substring(5)), // 10-06
          series: [{
            name: '出租率',
            data: this.tableData.map(row => parseFloat(row.rate) || 0)
          }]
        }
      } else {
        // 房型出租率（中文注释）
        const series = this.specList.map(spec => ({
          name: spec.spec_name,
          data: this.tableData.map(row => parseFloat(row.specRates[spec.spec_id]) || 0)
        }))
        this.chartData = {
          categories: this.tableData.map(row => row.date.substring(5)),
          series
        }
      }
      this.chartVersion++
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
            action: 'exportChuzulvReport',
            hotel_id: hotel.hotel_id,
            start_datetime: this.startDateTime,
            end_datetime: this.endDateTime,
            tab_type: this.currentTab
          }
        })
        
        uni.hideLoading()
        
        if (result && result.code === 0 && result.data) {
          // 生成CSV内容（中文注释）
          const data = result.data
          let csvContent = '\uFEFF' // BOM
          
          if (this.currentTab === 'hotel') {
            csvContent += '日期,出租率\n'
            data.dailyData.forEach(row => {
              csvContent += `"${row.date}","${row.rate}"\n`
            })
          } else {
            // 房型出租率（中文注释）
            const headers = ['日期', ...data.specList.map(s => s.spec_name)]
            csvContent += headers.map(h => `"${h}"`).join(',') + '\n'
            data.dailyData.forEach(row => {
              const cells = [row.date, ...data.specList.map(s => row.specRates[s.spec_id] || '0.00%')]
              csvContent += cells.map(c => `"${c}"`).join(',') + '\n'
            })
          }
          
          // #ifdef H5
          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = `出租率统计_${this.startDateTime.substring(0,10)}_${this.endDateTime.substring(0,10)}.csv`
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
    
    // 跳转到财务报表（中文注释）
    goToFinanceReport(type) {
      uni.redirectTo({ url: `/pages/fangtai/fangtai-report-index?report=${type}` })
    },
    // 跳转到运营报表（中文注释）
    goToOperationReport() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index' })
    },
    // 跳转到客房销售（中文注释）
    goToRoomSales() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-room' })
    },
    // 跳转到客源统计（中文注释）
    goToCfrom() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-cfrom' })
    }
  }
}
</script>

<style scoped>
/* 布局基础（中文注释） */
.container { display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
.layout { flex: 1; display: flex; overflow: hidden; min-height: 0; }
.sidebar { width: 200px; min-width: 200px; padding: 10px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-right: 1px solid #e1e5e9; overflow-y: auto; }
.side-title { display: block; font-size: 13px; color: #2c3e50; font-weight: 600; margin-bottom: 10px; margin-top: 16px; }
.side-title:first-child { margin-top: 0; }
.side-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
.side-btn { height: 32px; line-height: 32px; padding: 0 12px; border: 1px solid #d5dbdb; border-radius: 4px; background: #fff; color: #5a6c7d; font-size: 12px; cursor: pointer; transition: all .2s; }
.side-btn:hover { border-color: #3498db; color: #2980b9; background: #ebf3fd; }
.side-btn.active { border-color: #3498db; background: linear-gradient(180deg, #3498db 0%, #2980b9 100%); color: #fff; font-weight: 600; }
.main { flex: 1; display: flex; flex-direction: column; padding: 10px; overflow-y: auto; }

/* 筛选条（中文注释） */
.filters { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); margin-bottom: 10px; }
.filter-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.filter-item { display: flex; align-items: center; gap: 6px; }
.filter-item .label { color: #5a6c7d; font-size: 12px; }
.filter-spacer { flex: 1; min-width: 20px; }
.datetime-picker { width: 180px; }
.query-btn { height: 32px; padding: 0 20px; border: 1px solid #3498db; background: #3498db; color: #fff; border-radius: 4px; font-size: 13px; cursor: pointer; }
.filter-tip { margin-top: 8px; font-size: 12px; color: #95a5a6; }

/* Tab切换（中文注释） */
.tab-container { display: flex; gap: 0; background: #fff; border: 1px solid #e8ecef; border-radius: 6px 6px 0 0; overflow: hidden; margin-bottom: 0; }
.tab-btn { flex: 1; height: 40px; line-height: 40px; text-align: center; font-size: 13px; color: #5a6c7d; background: #fafafa; cursor: pointer; transition: all .2s; border-right: 1px solid #e8ecef; }
.tab-btn:last-child { border-right: none; }
.tab-btn.active { background: #fff; color: #3498db; font-weight: 600; border-bottom: 2px solid #3498db; }

/* 图表（中文注释） */
.chart-container { background: #fff; border: 1px solid #e8ecef; border-top: none; border-radius: 0 0 6px 6px; padding: 15px; margin-bottom: 10px; }
.chart-wrap { height: 300px; }
.no-chart-data { height: 300px; display: flex; align-items: center; justify-content: center; color: #95a5a6; font-size: 14px; }

/* 表格（中文注释） */
.table-container { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; overflow: hidden; margin-bottom: 10px; }
.table-header { background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-bottom: 2px solid #e8ecef; }
.table-body { max-height: 400px; overflow-y: auto; }
.table-row { display: flex; align-items: center; border-bottom: 1px solid #f0f0f0; }
.table-row:hover { background: rgba(235, 243, 253, 0.3); }
.th, .td { padding: 12px 8px; font-size: 12px; text-align: center; flex: 1; min-width: 100px; }
.th { color: #5a6c7d; font-weight: 600; }
.td { color: #2c3e50; }
.th-date, .td-date { flex: 0 0 120px; text-align: left; }

/* 分页（中文注释） */
.pager { display: flex; gap: 10px; align-items: center; padding: 12px; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; margin-bottom: 10px; }
.pg-btn { padding: 6px 12px; border: 1px solid #d9d9d9; border-radius: 4px; background: #fff; color: #2c3e50; font-size: 13px; cursor: pointer; }
.pg-btn:disabled { color: #bdc3c7; opacity: 0.6; cursor: not-allowed; }
.page-numbers { display: flex; gap: 6px; flex: 1; }
.page-num { padding: 6px 12px; border: 1px solid #d9d9d9; border-radius: 4px; background: #fff; color: #2c3e50; font-size: 13px; cursor: pointer; min-width: 36px; text-align: center; }
.page-num.active { color: #fff; background: #3498db; border-color: #3498db; }
.page-num.ellipsis { border: none; cursor: default; }
.pg-info { font-size: 13px; color: #5a6c7d; white-space: nowrap; }

/* 导出按钮（中文注释） */
.export-btn { height: 32px; padding: 0 10px; background: #27ae60; color: #fff; border: none; border-radius: 3px; font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 4px; line-height: 32px; }
.export-btn:hover { background: #229954; }
.export-icon { font-size: 13px; }

/* 统计说明按钮（中文注释） */
.help-btn { height: 32px; padding: 0 10px; background: #f39c12; color: #fff; border: none; border-radius: 3px; font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 4px; line-height: 32px; }
.help-btn:hover { background: #e67e22; }
.help-icon { font-size: 13px; }

.loading-state, .no-data { padding: 40px 0; text-align: center; color: #95a5a6; font-size: 14px; }

/* 统计说明弹窗（中文注释） */
.explanation-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; }
.explanation-modal { width: 680px; max-width: 90vw; max-height: 85vh; background: #fff; border-radius: 12px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25); display: flex; flex-direction: column; overflow: hidden; }
.explanation-header { padding: 18px 24px; border-bottom: 1px solid #e8ecef; display: flex; align-items: center; justify-content: space-between; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
.explanation-title { font-size: 16px; font-weight: 600; color: #fff; }
.explanation-close { font-size: 24px; color: #fff; cursor: pointer; opacity: 0.8; transition: opacity 0.2s; }
.explanation-close:hover { opacity: 1; }
.explanation-body { flex: 1; overflow-y: auto; padding: 24px; }
.explanation-section { margin-bottom: 24px; display: flex; flex-direction: column; gap: 8px; }
.explanation-section:last-child { margin-bottom: 0; }
.section-title { font-size: 14px; font-weight: 600; color: #2c3e50; margin-bottom: 4px; }
.section-text { font-size: 13px; line-height: 1.6; color: #5a6c7d; }
.highlight { color: #3498db; font-weight: 600; }
.explanation-footer { padding: 16px 24px; border-top: 1px solid #e8ecef; display: flex; justify-content: center; }
.explanation-btn { padding: 10px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.3s; }
.explanation-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4); }
</style>

