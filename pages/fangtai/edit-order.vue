<template>
  <view class="container" :class="{ 'modal-mode': isModal }">
    <!-- 顶部导航栏 -->
    <view class="nav-header">
      <view class="left">
        <text class="title">修改订单</text>
        <text class="debug-info order-id" v-if="currentOrderId"
          >ID: {{ currentOrderId }}</text
        >
      </view>
      <view class="right">
        <view class="top-actions">
          <text class="operator-info">操作人：{{ operaterName }}</text>
          <button class="top-btn btn-primary" @click="updateOrder">
            保存修改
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

      <!-- 自定义高层级弹窗 -->
      <view
        v-if="customModal.show"
        class="custom-modal-overlay"
        @click="closeCustomModal"
      >
        <view class="custom-modal-container" @click.stop>
          <view class="custom-modal-header">
            <text class="custom-modal-title">{{ customModal.title }}</text>
          </view>
          <view class="custom-modal-content">
            <text class="custom-modal-text">{{ customModal.content }}</text>
          </view>
          <view class="custom-modal-footer">
            <button
              v-if="customModal.showCancel"
              class="custom-modal-btn cancel-btn"
              @click="closeCustomModal"
            >
              {{ customModal.cancelText || '取消' }}
            </button>
            <button
              class="custom-modal-btn confirm-btn"
              @click="confirmCustomModal"
            >
              {{ customModal.confirmText || '确定' }}
            </button>
          </view>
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
        </view>

        <!-- 中间列：房间信息 -->
        <view class="middle-column">
          <view class="section-title">房间信息</view>
          <!-- 房间订单列表 -->
          <view class="room-orders">
            <view
              v-for="(room, index) in roomOrders"
              :key="index"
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
                        :value="room.check_in_time"
                        return-type="timestamp"
                        @change="(e) => handleCheckInDateChange(e, index)"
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
                        :value="room.check_out_time"
                        return-type="timestamp"
                        @change="(e) => handleCheckOutDateChange(e, index)"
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

                <!-- 是否分房 Checkbox（移到最后） -->
                <view
                  class="is-assigned-checkbox"
                  @click.stop="toggleIsAssigned(index)"
                >
                  <view class="checkbox-wrapper">
                    <view
                      class="custom-checkbox"
                      :class="{ checked: room.is_assigned === true }"
                    >
                      <text v-if="room.is_assigned === true" class="check-icon"
                        >✓</text
                      >
                    </view>
                    <text
                      class="checkbox-text"
                      :class="{
                        assigned: room.is_assigned === true,
                        unassigned: room.is_assigned !== true,
                      }"
                    >
                      {{ room.is_assigned === true ? '已分房' : '未分房' }}
                    </text>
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
                <view class="delete-btn" @click="removePayment(index)">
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

    <!-- 同行人员弹窗：挂到容器顶层 -->
    <view v-if="showCompanionDialog && !isModal" class="companion-modal-overlay" @click="closeCompanionDialog" @tap="closeCompanionDialog">
      <view class="companion-modal" @click.stop @tap.stop>
        <view class="companion-modal-title">添加同行人员</view>
        <view class="companion-modal-field">
          <input v-model="companionDialogName" class="input" placeholder="姓名" />
        </view>
        <view class="companion-modal-field">
          <input v-model="companionDialogIdNo" class="input" placeholder="身份证号" />
        </view>
        <view class="companion-modal-footer">
          <button type="button" class="companion-modal-btn cancel" @click="closeCompanionDialog">取消</button>
          <button type="button" class="companion-modal-btn confirm" @click="confirmAddCompanion">添加</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
const { getOrderAccountIdentity } = require('./pms-session-util.js')

