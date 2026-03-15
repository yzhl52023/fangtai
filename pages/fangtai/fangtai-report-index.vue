<template>
  <view class="container">
    <!-- 顶部导航 -->
    <FangtaiNavHeader active="reports" />

    <!-- 页面主体：左侧菜单 + 右侧内容 -->
    <view class="layout">
      <!-- 左侧导航：使用公共组件 FangtaiReportNav -->
      <FangtaiReportNav :active="currentReport || 'operation_index'" />

      <!-- 右侧大盘 -->
      <scroll-view class="main" scroll-y="true">
        <!-- 如果选择了财务报表，显示对应组件 -->
        <view v-if="currentReport === 'order_finance'">
          <fangtai-finance-order />
        </view>

        <!-- 记账本财务报表 -->
        <view v-else-if="currentReport === 'account_book'">
          <fangtai-finance-accbook />
        </view>

        <!-- 默认显示原有的房间运营报表 -->
        <view v-else>
          <!-- 筛选条 -->
          <view class="filters">
            <!-- 单行筛选 -->
            <view class="filter-row">
              <!-- 时间范围快捷选择 -->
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
              <!-- 起始日期 -->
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
              <!-- 结束日期 -->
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
              <!-- 房间状态 -->
              <view class="filter-item channel-filter">
                <view
                  class="channel-select-wrapper"
                  @click="toggleRoomStatusPanel"
                >
                  <text class="channel-display">{{
                    roomStatusDisplayText
                  }}</text>
                  <text class="arrow">{{
                    showRoomStatusPanel ? '▲' : '▼'
                  }}</text>
                </view>
                <view v-if="showRoomStatusPanel" class="channel-panel">
                  <view class="panel-header">
                    <text class="panel-title">选择房间状态</text>
                    <text class="close-btn" @click="toggleRoomStatusPanel"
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
                      ✕ 清空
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
              <!-- 来客渠道 -->
              <view class="filter-item channel-filter">
                <view
                  class="channel-select-wrapper"
                  @click="toggleChannelPanel"
                >
                  <text class="channel-display">{{ channelDisplayText }}</text>
                  <text class="arrow">{{ showChannelPanel ? '▲' : '▼' }}</text>
                </view>
                <view v-if="showChannelPanel" class="channel-panel">
                  <view class="panel-header">
                    <text class="panel-title">选择来客渠道</text>
                    <text class="close-btn" @click="toggleChannelPanel">✕</text>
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
                      ✕ 清空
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
                <view
                  class="channel-select-wrapper"
                  @click="toggleRoomTypePanel"
                >
                  <text class="channel-display">{{ roomTypeDisplayText }}</text>
                  <text class="arrow">{{ showRoomTypePanel ? '▲' : '▼' }}</text>
                </view>
                <view v-if="showRoomTypePanel" class="channel-panel">
                  <view class="panel-header">
                    <text class="panel-title">选择房型</text>
                    <text class="close-btn" @click="toggleRoomTypePanel"
                      >✕</text
                    >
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
              <!-- 支付类型 -->
              <view class="filter-item channel-filter">
                <view
                  class="channel-select-wrapper"
                  @click="togglePayTypePanel"
                >
                  <text class="channel-display">{{ payTypeDisplayText }}</text>
                  <text class="arrow">{{ showPayTypePanel ? '▲' : '▼' }}</text>
                </view>
                <view v-if="showPayTypePanel" class="channel-panel">
                  <view class="panel-header">
                    <text class="panel-title">选择支付类型</text>
                    <text class="close-btn" @click="togglePayTypePanel">✕</text>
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
                      ✕ 清空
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
              <!-- 仅看欠款 -->
              <view class="filter-item">
                <checkbox-group @change="onArrearChange">
                  <label class="chk">
                    <checkbox value="arrear" :checked="showArrear" /> 仅看欠款
                  </label>
                </checkbox-group>
              </view>
              <!-- 查询按钮 -->
              <view class="filter-item">
                <button class="query-btn" @click="handleQuery">查询</button>
              </view>
              <!-- 右侧按钮组（靠右对齐：导出明细 + 导出统计） -->
              <view
                class="filter-item"
                style="margin-left: auto; display: flex; gap: 10px"
              >
                <button class="export-btn" @click="exportExcel">
                  导出EXCEL明细
                </button>
                <button class="export-btn" @click="exportExcelStats">
                  导出EXCEL统计
                </button>
              </view>
            </view>
          </view>

          <!-- KPI 卡片区 -->
          <view class="kpi-cards">
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">订单数</text>
                <text class="kpi-tip" :title="kpiTips.orders">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">{{ formatNum(summary.orders) }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">取消数</text>
                <text class="kpi-tip" :title="kpiTips.cancelled_orders">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">{{
                formatNum(summary.cancelled_orders)
              }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">取消率</text>
                <text class="kpi-tip" :title="kpiTips.cancel_rate">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">{{
                formatRate(summary.cancel_rate)
              }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">房夜数</text>
                <text class="kpi-tip" :title="kpiTips.room_nights">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">{{
                formatNum(summary.room_nights)
              }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">入住率</text>
                <text class="kpi-tip" :title="kpiTips.occupancy">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">{{ formatRate(summary.occupancy) }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">间夜总营收</text>
                <text class="kpi-tip" :title="kpiTips.revenue">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">¥{{ formatMoney(summary.revenue) }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">平均房价</text>
                <text class="kpi-tip" :title="kpiTips.adr">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">¥{{ formatMoney(summary.adr) }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">每房收益</text>
                <text class="kpi-tip" :title="kpiTips.revpar">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value">¥{{ formatMoney(summary.revpar) }}</text>
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">订单总营收</text>
                <text class="kpi-tip" :title="kpiTips.order_total_revenue">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value"
                >¥{{ formatMoney(summary.order_total_revenue) }}</text
              >
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">订单实际收款</text>
                <text class="kpi-tip" :title="kpiTips.order_actual_paid">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value"
                >¥{{ formatMoney(summary.order_actual_paid) }}</text
              >
            </view>
            <view class="kpi-card">
              <view class="kpi-label-row">
                <text class="kpi-label">订单欠款额</text>
                <text class="kpi-tip" :title="kpiTips.arrears_amount">
                  <text class="kpi-tip-icon">?</text>
                </text>
              </view>
              <text class="kpi-value"
                >¥{{ formatMoney(summary.arrears_amount) }}</text
              >
            </view>
          </view>

          <!-- 图表区 -->
          <view class="charts-row" ref="chartsRow">
            <view class="chart-item" ref="lineBox">
              <text class="chart-title">营收统计</text>
              <view class="chart-wrap h320">
                <qiun-data-charts
                  :key="'rev-' + chartsVer"
                  type="line"
                  :opts="lineOpts"
                  :width="chartW"
                  :height="320"
                  :chartData="dailyRevenueChart"
                />
              </view>
            </view>
            <view class="chart-item" ref="colBox">
              <text class="chart-title">支付类型统计</text>
              <view class="chart-wrap h260">
                <qiun-data-charts
                  :key="'pay-' + chartsVer"
                  type="column"
                  :opts="payTypeOpts"
                  :width="chartW"
                  :height="260"
                  :chartData="byPayTypeChart"
                />
              </view>
            </view>
          </view>

          <!-- 维度拆解 -->
          <view class="dim-row" ref="dimRow">
            <view class="dim-item" ref="ringBox">
              <text class="chart-title">渠道占比</text>
              <view class="chart-wrap h220">
                <qiun-data-charts
                  :key="'ring-' + chartsVer"
                  type="ring"
                  :opts="ringOpts"
                  :width="chartW"
                  :height="220"
                  :chartData="byChannelChart"
                />
              </view>
            </view>
            <view class="dim-item" ref="barBox">
              <text class="chart-title">房型表现（营收）</text>
              <view class="chart-wrap h260">
                <qiun-data-charts
                  :key="'bar-' + chartsVer"
                  type="bar"
                  :opts="barOpts"
                  :width="chartW"
                  :height="260"
                  :chartData="bySpecChart"
                />
              </view>
            </view>
          </view>
        </view>
        <!-- 结束默认房间运营报表区域 -->

        <!-- 全局 Loading 遮罩：在报表数据加载过程中显示 -->
        <view v-if="loading" class="loading-mask">
          <view class="loading-box">
            <text class="loading-spinner">⏳</text>
            <text class="loading-text">正在加载数据...</text>
          </view>
        </view>

        <!-- 统计说明：底部固定展示 -->
        <view class="explanation-inline">
          <view class="explanation-body">
            <view class="explanation-section">
              <text class="section-title">📌 数据来源</text>
              <text class="section-text"
                >运营数据报表是综合性的经营分析看板，汇总了订单、营收、入住率等关键指标。</text
              >
              <text class="section-text"
                >数据来源于客房订单和支付记录，帮助全面了解酒店经营状况。</text
              >
            </view>

            <view class="explanation-section">
              <text class="section-title">⏰ 统计时间说明</text>
              <text class="section-text"
                >• <text class="highlight">统计基准</text>：按订单的<text
                  class="highlight"
                  >预计入住时间到离店时间的区间</text
                >进行统计</text
              >
              <text class="section-text"
                >• 通过筛选条中的"起始日期"和"结束日期"选择统计时间范围</text
              >
              <text class="section-text"
                >•
                只要订单的入住离店时间区间与选定日期范围有交集，就会被统计</text
              >
            </view>

            <view class="explanation-section">
              <text class="section-title">💰 核心指标说明</text>
              <text class="section-text"
                >•
                <text class="highlight">订单数</text
                >：统计期间内的总订单数量（包括已预订、已入住、已退房）</text
              >
              <text class="section-text"
                >•
                <text class="highlight">取消数/取消率</text
                >：取消的订单数量及占比</text
              >
              <text class="section-text"
                >•
                <text class="highlight">房夜数</text
                >：总入住天数（每个房间每天算1个房夜）</text
              >
              <text class="section-text"
                >• <text class="highlight">入住率</text>：房夜数 / (总房间数 ×
                统计天数) × 100%</text
              >
              <text class="section-text"
                >•
                <text class="highlight">总营收</text
                >：所有订单的房费收入总和</text
              >
              <text class="section-text"
                >• <text class="highlight">平均房价(ADR)</text>：总营收 /
                房夜数，反映平均每晚房费</text
              >
              <text class="section-text"
                >• <text class="highlight">每房收益(RevPAR)</text>：总营收 /
                可售房间数，衡量整体盈利能力</text
              >
              <text class="section-text"
                >•
                <text class="highlight">欠款金额</text
                >：所有订单的未收款总额</text
              >
            </view>

            <view class="explanation-section">
              <text class="section-title">📊 图表分析</text>
              <text class="section-text"
                >•
                <text class="highlight">逐日营收折线图</text
                >：查看每天的营收变化趋势</text
              >
              <text class="section-text"
                >•
                <text class="highlight">支付类型柱状图</text
                >：了解各种支付方式的使用情况</text
              >
              <text class="section-text"
                >•
                <text class="highlight">渠道占比饼图</text
                >：分析不同预订渠道的客源比例</text
              >
              <text class="section-text"
                >•
                <text class="highlight">房型营收柱状图</text
                >：对比各房型的销售表现</text
              >
            </view>

            <view class="explanation-section">
              <text class="section-title">🔍 筛选功能</text>
              <text class="section-text"
                >•
                <text class="highlight">时间范围</text
                >：支持今日、昨天、本周、本月、近7天、近30天等快捷选项</text
              >
              <text class="section-text"
                >•
                <text class="highlight">房间状态</text
                >：可筛选特定状态的订单（已预订/已入住/已退房/已取消）</text
              >
              <text class="section-text"
                >•
                <text class="highlight">来客渠道</text
                >：按预订来源（携程、美团等）筛选</text
              >
              <text class="section-text"
                >•
                <text class="highlight">房型</text>：可只看特定房型的数据</text
              >
              <text class="section-text"
                >• <text class="highlight">支付类型</text>：按付款方式筛选</text
              >
              <text class="section-text"
                >•
                <text class="highlight">仅看欠款</text
                >：勾选后只显示有欠款的订单</text
              >
            </view>

            <view class="explanation-section">
              <text class="section-title">💡 使用建议</text>
              <text class="section-text"
                >• 每天查看运营数据，及时掌握经营状况</text
              >
              <text class="section-text"
                >• 对比不同时间段的数据，发现经营规律</text
              >
              <text class="section-text"
                >• 关注平均房价和每房收益，优化定价策略</text
              >
              <text class="section-text"
                >•
                结合其他专项报表（客房销售、出租率、客源统计）做深入分析</text
              >
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 统计说明弹窗（已移除） -->
    <!-- <view v-if="showExplanation" class="explanation-mask" @click="showExplanation = false">
      <view class="explanation-modal" @click.stop>
        <view class="explanation-header">
          <text class="explanation-title">📊 运营数据报表 - 统计说明</text>
          <text class="explanation-close" @click="showExplanation = false">✕</text>
        </view>
        <view class="explanation-body">
          ...
        </view>
        <view class="explanation-footer">
          <button class="explanation-btn" @click="showExplanation = false">知道了</button>
        </view>
      </view>
    </view> -->
  </view>
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'
import FangtaiFinanceOrder from './fangtai-finance-order.vue'
import FangtaiFinanceAccbook from './fangtai-finance-accbook.vue'
import FangtaiReportNav from './components/FangtaiReportNav.vue'
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
import uniDataCheckbox from '@/uni_modules/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox.vue'
import QiunDataCharts from '@/uni_modules/qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import OcrPreview from '@/pages/fangtai/ocr-preview.vue'

