<template>
  <view class="container" :class="{ 'modal-mode': isModal }">
    <!-- 顶部导航栏 -->
    <view class="nav-header">
      <view class="left">
        <text class="title">新增预约</text>
      </view>
      <view class="right">
        <view class="top-actions">
          <button class="top-btn btn-ocr" @click="openOcrPreview">
            📷 OTA截图添加预约
          </button>
          <button class="top-btn btn-primary" @click="submitOrder">
            确认预订
          </button>
        </view>
        <button class="back-btn" @click="goBack">关闭</button>
      </view>
    </view>

    <!-- 主要内容区域 -->
    <view class="main-content">
      <!-- 全局加载提示 -->
      <view v-if="isPageLoading" class="page-loading-overlay">
        <view class="loading-container">
          <view class="loading-spinner"></view>
          <text class="loading-text">{{ loadingText }}</text>
        </view>
      </view>

      <view class="form-columns">
        <!-- 左侧列：基本信息 -->
        <view class="left-column">
          <view class="section-title">基本信息 <text class="required-hint">红色 * 号为必填项目</text></view>
          <!-- 姓名、住客类型、手机号：仅保留红色*，label 在 placeholder/框内显示 -->
          <view class="form-item">
            <text class="required-star">*</text>
            <input
              class="input"
              v-model="orderForm.tenant_name"
              placeholder="姓名"
            />
          </view>

          <view class="form-item">
            <text class="required-star">*</text>
            <select
              class="select"
              v-model="orderForm.tenant_type"
              @change="handleTenantTypeChange"
            >
              <option value="">选择住客类型</option>
              <option value="内宾">内宾</option>
              <option value="外宾">外宾</option>
            </select>
          </view>

          <view class="form-item">
            <input
              class="input"
              v-model="orderForm.phone"
              placeholder="联系号码"
              type="text"
            />
          </view>

          <!-- 证件类型、证件号 -->
          <view class="form-item">
            <select class="select" v-model="orderForm.card_type">
              <option value="">选择证件类型</option>
              <option
                v-for="type in cardTypeOptions[orderForm.tenant_type]"
                :key="type"
                :value="type"
              >
                {{ type }}
              </option>
            </select>
          </view>

          <view class="form-item">
            <input
              class="input"
              v-model="orderForm.card_no"
              placeholder="证件号码"
            />
          </view>

          <!-- 客源、支付方式 -->
          <view class="form-item">
            <text class="required-star">*</text>
            <select class="select" v-model="orderForm.ord_from">
              <option value="">选择客户来源</option>
              <option
                v-for="source in ordFromOptions"
                :key="source"
                :value="source"
              >
                {{ source }}
              </option>
            </select>
          </view>

          <view class="form-item">
            <text class="required-star">*</text>
            <select class="select" v-model="orderForm.ord_pay_type">
              <option value="">选择支付方式</option>
              <option
                v-for="type in ordPayTypeOptions"
                :key="type"
                :value="type"
              >
                {{ type }}
              </option>
            </select>
          </view>

          <!-- 备注 -->
          <view class="form-item">
            <textarea
              v-model="orderForm.remark"
              placeholder="备注信息"
              class="textarea"
            ></textarea>
          </view>

          <!-- 同行人员：列表展示，每行可删除，右侧 + 添加 -->
          <view class="form-item companion-item">
            <view class="companion-display-row">
              <view class="companion-list-wrap">
                <view v-if="companionLines.length === 0" class="companion-empty">暂无同行人员，点击右侧 + 添加</view>
                <view v-else class="companion-list">
                  <view v-for="(line, idx) in companionLines" :key="idx" class="companion-line">
                    <text class="companion-line-text">{{ line }}</text>
                    <button type="button" class="companion-line-del" @click.stop="removeCompanionLine(idx)">删除</button>
                  </view>
                </view>
              </view>
              <button type="button" class="companion-add-btn" @click.stop="onCompanionAddClick">+</button>
            </view>
          </view>

          <!-- 标记 -->
          <view class="form-item">
            <view class="label-icons">
              <view
                v-for="icon in labelIcons"
                :key="icon"
                class="label-icon"
                :class="{ selected: orderForm.ord_label === icon }"
                @click="selectLabel(icon)"
              >
                <text class="icon">{{ icon }}</text>
              </view>
            </view>
          </view>

          <!-- 添加操作按钮到左侧列底部 -->
        </view>

        <!-- 中间列：房间信息 -->
        <view class="middle-column">
          <view class="section-title">房间信息</view>
          <!-- 房间订单列表 -->
          <view class="room-orders">
            <view
              v-for="(room, index) in roomOrders"
              :key="
                'room-' +
                index +
                '-' +
                room.check_in_time +
                '-' +
                room.check_out_time
              "
              class="room-order-item"
            >
              <view class="room-info-row">
                <!-- 房间选择 -->
                <view class="room-select">
                  <select
                    class="room-selector"
                    v-model="room.room_id"
                    @change="handleRoomChange(index, $event)"
                  >
                    <option value="">请选择房间</option>
                    <option
                      v-for="option in availableRooms"
                      :key="option.room_id"
                      :value="option.room_id"
                      :selected="option.room_id === room.room_id"
                    >
                      {{ option.room_number }} {{ option.spec_name }}
                    </option>
                  </select>
                </view>

                <!-- 日期选择区域 -->
                <view class="date-selection-area">
                  <!-- 入住时间 -->
                  <view class="date-select">
                    <view class="datetime-picker">
                      <uni-datetime-picker
                        type="datetime"
                        v-model="room.check_in_time"
                        return-type="timestamp"
                        @change="(e) => onCheckInTimeChanged(e, index)"
                        :clear-icon="false"
                        :border="true"
                      >
                        <view class="picker-value">
                          {{ formatDateTime(room.check_in_time) }}
                        </view>
                      </uni-datetime-picker>
                      <text class="picker-arrow">▼</text>
                    </view>
                  </view>

                  <!-- 日期分隔符 -->
                  <view class="date-separator">
                    <text class="separator-text">至</text>
                  </view>

                  <!-- 离店时间 -->
                  <view class="date-select">
                    <view class="datetime-picker">
                      <uni-datetime-picker
                        type="datetime"
                        v-model="room.check_out_time"
                        return-type="timestamp"
                        @change="(e) => onCheckOutTimeChanged(e, index)"
                        :clear-icon="false"
                        :border="true"
                      >
                        <view class="picker-value">
                          {{ formatDateTime(room.check_out_time) }}
                        </view>
                      </uni-datetime-picker>
                      <text class="picker-arrow">▼</text>
                    </view>
                  </view>
                </view>

                <!-- 房间价格 -->
                <view
                  class="price-select"
                  :class="{
                    'show-dropdown':
                      currentRoomIndex === index && showPriceDropdown,
                  }"
                >
                  <view
                    class="price-button"
                    @click="togglePriceDropdown(index)"
                  >
                    <text>{{ getRoomPriceDisplay(room) }}</text>
                    <text
                      v-if="hasDifferentPrices(index)"
                      class="detail-indicator"
                      >▼</text
                    >
                  </view>

                  <!-- 直接在输入框下方显示价格下拉菜单 -->
                  <view
                    class="price-dropdown"
                    :class="{
                      'show-dropdown':
                        currentRoomIndex === index && showPriceDropdown,
                    }"
                    v-if="currentRoomIndex === index && showPriceDropdown"
                  >
                    <view class="dropdown-header">
                      <text class="dropdown-title">设置房价</text>
                      <text class="dropdown-close" @click="hidePriceDropdown"
                        >×</text
                      >
                    </view>
                    <view class="dropdown-sub-header">
                      <text class="dropdown-subtitle"
                        >每个日期对应当天晚上的住宿价格</text
                      >
                    </view>
                    <view class="dropdown-content">
                      <view
                        v-for="(price, date) in getSortedDailyPrices()"
                        :key="date"
                        class="price-item"
                        :class="{ estimated: isEstimatedDate(date) }"
                      >
                        <text class="date-label">{{
                          formatDateWithWeekday(date)
                        }}</text>
                        <view class="price-input-group">
                          <text class="price-prefix">¥</text>
                          <input
                            type="digit"
                            class="daily-price-input"
                            v-model="currentRoom.daily_prices[date]"
                            placeholder="请输入价格"
                            @input="updateTotalPrice"
                          />
                          <text
                            v-if="isEstimatedDate(date)"
                            class="warning-icon"
                            title="此价格为估算，请核对"
                            >⚠️</text
                          >
                        </view>
                      </view>
                    </view>
                    <view class="dropdown-footer">
                      <view
                        class="price-summary"
                        v-if="
                          currentRoom &&
                          currentRoom.daily_prices &&
                          Object.keys(currentRoom.daily_prices).length > 0
                        "
                      >
                        <text
                          >总计
                          {{ Object.keys(currentRoom.daily_prices).length }}
                          晚</text
                        >
                        <text class="total-price"
                          >¥ {{ calculateRoomTotalPrice(currentRoom) }}</text
                        >
                      </view>
                      <view class="button-group">
                        <button class="btn cancel" @click="hidePriceDropdown">
                          取消
                        </button>
                        <button class="btn confirm" @click="confirmPrice">
                          确定
                        </button>
                      </view>
                    </view>
                  </view>
                </view>

                <!-- 删除按钮 -->
                <view
                  class="delete-btn"
                  @click="removeRoom(index)"
                  v-if="roomOrders.length > 1"
                >
                  <text class="delete-icon">×</text>
                </view>
              </view>
            </view>

            <!-- 添加房间按钮 -->
            <view class="add-room-btn" @click="addRoom">
              <text>+ 添加房间</text>
            </view>
          </view>

          <!-- 收款信息区域 -->
          <view
            class="section-title"
            style="
              margin-top: 30px;
              border-top: 1px solid #ebeef5;
              padding-top: 20px;
            "
            >收款信息</view
          >
          <!-- 收款记录列表 -->
          <view class="payment-orders">
            <view
              v-for="(payment, index) in paymentOrders"
              :key="index"
              class="payment-order-item"
            >
              <view class="payment-info-row">
                <!-- 款项类别 -->
                <view class="payment-select">
                  <select class="payment-selector" v-model="payment.pay_action">
                    <option value="">选择款项类别</option>
                    <option
                      v-for="action in payActionOptions"
                      :key="action"
                      :value="action"
                    >
                      {{ action }}
                    </option>
                  </select>
                </view>

                <!-- 付款方式 -->
                <view class="payment-select">
                  <select class="payment-selector" v-model="payment.pay_type">
                    <option value="">选择付款方式</option>
                    <option
                      v-for="type in payTypeOptions"
                      :key="type"
                      :value="type"
                    >
                      {{ type }}
                    </option>
                  </select>
                </view>

                <!-- 金额输入 -->
                <view class="amount-input">
                  <input
                    type="digit"
                    class="amount-field"
                    v-model="payment.pay_amount"
                    placeholder="请输入金额"
                  />
                </view>

                <!-- 备注输入 -->
                <view class="remark-input">
                  <input
                    type="text"
                    class="remark-field"
                    v-model="payment.pay_remark"
                    placeholder="请输入备注"
                  />
                </view>

                <!-- 删除按钮 -->
                <view
                  class="delete-btn"
                  @click="removePayment(index)"
                  v-if="paymentOrders.length > 1"
                >
                  <text class="delete-icon">×</text>
                </view>
              </view>
            </view>

            <!-- 添加收款记录按钮 -->
            <view class="add-payment-btn" @click="addPayment">
              <text>+ 添加收款记录</text>
            </view>
          </view>
        </view>

        <!-- 右侧列：其他信息 -->
        <view class="right-column">
          <view class="section-title">总计</view>
          <view class="other-info">
            <!-- 添加其他信息的内容 -->
            <view class="info-item">
              <text class="label">房间总数</text>
              <text class="value">{{ roomOrders.length }} 间</text>
            </view>
            <view class="info-item">
              <text class="label">总天数</text>
              <text class="value">{{ calculateTotalDays() }} 天</text>
            </view>
            <view class="info-item">
              <text class="label">总价格</text>
              <text class="value price">¥ {{ calculateTotalPrice() }}</text>
            </view>

            <!-- 添加收款信息总计 -->
            <view class="info-item">
              <text class="label">收款总计</text>
              <text
                class="value payment-total"
                :class="{ negative: calculatePaymentTotal() < 0 }"
              >
                ¥ {{ calculatePaymentTotal().toFixed(2) }}
              </text>
            </view>

            <view class="info-item">
              <text class="label">应收余额</text>
              <text
                class="value balance"
                :class="{ negative: calculateBalance() < 0 }"
              >
                ¥ {{ calculateBalance().toFixed(2) }}
              </text>
            </view>

            <!-- 添加调试按钮 -->
            <view
              class="info-item"
              style="border-bottom: none; margin-top: 20px"
            >
              <button class="debug-btn" @click="testInternalConflicts">
                🔍 测试日期冲突检查
              </button>
            </view>

            <view class="info-section">
              <text class="section-subtitle">预订须知</text>
              <view class="notice-list">
                <text class="notice-item">• 入住时间：{{ checkInTime }}后</text>
                <text class="notice-item"
                  >• 退房时间：{{ checkOutTime }}前</text
                >
                <text class="notice-item">• 请携带有效身份证件办理入住</text>
                <text class="notice-item"
                  >• 如需提前入住或延迟退房，请提前与前台联系</text
                >
              </view>
            </view>

            <view class="info-section">
              <text class="section-subtitle">房间政策</text>
              <view class="policy-list">
                <text class="policy-item">• 订单确认后不可退改</text>
                <text class="policy-item">• 超时退房需收取额外费用</text>
                <text class="policy-item">• 严禁吸烟，违者罚款</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- OCR 预览弹窗 -->
    <uni-popup
      ref="ocrPreviewPopup"
      type="center"
      :mask-click="false"
      v-if="showOcrPreview"
    >
      <view
        style="
          width: 1750px;
          max-width: 98vw;
          height: 92vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: hidden; height: 100%">
          <OcrPreview
            :isModal="true"
            @close="closeOcrPreview"
            @success="handleOcrSuccess"
          />
        </view>
      </view>
    </uni-popup>

    <!-- 同行人员弹窗：非弹窗模式时在本地显示；弹窗模式由父页面在顶层显示 -->
    <view v-if="showCompanionDialog && !isModal" class="companion-modal-overlay" @click="closeCompanionDialog" @tap="closeCompanionDialog">
      <view class="companion-modal" @click.stop @tap.stop>
        <view class="companion-modal-title">添加同行人员</view>
        <view class="companion-modal-field">
          <input
            v-model="companionDialogName"
            class="input"
            placeholder="姓名"
          />
        </view>
        <view class="companion-modal-field">
          <input
            v-model="companionDialogIdNo"
            class="input"
            placeholder="身份证号"
          />
        </view>
        <view class="companion-modal-footer">
          <button class="companion-modal-btn cancel" type="button" @click="closeCompanionDialog" @tap="closeCompanionDialog">取消</button>
          <button class="companion-modal-btn confirm" type="button" @click="confirmAddCompanion" @tap="confirmAddCompanion">添加</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
const { getOrderAccountIdentity } = require('./pms-session-util.js')

import OcrPreview from './ocr-preview.vue'