export default {
  props: {
    // 弹窗模式入参（中文注释）
    isModal: { type: Boolean, default: false }, // 弹窗模式（中文注释）
    ordId: { type: String, default: '' }, // 订单ID（中文注释）
    startDate: { type: String, default: '' }, // 起始日期（中文注释）
    endDate: { type: String, default: '' }, // 结束日期（中文注释）
    fromPage: { type: String, default: '' }, // 来源页面标识：'index'=房态页，'order-list'=订单列表页（中文注释）
  },
  components: {
    uniDatetimePicker,
    uniPopup,
  },
  created() {
    // 弹窗模式初始化（中文注释）
    try {
      if (!this.isModal) return
      if (!this.checkLoginStatus()) return
      if (this.ordId) this.currentOrderId = this.ordId
      const s = this.startDate
      const e = this.endDate
      if (s && e) {
        this.dateRangeParams = { startDate: s, endDate: e }
      }
      this.initPageData()
    } catch (e) {}
  },
  data() {
    return {
      currentOrderId: '', // 当前订单ID（内部使用，避免与prop冲突）（中文注释）
      hotelInfo: {},
      operaterInfo: {}, // 当前操作员信息
      operaterName: '', // 添加操作人姓名字段
      checkInTime: '14:00',
      checkOutTime: '12:00',
      isPageLoading: true, // 页面整体加载状态
      loadingText: '正在加载订单数据...', // 加载提示文本
      customModal: {
        show: false,
        title: '',
        content: '',
        showCancel: false,
        cancelText: '取消',
        confirmText: '确定',
        onConfirm: null,
      },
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
        companion_info: '',
        showCompanionDialog: false,
        companionDialogName: '',
        companionDialogIdNo: '',
        total_price: 0,
      },
      roomOrders: [], // 房间订单
      paymentOrders: [], // 收款记录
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
      currentRoom: null, // 当前正在编辑价格的房间
      currentRoomIndex: -1, // 当前正在编辑的房间索引
      showPriceDropdown: false, // 是否显示价格下拉菜单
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
    }
  },
  onLoad(options) {
    console.log('编辑订单页面加载，接收到的参数:', options)

    // 检查登录状态
    if (!this.checkLoginStatus()) {
      return
    }
    // 弹窗模式：优先使用 props，将值写入内部变量（中文注释）
    if (this.isModal && this.ordId) {
      this.currentOrderId = this.ordId
    } else if (options.ord_id) {
      this.currentOrderId = options.ord_id
      console.log('设置 ord_id:', this.currentOrderId)
    } else {
      console.error('未接收到 ord_id 参数')
      uni.showToast({
        title: '缺少订单ID参数',
        icon: 'none',
      })
      return
    }
    // 保存日期范围参数（弹窗优先）（中文注释）
    const s = this.startDate || options.startDate
    const e = this.endDate || options.endDate
    if (s && e) {
      this.dateRangeParams = { startDate: s, endDate: e }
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
    // 同行人员格式规范化：按行 trim、去空行、用换行拼接（与 new-order 一致）
    normalizeCompanionInput(val) {
      if (!val || typeof val !== 'string') return ''
      return val.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).join('\n')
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
    // 显示自定义弹窗
    showCustomModal(options) {
      this.customModal = {
        show: true,
        title: options.title || '提示',
        content: options.content || '',
        showCancel: options.showCancel !== false,
        cancelText: options.cancelText || '取消',
        confirmText: options.confirmText || '确定',
        onConfirm: options.onConfirm || null,
      }
    },

    // 关闭自定义弹窗
    closeCustomModal() {
      this.customModal.show = false
    },

    // 确认自定义弹窗
    confirmCustomModal() {
      if (this.customModal.onConfirm) {
        this.customModal.onConfirm()
      }
      this.closeCustomModal()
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

      // 获取操作人姓名
      this.getOperaterName()
      return true
    },

    // 获取操作人姓名
    async getOperaterName() {
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getOperaterName',
            operater_id: this.operaterInfo.operater_id,
          },
        })

        if (result.code === 0 && result.data) {
          this.operaterName = result.data.name || '未知'
        }
      } catch (e) {
        console.error('获取操作人姓名失败:', e)
        this.operaterName = '未知'
      }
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

        this.loadingText = '正在加载订单数据...'
        // 加载订单详情
        await this.loadOrderDetail()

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

    // 加载订单详情
    async loadOrderDetail() {
      try {
        console.log('开始加载订单详情，ord_id:', this.currentOrderId)

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getOrderDetail',
            ord_id: this.currentOrderId,
          },
        })

        console.log('云函数调用完成，原始结果:', result)

        if (result.result && result.result.code === 0) {
          console.log('云函数调用成功，开始处理数据')

          const orderData = result.result.data

          // 输出房间订单的原始数据，检查 is_assigned 字段
          console.log('房间订单原始数据:', orderData.roomOrders)

          // 填充订单基本信息
          this.orderForm = {
            tenant_name: orderData.orderInfo.tenant_name || '',
            tenant_type: orderData.orderInfo.tenant_type || '内宾',
            card_type: orderData.orderInfo.card_type || '',
            card_no: orderData.orderInfo.card_no || '',
            phone: orderData.orderInfo.phone_no || '',
            ord_from: orderData.orderInfo.ord_from || '',
            ord_pay_type: orderData.orderInfo.ord_pay_type || '',
            ord_label: orderData.orderInfo.ord_label || '',
            remark: orderData.orderInfo.remark || '',
            companion_info: orderData.orderInfo.companion_info || '',
            total_price: orderData.orderInfo.total_price || 0,
          }

          // 填充房间订单信息
          this.roomOrders = (orderData.roomOrders || []).map((room) => {
            let dailyPrices = {}

            // 安全处理daily_prices的解析
            if (room.daily_prices) {
              if (typeof room.daily_prices === 'string') {
                try {
                  dailyPrices = JSON.parse(room.daily_prices)
                } catch (e) {
                  console.warn('解析daily_prices失败:', e, room.daily_prices)
                  dailyPrices = {}
                }
              } else if (typeof room.daily_prices === 'object') {
                dailyPrices = room.daily_prices
              }
            }

            // 处理 is_assigned 字段，确保正确反映分房状态
            // 严格判断：只有明确为 true 时才是已分房，其他情况（false/undefined/null）都是未分房
            const isAssigned = room.is_assigned === true

            console.log(`房间 ${room.room_number} 的 is_assigned 状态:`, {
              原始值: room.is_assigned,
              原始值类型: typeof room.is_assigned,
              处理后: isAssigned,
              显示文本: isAssigned ? '已分房' : '未分房',
            })

            return {
              ord_room_id: room.ord_room_id, // 房间明细ID（用于后台精确比对，中文注释）
              room_id: room.room_id,
              room_number: room.room_number,
              spec_name: room.spec_name,
              check_in_time: new Date(room.check_in_time_str).getTime(),
              check_out_time: new Date(room.check_out_time_str).getTime(),
              room_night_price: parseFloat(room.room_night_price) || 0,
              daily_prices: dailyPrices,
              is_assigned: isAssigned, // 添加 is_assigned 字段，严格判断
            }
          })

          // 填充收款记录信息
          this.paymentOrders = (orderData.paymentOrders || []).map(
            (payment) => ({
              ord_payments_id: payment.ord_payments_id,
              pay_action: payment.pay_action || '',
              pay_type: payment.pay_type || '',
              pay_amount: payment.pay_amount || '',
              pay_remark: payment.pay_remark || '',
            })
          )

          // 如果没有收款记录，创建一个默认的
          if (this.paymentOrders.length === 0) {
            this.paymentOrders = [
              {
                pay_action: '',
                pay_type: '',
                pay_amount: '',
                pay_remark: '',
              },
            ]
          }

          // 如果没有房间订单，创建一个默认的
          if (this.roomOrders.length === 0) {
            const now = new Date()
            const tomorrow = new Date(now)
            tomorrow.setDate(tomorrow.getDate() + 1)

            // 设置默认的入住和退房时间
            const [checkInHours, checkInMinutes] = this.checkInTime.split(':')
            const [checkOutHours, checkOutMinutes] =
              this.checkOutTime.split(':')

            now.setHours(parseInt(checkInHours), parseInt(checkInMinutes), 0, 0)
            tomorrow.setHours(
              parseInt(checkOutHours),
              parseInt(checkOutMinutes),
              0,
              0
            )

            this.roomOrders = [
              {
                room_id: '',
                check_in_time: now.getTime(),
                check_out_time: tomorrow.getTime(),
                room_night_price: 0,
                daily_prices: {},
              },
            ]
          }

          console.log('订单数据加载完成:', {
            订单信息: this.orderForm,
            房间订单: this.roomOrders,
            收款记录: this.paymentOrders,
          })
        } else {
          console.error('云函数返回错误:', result.result)
          uni.showToast({
            title: result.result.message || '加载订单详情失败',
            icon: 'none',
          })
        }
      } catch (error) {
        console.error('加载订单详情异常:', error)
        uni.showToast({
          title: '加载失败: ' + error.message,
          icon: 'none',
        })
      }
    },

    // 更新订单
    async updateOrder() {
      // 基本信息验证
      if (!this.orderForm.tenant_name || !this.orderForm.tenant_name.trim()) {
        uni.showToast({
          title: '请输入客人姓名',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      if (!this.orderForm.tenant_type || !this.orderForm.tenant_type.trim()) {
        uni.showToast({
          title: '请选择住客类型',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      if (!this.orderForm.ord_from || !this.orderForm.ord_from.trim()) {
        uni.showToast({
          title: '请选择客户来源',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      if (!this.orderForm.ord_pay_type || !this.orderForm.ord_pay_type.trim()) {
        uni.showToast({
          title: '请选择支付方式',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      // 房间信息验证
      if (!this.roomOrders || this.roomOrders.length === 0) {
        uni.showToast({
          title: '请至少添加一个房间',
          icon: 'none',
          duration: 2000,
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
            duration: 2000,
          })
          return
        }

        if (!room.check_in_time) {
          uni.showToast({
            title: `请设置第${i + 1}个房间的入住时间`,
            icon: 'none',
            duration: 2000,
          })
          return
        }

        if (!room.check_out_time) {
          uni.showToast({
            title: `请设置第${i + 1}个房间的离店时间`,
            icon: 'none',
            duration: 2000,
          })
          return
        }

        // 验证入住时间和离店时间的合理性
        if (room.check_out_time <= room.check_in_time) {
          uni.showToast({
            title: `第${i + 1}个房间的离店时间必须晚于入住时间`,
            icon: 'none',
            duration: 2000,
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
            duration: 2000,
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
              duration: 2000,
            })
            return
          }
        }
      }

      // 收款信息验证
      const validPayments = this.paymentOrders.filter(
        (payment) =>
          payment.pay_action || payment.pay_type || payment.pay_amount
      )

      // 验证每个有内容的收款记录的必填项
      for (let i = 0; i < validPayments.length; i++) {
        const payment = validPayments[i]

        if (!payment.pay_action) {
          uni.showToast({
            title: `请选择第${i + 1}条收款记录的款项类别`,
            icon: 'none',
            duration: 2000,
          })
          return
        }

        if (!payment.pay_type) {
          uni.showToast({
            title: `请选择第${i + 1}条收款记录的付款方式`,
            icon: 'none',
            duration: 2000,
          })
          return
        }

        if (!payment.pay_amount || parseFloat(payment.pay_amount) <= 0) {
          uni.showToast({
            title: `请输入第${i + 1}条收款记录的金额`,
            icon: 'none',
            duration: 2000,
          })
          return
        }
      }

      // 0. 先做本地"同一房间内部时间段重叠"检查，发现则阻止提交（中文注释）
      // 注意：只检查已分房（is_assigned=true）的房间，未分房的不参与验证
      console.log('========== 开始内部冲突检测 ==========')
      console.log(
        '所有房间信息:',
        JSON.stringify(
          this.roomOrders.map((r) => ({
            room_id: r.room_id,
            room_number: r.room_number,
            is_assigned: r.is_assigned,
            check_in: r.check_in_time,
            check_out: r.check_out_time,
          })),
          null,
          2
        )
      )

      const internalConflicts = [] // 用于收集冲突信息（中文注释）
      const groupByRoom = {} // room_id -> 区间数组（中文注释）
      this.roomOrders.forEach((room, idx) => {
        // 遍历所有房间行（中文注释）
        if (
          !room ||
          !room.room_id ||
          !room.check_in_time ||
          !room.check_out_time
        ) {
          console.log(`房间 ${idx} 数据不完整，跳过`)
          return // 跳过不完整数据（中文注释）
        }

        // 只对已分房（is_assigned=true）的房间进行内部冲突检测
        console.log(
          `房间 ${room.room_number || room.room_id}: is_assigned=${
            room.is_assigned
          }, 类型=${typeof room.is_assigned}, 严格相等true=${
            room.is_assigned === true
          }`
        )

        if (room.is_assigned !== true) {
          console.log(
            `✓ 跳过未分房房间 ${
              room.room_number || room.room_id
            } 的内部冲突检测`
          )
          return
        }

        console.log(
          `✓ 将房间 ${room.room_number || room.room_id} 加入内部冲突检测`
        )

        const start = new Date(room.check_in_time).getTime() // 计算开始时间戳（中文注释）
        const end = new Date(room.check_out_time).getTime() // 计算结束时间戳（中文注释）
        if (!groupByRoom[room.room_id]) groupByRoom[room.room_id] = [] // 初始化分组（中文注释）
        groupByRoom[room.room_id].push({ start, end, room }) // 推入该房间的时间段（中文注释）
      })
      Object.values(groupByRoom).forEach((list) => {
        // 对每个房间的时间段进行检查（中文注释）
        list.sort((a, b) => a.start - b.start) // 按开始时间排序（中文注释）
        for (let i = 1; i < list.length; i++) {
          // 线性检测相邻区间（中文注释）
          const prev = list[i - 1] // 上一个区间（中文注释）
          const curr = list[i] // 当前区间（中文注释）
          if (curr.start < prev.end) {
            // 发生重叠（允许相等视为连续，不重叠）（中文注释）
            const roomLabel = curr.room.room_number || curr.room.room_id // 房间号展示（中文注释）
            internalConflicts.push(
              `${roomLabel} 时间冲突：${this.formatDateTime(
                prev.start
              )} - ${this.formatDateTime(prev.end)} 与 ${this.formatDateTime(
                curr.start
              )} - ${this.formatDateTime(curr.end)}`
            ) // 记录冲突文案（中文注释）
          }
        }
      })
      if (internalConflicts.length > 0) {
        // 如存在冲突（中文注释）
        uni.showModal({
          // 弹出提示并阻止提交（中文注释）
          title: '时间冲突', // 标题（中文注释）
          content: `检测到同一房间内存在重叠时间段，无法保存：\n\n${internalConflicts.join(
            '\n'
          )}`, // 内容（中文注释）
          showCancel: false, // 不提供取消（中文注释）
        })
        return // 阻止后续提交流程（中文注释）
      }

      // 1. 检查房间与库中其它订单的时间冲突（排除自身），防止跨订单冲突（中文注释）
      console.log('========== 开始跨订单冲突检测 ==========')
      for (let i = 0; i < this.roomOrders.length; i++) {
        const room = this.roomOrders[i]

        console.log(`\n房间 ${i + 1}/${this.roomOrders.length}:`)
        console.log(`  - 房间号: ${room.room_number || room.room_id}`)
        console.log(
          `  - is_assigned: ${
            room.is_assigned
          } (类型: ${typeof room.is_assigned})`
        )
        console.log(`  - 严格相等true: ${room.is_assigned === true}`)
        console.log(`  - 入住时间: ${room.check_in_time}`)
        console.log(`  - 退房时间: ${room.check_out_time}`)

        // 只对已分房（is_assigned = true）的房间进行时间冲突检测
        if (room.is_assigned === true) {
          console.log(`  ✓ 开始检查已分房房间的时间冲突`)
          const conflictResult = await this.checkRoomTimeConflictWithDetails(
            room.room_id,
            room.check_in_time,
            room.check_out_time,
            this.currentOrderId // 传递当前订单ID，排除自己（中文注释）
          )

          console.log(`  - 冲突检测结果:`, conflictResult)

          if (conflictResult.hasConflict) {
            console.log(`  ✗ 发现时间冲突！`)
            console.log(
              `  - 冲突订单数量: ${conflictResult.conflictOrders.length}`
            )
            console.log(`  - 冲突订单详情:`, conflictResult.conflictOrders)

            // 构建详细的冲突提示信息
            const roomNumber = room.room_number || `房间ID: ${room.room_id}`
            let conflictMessage = `房间"${roomNumber}"在所选时间段内已被占用，无法保存：\n\n`

            conflictResult.conflictOrders.forEach((order, index) => {
              const tenantName = order.tenant_name || '未知客人'
              const ordId = order.ord_id || '未知订单'
              conflictMessage += `${index + 1}. 订单号: ${ordId}\n`
              conflictMessage += `   客人姓名: ${tenantName}\n`
              conflictMessage += `   时间: ${this.formatDateTime(
                order.check_in_time
              )} 至 ${this.formatDateTime(order.check_out_time)}\n\n`
            })

            // 关闭加载状态，确保弹窗不被遮罩层遮挡
            this.isPageLoading = false

            // 使用自定义高层级弹窗
            this.showCustomModal({
              title: '时间冲突',
              content: conflictMessage,
              showCancel: false,
              confirmText: '确定',
            })
            return
          } else {
            console.log(`  ✓ 无时间冲突`)
          }
        } else {
          // 未分房的房间跳过时间冲突检测
          console.log(`  ⏭️ 跳过未分房房间的跨订单冲突检测`)
        }
      }
      console.log('房间时间冲突检查通过')

      // 2. 直接按"一单多房"更新，不再弹出分割提示（中文注释）
      try {
        await this.updateSingleOrder({ rooms: this.roomOrders }) // 直接更新为一个订单，包含全部房间（中文注释）
        return // 完成后返回（中文注释）
      } catch (error) {
        console.error('保存订单失败:', error) // 打印错误（中文注释）
        uni.showToast({ title: '保存失败: ' + error.message, icon: 'none' }) // 显示失败提示（中文注释）
        return // 结束流程（中文注释）
      }
    },

    // 检查房间时间冲突（返回详细信息）
    async checkRoomTimeConflictWithDetails(
      roomId,
      checkInTime,
      checkOutTime,
      currentOrderId
    ) {
      try {
        console.log(`检查房间${roomId}的时间冲突:`, {
          checkInTime: new Date(checkInTime).toISOString(),
          checkOutTime: new Date(checkOutTime).toISOString(),
          currentOrderId,
        })

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'checkRoomTimeConflictWithDetails',
            data: {
              room_id: roomId,
              hotel_id: this.hotelInfo.hotel_id,
              check_in_time: checkInTime,
              check_out_time: checkOutTime,
              current_order_id: currentOrderId, // 排除当前订单
            },
          },
        })

        if (result.result && result.result.code === 0) {
          const hasConflict = result.result.data.hasConflict
          const conflictOrders = result.result.data.conflictOrders || []

          console.log(`房间${roomId}时间冲突检查结果:`, {
            hasConflict,
            conflictCount: conflictOrders.length,
          })

          return {
            hasConflict,
            conflictOrders,
          }
        } else {
          console.error('检查房间时间冲突失败:', result.result)
          return {
            hasConflict: false,
            conflictOrders: [],
          }
        }
      } catch (error) {
        console.error('检查房间时间冲突异常:', error)
        return {
          hasConflict: false,
          conflictOrders: [],
        }
      }
    },

    // 检查房间时间冲突（旧方法，保留兼容性）
    async checkRoomTimeConflict(
      roomId,
      checkInTime,
      checkOutTime,
      currentOrderId
    ) {
      const result = await this.checkRoomTimeConflictWithDetails(
        roomId,
        checkInTime,
        checkOutTime,
        currentOrderId
      )
      return result.hasConflict
    },

    // 显示分割订单确认对话框
    showSplitOrderConfirmation(groupedOrders) {
      return new Promise((resolve) => {
        // 构建确认信息
        let confirmContent = `检测到${groupedOrders.length}个不连贯的日期段，需要分割为${groupedOrders.length}个独立订单：\n\n`

        groupedOrders.forEach((group, index) => {
          const roomInfo = group.rooms
            .map((room) => {
              const checkInDate = new Date(
                room.check_in_time
              ).toLocaleDateString('zh-CN')
              const checkOutDate = new Date(
                room.check_out_time
              ).toLocaleDateString('zh-CN')
              return `${room.room_id}(${checkInDate}-${checkOutDate})`
            })
            .join('、')

          confirmContent += `订单${index + 1}: ${roomInfo}\n`
        })

        confirmContent += '\n是否确认分割订单？'

        uni.showModal({
          title: '确认分割订单',
          content: confirmContent,
          confirmText: '确认分割',
          cancelText: '取消',
          success: (res) => {
            resolve(res.confirm)
          },
        })
      })
    },

    // 更新单个订单（原有逻辑）
    async updateSingleOrder(group) {
      console.log('========== 开始准备保存数据 ==========')
      console.log('原始房间数据 group.rooms:', group.rooms)

      // 准备房间订单数据（保留原有 ord_room_id/房号/房型，便于后台精确比对与日志展示，中文注释）
      const roomOrders = group.rooms.map((room, index) => {
        const isAssignedValue = room.is_assigned === true

        console.log(
          `房间 ${index + 1} (${room.room_number}) 的 is_assigned 处理:`,
          {
            原始值: room.is_assigned,
            原始值类型: typeof room.is_assigned,
            处理后: isAssignedValue,
            将要保存: isAssignedValue,
          }
        )

        return {
          ord_room_id: room.ord_room_id, // 旧房间明细ID（如有，则视为更新而非新增，中文注释）
          room_id: room.room_id,
          room_number: room.room_number,
          spec_name: room.spec_name,
          check_in_time: room.check_in_time,
          check_in_time_str: this.formatDateTime(room.check_in_time),
          check_out_time: room.check_out_time,
          check_out_time_str: this.formatDateTime(room.check_out_time),
          room_night_price: parseFloat(room.room_night_price) || 0,
          daily_prices: room.daily_prices || {},
          room_status: '已预订',
          is_assigned: isAssignedValue, // 保存 is_assigned 字段，严格判断
        }
      })

      console.log(
        '准备发送到云函数的 roomOrders 数据:',
        JSON.stringify(roomOrders, null, 2)
      )

      // 准备收款记录数据（只保存有效的收款记录）
      const validPayments = this.paymentOrders.filter(
        (payment) =>
          payment.pay_action || payment.pay_type || payment.pay_amount
      )

      const paymentOrders = validPayments.map((payment) => ({
        ord_payments_id: payment.ord_payments_id, // 旧收款明细ID（如有，则视为更新，中文注释）
        pay_action: payment.pay_action,
        pay_type: payment.pay_type,
        pay_amount: parseFloat(payment.pay_amount),
        pay_remark: payment.pay_remark || '',
        operator_id: this.operaterInfo.operater_id, // 创建/修改收款记录的操作员ID（中文注释）
      }))

      // 计算总价
      this.orderForm.total_price = parseFloat(this.calculateTotalPrice())

      // 准备订单数据
      const orderData = {
        ord_id: this.currentOrderId, // 添加订单ID用于更新（中文注释）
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
        total_price: this.orderForm.total_price,
        hotel_id: this.hotelInfo.hotel_id,
      }

      try {
        this.isPageLoading = true
        this.loadingText = '正在保存订单...'

        // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
        let account_type, account_id
        try {
          const accountIdentity = getOrderAccountIdentity(
            this.operaterInfo && this.operaterInfo.operater_id
          )
          account_type = accountIdentity.account_type
          account_id = accountIdentity.account_id
        } catch (e) {
          console.error('[edit-order] 获取账号身份失败:', e.message)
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

        console.log('========== 调用云函数 updateOrder ==========')
        console.log('发送的数据:', {
          action: 'updateOrder',
          orderData,
          roomOrders,
          paymentOrders,
          operater_id: this.operaterInfo.operater_id,
        })

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'updateOrder',
            orderData,
            roomOrders,
            paymentOrders,
            operater_id: this.operaterInfo.operater_id, // 添加操作员ID参数
            account_type,
            account_id,
          },
        })

        console.log('========== 云函数返回结果 ==========')
        console.log('完整返回:', result)
        console.log('result.result:', result.result)

        if (result.result && result.result.code === 0) {
          console.log('✅ 保存成功！')
          // 更新成功后的处理（根据模式不同有不同逻辑，中文注释）
          console.log('[DEBUG-EditOrder] ===== 编辑订单成功 =====')
          console.log(
            '[DEBUG-EditOrder] 当前模式:',
            this.isModal ? '弹窗模式' : '页面模式'
          )
          console.log('[DEBUG-EditOrder] fromPage:', this.fromPage)

          setTimeout(() => {
            uni.showToast({
              title: '保存成功',
              icon: 'success',
              duration: 1500,
              success: () => {
                // 弹窗模式：只通知父组件刷新，不跳转页面（中文注释）
                if (this.isModal) {
                  console.log(
                    '[DEBUG-EditOrder] 弹窗模式：emit success 事件，携带 fromPage:',
                    this.fromPage
                  )
                  this.$emit('success', {
                    action: 'edit_order',
                    ordId: this.currentOrderId,
                    fromPage: this.fromPage,
                  })
                  // 延迟关闭弹窗，让用户看到成功提示（中文注释）
                  setTimeout(() => {
                    console.log('[DEBUG-EditOrder] 弹窗模式：emit close 事件')
                    this.$emit('close')
                  }, 1500)
                } else {
                  // 页面模式：跳转回上一页并携带日期范围参数（中文注释）
                  console.log('[DEBUG-EditOrder] 页面模式：跳转到上一页')
                  setTimeout(() => {
                    this.navigateBackWithDateRange()
                  }, 1500)
                }
              },
            })
          }, 100)
        } else {
          this.isPageLoading = false
          uni.showToast({
            title: (result.result && result.result.message) || '保存失败',
            icon: 'none',
            duration: 2000,
          })
        }
      } catch (e) {
        this.isPageLoading = false
        console.error('更新订单失败:', e)
        uni.showToast({
          title: '保存失败',
          icon: 'none',
          duration: 2000,
        })
      }
    },

    // 返回上一页
    goBack() {
      if (this.isModal) {
        this.$emit('close')
      } else {
        this.navigateBackWithDateRange()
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

    // 处理住客类型变更
    handleTenantTypeChange() {
      // 重置证件类型
      this.orderForm.card_type = ''
    },

    // 选择标记
    selectLabel(icon) {
      this.orderForm.ord_label = icon
    },

    // 修改房间选择处理方法
    async handleRoomChange(index, event) {
      const roomId = event.target.value
      const selectedRoom = this.availableRooms.find(
        (room) => room.room_id === roomId
      )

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
      const checkInTime = lastRoom ? new Date(lastRoom.check_in_time) : now
      const checkOutTime = lastRoom
        ? new Date(lastRoom.check_out_time)
        : tomorrow

      this.roomOrders.push({
        room_id: '',
        check_in_time: checkInTime,
        check_out_time: checkOutTime,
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
      this.paymentOrders.splice(index, 1)
      // 如果删除后没有付款记录了，添加一个空的默认记录
      if (this.paymentOrders.length === 0) {
        this.paymentOrders.push({
          pay_action: '',
          pay_type: '',
          pay_amount: '',
          pay_remark: '',
        })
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

    // 格式化日期时间供 uni-datetime-picker 使用（返回字符串格式）
    formatDateTimeForPicker(timestamp) {
      if (!timestamp) return ''
      const d = new Date(timestamp)
      if (isNaN(d.getTime())) return ''

      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const hour = String(d.getHours()).padStart(2, '0')
      const minute = String(d.getMinutes()).padStart(2, '0')
      const second = String(d.getSeconds()).padStart(2, '0')
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`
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

      // 保存已有的价格设置
      const existingPrices = room.daily_prices || {}

      // 为每个间夜创建价格项（修正版，彻底消除提前一天bug）
      room.daily_prices = {}
      for (let i = 0; i < nightCount; i++) {
        const currentNight = new Date(checkInDay)
        currentNight.setDate(checkInDay.getDate() + i)
        // 生成 'YYYY-MM-DD' 本地日期字符串（不走toISOString，彻底消除提前一天bug）
        const y = currentNight.getFullYear()
        const m = String(currentNight.getMonth() + 1).padStart(2, '0')
        const d = String(currentNight.getDate()).padStart(2, '0')
        const dateKey = `${y}-${m}-${d}`
        room.daily_prices[dateKey] = existingPrices[dateKey] || ''
      }
      // 输出日志（方便debug）
      console.log('每日价格key实际情况:', {
        checkInTime: checkInDate,
        checkInKey: Object.keys(room.daily_prices)[0],
        allKeys: Object.keys(room.daily_prices),
      })
    },

    // 切换是否分房状态（新方法，直接切换）
    toggleIsAssigned(index) {
      if (!this.roomOrders[index]) {
        return
      }

      // 获取当前状态
      const currentValue = this.roomOrders[index].is_assigned

      // 切换状态：true → false, false → true, undefined/null → true
      const newValue = currentValue === true ? false : true

      // 使用 Vue.set 确保响应式更新
      this.$set(this.roomOrders[index], 'is_assigned', newValue)

      console.log(`房间${index + 1}的分房状态已切换:`, {
        旧值: currentValue,
        新值: newValue,
        显示文本: newValue ? '已分房' : '未分房',
      })

      // 强制更新视图
      this.$forceUpdate()
    },

    // 处理是否分房状态变更（保留旧方法以防其他地方调用）
    handleIsAssignedChange(index, event) {
      if (!this.roomOrders[index]) {
        return
      }

      // 获取 checkbox 的选中状态
      const checked = event.detail.value && event.detail.value.length > 0

      // 使用 Vue.set 确保响应式更新
      this.$set(this.roomOrders[index], 'is_assigned', checked)

      console.log(`房间${index + 1}的分房状态已更新为:`, {
        checked: checked,
        is_assigned: this.roomOrders[index].is_assigned,
        显示文本: checked ? '已分房' : '未分房',
      })

      // 强制更新视图
      this.$forceUpdate()
    },

    // 解析日期时间值的通用方法
    parseDateTimeValue(value) {
      console.log('[parseDateTimeValue] 输入值:', value, '类型:', typeof value)

      let timeValue = null

      // 情况1: 直接是数字（时间戳）
      if (typeof value === 'number' && value > 0) {
        timeValue = value
        console.log('[parseDateTimeValue] 数字类型，直接使用:', timeValue)
      }
      // 情况2: 字符串类型
      else if (typeof value === 'string' && value.trim()) {
        // 先尝试作为时间戳解析
        const numValue = parseInt(value)
        if (!isNaN(numValue) && numValue > 1000000000000) {
          // 看起来像毫秒时间戳
          timeValue = numValue
          console.log('[parseDateTimeValue] 字符串时间戳:', timeValue)
        } else if (!isNaN(numValue) && numValue > 1000000000) {
          // 看起来像秒时间戳，转换为毫秒
          timeValue = numValue * 1000
          console.log('[parseDateTimeValue] 秒时间戳转毫秒:', timeValue)
        } else {
          // 尝试作为日期字符串解析 (如 "2025-11-19 14:31")
          const parsed = Date.parse(value.replace(/-/g, '/'))
          if (!isNaN(parsed)) {
            timeValue = parsed
            console.log('[parseDateTimeValue] 日期字符串解析:', timeValue)
          }
        }
      }
      // 情况3: 对象类型（可能是事件对象或组件返回的复杂对象）
      else if (value && typeof value === 'object') {
        // uni-datetime-picker 移动端返回格式: { fulldate: "2025-11-19", time: "14:31" }
        if (value.fulldate) {
          const dateStr = value.time
            ? `${value.fulldate} ${value.time}`
            : value.fulldate
          const parsed = Date.parse(dateStr.replace(/-/g, '/'))
          if (!isNaN(parsed)) {
            timeValue = parsed
            console.log('[parseDateTimeValue] fulldate对象解析:', timeValue)
          }
        }
        // 事件对象格式: event.detail.value
        else if (value.detail && value.detail.value !== undefined) {
          return this.parseDateTimeValue(value.detail.value)
        }
        // 直接有 value 属性
        else if (value.value !== undefined) {
          return this.parseDateTimeValue(value.value)
        }
      }

      console.log('[parseDateTimeValue] 最终返回:', timeValue)
      return timeValue
    },

    // 处理入住时间变更
    async handleCheckInDateChange(timestamp, index) {
      console.log('=== 入住时间处理方法被调用 ===')
      console.log('入住时间变更 - 原始参数:', {
        timestamp,
        index,
        type: typeof timestamp,
      })

      // 防止重复调用
      const callKey = `checkIn_${index}_${timestamp}`
      if (this._lastCheckInCall === callKey) {
        console.log('检测到重复调用，跳过')
        return
      }
      this._lastCheckInCall = callKey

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
      console.log('selectedDate.getTime() 直接调用:', selectedDate.getTime())

      // 直接使用用户选择的时间，不再强制覆盖时分秒
      const newCheckInTime = selectedDate.getTime()
      console.log('新的入住时间戳:', newCheckInTime)
      console.log(
        '新的入住时间格式化:',
        new Date(newCheckInTime).toLocaleString()
      )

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
      } else {
        console.log(
          '保持用户已选择的退房时间:',
          this.formatDateTime(currentCheckOutTime)
        )
      }

      // 重新初始化每日价格
      this.initDailyPrices(this.roomOrders[index])

      console.log('入住时间变更完成:', {
        入住时间: this.formatDateTime(this.roomOrders[index].check_in_time),
        退房时间: this.formatDateTime(this.roomOrders[index].check_out_time),
      })

      // 清除防重复调用标记
      setTimeout(() => {
        this._lastCheckInCall = null
      }, 100)
    },

    // 处理退房时间变更
    async handleCheckOutDateChange(timestamp, index) {
      console.log('=== 退房时间处理方法被调用 ===')
      console.log('退房时间变更 - 原始参数:', {
        timestamp,
        index,
        type: typeof timestamp,
      })

      // 防止重复调用
      const callKey = `checkOut_${index}_${timestamp}`
      if (this._lastCheckOutCall === callKey) {
        console.log('检测到重复调用，跳过')
        return
      }
      this._lastCheckOutCall = callKey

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
      console.log('selectedDate.getTime() 直接调用:', selectedDate.getTime())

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

        // 清除防重复调用标记
        setTimeout(() => {
          this._lastCheckOutCall = null
        }, 100)

        return
      }

      const newCheckOutTime = selectedDate.getTime()
      console.log('新的退房时间戳:', newCheckOutTime)
      console.log(
        '新的退房时间格式化:',
        new Date(newCheckOutTime).toLocaleString()
      )

      // 使用 $set 确保响应式更新
      this.$set(this.roomOrders[index], 'check_out_time', newCheckOutTime)

      // 重新初始化每日价格
      this.initDailyPrices(this.roomOrders[index])

      console.log('退房时间变更完成:', {
        入住时间: this.formatDateTime(this.roomOrders[index].check_in_time),
        退房时间: this.formatDateTime(this.roomOrders[index].check_out_time),
      })

      // 清除防重复调用标记
      setTimeout(() => {
        this._lastCheckOutCall = null
      }, 100)
    },

    // 入住时间变更事件（v-model 双向绑定后的回调）
    onCheckInChange(value, index) {
      console.log('[onCheckInChange] 触发! 值:', value, '索引:', index)
      this.$nextTick(() => {
        // v-model 已经自动更新了 room.check_in_time
        // 这里只需要处理后续逻辑
        const room = this.roomOrders[index]
        if (!room) return

        console.log('[onCheckInChange] 当前房间入住时间:', room.check_in_time)

        // 如果退房时间早于入住时间，自动调整
        if (!room.check_out_time || room.check_out_time <= room.check_in_time) {
          const checkInDate = new Date(room.check_in_time)
          const newCheckOutTime = new Date(checkInDate)
          newCheckOutTime.setDate(newCheckOutTime.getDate() + 1)
          const [outHours, outMinutes] = this.checkOutTime.split(':')
          newCheckOutTime.setHours(
            parseInt(outHours),
            parseInt(outMinutes),
            0,
            0
          )
          this.$set(
            this.roomOrders[index],
            'check_out_time',
            newCheckOutTime.getTime()
          )
          console.log(
            '[onCheckInChange] 自动调整退房时间:',
            this.formatDateTime(newCheckOutTime.getTime())
          )
        }

        // 重新初始化每日价格
        this.initDailyPrices(room)
        this.$forceUpdate()
      })
    },

    // 退房时间变更事件
    onCheckOutChange(value, index) {
      console.log('[onCheckOutChange] 触发! 值:', value, '索引:', index)
      this.$nextTick(() => {
        const room = this.roomOrders[index]
        if (!room) return

        console.log('[onCheckOutChange] 当前房间退房时间:', room.check_out_time)

        // 验证退房时间必须晚于入住时间
        if (room.check_out_time <= room.check_in_time) {
          uni.showToast({
            title: '退房时间必须晚于入住时间',
            icon: 'none',
          })
          // 恢复到入住时间+1天
          const checkInDate = new Date(room.check_in_time)
          const newCheckOutTime = new Date(checkInDate)
          newCheckOutTime.setDate(newCheckOutTime.getDate() + 1)
          const [outHours, outMinutes] = this.checkOutTime.split(':')
          newCheckOutTime.setHours(
            parseInt(outHours),
            parseInt(outMinutes),
            0,
            0
          )
          this.$set(
            this.roomOrders[index],
            'check_out_time',
            newCheckOutTime.getTime()
          )
          return
        }

        // 重新初始化每日价格
        this.initDailyPrices(room)
        this.$forceUpdate()
      })
    },

    // 切换价格下拉菜单
    togglePriceDropdown(index) {
      if (this.currentRoomIndex === index && this.showPriceDropdown) {
        this.hidePriceDropdown()
      } else {
        const room = this.roomOrders[index]
        if (!room.check_in_time || !room.check_out_time) {
          uni.showToast({
            title: '请先设置入住时间和离店时间',
            icon: 'none',
          })
          return
        }

        this.showPriceDropdown = true
        this.currentRoomIndex = index
        this.currentRoom = JSON.parse(JSON.stringify(this.roomOrders[index]))
        this.initDailyPrices(this.currentRoom)
      }
    },

    // 隐藏价格下拉菜单
    hidePriceDropdown() {
      this.showPriceDropdown = false
      setTimeout(() => {
        this.currentRoom = null
        this.currentRoomIndex = -1
      }, 100)
    },

    // 确认价格设置
    confirmPrice() {
      if (this.currentRoomIndex < 0 || !this.currentRoom) return

      this.roomOrders[this.currentRoomIndex].daily_prices = JSON.parse(
        JSON.stringify(this.currentRoom.daily_prices)
      )

      const totalPrice = Object.values(this.currentRoom.daily_prices).reduce(
        (sum, price) => sum + (parseFloat(price) || 0),
        0
      )

      this.roomOrders[this.currentRoomIndex].room_night_price = totalPrice
      this.hidePriceDropdown()
    },

    // 获取排序后的每日价格
    getSortedDailyPrices() {
      if (!this.currentRoom || !this.currentRoom.daily_prices) return {}

      const sortedEntries = Object.entries(this.currentRoom.daily_prices).sort(
        ([dateA], [dateB]) => new Date(dateA) - new Date(dateB)
      )

      const sortedPrices = {}
      sortedEntries.forEach(([date, price]) => {
        sortedPrices[date] = price
      })

      return sortedPrices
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
      this.$forceUpdate()
    },

    // 获取房间价格显示
    getRoomPriceDisplay(room) {
      if (!room) {
        return '请输入价格'
      }

      if (room.daily_prices && Object.keys(room.daily_prices).length > 0) {
        const totalPrice = Object.values(room.daily_prices).reduce(
          (sum, price) => sum + (parseFloat(price) || 0),
          0
        )
        return totalPrice > 0 ? `¥${totalPrice.toFixed(2)}` : '请输入价格'
      }

      if (room.room_night_price && room.room_night_price > 0) {
        return `¥${parseFloat(room.room_night_price).toFixed(2)}`
      }

      return '请输入价格'
    },
    getTodayStart() {
      const today = new Date()
      today.setHours(0, 0, 0, 0) // 设置为今天的00:00:00
      return today.toISOString()
    },
  },
}
</script>

<style lang="scss">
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

/* 弹窗模式高度填充（中文注释） */
.container.modal-mode {
  height: 100%;
  max-height: 100%;
  overflow: hidden;
}
.container.modal-mode .main-content {
  height: calc(100% - 64px);
  max-height: calc(100% - 64px);
  overflow-y: auto;
}
.container.modal-mode .main-content .form-columns {
  min-height: unset;
  height: 95%;
}
.container.modal-mode .form-columns .left-column,
.container.modal-mode .form-columns .middle-column,
.container.modal-mode .form-columns .right-column {
  height: 100%;
  max-height: 100%;
  overflow-y: auto;
}
/* Modal mode: transparent loading overlay like new-order.vue（中文注释） */
.container.modal-mode .page-loading-overlay {
  background: transparent;
  backdrop-filter: none;
}
.container.modal-mode .page-loading-overlay .loading-container {
  background: transparent;
  box-shadow: none;
  border: none;
}

/* 统一：加载遮罩始终透明（含提交后的刷新期间）（中文注释） */
.page-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  backdrop-filter: none;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  .loading-container {
    background: transparent;
    box-shadow: none;
    border: none;
  }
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

    .debug-info {
      font-size: 12px;
      padding: 6px 12px;
      background: rgba(24, 22, 182, 0.2);
      border-radius: 20px;
      backdrop-filter: blur(10px);

      &.order-id {
        font-size: 16px;
        font-weight: 600;
        padding: 8px 16px;
        background: rgba(12, 23, 128, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.4);
        letter-spacing: 1px;
      }
    }
  }

  .right {
    display: flex;
    align-items: center;
    gap: 12px;

    .top-actions {
      display: flex;
      gap: 12px;
      align-items: center;

      .operator-info {
        font-size: 14px;
        color: #606266;
        padding: 8px 16px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
      }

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

        &.btn-primary {
          background: #409eff;
          color: white;

          &:hover {
            background: #66b1ff;
            transform: translateY(-1px);
          }
        }
      }
    }

    .back-btn {
      height: 30px;
      line-height: 30px;
      background: linear-gradient(
        135deg,
        rgba(199, 198, 198, 0.95) 0%,
        rgba(199, 198, 198, 0.95) 100%
      );
      color: #2c3e50;
      border: 2px solid rgb(192, 178, 178);
      border-radius: 18px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 600;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.4),
          transparent
        );
        transition: left 0.5s;
      }

      &:hover {
        background: linear-gradient(
          135deg,
          rgb(133, 128, 128) 0%,
          rgba(133, 128, 128, 1) 100%
        );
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
      max-height: calc(
        100vh - 124px
      ); /* 精确计算: nav(60px) + main-padding(32px) + self-padding(32px) (中文注释) */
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
    }

    .middle-column {
      flex: 1;
      min-width: 600px;
      position: relative;
      max-height: calc(
        100vh - 124px
      ); /* 精确计算: nav(60px) + main-padding(32px) + self-padding(32px) (中文注释) */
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
              width: 200px;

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

            .date-selection-area {
              display: flex;
              align-items: center;
            }

            .date-select {
              width: 160px;

              .datetime-picker {
                position: relative;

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

            /* 是否分房 Checkbox 样式 */
            .is-assigned-checkbox {
              display: flex;
              align-items: center;
              margin: 0 4px;
              cursor: pointer;
              user-select: none;

              .checkbox-wrapper {
                display: flex;
                align-items: center;
                gap: 4px;

                .custom-checkbox {
                  width: 16px;
                  height: 16px;
                  border: 2px solid #dcdfe6;
                  border-radius: 3px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  transition: all 0.3s ease;
                  background: #fff;

                  &.checked {
                    background: #409eff;
                    border-color: #409eff;

                    .check-icon {
                      color: #fff;
                      font-size: 12px;
                      font-weight: bold;
                      line-height: 1;
                    }
                  }

                  &:hover {
                    border-color: #409eff;
                  }
                }

                .checkbox-text {
                  font-size: 12px;
                  font-weight: 400;
                  padding: 3px 8px;
                  border-radius: 4px;
                  transition: all 0.3s ease;
                  white-space: nowrap;

                  &.assigned {
                    color: #27ae60;
                    background: linear-gradient(
                      135deg,
                      rgba(88, 214, 141, 0.1) 0%,
                      rgba(39, 174, 96, 0.1) 100%
                    );
                    border: 1px solid rgba(39, 174, 96, 0.3);
                  }

                  &.unassigned {
                    color: #ff9800;
                    background: linear-gradient(
                      135deg,
                      rgba(255, 152, 0, 0.1) 0%,
                      rgba(245, 124, 0, 0.1) 100%
                    );
                    border: 1px solid rgba(255, 152, 0, 0.3);
                  }
                }
              }

              &:hover {
                .checkbox-wrapper {
                  .checkbox-text {
                    opacity: 0.8;
                    transform: scale(1.05);
                  }
                }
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

                    .date-label {
                      font-size: 13px;
                      color: #606266;
                      width: 60px;
                    }

                    .price-input-group {
                      display: flex;
                      align-items: center;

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
      max-height: calc(
        100vh - 124px
      ); /* 精确计算: nav(60px) + main-padding(32px) + self-padding(32px) (中文注释) */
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

/* 页面加载提示样式 */
.page-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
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
    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.8);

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

/* 自定义高层级弹窗样式 */
.custom-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999; // 超高层级，确保在所有元素之上
  animation: fadeIn 0.2s ease;

  .custom-modal-container {
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
    min-width: 400px;
    max-width: 600px;
    max-height: 80vh;
    overflow: hidden;
    animation: slideUp 0.3s ease;

    .custom-modal-header {
      padding: 20px 24px;
      border-bottom: 1px solid #e8ecef;
      background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);

      .custom-modal-title {
        font-size: 18px;
        font-weight: 600;
        color: #2c3e50;
      }
    }

    .custom-modal-content {
      padding: 24px;
      max-height: 50vh;
      overflow-y: auto;

      .custom-modal-text {
        font-size: 15px;
        color: #606266;
        line-height: 1.8;
        white-space: pre-wrap;
        word-break: break-word;
      }
    }

    .custom-modal-footer {
      padding: 16px 24px;
      border-top: 1px solid #e8ecef;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      background: #fafbfc;

      .custom-modal-btn {
        padding: 10px 24px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.3s ease;
        border: none;
        outline: none;

        &.cancel-btn {
          background: #fff;
          color: #606266;
          border: 1px solid #dcdfe6;

          &:hover {
            background: #f5f7fa;
            border-color: #c0c4cc;
          }
        }

        &.confirm-btn {
          background: linear-gradient(135deg, #409eff 0%, #3a8ee6 100%);
          color: #fff;
          box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);

          &:hover {
            background: linear-gradient(135deg, #3a8ee6 0%, #337ecc 100%);
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
            transform: translateY(-1px);
          }
        }
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 滚动条美化样式（增强可见性，便于无滑轮鼠标用户操作）（中文注释） */
.left-column::-webkit-scrollbar,
.middle-column::-webkit-scrollbar,
.right-column::-webkit-scrollbar {
  width: 12px; /* 从6px加宽到12px，更容易点击（中文注释） */
}

.left-column::-webkit-scrollbar-track,
.middle-column::-webkit-scrollbar-track,
.right-column::-webkit-scrollbar-track {
  background: #e8ecef; /* 更深的轨道颜色，增强对比度（中文注释） */
  border-radius: 6px;
  border: 1px solid #d5dbdb; /* 添加边框使轨道更明显（中文注释） */
}

.left-column::-webkit-scrollbar-thumb,
.middle-column::-webkit-scrollbar-thumb,
.right-column::-webkit-scrollbar-thumb {
  background: linear-gradient(
    180deg,
    #3498db 0%,
    #2980b9 100%
  ); /* 使用蓝色渐变，更醒目（中文注释） */
  border-radius: 6px;
  border: 1px solid #2471a3; /* 添加深色边框（中文注释） */
  box-shadow: 0 2px 4px rgba(52, 152, 219, 0.3); /* 添加阴影效果（中文注释） */
}

.left-column::-webkit-scrollbar-thumb:hover,
.middle-column::-webkit-scrollbar-thumb:hover,
.right-column::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(
    180deg,
    #5dade2 0%,
    #3498db 100%
  ); /* 悬停时更亮的蓝色（中文注释） */
  box-shadow: 0 2px 6px rgba(52, 152, 219, 0.5); /* 悬停时增强阴影（中文注释） */
}

.left-column::-webkit-scrollbar-thumb:active,
.middle-column::-webkit-scrollbar-thumb:active,
.right-column::-webkit-scrollbar-thumb:active {
  background: linear-gradient(
    180deg,
    #2980b9 0%,
    #1f5f8b 100%
  ); /* 点击时更深的颜色（中文注释） */
}

/* Firefox 滚动条样式（中文注释） */
.left-column,
.middle-column,
.right-column {
  scrollbar-width: auto; /* Firefox: 使用标准宽度滚动条（中文注释） */
  scrollbar-color: #3498db #e8ecef; /* Firefox: 滑块颜色 轨道颜色（中文注释） */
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
.companion-add-btn:hover {
  background: #d9ecff;
}
.companion-add-btn::after {
  border: none;
}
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