export default {
  components: {
    uniPopup,
    OcrPreview,
    FangtaiNavHeader,
    FangtaiFinanceOrder,
    FangtaiFinanceAccbook,
    FangtaiReportNav,
    uniDatetimePicker,
    uniDataCheckbox,
    'qiun-data-charts': QiunDataCharts,
  },
  async onLoad() {
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] onLoad fangtai-report-index')
      const ok = await guardPage('fangtai_report_index')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] fangtai_report_index failed or not loaded:', e)
    }
  },
  async onShow() {
    try {
      const { guardPage } = require('@/utils/permission.js')
      console.log('[page] onShow fangtai-report-index')
      const ok = await guardPage('fangtai_report_index')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] onShow fangtai_report_index failed:', e)
    }
  },
  data() {
    return {
      periodQuickOptions: [
        { label: '今日', value: 'today' },
        { label: '昨天', value: 'yesterday' },
        { label: '本周', value: 'week' },
        { label: '本月', value: 'month' },
        { label: '近7天', value: '7d' },
        { label: '近30天', value: '30d' },
        { label: '近3个月', value: '3m' },
      ],
      periodQuickIndex: 5,
      dateA: '',
      dateB: '',
      rangeModeOptions: ['近30天', '全部历史'],
      rangeModeIndex: 0,
      // 用户要求的 4 种状态显示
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
      roomTypeOptions: [],
      roomTypeSelectData: [],
      specIds: [],
      tempSpecIds: [],
      keyword: '',
      showArrear: false,
      loading: false,
      granularity: 'daily',
      currentReport: '',
      // OCR 预览弹窗控制（中文注释）
      showOcrPreviewModal: false,
      showRoomStatusPanel: false,
      showChannelPanel: false,
      showRoomTypePanel: false,
      showPayTypePanel: false,
      kpiTips: {
        orders:
          '统计期间内的订单总数（包括已预订、已入住、已退房，不含已取消）。',
        cancelled_orders: '统计期间内被取消的订单数量。',
        cancel_rate: '取消率 = 取消订单数 ÷ 总订单数。',
        room_nights:
          '房夜数 = 所有有效订单中，每个房间的入住天数求和（按间夜计）。',
        occupancy: '入住率 = 房夜数 ÷ (可售房间数 × 统计天数)。',
        revenue: '间夜总营收 = 所有有效间夜的每日价格合计。',
        adr: '平均房价(ADR) = 间夜总营收 ÷ 房夜数。',
        revpar: '每房收益(RevPAR) = 间夜总营收 ÷ 可售房间数。',
        order_total_revenue: '订单总营收 = 统计范围内订单价格合计。',
        order_actual_paid:
          '订单实际收款 = 收款、押金、其他消费金额合计减去退款、退押金。',
        arrears_amount:
          '订单欠款额 = 订单总营收 - 实际收款（按订单汇总后再累计）。',
      },
      summary: {
        orders: 0,
        cancelled_orders: 0,
        cancel_rate: 0,
        room_nights: 0,
        occupancy: 0,
        revenue: 0,
        order_total_revenue: 0,
        order_actual_paid: 0,
        adr: 0,
        revpar: 0,
        arrears_amount: 0,
      },
      dailyRevenueChart: { categories: [], series: [] },
      byPayTypeChart: { categories: [], series: [] },
      byChannelChart: { series: [] },
      bySpecChart: { categories: [], series: [] },
      lineOpts: {
        legend: { show: true },
        animation: false,
        pixelRatio: 1,
        padding: [20, 8, 8, 8],
        yAxis: {
          data: [{ min: 0 }],
        },
      },
      payTypeOpts: {
        legend: { show: false },
        animation: false,
        pixelRatio: 1,
        padding: [20, 50, 8, 8],
      },
      ringOpts: { legend: { show: true }, animation: false, pixelRatio: 1 },
      barOpts: {
        legend: { show: false },
        animation: false,
        pixelRatio: 1,
        padding: [8, 80, 8, 8],
        dataLabel: true,
        extra: {
          bar: {
            type: 'group',
            width: 30,
            meterBorder: 1,
            meterFillColor: '#FFFFFF',
            activeBgColor: '#000000',
            activeBgOpacity: 0.08,
            linearType: 'none',
            barBorderCircle: false,
          },
          tooltip: {
            showBox: true,
            showArrow: true,
            showCategory: true,
            borderWidth: 0,
            borderRadius: 0,
            borderColor: '#000000',
            borderOpacity: 0.7,
            bgColor: '#000000',
            bgOpacity: 0.7,
            gridType: 'solid',
            dashLength: 4,
            gridColor: '#cccccc',
            fontColor: '#FFFFFF',
            splitLine: false,
            horizentalLine: false,
            xAxisLabel: false,
            yAxisLabel: false,
            labelBgColor: '#FFFFFF',
            labelBgOpacity: 0.7,
            labelFontColor: '#666666',
          },
        },
        xAxis: {
          disableGrid: false,
          disabled: false,
          axisLine: true,
          axisLineColor: '#cccccc',
        },
        yAxis: {
          data: [
            {
              disabled: false,
              disableGrid: false,
              splitNumber: 5,
              gridType: 'solid',
              dashLength: 4,
              gridColor: '#cccccc',
              padding: 10,
              showTitle: true,
              min: 0,
            },
          ],
        },
      },
      chartsVer: 0,
      chartW: 0,
      debugSwitch: false,
      debugState: {
        viewportW: 0,
        viewportH: 0,
        mainW: 0,
        mainH: 0,
        chartsRowW: 0,
        chartsRowH: 0,
        dimRowW: 0,
        dimRowH: 0,
        lineBoxH: 0,
        colBoxH: 0,
        ringBoxH: 0,
        barBoxH: 0,
        lineCanvasH: 0,
        colCanvasH: 0,
        ringCanvasH: 0,
        barCanvasH: 0,
        dpr: 1,
      },
      debugLogs: [],
      dashboardRaw: null,
    }
  },
  computed: {
    roomStatusDisplayText() {
      if (this.roomStatuses.length === 0) return '房间状态（不限）'
      if (this.roomStatuses.length === this.roomStatusOptions.length)
        return '全部状态'
      if (this.roomStatuses.length <= 2) return this.roomStatuses.join('、')
      return `已选${this.roomStatuses.length}个状态`
    },
    channelDisplayText() {
      if (this.channels.length === 0) return '来客渠道（不限）'
      if (this.channels.length === this.channelOptions.length) return '全部渠道'
      if (this.channels.length <= 3) return this.channels.join('、')
      return `已选${this.channels.length}个渠道`
    },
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
    payTypeDisplayText() {
      if (this.payTypes.length === 0) return '支付类型（不限）'
      if (this.payTypes.length === this.payTypeOptions.length)
        return '全部支付类型'
      if (this.payTypes.length <= 2) return this.payTypes.join('、')
      return `已选${this.payTypes.length}个支付类型`
    },
  },
  async created() {
    this.roomStatusSelectData = this.roomStatusOptions.map((s) => ({
      value: s,
      text: s,
    }))
    this.channelSelectData = this.channelOptions.map((s) => ({
      value: s,
      text: s,
    }))
    this.payTypeSelectData = this.payTypeOptions.map((s) => ({
      value: s,
      text: s,
    }))

    // 【重要】先等待房型加载完成，确保后续生成模拟数据时能读取到 hotel_room_spec 表中的真实房型
    await this.loadRoomTypes()

    this.applyPeriodQuick('30d')
    this.fetchDashboard()

    this.$nextTick(() => {
      this.updateChartWidth()
      if (typeof window !== 'undefined') {
        window.addEventListener('resize', this.onResize, { passive: true })
      }
      try {
        if (
          typeof window !== 'undefined' &&
          /[?&#]debug=1/.test(window.location.href)
        ) {
          this.debugSwitch = true
        }
      } catch (e) {}
    })
  },
  methods: {
    // 打开 OCR 预览弹窗（从导航栏触发）（中文注释）
    openOcrPreviewFromHeader() {
      console.log('🔍 [ReportIndex] 收到导航栏 OCR 按钮点击事件')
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
      console.log('✅ [ReportIndex] OCR 识别成功:', data)
      this.closeOcrPreviewModal()
    },

    async exportExcel() {
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        if (!hotel.hotel_id) {
          uni.showToast({ title: '缺少hotel_id', icon: 'none' })
          return
        }
        // 使用与当前页面一致的时间范围导出明细
        const payload = {
          hotel_id: hotel.hotel_id,
          date_a: this.dateA,
          date_b: this.dateB,
        }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'exportPaymentFinance', ...payload },
        })
        if (
          !result ||
          result.code !== 0 ||
          !result.data ||
          !Array.isArray(result.data.list)
        ) {
          uni.showToast({
            title: (result && result.message) || '导出失败',
            icon: 'none',
          })
          return
        }
        const rows = result.data.list
        if (!rows.length) {
          uni.showToast({ title: '当前条件下无可导出的数据', icon: 'none' })
          return
        }
        // 生成明细 CSV 内容
        let csv = '\uFEFF'
        const headers = [
          '支付时间',
          '订单号',
          '入住人',
          '同行人员',
          '收支类型',
          '支付方式',
          '金额',
          '操作员',
          '订单状态',
        ]
        csv += headers.map((h) => `"${h}"`).join(',') + '\n'
        rows.forEach((row) => {
          const line = [
            row.pay_time_str || '',
            row.ord_id || '',
            row.tenant_name || '',
            row.companion_info || '',
            row.pay_action || '',
            row.pay_type || '',
            row.pay_amount != null ? Number(row.pay_amount).toFixed(2) : '0.00',
            row.operator_name || '',
            row.ord_status || '',
          ]
          csv +=
            line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',') +
            '\n'
        })
        // H5 端：触发浏览器下载 .xls 文件
        // #ifdef H5
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `${this.dateA || ''}_${
          this.dateB || ''
        }_导出EXCEL明细.xls`
        link.click()
        URL.revokeObjectURL(link.href)
        uni.showToast({ title: '导出成功', icon: 'success' })
        // #endif
        // #ifndef H5
        uni.showToast({ title: 'Excel导出仅支持H5平台', icon: 'none' })
        // #endif
      } catch (e) {
        console.error('导出失败:', e)
        uni.showToast({ title: '导出失败', icon: 'none' })
      }
    },
    // 导出当前页面统计（KPI + 逐日营收 + 支付方式 + 渠道 + 房型）
    exportExcelStats() {
      try {
        // 使用最近一次 dashboard 原始数据，保证与页面一致（中文注释）
        const raw = this.dashboardRaw || {}
        const summary = raw.summary || {}
        const daily = raw.daily || []
        const byPayType = raw.byPayType || []
        const byChannel = raw.byChannel || []
        const bySpec = raw.bySpec || []
        // 构造多段 CSV 内容
        let csv = '\uFEFF'
        // 1. KPI 汇总
        csv += '【KPI汇总】\n'
        csv += '指标,数值\n'
        const s = summary
        const kpiRows = [
          ['订单数', this.formatNum(s.orders)],
          ['取消数', this.formatNum(s.cancelled_orders)],
          ['取消率', this.formatRate(s.cancel_rate)],
          ['房夜数', this.formatNum(s.room_nights)],
          ['入住率', this.formatRate(s.occupancy)],
          ['间夜总营收', this.formatMoney(s.revenue)],
          ['平均房价(ADR)', this.formatMoney(s.adr)],
          ['每房收益(RevPAR)', this.formatMoney(s.revpar)],
          ['订单总营收', this.formatMoney(s.order_total_revenue)],
          ['订单实际收款', this.formatMoney(s.order_actual_paid)],
          ['订单欠款额', this.formatMoney(s.arrears_amount)],
        ]
        kpiRows.forEach((r) => {
          csv += r.map((c) => `"${c}"`).join(',') + '\n'
        })
        csv += '\n'
        // 2. 逐日营收
        csv += '【逐日营收】\n'
        csv += '日期,营收\n'
        daily.forEach((item) => {
          csv += `"${item.date}","${this.formatMoney(item.revenue)}"\n`
        })
        csv += '\n'
        // 3. 支付类型统计
        csv += '【支付类型统计】\n'
        csv += '支付类型,金额\n'
        byPayType.forEach((item) => {
          csv += `"${item.pay_type}","${this.formatMoney(item.total_amount)}"\n`
        })
        csv += '\n'
        // 4. 渠道占比
        csv += '【渠道统计】\n'
        csv += '渠道,营收\n'
        byChannel.forEach((item) => {
          csv += `"${item.channel}","${this.formatMoney(item.revenue)}"\n`
        })
        csv += '\n'
        // 5. 房型营收
        csv += '【房型营收】\n'
        csv += '房型,营收\n'
        bySpec.forEach((item) => {
          csv += `"${item.spec_name || item.spec_id}","${this.formatMoney(
            item.revenue
          )}"\n`
        })
        // H5 下载
        // #ifdef H5
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `${this.dateA || ''}_${
          this.dateB || ''
        }_导出EXCEL统计.xls`
        link.click()
        URL.revokeObjectURL(link.href)
        uni.showToast({ title: '导出成功', icon: 'success' })
        // #endif
        // #ifndef H5
        uni.showToast({ title: 'Excel导出仅支持H5平台', icon: 'none' })
        // #endif
      } catch (e) {
        console.error('导出统计失败:', e)
        uni.showToast({ title: '导出失败', icon: 'none' })
      }
    },
    dbg(tag, obj) {},
    toggleDebug() {},
    updateChartWidth() {
      try {
        const chartsEl =
          this.$refs.chartsRow &&
          (this.$refs.chartsRow.$el || this.$refs.chartsRow)
        const dimEl =
          this.$refs.dimRow && (this.$refs.dimRow.$el || this.$refs.dimRow)
        const container =
          chartsEl ||
          dimEl ||
          (this.$el &&
            this.$el.querySelector &&
            this.$el.querySelector('.main'))
        const width = container ? container.clientWidth : 0
        // 为横向柱状图的数据标签预留更多空间，减少图表宽度
        this.chartW = Math.max(360, Math.floor((width - 20) / 2) - 50)
        const mainEl =
          this.$el && this.$el.querySelector
            ? this.$el.querySelector('.main')
            : null
        const getH = (el) => (el && el.clientHeight ? el.clientHeight : 0)
        const getCanvasH = (wrapper) => {
          try {
            const w = wrapper && (wrapper.$el || wrapper)
            if (!w) return 0
            const cvs = w.querySelector && w.querySelector('canvas')
            return cvs && cvs.height
              ? cvs.height
              : cvs && cvs.clientHeight
              ? cvs.clientHeight
              : 0
          } catch (e) {
            return 0
          }
        }
        this.debugState = {
          viewportW: typeof window !== 'undefined' ? window.innerWidth : 0,
          viewportH: typeof window !== 'undefined' ? window.innerHeight : 0,
          mainW: mainEl ? mainEl.clientWidth : 0,
          mainH: mainEl ? mainEl.clientHeight : 0,
          chartsRowW: chartsEl ? chartsEl.clientWidth : 0,
          chartsRowH: chartsEl ? chartsEl.clientHeight : 0,
          dimRowW: dimEl ? dimEl.clientWidth : 0,
          dimRowH: dimEl ? dimEl.clientHeight : 0,
          lineBoxH: getH(this.$refs.lineBox),
          colBoxH: getH(this.$refs.colBox),
          ringBoxH: getH(this.$refs.ringBox),
          barBoxH: getH(this.$refs.barBox),
          lineCanvasH: getCanvasH(this.$refs.lineBox),
          colCanvasH: getCanvasH(this.$refs.colBox),
          ringCanvasH: getCanvasH(this.$refs.ringBox),
          barCanvasH: getCanvasH(this.$refs.barBox),
          dpr: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
        }
        this.chartsVer++
        this.dbg('updateChartWidth', {
          width,
          chartW: this.chartW,
          chartsVer: this.chartsVer,
          dpr: this.debugState.dpr,
          lineH: this.debugState.lineCanvasH,
          colH: this.debugState.colCanvasH,
        })
      } catch (e) {}
    },
    onResize() {
      if (this._resizeRaf) cancelAnimationFrame(this._resizeRaf)
      this._resizeRaf = requestAnimationFrame(() => this.updateChartWidth())
    },
    applyPeriodQuick(code) {
      try {
        const today = new Date()
        let start = new Date(today)
        let end = new Date(today)
        this.granularity = 'daily'

        if (code === 'today') {
        } else if (code === 'yesterday') {
          start.setDate(today.getDate() - 1)
          end.setDate(today.getDate() - 1)
        } else if (code === 'week') {
          const day = today.getDay()
          const diff = day === 0 ? 6 : day - 1
          start.setDate(today.getDate() - diff)
        } else if (code === 'month') {
          start = new Date(today.getFullYear(), today.getMonth(), 1)
        } else if (code === '7d') {
          start.setDate(today.getDate() - 6)
        } else if (code === '30d') {
          start.setDate(today.getDate() - 29)
        } else if (code === '3m') {
          start.setDate(today.getDate() - 89)
          this.granularity = 'weekly'
        }

        const fmt = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            '0'
          )}-${String(d.getDate()).padStart(2, '0')}`
        this.dateA = fmt(start)
        this.dateB = fmt(end)
        this.dbg('applyPeriodQuick', {
          code,
          dateA: this.dateA,
          dateB: this.dateB,
          granularity: this.granularity,
        })
      } catch (e) {}
    },
    onPeriodQuickChange(e) {
      this.periodQuickIndex = e.detail.value
      const option = this.periodQuickOptions[this.periodQuickIndex]
      this.applyPeriodQuick(option.value)
    },
    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onPeriodQuickChangeNative(e) {
      // v-model 已经自动更新了 periodQuickIndex
      const option = this.periodQuickOptions[this.periodQuickIndex]
      this.applyPeriodQuick(option.value)
    },
    // #endif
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
          this.roomTypeSelectData = this.roomTypeOptions.map((rt) => ({
            value: rt.id,
            text: rt.name,
          }))
        }
      } catch (e) {}
    },
    async fetchDashboard() {
      this.loading = true
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}

        // 注意：roomStatuses 的值就是 fangtai_ord_room.room_status 的枚举值
        // ["已预订", "已入住", "已退房", "已取消"]，直接传给后端即可
        const payload = {
          action: 'dashboard',
          hotel_id: hotel.hotel_id,
          dateA: this.dateA,
          dateB: this.dateB,
          rangeMode: this.rangeModeIndex === 0 ? '30d' : 'all',
          room_statuses: this.roomStatuses, // 直接使用，不需要映射
          channels: this.channels,
          spec_ids: this.specIds,
          pay_types: this.payTypes,
          keyword: this.keyword,
          show_arrear: this.showArrear,
        }

        console.log('【报表查询】开始请求，参数:', payload)

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { ...payload, granularity: this.granularity },
        })

        console.log('【报表查询】云函数返回:', result)

        if (result && result.code === 0) {
          console.log('【报表查询】请求成功，使用真实数据')
          this.consumeDashboard(result.data)
        } else {
          console.warn('【报表查询】返回错误或格式不对，回退到模拟数据', result)
          this.consumeDashboard(this.buildMockDashboard(this.granularity))
        }
      } catch (e) {
        console.error('【报表查询】发生异常，回退到模拟数据:', e)
        this.consumeDashboard(this.buildMockDashboard(this.granularity))
      } finally {
        this.loading = false
      }
    },
    // 计算日期范围天数
    calculateDateRangeDays(dateA, dateB) {
      if (!dateA || !dateB) return 0
      try {
        const startDate = new Date(dateA)
        const endDate = new Date(dateB)
        const diffTime = Math.abs(endDate - startDate)
        // 加1是因为要包含起始日和结束日
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
        console.log(`[日期范围] ${dateA} 到 ${dateB} = ${diffDays}天`)
        return diffDays
      } catch (e) {
        console.error('计算日期范围失败:', e)
        return 0
      }
    },
    // 根据时间粒度聚合数据
    aggregateDataByPeriod(daily, granularity) {
      if (!daily || daily.length === 0) return []

      // 如果是按天，直接返回原数据（格式化为 MM-DD）
      if (granularity === 'daily') {
        return daily.map((item) => ({
          label: this.formatDateLabel(item.date),
          revenue: Number((item.revenue || 0).toFixed(2)),
        }))
      }

      // 按周或按月聚合
      const periodDays = granularity === 'weekly' ? 7 : 30
      const result = []
      let currentIndex = 0

      console.log(
        `[聚合数据] 总天数: ${daily.length}, 粒度: ${granularity}, 周期天数: ${periodDays}`
      )

      while (currentIndex < daily.length) {
        // 取当前位置开始的 periodDays 天，或剩余所有天（如果不足）
        const remainingDays = daily.length - currentIndex
        const daysToTake = Math.min(periodDays, remainingDays)
        const periodData = daily.slice(currentIndex, currentIndex + daysToTake)

        if (periodData.length === 0) break

        // 计算该周期的总营收（求和）
        const totalRevenue = periodData.reduce((sum, item) => {
          return sum + (Number(item.revenue) || 0)
        }, 0)

        // 生成标签：起始日期-结束日期（MM-DD格式）
        const startLabel = this.formatDateLabel(periodData[0].date)
        const endLabel = this.formatDateLabel(
          periodData[periodData.length - 1].date
        )

        console.log(
          `[第${result.length + 1}组] ${startLabel}-${endLabel}, 天数: ${
            periodData.length
          }, 营收: ${totalRevenue.toFixed(2)}`
        )

        result.push({
          label: `${startLabel}-${endLabel}`,
          revenue: Number(totalRevenue.toFixed(2)),
        })

        // 移动到下一个周期：按实际处理的天数步进
        currentIndex += daysToTake
      }

      console.log(`[聚合完成] 共${result.length}组数据`)
      return result
    },
    // 格式化日期为 MM-DD
    formatDateLabel(dateStr) {
      if (!dateStr) return ''
      try {
        const date = new Date(dateStr)
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${month}-${day}`
      } catch (e) {
        return dateStr
      }
    },
    // 填充缺失的日期数据（确保日期连续）
    fillMissingDates(daily, startDate, endDate) {
      if (!daily || daily.length === 0) return []
      if (!startDate || !endDate) return daily

      try {
        const start = new Date(startDate)
        const end = new Date(endDate)
        const result = []
        const dataMap = {}

        // 将现有数据放入 map
        daily.forEach((item) => {
          if (item.date) {
            dataMap[item.date] = item
          }
        })

        // 生成完整的日期序列
        const currentDate = new Date(start)
        while (currentDate <= end) {
          const dateStr = `${currentDate.getFullYear()}-${String(
            currentDate.getMonth() + 1
          ).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`

          if (dataMap[dateStr]) {
            result.push(dataMap[dateStr])
          } else {
            // 补充缺失的日期，营收为0
            result.push({
              date: dateStr,
              revenue: 0,
              adr: 0,
              revpar: 0,
              orders: 0,
              room_nights: 0,
              occupancy: 0,
            })
          }

          currentDate.setDate(currentDate.getDate() + 1)
        }

        console.log(
          `[填充日期] 原始${daily.length}天 → 填充后${result.length}天`
        )
        return result
      } catch (e) {
        console.error('填充日期失败:', e)
        return daily
      }
    },
    consumeDashboard(data) {
      this.dashboardRaw = data || {}
      this.summary = Object.assign(
        {
          orders: 0,
          cancelled_orders: 0,
          cancel_rate: 0,
          room_nights: 0,
          occupancy: 0,
          revenue: 0,
          order_total_revenue: 0,
          order_actual_paid: 0,
          adr: 0,
          revpar: 0,
          arrears_amount: 0,
        },
        (data && data.summary) || {}
      )

      const daily = (data && data.daily) || []

      // 填充缺失的日期，确保日期连续
      const filledDaily = this.fillMissingDates(daily, this.dateA, this.dateB)

      // 根据填充后的数据天数来决定粒度
      const actualDays = filledDaily.length
      let granularity = 'daily' // 默认按天
      if (actualDays > 60) {
        granularity = 'monthly' // >60天：按月（滚动30天）
      } else if (actualDays > 15) {
        granularity = 'weekly' // 16-60天：按周（滚动7天）
      }

      console.log(
        `[粒度判断] 前端日期: ${this.dateA} ~ ${this.dateB}, 后端返回: ${daily.length}天, 填充后: ${actualDays}天, 粒度: ${granularity}`
      )

      // 根据粒度聚合数据
      const aggregatedData = this.aggregateDataByPeriod(
        filledDaily,
        granularity
      )

      this.dailyRevenueChart = {
        categories: aggregatedData.map((x) => x.label),
        series: [
          {
            name: '营收',
            data: aggregatedData.map((x) => this.safeNum(x.revenue)),
          },
        ],
      }
      const byPayType = (data && data.byPayType) || []
      this.byPayTypeChart = {
        categories: byPayType.map((x) => x.pay_type),
        series: [
          {
            name: '支付金额',
            data: byPayType.map((x) => this.safeNum(x.total_amount)),
          },
        ],
      }
      const byChannel = (data && data.byChannel) || []
      this.byChannelChart = {
        series: [
          {
            data: byChannel.map((c) => ({
              name: c.channel,
              value: this.safeNum(c.revenue),
            })),
          },
        ],
      }
      const bySpec = (data && data.bySpec) || []
      const specRevenues = bySpec.map((s) => this.safeNum(s.revenue))
      const maxRevenue = specRevenues.length > 0 ? Math.max(...specRevenues) : 0

      // 设置 X 轴最大值为实际最大值的 1.2 倍，给数字标签留空间
      this.barOpts.xAxis = {
        ...this.barOpts.xAxis,
        max: maxRevenue * 1.2,
      }

      this.bySpecChart = {
        categories: bySpec.map((s) => s.spec_name || s.spec_id),
        series: [
          {
            name: '营收',
            data: specRevenues,
          },
        ],
      }
      this.dbg('consumeDashboard', {
        daily: (daily && daily.length) || 0,
        byChannel: (data && data.byChannel && data.byChannel.length) || 0,
      })
    },
    buildMockDashboard(granularity = 'daily') {
      const today = new Date()
      const fmt = (d) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(d.getDate()).padStart(2, '0')}`
      const days = [...Array(7)].map((_, i) => {
        const d = new Date()
        d.setDate(today.getDate() - (6 - i))
        const ds = fmt(d)
        const revenue = 800 + Math.round(Math.random() * 1200)
        return {
          date: ds,
          revenue,
          adr: 200 + Math.round(Math.random() * 80),
          revpar: 150 + Math.round(Math.random() * 60),
          orders: 10 + Math.round(Math.random() * 10),
          room_nights: 20 + Math.round(Math.random() * 15),
          occupancy: Math.random() * 0.9,
        }
      })
      const total = days.reduce((s, x) => s + x.revenue, 0)
      const byChannel = [
        { channel: '携程', revenue: Math.round(total * 0.3) },
        { channel: '美团', revenue: Math.round(total * 0.27) },
        { channel: '去哪儿网', revenue: Math.round(total * 0.22) },
        { channel: '飞猪', revenue: Math.round(total * 0.21) },
      ]
      // 使用实际房型数据，如果没有则使用默认模拟数据
      const bySpec =
        this.roomTypeOptions.length > 0
          ? this.roomTypeOptions.map((rt, idx) => ({
              spec_id: rt.id,
              spec_name: rt.name,
              revenue: Math.round(
                (total * (0.3 + Math.random() * 0.4)) /
                  this.roomTypeOptions.length
              ),
            }))
          : [
              {
                spec_id: 'A',
                spec_name: '大床房',
                revenue: Math.round(total * 0.34),
              },
              {
                spec_id: 'B',
                spec_name: '双床房',
                revenue: Math.round(total * 0.41),
              },
              {
                spec_id: 'C',
                spec_name: '豪华套房',
                revenue: Math.round(total * 0.25),
              },
            ]
      const byPayType = [
        { pay_type: '到店现付', total_amount: Math.round(total * 0.35) },
        { pay_type: '已担保', total_amount: Math.round(total * 0.28) },
        { pay_type: '全额预付', total_amount: Math.round(total * 0.25) },
        { pay_type: '会员卡预付', total_amount: Math.round(total * 0.12) },
      ]
      const details = days.map((d) => ({
        date: d.date,
        channel: '携程',
        spec_name: '大床房',
        orders: 8,
        room_nights: 12,
        occupancy: 0.68,
        revenue: 1600,
        adr: 200,
        revpar: 136,
        cancelled_orders: 1,
        cancel_rate: 0.06,
      }))
      const summary = {
        orders: details.reduce((s, x) => s + x.orders, 0),
        cancelled_orders: details.reduce((s, x) => s + x.cancelled_orders, 0),
        cancel_rate: 0.07,
        room_nights: details.reduce((s, x) => s + x.room_nights, 0),
        occupancy: 0.72,
        revenue: days.reduce((s, x) => s + x.revenue, 0),
        adr: 238.5,
        revpar: 172.4,
        arrears_amount: 520,
      }
      return { summary, daily: days, byChannel, bySpec, byPayType, details }
    },
    onDateAChange(e) {
      this.dateA = e || ''
    },
    onDateBChange(e) {
      this.dateB = e || ''
    },
    onRangeModeChange(e) {
      this.rangeModeIndex = e.detail.value
    },
    onArrearChange(e) {
      this.showArrear = e.detail.value.includes('arrear')
    },
    toggleRoomStatusPanel() {
      if (!this.showRoomStatusPanel)
        this.tempRoomStatuses = this.roomStatuses.slice()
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
    toggleChannelPanel() {
      if (!this.showChannelPanel) this.tempChannels = this.channels.slice()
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
    togglePayTypePanel() {
      if (!this.showPayTypePanel) this.tempPayTypes = this.payTypes.slice()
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
    handleQuery() {
      // 避免上一次查询还在加载时重复发请求
      if (this.loading) return
      this.fetchDashboard()
    },
    safeNum(v) {
      const n = Number(v)
      return isNaN(n) ? 0 : n
    },
    formatMoney(v) {
      const n = Number(v) || 0
      return n.toFixed(2)
    },
    formatNum(v) {
      const n = Number(v) || 0
      return n.toLocaleString()
    },
    formatRate(v) {
      const n = Number(v) || 0
      return `${(n * 100).toFixed(1)}%`
    },
    goOrderFinance() {
      this.currentReport = 'order_finance'
    },
    goAccountBook() {
      this.currentReport = 'account_book'
    },
    goOperationIndex() {
      this.currentReport = ''
    },
    goRoomSales() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-room' })
    },
    goChuzulv() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-chuzulv' })
    },
    goCfrom() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-cfrom' })
    },
    goCleanStatistics() {
      uni.redirectTo({ url: '/pages/fangtai/report-clean-statistics' })
    },
    goStaffPerformance() {
      uni.redirectTo({ url: '/pages/fangtai/report-staff-performance' })
    },
    goPricingAnalysis() {
      uni.redirectTo({ url: '/pages/fangtai/report-pricing-analysis' })
    },
  },
}
</script>

<style scoped>
/* 布局基础 */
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

/* 左侧菜单样式 */
.sidebar {
  width: 220px;
  min-width: 220px;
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

/* 右侧主内容区 */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 10px 10px 20px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-bottom: 8px;
}

.export-btn {
  height: 32px;
  padding: 0 12px;
  border: 1px solid #27ae60;
  border-radius: 4px;
  background: linear-gradient(180deg, #2ecc71 0%, #27ae60 100%);
  color: #fff;
  font-size: 12px;
}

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

/* 筛选条 */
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

/* 多选面板 */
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

/* KPI 卡片 */
.kpi-cards {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.kpi-card {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.kpi-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kpi-tip {
  margin-left: 4px;
  cursor: help;
  color: #95a5a6;
  font-size: 12px;
  display: flex;
  align-items: center;
}

.kpi-tip-icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  border-radius: 50%;
  border: 1px solid #bdc3c7;
  font-size: 11px;
}

.kpi-label {
  color: #5a6c7d;
  font-size: 12px;
}

.kpi-value {
  color: #2c3e50;
  font-size: 18px;
  font-weight: 700;
}

/* 图表区 */
.charts-row {
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.chart-item {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 10px;
  overflow: visible;
}

.chart-wrap {
  width: 100%;
  overflow: visible;
}
.h260 {
  height: 260px;
}
.h220 {
  height: 220px;
}
.chart-wrap > canvas {
  display: block !important;
}

.chart-title {
  display: block;
  font-size: 13px;
  color: #5a6c7d;
  margin-bottom: 6px;
  font-weight: 600;
}

/* 维度区 */
.dim-row {
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.dim-item {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 10px;
  overflow: visible;
}

/* 统计说明弹窗 */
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

/* 全局 loading 遮罩 */
.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.6);
  z-index: 9000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-box {
  min-width: 180px;
  padding: 16px 24px;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.loading-spinner {
  font-size: 18px;
}

.loading-text {
  font-size: 14px;
  color: #34495e;
}
</style>
