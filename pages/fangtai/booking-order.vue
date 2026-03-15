<template>
  <view class="container" :class="{ 'modal-mode': isModal }">
    <!-- 通通锁密码管理弹窗（中文注释） -->
    <uni-popup
      ref="lockPasswordsPopup"
      type="center"
      :mask-click="false"
      v-if="showLockPasswordsModal"
    >
      <view
        style="
          width: 1400px;
          max-width: 98vw;
          height: 92vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: auto; height: 100%">
          <TtLockPwdList
            :isModal="true"
            :lockIdProp="lockPasswordsParams.lockId"
            :lockData="''"
            @close="closeLockPasswordsModal"
            :relation-id="lockPasswordsParams.relationId"
            :room-id="lockPasswordsParams.roomId"
            :check-in-time-str="lockPasswordsParams.checkInTimeStr"
            :check-out-time-str="lockPasswordsParams.checkOutTimeStr"
            :tenant-name="lockPasswordsParams.tenantName"
          />
        </view>
      </view>
    </uni-popup>
    <!-- 顶部导航栏 -->
    <view class="nav-header">
      <view class="left">
        <text class="title">{{
          effectiveBusinessType === 'checkout' ? '办理退房' : '办理入住'
        }}</text>
        <text class="debug-info order-id" v-if="ordId">ID: {{ ordId }}</text>
      </view>
      <view class="right">
        <view class="top-actions">
          <text class="operator-info">操作人：{{ operaterName }}</text>
          <button
            v-if="effectiveBusinessType === 'checkout'"
            class="top-btn btn-warning"
            @click="handleCheckOut"
          >
            办理退房
          </button>
          <button v-else class="top-btn btn-success" @click="handleCheckIn">
            办理入住
          </button>
          <!-- 新增：取消入住/取消退房 按钮（中文注释） -->
          <button
            v-if="effectiveBusinessType === 'checkin'"
            class="top-btn btn-danger"
            @click="handleCancelCheckIn"
          >
            取消入住
          </button>
          <button
            v-if="effectiveBusinessType === 'checkout'"
            class="top-btn btn-danger"
            @click="handleCancelCheckOut"
          >
            取消退房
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
        <!-- 左侧列：基本信息（只读） -->
        <view class="left-column">
          <view class="section-title">基本信息</view>
          <!-- 姓名、住客类型、手机号 -->
          <view class="form-item">
            <input
              class="input readonly"
              v-model="orderForm.tenant_name"
              placeholder="姓名【必填】"
              readonly
            />
          </view>

          <view class="form-item">
            <select
              class="select readonly"
              v-model="orderForm.tenant_type"
              disabled
            >
              <option value="">选择住客类型</option>
              <option value="内宾">内宾</option>
              <option value="外宾">外宾</option>
            </select>
          </view>

          <view class="form-item">
            <input
              class="input readonly"
              v-model="orderForm.phone"
              placeholder="请输入手机号"
              type="number"
              maxlength="11"
              readonly
            />
          </view>

          <!-- 证件类型、证件号 -->
          <view class="form-item">
            <select
              class="select readonly"
              v-model="orderForm.card_type"
              disabled
            >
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
              class="input readonly"
              v-model="orderForm.card_no"
              placeholder="请输入证件号码"
              readonly
            />
          </view>

          <!-- 客源、支付方式 -->
          <view class="form-item">
            <select
              class="select readonly"
              v-model="orderForm.ord_from"
              disabled
            >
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
            <select
              class="select readonly"
              v-model="orderForm.ord_pay_type"
              disabled
            >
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
              placeholder="请输入备注信息"
              class="textarea readonly"
              readonly
            ></textarea>
          </view>

          <!-- 同行人员（只读） -->
          <view class="form-item">
            <text class="label">同行人员</text>
            <textarea
              :value="orderForm.companion_info"
              placeholder="-"
              class="textarea readonly companion-textarea"
              readonly
            />
          </view>

          <!-- 标记 -->
          <view class="form-item">
            <text class="label">标记</text>
            <view class="label-icons">
              <view
                v-for="icon in labelIcons"
                :key="icon"
                class="label-icon"
                :class="{ selected: orderForm.ord_label === icon }"
              >
                <text class="icon">{{ icon }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 中间列：房间信息（只读） -->
        <view class="middle-column">
          <!-- 标题行包含全选框（中文注释） -->
          <view class="section-title-row">
            <view class="section-title">房间信息</view>
            <view class="select-all-wrapper">
              <checkbox-group @change="handleSelectAllChange">
                <label class="select-all-label">
                  <checkbox
                    :checked="isAllSelected"
                    :class="{ indeterminate: isIndeterminate }"
                  />
                  <text class="select-all-text">全选</text>
                </label>
              </checkbox-group>
            </view>
          </view>
          <!-- 房间订单列表 -->
          <view class="room-orders">
            <view
              v-for="(room, index) in roomOrders"
              :key="index"
              class="room-order-item"
            >
              <view class="room-info-row">
                <!-- 多选框：选择要办理的房间（中文注释） -->
                <view class="room-checkbox">
                  <!-- 使用 uni-app 的 checkbox 组件，保证跨端显示（中文注释） -->
                  <checkbox-group
                    @change="onSingleCheckboxChange(index, $event)"
                  >
                    <label class="room-check-label">
                      <checkbox
                        :value="room.ord_room_id"
                        :checked="room.selected"
                        :disabled="isCheckboxDisabled(room)"
                      />
                    </label>
                  </checkbox-group>
                </view>
                <!-- 房间选择（只读） -->
                <view class="room-select">
                  <select
                    class="room-selector readonly"
                    v-model="room.room_id"
                    disabled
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

                <!-- 房态状态展示：显示 fangtai_ord_room 的 room_status（中文注释） -->
                <view
                  class="room-status-badge"
                  :class="getRoomStatusClass(room.room_status)"
                >
                  {{ room.room_status }}
                </view>

                <!-- 日期选择区域（只读） -->
                <view class="date-selection-area">
                  <!-- 入住时间 -->
                  <view class="date-select">
                    <view class="datetime-picker readonly">
                      <view class="picker-value readonly">
                        {{ formatDateTime(room.check_in_time) }}
                      </view>
                    </view>
                  </view>

                  <!-- 日期分隔符 -->
                  <view class="date-separator">
                    <text class="separator-text">至</text>
                  </view>

                  <!-- 离店时间 -->
                  <view class="date-select">
                    <view class="datetime-picker readonly">
                      <view class="picker-value readonly">
                        {{ formatDateTime(room.check_out_time) }}
                      </view>
                    </view>
                  </view>
                </view>

                <!-- 房间价格（只读） -->
                <view class="price-select readonly">
                  <!-- 价格与锁操作区域容器（中文注释） -->
                  <view
                    class="price-button readonly"
                    :class="{ compact: effectiveBusinessType === 'checkin' }"
                  >
                    <!-- 价格按钮，根据办理入住场景变窄（中文注释） -->
                    <text>{{ getRoomPriceDisplay(room) }}</text>
                    <!-- 显示价格文案（中文注释） -->
                  </view>
                  <view
                    v-if="
                      room && room.lock_binding && room.lock_binding.relation_id
                    "
                    class="lock-icon"
                    @click="openLockPasswords(room)"
                  >
                    <!-- 无论入住/退房，只要房间已绑定锁则显示小锁图标（中文注释） -->
                    🔐
                    <!-- 小锁图标（中文注释） -->
                  </view>
                </view>
              </view>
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
                <view
                  class="payment-select"
                  @click="handlePaymentFieldClick(payment, '款项类别')"
                >
                  <select
                    class="payment-selector"
                    :class="{ readonly: payment.is_existing }"
                    v-model="payment.pay_action"
                    :disabled="payment.is_existing"
                  >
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
                <view
                  class="payment-select"
                  @click="handlePaymentFieldClick(payment, '付款方式')"
                >
                  <select
                    class="payment-selector"
                    :class="{ readonly: payment.is_existing }"
                    v-model="payment.pay_type"
                    :disabled="payment.is_existing"
                  >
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
                <view
                  class="amount-input"
                  @click="handlePaymentFieldClick(payment, '金额')"
                >
                  <input
                    type="digit"
                    class="amount-field"
                    :class="{ readonly: payment.is_existing }"
                    v-model="payment.pay_amount"
                    placeholder="请输入金额"
                    :readonly="payment.is_existing"
                    :disabled="payment.is_existing"
                  />
                </view>

                <!-- 备注输入 -->
                <view
                  class="remark-input"
                  @click="handlePaymentFieldClick(payment, '备注')"
                >
                  <input
                    type="text"
                    class="remark-field"
                    :class="{ readonly: payment.is_existing }"
                    v-model="payment.pay_remark"
                    placeholder="请输入备注"
                    :readonly="payment.is_existing"
                    :disabled="payment.is_existing"
                  />
                </view>

                <!-- 删除按钮（历史记录不显示删除按钮） -->
                <view
                  class="delete-btn"
                  @click="removePayment(index)"
                  v-if="!payment.is_existing && paymentOrders.length > 1"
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

            <view class="info-section">
              <text class="section-subtitle">{{
                effectiveBusinessType === 'checkout' ? '退房须知' : '入住须知'
              }}</text>
              <view class="notice-list">
                <text class="notice-item">• 请确认客人身份信息无误</text>
                <text class="notice-item">• 请确认收款信息完整准确</text>
                <text
                  v-if="effectiveBusinessType === 'checkout'"
                  class="notice-item"
                  >• 办理退房后将更新房间状态</text
                >
                <text v-else class="notice-item"
                  >• 办理入住后将更新房间状态</text
                >
                <text
                  v-if="effectiveBusinessType === 'checkout'"
                  class="notice-item"
                  >• 退房后房间状态将变为"脏房"</text
                >
                <text v-else class="notice-item"
                  >• 入住后房间状态将变为"已入住"</text
                >
              </view>
            </view>

            <view class="info-section">
              <text class="section-subtitle">操作提示</text>
              <view class="policy-list">
                <text class="policy-item">• 基本信息不可修改</text>
                <text class="policy-item">• 房间信息不可修改</text>
                <text class="policy-item">• 可添加或修改收款记录</text>
                <text
                  v-if="effectiveBusinessType === 'checkout'"
                  class="policy-item"
                  >• 确认无误后点击"办理退房"</text
                >
                <text v-else class="policy-item"
                  >• 确认无误后点击"办理入住"</text
                >
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
const { getOrderAccountIdentity } = require('./pms-session-util.js')

export default {
  components: {
    // 注册外部组件（中文注释）
    uniPopup: () =>
      import('@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'), // 弹窗组件（中文注释）
    TtLockPwdList: () => import('@/pages/fangtai/tt_lock_pwd_list.vue'), // 通通锁密码管理（中文注释）
  },
  props: {
    // 弹窗模式入参（中文注释）
    isModal: { type: Boolean, default: false }, // 弹窗模式（中文注释）
    ordId: { type: String, default: '' }, // 订单ID（中文注释）
    startDate: { type: String, default: '' }, // 起始日期（中文注释）
    endDate: { type: String, default: '' }, // 结束日期（中文注释）
    businessType: { type: String, default: 'checkin' }, // 业务类型（中文注释）
    fromPage: { type: String, default: '' }, // 来源页面标识：'index'=房态页，'order-list'=订单列表页（中文注释）
  },
  created() {
    // 弹窗模式初始化（中文注释）
    try {
      if (!this.isModal) return
      if (!this.checkLoginStatus()) return
      // 弹窗模式下，ordId 已通过 props 传入，无需赋值（中文注释）
      console.log('弹窗模式 created：ordId =', this.ordId)
      const s = this.startDate
      const e = this.endDate
      if (s && e) {
        this.dateRangeParams = { startDate: s, endDate: e }
      }
      // 业务类型无需赋值（弹窗模式直接使用 props.businessType）（中文注释）
      this.setPageTitle()
      this.initPageData()
    } catch (e) {}
  },
  data() {
    return {
      localOrdId: '', // 页面模式下的订单ID（弹窗模式使用 props.ordId）（中文注释）
      hotelInfo: {},
      operaterInfo: {}, // 当前操作员信息
      operaterName: '', // 添加操作人姓名字段
      checkInTime: '14:00',
      checkOutTime: '12:00',
      isPageLoading: true, // 页面整体加载状态
      loadingText: '正在加载订单数据...', // 加载提示文本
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
      // 款项类别选项
      payActionOptions: ['收款', '收押金', '其他消费', '退押金', '退款'],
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
      localBusinessType: '', // 页面模式业务类型（弹窗模式使用 props.businessType）（中文注释）
      // 锁密码弹窗控制与参数（中文注释）
      showLockPasswordsModal: false, // 是否显示锁密码管理弹窗（中文注释）
      lockPasswordsParams: {
        // 锁密码管理弹窗参数（中文注释）
        lockId: '', // 锁ID（中文注释）
        relationId: '', // 绑定关系ID（中文注释）
        ordRoomId: '', // 订单房间明细ID（中文注释）
        checkInTimeStr: '', // 入住时间字符串（中文注释）
        checkOutTimeStr: '', // 离店时间字符串（中文注释）
        tenantName: '', // 客户姓名（中文注释）
      },
    }
  },
  onLoad(options) {
    console.log('办理入住页面加载，接收到的参数:', options)

    // 检查登录状态
    if (!this.checkLoginStatus()) {
      return
    }

    // 弹窗模式：使用 props 中的 ordId；页面模式：从 URL 参数读取（中文注释）
    if (this.isModal) {
      // 弹窗模式：ordId 已通过 props 传入，直接使用（中文注释）
      if (!this.ordId) {
        console.error('弹窗模式：未接收到 ordId prop')
        uni.showToast({
          title: '缺少订单ID参数',
          icon: 'none',
        })
        return
      }
      console.log('弹窗模式：使用 props.ordId =', this.ordId)
    } else {
      // 页面模式：从 URL 参数读取（中文注释）
      if (options.ord_id) {
        this.localOrdId = options.ord_id
        console.log('页面模式：从 URL 设置 ord_id =', this.localOrdId)
      } else {
        console.error('页面模式：未接收到 ord_id 参数')
        uni.showToast({
          title: '缺少订单ID参数',
          icon: 'none',
        })
        return
      }
    }

    // 保存日期范围参数（弹窗优先）（中文注释）
    const s = this.startDate || options.startDate
    const e = this.endDate || options.endDate
    if (s && e) {
      this.dateRangeParams = { startDate: s, endDate: e }
      console.log('保存传递的日期范围参数:', this.dateRangeParams)
    }

    // 业务类型（弹窗优先）（中文注释）
    if (!this.isModal) {
      this.localBusinessType = options.business_type || 'checkin'
    }

    // 根据业务类型设置页面标题
    this.setPageTitle()

    // 初始化页面数据
    this.initPageData()
  },
  computed: {
    // 统一业务类型：弹窗模式使用 props.businessType，页面模式使用 localBusinessType（中文注释）
    effectiveBusinessType() {
      return this.isModal
        ? this.businessType || 'checkin'
        : this.localBusinessType || 'checkin'
    },
    // 计算当前使用的订单ID：弹窗模式用 props，页面模式用 localOrdId（中文注释）
    currentOrdId() {
      return this.isModal ? this.ordId : this.localOrdId
    },

    // 计算是否全选：仅统计未禁用的房间（中文注释）
    isAllSelected() {
      try {
        const enabledRooms = this.roomOrders.filter(
          (r) => !this.isCheckboxDisabled(r)
        )
        if (enabledRooms.length === 0) return false
        return enabledRooms.every((r) => r.selected)
      } catch (e) {
        return false
      }
    },
    // 计算是否部分选中：用于显示半选状态（中文注释）
    isIndeterminate() {
      try {
        const enabledRooms = this.roomOrders.filter(
          (r) => !this.isCheckboxDisabled(r)
        )
        if (enabledRooms.length === 0) return false
        const selectedCount = enabledRooms.filter((r) => r.selected).length
        return selectedCount > 0 && selectedCount < enabledRooms.length
      } catch (e) {
        return false
      }
    },
  },
  methods: {
    // 全选/反选处理：仅影响未禁用的房间（中文注释）
    handleSelectAllChange(e) {
      try {
        const checked =
          e && e.detail && e.detail.value && e.detail.value.length > 0
        // 遍历所有房间，仅更新未禁用的房间（中文注释）
        this.roomOrders.forEach((room, index) => {
          if (!this.isCheckboxDisabled(room)) {
            this.$set(this.roomOrders[index], 'selected', checked)
          }
        })
      } catch (err) {
        console.warn('全选处理错误:', err)
      }
    },
    // 复选框禁用规则：依据业务类型与 room_status 禁用不允许办理的房间（中文注释）
    isCheckboxDisabled(room) {
      try {
        const status = room && room.room_status
        if (this.effectiveBusinessType === 'checkout') {
          // 办理退房：对“已预订”的房间禁用勾选（中文注释）
          return status === '已预订'
        }
        // 办理入住：对“已退房”的房间禁用勾选（中文注释）
        return status === '已退房'
      } catch (e) {
        return false
      }
    },
    // 单个复选框变更（中文注释）
    onSingleCheckboxChange(index, e) {
      try {
        const checkedValues = (e && e.detail && e.detail.value) || [] // 当前group被选中的value数组（中文注释）
        // 若有值即选中，否则取消（中文注释）
        this.$set(this.roomOrders[index], 'selected', checkedValues.length > 0)
      } catch (err) {
        console.warn('checkbox change error', err)
      }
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
        console.log('开始加载订单详情，ord_id:', this.ordId)

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getOrderDetail',
            ord_id: this.currentOrdId,
          },
        })

        console.log('云函数调用完成，原始结果:', result)

        if (result.result && result.result.code === 0) {
          console.log('云函数调用成功，开始处理数据')

          const orderData = result.result.data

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

          // 填充房间订单信息（根据 fangtai_ord_room 的 room_status 决定是否默认勾选）（中文注释）
          const allRooms = (orderData.roomOrders || []).map((room) => {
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

            // 依据房间明细状态设置默认选择（中文注释）
            const status = room.room_status || ''
            const defaultSelected =
              this.businessType === 'checkin'
                ? status === '已预订'
                : status === '已入住'

            return {
              ord_room_id: room.ord_room_id || room._id || '', // 透传明细ID（中文注释）
              room_id: room.room_id,
              room_number: room.room_number,
              check_in_time: new Date(room.check_in_time_str).getTime(),
              check_out_time: new Date(room.check_out_time_str).getTime(),
              check_in_time_str: room.check_in_time_str || '', // 原始入住时间字符串（中文注释）
              check_out_time_str: room.check_out_time_str || '', // 原始离店时间字符串（中文注释）
              room_night_price: parseFloat(room.room_night_price) || 0,
              daily_prices: dailyPrices,
              room_status: status, // 明细状态（中文注释）
              selected: defaultSelected, // 默认选中逻辑（中文注释）
            }
          })

          // 需求变更：无论办理入住/退房，均显示该订单下的所有房间明细（中文注释）
          // 仍按业务类型设置默认选中，但不再过滤列表（中文注释）
          this.roomOrders = allRooms

          // 填充收款记录信息（保留 ord_payments_id 用于区分历史记录）
          console.log('[DEBUG] 原始收款记录数据:', orderData.paymentOrders)
          this.paymentOrders = (orderData.paymentOrders || []).map(
            (payment) => {
              const hasId = !!(payment.ord_payments_id || payment._id)
              console.log('[DEBUG] 收款记录:', {
                ord_payments_id: payment.ord_payments_id,
                _id: payment._id,
                pay_action: payment.pay_action,
                is_existing: hasId,
              })
              return {
                ord_payments_id: payment.ord_payments_id || payment._id || '', // 保留唯一标识
                pay_action: payment.pay_action || '',
                pay_type: payment.pay_type || '',
                pay_amount: payment.pay_amount || '',
                pay_remark: payment.pay_remark || '',
                is_existing: hasId, // 标记是否为已存在的记录
              }
            }
          )
          console.log('[DEBUG] 处理后的收款记录:', this.paymentOrders)

          // 总是添加一条新的空记录供用户填写（无论是否有历史记录）
          this.paymentOrders.push({
            ord_payments_id: '', // 新记录没有ID
            pay_action: '',
            pay_type: '',
            pay_amount: '',
            pay_remark: '',
            is_existing: false, // 标记为新记录
          })

          console.log('订单数据加载完成:', {
            订单信息: this.orderForm,
            房间订单: this.roomOrders,
            收款记录: this.paymentOrders,
          })

          // 无论办理入住/退房，均为每个房间查询锁绑定并标记（中文注释）
          try {
            await this.fetchAllRoomBindings()
          } catch (e) {
            console.warn('查询锁绑定失败(忽略):', e)
          }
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

    // 批量查询当前订单房间的锁绑定信息（中文注释）
    async fetchAllRoomBindings() {
      try {
        // 异常保护（中文注释）
        const hotelId = this.hotelInfo && this.hotelInfo.hotel_id // 获取酒店ID（中文注释）
        if (!hotelId) return // 无酒店ID则跳过（中文注释）
        for (let i = 0; i < this.roomOrders.length; i++) {
          // 遍历房间明细（中文注释）
          const room = this.roomOrders[i] // 当前房间对象（中文注释）
          if (!room || !room.room_id) continue // 缺少room_id跳过（中文注释）
          try {
            // 单条查询保护（中文注释）
            const res = await uniCloud.callFunction({
              // 调用云函数查询绑定（中文注释）
              name: 'ttlock-manager', // 云函数名（中文注释）
              data: {
                action: 'get_room_binding_by_room',
                data: {
                  hotel_id: hotelId,
                  room_id: room.room_id,
                  lock_brand: '通通锁',
                },
              }, // 传参（中文注释）
            })
            const binding =
              res && res.result && res.result.data && res.result.data.binding // 读取绑定数据（中文注释）
            this.$set(this.roomOrders[i], 'lock_binding', binding || null) // 写入到房间对象（中文注释）
          } catch (e) {
            this.$set(this.roomOrders[i], 'lock_binding', null)
          } // 出错则记为空（中文注释）
        }
      } catch (e) {
        console.warn('fetchAllRoomBindings error:', e)
      } // 整体错误警告（中文注释）
    },

    // 打开锁密码管理弹窗（中文注释）
    openLockPasswords(room) {
      try {
        // 异常保护（中文注释）
        if (!room || !room.lock_binding || !room.lock_binding.lock_id) {
          uni.showToast({ title: '未找到锁绑定', icon: 'none' })
          return
        } // 校验绑定（中文注释）
        const lockId = room.lock_binding.lock_id // 读取锁ID（中文注释）
        const relationId = room.lock_binding.relation_id // 读取关系ID（中文注释）
        const ordRoomId = room.ord_room_id // 明细ID（中文注释）
        const roomId = room.room_id // 房间ID（中文注释）
        const checkInStr =
          room.check_in_time_str || this.formatDateTime(room.check_in_time) // 入住时间字符串（中文注释）
        const checkOutStr =
          room.check_out_time_str || this.formatDateTime(room.check_out_time) // 离店时间字符串（中文注释）
        const tenantName = this.orderForm && this.orderForm.tenant_name // 客户姓名（中文注释）

        this.lockPasswordsParams = {
          // 赋值弹窗参数（中文注释）
          lockId: lockId,
          relationId: relationId,
          ordRoomId: ordRoomId,
          roomId: roomId,
          checkInTimeStr: checkInStr,
          checkOutTimeStr: checkOutStr,
          tenantName: tenantName || '',
        }
        this.showLockPasswordsModal = true // 显示弹窗（中文注释）
        this.$nextTick(() => {
          try {
            this.$refs.lockPasswordsPopup &&
              this.$refs.lockPasswordsPopup.open()
          } catch (e) {}
        }) // 打开弹窗（中文注释）
      } catch (e) {
        console.error('openLockPasswords error:', e)
      } // 错误输出（中文注释）
    },

    // 关闭锁密码管理弹窗（中文注释）
    closeLockPasswordsModal() {
      this.showLockPasswordsModal = false // 隐藏标志（中文注释）
      try {
        this.$refs.lockPasswordsPopup && this.$refs.lockPasswordsPopup.close()
      } catch (e) {} // 关闭弹窗（中文注释）
    },

    // 办理入住
    async handleCheckIn() {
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

      // 准备收款记录数据（只保存有效的收款记录）
      // ⭐ 重要：必须传递 ord_payments_id，云函数根据此字段区分历史记录和新增记录
      const paymentOrders = validPayments.map((payment) => ({
        ord_payments_id: payment.ord_payments_id || '', // 历史记录的ID，用于区分新增和已存在的记录
        pay_action: payment.pay_action,
        pay_type: payment.pay_type,
        pay_amount: parseFloat(payment.pay_amount),
        pay_remark: payment.pay_remark || '',
        operator_id: this.operaterInfo.operater_id, // 创建收款记录的操作员ID（中文注释）
      }))
      // 选中的房间明细（中文注释）
      const selectedOrdRoomIds = this.roomOrders
        .filter((r) => r && r.selected)
        .map((r) => r && (r.ord_room_id || r._id))
        .filter(Boolean)
      console.log(
        '[CheckIn] 当前选中明细IDs:',
        selectedOrdRoomIds,
        '原始明细:',
        this.roomOrders.map((r) => ({
          ord_room_id: r.ord_room_id,
          _id: r._id,
          selected: r.selected,
          room_status: r.room_status,
        }))
      ) // 调试：打印选中IDs与原始数据（中文注释）
      if (selectedOrdRoomIds.length === 0) {
        uni.showToast({
          title: '请至少选择一个房间',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      // 规则校验：仅“已预订”的房间可办理入住（中文注释）
      const selectedRoomsForCheckIn = this.roomOrders.filter(
        (r) => r && r.selected
      )
      const invalidCheckIn = selectedRoomsForCheckIn.filter(
        (r) => r.room_status !== '已预订'
      )
      if (invalidCheckIn.length > 0) {
        uni.showToast({
          title: '仅已预订的房间可办理入住',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      try {
        this.isPageLoading = true
        this.loadingText = '正在办理入住...'

        // 确保有操作人信息
        if (!this.operaterInfo || !this.operaterInfo.operater_id) {
          console.error('缺少操作人信息')
          this.isPageLoading = false
          uni.showToast({
            title: '缺少操作人信息，请重新登录',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
        const { account_type, account_id } = getOrderAccountIdentity(
          this.operaterInfo && this.operaterInfo.operater_id
        )

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'checkInOrder',
            ord_id: this.currentOrdId,
            paymentOrders,
            operater_id: this.operaterInfo.operater_id,
            account_type,
            account_id,
            selected_ord_room_ids: selectedOrdRoomIds, // 仅办理选中的房间（中文注释）
          },
        })

        if (result.result && result.result.code === 0) {
          // 成功后记录到 hotel_operater_logs（中文注释）
          try {
            await this.addOperaterLog('办理入住', {
              // 动作：办理入住（中文注释）
              operation_type: 'check_in', // 操作类型（中文注释）
              ord_id: this.currentOrdId, // 订单ID（中文注释）
              tenant_name: this.orderForm.tenant_name || '', // 客人姓名（中文注释）
              selected_ord_room_ids: selectedOrdRoomIds, // 本次办理的明细IDs（中文注释）
              payment_orders: paymentOrders, // 本次收款记录快照（中文注释）
            })
          } catch (logErr) {
            console.warn('写入hotel_operater_logs失败(不影响流程):', logErr)
          }
          // 办理入住成功后的处理（根据模式不同有不同逻辑，中文注释）
          console.log('[DEBUG-CheckIn] ===== 办理入住成功 =====')
          console.log(
            '[DEBUG-CheckIn] 当前模式:',
            this.isModal ? '弹窗模式' : '页面模式'
          )
          console.log('[DEBUG-CheckIn] fromPage:', this.fromPage)
          console.log('[DEBUG-CheckIn] ordId:', this.ordId)

          // 弹窗模式：只通知父组件刷新，不跳转页面（中文注释）
          if (this.isModal) {
            console.log(
              '[DEBUG-CheckIn] ========== 即将 emit success 事件 =========='
            )
            console.log('[DEBUG-CheckIn] 准备 emit 的数据:', {
              action: 'check_in',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })

            // 立即 emit success 事件（中文注释）
            this.$emit('success', {
              action: 'check_in',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })
            console.log(
              '[DEBUG-CheckIn] ========== success 事件已 emit =========='
            )

            // 显示成功提示并延迟关闭弹窗（中文注释）
            setTimeout(() => {
              uni.showToast({
                title: '办理入住成功',
                icon: 'success',
                duration: 1500,
                success: () => {
                  console.log('[DEBUG-CheckIn] Toast 显示成功')
                },
              })

              // 延迟关闭弹窗（中文注释）
              setTimeout(() => {
                console.log(
                  '[DEBUG-CheckIn] ========== 即将 emit close 事件 =========='
                )
                this.$emit('close')
                console.log(
                  '[DEBUG-CheckIn] ========== close 事件已 emit =========='
                )
              }, 1500)
            }, 100)
          } else {
            // 页面模式：跳转回上一页并携带日期范围参数（中文注释）
            console.log('[DEBUG-CheckIn] 页面模式：跳转到上一页')
            setTimeout(() => {
              uni.showToast({
                title: '办理入住成功',
                icon: 'success',
                duration: 1500,
              })
              setTimeout(() => {
                this.navigateBackWithDateRange()
              }, 1500)
            }, 100)
          }
        } else {
          this.isPageLoading = false
          uni.showToast({
            title: (result.result && result.result.message) || '办理入住失败',
            icon: 'none',
            duration: 2000,
          })
        }
      } catch (e) {
        this.isPageLoading = false
        console.error('办理入住失败:', e)
        uni.showToast({
          title: '办理入住失败',
          icon: 'none',
          duration: 2000,
        })
      }
    },

    // 办理退房
    async handleCheckOut() {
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

      // 准备收款记录数据（只保存有效的收款记录）
      // ⭐ 重要：必须传递 ord_payments_id，云函数根据此字段区分历史记录和新增记录
      const paymentOrders = validPayments.map((payment) => ({
        ord_payments_id: payment.ord_payments_id || '', // 历史记录的ID，用于区分新增和已存在的记录
        pay_action: payment.pay_action,
        pay_type: payment.pay_type,
        pay_amount: parseFloat(payment.pay_amount),
        pay_remark: payment.pay_remark || '',
        operator_id: this.operaterInfo.operater_id, // 创建收款记录的操作员ID（中文注释）
      }))
      // 选中的房间明细（中文注释）
      const selectedOrdRoomIds = this.roomOrders
        .filter((r) => r && r.selected)
        .map((r) => r && (r.ord_room_id || r._id))
        .filter(Boolean)
      console.log(
        '[CheckOut] 当前选中明细IDs:',
        selectedOrdRoomIds,
        '原始明细:',
        this.roomOrders.map((r) => ({
          ord_room_id: r.ord_room_id,
          _id: r._id,
          selected: r.selected,
          room_status: r.room_status,
        }))
      ) // 调试：打印选中IDs与原始数据（中文注释）
      if (selectedOrdRoomIds.length === 0) {
        uni.showToast({
          title: '请至少选择一个房间',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      // 规则校验：仅“已入住”的房间可办理退房（中文注释）
      const selectedRoomsForCheckOut = this.roomOrders.filter(
        (r) => r && r.selected
      )
      const invalidCheckOut = selectedRoomsForCheckOut.filter(
        (r) => r.room_status !== '已入住'
      )
      if (invalidCheckOut.length > 0) {
        uni.showToast({
          title: '仅已入住的房间可办理退房',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      try {
        this.isPageLoading = true
        this.loadingText = '正在办理退房...'

        // 确保有操作人信息
        if (!this.operaterInfo || !this.operaterInfo.operater_id) {
          console.error('缺少操作人信息')
          this.isPageLoading = false
          uni.showToast({
            title: '缺少操作人信息，请重新登录',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
        const { account_type, account_id } = getOrderAccountIdentity(
          this.operaterInfo && this.operaterInfo.operater_id
        )

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'checkOutOrder',
            ord_id: this.currentOrdId,
            paymentOrders,
            operater_id: this.operaterInfo.operater_id,
            account_type,
            account_id,
            selected_ord_room_ids: selectedOrdRoomIds, // 仅办理选中的房间（中文注释）
          },
        })

        if (result.result && result.result.code === 0) {
          // 成功后记录到 hotel_operater_logs（中文注释）
          try {
            await this.addOperaterLog('办理退房', {
              // 动作：办理退房（中文注释）
              operation_type: 'check_out', // 操作类型（中文注释）
              ord_id: this.currentOrdId, // 订单ID（中文注释）
              tenant_name: this.orderForm.tenant_name || '', // 客人姓名（中文注释）
              selected_ord_room_ids: selectedOrdRoomIds, // 本次办理的明细IDs（中文注释）
              payment_orders: paymentOrders, // 本次收款记录快照（中文注释）
            })
          } catch (logErr) {
            console.warn('写入hotel_operater_logs失败(不影响流程):', logErr)
          }
          // 办理退房成功后的处理（根据模式不同有不同逻辑，中文注释）
          console.log('[DEBUG-CheckOut] ===== 办理退房成功 =====')
          console.log(
            '[DEBUG-CheckOut] 当前模式:',
            this.isModal ? '弹窗模式' : '页面模式'
          )
          console.log('[DEBUG-CheckOut] fromPage:', this.fromPage)
          console.log('[DEBUG-CheckOut] ordId:', this.ordId)

          // 弹窗模式：只通知父组件刷新，不跳转页面（中文注释）
          if (this.isModal) {
            console.log(
              '[DEBUG-CheckOut] ========== 即将 emit success 事件 =========='
            )
            console.log('[DEBUG-CheckOut] 准备 emit 的数据:', {
              action: 'check_out',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })

            // 立即 emit success 事件（中文注释）
            this.$emit('success', {
              action: 'check_out',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })
            console.log(
              '[DEBUG-CheckOut] ========== success 事件已 emit =========='
            )

            // 显示成功提示并延迟关闭弹窗（中文注释）
            setTimeout(() => {
              uni.showToast({
                title: '办理退房成功',
                icon: 'success',
                duration: 1500,
                success: () => {
                  console.log('[DEBUG-CheckOut] Toast 显示成功')
                },
              })

              // 延迟关闭弹窗（中文注释）
              setTimeout(() => {
                console.log(
                  '[DEBUG-CheckOut] ========== 即将 emit close 事件 =========='
                )
                this.$emit('close')
                console.log(
                  '[DEBUG-CheckOut] ========== close 事件已 emit =========='
                )
              }, 1500)
            }, 100)
          } else {
            // 页面模式：跳转回上一页并携带日期范围参数（中文注释）
            console.log('[DEBUG-CheckOut] 页面模式：跳转到上一页')
            setTimeout(() => {
              uni.showToast({
                title: '办理退房成功',
                icon: 'success',
                duration: 1500,
              })
              setTimeout(() => {
                this.navigateBackWithDateRange()
              }, 1500)
            }, 100)
          }
        } else {
          this.isPageLoading = false
          uni.showToast({
            title: (result.result && result.result.message) || '办理退房失败',
            icon: 'none',
            duration: 2000,
          })
        }
      } catch (e) {
        this.isPageLoading = false
        console.error('办理退房失败:', e)
        uni.showToast({
          title: '办理退房失败',
          icon: 'none',
          duration: 2000,
        })
      }
    },

    // 取消入住：将选中明细还原为“已预订”，并清空实际入住时间（中文注释）
    async handleCancelCheckIn() {
      // 选中的房间明细（中文注释）
      const selectedOrdRoomIds = this.roomOrders
        .filter((r) => r && r.selected)
        .map((r) => r && (r.ord_room_id || r._id))
        .filter(Boolean)
      console.log('[CancelCheckIn] 当前选中明细IDs:', selectedOrdRoomIds)
      if (selectedOrdRoomIds.length === 0) {
        uni.showToast({
          title: '请至少选择一个房间',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      // 仅允许“已入住”的房间执行取消入住（中文注释）
      const selectedRooms = this.roomOrders.filter((r) => r && r.selected)
      const allValid = selectedRooms.every((r) => r.room_status === '已入住')
      if (!allValid) {
        uni.showToast({
          title: '仅已入住的房间可取消入住',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      try {
        this.isPageLoading = true
        this.loadingText = '正在取消入住...'

        // 收款信息验证和准备（中文注释）
        const validPayments = this.paymentOrders.filter(
          (payment) =>
            payment.pay_action || payment.pay_type || payment.pay_amount
        )

        // 验证每个有内容的收款记录的必填项（中文注释）
        for (let i = 0; i < validPayments.length; i++) {
          const payment = validPayments[i]

          if (!payment.pay_action) {
            this.isPageLoading = false
            uni.showToast({
              title: `请选择第${i + 1}条收款记录的款项类别`,
              icon: 'none',
              duration: 2000,
            })
            return
          }

          if (!payment.pay_type) {
            this.isPageLoading = false
            uni.showToast({
              title: `请选择第${i + 1}条收款记录的付款方式`,
              icon: 'none',
              duration: 2000,
            })
            return
          }

          if (!payment.pay_amount || parseFloat(payment.pay_amount) <= 0) {
            this.isPageLoading = false
            uni.showToast({
              title: `请输入第${i + 1}条收款记录的金额`,
              icon: 'none',
              duration: 2000,
            })
            return
          }
        }

        // 准备收款记录数据（只保存有效的收款记录）（中文注释）
        // ⭐ 重要：必须传递 ord_payments_id，云函数根据此字段区分历史记录和新增记录（中文注释）
        const paymentOrders = validPayments.map((payment) => ({
          ord_payments_id: payment.ord_payments_id || '', // 历史记录的ID，用于区分新增和已存在的记录（中文注释）
          pay_action: payment.pay_action,
          pay_type: payment.pay_type,
          pay_amount: parseFloat(payment.pay_amount),
          pay_remark: payment.pay_remark || '',
          operator_id: this.operaterInfo.operater_id, // 创建收款记录的操作员ID（中文注释）
        }))

        // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
        const { account_type, account_id } = getOrderAccountIdentity(
          this.operaterInfo && this.operaterInfo.operater_id
        )

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'cancelCheckIn',
            ord_id: this.currentOrdId,
            paymentOrders, // 传递收款信息（中文注释）
            operater_id: this.operaterInfo.operater_id,
            account_type,
            account_id,
            selected_ord_room_ids: selectedOrdRoomIds,
          },
        })
        this.isPageLoading = false
        if (result.result && result.result.code === 0) {
          // 成功后记录到 hotel_operater_logs（中文注释）
          try {
            await this.addOperaterLog('修改订单', {
              // 取消入住使用“修改订单”动作（schema限定）（中文注释）
              operation_type: 'cancel_check_in', // 操作类型（中文注释）
              ord_id: this.currentOrdId, // 订单ID（中文注释）
              tenant_name: this.orderForm.tenant_name || '', // 客人姓名（中文注释）
              selected_ord_room_ids: selectedOrdRoomIds, // 本次取消的明细IDs（中文注释）
            })
          } catch (logErr) {
            console.warn('写入hotel_operater_logs失败(不影响流程):', logErr)
          }
          // 取消入住成功后的处理（根据模式不同有不同逻辑，中文注释）
          console.log('[DEBUG-CancelCheckIn] ===== 取消入住成功 =====')
          console.log(
            '[DEBUG-CancelCheckIn] 当前模式:',
            this.isModal ? '弹窗模式' : '页面模式'
          )
          console.log('[DEBUG-CancelCheckIn] fromPage:', this.fromPage)
          console.log('[DEBUG-CancelCheckIn] ordId:', this.ordId)

          // 弹窗模式：只通知父组件刷新，不跳转页面（中文注释）
          if (this.isModal) {
            console.log(
              '[DEBUG-CancelCheckIn] ========== 即将 emit success 事件 =========='
            )
            console.log('[DEBUG-CancelCheckIn] 准备 emit 的数据:', {
              action: 'cancel_check_in',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })

            // 立即 emit success 事件（中文注释）
            this.$emit('success', {
              action: 'cancel_check_in',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })
            console.log(
              '[DEBUG-CancelCheckIn] ========== success 事件已 emit =========='
            )

            // 显示成功提示并延迟关闭弹窗（中文注释）
            uni.showToast({
              title: '取消入住成功',
              icon: 'success',
              duration: 1500,
              success: () => {
                console.log('[DEBUG-CancelCheckIn] Toast 显示成功')
              },
            })

            // 延迟关闭弹窗（中文注释）
            setTimeout(() => {
              console.log(
                '[DEBUG-CancelCheckIn] ========== 即将 emit close 事件 =========='
              )
              this.$emit('close')
              console.log(
                '[DEBUG-CancelCheckIn] ========== close 事件已 emit =========='
              )
            }, 1500)
          } else {
            // 页面模式：跳转回上一页并携带日期范围参数（中文注释）
            console.log('[DEBUG-CancelCheckIn] 页面模式：跳转到上一页')
            uni.showToast({
              title: '取消入住成功',
              icon: 'success',
              duration: 1500,
            })
            setTimeout(() => {
              this.navigateBackWithDateRange()
            }, 1200)
          }
        } else {
          uni.showToast({
            title: (result.result && result.result.message) || '取消入住失败',
            icon: 'none',
          })
        }
      } catch (e) {
        this.isPageLoading = false
        console.error('取消入住失败:', e)
        uni.showToast({ title: '取消入住失败', icon: 'none' })
      }
    },

    // 取消退房：将选中明细还原为“已入住”，并清空实际退房时间（中文注释）
    async handleCancelCheckOut() {
      // 选中的房间明细（中文注释）
      const selectedOrdRoomIds = this.roomOrders
        .filter((r) => r && r.selected)
        .map((r) => r && (r.ord_room_id || r._id))
        .filter(Boolean)
      console.log('[CancelCheckOut] 当前选中明细IDs:', selectedOrdRoomIds)
      if (selectedOrdRoomIds.length === 0) {
        uni.showToast({
          title: '请至少选择一个房间',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      // 仅允许“已退房”的房间执行取消退房（中文注释）
      const selectedRooms = this.roomOrders.filter((r) => r && r.selected)
      const allValid = selectedRooms.every((r) => r.room_status === '已退房')
      if (!allValid) {
        uni.showToast({
          title: '仅已退房的房间可取消退房',
          icon: 'none',
          duration: 2000,
        })
        return
      }
      try {
        this.isPageLoading = true
        this.loadingText = '正在取消退房...'

        // 收款信息验证和准备（中文注释）
        const validPayments = this.paymentOrders.filter(
          (payment) =>
            payment.pay_action || payment.pay_type || payment.pay_amount
        )

        // 验证每个有内容的收款记录的必填项（中文注释）
        for (let i = 0; i < validPayments.length; i++) {
          const payment = validPayments[i]

          if (!payment.pay_action) {
            this.isPageLoading = false
            uni.showToast({
              title: `请选择第${i + 1}条收款记录的款项类别`,
              icon: 'none',
              duration: 2000,
            })
            return
          }

          if (!payment.pay_type) {
            this.isPageLoading = false
            uni.showToast({
              title: `请选择第${i + 1}条收款记录的付款方式`,
              icon: 'none',
              duration: 2000,
            })
            return
          }

          if (!payment.pay_amount || parseFloat(payment.pay_amount) <= 0) {
            this.isPageLoading = false
            uni.showToast({
              title: `请输入第${i + 1}条收款记录的金额`,
              icon: 'none',
              duration: 2000,
            })
            return
          }
        }

        // 准备收款记录数据（只保存有效的收款记录）（中文注释）
        // ⭐ 重要：必须传递 ord_payments_id，云函数根据此字段区分历史记录和新增记录（中文注释）
        const paymentOrders = validPayments.map((payment) => ({
          ord_payments_id: payment.ord_payments_id || '', // 历史记录的ID，用于区分新增和已存在的记录（中文注释）
          pay_action: payment.pay_action,
          pay_type: payment.pay_type,
          pay_amount: parseFloat(payment.pay_amount),
          pay_remark: payment.pay_remark || '',
          operator_id: this.operaterInfo.operater_id, // 创建收款记录的操作员ID（中文注释）
        }))

        // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
        const { account_type, account_id } = getOrderAccountIdentity(
          this.operaterInfo && this.operaterInfo.operater_id
        )

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'cancelCheckOut',
            ord_id: this.currentOrdId,
            paymentOrders, // 传递收款信息（中文注释）
            operater_id: this.operaterInfo.operater_id,
            account_type,
            account_id,
            selected_ord_room_ids: selectedOrdRoomIds,
          },
        })
        this.isPageLoading = false
        if (result.result && result.result.code === 0) {
          // 成功后记录到 hotel_operater_logs（中文注释）
          try {
            await this.addOperaterLog('修改订单', {
              // 取消退房使用“修改订单”动作（schema限定）（中文注释）
              operation_type: 'cancel_check_out', // 操作类型（中文注释）
              ord_id: this.currentOrdId, // 订单ID（中文注释）
              tenant_name: this.orderForm.tenant_name || '', // 客人姓名（中文注释）
              selected_ord_room_ids: selectedOrdRoomIds, // 本次取消的明细IDs（中文注释）
            })
          } catch (logErr) {
            console.warn('写入hotel_operater_logs失败(不影响流程):', logErr)
          }
          // 取消退房成功后的处理（根据模式不同有不同逻辑，中文注释）
          console.log('[DEBUG-CancelCheckOut] ===== 取消退房成功 =====')
          console.log(
            '[DEBUG-CancelCheckOut] 当前模式:',
            this.isModal ? '弹窗模式' : '页面模式'
          )
          console.log('[DEBUG-CancelCheckOut] fromPage:', this.fromPage)
          console.log('[DEBUG-CancelCheckOut] ordId:', this.ordId)

          // 弹窗模式：只通知父组件刷新，不跳转页面（中文注释）
          if (this.isModal) {
            console.log(
              '[DEBUG-CancelCheckOut] ========== 即将 emit success 事件 =========='
            )
            console.log('[DEBUG-CancelCheckOut] 准备 emit 的数据:', {
              action: 'cancel_check_out',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })

            // 立即 emit success 事件（中文注释）
            this.$emit('success', {
              action: 'cancel_check_out',
              ordId: this.ordId,
              fromPage: this.fromPage,
            })
            console.log(
              '[DEBUG-CancelCheckOut] ========== success 事件已 emit =========='
            )

            // 显示成功提示并延迟关闭弹窗（中文注释）
            uni.showToast({
              title: '取消退房成功',
              icon: 'success',
              duration: 1500,
              success: () => {
                console.log('[DEBUG-CancelCheckOut] Toast 显示成功')
              },
            })

            // 延迟关闭弹窗（中文注释）
            setTimeout(() => {
              console.log(
                '[DEBUG-CancelCheckOut] ========== 即将 emit close 事件 =========='
              )
              this.$emit('close')
              console.log(
                '[DEBUG-CancelCheckOut] ========== close 事件已 emit =========='
              )
            }, 1500)
          } else {
            // 页面模式：跳转回上一页并携带日期范围参数（中文注释）
            console.log('[DEBUG-CancelCheckOut] 页面模式：跳转到上一页')
            uni.showToast({
              title: '取消退房成功',
              icon: 'success',
              duration: 1500,
            })
            setTimeout(() => {
              this.navigateBackWithDateRange()
            }, 1200)
          }
        } else {
          uni.showToast({
            title: (result.result && result.result.message) || '取消退房失败',
            icon: 'none',
          })
        }
      } catch (e) {
        this.isPageLoading = false
        console.error('取消退房失败:', e)
        uni.showToast({ title: '取消退房失败', icon: 'none' })
      }
    },
    // 写操作员日志：写入 hotel_operater_logs（中文注释）
    async addOperaterLog(action, detail) {
      // 通用日志写入方法（中文注释）
      try {
        // 异常保护（中文注释）
        if (!this.operaterInfo || !this.operaterInfo.operater_id) return // 无操作员信息则跳过（中文注释）
        const now = new Date() // 当前时间（中文注释）
        const logsTimeStr = new Date()
          .toISOString()
          .replace('T', ' ')
          .slice(0, 19) // 格式化时间字符串（中文注释）
        const db = uniCloud.database() // 获取数据库实例（中文注释）
        const hotelObj = uni.getStorageSync('fangtai_hotel') || {} // 读取本地酒店（中文注释）
        const hotelId = hotelObj.hotel_id || hotelObj._id || hotelObj.id || '' // 解析酒店ID（中文注释）
        await db.collection('hotel_operater_logs').add({
          // 写入集合（中文注释）
          logs_id:
            Date.now().toString() + Math.random().toString(36).slice(2, 10), // 日志ID（中文注释）
          logs_time: now.getTime(), // 时间戳(ms)（中文注释）
          logs_time_str: logsTimeStr, // 时间字符串（中文注释）
          operater_id: this.operaterInfo.operater_id, // 操作员ID（中文注释）
          hotel_id: hotelId, // 酒店ID（中文注释）
          action, // 动作（中文注释）
          detail: {
            // 详情对象（中文注释）
            ...detail, // 透传外部细节（中文注释）
            remark: detail && detail.remark ? detail.remark : '', // 备注（中文注释）
          },
        })
      } catch (e) {
        console.warn('addOperaterLog error:', e) // 仅警告，不中断主流程（中文注释）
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

    // 添加收款记录
    addPayment() {
      this.paymentOrders.push({
        ord_payments_id: '', // 新记录没有ID
        pay_action: '',
        pay_type: '',
        pay_amount: '',
        pay_remark: '',
        is_existing: false, // 标记为新记录
      })
    },

    // 移除收款记录
    removePayment(index) {
      const payment = this.paymentOrders[index]

      // 历史记录不允许删除
      if (payment && payment.is_existing) {
        uni.showToast({
          title: '历史记录不能删除',
          icon: 'none',
          duration: 2000,
        })
        return
      }

      if (this.paymentOrders.length > 1) {
        this.paymentOrders.splice(index, 1)
      }
    },

    // 处理收款字段点击事件（阻止编辑历史记录）
    handlePaymentFieldClick(payment, fieldName) {
      if (payment && payment.is_existing) {
        uni.showToast({
          title: `历史记录不能修改${fieldName}`,
          icon: 'none',
          duration: 1500,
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

    // 根据业务类型设置页面标题
    setPageTitle() {
      const title =
        this.effectiveBusinessType === 'checkout' ? '办理退房' : '办理入住'
      uni.setNavigationBarTitle({
        title: title,
      })
      console.log('设置页面标题:', title)
    },

    // 计算房态状态样式类名：根据 room_status 返回不同样式（中文注释）
    getRoomStatusClass(status) {
      // 防御：空值返回默认（中文注释）
      if (!status) return 'status-default'
      // 映射中文状态到样式类（中文注释）
      switch (status) {
        case '已预订':
          return 'status-reserved'
        case '已入住':
          return 'status-occupied'
        case '已退房':
          return 'status-checked-out'
        case '维修':
          return 'status-under-maintenance'
        default:
          return 'status-default'
      }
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
/* Modal mode: make loading overlay transparent to avoid white base (中文注释) */
.container.modal-mode .page-loading-overlay {
  background: transparent;
  backdrop-filter: none;
}
.container.modal-mode .page-loading-overlay .loading-container {
  background: transparent;
  box-shadow: none;
  border: none;
}

/*统一：无论是否弹窗模式，加载覆盖层都使用透明底，仅展示加载控件（中文注释）*/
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

        &.btn-success {
          background: #67c23a;
          color: white;

          &:hover {
            background: #85ce61;
            transform: translateY(-1px);
          }
        }

        &.btn-warning {
          background: #e6a23c;
          color: white;

          &:hover {
            background: #eebe77;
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

          // 只读字段样式
          &.readonly {
            background-color: #f5f7fa;
            color: #909399;
            cursor: not-allowed;
            border-color: #e4e7ed;

            &:hover {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }

            &:focus {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }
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
      max-height: calc(100vh - 150px);
      overflow-y: auto;

      /* 标题行：包含标题和全选框（中文注释） */
      .section-title-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #ebeef5;
      }

      .section-title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 0; /* 在 row 中时去除底部边距（中文注释） */
        padding-bottom: 0; /* 在 row 中时去除底部内边距（中文注释） */
        border-bottom: none; /* 在 row 中时去除底部边框（中文注释） */
      }

      /* 全选框包装器（中文注释） */
      .select-all-wrapper {
        display: flex;
        align-items: center;
      }

      .select-all-label {
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 4px;
        transition: all 0.3s ease;

        &:hover {
          background-color: #f0f9ff;
        }
      }

      .select-all-text {
        font-size: 14px;
        color: #606266;
        font-weight: 500;
        user-select: none;
      }

      /* 半选状态样式（中文注释） */
      checkbox.indeterminate::before {
        content: '';
        position: absolute;
        width: 12px;
        height: 2px;
        background-color: #409eff;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      /* 独立的 section-title（用于收款信息标题，保留原样式）（中文注释） */
      .section-title:not(.section-title-row .section-title) {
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

          .room-info-row {
            position: relative;
            display: flex;
            align-items: center;
            gap: 16px;
            height: 50px;

            /* 房态状态徽章基础样式（英文样式名，中文注释） */
            .room-status-badge {
              padding: 2px 8px;
              border-radius: 12px;
              font-size: 12px;
              line-height: 18px;
              height: 20px;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              border: 1px solid rgba(0, 0, 0, 0.06);
              background: #f5f7fa;
              color: #606266;
              white-space: nowrap;
            }

            /* 各房态颜色（英文样式名，中文注释） */
            .room-status-badge.status-reserved {
              background: #eaf4ff;
              color: #2b7de5;
              border-color: rgba(43, 125, 229, 0.2);
            }
            .room-status-badge.status-occupied {
              background: #e9f8ef;
              color: #28a745;
              border-color: rgba(40, 167, 69, 0.2);
            }
            .room-status-badge.status-checked-out {
              background: #efeaff;
              color: #6c5ce7;
              border-color: rgba(108, 92, 231, 0.2);
            }
            .room-status-badge.status-under-maintenance {
              background: #fff4e5;
              color: #e67e22;
              border-color: rgba(230, 126, 34, 0.2);
            }
            .room-status-badge.status-default {
              background: #f5f7fa;
              color: #606266;
              border-color: rgba(0, 0, 0, 0.06);
            }

            .room-checkbox {
              width: 28px;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .room-check-label {
              display: inline-flex;
              align-items: center;
              justify-content: center;
            }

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

                // 只读字段样式
                &.readonly {
                  background-color: #f5f7fa;
                  color: #909399;
                  cursor: not-allowed;
                  border-color: #e4e7ed;

                  &:hover {
                    background-color: #f5f7fa;
                    border-color: #e4e7ed;
                    box-shadow: none;
                    transform: none;
                  }

                  &:focus {
                    background-color: #f5f7fa;
                    border-color: #e4e7ed;
                    box-shadow: none;
                    transform: none;
                  }
                }
              }
            }

            .date-selection-area {
              display: flex;
              align-items: center;
            }

            .date-select {
              width: 180px;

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

                  // 只读字段样式
                  &.readonly {
                    background-color: #f5f7fa;
                    color: #909399;
                    cursor: not-allowed;
                    border-color: #e4e7ed;

                    &:hover {
                      background-color: #f5f7fa;
                      border-color: #e4e7ed;
                      box-shadow: none;
                      transform: none;
                    }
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

            .price-select {
              position: relative;
              z-index: 100;
              display: inline-flex; /* 横向排列价格按钮与小锁图标（中文注释） */
              align-items: center; /* 垂直居中（中文注释） */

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

                // 只读字段样式
                &.readonly {
                  background-color: #f5f7fa;
                  color: #909399;
                  cursor: not-allowed;
                  border-color: #e4e7ed;

                  &:hover {
                    background-color: #f5f7fa;
                    border-color: #e4e7ed;
                    box-shadow: none;
                    transform: none;
                  }
                }
                /* 办理入住场景下的紧凑宽度（中文注释） */
                &.compact {
                  width: 96px;
                }
              }
              /* 小锁图标样式（中文注释） */
              .lock-icon {
                margin-left: 6px;
                width: 24px;
                height: 24px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                user-select: none;
                border-radius: 4px;
                transition: all 0.2s ease;
              }
              .lock-icon:hover {
                background: #ecf5ff;
                color: #409eff;
              }
            }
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

          // 只读字段样式（历史收款记录）
          &.readonly {
            background-color: #f5f7fa;
            color: #909399;
            cursor: not-allowed;
            border-color: #e4e7ed;

            &:hover {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }

            &:focus {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }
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

          // 只读字段样式（历史收款记录）
          &.readonly {
            background-color: #f5f7fa;
            color: #909399;
            cursor: not-allowed;
            border-color: #e4e7ed;

            &:hover {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }

            &:focus {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }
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

          // 只读字段样式（历史收款记录）
          &.readonly {
            background-color: #f5f7fa;
            color: #909399;
            cursor: not-allowed;
            border-color: #e4e7ed;

            &:hover {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }

            &:focus {
              background-color: #f5f7fa;
              border-color: #e4e7ed;
              box-shadow: none;
              transform: none;
            }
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
</style>
