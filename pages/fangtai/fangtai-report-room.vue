<template>
  <!-- 页面根容器（中文注释） -->
  <view class="container">
    <!-- 顶部导航（中文注释） -->
    <FangtaiNavHeader active="reports" />

    <!-- 页面主体：左侧快捷 + 右侧内容（中文注释） -->
    <view class="layout">
      <!-- 左侧导航：使用公共组件 FangtaiReportNav（中文注释） -->
      <FangtaiReportNav active="room" />

      <!-- 右侧主体（中文注释） -->
      <scroll-view class="main" scroll-y="true">
        <!-- 筛选条（中文注释） -->
        <view class="filters">
          <view class="filter-row">
            <!-- 时间范围快捷选择（中文注释） -->
            <view class="filter-item">
              <!-- #ifdef H5 -->
              <select
                class="period-quick-select"
                v-model="periodQuickIndex"
                @change="onPeriodQuickChangeNative"
              >
                <option
                  v-for="(item, index) in periodQuickOptions"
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
                :range="periodQuickOptions"
                range-key="label"
                :value="periodQuickIndex"
                @change="onPeriodQuickChange"
              >
                <view class="select">{{
                  periodQuickOptions[periodQuickIndex].label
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
                placeholder="选择开始日期"
                @change="onDateAChange"
                class="date-picker"
              />
            </view>
            <!-- 结束日期（中文注释） -->
            <view class="filter-item">
              <text class="label">至</text>
              <uni-datetime-picker
                v-model="dateB"
                type="date"
                :clear-icon="true"
                placeholder="选择结束日期"
                @change="onDateBChange"
                class="date-picker"
              />
            </view>
            <!-- 房型筛选（中文注释） -->
            <view class="filter-item channel-filter">
              <view class="channel-select-wrapper" @click="toggleRoomTypePanel">
                <text class="channel-display">{{ roomTypeDisplayText }}</text>
                <text class="arrow">{{ showRoomTypePanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showRoomTypePanel" class="channel-panel">
                <view class="panel-header">
                  <text class="panel-title">选择房型</text>
                  <text class="close-btn" @click="toggleRoomTypePanel">✕</text>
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
                    ✕ 清空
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
          </view>
        </view>

        <!-- 客房销售表格（中文注释） -->
        <view class="sales-table-container">
          <scroll-view scroll-x="true" class="table-scroll">
            <table
              class="sales-table"
              v-if="!loading && tableData.groups.length > 0"
            >
              <!-- 表头（中文注释） -->
              <thead class="table-header">
                <tr>
                  <th class="th th-spec">房型</th>
                  <th class="th th-room">房号</th>
                  <th
                    class="th th-date"
                    v-for="date in tableData.dateRange"
                    :key="date"
                  >
                    {{ formatDateShort(date) }}
                  </th>
                </tr>
              </thead>

              <!-- 表体（中文注释） -->
              <tbody class="table-body">
                <template v-for="(group, gIdx) in tableData.groups">
                  <template v-for="(room, rIdx) in group.rooms">
                    <tr
                      class="table-row"
                      :key="
                        (group.spec_id || gIdx) + '_' + (room.room_id || rIdx)
                      "
                    >
                      <!-- 房型列（第一行显示房型名称，后续行合并）（中文注释） -->
                      <td
                        class="td td-spec"
                        v-if="rIdx === 0"
                        :rowspan="group.rooms.length"
                      >
                        {{ group.spec_name }}
                      </td>
                      <!-- 房间号（中文注释） -->
                      <td class="td td-room">{{ room.room_number }}</td>
                      <!-- 每日销售额（中文注释） -->
                      <td
                        class="td td-price"
                        v-for="date in tableData.dateRange"
                        :key="date"
                      >
                        {{ formatPrice(room.daily_sales[date]) }}
                      </td>
                    </tr>
                  </template>
                </template>
              </tbody>

              <!-- 底部合计行（中文注释） -->
              <tfoot class="table-footer">
                <tr>
                  <td class="td td-spec">合计</td>
                  <td class="td td-room"></td>
                  <td
                    class="td td-total"
                    v-for="date in tableData.dateRange"
                    :key="date"
                  >
                    ¥{{ formatMoney(tableData.dailyTotals[date] || 0) }}
                  </td>
                </tr>
              </tfoot>
            </table>

            <!-- 加载状态（中文注释） -->
            <view class="loading-state" v-else-if="loading">
              <text class="loading-text">加载中...</text>
            </view>

            <!-- 无数据（中文注释） -->
            <view class="no-data" v-else>
              <text>暂无数据</text>
            </view>
          </scroll-view>
        </view>
      </scroll-view>
    </view>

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
// 组件导入（中文注释）
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 顶部导航（中文注释）
import FangtaiReportNav from './components/FangtaiReportNav.vue' // 左侧报表导航（中文注释）
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue' // 时间选择（中文注释）
import uniDataCheckbox from '@/uni_modules/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox.vue' // 多选（中文注释）
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import OcrPreview from '@/pages/fangtai/ocr-preview.vue'

export default {
  components: {
    uniPopup,
    OcrPreview,
    FangtaiNavHeader, // 顶部导航（中文注释）
    FangtaiReportNav, // 左侧导航（中文注释）
    uniDatetimePicker, // 时间选择（中文注释）
    uniDataCheckbox, // 多选（中文注释）
  },
  onLoad() {
    // 页面权限守卫：客房销售报表 P003_3（resource_code: fangtai_report_room）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      guardPage('fangtai_report_room')
    } catch (e) {
      console.warn('[page-guard] fangtai_report_room failed or not loaded:', e)
    }
  },
  data() {
    return {
      // 筛选项（中文注释）
      periodQuickOptions: [
        { label: '本月', value: 'month' },
        { label: '近7天', value: '7d' },
        { label: '近30天', value: '30d' },
        { label: '自定义', value: 'custom' },
      ], // 时间范围快捷选项（中文注释）
      periodQuickIndex: 0, // 默认选择"本月"（中文注释）
      dateA: '', // 起始日期（中文注释）
      dateB: '', // 结束日期（中文注释）
      roomTypeOptions: [], // 房型 {id,name}（中文注释）
      roomTypeSelectData: [], // uni-data-checkbox 数据源（中文注释）
      specIds: [], // 已选房型ID（中文注释）
      tempSpecIds: [], // 面板临时值（中文注释）
      showRoomTypePanel: false, // 房型面板显示（中文注释）

      // 页面状态（中文注释）
      loading: false, // 加载状态（中文注释）

      // 表格数据（中文注释）
      tableData: {
        dateRange: [], // 日期范围数组（中文注释）
        groups: [], // 按房型分组的数据（中文注释）
        dailyTotals: {}, // 每日合计（中文注释）
      },
      // OCR 预览弹窗控制（中文注释）
      showOcrPreviewModal: false,
    }
  },
  computed: {
    // 房型显示文本（中文注释）
    roomTypeDisplayText() {
      if (this.specIds.length === 0) return '房型（不限）' // 无选择（中文注释）
      if (this.specIds.length === this.roomTypeOptions.length) return '全部房型' // 全选（中文注释）
      if (this.specIds.length <= 2) {
        // 少量显示（中文注释）
        return this.roomTypeOptions
          .filter((rt) => this.specIds.includes(rt.id))
          .map((rt) => rt.name)
          .join('、')
      }
      return `已选${this.specIds.length}个房型` // 其他（中文注释）
    },
  },
  created() {
    // 载入房型选项（中文注释）
    this.loadRoomTypes() // 加载房型（中文注释）
    // 应用默认时间范围（本月）（中文注释）
    this.applyPeriodQuick('month')
    // 拉取数据（中文注释）
    this.fetchRoomSales() // 拉取（中文注释）
  },
  methods: {
    // 打开 OCR 预览弹窗（从导航栏触发）（中文注释）
    openOcrPreviewFromHeader() {
      console.log('🔍 [ReportRoom] 收到导航栏 OCR 按钮点击事件')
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
      console.log('✅ [ReportRoom] OCR 识别成功:', data)
      this.closeOcrPreviewModal()
    },

    // 应用时间范围快捷选项（中文注释）
    applyPeriodQuick(code) {
      try {
        const today = new Date() // 今天（中文注释）
        let start = new Date(today)
        let end = new Date(today)

        if (code === 'month') {
          // 本月（本月1号到今天，中文注释）
          start = new Date(today.getFullYear(), today.getMonth(), 1)
        } else if (code === '7d') {
          // 近7天（含今天，共7天，中文注释）
          start.setDate(today.getDate() - 6)
        } else if (code === '30d') {
          // 近30天（含今天，中文注释）
          start.setDate(today.getDate() - 29)
        }

        // 赋值到日期筛选（中文注释）
        const fmt = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            '0'
          )}-${String(d.getDate()).padStart(2, '0')}`
        this.dateA = fmt(start)
        this.dateB = fmt(end)
      } catch (e) {}
    },
    // 时间范围快捷选项变化事件（中文注释）
    onPeriodQuickChange(e) {
      this.periodQuickIndex = e.detail.value
      const option = this.periodQuickOptions[this.periodQuickIndex]
      if (option.value !== 'custom') {
        this.applyPeriodQuick(option.value)
      }
    },
    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onPeriodQuickChangeNative(e) {
      const option = this.periodQuickOptions[this.periodQuickIndex]
      if (option.value !== 'custom') {
        this.applyPeriodQuick(option.value)
      }
    },
    // #endif
    // 日期变化（中文注释）
    onDateAChange(e) {
      this.dateA = e || ''
      this.periodQuickIndex = 3 // 切换到自定义（中文注释）
    },
    onDateBChange(e) {
      this.dateB = e || ''
      this.periodQuickIndex = 3 // 切换到自定义（中文注释）
    },

    // 加载房型（中文注释）
    async loadRoomTypes() {
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店信息（中文注释）
        if (!hotel.hotel_id) return // 无酒店ID直接返回（中文注释）
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'getRoomListWithSpec', hotel_id: hotel.hotel_id },
        }) // 获取房型（中文注释）
        if (result && result.code === 0) {
          // 成功（中文注释）
          this.roomTypeOptions = (result.data || []).map((g) => ({
            id: g.hotel_spec_id || g.id,
            name: g.hotel_spec_name || g.name,
          })) // 组装选项（中文注释）
          this.roomTypeSelectData = this.roomTypeOptions.map((rt) => ({
            value: rt.id,
            text: rt.name,
          })) // 提供给多选组件（中文注释）
        }
      } catch (e) {
        /* 忽略错误，报表不阻塞（中文注释） */
      }
    },

    // 面板：房型（中文注释）
    toggleRoomTypePanel() {
      if (!this.showRoomTypePanel) this.tempSpecIds = this.specIds.slice()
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

    // 查询按钮（中文注释）
    handleQuery() {
      this.fetchRoomSales()
    },

    // 查询客房销售数据（中文注释）
    async fetchRoomSales() {
      this.loading = true // 开始加载（中文注释）
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 取酒店（中文注释）
        const payload = {
          // 参数（中文注释）
          action: 'roomSalesReport', // 客房销售报表动作（中文注释）
          hotel_id: hotel.hotel_id, // 酒店ID（中文注释）
          dateA: this.dateA, // 起（中文注释）
          dateB: this.dateB, // 止（中文注释）
          spec_ids: this.specIds, // 房型（中文注释）
        }
        // 调用报表云函数（中文注释）
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: payload,
        }) // 调用云函数（中文注释）
        if (result && result.code === 0) {
          // 成功（中文注释）
          this.tableData = result.data || {
            dateRange: [],
            groups: [],
            dailyTotals: {},
          }
        } else {
          // 失败（中文注释）
          uni.showToast({
            title: result.message || '加载数据失败',
            icon: 'none',
          })
          this.tableData = { dateRange: [], groups: [], dailyTotals: {} }
        }
      } catch (e) {
        console.error('加载客房销售数据失败:', e)
        uni.showToast({ title: '加载数据失败', icon: 'none' })
        this.tableData = { dateRange: [], groups: [], dailyTotals: {} }
      } finally {
        this.loading = false // 结束加载（中文注释）
      }
    },

    // 跳转到财务报表（中文注释）
    goToFinanceReport(type) {
      uni.redirectTo({
        url: `/pages/fangtai/fangtai-report-index?report=${type}`,
      })
    },
    // 跳转到运营报表（中文注释）
    goToOperationReport() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index' })
    },
    // 跳转到出租率统计（中文注释）
    goToChuzulv() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-chuzulv' })
    },
    // 跳转到客源统计（中文注释）
    goToCfrom() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-cfrom' })
    },

    // 格式化日期（短格式：10-01）（中文注释）
    formatDateShort(dateStr) {
      if (!dateStr) return '-'
      try {
        const parts = dateStr.split('-')
        if (parts.length === 3) {
          return `${parts[1]}-${parts[2]}`
        }
        return dateStr
      } catch (e) {
        return dateStr
      }
    },
    // 格式化价格（中文注释）
    formatPrice(price) {
      const num = Number(price)
      if (isNaN(num)) return '0.00' // 无效值显示 0.00（中文注释）
      return num.toFixed(2) // 保留两位小数（中文注释）
    },
    // 格式化金额（中文注释）
    formatMoney(value) {
      const n = Number(value) || 0
      return n.toFixed(2) // 保留两位小数（中文注释）
    },

    // 导出Excel（中文注释）
    async handleExportExcel() {
      try {
        uni.showLoading({ title: '正在导出...' })

        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'roomSalesReport',
            hotel_id: hotel.hotel_id,
            dateA: this.dateA,
            dateB: this.dateB,
            spec_ids: this.specIds,
          },
        })

        uni.hideLoading()

        if (result && result.code === 0 && result.data) {
          // 生成CSV内容（中文注释）
          const data = result.data
          let csvContent = '\uFEFF' // BOM for UTF-8

          // 表头（中文注释）
          const headers = [
            '房型',
            '房号',
            ...data.dateRange.map((d) => this.formatDateShort(d)),
          ]
          csvContent += headers.map((h) => `"${h}"`).join(',') + '\n'

          // 数据行（中文注释）
          data.groups.forEach((group) => {
            group.rooms.forEach((room) => {
              const row = [
                group.spec_name,
                room.room_number,
                ...data.dateRange.map((date) =>
                  this.formatPrice(room.daily_sales[date])
                ),
              ]
              csvContent += row.map((c) => `"${c}"`).join(',') + '\n'
            })
          })

          // 合计行（中文注释）
          const totalRow = [
            '合计',
            '',
            ...data.dateRange.map((date) =>
              this.formatMoney(data.dailyTotals[date] || 0)
            ),
          ]
          csvContent += totalRow.map((c) => `"${c}"`).join(',') + '\n'

          // #ifdef H5
          const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;',
          })
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = `客房销售报表_${this.dateA}_${this.dateB}.xls`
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
  overflow: hidden;
  padding: 10px 10px 20px;
  min-height: 0;
}

/* 筛选条（中文注释） */
.filters {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  margin-bottom: 10px;
  flex-shrink: 0;
}
.filter-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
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
.period-quick-select {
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
.period-quick-select:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
.period-quick-select:hover {
  border-color: #3498db;
}
/* #endif */
.date-picker {
  width: 150px;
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

/* 多选面板（中文注释） */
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
  z-index: 1000;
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

/* 导出按钮（中文注释） */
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

/* 客房销售表格（中文注释） */
.sales-table-container {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.table-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: scroll !important;
  overflow-y: scroll !important;
  -webkit-overflow-scrolling: touch;
  position: relative;
}
.sales-table {
  width: auto;
  min-width: 100%;
  border-collapse: collapse;
  table-layout: auto;
}
.table-header {
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 2px solid #e8ecef;
  position: sticky;
  top: 0;
  z-index: 15;
}
.table-footer {
  background: linear-gradient(180deg, #f8f9fa 0%, #e8ecef 100%);
  border-top: 2px solid #d5dbdb;
  font-weight: 700;
  position: sticky !important;
  bottom: 0 !important;
  z-index: 16 !important;
}
.table-row:hover {
  background: rgba(235, 243, 253, 0.3);
}
.th,
.td {
  padding: 10px 8px;
  font-size: 12px;
  text-align: center;
  border-right: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  white-space: nowrap;
  vertical-align: middle;
}
.th {
  color: #5a6c7d;
  font-weight: 600;
  background: #fafafa;
}
.td {
  color: #2c3e50;
}
.th-spec,
.td-spec {
  min-width: 120px;
  max-width: 150px;
  text-align: left;
  font-weight: 600;
  background: #fafbfc !important;
  border-right: 2px solid #d5dbdb;
  position: sticky !important;
  left: 0 !important;
  z-index: 3 !important;
}
.th-room,
.td-room {
  min-width: 80px;
  max-width: 100px;
  text-align: center;
  background: #fff !important;
  position: sticky !important;
  left: 120px !important;
  z-index: 3 !important;
  border-right: 2px solid #d5dbdb;
}
.table-header .th-spec {
  z-index: 20 !important;
  background: #fafafa !important;
  position: sticky !important;
  left: 0 !important;
  top: 0 !important;
}
.table-header .th-room {
  z-index: 20 !important;
  background: #fafafa !important;
  position: sticky !important;
  left: 120px !important;
  top: 0 !important;
}
.table-footer .td-spec {
  z-index: 21 !important;
  background: #e8ecef !important;
  position: sticky !important;
  left: 0 !important;
  bottom: 0 !important;
}
.table-footer .td-room {
  z-index: 21 !important;
  background: #e8ecef !important;
  position: sticky !important;
  left: 120px !important;
  bottom: 0 !important;
}
.th-date {
  min-width: 70px;
}
.td-price,
.td-total {
  min-width: 70px;
  text-align: right;
  padding-right: 12px;
  font-family: 'Courier New', monospace;
}
.td-total {
  font-weight: 700;
  color: #27ae60;
}

/* 滚动条样式 - 强制始终显示（中文注释） */
.table-scroll {
  scrollbar-width: thin; /* Firefox - 强制显示滚动条（中文注释） */
  scrollbar-color: #888 #f1f1f1;
}
.table-scroll::-webkit-scrollbar {
  width: 12px;
  height: 12px;
  -webkit-appearance: none; /* 强制显示（中文注释） */
}
.table-scroll::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 0;
  box-shadow: inset 0 0 2px rgba(0, 0, 0, 0.1);
}
.table-scroll::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 6px;
  border: 2px solid #f1f1f1;
  min-height: 40px; /* 最小高度确保可见（中文注释） */
  min-width: 40px; /* 最小宽度确保可见（中文注释） */
}
.table-scroll::-webkit-scrollbar-thumb:hover {
  background: #555;
}
.table-scroll::-webkit-scrollbar-corner {
  background: #f1f1f1;
}

.loading-state,
.no-data {
  padding: 60px 0;
  text-align: center;
  color: #95a5a6;
  font-size: 14px;
}
.explanation-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
</style>