export default {
  components: {
    uniDatetimePicker,
    uniPopup,
    OcrPreview,
  },
  // 新增：支持作为弹窗子组件复用（中文注释）
  props: {
    // 弹窗模式入参定义（中文注释）
    isModal: { type: Boolean, default: false }, // 是否以弹窗方式展示（中文注释）
    initialCells: { type: Array, default: () => [] }, // 初始选中的格子（中文注释）
    startDate: { type: String, default: '' }, // 外部传入起始日期（yyyy-MM-dd）（中文注释）
    endDate: { type: String, default: '' }, // 外部传入结束日期（yyyy-MM-dd）（中文注释）
    ocrData: { type: Object, default: null }, // OCR 识别数据（从 index.vue 传入）（中文注释）
  },
  data() {
    return {
      hotelInfo: {},
      operaterInfo: {},
      selectedRooms: [], // 从主页面传递过来的选中房间
      checkInTime: '14:00', // 默认入住时间
      checkOutTime: '12:00', // 默认退房时间
      isPageLoading: true, // 页面整体加载状态
      loadingText: '正在初始化页面...', // 加载提示文本
      orderForm: {
        tenant_name: '',
        tenant_type: '内宾',
        card_type: '',
        card_no: '',
        phone: '',
        ord_from: '',
        ord_pay_type: '',
        ord_label: '',
        remark: '',
        companion_info: '', // 同行人员，每行一人：姓名 身份证号（中文注释）
        showCompanionDialog: false, // 同行人员弹窗显示（中文注释）
        companionDialogName: '',
        companionDialogIdNo: '',
        total_price: 0,
        combineRoomsToSingleOrder: true, // 是否一单多房（中文注释）
      },
      roomOrders: [], // 房间订单
      availableRooms: [], // 可选择的房间列表
      // 证件类型选项
      cardTypeOptions: {
        内宾: ['身份证', '护照', '临时身份证', '户口本', '军官证'],
        外宾: ['港澳证', '台胞证', '外国人永久居留证', '其他'],
      },
      // 客源选项
      ordFromOptions: [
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
      // 支付方式选项
      ordPayTypeOptions: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      // 标记图标选项
      labelIcons: ['🌟', '❤️', '🎯', '🎨', '🎭', '🎪', '🎢', '🎡', '🎠', '🎮'],
      initialSelectedCells: null, // 添加一个变量来存储初始选中的单元格
      currentRoom: null, // 当前正在编辑价格的房间
      currentRoomIndex: -1, // 当前正在编辑的房间索引
      showPriceDropdown: false, // 是否显示价格下拉菜单
      paymentOrders: [], // 收款记录
      // 款项类别选项
      payActionOptions: ['收款', '收押金', '其他消费', '退款'],
      // 付款方式选项
      payTypeOptions: [
        '现金',
        '微信',
        '支付宝',
        'POS支付',
        '携程代收',
        '去哪儿网代收',
        '艺龙代收',
        '美团代收',
        '飞猪代收',
        '途家代收',
        '智行',
        '其他',
      ],
      // 添加日期范围参数存储
      dateRangeParams: {
        startDate: '',
        endDate: '',
      },
      // OCR 弹窗相关
      showOcrPreview: false,
    }
  },
  // 新增：弹窗模式下在创建期基于 props 完成初始化（中文注释）
  created() {
    // 组件创建钩子（中文注释）
    if (this.isModal) {
      // 仅弹窗模式执行（中文注释）
      this.initFromProps() // 使用父级传参进行初始化（中文注释）
    }
  },
  onLoad(options) {
    // 检查登录状态
    if (!this.checkLoginStatus()) {
      return
    }

    // 保存传递的参数，但不立即处理
    if (options.cells) {
      try {
        this.initialSelectedCells = JSON.parse(
          decodeURIComponent(options.cells)
        )
        console.log('保存传递的选中单元格:', this.initialSelectedCells)
      } catch (e) {
        console.error('解析选中单元格参数失败:', e)
      }
    }

    // 保存日期范围参数
    if (options.startDate && options.endDate) {
      this.dateRangeParams = {
        startDate: options.startDate,
        endDate: options.endDate,
      }
      console.log('保存传递的日期范围参数:', this.dateRangeParams)
    }

    // 初始化页面数据
    this.initPageData()
  },
  computed: {
    // 同行人员按行解析为数组，用于列表展示与逐条删除（中文注释）
    companionLines() {
      const raw = this.orderForm.companion_info || ''
      return raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    },
  },
  methods: {
    // 同行人员格式规范化：按行 trim、去空行、用换行拼接，保证录入与保存一致（中文注释）
    normalizeCompanionInput(val) {
      if (!val || typeof val !== 'string') return ''
      return val
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .join('\n')
    },
    onCompanionAddClick() {
      if (this.isModal) {
        this.$emit('open-companion-dialog')
        return
      }
      this.openCompanionDialog()
    },
    openCompanionDialog() {
      this.companionDialogName = ''
      this.companionDialogIdNo = ''
      this.showCompanionDialog = true
    },
    closeCompanionDialog() {
      this.showCompanionDialog = false
      this.companionDialogName = ''
      this.companionDialogIdNo = ''
    },
    confirmAddCompanion() {
      const name = (this.companionDialogName || '').trim()
      const idNo = (this.companionDialogIdNo || '').trim()
      if (!name) {
        uni.showToast({ title: '请输入姓名', icon: 'none' })
        return
      }
      const line = idNo ? `${name} ${idNo}` : name
      const cur = this.orderForm.companion_info || ''
      this.orderForm.companion_info = cur ? cur + '\n' + line : line
      this.closeCompanionDialog()
    },
    // 父页面（弹窗模式）通过 ref 调用，追加一条同行人员（中文注释）
    addCompanionLine(name, idNo) {
      const n = (name || '').trim()
      const id = (idNo || '').trim()
      const line = id ? `${n} ${id}` : n
      if (!line) return
      const cur = this.orderForm.companion_info || ''
      this.orderForm.companion_info = cur ? cur + '\n' + line : line
    },
    // 删除指定索引的同行人员行，并回写 companion_info（中文注释）
    removeCompanionLine(index) {
      const raw = this.orderForm.companion_info || ''
      const lines = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
      if (index < 0 || index >= lines.length) return
      lines.splice(index, 1)
      this.orderForm.companion_info = lines.join('\n')
    },
    // 新增：基于 props 初始化（仅弹窗模式使用）（中文注释）
    initFromProps() {
      // 从父组件入参初始化（中文注释）
      try {
        // 保护性捕获（中文注释）
        if (!this.checkLoginStatus()) return // 登录校验（中文注释）
        // 初始化选中单元格（中文注释）
        this.initialSelectedCells = Array.isArray(this.initialCells)
          ? JSON.parse(JSON.stringify(this.initialCells))
          : [] // 深拷贝（中文注释）
        // 初始化日期范围（中文注释）
        if (this.startDate && this.endDate) {
          // 若父级传入范围（中文注释）
          this.dateRangeParams = {
            startDate: this.startDate,
            endDate: this.endDate,
          } // 保存（中文注释）
        }
        // 执行页面初始化流程（中文注释）
        this.initPageData().then(() => {
          // 页面初始化完成后，如果有 OCR 数据，则填充表单（中文注释）
          if (this.ocrData) {
            console.log('[NewOrder] 检测到 OCR 数据，开始填充表单')
            this.handleOcrSuccess(this.ocrData)
          }
        }) // 拉取设置与房间并初始化表单（中文注释）
      } catch (e) {
        /* 忽略异常（中文注释） */
      }
    },
    // 获取今天00:00:00的ISO字符串，允许选择今天的任何时间
    getTodayStart() {
      const today = new Date()
      today.setHours(0, 0, 0, 0) // 设置为今天的00:00:00
      return today.toISOString()
    },

    // 检查登录状态
    checkLoginStatus() {
      const token = uni.getStorageSync('fangtai_token')
      const operaterInfo = uni.getStorageSync('fangtai_operater')
      const hotelInfo = uni.getStorageSync('fangtai_hotel')

      if (!token || !operaterInfo || !hotelInfo) {
        uni.redirectTo({
          url: '/pages/fangtai/login',
        })
        return false
      }

      this.operaterInfo = operaterInfo
      this.hotelInfo = hotelInfo
      return true
    },

    // 初始化页面数据
    async initPageData() {
      try {
        this.isPageLoading = true
        this.loadingText = '正在获取系统设置...'

        // 获取系统设置
        await this.getSystemSettings()

        this.loadingText = '正在加载房间列表...'
        // 获取可用房间列表
        await this.getHotelRooms()

        this.loadingText = '正在初始化房间订单...'
        // 在获取到房间列表后，再初始化房间订单
        this.initRoomOrders()

        this.loadingText = '页面初始化完成'

        // 延迟隐藏加载提示
        setTimeout(() => {
          this.isPageLoading = false
        }, 500)
      } catch (e) {
        console.error('初始化页面数据失败:', e)
        this.isPageLoading = false
        uni.showToast({
          title: '数据加载失败',
          icon: 'none',
        })
      }
    },

    // 获取系统设置
    async getSystemSettings() {
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getSystemSettings',
            setting_keys: ['check_in_time', 'check_out_time'],
          },
        })

        if (result.code === 0 && result.data) {
          this.checkInTime = result.data.check_in_time || '14:00'
          this.checkOutTime = result.data.check_out_time || '12:00'
          console.log('系统设置:', {
            入住时间: this.checkInTime,
            退房时间: this.checkOutTime,
          })
        }
      } catch (e) {
        console.error('获取系统设置失败:', e)
      }
    },

    // 获取酒店房间列表
    async getHotelRooms() {
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getRoomListWithSpec',
            hotel_id: this.hotelInfo.hotel_id,
          },
        })

        if (result.code === 0) {
          // 将房间列表转换为扁平结构
          this.availableRooms = result.data.reduce((acc, type) => {
            const rooms = type.rooms.map((room) => ({
              ...room,
              spec_name: type.name,
              spec_desc: type.desc,
              price: type.price,
            }))
            return [...acc, ...rooms]
          }, [])

          console.log('已加载可用房间列表:', this.availableRooms)
        } else {
          uni.showToast({
            title: result.message || '获取房间列表失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error('获取房间列表失败:', e)
        uni.showToast({
          title: '获取房间列表失败',
          icon: 'none',
        })
      }
    },

    // 初始化房间订单
    initRoomOrders() {
      if (this.initialSelectedCells && this.initialSelectedCells.length > 0) {
        // 按房间ID分组
        const roomGroups = {}
        this.initialSelectedCells.forEach((cell) => {
          if (!roomGroups[cell.room_id]) {
            roomGroups[cell.room_id] = {
              room_id: cell.room_id,
              room_number: cell.room_number,
              dates: [],
            }
          }
          roomGroups[cell.room_id].dates.push(new Date(cell.date))
        })

        // 初始化房间订单 - 处理间隔日期
        this.roomOrders = []

        Object.values(roomGroups).forEach((group) => {
          // 对日期进行排序
          const sortedDates = group.dates.sort((a, b) => a - b)

          // 将连续的日期分组
          const dateGroups = []
          let currentGroup = [sortedDates[0]]

          for (let i = 1; i < sortedDates.length; i++) {
            const currentDate = sortedDates[i]
            const previousDate = sortedDates[i - 1]

            // 计算日期差（毫秒）
            const timeDiff = currentDate.getTime() - previousDate.getTime()
            const dayDiff = timeDiff / (1000 * 60 * 60 * 24)

            // 如果日期差为1天，则认为是连续的
            if (dayDiff === 1) {
              currentGroup.push(currentDate)
            } else {
              // 如果日期差大于1天，则结束当前组，开始新组
              dateGroups.push([...currentGroup])
              currentGroup = [currentDate]
            }
          }

          // 添加最后一组
          if (currentGroup.length > 0) {
            dateGroups.push(currentGroup)
          }

          // 为每个日期组创建独立的订单
          dateGroups.forEach((dateGroup) => {
            const minDate = new Date(Math.min(...dateGroup))
            const maxDate = new Date(Math.max(...dateGroup))
            maxDate.setDate(maxDate.getDate() + 1)

            // 设置入住时间
            const checkInTime = new Date(minDate)
            const [inHours, inMinutes] = this.checkInTime.split(':')
            checkInTime.setHours(parseInt(inHours), parseInt(inMinutes), 0, 0)

            // 设置退房时间
            const checkOutTime = new Date(maxDate)
            const [outHours, outMinutes] = this.checkOutTime.split(':')
            checkOutTime.setHours(
              parseInt(outHours),
              parseInt(outMinutes),
              0,
              0
            )

            // 从已加载的房间列表中获取房间信息
            const roomInfo = this.availableRooms.find(
              (r) => r.room_id === group.room_id
            )

            // 【修复】存储时间戳而不是 Date 对象，与 uni-datetime-picker 的 return-type="timestamp" 保持一致
            this.roomOrders.push({
              room_id: group.room_id,
              room_number: group.room_number,
              check_in_time: checkInTime.getTime(),
              check_out_time: checkOutTime.getTime(),
              room_night_price: roomInfo ? roomInfo.price : 0,
              daily_prices: {}, // 添加每日价格对象
            })
          })
        })

        // 初始化每日价格
        this.roomOrders.forEach((room) => {
          this.initDailyPrices(room)
        })

        // 初始化收款记录
        this.initPaymentOrders()

        console.log(
          '初始化的房间订单(包含房间信息，支持间隔日期):',
          this.roomOrders
        )
      } else {
        // 没有传递选中房间，创建一个默认房间订单
        const now = new Date()
        const tomorrow = new Date(now)
        tomorrow.setDate(tomorrow.getDate() + 1)

        // 设置入住时间
        const [inHours, inMinutes] = this.checkInTime.split(':')
        now.setHours(parseInt(inHours), parseInt(inMinutes), 0, 0)

        // 设置退房时间
        const [outHours, outMinutes] = this.checkOutTime.split(':')
        tomorrow.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)

        // 【修复】存储时间戳而不是 Date 对象，与 uni-datetime-picker 的 return-type="timestamp" 保持一致
        this.roomOrders = [
          {
            room_id: '',
            room_number: '',
            check_in_time: now.getTime(),
            check_out_time: tomorrow.getTime(),
            room_night_price: 0,
            daily_prices: {}, // 添加每日价格对象
          },
        ]

        // 初始化每日价格
        this.roomOrders.forEach((room) => {
          this.initDailyPrices(room)
        })

        // 初始化收款记录
        this.initPaymentOrders()
      }
    },

    // 初始化每日价格
    initDailyPrices(room) {
      if (!room || !room.check_in_time || !room.check_out_time) {
        console.warn('初始化价格失败：缺少入住时间或离店时间')
        return
      }

      // 获取入住日期和离店日期
      const checkInDate = new Date(room.check_in_time)
      const checkOutDate = new Date(room.check_out_time)

      // 清除时间部分，只保留日期
      const checkInDay = new Date(
        checkInDate.getFullYear(),
        checkInDate.getMonth(),
        checkInDate.getDate()
      )
      const checkOutDay = new Date(
        checkOutDate.getFullYear(),
        checkOutDate.getMonth(),
        checkOutDate.getDate()
      )

      // 计算间夜数：从入住日期当晚开始，到离店日期前一晚结束
      const nightCount = Math.round(
        (checkOutDay - checkInDay) / (1000 * 60 * 60 * 24)
      )

      if (nightCount <= 0) {
        console.warn('间夜数无效:', nightCount)
        room.daily_prices = {}
        return
      }

      console.log(
        `计算间夜数: ${nightCount} 晚，从 ${
          checkInDay.toISOString().split('T')[0]
        } 到 ${checkOutDay.toISOString().split('T')[0]}`
      )

      // 保存已有的价格设置
      const existingPrices = room.daily_prices || {}

      // 为每个间夜创建价格项（修正版，彻底消除提前一天bug）
      room.daily_prices = {}
      for (let i = 0; i < nightCount; i++) {
        // 直接构造key: 年-月-日 字符串，防止toISOString偏移
        const currentNight = new Date(checkInDay)
        currentNight.setDate(checkInDay.getDate() + i)
        // 生成 'YYYY-MM-DD'（始终本地日期）
        const y = currentNight.getFullYear()
        const m = String(currentNight.getMonth() + 1).padStart(2, '0')
        const d = String(currentNight.getDate()).padStart(2, '0')
        const dateKey = `${y}-${m}-${d}`
        room.daily_prices[dateKey] = existingPrices[dateKey] || ''
      }
      // 输出日志方便调试
      console.log('每日价格key实际情况:', {
        checkInTime: checkInDate,
        checkInKey: Object.keys(room.daily_prices)[0],
        allKeys: Object.keys(room.daily_prices),
      })

      console.log('价格初始化完成:', {
        间夜数: nightCount,
        入住日期: checkInDay.toISOString().split('T')[0],
        离店日期: checkOutDay.toISOString().split('T')[0],
        价格设置: Object.keys(room.daily_prices).map((date) => ({
          日期: date,
          显示: this.formatDateWithWeekday(date),
          价格: room.daily_prices[date],
        })),
      })
    },

    // 格式化日期显示
    formatDateWithWeekday(dateStr) {
      const date = new Date(dateStr)
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const weekday = weekdays[date.getDay()]
      const month = date.getMonth() + 1
      const day = date.getDate()

      return `${month}月${day}日晚 ${weekday}`
    },

    // 打开入住时间选择器
    openCheckInPicker(index) {
      const pickerRef = this.$refs['checkInPicker' + index]
      if (pickerRef) {
        // uni-datetime-picker 组件的 show 方法
        if (Array.isArray(pickerRef)) {
          pickerRef[0].show && pickerRef[0].show()
        } else {
          pickerRef.show && pickerRef.show()
        }
      }
    },

    // 打开退房时间选择器
    openCheckOutPicker(index) {
      const pickerRef = this.$refs['checkOutPicker' + index]
      if (pickerRef) {
        if (Array.isArray(pickerRef)) {
          pickerRef[0].show && pickerRef[0].show()
        } else {
          pickerRef.show && pickerRef.show()
        }
      }
    },

    // 入住时间变更后的处理（v-model 已自动更新值）
    onCheckInTimeChanged(newValue, index) {
      console.log('=== 入住时间已变更 ===')
      console.log('新值:', newValue, '类型:', typeof newValue, '索引:', index)
      console.log(
        '当前 room.check_in_time:',
        this.roomOrders[index].check_in_time
      )

      const room = this.roomOrders[index]
      if (!room) return

      // 【修复】优先使用 @change 事件传入的 newValue，这才是用户选择的值
      // uni-datetime-picker 在 return-type="timestamp" 时，@change 返回的就是时间戳
      let finalValue = null

      // 第一优先级：使用 @change 事件传入的 newValue
      if (newValue !== null && newValue !== undefined) {
        if (typeof newValue === 'number' && !isNaN(newValue) && newValue > 0) {
          finalValue = newValue
          console.log(
            '使用 @change 传入的时间戳:',
            finalValue,
            '对应时间:',
            this.formatDateTime(finalValue)
          )
        } else if (typeof newValue === 'string' && newValue.trim()) {
          // 可能是日期字符串格式 "2026-01-11 15:30"
          const parsed = Date.parse(newValue.replace(/-/g, '/'))
          if (!isNaN(parsed) && parsed > 0) {
            finalValue = parsed
            console.log(
              '从字符串解析时间戳:',
              finalValue,
              '对应时间:',
              this.formatDateTime(finalValue)
            )
          }
        }
      }

      // 第二优先级：如果 newValue 无效，尝试使用 v-model 绑定的值
      if (!finalValue) {
        const vModelValue = room.check_in_time
        if (
          typeof vModelValue === 'number' &&
          !isNaN(vModelValue) &&
          vModelValue > 0
        ) {
          finalValue = vModelValue
          console.log(
            '使用 v-model 绑定的值:',
            finalValue,
            '对应时间:',
            this.formatDateTime(finalValue)
          )
        }
      }

      // 最后兜底：使用当前时间 + 系统入住时间
      if (!finalValue) {
        const now = new Date()
        const [hours, minutes] = this.checkInTime.split(':')
        now.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        finalValue = now.getTime()
        console.log(
          '兜底使用当前时间:',
          finalValue,
          '对应时间:',
          this.formatDateTime(finalValue)
        )
      }

      // 确保 v-model 绑定的值与 finalValue 一致
      if (room.check_in_time !== finalValue) {
        this.$set(this.roomOrders[index], 'check_in_time', finalValue)
        console.log(
          '已同步入住时间到 roomOrders:',
          this.formatDateTime(finalValue)
        )
      }

      // 显示更新后的时间
      uni.showToast({
        title: `入住时间已更新: ${this.formatDateTime(finalValue)}`,
        icon: 'none',
        duration: 2000,
      })

      // 如果退房时间早于或等于入住时间，自动调整
      if (
        !room.check_out_time ||
        isNaN(room.check_out_time) ||
        room.check_out_time <= finalValue
      ) {
        const checkInDate = new Date(finalValue)
        const newCheckOutTime = new Date(checkInDate)
        newCheckOutTime.setDate(newCheckOutTime.getDate() + 1)
        const [outHours, outMinutes] = this.checkOutTime.split(':')
        newCheckOutTime.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)
        this.$set(
          this.roomOrders[index],
          'check_out_time',
          newCheckOutTime.getTime()
        )
        console.log('自动调整退房时间:', this.formatDateTime(newCheckOutTime))
      }

      // 重新初始化每日价格
      this.initDailyPrices(this.roomOrders[index])
      this.$forceUpdate()
    },

    // 退房时间变更后的处理（v-model 已自动更新值）
    onCheckOutTimeChanged(newValue, index) {
      console.log('=== 退房时间已变更 ===')
      console.log('新值:', newValue, '类型:', typeof newValue, '索引:', index)
      console.log(
        '当前 room.check_out_time:',
        this.roomOrders[index].check_out_time
      )

      const room = this.roomOrders[index]
      if (!room) return

      // 【修复】优先使用 @change 事件传入的 newValue，这才是用户选择的值
      // uni-datetime-picker 在 return-type="timestamp" 时，@change 返回的就是时间戳
      let finalValue = null

      // 第一优先级：使用 @change 事件传入的 newValue
      if (newValue !== null && newValue !== undefined) {
        if (typeof newValue === 'number' && !isNaN(newValue) && newValue > 0) {
          finalValue = newValue
          console.log(
            '使用 @change 传入的时间戳:',
            finalValue,
            '对应时间:',
            this.formatDateTime(finalValue)
          )
        } else if (typeof newValue === 'string' && newValue.trim()) {
          // 可能是日期字符串格式 "2026-01-11 15:30"
          const parsed = Date.parse(newValue.replace(/-/g, '/'))
          if (!isNaN(parsed) && parsed > 0) {
            finalValue = parsed
            console.log(
              '从字符串解析时间戳:',
              finalValue,
              '对应时间:',
              this.formatDateTime(finalValue)
            )
          }
        }
      }

      // 第二优先级：如果 newValue 无效，尝试使用 v-model 绑定的值
      if (!finalValue) {
        const vModelValue = room.check_out_time
        if (
          typeof vModelValue === 'number' &&
          !isNaN(vModelValue) &&
          vModelValue > 0
        ) {
          finalValue = vModelValue
          console.log(
            '使用 v-model 绑定的值:',
            finalValue,
            '对应时间:',
            this.formatDateTime(finalValue)
          )
        }
      }

      // 最后兜底：使用入住时间+1天 + 系统退房时间
      if (!finalValue) {
        const checkInTime = room.check_in_time || Date.now()
        const checkOutDate = new Date(checkInTime)
        checkOutDate.setDate(checkOutDate.getDate() + 1)
        const [outHours, outMinutes] = this.checkOutTime.split(':')
        checkOutDate.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)
        finalValue = checkOutDate.getTime()
        console.log(
          '兜底使用入住时间+1天:',
          finalValue,
          '对应时间:',
          this.formatDateTime(finalValue)
        )
      }

      // 确保 v-model 绑定的值与 finalValue 一致
      if (room.check_out_time !== finalValue) {
        this.$set(this.roomOrders[index], 'check_out_time', finalValue)
        console.log(
          '已同步退房时间到 roomOrders:',
          this.formatDateTime(finalValue)
        )
      }

      // 显示更新后的时间
      uni.showToast({
        title: `退房时间已更新: ${this.formatDateTime(finalValue)}`,
        icon: 'none',
        duration: 2000,
      })

      // 验证退房时间必须晚于入住时间
      const checkInTime = room.check_in_time || 0
      if (finalValue <= checkInTime) {
        uni.showToast({
          title: '退房时间必须晚于入住时间',
          icon: 'none',
        })
        // 自动调整为入住日期的第二天
        const checkInDate = new Date(checkInTime)
        const adjustedDate = new Date(checkInDate)
        adjustedDate.setDate(adjustedDate.getDate() + 1)
        const [outHours, outMinutes] = this.checkOutTime.split(':')
        adjustedDate.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)
        this.$set(
          this.roomOrders[index],
          'check_out_time',
          adjustedDate.getTime()
        )
        return
      }

      // 重新初始化每日价格
      this.initDailyPrices(this.roomOrders[index])
      this.$forceUpdate()
    },

    // 修改入住时间处理方法
    async handleCheckInDateChange(timestamp, index) {
      console.log('=== 入住时间处理方法被调用 ===')
      console.log('入住时间变更 - 原始参数:', {
        timestamp,
        index,
        type: typeof timestamp,
      })

      // 添加详细的调试信息
      const debugTime = new Date(timestamp)
      console.log('传入时间戳对应的时间:', debugTime.toString())
      console.log('格式化后:', this.formatDateTime(debugTime))

      // 弹出显示传入的原始时间
      uni.showToast({
        title: `传入时间: ${this.formatDateTime(debugTime)}`,
        icon: 'none',
        duration: 3000,
      })

      if (!this.roomOrders[index]) {
        console.warn('房间订单不存在:', index)
        return
      }

      // 处理时间戳参数 - 针对uni-datetime-picker的特殊处理
      let timeValue

      // 如果传入的是NaN，尝试从组件的当前值获取
      if (isNaN(timestamp)) {
        console.log('检测到NaN值，尝试从当前房间数据获取时间')
        timeValue = this.roomOrders[index].check_in_time

        // 如果当前值也无效，使用当前时间
        if (!timeValue || isNaN(timeValue)) {
          const now = new Date()
          const [hours, minutes] = this.checkInTime.split(':')
          now.setHours(parseInt(hours), parseInt(minutes), 0, 0)
          timeValue = now.getTime()
          console.log('使用当前时间作为默认值:', timeValue)
        }
      } else if (typeof timestamp === 'string') {
        timeValue = parseInt(timestamp)
      } else if (typeof timestamp === 'number') {
        timeValue = timestamp
      } else if (timestamp && typeof timestamp === 'object') {
        // 处理事件对象或其他对象格式
        if (timestamp.detail && timestamp.detail.value !== undefined) {
          timeValue =
            typeof timestamp.detail.value === 'string'
              ? parseInt(timestamp.detail.value)
              : timestamp.detail.value
        } else if (timestamp.value !== undefined) {
          timeValue =
            typeof timestamp.value === 'string'
              ? parseInt(timestamp.value)
              : timestamp.value
        } else {
          console.error('无法从对象中提取时间值:', timestamp)
          return
        }
      } else {
        console.error('无效的时间戳参数:', timestamp)
        return
      }

      // 验证时间戳是否有效
      if (isNaN(timeValue) || timeValue <= 0) {
        console.error('无效的时间戳值:', timeValue)
        // 尝试使用当前时间作为备用方案
        const now = new Date()
        const [hours, minutes] = this.checkInTime.split(':')
        now.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        timeValue = now.getTime()
        console.log('使用当前时间作为备用方案:', timeValue)
      }

      const selectedDate = new Date(timeValue)

      // 验证日期是否有效
      if (isNaN(selectedDate.getTime())) {
        console.error('无效的日期对象:', selectedDate)
        return
      }

      console.log('处理后的选择日期:', selectedDate)

      // 弹出显示选择的日期值
      uni.showToast({
        title: `入住日期: ${this.formatDateTime(selectedDate)}`,
        icon: 'none',
        duration: 2000,
      })

      // 直接使用用户选择的时间，不再强制覆盖时分秒
      const newCheckInTime = selectedDate.getTime()
      console.log('新的入住时间戳:', newCheckInTime)

      // 使用 $set 确保响应式更新
      this.$set(this.roomOrders[index], 'check_in_time', newCheckInTime)

      // 只有在退房时间未设置或早于入住时间时，才自动设置退房时间为第二天
      const currentCheckOutTime = this.roomOrders[index].check_out_time
      const shouldAutoSetCheckOut =
        !currentCheckOutTime ||
        isNaN(currentCheckOutTime) ||
        currentCheckOutTime <= newCheckInTime

      if (shouldAutoSetCheckOut) {
        const newCheckOutTime = new Date(selectedDate)
        newCheckOutTime.setDate(newCheckOutTime.getDate() + 1)
        const [outHours, outMinutes] = this.checkOutTime.split(':')
        newCheckOutTime.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)
        this.$set(
          this.roomOrders[index],
          'check_out_time',
          newCheckOutTime.getTime()
        )

        console.log('自动设置的退房时间:', newCheckOutTime)

        uni.showToast({
          title: `已自动设置退房时间: ${this.formatDateTime(newCheckOutTime)}`,
          icon: 'none',
          duration: 2000,
        })
      } else {
        console.log(
          '保持用户已选择的退房时间:',
          this.formatDateTime(currentCheckOutTime)
        )
      }

      // 重新初始化每日价格
      this.initDailyPrices(this.roomOrders[index])

      // 强制更新视图
      this.$forceUpdate()

      console.log('入住时间变更完成:', {
        入住时间: this.formatDateTime(this.roomOrders[index].check_in_time),
        退房时间: this.formatDateTime(this.roomOrders[index].check_out_time),
      })
    },

    // 修改退房时间处理方法
    async handleCheckOutDateChange(timestamp, index) {
      console.log('=== 退房时间处理方法被调用 ===')
      console.log('退房时间变更 - 原始参数:', {
        timestamp,
        index,
        type: typeof timestamp,
      })

      // 添加简单的弹出提示确认方法被调用
      uni.showToast({
        title: '退房时间处理方法被调用',
        icon: 'none',
        duration: 1000,
      })

      if (!this.roomOrders[index]) {
        console.warn('房间订单不存在:', index)
        return
      }

      // 处理时间戳参数 - 针对uni-datetime-picker的特殊处理
      let timeValue

      // 如果传入的是NaN，尝试从组件的当前值获取
      if (isNaN(timestamp)) {
        console.log('检测到NaN值，尝试从当前房间数据获取时间')
        timeValue = this.roomOrders[index].check_out_time

        // 如果当前值也无效，使用明天的时间
        if (!timeValue || isNaN(timeValue)) {
          const tomorrow = new Date()
          tomorrow.setDate(tomorrow.getDate() + 1)
          const [hours, minutes] = this.checkOutTime.split(':')
          tomorrow.setHours(parseInt(hours), parseInt(minutes), 0, 0)
          timeValue = tomorrow.getTime()
          console.log('使用明天时间作为默认值:', timeValue)
        }
      } else if (typeof timestamp === 'string') {
        timeValue = parseInt(timestamp)
      } else if (typeof timestamp === 'number') {
        timeValue = timestamp
      } else if (timestamp && typeof timestamp === 'object') {
        // 处理事件对象或其他对象格式
        if (timestamp.detail && timestamp.detail.value !== undefined) {
          timeValue =
            typeof timestamp.detail.value === 'string'
              ? parseInt(timestamp.detail.value)
              : timestamp.detail.value
        } else if (timestamp.value !== undefined) {
          timeValue =
            typeof timestamp.value === 'string'
              ? parseInt(timestamp.value)
              : timestamp.value
        } else {
          console.error('无法从对象中提取时间值:', timestamp)
          return
        }
      } else {
        console.error('无效的时间戳参数:', timestamp)
        return
      }

      // 验证时间戳是否有效
      if (isNaN(timeValue) || timeValue <= 0) {
        console.error('无效的时间戳值:', timeValue)
        // 尝试使用明天时间作为备用方案
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        const [hours, minutes] = this.checkOutTime.split(':')
        tomorrow.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        timeValue = tomorrow.getTime()
        console.log('使用明天时间作为备用方案:', timeValue)
      }

      const selectedDate = new Date(timeValue)

      // 验证日期是否有效
      if (isNaN(selectedDate.getTime())) {
        console.error('无效的日期对象:', selectedDate)
        return
      }

      console.log('处理后的选择日期:', selectedDate)

      // 弹出显示选择的日期值
      uni.showToast({
        title: `退房日期: ${this.formatDateTime(selectedDate)}`,
        icon: 'none',
        duration: 2000,
      })

      // 直接使用用户选择的时间，不再强制覆盖时分秒

      // 确保退房日期在入住日期之后
      const checkInDate = new Date(this.roomOrders[index].check_in_time)
      const checkInDay = new Date(
        checkInDate.getFullYear(),
        checkInDate.getMonth(),
        checkInDate.getDate()
      )
      const selectedDay = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
      )

      if (selectedDay <= checkInDay) {
        uni.showToast({
          title: '退房日期必须晚于入住日期',
          icon: 'none',
        })
        console.warn('退房日期不能早于或等于入住日期')

        // 自动调整为入住日期的第二天，使用系统默认退房时间
        const adjustedDate = new Date(checkInDate)
        adjustedDate.setDate(adjustedDate.getDate() + 1)
        const [outHours, outMinutes] = this.checkOutTime.split(':')
        adjustedDate.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)

        const adjustedTime = adjustedDate.getTime()
        this.$set(this.roomOrders[index], 'check_out_time', adjustedTime)

        console.log('自动调整退房时间为:', this.formatDateTime(adjustedTime))

        uni.showToast({
          title: `已自动调整为: ${this.formatDateTime(adjustedTime)}`,
          icon: 'none',
          duration: 2000,
        })

        // 强制更新视图
        this.$forceUpdate()

        return
      }

      const newCheckOutTime = selectedDate.getTime()
      console.log('新的退房时间戳:', newCheckOutTime)

      // 使用 $set 确保响应式更新
      this.$set(this.roomOrders[index], 'check_out_time', newCheckOutTime)

      // 重新初始化每日价格
      this.initDailyPrices(this.roomOrders[index])

      // 强制更新视图
      this.$forceUpdate()

      console.log('退房时间变更完成:', {
        入住时间: this.formatDateTime(this.roomOrders[index].check_in_time),
        退房时间: this.formatDateTime(this.roomOrders[index].check_out_time),
      })
    },

    // 获取排序后的每日价格
    getSortedDailyPrices() {
      if (!this.currentRoom || !this.currentRoom.daily_prices) return {}

      // 按日期排序
      const sortedEntries = Object.entries(this.currentRoom.daily_prices).sort(
        ([dateA], [dateB]) => new Date(dateA) - new Date(dateB)
      )

      // 转换回对象格式
      const sortedPrices = {}
      sortedEntries.forEach(([date, price]) => {
        sortedPrices[date] = price
      })

      return sortedPrices
    },

    // 处理住客类型变更
    handleTenantTypeChange() {
      // 重置证件类型
      this.orderForm.card_type = ''
    },

    // 选择标记
    selectLabel(icon) {
      this.orderForm.ord_label = icon
    },

    // 检查房间预订时间冲突
    async checkRoomTimeConflict(
      roomId,
      checkInTime,
      checkOutTime,
      currentOrderId = null
    ) {
      if (!roomId || !checkInTime || !checkOutTime) return false

      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'checkRoomTimeConflict',
            data: {
              room_id: roomId,
              check_in_time: checkInTime,
              check_out_time: checkOutTime,
              current_order_id: currentOrderId, // 如果是编辑订单，需要排除当前订单（中文注释）
            },
          },
        })

        if (result.code === 0) {
          if (result.data.hasConflict) {
            // 有冲突的情况
            const conflictOrders = result.data.conflictOrders || []
            const roomNumber = result.data.roomNumber || `房间ID: ${roomId}`

            let conflictMessage = `房间"${roomNumber}"在选择的时间段内已被预订：\n\n`
            conflictOrders.forEach((order, index) => {
              conflictMessage += `${index + 1}. 日期: ${this.formatDateOnly(
                order.check_in_time
              )} 至 ${this.formatDateOnly(order.check_out_time)}\n`
            })

            uni.showModal({
              title: '时间冲突提示',
              content: conflictMessage,
              showCancel: false,
            })
            return true // 返回true表示有冲突
          }
        } else {
          throw new Error(result.message || '检查房间时间冲突失败')
        }

        return false // 返回false表示无冲突
      } catch (e) {
        console.error('检查房间时间冲突失败:', e)
        uni.showToast({
          title: '检查房间预订状态失败',
          icon: 'none',
        })
        return true // 发生错误时当作有冲突处理
      }
    },

    // 修改房间选择处理方法
    async handleRoomChange(index, event) {
      const roomId = event.target.value
      const selectedRoom = this.availableRooms.find(
        (room) => room.room_id === roomId
      )

      // 检查时间冲突
      const hasConflict = await this.checkRoomTimeConflict(
        roomId,
        this.roomOrders[index].check_in_time,
        this.roomOrders[index].check_out_time
      )

      if (hasConflict) {
        // 如果有冲突，重置房间选择
        this.roomOrders[index].room_id = ''
        this.roomOrders[index].room_night_price = 0
        return
      }

      if (selectedRoom && this.roomOrders[index]) {
        this.roomOrders[index].room_night_price = selectedRoom.price || 0
      }
    },

    // 添加房间
    addRoom() {
      const lastRoom = this.roomOrders[this.roomOrders.length - 1]
      const now = new Date()
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)

      // 使用最后一个房间的时间，如果没有则使用当前时间
      // 【修复】确保存储的是时间戳而不是 Date 对象
      let checkInTimestamp, checkOutTimestamp
      if (lastRoom) {
        // lastRoom.check_in_time 可能是时间戳或 Date 对象，统一转换为时间戳
        checkInTimestamp =
          typeof lastRoom.check_in_time === 'number'
            ? lastRoom.check_in_time
            : new Date(lastRoom.check_in_time).getTime()
        checkOutTimestamp =
          typeof lastRoom.check_out_time === 'number'
            ? lastRoom.check_out_time
            : new Date(lastRoom.check_out_time).getTime()
      } else {
        checkInTimestamp = now.getTime()
        checkOutTimestamp = tomorrow.getTime()
      }

      this.roomOrders.push({
        room_id: '',
        check_in_time: checkInTimestamp,
        check_out_time: checkOutTimestamp,
        room_night_price: 0,
        daily_prices: {}, // 添加每日价格对象
      })

      // 初始化每日价格
      this.initDailyPrices(this.roomOrders[this.roomOrders.length - 1])
    },

    // 移除房间
    removeRoom(index) {
      if (this.roomOrders.length > 1) {
        this.roomOrders.splice(index, 1)
      }
    },

    // 计算总天数
    calculateTotalDays() {
      let totalDays = 0

      this.roomOrders.forEach((room) => {
        if (room.check_in_time && room.check_out_time) {
          const checkInDate = new Date(room.check_in_time)
          const checkOutDate = new Date(room.check_out_time)

          // 清除时间部分以准确计算天数
          const checkInDay = new Date(
            checkInDate.getFullYear(),
            checkInDate.getMonth(),
            checkInDate.getDate()
          )
          const checkOutDay = new Date(
            checkOutDate.getFullYear(),
            checkOutDate.getMonth(),
            checkOutDate.getDate()
          )

          // 计算间夜数 (离店日期 - 入住日期)
          const days = Math.round(
            (checkOutDay - checkInDay) / (1000 * 60 * 60 * 24)
          )
          totalDays += days
        }
      })

      return totalDays
    },

    // 计算总价格
    calculateTotalPrice() {
      let totalPrice = 0

      this.roomOrders.forEach((room) => {
        if (room.daily_prices) {
          totalPrice += Object.values(room.daily_prices).reduce(
            (sum, price) => sum + (parseFloat(price) || 0),
            0
          )
        }
      })

      return totalPrice.toFixed(2)
    },

    // 格式化日期时间
    formatDateTime(date) {
      if (!date) return ''
      const d = new Date(date)
      if (isNaN(d.getTime())) return ''

      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const hour = String(d.getHours()).padStart(2, '0')
      const minute = String(d.getMinutes()).padStart(2, '0')
      return `${year}-${month}-${day} ${hour}:${minute}`
    },

    // 格式化日期（只显示日期，不显示时间）
    formatDateOnly(date) {
      if (!date) return ''
      const d = new Date(date)
      if (isNaN(d.getTime())) return ''

      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },

    // 提交订单
    async submitOrder() {
      // 基本信息验证
      if (!this.orderForm.tenant_name || !this.orderForm.tenant_name.trim()) {
        uni.showToast({
          title: '请输入客人姓名',
          icon: 'none',
        })
        return
      }

      if (!this.orderForm.tenant_type || !this.orderForm.tenant_type.trim()) {
        uni.showToast({
          title: '请选择住客类型',
          icon: 'none',
        })
        return
      }

      if (!this.orderForm.ord_from || !this.orderForm.ord_from.trim()) {
        uni.showToast({
          title: '请选择客户来源',
          icon: 'none',
        })
        return
      }

      if (!this.orderForm.ord_pay_type || !this.orderForm.ord_pay_type.trim()) {
        uni.showToast({
          title: '请选择支付方式',
          icon: 'none',
        })
        return
      }

      // 房间信息验证
      if (!this.roomOrders || this.roomOrders.length === 0) {
        uni.showToast({
          title: '请至少添加一个房间',
          icon: 'none',
        })
        return
      }

      // 验证每个房间的必填项
      for (let i = 0; i < this.roomOrders.length; i++) {
        const room = this.roomOrders[i]

        if (!room.room_id) {
          uni.showToast({
            title: `请选择第${i + 1}个房间`,
            icon: 'none',
          })
          return
        }

        if (!room.check_in_time) {
          uni.showToast({
            title: `请设置第${i + 1}个房间的入住时间`,
            icon: 'none',
          })
          return
        }

        if (!room.check_out_time) {
          uni.showToast({
            title: `请设置第${i + 1}个房间的离店时间`,
            icon: 'none',
          })
          return
        }

        // 验证入住时间和离店时间的合理性
        if (room.check_out_time <= room.check_in_time) {
          uni.showToast({
            title: `第${i + 1}个房间的离店时间必须晚于入住时间`,
            icon: 'none',
          })
          return
        }

        // 验证间夜价格：要求该房间每个间夜都必须设置价格（中文注释）
        const dailyPrices = room.daily_prices || {}
        const priceDates = Object.keys(dailyPrices)
        // 先检查是否至少有一晚价格（中文注释）
        const totalPrice =
          priceDates.length > 0
            ? priceDates.reduce(
                (sum, d) => sum + (parseFloat(dailyPrices[d]) || 0),
                0
              )
            : 0
        if (totalPrice <= 0) {
          uni.showToast({
            title: `请设置第${i + 1}个房间的间夜价格`,
            icon: 'none',
          })
          return
        }
        // 再逐日检查：只要有任意一天未填写或金额<=0，则不允许提交（中文注释）
        for (let dIndex = 0; dIndex < priceDates.length; dIndex++) {
          const dateKey = priceDates[dIndex]
          const priceVal = parseFloat(dailyPrices[dateKey])
          if (!priceVal || priceVal <= 0) {
            uni.showToast({
              title: `第${i + 1}个房间 ${dateKey} 未设置价格`,
              icon: 'none',
            })
            return
          }
        }
      }

      // 收款信息验证 - 只验证有填写内容的收款记录
      const validPayments = this.paymentOrders.filter(
        (payment) =>
          payment.pay_action || payment.pay_type || payment.pay_amount
      )

      // 验证每个有内容的收款记录的必填项
      for (let i = 0; i < validPayments.length; i++) {
        const payment = validPayments[i]

        // 如果有填写任何一项，则要求所有必填项都填写
        const hasAnyValue =
          payment.pay_action || payment.pay_type || payment.pay_amount

        if (hasAnyValue) {
          if (!payment.pay_action) {
            uni.showToast({
              title: `请选择第${i + 1}条收款记录的款项类别`,
              icon: 'none',
            })
            return
          }

          if (!payment.pay_type) {
            uni.showToast({
              title: `请选择第${i + 1}条收款记录的付款方式`,
              icon: 'none',
            })
            return
          }

          if (!payment.pay_amount || parseFloat(payment.pay_amount) <= 0) {
            uni.showToast({
              title: `请输入第${i + 1}条收款记录的金额`,
              icon: 'none',
            })
            return
          }
        }
      }

      // 注意：允许没有任何收款记录的情况

      try {
        this.isPageLoading = true
        this.loadingText = '正在检查日期冲突...'

        // 1. 首先检查用户输入的房间订单内部是否有时间冲突
        this.loadingText = '正在检查内部日期冲突...'
        console.log('=== 开始检查用户输入的内部时间冲突 ===')

        const internalConflicts = this.checkInternalRoomConflicts()
        if (internalConflicts.length > 0) {
          // 生成冲突详情
          let conflictMessage = '发现以下房间存在时间重叠，请修改：\n\n'
          internalConflicts.forEach((conflict, index) => {
            conflictMessage += `${index + 1}. 房间${conflict.roomNumber}:\n`
            conflictMessage += `   订单A: ${conflict.order1.check_in_str} 至 ${conflict.order1.check_out_str}\n`
            conflictMessage += `   订单B: ${conflict.order2.check_in_str} 至 ${conflict.order2.check_out_str}\n`
            conflictMessage += `   重叠类型: ${conflict.overlapType}\n\n`
          })

          console.error('发现内部时间冲突:', internalConflicts)

          // 先关闭加载提示，确保弹窗能显示在最上层
          this.isPageLoading = false

          // 延迟显示弹窗，确保加载层已完全消失
          this.$nextTick(() => {
            setTimeout(() => {
              uni.showModal({
                title: '日期重叠错误',
                content: conflictMessage,
                showCancel: false,
                confirmText: '我知道了',
              })
            }, 100)
          })
          return
        }

        console.log('✅ 内部时间冲突检查通过')

        // 2. 检查与数据库中已存在订单的时间冲突
        this.loadingText = '正在检查与已有订单的冲突...'

        // 1. 检查房间时间冲突
        for (const room of this.roomOrders) {
          const hasConflict = await this.checkRoomTimeConflict(
            room.room_id,
            room.check_in_time,
            room.check_out_time
          )

          if (hasConflict) {
            // 先关闭加载提示
            this.isPageLoading = false
            // 延迟返回，确保弹窗已显示
            await new Promise((resolve) => setTimeout(resolve, 100))
            return
          }
        }

        this.loadingText = '正在分析日期连续性...'

        // 2. 分析日期连续性并自动分组（这不是验证步骤，而是数据处理步骤）
        console.log('=== 前端开始调用日期连续性分析 ===')
        console.log(
          '发送给云函数的roomOrders:',
          this.roomOrders.map((room) => ({
            room_id: room.room_id,
            check_in_time: room.check_in_time,
            check_out_time: room.check_out_time,
            check_in_str: this.formatDateTime(room.check_in_time),
            check_out_str: this.formatDateTime(room.check_out_time),
          }))
        )

        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'checkDateContinuity',
            roomOrders: this.roomOrders,
          },
        })

        console.log('云函数返回的原始结果:', result)

        if (result.code !== 0) {
          console.error('日期连续性分析失败:', result)
          this.isPageLoading = false
          uni.showToast({
            title: result.message || '分析日期连续性失败',
            icon: 'none',
          })
          return
        }

        const groupedOrders = result.data.groupedOrders
        console.log('=== 前端接收到日期连续性分析结果 ===')
        console.log('groupedOrders数组长度:', groupedOrders.length)
        console.log(
          'groupedOrders详细内容:',
          groupedOrders.map((group, index) => ({
            组号: index + 1,
            类型: group.type,
            房间数: group.rooms.length,
            房间详情: group.rooms.map((room) => ({
              room_id: room.room_id,
              check_in_time: room.check_in_time,
              check_out_time: room.check_out_time,
              check_in_str: this.formatDateTime(room.check_in_time),
              check_out_str: this.formatDateTime(room.check_out_time),
            })),
          }))
        )

        // 3. 检查分组结果（这个判断是合理的，确保有数据可处理）
        if (groupedOrders.length === 0) {
          console.error('没有有效的房间订单数据')
          this.isPageLoading = false
          uni.showToast({
            title: '没有有效的房间订单数据',
            icon: 'none',
          })
          return
        }

        this.loadingText = '正在提交订单...'

        // 5. 准备收款记录数据（只保存有效的收款记录，允许无收款记录）
        const paymentOrders =
          validPayments.length > 0
            ? validPayments.map((payment) => ({
                pay_action: payment.pay_action,
                pay_type: payment.pay_type,
                pay_amount: parseFloat(payment.pay_amount),
                pay_remark: payment.pay_remark || '',
                operator_id: this.operaterInfo.operater_id, // 创建收款记录的操作员ID（中文注释）
              }))
            : []

        // 6. 准备基础订单数据
        const totalPrice = parseFloat(this.calculateTotalPrice()) || 0 // 计算总价（中文注释）
        const baseOrderData = {
          tenant_name: this.orderForm.tenant_name,
          tenant_type: this.orderForm.tenant_type,
          card_type: this.orderForm.card_type || '',
          card_no: this.orderForm.card_no || '',
          phone_no: this.orderForm.phone, // 数据库字段是phone_no
          ord_from: this.orderForm.ord_from,
          ord_pay_type: this.orderForm.ord_pay_type,
          ord_label: this.orderForm.ord_label || '',
          remark: this.orderForm.remark || '',
          companion_info: this.normalizeCompanionInput(this.orderForm.companion_info || ''),
          total_price: totalPrice, // 添加总价字段（中文注释）
          hotel_id: this.hotelInfo.hotel_id,
          operator_id: this.operaterInfo.operater_id, // 创建订单的操作员ID（中文注释）
        }

        // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
        let account_type, account_id
        try {
          const accountIdentity = getOrderAccountIdentity(
            this.operaterInfo && this.operaterInfo.operater_id
          )
          account_type = accountIdentity.account_type
          account_id = accountIdentity.account_id
        } catch (e) {
          console.error('[new-order] 获取账号身份失败:', e.message)
          this.isPageLoading = false
          uni.showModal({
            title: '会话异常',
            content: e.message || '会话异常，请重新登录',
            showCancel: false,
            confirmText: '重新登录',
            success: () => {
              uni.redirectTo({
                url: '/pages/fangtai/login',
              })
            },
          })
          return
        }

        // 7. 准备分组房间订单数据
        const processedGroupedOrders = groupedOrders.map((group, index) => ({
          ...group,
          rooms: group.rooms.map((room) => ({
            room_id: room.room_id,
            check_in_time: room.check_in_time,
            check_in_time_str: this.formatDateTime(room.check_in_time),
            check_out_time: room.check_out_time,
            check_out_time_str: this.formatDateTime(room.check_out_time),
            room_night_price: parseFloat(room.room_night_price) || 0,
            daily_prices: room.daily_prices || {}, // JSON格式的每日价格明细
            room_status: '已预订',
          })),
        }))

        console.log('=== 准备调用批量创建订单云函数 ===')
        console.log('基础订单数据:', baseOrderData)
        console.log(
          '分组订单数据:',
          processedGroupedOrders.map((group, index) => ({
            组号: index + 1,
            类型: group.type,
            房间数: group.rooms.length,
            房间详情: group.rooms.map((room) => ({
              room_id: room.room_id,
              check_in: room.check_in_time_str,
              check_out: room.check_out_time_str,
              daily_prices: room.daily_prices,
            })),
          }))
        )
        console.log('收款记录:', paymentOrders)

        // 8. 根据用户选择决定创建方式（中文注释）
        let batchResult
        if (
          this.orderForm &&
          this.orderForm.combineRoomsToSingleOrder === true
        ) {
          // 选择一单多房（中文注释）
          // 将所有房间合并为一个订单（中文注释）
          const mergedRooms = processedGroupedOrders.reduce(
            (acc, g) => acc.concat(g.rooms),
            []
          ) // 合并所有组的房间（中文注释）
          batchResult = await uniCloud.callFunction({
            // 调用合并后云函数（中文注释）
            name: 'fangtai-manage',
            data: {
              action: 'createSingleOrder', // 单订单创建（中文注释）
              baseOrderData,
              rooms: mergedRooms,
              paymentOrders,
              operater_id: this.operaterInfo.operater_id,
              account_type,
              account_id,
            },
          })
        } else {
          // 维持原批量多单创建逻辑（中文注释）
          batchResult = await uniCloud.callFunction({
            name: 'fangtai-manage',
            data: {
              action: 'createBatchOrders',
              baseOrderData,
              groupedOrders: processedGroupedOrders,
              paymentOrders,
              operater_id: this.operaterInfo.operater_id,
              account_type,
              account_id,
            },
          })
        }

        console.log('批量创建订单结果:', batchResult)
        // 新增：若返回冲突调试信息，直接在控制台详细打印（中文注释）
        try {
          const debug =
            batchResult &&
            batchResult.result &&
            batchResult.result.data &&
            batchResult.result.data.debug_conflicts
          if (debug && Array.isArray(debug) && debug.length > 0) {
            console.warn('[DebugConflicts] 后端返回的冲突明细:', debug)
          }
        } catch (e) {}

        if (batchResult.result && batchResult.result.code === 0) {
          // 所有订单创建成功（中文注释）
          const resultData = batchResult.result.data || {} // 结果数据（中文注释）

          this.isPageLoading = false // 结束加载（中文注释）
          uni.showToast({
            // 成功提示（中文注释）
            title: `成功创建${resultData.order_count || ''}个订单`,
            icon: 'success',
            duration: 1500,
          })

          console.log('批量订单创建成功:', {
            // 调试输出（中文注释）
            订单数量: resultData.order_count || 0,
            房间数量: resultData.room_count || 0,
            收款记录数量: resultData.payment_count || 0,
            订单ID列表: resultData.created_orders || [],
          })

          // 创建成功后：弹窗模式触发事件，否则页面返回（中文注释）
          setTimeout(() => {
            // 延迟以便提示展示（中文注释）
            if (this.isModal) {
              // 弹窗模式（中文注释）
              const start =
                this.dateRangeParams.startDate ||
                (this.roomOrders[0]
                  ? this.formatDateTime(this.roomOrders[0].check_in_time).split(
                      ' '
                    )[0]
                  : '') // 起始（中文注释）
              const end =
                this.dateRangeParams.endDate ||
                (this.roomOrders[0]
                  ? this.formatDateTime(
                      this.roomOrders[0].check_out_time
                    ).split(' ')[0]
                  : '') // 结束（中文注释）
              console.log(
                '[new-order] 弹窗模式订单创建成功，准备触发success事件:',
                { startDate: start, endDate: end, isModal: this.isModal }
              ) // 调试日志（中文注释）
              this.$emit('success', { startDate: start, endDate: end }) // 通知父级刷新（中文注释）
              console.log('[new-order] success事件已触发') // 调试日志（中文注释）
            } else {
              // 页面模式（中文注释）
              console.log('[new-order] 页面模式订单创建成功，准备返回上一页') // 调试日志（中文注释）
              this.navigateBackWithDateRange() // 原逻辑返回（中文注释）
            }
          }, 1500)
        } else {
          // 订单创建失败
          this.isPageLoading = false
          const errorMessage = batchResult.result?.message || '创建订单失败'
          // 新增：弹窗里追加第一条冲突明细，帮助快速定位（中文注释）
          let extra = ''
          try {
            const debug =
              batchResult &&
              batchResult.result &&
              batchResult.result.data &&
              batchResult.result.data.debug_conflicts
            if (debug && debug.length > 0) {
              const f = debug[0]
              extra =
                `\n\n冲突明细示例：房间明细 ${
                  f.ord_room_id || ''
                }（is_assigned=${f.is_assigned}）\n` +
                `${f.check_in_time_str || ''} ~ ${f.check_out_time_str || ''}`
            }
          } catch (e) {}

          console.error('批量创建订单失败:', errorMessage)

          uni.showModal({
            title: '订单创建失败',
            content: errorMessage + '\n\n请检查房间预订状态后重新提交' + extra,
            showCancel: false,
            confirmText: '我知道了',
          })

          // 如果是时间冲突错误，停留在当前页面让用户重新选择
          return
        }
      } catch (e) {
        this.isPageLoading = false
        console.error('创建订单失败:', e)
        uni.showToast({
          title: '创建失败',
          icon: 'none',
        })
      }
    },

    // 检测同一个房间的多个不连贯日期记录，并分组
    groupRoomOrdersByDateContinuity() {
      // 按房间ID分组
      const roomGroups = {}

      this.roomOrders.forEach((room) => {
        if (!roomGroups[room.room_id]) {
          roomGroups[room.room_id] = []
        }
        roomGroups[room.room_id].push(room)
      })

      console.log('按房间ID分组的结果:', roomGroups)

      // 处理每个房间的分组
      const groupedOrders = []

      Object.entries(roomGroups).forEach(([roomId, rooms]) => {
        console.log(`处理房间 ${roomId}，共 ${rooms.length} 个记录:`, rooms)

        if (rooms.length === 1) {
          // 单个房间记录，直接添加
          groupedOrders.push({
            rooms: rooms,
            type: 'single',
          })
          console.log(`房间 ${roomId} 只有1个记录，直接添加`)
        } else {
          // 多个房间记录，需要检查日期连续性
          const sortedRooms = rooms.sort(
            (a, b) => new Date(a.check_in_time) - new Date(b.check_in_time)
          )
          console.log(
            `房间 ${roomId} 排序后的记录:`,
            sortedRooms.map((room) => ({
              check_in: this.formatDateTime(room.check_in_time),
              check_out: this.formatDateTime(room.check_out_time),
            }))
          )

          // 将连续的日期分组
          const dateGroups = []
          let currentGroup = [sortedRooms[0]]

          for (let i = 1; i < sortedRooms.length; i++) {
            const currentRoom = sortedRooms[i]
            const previousRoom = sortedRooms[i - 1]

            // 检查日期是否连续
            const currentCheckIn = new Date(currentRoom.check_in_time)
            const previousCheckOut = new Date(previousRoom.check_out_time)

            // 清除时间部分，只比较日期
            const currentCheckInDay = new Date(
              currentCheckIn.getFullYear(),
              currentCheckIn.getMonth(),
              currentCheckIn.getDate()
            )
            const previousCheckOutDay = new Date(
              previousCheckOut.getFullYear(),
              previousCheckOut.getMonth(),
              previousCheckOut.getDate()
            )

            // 计算日期差
            const timeDiff =
              currentCheckInDay.getTime() - previousCheckOutDay.getTime()
            const dayDiff = Math.round(timeDiff / (1000 * 60 * 60 * 24))

            console.log(`房间 ${roomId} 日期连续性检查:`, {
              前一个房间退房日期: previousCheckOutDay
                .toISOString()
                .split('T')[0],
              当前房间入住日期: currentCheckInDay.toISOString().split('T')[0],
              日期差: dayDiff,
              时间差毫秒: timeDiff,
            })

            // 如果日期差为0（同一天）或1（连续），则认为是连续的
            // 注意：6月1-3日离店，6月3-6日入住，这样是连续的（3日离店，3日入住）
            if (dayDiff <= 1) {
              // 日期连续，归为同一组
              currentGroup.push(currentRoom)
              console.log(`房间 ${roomId} 日期连续，添加到当前组`)
            } else {
              // 日期不连续，结束当前组，开始新组
              console.log(
                `房间 ${roomId} 日期不连续（间隔${dayDiff}天），结束当前组，开始新组`
              )
              dateGroups.push([...currentGroup])
              currentGroup = [currentRoom]
            }
          }

          // 添加最后一组
          if (currentGroup.length > 0) {
            dateGroups.push(currentGroup)
          }

          console.log(
            `房间 ${roomId} 最终分组结果:`,
            dateGroups.map((group) =>
              group.map((room) => ({
                check_in: this.formatDateTime(room.check_in_time),
                check_out: this.formatDateTime(room.check_out_time),
              }))
            )
          )

          // 为每个日期组创建独立的订单组
          dateGroups.forEach((group) => {
            groupedOrders.push({
              rooms: group,
              type: 'continuous',
            })
          })
        }
      })

      console.log(
        '最终分组结果:',
        groupedOrders.map((group) => ({
          type: group.type,
          rooms: group.rooms.map((room) => ({
            room_id: room.room_id,
            check_in: this.formatDateTime(room.check_in_time),
            check_out: this.formatDateTime(room.check_out_time),
          })),
        }))
      )

      return groupedOrders
    },

    // 打开 OCR 预览弹窗
    openOcrPreview() {
      this.showOcrPreview = true
      this.$nextTick(() => {
        try {
          this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.open()
        } catch (e) {
          console.error('打开OCR预览弹窗失败:', e)
        }
      })
    },

    // 关闭 OCR 预览弹窗
    closeOcrPreview() {
      this.showOcrPreview = false
      try {
        this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.close()
      } catch (e) {}
    },

    // OCR 识别成功回调
    handleOcrSuccess(ocrData) {
      console.log('OCR识别成功，接收数据:', ocrData)
      console.log(
        '[OCR Debug] 原始 rooms 数据:',
        JSON.stringify(ocrData.rooms, null, 2)
      )

      // 填充基本信息
      if (ocrData.tenant_name) {
        this.orderForm.tenant_name = ocrData.tenant_name
      }
      if (ocrData.phone_no) {
        this.orderForm.phone = ocrData.phone_no
      }
      if (ocrData.ord_from) {
        this.orderForm.ord_from = ocrData.ord_from
      }
      if (ocrData.ord_pay_type) {
        this.orderForm.ord_pay_type = ocrData.ord_pay_type
      }

      // 检查是否为全额预付，如果是则标记需要自动生成收款记录
      const isFullPrepaid = ocrData.ord_pay_type === '全额预付'
      console.log('是否全额预付:', isFullPrepaid)

      // 填充房间信息
      if (ocrData.rooms && ocrData.rooms.length > 0) {
        this.roomOrders = ocrData.rooms.map((room, roomIndex) => {
          console.log(`[OCR Debug] 处理房间 ${roomIndex}:`, room)
          console.log(
            `[OCR Debug] 原始 check_in_date: "${
              room.check_in_date
            }", 类型: ${typeof room.check_in_date}`
          )
          console.log(
            `[OCR Debug] 原始 check_out_date: "${
              room.check_out_date
            }", 类型: ${typeof room.check_out_date}`
          )

          // 处理入住时间
          let checkInTime = new Date()
          if (room.check_in_date) {
            // 如果有日期字符串，解析它（使用更可靠的方式）
            const dateStr = String(room.check_in_date).trim()
            console.log(
              '[OCR] 解析入住日期字符串:',
              dateStr,
              '长度:',
              dateStr.length
            )
            const [hours, minutes] = this.checkInTime.split(':')

            // 使用手动解析避免时区问题：YYYY-MM-DD 格式
            const dateParts = dateStr.split('-')
            console.log('[OCR] 日期分割结果:', dateParts)

            if (dateParts.length === 3) {
              const year = parseInt(dateParts[0])
              const month = parseInt(dateParts[1]) - 1 // 月份从0开始
              const day = parseInt(dateParts[2])
              console.log(
                `[OCR] 解析结果: year=${year}, month=${month}(原始${dateParts[1]}), day=${day}`
              )

              if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                checkInTime = new Date(
                  year,
                  month,
                  day,
                  parseInt(hours),
                  parseInt(minutes),
                  0,
                  0
                )
                console.log(
                  '[OCR] 解析后的入住时间:',
                  checkInTime.toString(),
                  '时间戳:',
                  checkInTime.getTime(),
                  '格式化:',
                  this.formatDateTime(checkInTime)
                )
              } else {
                console.error('[OCR] 日期解析失败，部分值为NaN')
              }
            } else {
              console.warn(
                '[OCR] 日期格式不是 YYYY-MM-DD，尝试直接解析:',
                dateStr
              )
              // 如果格式不对，尝试直接解析
              checkInTime = new Date(dateStr)
              checkInTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
              console.log('[OCR] 使用默认解析入住时间:', checkInTime.toString())
            }
          }

          // 处理离店时间
          let checkOutTime = new Date()
          checkOutTime.setDate(checkOutTime.getDate() + 1)
          if (room.check_out_date) {
            // 如果有日期字符串，解析它（使用更可靠的方式）
            const dateStr = String(room.check_out_date).trim()
            console.log(
              '[OCR] 解析离店日期字符串:',
              dateStr,
              '长度:',
              dateStr.length
            )
            const [hours, minutes] = this.checkOutTime.split(':')

            // 使用手动解析避免时区问题：YYYY-MM-DD 格式
            const dateParts = dateStr.split('-')
            console.log('[OCR] 日期分割结果:', dateParts)

            if (dateParts.length === 3) {
              const year = parseInt(dateParts[0])
              const month = parseInt(dateParts[1]) - 1 // 月份从0开始
              const day = parseInt(dateParts[2])
              console.log(
                `[OCR] 解析结果: year=${year}, month=${month}(原始${dateParts[1]}), day=${day}`
              )

              if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                checkOutTime = new Date(
                  year,
                  month,
                  day,
                  parseInt(hours),
                  parseInt(minutes),
                  0,
                  0
                )
                console.log(
                  '[OCR] 解析后的离店时间:',
                  checkOutTime.toString(),
                  '时间戳:',
                  checkOutTime.getTime(),
                  '格式化:',
                  this.formatDateTime(checkOutTime)
                )
              } else {
                console.error('[OCR] 日期解析失败，部分值为NaN')
              }
            } else {
              console.warn(
                '[OCR] 日期格式不是 YYYY-MM-DD，尝试直接解析:',
                dateStr
              )
              // 如果格式不对，尝试直接解析
              checkOutTime = new Date(dateStr)
              checkOutTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
              console.log(
                '[OCR] 使用默认解析离店时间:',
                checkOutTime.toString()
              )
            }
          }

          // 如果有 room_id，从 availableRooms 中查找对应的房间信息
          let roomNumber = room.room_number || ''
          let roomNightPrice = room.room_night_price || 0

          if (
            room.room_id &&
            this.availableRooms &&
            this.availableRooms.length > 0
          ) {
            const foundRoom = this.availableRooms.find(
              (r) => r.room_id === room.room_id
            )
            if (foundRoom) {
              roomNumber = foundRoom.room_number
              roomNightPrice = foundRoom.price || 0
              console.log(
                '✅ [OCR] 自动选择房间:',
                foundRoom.room_number,
                '价格:',
                roomNightPrice
              )
            }
          }

          return {
            room_id: room.room_id || '',
            room_number: roomNumber,
            check_in_time: checkInTime.getTime(),
            check_out_time: checkOutTime.getTime(),
            room_night_price: roomNightPrice,
            daily_prices: room.daily_prices || {},
            estimated_dates: room.estimated_dates || [], // 保存估算的日期列表
          }
        })

        console.log('填充后的房间订单:', this.roomOrders)

        // 初始化每日价格
        this.roomOrders.forEach((room) => {
          this.initDailyPrices(room)
        })

        // 如果是全额预付，自动生成收款记录
        if (isFullPrepaid) {
          this.autoGeneratePaymentRecord(ocrData)
        }
      }

      // 关闭弹窗
      this.closeOcrPreview()

      uni.showToast({
        title: 'OCR识别完成，请核对信息',
        icon: 'success',
        duration: 2000,
      })
    },

    // 自动生成全额预付收款记录
    autoGeneratePaymentRecord(ocrData) {
      console.log('开始自动生成全额预付收款记录')

      // 1. 计算订单总金额（从所有房间的每日价格累加）
      let totalAmount = 0
      if (ocrData.rooms && ocrData.rooms.length > 0) {
        ocrData.rooms.forEach((room) => {
          if (room.daily_prices) {
            Object.values(room.daily_prices).forEach((price) => {
              totalAmount += parseFloat(price) || 0
            })
          }
        })
      }

      console.log('计算的订单总金额:', totalAmount)

      // 2. 根据 ord_from 映射付款方式
      const payTypeMapping = {
        携程: '携程代收',
        去哪儿网: '去哪儿网代收',
        飞猪: '飞猪代收',
        美团: '美团代收',
        艺龙: '艺龙代收',
        同城: '同城',
        途家: '途家代收',
        大众点评: '大众点评',
        booking: 'booking',
        小猪短租: '小猪短租',
        美团酒店: '美团代收',
        智行: '智行',
      }

      const payType = payTypeMapping[ocrData.ord_from] || '其他'
      console.log('映射的付款方式:', payType)

      // 3. 替换第一个空的收款记录
      if (this.paymentOrders && this.paymentOrders.length > 0) {
        this.paymentOrders[0] = {
          pay_action: '收款',
          pay_type: payType,
          pay_amount: totalAmount.toFixed(2),
          pay_remark: '全额预付自动生成',
        }

        console.log('✅ 已自动生成收款记录:', this.paymentOrders[0])

        uni.showToast({
          title: '已自动生成全额预付收款记录',
          icon: 'success',
          duration: 2000,
        })
      }
    },

    // 返回上一页/关闭弹窗（中文注释）
    goBack() {
      // 处理返回（中文注释）
      if (this.isModal) {
        // 弹窗模式（中文注释）
        this.$emit('close') // 通知父组件关闭（中文注释）
      } else {
        // 页面模式（中文注释）
        this.navigateBackWithDateRange() // 原跳转返回（中文注释）
      }
    },

    // 携带日期范围参数返回上一页
    navigateBackWithDateRange() {
      if (this.dateRangeParams.startDate && this.dateRangeParams.endDate) {
        console.log('返回上一页并携带日期范围参数:', this.dateRangeParams)

        uni.redirectTo({
          url: `/pages/fangtai/index?startDate=${this.dateRangeParams.startDate}&endDate=${this.dateRangeParams.endDate}`,
        })
      } else {
        console.log('没有日期范围参数，直接返回上一页')
        uni.navigateBack({
          delta: 1,
        })
      }
    },

    // 切换价格下拉菜单
    togglePriceDropdown(index) {
      console.log('点击价格输入框', index)

      if (this.currentRoomIndex === index && this.showPriceDropdown) {
        this.hidePriceDropdown()
      } else {
        // 检查房间是否有入住和离店时间
        const room = this.roomOrders[index]
        if (!room.check_in_time || !room.check_out_time) {
          uni.showToast({
            title: '请先设置入住时间和离店时间',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        // 验证时间的合理性
        const checkInDate = new Date(room.check_in_time)
        const checkOutDate = new Date(room.check_out_time)
        if (checkOutDate <= checkInDate) {
          uni.showToast({
            title: '离店时间必须晚于入住时间',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        this.showPriceDropdown = true
        this.currentRoomIndex = index
        this.currentRoom = JSON.parse(JSON.stringify(this.roomOrders[index])) // 深拷贝

        // 重新计算间夜数并初始化价格
        this.initDailyPrices(this.currentRoom)

        // 计算间夜数用于显示
        const checkInDay = new Date(
          checkInDate.getFullYear(),
          checkInDate.getMonth(),
          checkInDate.getDate()
        )
        const checkOutDay = new Date(
          checkOutDate.getFullYear(),
          checkOutDate.getMonth(),
          checkOutDate.getDate()
        )
        const nightCount = Math.round(
          (checkOutDay - checkInDay) / (1000 * 60 * 60 * 24)
        )

        console.log('显示价格下拉菜单', {
          显示状态: this.showPriceDropdown,
          房间索引: this.currentRoomIndex,
          间夜数: nightCount,
          入住时间: this.formatDateTime(room.check_in_time),
          离店时间: this.formatDateTime(room.check_out_time),
        })

        console.log(
          '房间价格数据:',
          Object.keys(this.currentRoom.daily_prices).map((date) => {
            return {
              日期: date,
              格式化日期: this.formatDateWithWeekday(date),
              价格: this.currentRoom.daily_prices[date],
            }
          })
        )

        // 显示间夜数提示
        uni.showToast({
          title: `共 ${nightCount} 个间夜`,
          icon: 'none',
          duration: 1500,
        })
      }
    },

    // 隐藏价格下拉菜单
    hidePriceDropdown() {
      console.log('隐藏价格下拉菜单')
      this.showPriceDropdown = false
      setTimeout(() => {
        this.currentRoom = null
        this.currentRoomIndex = -1
      }, 100)
    },

    // 确认价格设置
    confirmPrice() {
      if (this.currentRoomIndex < 0 || !this.currentRoom) return

      // 将编辑后的价格数据应用到实际房间
      this.roomOrders[this.currentRoomIndex].daily_prices = JSON.parse(
        JSON.stringify(this.currentRoom.daily_prices)
      )

      // 计算总价格并赋值给房间价格
      const totalPrice = Object.values(this.currentRoom.daily_prices).reduce(
        (sum, price) => sum + (parseFloat(price) || 0),
        0
      )

      // 将总计价格赋值给房间的room_night_price（保持数据一致性）
      this.roomOrders[this.currentRoomIndex].room_night_price = totalPrice

      console.log('确认价格设置:', {
        房间索引: this.currentRoomIndex,
        每日价格明细: this.currentRoom.daily_prices,
        总价格: totalPrice,
        数据一致性检查: {
          daily_prices: this.roomOrders[this.currentRoomIndex].daily_prices,
          room_night_price:
            this.roomOrders[this.currentRoomIndex].room_night_price,
        },
      })

      this.hidePriceDropdown()
    },

    // 检查房间是否有不同的每日价格
    hasDifferentPrices(index) {
      const room = this.roomOrders[index]
      if (!room || !room.daily_prices) return false

      const prices = Object.values(room.daily_prices)
      if (prices.length <= 1) return false

      const firstPrice = parseFloat(prices[0])
      return prices.some((price) => parseFloat(price) !== firstPrice)
    },

    // 检查某个日期是否是估算的价格
    isEstimatedDate(date) {
      if (!this.currentRoom || !this.currentRoom.estimated_dates) {
        return false
      }
      return this.currentRoom.estimated_dates.includes(date)
    },

    // 计算单个房间的总价
    calculateRoomTotalPrice(room) {
      if (!room || !room.daily_prices) return '0.00'
      const total = Object.values(room.daily_prices).reduce(
        (sum, price) => sum + (parseFloat(price) || 0),
        0
      )
      return total.toFixed(2)
    },

    // 更新总价格
    updateTotalPrice() {
      if (!this.currentRoom || !this.currentRoom.daily_prices) {
        return
      }

      // 实时计算当前房间的总价格
      const totalPrice = Object.values(this.currentRoom.daily_prices).reduce(
        (sum, price) => {
          const numPrice = parseFloat(price) || 0
          return sum + numPrice
        },
        0
      )

      console.log('实时计算总价格:', totalPrice)

      // 这里可以触发界面更新，因为使用了响应式数据，总计会自动更新
      this.$forceUpdate()
    },

    // 获取房间价格显示
    getRoomPriceDisplay(room) {
      if (!room) {
        return '请输入价格'
      }

      // 如果有每日价格明细，计算总价显示
      if (room.daily_prices && Object.keys(room.daily_prices).length > 0) {
        const totalPrice = Object.values(room.daily_prices).reduce(
          (sum, price) => sum + (parseFloat(price) || 0),
          0
        )
        return totalPrice > 0 ? `¥${totalPrice.toFixed(2)}` : '请输入价格'
      }

      // 如果有room_night_price，直接显示
      if (room.room_night_price && room.room_night_price > 0) {
        return `¥${parseFloat(room.room_night_price).toFixed(2)}`
      }

      return '请输入价格'
    },

    // 初始化收款记录
    initPaymentOrders() {
      // 创建一个空的收款记录（可以不填写，允许创建无收款记录的订单）
      this.paymentOrders = [
        {
          pay_action: '',
          pay_type: '',
          pay_amount: '',
          pay_remark: '',
        },
      ]
    },

    // 添加收款记录
    addPayment() {
      this.paymentOrders.push({
        pay_action: '',
        pay_type: '',
        pay_amount: '',
        pay_remark: '',
      })
    },

    // 移除收款记录
    removePayment(index) {
      if (this.paymentOrders.length > 1) {
        this.paymentOrders.splice(index, 1)
      }
    },

    // 计算收款总计
    calculatePaymentTotal() {
      let paymentTotal = 0

      this.paymentOrders.forEach((payment) => {
        if (payment.pay_action && payment.pay_amount) {
          const amount = parseFloat(payment.pay_amount) || 0

          // 根据款项类别判断是收入还是支出
          // 退款类型的金额为负数
          if (
            payment.pay_action === '退款' ||
            payment.pay_action === '退押金'
          ) {
            paymentTotal -= amount // 退款和退押金减少收款总计
          } else {
            paymentTotal += amount // 收款、收押金、其他消费增加收款总计
          }
        }
      })

      return paymentTotal
    },

    // 计算应收余额（房间总价 - 收款总计）
    calculateBalance() {
      const totalPrice = parseFloat(this.calculateTotalPrice()) || 0
      const paymentTotal = this.calculatePaymentTotal()

      return totalPrice - paymentTotal
    },

    // 检查用户输入的房间订单内部是否有时间冲突
    checkInternalRoomConflicts() {
      console.log('=== 开始内部冲突检查 ===')
      console.log(
        '当前房间订单:',
        this.roomOrders.map((room) => ({
          room_id: room.room_id,
          check_in: this.formatDateTime(room.check_in_time),
          check_out: this.formatDateTime(room.check_out_time),
        }))
      )

      const conflicts = []

      // 按房间ID分组检查
      const roomGroups = {}
      this.roomOrders.forEach((room, index) => {
        if (!room.room_id) {
          console.warn(`房间订单 ${index} 缺少room_id，跳过检查`)
          return
        }

        if (!roomGroups[room.room_id]) {
          roomGroups[room.room_id] = []
        }
        roomGroups[room.room_id].push({
          ...room,
          index: index,
        })
      })

      console.log(
        '按房间ID分组结果:',
        Object.keys(roomGroups).map((roomId) => ({
          roomId,
          count: roomGroups[roomId].length,
        }))
      )

      // 检查每个房间组内部的时间冲突
      Object.entries(roomGroups).forEach(([roomId, rooms]) => {
        if (rooms.length <= 1) {
          console.log(
            `房间 ${roomId} 只有 ${rooms.length} 个订单，跳过内部冲突检查`
          )
          return
        }

        console.log(
          `\n--- 检查房间 ${roomId} 内部冲突 (${rooms.length} 个订单) ---`
        )

        // 获取房间号
        const roomInfo = this.availableRooms.find((r) => r.room_id === roomId)
        const roomNumber = roomInfo ? roomInfo.room_number : roomId

        // 两两检查时间重叠
        for (let i = 0; i < rooms.length; i++) {
          for (let j = i + 1; j < rooms.length; j++) {
            const room1 = rooms[i]
            const room2 = rooms[j]

            // 验证时间数据
            if (
              !room1.check_in_time ||
              !room1.check_out_time ||
              !room2.check_in_time ||
              !room2.check_out_time
            ) {
              console.warn(`房间订单缺少时间数据:`, {
                room1: {
                  check_in: room1.check_in_time,
                  check_out: room1.check_out_time,
                },
                room2: {
                  check_in: room2.check_in_time,
                  check_out: room2.check_out_time,
                },
              })
              continue
            }

            const room1CheckIn = new Date(room1.check_in_time)
            const room1CheckOut = new Date(room1.check_out_time)
            const room2CheckIn = new Date(room2.check_in_time)
            const room2CheckOut = new Date(room2.check_out_time)

            // 检查日期是否有效
            if (
              isNaN(room1CheckIn.getTime()) ||
              isNaN(room1CheckOut.getTime()) ||
              isNaN(room2CheckIn.getTime()) ||
              isNaN(room2CheckOut.getTime())
            ) {
              console.warn(`房间订单包含无效日期:`, {
                room1: { check_in: room1CheckIn, check_out: room1CheckOut },
                room2: { check_in: room2CheckIn, check_out: room2CheckOut },
              })
              continue
            }

            console.log(`检查订单对 ${i + 1} vs ${j + 1}:`, {
              订单1: `${this.formatDateTime(
                room1CheckIn
              )} 至 ${this.formatDateTime(room1CheckOut)}`,
              订单2: `${this.formatDateTime(
                room2CheckIn
              )} 至 ${this.formatDateTime(room2CheckOut)}`,
            })

            // 只考虑日期，不考虑时间：将时间戳转换为纯日期（去除时间部分）
            const room1CheckInDay = new Date(
              room1CheckIn.getFullYear(),
              room1CheckIn.getMonth(),
              room1CheckIn.getDate()
            )
            const room1CheckOutDay = new Date(
              room1CheckOut.getFullYear(),
              room1CheckOut.getMonth(),
              room1CheckOut.getDate()
            )
            const room2CheckInDay = new Date(
              room2CheckIn.getFullYear(),
              room2CheckIn.getMonth(),
              room2CheckIn.getDate()
            )
            const room2CheckOutDay = new Date(
              room2CheckOut.getFullYear(),
              room2CheckOut.getMonth(),
              room2CheckOut.getDate()
            )

            console.log(`纯日期比较:`, {
              订单1入住日: room1CheckInDay.toISOString().split('T')[0],
              订单1退房日: room1CheckOutDay.toISOString().split('T')[0],
              订单2入住日: room2CheckInDay.toISOString().split('T')[0],
              订单2退房日: room2CheckOutDay.toISOString().split('T')[0],
            })

            // 检查日期重叠（退房日不算占用，所以用 >= 而不是 >）
            // 订单1占用：[入住日, 退房日)，订单2占用：[入住日, 退房日)
            // 重叠条件：订单1入住日 < 订单2退房日 AND 订单1退房日 > 订单2入住日
            const hasOverlap =
              room1CheckInDay < room2CheckOutDay &&
              room1CheckOutDay > room2CheckInDay

            if (hasOverlap) {
              // 分析重叠类型（基于日期，不考虑时间）
              let overlapType = ''
              if (
                room1CheckInDay.getTime() === room2CheckInDay.getTime() &&
                room1CheckOutDay.getTime() === room2CheckOutDay.getTime()
              ) {
                overlapType = '完全重叠'
              } else if (
                room1CheckInDay >= room2CheckInDay &&
                room1CheckOutDay <= room2CheckOutDay
              ) {
                overlapType = '订单1被订单2包含'
              } else if (
                room2CheckInDay >= room1CheckInDay &&
                room2CheckOutDay <= room1CheckOutDay
              ) {
                overlapType = '订单2被订单1包含'
              } else {
                overlapType = '部分重叠'
              }

              console.log(`🚨 发现时间重叠:`, {
                房间: roomNumber,
                重叠类型: overlapType,
                订单1: `${this.formatDateTime(
                  room1CheckIn
                )} 至 ${this.formatDateTime(room1CheckOut)}`,
                订单2: `${this.formatDateTime(
                  room2CheckIn
                )} 至 ${this.formatDateTime(room2CheckOut)}`,
                重叠条件: {
                  condition1: `${this.formatDateTime(
                    room1CheckIn
                  )} < ${this.formatDateTime(room2CheckOut)} = ${
                    room1CheckIn < room2CheckOut
                  }`,
                  condition2: `${this.formatDateTime(
                    room1CheckOut
                  )} > ${this.formatDateTime(room2CheckIn)} = ${
                    room1CheckOut > room2CheckIn
                  }`,
                },
              })

              conflicts.push({
                roomId: roomId,
                roomNumber: roomNumber,
                order1: {
                  index: room1.index,
                  check_in_time: room1CheckInDay,
                  check_out_time: room1CheckOutDay,
                  check_in_str: this.formatDateOnly(room1CheckInDay),
                  check_out_str: this.formatDateOnly(room1CheckOutDay),
                },
                order2: {
                  index: room2.index,
                  check_in_time: room2CheckInDay,
                  check_out_time: room2CheckOutDay,
                  check_in_str: this.formatDateOnly(room2CheckInDay),
                  check_out_str: this.formatDateOnly(room2CheckOutDay),
                },
                overlapType: overlapType,
              })
            } else {
              console.log(`✅ 无重叠:`, {
                重叠条件检查: {
                  condition1: `${this.formatDateTime(
                    room1CheckIn
                  )} < ${this.formatDateTime(room2CheckOut)} = ${
                    room1CheckIn < room2CheckOut
                  }`,
                  condition2: `${this.formatDateTime(
                    room1CheckOut
                  )} > ${this.formatDateTime(room2CheckIn)} = ${
                    room1CheckOut > room2CheckIn
                  }`,
                  最终结果: hasOverlap,
                },
              })
            }
          }
        }
      })

      console.log('=== 内部冲突检查完成 ===')
      console.log(`发现 ${conflicts.length} 个冲突:`, conflicts)

      return conflicts
    },

    // 测试内部冲突检查功能
    testInternalConflicts() {
      console.log('=== 手动触发内部冲突检查测试 ===')

      // 显示当前房间订单状态
      uni.showToast({
        title: '开始检查日期冲突...',
        icon: 'none',
        duration: 1000,
      })

      setTimeout(() => {
        const conflicts = this.checkInternalRoomConflicts()

        if (conflicts.length > 0) {
          // 有冲突，显示详细信息
          let message = `发现 ${conflicts.length} 个日期冲突：\n\n`
          conflicts.forEach((conflict, index) => {
            message += `${index + 1}. 房间${conflict.roomNumber}:\n`
            message += `   ${conflict.order1.check_in_str} 至 ${conflict.order1.check_out_str}\n`
            message += `   ${conflict.order2.check_in_str} 至 ${conflict.order2.check_out_str}\n`
            message += `   类型: ${conflict.overlapType}\n\n`
          })

          uni.showModal({
            title: '⚠️ 发现日期冲突',
            content: message,
            showCancel: false,
            confirmText: '我知道了',
          })
        } else {
          // 无冲突
          uni.showToast({
            title: '✅ 没有发现日期冲突',
            icon: 'success',
            duration: 2000,
          })
        }
      }, 1000)
    },
  },
}
</script>

<style lang="scss">
/* 全局弹窗层级样式 - 确保在最上层 */
::v-deep uni-modal,
::v-deep .uni-modal {
  z-index: 999999 !important;
}

/* 确保所有文本都可以选择 */
* {
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
  -ms-user-select: text;
}

/* 按钮保持可点击但文本可选择 */
button {
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
  -ms-user-select: text;
}

.container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
  -ms-user-select: text;
}

/* Modal mode size constraints to avoid overflow out of popup */
.container.modal-mode {
  height: 100%; /* fill popup container */
  max-height: 100%; /* prevent overflow beyond popup */
  overflow: hidden; /* prevent children from bleeding out */
}

.container.modal-mode .main-content {
  height: calc(100% - 64px); /* subtract header area */
  max-height: calc(100% - 64px);
  overflow-y: auto; /* scroll inside, not outside */
}

/* Make inner layout stretch fully when in modal */
.container.modal-mode .main-content .form-columns {
  min-height: unset;
  height: 95%;
}

.container.modal-mode .form-columns .left-column,
.container.modal-mode .form-columns .middle-column,
.container.modal-mode .form-columns .right-column {
  height: 100%;
  max-height: 100%;
  overflow-y: auto !important;
}

.nav-header {
  display: flex;
  height: 20px;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  background: linear-gradient(135deg, #9aabf5 0%, rgb(255, 255, 255) 100%);
  color: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: sticky;
  top: 0;
  z-index: 100;

  .left {
    display: flex;
    align-items: center;

    .title {
      font-size: 28px;
      font-weight: 700;
      text-shadow: 0 2px 4px rgba(15, 14, 90, 0.3);
      margin-right: 20px;
    }
  }

  .right {
    display: flex;
    align-items: center;
    gap: 8px;

    .top-actions {
      display: flex;
      gap: 8px;

      .top-btn {
        height: 30px;
        line-height: 30px;
        padding: 0 10px;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        border: none;
        transition: all 0.3s ease;

        &.btn-secondary {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.3);

          &:hover {
            background: rgba(255, 255, 255, 0.3);
            transform: translateY(-1px);
          }
        }

        &.btn-primary {
          background: #409eff;
          color: white;

          &:hover {
            background: #66b1ff;
            transform: translateY(-1px);
          }
        }

        &.btn-ocr {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          margin-right: 12px;

          &:hover {
            background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
          }
        }
      }
    }

    .back-btn {
      height: 30px;
      line-height: 30px;
      border: 2px solid rgb(192, 178, 178);
      border-radius: 18px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 600;

      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;

        transition: left 0.5s;
      }

      &:hover {
        color: #1a252f;
        transform: translateY(-3px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
        border-color: rgba(255, 255, 255, 1);

        &::before {
          left: 100%;
        }
      }

      &:active {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
  }
}

.main-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  padding-bottom: 16px;

  .form-columns {
    display: flex;
    gap: 16px;
    min-height: calc(100vh - 100px);

    .left-column,
    .middle-column,
    .right-column {
      background: #fff;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    }

    .left-column {
      width: 320px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 150px);
      overflow-y: auto;

      .section-title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #ebeef5;
      }

      .form-item {
        margin-bottom: 20px;

        .input,
        .select,
        .textarea {
          width: 80%;
          height: 36px;
          line-height: 36px;
          padding: 0 12px;
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          font-size: 14px;
          color: #606266;
          background: #fff;
          transition: all 0.3s ease;

          &:hover {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
            transform: translateY(-1px);
          }

          &:focus {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 12px rgba(64, 158, 255, 0.3);
            outline: none;
            transform: translateY(-1px);
          }
        }

        .textarea {
          height: 80px;
          line-height: 1.5;
          padding: 8px 12px;
          resize: none;
        }

        .label {
          font-size: 14px;
          color: #606266;
          margin-bottom: 8px;
          display: block;
        }

        .label-icons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;

          .label-icon {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #dcdfe6;
            border-radius: 4px;
            cursor: pointer;

            &:hover {
              border-color: #409eff;
              background-color: #f5f7fa;
            }

            &.selected {
              border-color: #409eff;
              background-color: #ecf5ff;
            }

            .icon {
              font-size: 18px;
            }
          }
        }
      }

      // 添加操作按钮容器样式
      .action-buttons {
        margin-top: auto; // 将按钮推到底部
        padding-top: 20px;
        border-top: 1px solid #ebeef5;
        display: flex;
        gap: 12px;

        .btn {
          flex: 1;
          padding: 8px 0;
          border-radius: 4px;
          font-size: 14px;
          cursor: pointer;
          text-align: center;

          &.cancel {
            border: 1px solid #dcdfe6;
            background: #fff;
            color: #606266;

            &:hover {
              color: #409eff;
              border-color: #c6e2ff;
              background-color: #ecf5ff;
            }
          }

          &.submit {
            border: 1px solid #409eff;
            background: #409eff;
            color: #fff;

            &:hover {
              background: #66b1ff;
              border-color: #66b1ff;
            }
          }
        }
      }
    }

    .middle-column {
      flex: 1;
      min-width: 600px;
      position: relative;
      max-height: calc(100vh - 150px);
      overflow-y: auto;

      .section-title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #ebeef5;
      }

      .room-orders {
        position: relative;

        .room-order-item {
          position: relative;

          background: #f8f9fa;
          border-radius: 1px;
          padding: 0px 10px 0px 10px;
          margin-bottom: 5px;

          .delete-btn {
            width: 16px;
            height: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #f56c6c;
            color: #fff;
            border-radius: 4px;
            cursor: pointer;
            &:hover {
              background-color: #f78989;
            }

            .delete-icon {
              font-size: 18px;
              font-weight: bold;
            }
          }

          .room-info-row {
            position: relative;
            display: flex;
            align-items: center;
            gap: 16px;
            height: 50px;

            .room-select {
              width: 250px;

              .room-selector {
                width: 100%;
                height: 36px;
                line-height: 36px;
                padding: 0 12px;
                border: 1px solid #dcdfe6;
                border-radius: 4px;
                font-size: 14px;
                color: #606266;
                background: #fff;
                transition: all 0.3s ease;
                cursor: pointer;

                &:hover {
                  border-color: #409eff;
                  background-color: #f0f9ff;
                  box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
                  transform: translateY(-1px);
                }

                &:focus {
                  border-color: #409eff;
                  background-color: #f0f9ff;
                  box-shadow: 0 0 12px rgba(64, 158, 255, 0.3);
                  outline: none;
                  transform: translateY(-1px);
                }
              }
            }

            // 日期选择区域样式
            .date-selection-area {
              display: flex;
              align-items: center;
            }

            .date-select {
              width: 180px;

              .datetime-picker {
                position: relative;

                .picker-display {
                  display: flex;
                  align-items: center;
                  width: 100%;
                  height: 36px;
                  padding: 0 30px 0 12px;
                  border: 1px solid #dcdfe6;
                  border-radius: 4px;
                  font-size: 14px;
                  background: #fff;
                  color: #606266;
                  cursor: pointer;
                  transition: all 0.3s ease;
                  box-sizing: border-box;

                  &:hover {
                    border-color: #409eff;
                    background-color: #f0f9ff;
                    box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
                  }

                  .picker-value {
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  }

                  .picker-arrow {
                    font-size: 12px;
                    color: #c0c4cc;
                    margin-left: 5px;
                  }
                }

                .picker-value {
                  width: 80%;
                  height: 36px;
                  line-height: 36px;
                  padding: 0 30px 0 12px;
                  border: 1px solid #dcdfe6;
                  border-radius: 4px;
                  font-size: 14px;
                  background: #fff;
                  color: #606266;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                  transition: all 0.3s ease;
                  cursor: pointer;

                  &:hover {
                    border-color: #409eff;
                    background-color: #f0f9ff;
                    box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
                    transform: translateY(-1px);
                  }
                }

                .picker-arrow {
                  position: absolute;
                  right: 8px;
                  top: 50%;
                  transform: translateY(-50%);
                  font-size: 12px;
                  color: #c0c4cc;
                  pointer-events: none;
                }
              }
            }

            // 日期分隔符样式
            .date-separator {
              width: 10px;
              display: flex;
              justify-content: center;
              align-items: center;
              color: #606266;
              font-size: 14px;
              padding: 0 8px;
              height: 36px;
              margin: 0 5px;
              position: relative;
              z-index: 1;

              .separator-text {
                display: block;
                text-align: center;
                width: 100%;
                font-weight: normal;
                background-color: transparent;
              }
            }

            .price-select {
              position: relative;
              z-index: 100;

              &.show-dropdown {
                z-index: 1000;
              }

              .price-button {
                width: 120px;
                height: 36px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 0 12px;
                border: 1px solid #dcdfe6;
                border-radius: 4px;
                background-color: #f5f7fa;
                color: #606266;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.3s ease;

                &:hover {
                  border-color: #409eff;
                  background-color: #f0f9ff;
                  box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
                  transform: translateY(-1px);
                }

                .detail-indicator {
                  margin-left: 8px;
                  font-size: 12px;
                  color: #409eff;
                }
              }

              .price-dropdown {
                position: absolute;
                top: 40px;
                left: 0;
                width: 250px;
                background-color: #fff;
                border-radius: 4px;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
                z-index: 1001;

                .dropdown-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  padding: 12px;
                  border-bottom: 1px solid #ebeef5;

                  .dropdown-title {
                    font-size: 14px;
                    font-weight: 500;
                    color: #303133;
                  }

                  .dropdown-close {
                    font-size: 18px;
                    color: #909399;
                    cursor: pointer;
                  }
                }

                .dropdown-sub-header {
                  padding: 8px 12px;
                  background-color: #f5f7fa;

                  .dropdown-subtitle {
                    font-size: 12px;
                    color: #606266;
                    font-style: italic;
                  }
                }

                .dropdown-content {
                  max-height: 300px;
                  overflow-y: auto;
                  padding: 0 12px;

                  .price-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 0;
                    border-bottom: 1px solid #ebeef5;

                    &.estimated {
                      background: linear-gradient(
                        135deg,
                        #fff3cd 0%,
                        #ffe5b4 100%
                      );
                      border-left: 3px solid #ffc107;
                      padding-left: 8px;
                      margin-left: -12px;
                      padding-right: 12px;
                      margin-right: -12px;
                    }

                    .date-label {
                      font-size: 13px;
                      color: #606266;
                      width: 60px;
                    }

                    .price-input-group {
                      display: flex;
                      align-items: center;
                      gap: 6px;

                      .price-prefix {
                        margin-right: 4px;
                        color: #606266;
                      }

                      .daily-price-input {
                        width: 80px;
                        height: 32px;
                        border: 1px solid #dcdfe6;
                        border-radius: 4px;
                        padding: 0 8px;
                        text-align: right;
                        font-size: 13px;
                        transition: all 0.3s ease;

                        &:hover {
                          border-color: #409eff;
                          background-color: #f0f9ff;
                          box-shadow: 0 0 6px rgba(64, 158, 255, 0.2);
                          transform: translateY(-1px);
                        }

                        &:focus {
                          border-color: #409eff;
                          background-color: #f0f9ff;
                          box-shadow: 0 0 10px rgba(64, 158, 255, 0.3);
                          outline: none;
                          transform: translateY(-1px);
                        }
                      }

                      .warning-icon {
                        font-size: 16px;
                        color: #ff9800;
                      }
                    }
                  }
                }

                .dropdown-footer {
                  padding: 12px;
                  border-top: 1px solid #ebeef5;

                  .price-summary {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;

                    .total-price {
                      font-size: 14px;
                      color: #f56c6c;
                      font-weight: 500;
                    }
                  }

                  .button-group {
                    display: flex;
                    gap: 8px;

                    .btn {
                      flex: 1;
                      height: 32px;
                      line-height: 32px;
                      text-align: center;
                      border-radius: 4px;
                      font-size: 13px;

                      &.cancel {
                        border: 1px solid #dcdfe6;
                        background: #fff;
                        color: #606266;

                        &:active {
                          background: #f5f7fa;
                        }
                      }

                      &.confirm {
                        background: #409eff;
                        color: #fff;
                        border: none;

                        &:active {
                          background: #3a8ee6;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }

        .add-room-btn {
          padding: 8px 0;
          text-align: center;
          color: #409eff;
          font-size: 14px;
          border: 1px dashed #dcdfe6;
          border-radius: 4px;
          cursor: pointer;

          &:hover {
            background: #ecf5ff;
            border-color: #c6e2ff;
          }
        }
      }
    }

    .right-column {
      width: 320px;
      flex-shrink: 0;
      max-height: calc(100vh - 150px);
      overflow-y: auto;

      .section-title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #ebeef5;
      }

      .other-info {
        .info-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid #ebeef5;

          .label {
            font-size: 14px;
            color: #606266;
          }

          .value {
            font-size: 14px;
            color: #303133;
            font-weight: 500;

            &.price {
              color: #f56c6c;
              font-size: 18px;
            }

            &.payment-total {
              color: #67c23a;
              font-weight: 600;

              &.negative {
                color: #f56c6c;
              }
            }

            &.balance {
              color: #303133;
              font-weight: 600;

              &.negative {
                color: #f56c6c;
              }
            }
          }
        }

        .info-section {
          margin-top: 24px;

          .section-subtitle {
            font-size: 14px;
            font-weight: 500;
            color: #303133;
            margin-bottom: 12px;
          }

          .notice-list,
          .policy-list {
            .notice-item,
            .policy-item {
              font-size: 13px;
              color: #606266;
              line-height: 1.8;
              display: block;
            }
          }
        }
      }
    }
  }
}

/* 收款信息区域样式 */
.payment-orders {
  position: relative;

  .payment-order-item {
    position: relative;
    background: #f8f9fa;
    border-radius: 1px;
    padding: 0px 10px 0px 10px;
    margin-bottom: 5px;
    height: 50px;

    .payment-info-row {
      position: relative;
      display: flex;
      align-items: center;
      gap: 16px;

      .payment-select {
        width: 150px;
        padding-top: 7px;

        .payment-selector {
          width: 100%;
          height: 36px;
          line-height: 36px;
          padding: 0 12px;
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          font-size: 14px;
          color: #606266;
          background: #fff;
          transition: all 0.3s ease;
          cursor: pointer;

          &:hover {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
            transform: translateY(-1px);
          }

          &:focus {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 12px rgba(64, 158, 255, 0.3);
            outline: none;
            transform: translateY(-1px);
          }
        }
      }

      .amount-input {
        width: 120px;
        padding-top: 7px;

        .amount-field {
          width: 80%;
          height: 36px;
          line-height: 36px;
          padding: 0 12px;
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          font-size: 14px;
          color: #606266;
          background: #fff;
          text-align: right;
          transition: all 0.3s ease;

          &:hover {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
            transform: translateY(-1px);
          }

          &:focus {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 12px rgba(64, 158, 255, 0.3);
            outline: none;
            transform: translateY(-1px);
          }
        }
      }

      .remark-input {
        width: 320px;
        padding-top: 7px;

        .remark-field {
          width: 320px;
          height: 36px;
          line-height: 36px;
          padding: 0 12px;
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          font-size: 14px;
          color: #606266;
          background: #fff;
          transition: all 0.3s ease;

          &:hover {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 8px rgba(64, 158, 255, 0.2);
            transform: translateY(-1px);
          }

          &:focus {
            border-color: #409eff;
            background-color: #f0f9ff;
            box-shadow: 0 0 12px rgba(64, 158, 255, 0.3);
            outline: none;
            transform: translateY(-1px);
          }
        }
      }

      .delete-btn {
        width: 16px;
        height: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #f56c6c;
        color: #fff;
        border-radius: 4px;
        cursor: pointer;
        margin-left: 18px;

        &:hover {
          background-color: #f78989;
        }

        .delete-icon {
          font-size: 18px;
          font-weight: bold;
        }
      }
    }
  }
}

.add-payment-btn {
  padding: 8px 0;
  text-align: center;
  color: #409eff;
  font-size: 14px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background: #ecf5ff;
    border-color: #c6e2ff;
  }
}

/* 滚动条美化样式 */
.left-column::-webkit-scrollbar,
.middle-column::-webkit-scrollbar,
.right-column::-webkit-scrollbar {
  width: 6px;
}

.left-column::-webkit-scrollbar-track,
.middle-column::-webkit-scrollbar-track,
.right-column::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.left-column::-webkit-scrollbar-thumb,
.middle-column::-webkit-scrollbar-thumb,
.right-column::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.left-column::-webkit-scrollbar-thumb:hover,
.middle-column::-webkit-scrollbar-thumb:hover,
.right-column::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 始终显示滚动条的样式 */
.always-show-scrollbar {
  /* 强制显示滚动条 */
  overflow-y: scroll !important;

  /* WebKit浏览器（Chrome、Safari、Edge）滚动条样式 */
  &::-webkit-scrollbar {
    width: 12px;
    background-color: rgba(0, 0, 0, 0.05);
  }

  &::-webkit-scrollbar-track {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.2);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    transition: all 0.3s ease;

    &:hover {
      background: linear-gradient(135deg, #495057 0%, #343a40 100%);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
      transform: scaleX(1.1);
    }

    &:active {
      background: linear-gradient(135deg, #343a40 0%, #212529 100%);
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
    }
  }

  &::-webkit-scrollbar-corner {
    background: #f8f9fa;
  }
}

/* 应用到具体的滚动容器 */
.left-column,
.middle-column,
.right-column {
  /* 强制显示滚动条 */
  overflow-y: scroll !important;

  /* WebKit浏览器滚动条样式 */
  &::-webkit-scrollbar {
    width: 10px;
    background-color: rgba(0, 0, 0, 0.03);
  }

  &::-webkit-scrollbar-track {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-radius: 5px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #adb5bd 0%, #6c757d 100%);
    border-radius: 5px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;

    &:hover {
      background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
      transform: scaleX(1.05);
    }

    &:active {
      background: linear-gradient(135deg, #495057 0%, #343a40 100%);
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.25);
    }
  }
}

/* Firefox浏览器滚动条样式 */
.left-column,
.middle-column,
.right-column {
  scrollbar-width: thin;
  scrollbar-color: #6c757d #f8f9fa;
}

/* 通用滚动条样式类 */
.custom-scrollbar {
  overflow-y: scroll !important;

  /* WebKit浏览器 */
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f3f4;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: #a8a8a8;
    }
  }

  /* Firefox */
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f3f4;
}

/* 细滚动条样式 */
.thin-scrollbar {
  overflow-y: scroll !important;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 3px;

    &:hover {
      background: rgba(0, 0, 0, 0.4);
    }
  }

  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

/* 彩色滚动条样式 */
.colorful-scrollbar {
  overflow-y: scroll !important;

  &::-webkit-scrollbar {
    width: 12px;
  }

  &::-webkit-scrollbar-track {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    border-radius: 6px;
    border: 2px solid #667eea;

    &:hover {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }
  }
}

/* 页面加载提示样式 */
.page-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent; /* 移除朦胧感：透明背景（中文注释） */
  backdrop-filter: none; /* 移除模糊效果（中文注释） */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    background: transparent; /* 透明卡片，无白底（中文注释） */
    border-radius: 16px;
    box-shadow: none; /* 去除阴影（中文注释） */
    border: none; /* 去除边框（中文注释） */

    .loading-spinner {
      width: 48px;
      height: 48px;
      border: 4px solid #e8ecef;
      border-top: 4px solid #409eff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 20px;
    }

    .loading-text {
      font-size: 16px;
      color: #2c3e50;
      font-weight: 500;
      text-align: center;
      line-height: 1.5;
    }
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 调试按钮样式 */
.debug-btn {
  width: 100%;
  height: 36px;
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.3);

  &:hover {
    background: linear-gradient(135deg, #85ce61 0%, #67c23a 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(103, 194, 58, 0.4);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 6px rgba(103, 194, 58, 0.3);
  }
}

/* 必填红色星号（仅保留*，无 label 文字） */
.required-star {
  color: #f56c6c;
  font-size: 16px;
  margin-right: 8px;
  flex-shrink: 0;
}
.required-hint {
  font-size: 12px;
  color: #909399;
  font-weight: normal;
  margin-left: 8px;
}
.form-item {
  display: flex;
  align-items: center;
}
.form-item .input,
.form-item .select,
.form-item .textarea {
  flex: 1;
  min-width: 0;
}
/* 同行人员：列表区 + 加号按钮 */
.companion-item .companion-display-row {
  display: flex;
  align-items: stretch;
  width: 100%;
  gap: 8px;
}
.companion-list-wrap {
  flex: 1;
  min-width: 0;
  min-height: 60px;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 8px 10px;
  overflow-y: auto;
}
.companion-empty {
  color: #909399;
  font-size: 13px;
  line-height: 1.5;
  padding: 4px 0;
}
.companion-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.companion-line {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}
.companion-line-text {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.companion-line-del {
  flex-shrink: 0;
  padding: 4px 10px;
  font-size: 12px;
  color: #f56c6c;
  background: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
  cursor: pointer;
  margin: 0;
}
.companion-line-del::after {
  border: none;
}
.companion-line-del:hover {
  background: #fde2e2;
}
.companion-add-btn {
  width: 44px;
  min-height: 44px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  border: 1px dashed #409eff;
  border-radius: 4px;
  cursor: pointer;
  background: #ecf5ff;
  user-select: none;
  margin: 0;
  padding: 0;
  line-height: 1;
}
.companion-add-btn::after {
  border: none;
}
.companion-add-btn:hover {
  background: #d9ecff;
}
/* 同行人员弹窗 */
.companion-modal-overlay {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.companion-modal {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  width: 90%;
  max-width: 360px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.companion-modal-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
}
.companion-modal-field {
  margin-bottom: 12px;
}
.companion-modal-field .input {
  width: 100%;
  min-height: 44px;
  padding: 12px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}
.companion-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
.companion-modal-btn {
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: none;
}
.companion-modal-btn.cancel {
  background: #f5f7fa;
  color: #606266;
}
.companion-modal-btn.confirm {
  background: #409eff;
  color: #fff;
}
</style>
·······
