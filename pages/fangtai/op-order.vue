<template>
  <view class="container" :class="{ 'modal-mode': isModal }">
    <!-- 顶部导航栏 -->
    <view class="nav-header">
      <view class="left">
        <text class="title">订单详情</text>
        <text class="debug-info order-id" v-if="ordId">ID: {{ ordId }}</text>
        <text class="debug-info error" v-else>未获取到订单ID</text>
      </view>
      <view class="right">
        <!-- 只读模式：只显示打印和关闭按钮（中文注释） -->
        <view class="top-actions" v-if="readOnly">
          <button class="top-btn btn-info" @click="handleAction('print')">
            打印
          </button>
        </view>

        <!-- 正常模式：显示所有操作按钮（中文注释） -->
        <view class="top-actions" v-else>
          <!-- 根据房间明细动态显示操作按钮（中文注释） -->
          <button
            v-if="orderInfo.ord_status !== '已取消'"
            class="top-btn btn-primary"
            @click="handleAction('edit_order')"
          >
            修改订单
          </button>
          <!-- 已取消订单不允许修改（中文注释） -->
          <button class="top-btn btn-info" @click="handleAction('print')">
            打印
          </button>
          <!-- 打印订单（中文注释） -->

          <!-- 显示办理入住/退房按钮（依据所有 fangtai_ord_room 的 room_status 计算，中文注释） -->
          <button
            v-if="showCheckInButton"
            class="top-btn btn-success"
            @click="handleAction('check_in')"
          >
            办理入住
          </button>
          <button
            v-if="showCheckOutButton"
            class="top-btn btn-success"
            @click="handleAction('check_out')"
          >
            办理退房
          </button>

          <!-- 保留原有的可选操作（中文注释） -->
          <button
            class="top-btn btn-warning"
            @click="handleAction('cancel_room')"
          >
            取消分房
          </button>
          <button
            class="top-btn btn-info"
            @click="handleAction('arrange_cleaning')"
          >
            安排清扫
          </button>
          <button
            v-if="orderInfo.ord_status !== '已取消'"
            class="top-btn btn-danger"
            @click="handleAction('cancel_order')"
          >
            取消订单
          </button>
          <!-- 已取消订单不显示取消按钮（中文注释） -->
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

      <!-- 订单基本信息卡片 -->
      <view class="order-info-card">
        <view class="card-header">
          <text class="card-title">订单基本信息</text>
          <view
            class="order-status"
            :class="{
              'status-pending': displayOrdStatus === '待入住',
              'status-checked-in': displayOrdStatus === '已入住',
              'status-checked-out': displayOrdStatus === '已退房',
              'status-partial-in': displayOrdStatus === '部分入住',
              'status-partial-out': displayOrdStatus === '部分退房',
              'status-cancelled': displayOrdStatus === '已取消',
            }"
          >
            {{ displayOrdStatus }}
          </view>
        </view>
        <view class="card-content">
          <view class="info-grid">
            <view class="info-item">
              <text class="label">客人姓名</text>
              <text class="value">{{ orderInfo.tenant_name || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="label">住客类型</text>
              <text class="value">{{ orderInfo.tenant_type || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="label">联系号码</text>
              <text class="value">{{ orderInfo.phone_no || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="label">证件类型</text>
              <text class="value">{{ orderInfo.card_type || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="label">证件号码</text>
              <text class="value">{{ orderInfo.card_no || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="label">客户来源</text>
              <text class="value">{{ orderInfo.ord_from || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="label">支付方式</text>
              <text class="value">{{ orderInfo.ord_pay_type || '-' }}</text>
            </view>
          </view>

          <!-- 备注信息单独一行 -->
          <view class="remark-section">
            <view class="remark-item">
              <text class="remark-label">备注信息</text>
              <text class="remark-value">{{ orderInfo.remark || '-' }}</text>
            </view>
          </view>

          <!-- 同行人员（只读） -->
          <view class="remark-section">
            <view class="remark-item">
              <text class="remark-label">同行人员</text>
              <text class="remark-value">{{ orderInfo.companion_info || '-' }}</text>
            </view>
          </view>

          <!-- 已取消订单信息（中文注释） -->
          <view
            v-if="orderInfo.ord_status === '已取消'"
            class="cancel-info-section"
          >
            <view class="cancel-info-header">
              <text class="cancel-info-title">取消订单信息</text>
            </view>
            <view class="cancel-info-grid">
              <view class="cancel-info-item">
                <text class="cancel-label">是否计入财务</text>
                <text
                  class="cancel-value"
                  :class="{
                    'financial-yes': orderInfo.cancel_bill_needed,
                    'financial-no': !orderInfo.cancel_bill_needed,
                  }"
                >
                  {{ orderInfo.cancel_bill_needed ? '计入财务' : '不计入财务' }}
                </text>
              </view>
              <view class="cancel-info-item">
                <text class="cancel-label">取消时间</text>
                <text class="cancel-value">{{
                  formatDateTime(orderInfo.cancel_time_str) || '-'
                }}</text>
              </view>
              <view class="cancel-info-item full-width">
                <text class="cancel-label">取消原因</text>
                <text class="cancel-value">{{
                  orderInfo.cancel_reason || '-'
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 左右两列布局 -->
      <view class="content-columns">
        <!-- 左侧列 -->
        <view class="left-content">
          <!-- 房间信息卡片 -->
          <view class="room-info-card">
            <view class="card-header">
              <text class="card-title">房间信息</text>
              <text class="room-count">共 {{ roomOrders.length }} 间房</text>
            </view>
            <view class="card-content">
              <view v-if="roomOrders.length === 0" class="empty-state">
                <text class="empty-text">暂无房间信息</text>
              </view>
              <view v-else class="room-list">
                <view
                  v-for="(room, index) in roomOrders"
                  :key="index"
                  class="room-item"
                >
                  <view class="room-header">
                    <view class="room-info">
                      <text class="room-number">
                        {{ room.room_number || '未知房间' }}
                        <text
                          v-if="room.hotel_room && room.hotel_room.room_status"
                          :class="[
                            'ex-roomstatus-tag',
                            {
                              clean: room.hotel_room.room_status === '干净',
                              dirty: room.hotel_room.room_status === '脏房',
                              maintenance:
                                room.hotel_room.room_status === '维修',
                              other:
                                ['干净', '脏房', '维修'].indexOf(
                                  room.hotel_room.room_status
                                ) === -1,
                            },
                          ]"
                          style="
                            margin-left: 10px;
                            padding: 2px 10px;
                            border-radius: 12px;
                            font-size: 13px;
                            font-weight: bold;
                            display: inline-block;
                          "
                        >
                          {{ room.hotel_room.room_status }}
                        </text>
                      </text>
                    </view>
                    <view class="room-type">{{
                      room.spec_name || '未知房型'
                    }}</view>

                    <!-- 状态使用计算后的展示值与对应样式（中文注释） -->
                    <text
                      class="room-status"
                      :class="getRoomStatusClass(getRoomDisplayStatus(room))"
                    >
                      {{ getRoomDisplayStatus(room) }}
                    </text>
                    <!-- 取消分房提示（中文注释） -->
                    <view
                      v-if="room.is_assigned === false"
                      class="unassigned-badge"
                    >
                      <text class="badge-text">取消分房</text>
                    </view>
                  </view>

                  <view class="room-details">
                    <view class="date-range">
                      <view class="date-item">
                        <text class="date-label">入住时间</text>
                        <text class="date-value">{{
                          formatDateTime(room.check_in_time_str)
                        }}</text>
                      </view>
                      <view class="date-separator">→</view>
                      <view class="date-item">
                        <text class="date-label">离店时间</text>
                        <text class="date-value">{{
                          formatDateTime(room.check_out_time_str)
                        }}</text>
                      </view>
                    </view>

                    <!-- 实际发生的入住/退房时间（若有） （中文注释） -->
                    <view
                      class="actual-range"
                      v-if="
                        room.actual_check_in_time_str ||
                        room.actual_check_out_time_str
                      "
                    >
                      <view class="date-item">
                        <text class="date-label">实际入住</text>
                        <text class="date-value">{{
                          formatDateTime(room.actual_check_in_time_str) || '-'
                        }}</text>
                      </view>
                      <view class="date-separator">→</view>
                      <view class="date-item">
                        <text class="date-label">实际退房</text>
                        <text class="date-value">{{
                          formatDateTime(room.actual_check_out_time_str) || '-'
                        }}</text>
                      </view>
                    </view>

                    <!-- 每日价格明细 -->
                    <view
                      class="daily-prices"
                      v-if="parseDailyPrices(room.daily_prices)"
                    >
                      <text class="daily-prices-title">每日价格明细</text>
                      <view class="daily-price-list">
                        <view
                          v-for="(price, date) in parseDailyPrices(
                            room.daily_prices
                          )"
                          :key="date"
                          class="daily-price-item"
                        >
                          <text class="daily-date">{{
                            formatDateWithWeekday(date)
                          }}</text>
                          <text class="daily-price">¥{{ price }}</text>
                        </view>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <!-- 收款信息卡片 -->
          <view class="payment-info-card">
            <view class="card-header">
              <text class="card-title">收款信息</text>
              <text class="payment-count"
                >共 {{ paymentOrders.length }} 笔记录</text
              >
            </view>
            <view class="card-content">
              <view v-if="paymentOrders.length === 0" class="empty-state">
                <text class="empty-text">暂无收款记录</text>
              </view>
              <view v-else class="payment-list">
                <view
                  v-for="(payment, index) in paymentOrders"
                  :key="index"
                  class="payment-item"
                >
                  <view class="payment-header">
                    <view
                      class="payment-action"
                      :class="{
                        negative: isNegativePayment(payment.pay_action),
                      }"
                    >
                      {{ payment.pay_action || '-' }}
                    </view>
                    <view
                      class="payment-amount"
                      :class="{
                        negative: isNegativePayment(payment.pay_action),
                      }"
                    >
                      ¥{{ payment.pay_amount || '0.00' }}
                    </view>
                  </view>
                  <view class="payment-details">
                    <view class="payment-detail">
                      <text class="detail-label">付款方式</text>
                      <text class="detail-value">{{
                        payment.pay_type || '-'
                      }}</text>
                    </view>
                    <view class="payment-detail">
                      <text class="detail-label">收款时间</text>
                      <text class="detail-value">{{
                        formatDateTime(payment.pay_time_str)
                      }}</text>
                    </view>
                    <view class="payment-detail" v-if="payment.pay_remark">
                      <text class="detail-label">备注</text>
                      <text class="detail-value">{{ payment.pay_remark }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 右侧列 - 统计信息 -->
        <view class="right-content">
          <view class="summary-info-card">
            <view class="card-header">
              <text class="card-title">统计信息</text>
            </view>
            <view class="card-content">
              <view class="summary-list">
                <view class="summary-item order-id-item">
                  <text class="summary-label">订单编号</text>
                  <text class="summary-value order-id-value">{{
                    orderInfo.ord_id || '-'
                  }}</text>
                </view>
                <view class="summary-item">
                  <text class="summary-label">房间总数</text>
                  <text class="summary-value">{{ roomOrders.length }} 间</text>
                </view>
                <view class="summary-item">
                  <text class="summary-label">总天数</text>
                  <text class="summary-value"
                    >{{ calculateTotalDays() }} 天</text
                  >
                </view>
                <view class="summary-item highlight">
                  <text class="summary-label">总价格</text>
                  <text class="summary-value price"
                    >¥{{ orderInfo.total_price || '0.00' }}</text
                  >
                </view>

                <!-- 价格一致性检查 -->
                <!-- 暂时注释掉价格一致性检查，调试页面加载问题 -->
                <!--
                <view class="summary-item" v-if="roomOrders.length > 0 && !isPageLoading && !isPriceConsistent()" style="background-color: #fff3cd; border-left: 4px solid #ffc107;">
                  <text class="summary-label" style="color: #856404;">⚠️ 价格异常</text>
                  <view class="summary-value" style="color: #856404; font-size: 12px;">
                    <text style="display: block;">存储价格: ¥{{roomTotalPrice}}</text>
                    <text style="display: block;">计算价格: ¥{{roomTotalPriceFromDaily}}</text>
                  </view>
                  <button 
                    class="fix-price-btn" 
                    style="margin-top: 8px; padding: 4px 8px; background: #ffc107; color: #856404; border: none; border-radius: 4px; font-size: 12px;"
                    @click="fixPriceConsistency"
                  >
                    修复价格
                  </button>
                </view>
                -->

                <view class="summary-item highlight">
                  <text class="summary-label">收款总计</text>
                  <text
                    class="summary-value"
                    :class="{ negative: calculatePaymentTotal() < 0 }"
                  >
                    ¥{{ calculatePaymentTotal().toFixed(2) }}
                  </text>
                </view>
                <view class="summary-item highlight">
                  <text class="summary-label">应收余额</text>
                  <text
                    class="summary-value balance"
                    :class="{ negative: calculateBalance() < 0 }"
                  >
                    ¥{{ calculateBalance().toFixed(2) }}
                  </text>
                </view>
                <view class="summary-item">
                  <text class="summary-label">创建时间</text>
                  <text class="summary-value">{{
                    formatDateTime(orderInfo.create_time)
                  }}</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 订单日志卡片 -->
          <view class="order-logs-card">
            <view class="card-header">
              <text class="card-title">订单日志</text>
              <text class="logs-count">共 {{ orderLogs.length }} 条记录</text>
            </view>
            <view class="card-content">
              <view v-if="orderLogs.length === 0" class="empty-state">
                <text class="empty-text">暂无操作日志</text>
              </view>
              <view v-else class="logs-list">
                <view
                  v-for="(log, index) in sortedOrderLogs"
                  :key="index"
                  class="log-item"
                >
                  <view class="log-header">
                    <view
                      class="log-action"
                      :class="{
                        'action-create': log.action === '创建订单',
                        'action-update': log.action === '修改订单',
                        'action-cancel': log.action === '取消订单',
                        'action-checkin': log.action === '办理入住',
                        'action-checkout': log.action === '办理退房',
                        'action-cancel-checkin': log.action === '取消入住',
                        'action-cancel-room': log.action === '取消分房',
                        'action-invoice': log.action === '开票',
                        'action-payment': [
                          '添加收款',
                          '修改收款',
                          '删除收款',
                        ].includes(log.action),
                        'action-default': ![
                          '创建订单',
                          '修改订单',
                          '取消订单',
                          '办理入住',
                          '办理退房',
                          '取消入住',
                          '取消分房',
                          '开票',
                          '添加收款',
                          '修改收款',
                          '删除收款',
                        ].includes(log.action),
                      }"
                    >
                      {{ log.action }}
                    </view>
                    <view class="log-time">
                      {{ formatDateTime(log.action_time_str) }}
                    </view>
                  </view>
                  <view class="log-content">
                    <text class="log-desc">{{
                      getOrderLogDetailText(log)
                    }}</text>
                    <view class="log-meta">
                      <text class="log-account"
                        >操作人: {{ log.operater_name }}</text
                      >
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 编辑订单弹窗（中文注释） -->
    <uni-popup
      ref="editOrderPopup"
      type="center"
      :mask-click="false"
      v-if="showEditOrderModal"
    >
      <view
        style="
          width: 1750px;
          max-width: 98vw;
          height: 98vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: hidden; height: 100%">
          <EditOrder
            ref="editOrderRef"
            :isModal="true"
            :ordId="editOrderModalParams.ordId"
            :startDate="editOrderModalParams.startDate"
            :endDate="editOrderModalParams.endDate"
            :fromPage="editOrderModalParams.fromPage"
            @close="closeEditOrderModal"
            @success="handleEditSuccess"
            @open-companion-dialog="openCompanionDialogForEditOrder"
          />
        </view>
      </view>
    </uni-popup>

    <!-- 办理入住/退房弹窗（中文注释） -->
    <uni-popup
      ref="bookingOrderPopup"
      type="center"
      :mask-click="false"
      v-if="showBookingOrderModal"
    >
      <view
        style="
          width: 1750px;
          max-width: 98vw;
          height: 98vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: hidden; height: 100%">
          <BookingOrder
            :isModal="true"
            :ordId="bookingOrderModalParams.ordId"
            :startDate="bookingOrderModalParams.startDate"
            :endDate="bookingOrderModalParams.endDate"
            :businessType="bookingOrderModalParams.businessType"
            :fromPage="bookingOrderModalParams.fromPage"
            @close="closeBookingOrderModal"
            @success="handleBookingSuccess"
          />
        </view>
      </view>
    </uni-popup>

    <!-- 取消订单弹窗（中文注释） -->
    <uni-popup
      ref="cancelOrderPopup"
      type="center"
      :mask-click="false"
      v-if="showCancelOrderModal"
    >
      <view
        style="
          width: 720px;
          max-width: 98vw;
          max-height: 50vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow-y: auto">
          <CancelOrder
            :isModal="true"
            :ordId="cancelOrderModalParams.ordId"
            @close="closeCancelOrderModal"
            @success="handleCancelOrderSuccess"
          />
        </view>
      </view>
    </uni-popup>

    <!-- 安排清扫弹窗（中文注释） -->
    <uni-popup
      ref="arrangeCleanerPopup"
      type="center"
      :mask-click="false"
      v-if="showArrangeCleanerModal"
    >
      <view
        style="
          width: 875px;
          max-width: 50vw;
          height: 70vh;
          background: #fff;
          border-radius: 8px;
          overflow: visible;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: hidden; height: 100%">
          <FangtaiOrderCleaner
            :isModal="true"
            :ordId="arrangeCleanerParams.ordId"
            :hotelId="arrangeCleanerParams.hotelId"
            @close="closeArrangeCleanerModal"
            @success="handleArrangeCleanerSuccess"
          />
        </view>
      </view>
    </uni-popup>

    <!-- 内部确认弹窗：用于取消分房/取消订单等操作，显示在当前订单弹窗之上（中文注释） -->
    <uni-popup
      ref="confirmPopup"
      type="center"
      :mask-click="false"
      v-if="confirmPopupVisible"
    >
      <view
        style="
          width: 360px;
          max-width: 90vw;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
        "
      >
        <view
          style="
            padding: 16px 16px 8px;
            font-size: 16px;
            font-weight: 600;
            border-bottom: 1px solid #f1f1f1;
          "
        >
          提示
        </view>
        <view
          style="padding: 16px; font-size: 14px; color: #333; line-height: 1.6"
        >
          {{ confirmMessage || '确认执行该操作？' }}
        </view>
        <view style="display: flex; border-top: 1px solid #f1f1f1">
          <button
            style="flex: 1; border-radius: 0; border-right: 1px solid #f1f1f1"
            @click="closeConfirmPopup"
          >
            取消
          </button>
          <button
            style="flex: 1; border-radius: 0; color: #fff; background: #e74c3c"
            @click="confirmExecute"
          >
            确定
          </button>
        </view>
      </view>
    </uni-popup>

    <!-- 同行人员弹窗：本页顶层渲染，供 EditOrder 弹窗内 + 点击时显示 -->
    <view v-if="showCompanionDialog" class="companion-modal-overlay" @click="closeCompanionDialog" @tap="closeCompanionDialog">
      <view class="companion-modal" @click.stop @tap.stop>
        <view class="companion-modal-title">添加同行人员</view>
        <view class="companion-modal-field">
          <input v-model="companionDialogName" class="companion-input" placeholder="姓名" />
        </view>
        <view class="companion-modal-field">
          <input v-model="companionDialogIdNo" class="companion-input" placeholder="身份证号" />
        </view>
        <view class="companion-modal-footer">
          <button type="button" class="companion-modal-btn cancel" @click="closeCompanionDialog">取消</button>
          <button type="button" class="companion-modal-btn confirm" @click="confirmCompanionAdd">添加</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
// 导入组件（中文注释）
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import EditOrder from '@/pages/fangtai/edit-order.vue'
import BookingOrder from '@/pages/fangtai/booking-order.vue'
import CancelOrder from '@/pages/fangtai/cancel-order.vue'
import FangtaiOrderCleaner from '@/pages/fangtai/fangtai-order-cleaner.vue'
const { getOrderAccountIdentity } = require('./pms-session-util.js')

export default {
  components: {
    uniPopup,
    EditOrder,
    BookingOrder,
    CancelOrder,
    FangtaiOrderCleaner,
  },
  props: {
    isModal: { type: Boolean, default: false },
    ordIdProp: { type: String, default: '' },
    startDateProp: { type: String, default: '' },
    endDateProp: { type: String, default: '' },
    fromPageProp: { type: String, default: '' },
    readOnly: { type: Boolean, default: false },
  },
  data() {
    return {
      ordId: '',
      startDate: '',
      endDate: '',
      fromPage: '',
      orderInfo: {},
      roomOrders: [],
      paymentOrders: [],
      orderLogs: [],
      loading: true,
      isPageLoading: true,
      loadingText: '正在加载订单详情...',
      operaterInfo: {},
      hotelInfo: {},
      cardTypeOptions: {
        内宾: ['身份证', '护照', '临时身份证', '户口本', '军官证'],
        外宾: ['港澳证', '台胞证', '外国人永久居留证', '其他'],
      },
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
      ordPayTypeOptions: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      labelIcons: ['🌟', '❤️', '🎯', '🎨', '🎭', '🎪', '🎢', '🎡', '🎠', '🎮'],
      payActionOptions: ['收款', '收押金', '其他消费', '退押金', '退款'],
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
      showEditOrderModal: false,
      editOrderModalParams: { ordId: '', startDate: '', endDate: '' },
      showCompanionDialog: false,
      companionDialogName: '',
      companionDialogIdNo: '',
      showBookingOrderModal: false,
      bookingOrderModalParams: {
        ordId: '',
        startDate: '',
        endDate: '',
        businessType: 'checkin',
      },
      showCancelOrderModal: false,
      cancelOrderModalParams: { ordId: '' },
      showArrangeCleanerModal: false,
      arrangeCleanerParams: { ordId: '', hotelId: '' },
      // 内部确认弹窗状态（中文注释）
      confirmPopupVisible: false,
      confirmAction: '',
      confirmMessage: '',
    }
  },
  created() {
    try {
      console.log(
        '[OpOrder] created isModal=',
        this.isModal,
        'ordIdProp=',
        this.ordIdProp,
        'startDateProp=',
        this.startDateProp,
        'endDateProp=',
        this.endDateProp,
        'fromPageProp=',
        this.fromPageProp
      )
      if (this.isModal) {
        if (this.ordIdProp) this.ordId = this.ordIdProp
        if (this.startDateProp) this.startDate = this.startDateProp
        if (this.endDateProp) this.endDate = this.endDateProp
        if (this.fromPageProp) this.fromPage = this.fromPageProp
      }
      if (this.ordId) {
        console.log(
          '[OpOrder] created 调用 loadOrderDetail，ordId=',
          this.ordId
        )
        this.loadOrderDetail()
      } else {
        console.warn('[OpOrder] created 但未获得有效 ordId，暂不加载订单详情')
      }
    } catch (e) {
      console.error('[OpOrder] created 执行异常:', e)
    }
  },

  computed: {
    // 计算房间总价
    roomTotalPrice() {
      // 添加安全检查，确保数组存在
      if (!this.roomOrders || !Array.isArray(this.roomOrders)) {
        return '0.00'
      }

      return this.roomOrders
        .reduce((total, room) => {
          return total + (parseFloat(room?.room_night_price) || 0)
        }, 0)
        .toFixed(2)
    },
    // 订单日志按时间倒序（中文注释）
    sortedOrderLogs() {
      try {
        const logs = Array.isArray(this.orderLogs) ? [...this.orderLogs] : [] // 拷贝以避免副作用（中文注释）
        // 支持 action_time_str 或 action_time（中文注释）
        logs.sort((a, b) => {
          const ta = a && (a.action_time || a.action_time_str)
          const tb = b && (b.action_time || b.action_time_str)
          const pa = ta ? new Date(ta).getTime() : 0
          const pb = tb ? new Date(tb).getTime() : 0
          return pb - pa // 倒序（中文注释）
        })
        return logs
      } catch (e) {
        return this.orderLogs || []
      }
    },

    // 根据每日价格计算的房间总价（用于验证数据一致性）
    roomTotalPriceFromDaily() {
      // 添加安全检查，确保数组存在
      if (!this.roomOrders || !Array.isArray(this.roomOrders)) {
        return '0.00'
      }

      return this.roomOrders
        .reduce((total, room) => {
          if (room && room.daily_prices) {
            // 如果daily_prices是字符串，先解析
            let dailyPrices = room.daily_prices
            if (typeof dailyPrices === 'string') {
              try {
                dailyPrices = JSON.parse(dailyPrices)
              } catch (e) {
                console.warn('解析daily_prices失败:', e)
                return total
              }
            }

            // 确保dailyPrices是对象
            if (dailyPrices && typeof dailyPrices === 'object') {
              // 计算每日价格总和
              const dailyTotal = Object.values(dailyPrices).reduce(
                (sum, price) => sum + (parseFloat(price) || 0),
                0
              )
              return total + dailyTotal
            }
          }
          return total
        }, 0)
        .toFixed(2)
    },

    // 检查价格是否一致
    isPriceConsistent() {
      // 添加安全检查，确保数据已加载
      if (
        !this.roomOrders ||
        !Array.isArray(this.roomOrders) ||
        this.roomOrders.length === 0
      ) {
        return true // 如果没有数据，认为是一致的，不显示警告
      }

      try {
        const storageTotal = parseFloat(this.roomTotalPrice)
        const calculatedTotal = parseFloat(this.roomTotalPriceFromDaily)

        // 检查数值是否有效
        if (isNaN(storageTotal) || isNaN(calculatedTotal)) {
          return true // 如果有无效数值，不显示警告
        }

        return Math.abs(storageTotal - calculatedTotal) < 0.01 // 允许1分钱的误差
      } catch (e) {
        console.warn('价格一致性检查失败:', e)
        return true // 出错时不显示警告
      }
    },
    // 订单显示状态：根据房间明细推导"部分入住/部分退房"，否则回退订单状态（中文注释）
    displayOrdStatus() {
      try {
        const status = this.orderInfo?.ord_status || '未知状态'
        const rooms = this.roomOrders || []
        if (rooms.length === 0) return status
        const hasCheckedIn = rooms.some(
          (r) => r && (r.actual_check_in_time_str || r.room_status === '已入住')
        )
        const hasCheckedOut = rooms.some(
          (r) => r && r.actual_check_out_time_str
        )
        const hasReserved = rooms.some(
          (r) =>
            r &&
            (r.room_status === '已预订' ||
              (!r.actual_check_in_time_str &&
                r.room_status !== '已入住' &&
                !r.actual_check_out_time_str))
        )
        // 若同时有未入住与已入住 => 部分入住（中文注释）
        if (hasCheckedIn && hasReserved && !hasCheckedOut) return '部分入住'
        // 若同时有已退房与仍在住 => 部分退房（中文注释）
        if (hasCheckedOut && hasCheckedIn) return '部分退房'
        return status
      } catch (e) {
        return this.orderInfo?.ord_status || '未知状态'
      }
    },

    // 计算收款总计
    paymentTotalAmount() {
      return this.paymentOrders
        .reduce((total, payment) => {
          const amount = parseFloat(payment.pay_amount) || 0
          // 退押金和退款为负数
          if (
            payment.pay_action === '退押金' ||
            payment.pay_action === '退款'
          ) {
            return total - amount
          }
          return total + amount
        }, 0)
        .toFixed(2)
    },

    // 计算应收余额
    remainingAmount() {
      const roomTotal = parseFloat(this.roomTotalPrice)
      const paymentTotal = parseFloat(this.paymentTotalAmount)
      return (roomTotal - paymentTotal).toFixed(2)
    },

    // 根据订单状态显示对应的操作按钮
    actionButtons() {
      const status = this.orderInfo.ord_status

      switch (status) {
        case '待入住':
          return [
            { text: '取消分房', action: 'cancelRoomAssignment', type: 'warn' },
            { text: '取消订单', action: 'cancelOrder', type: 'danger' },
            { text: '修改订单', action: 'editOrder', type: 'primary' },
            { text: '办理入住', action: 'checkIn', type: 'success' },
            { text: '开票', action: 'invoice', type: 'default' },
          ]
        case '已入住':
          return [
            { text: '取消入住', action: 'cancelCheckIn', type: 'warn' },
            { text: '修改订单', action: 'editOrder', type: 'primary' },
            { text: '续住打扫', action: 'cleanRoom', type: 'info' },
            { text: '办理退房', action: 'checkOut', type: 'success' },
            { text: '开票', action: 'invoice', type: 'default' },
          ]
        case '已退房':
          return [
            { text: '取消订单', action: 'cancelOrder', type: 'danger' },
            { text: '修改订单', action: 'editOrder', type: 'primary' },
            { text: '开票', action: 'invoice', type: 'default' },
          ]
        default:
          return []
      }
    },
    // 显示"办理入住/退房"按钮规则（严格依据 fangtai_ord_room.room_status，满足用户新需求，中文注释）
    showCheckInButton() {
      // 计算是否显示"办理入住"按钮（中文注释）
      try {
        // 异常保护，避免渲染期报错（中文注释）
        // 已取消的订单不允许办理入住（中文注释）
        if (this.orderInfo && this.orderInfo.ord_status === '已取消')
          return false

        const rooms = this.roomOrders || [] // 获取房间明细列表（中文注释）
        if (rooms.length === 0) return false // 无房间数据时不显示按钮（中文注释）

        // 检查是否有已取消的房间状态（中文注释）
        const hasAnyCancelled = rooms.some(
          (r) => r && r.room_status === '已取消'
        )
        if (hasAnyCancelled) return false // 有已取消的房间不显示办理入住（中文注释）

        const allReserved = rooms.every((r) => r && r.room_status === '已预订') // 是否全部为"已预订"（中文注释）
        const allCheckedOut = rooms.every(
          (r) => r && r.room_status === '已退房'
        ) // 是否全部为"已退房"（中文注释）
        if (allReserved) return true // 全部"已预订"→ 只显示"办理入住"（中文注释）
        if (allCheckedOut) return false // 全部"已退房"→ 不显示"办理入住"（中文注释）
        return true // 其他混合情况→ 两个按钮都显示，此处返回true（中文注释）
      } catch (e) {
        return false
      } // 出错时安全返回（中文注释）
    },
    showCheckOutButton() {
      // 计算是否显示"办理退房"按钮（中文注释）
      try {
        // 异常保护，避免渲染期报错（中文注释）
        // 已取消的订单不允许办理退房（中文注释）
        if (this.orderInfo && this.orderInfo.ord_status === '已取消')
          return false

        const rooms = this.roomOrders || [] // 获取房间明细列表（中文注释）
        if (rooms.length === 0) return false // 无房间数据时不显示按钮（中文注释）

        // 检查是否有已取消的房间状态（中文注释）
        const hasAnyCancelled = rooms.some(
          (r) => r && r.room_status === '已取消'
        )
        if (hasAnyCancelled) return false // 有已取消的房间不显示办理退房（中文注释）

        const allReserved = rooms.every((r) => r && r.room_status === '已预订') // 是否全部为"已预订"（中文注释）
        const allCheckedOut = rooms.every(
          (r) => r && r.room_status === '已退房'
        ) // 是否全部为"已退房"（中文注释）
        if (allReserved) return false // 全部"已预订"→ 不显示"办理退房"（中文注释）
        if (allCheckedOut) return true // 全部"已退房"→ 只显示"办理退房"（中文注释）
        return true // 其他混合情况→ 两个按钮都显示，此处返回true（中文注释）
      } catch (e) {
        return false
      } // 出错时安全返回（中文注释）
    },
  },

  methods: {
    // 显示给用户看的房间状态：优先使用 room_status；若有实际退房则显示"已退房"（中文注释）
    getRoomDisplayStatus(room) {
      try {
        if (!room) return '未知状态'
        // 若存在实际退房时间，优先判定为已退房（中文注释）
        if (room.actual_check_out_time_str) return '已退房'
        // 若存在实际入住时间但未退房，则为已入住（中文注释）
        if (room.actual_check_in_time_str && !room.actual_check_out_time_str)
          return '已入住'
        // 退回存储状态或默认（中文注释）
        return room.room_status || '未知状态'
      } catch (e) {
        return room?.room_status || '未知状态'
      }
    },
    // 加载订单详情
    async loadOrderDetail() {
      try {
        this.loading = true
        this.isPageLoading = true
        this.loadingText = '正在验证订单参数...'

        // 加载操作员和酒店信息（中文注释）
        try {
          const operaterInfo = uni.getStorageSync('fangtai_operater')
          const hotelInfo = uni.getStorageSync('fangtai_hotel')
          if (operaterInfo) this.operaterInfo = operaterInfo
          if (hotelInfo) this.hotelInfo = hotelInfo
          console.log('[DEBUG] 加载用户信息:', {
            operaterInfo: this.operaterInfo,
            hotelInfo: this.hotelInfo,
          })
        } catch (e) {
          console.warn('[DEBUG] 加载用户信息失败:', e)
        }

        console.log('开始加载订单详情，ord_id:', this.ordId)

        // 检查ord_id是否存在
        if (!this.ordId) {
          console.error('ord_id为空')
          this.isPageLoading = false
          uni.showToast({
            title: 'ord_id参数为空',
            icon: 'none',
          })
          return
        }

        this.loadingText = '正在获取订单详情...'

        console.log(
          '[OpOrder] 准备调用云函数 fangtai-manage.getOrderDetail，参数:',
          {
            name: 'fangtai-manage',
            data: {
              action: 'getOrderDetail',
              ord_id: this.ordId,
            },
          }
        )

        console.log(
          '[OpOrder] 即将调用 uniCloud.callFunction("fangtai-manage")'
        )
        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getOrderDetail',
            ord_id: this.ordId,
          },
        })

        console.log('[OpOrder] 云函数调用完成，原始结果:', result)
        console.log('[OpOrder] result.result:', result.result)
        console.log(
          '[OpOrder] result.result.code:',
          result && result.result && result.result.code
        )

        // 检查result结构
        if (!result.result) {
          console.error('[OpOrder] 云函数返回结果格式错误，缺少result字段')
          this.isPageLoading = false
          uni.showToast({
            title: '云函数返回格式错误',
            icon: 'none',
          })
          return
        }

        if (result.result.code === 0) {
          this.loadingText = '正在处理订单数据...'

          console.log('[OpOrder] 云函数调用成功，开始处理数据')

          // 检查返回的数据结构
          if (!result.result.data) {
            console.error('[OpOrder] 云函数返回成功但缺少data字段')
            this.isPageLoading = false
            uni.showToast({
              title: '返回数据格式错误',
              icon: 'none',
            })
            return
          }

          this.orderInfo = result.result.data.orderInfo || {}
          this.roomOrders = result.result.data.roomOrders || []
          this.paymentOrders = result.result.data.paymentOrders || []
          this.orderLogs = result.result.data.orderLogs || []

          console.log('[OpOrder] 数据赋值完成:')
          console.log('- orderInfo:', this.orderInfo)
          console.log('- orderInfo keys:', Object.keys(this.orderInfo))
          console.log('- orderInfo.tenant_name:', this.orderInfo.tenant_name)
          console.log('- roomOrders:', this.roomOrders)
          console.log('- roomOrders length:', this.roomOrders.length)

          // 详细检查每个房间的 spec_name
          console.log('[DEBUG-OpOrder] ========== 检查房间数据 ==========')
          this.roomOrders.forEach((room, index) => {
            console.log(`[DEBUG-OpOrder] 房间 ${index + 1}:`, {
              room_number: room.room_number,
              spec_name: room.spec_name,
              room_id: room.room_id,
            })
          })
          console.log('[DEBUG-OpOrder] ========== 房间数据检查完成 ==========')

          console.log('- paymentOrders:', this.paymentOrders)
          console.log('- paymentOrders length:', this.paymentOrders.length)
          console.log('- orderLogs:', this.orderLogs)
          console.log('- orderLogs length:', this.orderLogs.length)

          this.loadingText = '订单详情加载完成'

          // 延迟隐藏加载提示
          setTimeout(() => {
            this.isPageLoading = false
          }, 500)

          // 详细检查原始返回数据
          console.log('[OpOrder] 原始返回数据详情:')
          console.log('- result.result.data:', result.result.data)
          console.log(
            '- result.result.data.orderInfo:',
            result.result.data.orderInfo
          )
          console.log(
            '- result.result.data.roomOrders:',
            result.result.data.roomOrders
          )
          console.log(
            '- result.result.data.paymentOrders:',
            result.result.data.paymentOrders
          )
          console.log(
            '- result.result.data.orderLogs:',
            result.result.data.orderLogs
          )

          // 检查是否真的有数据
          if (Object.keys(this.orderInfo).length === 0) {
            console.warn('orderInfo为空对象')
            uni.showToast({
              title: '未找到订单信息',
              icon: 'none',
            })
          }
        } else {
          console.error('[OpOrder] 云函数返回错误:', result.result)
          this.isPageLoading = false
          uni.showToast({
            title: result.result.message || '加载订单详情失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (error) {
        console.error('[OpOrder] 加载订单详情异常:', error)
        console.error('[OpOrder] 错误堆栈:', error && error.stack)
        this.isPageLoading = false
        uni.showToast({
          title: '加载失败: ' + error.message,
          icon: 'none',
          duration: 3000,
        })
      } finally {
        this.loading = false
      }
    },

    // 返回：弹窗模式关闭弹窗；页面模式返回上一页（中文注释）
    goBack() {
      if (this.isModal) {
        // 先通知父组件刷新主体，再关闭自身（中文注释）
        try {
          this.$emit('needRefresh', {
            action: 'op_order_close',
            ordId: this.ordId,
            fromPage: this.fromPage,
          })
        } catch (e) {}
        this.$emit('close') // 通知父组件关闭（中文注释）
        return
      }
      this.navigateBackWithDateRange()
    },

    // 携带日期范围参数返回上一页
    navigateBackWithDateRange() {
      if (this.startDate && this.endDate) {
        console.log('返回上一页并携带日期范围参数:', {
          startDate: this.startDate,
          endDate: this.endDate,
        })

        uni.redirectTo({
          url: `/pages/fangtai/index?startDate=${this.startDate}&endDate=${this.endDate}`,
        })
      } else {
        console.log('没有日期范围参数，直接返回上一页')
        uni.navigateBack({
          delta: 1,
        })
      }
    },

    // 格式化日期时间
    formatDateTime(dateTime) {
      if (!dateTime) return ''

      const date = new Date(dateTime)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')

      return `${year}-${month}-${day} ${hours}:${minutes}`
    },

    // 格式化日期
    formatDate(date) {
      if (!date) return ''

      const d = new Date(date)
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')

      return `${year}-${month}-${day}`
    },

    // 格式化日期并显示星期
    formatDateWithWeekday(dateStr) {
      if (!dateStr) return ''

      try {
        const d = new Date(dateStr)
        if (isNaN(d.getTime())) {
          return dateStr // 如果日期无效，返回原始字符串
        }

        const month = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        const weekdays = ['日', '一', '二', '三', '四', '五', '六']
        const weekday = weekdays[d.getDay()]

        return `${month}-${day}(${weekday})`
      } catch (e) {
        console.warn('格式化日期失败:', e)
        return dateStr
      }
    },

    // 获取标签图标
    getLabelIcon(label) {
      const index = parseInt(label) || 0
      return this.labelIcons[index] || '🌟'
    },

    // 处理操作按钮点击（恢复旧逻辑，供模板 @click="handleAction('xxx')" 使用，中文注释）
    async handleAction(action) {
      console.log('执行操作:', action)

      // 权限映射表（中文注释）
      const permissionMap = {
        edit_order: 'order_edit', // 修改订单（中文注释）
        check_in: 'order_checkin', // 办理入住（中文注释）
        check_out: 'order_checkout', // 办理退房（中文注释）
        cancel_order: 'order_cancel', // 取消订单（中文注释）
        cancel_room: 'order_unassign_room', // 取消分房（中文注释）
        arrange_cleaning: 'order_arrange_cleaning', // 安排清扫（中文注释）
        print: 'order_print', // 打印订单（中文注释）
      }

      // 需要校验权限的操作（中文注释）
      const resourceCode = permissionMap[action]
      if (resourceCode) {
        try {
          const { guardAction } = require('@/utils/permission.js')
          const hasPermission = await guardAction(resourceCode)
          if (!hasPermission) {
            uni.showToast({ title: '无操作权限', icon: 'none' })
            return
          }
        } catch (e) {
          console.warn('[handleAction] 权限校验异常:', e)
        }
      }

      switch (action) {
        case 'cancel_room':
          // 使用内部确认弹窗确认后，再执行 handleCancelRoom（中文注释）
          this.openConfirm('cancel_room', '确定要取消已分房的房间吗？')
          break
        case 'cancel_order':
          // 与 index.vue 一致：直接打开取消订单弹窗 CancelOrder，不再额外确认（中文注释）
          if (!this.ordId) {
            uni.showToast({ title: '订单ID不存在', icon: 'none' })
            break
          }
          this.cancelOrderModalParams = { ordId: this.ordId }
          this.showCancelOrderModal = true
          this.$nextTick(() => {
            try {
              this.$refs.cancelOrderPopup &&
                this.$refs.cancelOrderPopup.open &&
                this.$refs.cancelOrderPopup.open()
            } catch (e) {}
          })
          break
        case 'edit_order':
          this.handleEditOrder && this.handleEditOrder()
          break
        case 'check_in':
          this.handleCheckIn && this.handleCheckIn()
          break
        case 'cancel_check_in':
          this.handleCancelCheckIn && this.handleCancelCheckIn()
          break
        case 'check_out':
          this.handleCheckOut && this.handleCheckOut()
          break
        case 'print':
          this.handlePrint && this.handlePrint()
          break
        case 'clean_room':
          this.handleCleanRoom && this.handleCleanRoom()
          break
        case 'arrange_cleaning':
          this.handleArrangeCleaning && this.handleArrangeCleaning()
          break
        default:
          uni.showToast({
            title: '功能开发中',
            icon: 'none',
          })
      }
    },

    // 打开内部确认弹窗（中文注释）
    openConfirm(action, message) {
      try {
        this.confirmAction = action || ''
        this.confirmMessage = message || ''
        this.confirmPopupVisible = true
        this.$nextTick(() => {
          try {
            this.$refs.confirmPopup &&
              this.$refs.confirmPopup.open &&
              this.$refs.confirmPopup.open()
          } catch (e) {}
        })
      } catch (e) {}
    },

    // 关闭内部确认弹窗（中文注释）
    closeConfirmPopup() {
      this.confirmPopupVisible = false
      try {
        this.$refs.confirmPopup &&
          this.$refs.confirmPopup.close &&
          this.$refs.confirmPopup.close()
      } catch (e) {}
    },

    // 确认执行操作：根据 confirmAction 分发到具体逻辑（中文注释）
    async confirmExecute() {
      const action = this.confirmAction
      this.closeConfirmPopup()
      if (!action) return
      if (action === 'cancel_room') {
        await this.handleCancelRoom()
      }
    },

    // 旧版按钮入口（暂时保留，兼容历史逻辑，中文注释）
    handleButtonClick(action) {
      switch (action) {
        case 'cancelRoomAssignment':
          this.cancelRoomAssignment()
          break
        case 'cancelOrder':
          this.cancelOrder()
          break
        case 'editOrder':
          this.handleEditOrder && this.handleEditOrder()
          break
        case 'checkIn':
          this.handleCheckIn && this.handleCheckIn()
          break
        case 'cancelCheckIn':
          this.cancelCheckIn()
          break
        case 'checkOut':
          this.handleCheckOut && this.handleCheckOut()
          break
        case 'invoice':
          // 暂未实现专门开票方法（中文注释）
          console.log('开票功能待实现')
          break
        default:
          console.log('未知操作:', action)
      }
    },

    // 取消分房（旧入口，保留但不再弹出二次确认，由外层 confirmPopup 控制，中文注释）
    cancelRoomAssignment() {
      uni.showToast({
        title: '取消分房功能待实现',
        icon: 'none',
      })
    },

    // 取消订单（由 confirmPopup 确认后调用，这里不再弹 uni.showModal，中文注释）
    cancelOrder() {
      // TODO: 在这里补充真正的取消订单逻辑（调用云函数等），当前仅提示占位（中文注释）
      uni.showToast({
        title: '取消订单功能待实现',
        icon: 'none',
      })
    },

    // 修改订单
    handleEditOrder() {
      if (!this.ordId) {
        uni.showToast({
          title: '订单ID不存在',
          icon: 'none',
        })
        return
      }

      // 弹窗方式打开编辑订单（中文注释）
      this.editOrderModalParams = {
        ordId: this.ordId,
        startDate: this.startDate || '',
        endDate: this.endDate || '',
        fromPage: this.fromPage, // 传递来源页面标识（中文注释）
      }
      this.showEditOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.editOrderPopup && this.$refs.editOrderPopup.open()
        } catch (e) {}
      })
    },

    // 办理入住
    handleCheckIn() {
      if (!this.ordId) {
        uni.showToast({
          title: '订单ID不存在',
          icon: 'none',
        })
        return
      }

      // 弹窗方式打开办理入住（中文注释）
      this.bookingOrderModalParams = {
        ordId: this.ordId,
        startDate: this.startDate || '',
        endDate: this.endDate || '',
        businessType: 'checkin',
        fromPage: this.fromPage, // 传递来源页面标识（中文注释）
      }
      this.showBookingOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.bookingOrderPopup && this.$refs.bookingOrderPopup.open()
        } catch (e) {}
      })
    },

    // 取消入住
    cancelCheckIn() {
      uni.showModal({
        title: '确认操作',
        content: '确定要取消入住吗？',
        success: (res) => {
          if (res.confirm) {
            // TODO: 实现取消入住逻辑
            uni.showToast({
              title: '取消入住功能待实现',
              icon: 'none',
            })
          }
        },
      })
    },

    // 办理退房
    handleCheckOut() {
      if (!this.ordId) {
        uni.showToast({
          title: '订单ID不存在',
          icon: 'none',
        })
        return
      }

      // 弹窗方式打开办理退房（中文注释）
      this.bookingOrderModalParams = {
        ordId: this.ordId,
        startDate: this.startDate || '',
        endDate: this.endDate || '',
        businessType: 'checkout',
        fromPage: this.fromPage, // 传递来源页面标识（中文注释）
      }
      this.showBookingOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.bookingOrderPopup && this.$refs.bookingOrderPopup.open()
        } catch (e) {}
      })
    },

    // 打印（原生浏览器预览 A4，无需第三方库，中文不乱码）
    async handlePrint() {
      try {
        if (!this.ordId) {
          uni.showToast({ title: '订单ID不存在', icon: 'none' })
          return
        }
        const esc = (s) =>
          String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
        const fmt = (v) => (v == null || v === '' ? '-' : v)
        const rowsRoom = (Array.isArray(this.roomOrders) ? this.roomOrders : [])
          .map(
            (r) => `
          <tr>
            <td>${esc(fmt(r.room_number))}</td>
            <td>${esc(fmt(r.spec_name))}</td>
            <td>${esc(this.formatDateTime(r.check_in_time_str))}</td>
            <td>${esc(this.formatDateTime(r.check_out_time_str))}</td>
            <td>${esc(this.formatDateTime(r.actual_check_in_time_str))}</td>
            <td>${esc(this.formatDateTime(r.actual_check_out_time_str))}</td>
            <td>¥${esc(fmt(r.room_night_price))}</td>
          </tr>`
          )
          .join('')
        const rowsPay = (
          Array.isArray(this.paymentOrders) ? this.paymentOrders : []
        )
          .map(
            (p, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${esc(fmt(p.pay_action))}</td>
            <td>¥${esc(fmt(p.pay_amount))}</td>
            <td>${esc(fmt(p.pay_type))}</td>
            <td>${esc(this.formatDateTime(p.pay_time_str))}</td>
            <td>${esc(fmt(p.pay_remark))}</td>
          </tr>`
          )
          .join('')
        const html = `<!DOCTYPE html><html><head><meta charset=\"utf-8\" />
  <title>订单打印</title>
  <style>
    @page{ size:A4; margin:12mm; }
    body{ font-family:"Microsoft YaHei","PingFang SC","SimSun",Arial; color:#222; }
    h1{ font-size:18px; margin:0 0 10px; }
    h2{ font-size:14px; margin:16px 0 8px; }
    .kv{ display:grid; grid-template-columns:100px 1fr; row-gap:6px; column-gap:10px; font-size:12px; }
    .box{ border:1px solid #ddd; padding:10px; border-radius:6px; margin-top:10px; }
    table{ width:100%; border-collapse:collapse; font-size:12px; }
    th,td{ border:1px solid #e1e1e1; padding:6px 8px; text-align:left; }
  </style>
  </head><body onload=\"setTimeout(function(){ window.print(); }, 150)\">
  <h1>订单详情</h1>
  <div class=\"box kv\">
    <div>订单编号</div><div>${esc(this.orderInfo.ord_id || this.ordId)}</div>
    <div>创建时间</div><div>${esc(
      this.formatDateTime(this.orderInfo.create_time)
    )}</div>
  </div>
  <h2>订单基本信息</h2>
  <div class="box kv">
    <div>客人姓名</div><div>${esc(fmt(this.orderInfo.tenant_name))}</div>
    <div>住客类型</div><div>${esc(fmt(this.orderInfo.tenant_type))}</div>
    <div>联系号码</div><div>${esc(fmt(this.orderInfo.phone_no))}</div>
    <div>证件类型</div><div>${esc(fmt(this.orderInfo.card_type))}</div>
    <div>证件号码</div><div>${esc(fmt(this.orderInfo.card_no))}</div>
    <div>客户来源</div><div>${esc(fmt(this.orderInfo.ord_from))}</div>
    <div>支付方式</div><div>${esc(fmt(this.orderInfo.ord_pay_type))}</div>
    <div>订单状态</div><div>${esc(fmt(this.displayOrdStatus))}</div>
    <div>备注</div><div>${esc(fmt(this.orderInfo.remark))}</div>
  </div>
  <h2>房间信息</h2>
  <div class=\"box\"><table><thead><tr><th>房号</th><th>房型</th><th>入住</th><th>离店</th><th>实际入住</th><th>实际退房</th><th>价格</th></tr></thead><tbody>${rowsRoom}</tbody></table></div>
  <h2>收款信息</h2>
  <div class=\"box\"><table><thead><tr><th>#</th><th>类别</th><th>金额</th><th>方式</th><th>时间</th><th>备注</th></tr></thead><tbody>${rowsPay}</tbody></table></div>
  <h2>汇总</h2>
  <div class=\"box kv\">
    <div>总价格</div><div>¥${esc(fmt(this.orderInfo.total_price))}</div>
    <div>收款总计</div><div>¥${this.calculatePaymentTotal().toFixed(2)}</div>
    <div>应收余额</div><div>¥${this.calculateBalance().toFixed(2)}</div>
  </div>
  </body></html>`
        const w = window.open('', '_blank')
        if (!w) {
          uni.showToast({ title: '请允许浏览器弹窗', icon: 'none' })
          return
        }
        w.document.open()
        w.document.write(html)
        w.document.close()
        uni.showToast({ title: '已打开打印预览', icon: 'success' })
      } catch (e) {
        uni.showToast({ title: '打印失败', icon: 'none' })
      }
    },
    async ensureJsPdfLoaded() {
      // 注入 jsPDF（多CDN兜底，中文注释）
      try {
        if (typeof document === 'undefined') return false // SSR/非H5跳过（中文注释）
        if (window.jspdf && window.jspdf.jsPDF) return true // 已存在（中文注释）
        // 已在加载时，等待至多8秒（中文注释）
        if (window.__loading_jspdf__) {
          return await new Promise((resolve) => {
            let waited = 0
            const tick = () => {
              if (window.jspdf && window.jspdf.jsPDF) return resolve(true)
              waited += 100
              if (waited > 8000) return resolve(false)
              setTimeout(tick, 100)
            }
            tick()
          })
        }
        window.__loading_jspdf__ = true
        const cdnList = [
          'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
          'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js',
          'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        ]
        const tryLoad = (url) =>
          new Promise((resolve) => {
            try {
              const script = document.createElement('script')
              script.src = url
              script.async = true
              let done = false
              const finish = (ok) => {
                if (done) return
                done = true
                resolve(!!ok)
              }
              script.onload = () => finish(true)
              script.onerror = () => finish(false)
              // 兜底超时 5s（中文注释）
              setTimeout(() => finish(false), 5000)
              document.head.appendChild(script)
            } catch (e) {
              resolve(false)
            }
          })
        for (const url of cdnList) {
          console.log('[PRINT] try load jsPDF from', url)
          const ok = await tryLoad(url)
          if (ok) {
            // 再给浏览器一点解析时间（中文注释）
            await new Promise((r) => setTimeout(r, 50))
            if (window.jspdf && window.jspdf.jsPDF) return true
          }
        }
        return false
      } catch (e) {
        return false
      }
    },

    // 续住打扫
    handleCleanRoom() {
      if (!this.ordId) {
        uni.showToast({
          title: '订单ID不存在',
          icon: 'none',
        })
        return
      }

      // 验证操作人信息
      if (!this.operaterInfo || !this.operaterInfo.operater_id) {
        uni.showToast({
          title: '缺少操作人信息，请重新登录',
          icon: 'none',
        })
        return
      }

      uni.showModal({
        title: '确认操作',
        content: '确定要执行续住打扫吗？此操作会将房间状态设置为"脏房"。',
        success: async (res) => {
          if (res.confirm) {
            try {
              this.isPageLoading = true
              this.loadingText = '正在执行续住打扫...'

              // 获取账号身份信息（中文注释）
              let account_type, account_id
              try {
                const accountIdentity = getOrderAccountIdentity(
                  this.operaterInfo && this.operaterInfo.operater_id
                )
                account_type = accountIdentity.account_type
                account_id = accountIdentity.account_id
              } catch (e) {
                console.error('[op-order] 获取账号身份失败:', e.message)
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

              const result = await uniCloud.callFunction({
                name: 'fangtai-manage',
                data: {
                  action: 'cleanRoom',
                  ord_id: this.ordId,
                  operater_id: this.operaterInfo.operater_id,
                  account_type,
                  account_id,
                },
              })

              if (result.result && result.result.code === 0) {
                uni.showToast({
                  title: '续住打扫成功',
                  icon: 'success',
                  duration: 1500,
                })

                // 重新加载订单详情以更新房间状态
                setTimeout(() => {
                  this.loadOrderDetail()
                }, 1500)
              } else {
                uni.showToast({
                  title: result.result.message || '续住打扫失败',
                  icon: 'none',
                  duration: 3000,
                })
              }
            } catch (error) {
              console.error('续住打扫异常:', error)
              uni.showToast({
                title: '续住打扫失败: ' + error.message,
                icon: 'none',
                duration: 3000,
              })
            } finally {
              this.isPageLoading = false
            }
          }
        },
      })
    },

    // 打开安排清扫（中文注释）
    handleArrangeCleaning() {
      try {
        // 捕获异常，避免页面中断（中文注释）
        if (!this.ordId) {
          // 校验订单ID（中文注释）
          uni.showToast({ title: '订单ID不存在', icon: 'none' }) // 提示（中文注释）
          return // 终止（中文注释）
        }
        // 解析当前 hotelId：优先订单上的 hotel_id，其次登录缓存（中文注释）
        let curHotelId = ''
        try {
          // 1) 当前订单自带（最可靠，中文注释）
          curHotelId = (this.orderInfo && this.orderInfo.hotel_id) || ''
          // 2) 当前页面已加载的登录信息（来自 fangtai-operater-login 的前端缓存，中文注释）
          if (!curHotelId) {
            curHotelId =
              (this.operaterInfo &&
                this.operaterInfo.hotel &&
                this.operaterInfo.hotel.hotel_id) ||
              (this.operaterInfo && this.operaterInfo.hotel_id) ||
              (Array.isArray(this.operaterInfo && this.operaterInfo.hotels) &&
                this.operaterInfo.hotels[0] &&
                this.operaterInfo.hotels[0].hotel_id) ||
              ''
          }
          // 3) 再次从本地缓存兜底（中文注释）
          if (!curHotelId) {
            const cache = uni.getStorageSync('fangtai_operater') || {}
            curHotelId =
              (cache.hotel && cache.hotel.hotel_id) ||
              cache.hotel_id ||
              (Array.isArray(cache.hotels) &&
                cache.hotels[0] &&
                cache.hotels[0].hotel_id) ||
              ''
          }
        } catch (e) {}
        try {
          console.log(
            '[OpOrder] open arrange-cleaner -> resolved hotelId =',
            curHotelId,
            ' ordId =',
            this.ordId
          )
        } catch (e) {}
        this.arrangeCleanerParams = { ordId: this.ordId, hotelId: curHotelId } // 传参（中文注释）
        this.showArrangeCleanerModal = true // 显示（中文注释）
        this.$nextTick(() => {
          try {
            this.$refs.arrangeCleanerPopup &&
              this.$refs.arrangeCleanerPopup.open()
          } catch (e) {}
        }) // 打开（中文注释）
      } catch (e) {
        uni.showToast({ title: '打开失败', icon: 'none' })
      }
    },
    // 关闭安排清扫（中文注释）
    closeArrangeCleanerModal() {
      this.showArrangeCleanerModal = false // 标记隐藏（中文注释）
      try {
        this.$refs.arrangeCleanerPopup && this.$refs.arrangeCleanerPopup.close()
      } catch (e) {} // 关闭（中文注释）
    },
    // 安排清扫成功回调（中文注释）
    handleArrangeCleanerSuccess(payload) {
      try {
        this.closeArrangeCleanerModal()
      } catch (e) {} // 收起弹窗（中文注释）
      setTimeout(() => {
        this.loadOrderDetail()
      }, 300) // 刷新详情（中文注释）
      if (this.isModal) {
        // 弹窗模式通知父组件（中文注释）
        this.$emit('needRefresh', {
          action: 'arrange_cleaning',
          ordId: this.ordId,
          created: (payload && payload.created) || [],
        })
      }
    },

    // 获取排序后的每日价格
    getSortedDailyPrices(dailyPrices) {
      if (!dailyPrices) return {}

      // 按日期排序
      const sortedEntries = Object.entries(dailyPrices).sort(
        ([dateA], [dateB]) => new Date(dateA) - new Date(dateB)
      )

      // 转换回对象格式
      const sortedPrices = {}
      sortedEntries.forEach(([date, price]) => {
        sortedPrices[date] = price
      })

      return sortedPrices
    },

    // 计算总天数
    calculateTotalDays() {
      let totalDays = 0

      this.roomOrders.forEach((room) => {
        if (room.check_in_time_str && room.check_out_time_str) {
          const checkInDate = new Date(room.check_in_time_str)
          const checkOutDate = new Date(room.check_out_time_str)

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

    // 计算收款总计
    calculatePaymentTotal() {
      let paymentTotal = 0

      this.paymentOrders.forEach((payment) => {
        if (payment.pay_action && payment.pay_amount) {
          const amount = parseFloat(payment.pay_amount) || 0

          // 根据款项类别判断是收入还是支出
          if (this.isNegativePayment(payment.pay_action)) {
            paymentTotal -= amount // 退款和退押金减少收款总计
          } else {
            paymentTotal += amount // 收款、收押金、其他消费增加收款总计
          }
        }
      })

      return paymentTotal
    },

    // 判断是否为负数收款（退款类型）
    isNegativePayment(payAction) {
      return payAction === '退款' || payAction === '退押金'
    },

    // 计算应收余额（房间总价 - 收款总计）
    calculateBalance() {
      const totalPrice = parseFloat(this.orderInfo.total_price) || 0
      const paymentTotal = this.calculatePaymentTotal()

      return totalPrice - paymentTotal
    },

    // 获取订单状态样式类
    getStatusClass(status) {
      switch (status) {
        case '待入住':
          return 'status-pending'
        case '已入住':
          return 'status-checked-in'
        case '已退房':
          return 'status-checked-out'
        case '已取消':
          return 'status-cancelled'
        default:
          return ''
      }
    },

    // 获取日志操作样式类（当前未使用，保留空实现以兼容旧代码）
    getLogActionClass(action) {
      return ''
    },

    // 获取订单日志详情文案：优先根据 detail.before/after 对所有动作做前后对比，未配置 detail 时退回后端描述；“修改订单”保留金额类专门文案（中文注释）
    getOrderLogDetailText(log) {
      try {
        if (!log) return ''
        var action = log.action || ''
        var detail = log.detail
        if (!detail || typeof detail !== 'object') {
          return log.desc || ''
        }

        var before = detail.before || {}
        var after = detail.after || {}
        var fmt = function (v) {
          if (v === null || v === undefined || v === '') return '-'
          return v
        }

        // 特化：修改订单，优先展示金额类和基础字段的前后对比（中文注释）
        if (action === '修改订单') {
          // 兼容 flat 结构和 detail.fangtai_ord 结构的取值函数（中文注释）
          var pickValueAmount = function (obj, key) {
            if (!obj || typeof obj !== 'object') return null
            if (obj[key] != null) return obj[key]
            if (obj.fangtai_ord && obj.fangtai_ord[key] != null)
              return obj.fangtai_ord[key]
            return null
          }

          var fields = [
            { key: 'total_price', label: '总价' },
            { key: 'net_paid', label: '已收' },
            { key: 'arrears_amount', label: '欠款' },
            { key: 'room_count', label: '房间数' },
            { key: 'tenant_name', label: '客人' },
            { key: 'phone_no', label: '联系号码' },
            { key: 'ord_from', label: '来源' },
            { key: 'ord_pay_type', label: '支付方式' },
            { key: 'ord_label', label: '标记' },
            { key: 'check_in_time_str', label: '入住日期' },
            { key: 'check_out_time_str', label: '离店日期' },
            { key: 'remark', label: '备注' },
          ]

          var changesAmount = []
          for (var i = 0; i < fields.length; i++) {
            var f = fields[i]
            var beforeVal = pickValueAmount(before, f.key)
            var afterVal = pickValueAmount(after, f.key)

            if (
              (beforeVal === null ||
                beforeVal === undefined ||
                beforeVal === '') &&
              (afterVal === null || afterVal === undefined || afterVal === '')
            ) {
              continue
            }
            if (
              beforeVal != null &&
              afterVal != null &&
              '' + beforeVal === '' + afterVal
            ) {
              continue
            }
            changesAmount.push(
              f.label + ' ' + fmt(beforeVal) + ' → ' + fmt(afterVal)
            )
          }

          if (changesAmount.length > 0) {
            return '修改订单：' + changesAmount.join('，')
          }
          // 若未识别到任何变化，则继续走通用 diff 分支或退回 desc（中文注释）
        }

        // 通用 diff：订单状态、房间状态、收款变更等（适用于所有带 detail 的动作，中文注释）
        var segments = []

        // 订单状态 diff，兼容 order_status/status/ord_status（中文注释）
        var pickStatus = function (obj) {
          if (!obj || typeof obj !== 'object') return null
          if (obj.order_status != null) return obj.order_status
          if (obj.status != null) return obj.status
          if (obj.ord_status != null) return obj.ord_status
          return null
        }
        var statusBefore = pickStatus(before)
        var statusAfter = pickStatus(after)
        if (statusBefore != null || statusAfter != null) {
          if (
            statusBefore == null ||
            statusAfter == null ||
            '' + statusBefore !== '' + statusAfter
          ) {
            segments.push(
              '订单状态 ' + fmt(statusBefore) + ' → ' + fmt(statusAfter)
            )
          }
        }

        // 房间状态 diff：依据 before.rooms/after.rooms（中文注释）
        var roomsBefore = Array.isArray(before.rooms) ? before.rooms : null
        var roomsAfter = Array.isArray(after.rooms) ? after.rooms : null
        if (roomsBefore || roomsAfter) {
          var buildRoomMap = function (arr) {
            var map = {}
            if (!arr) return map
            for (var i2 = 0; i2 < arr.length; i2++) {
              var r = arr[i2] || {}
              var key = '' + (r.ord_room_id || r._id || r.room_id || '')
              if (!key) continue
              map[key] = r
            }
            return map
          }
          var beforeMap = buildRoomMap(roomsBefore)
          var afterMap = buildRoomMap(roomsAfter)
          var keyObj = {}
          for (var kb in beforeMap) {
            keyObj[kb] = true
          }
          for (var ka in afterMap) {
            keyObj[ka] = true
          }
          var allKeys = Object.keys(keyObj)
          for (var j = 0; j < allKeys.length; j++) {
            var k = allKeys[j]
            var br = beforeMap[k] || {}
            var ar = afterMap[k] || {}
            var sb = br.room_status
            var sa = ar.room_status
            if (sb == null && sa == null) continue
            if (sb != null && sa != null && '' + sb === '' + sa) continue
            var roomNo =
              ar.room_number || br.room_number || ar.room_id || br.room_id || k
            segments.push(
              '房间 ' + roomNo + ' 状态 ' + fmt(sb) + ' → ' + fmt(sa)
            )
          }
        }

        // 收款变更：优先展示移除的 payments，再展示新增的 payments（中文注释）
        if (
          Array.isArray(before.payments_removed) &&
          before.payments_removed.length > 0
        ) {
          var removedTexts = before.payments_removed.map(function (p) {
            return (
              (p.pay_action || '-') +
              '(' +
              fmt(p.pay_type) +
              ') ' +
              fmt(p.pay_amount) +
              '元'
            )
          })
          segments.push('移除收款：' + removedTexts.join('；'))
        }
        if (
          Array.isArray(after.payments_added) &&
          after.payments_added.length > 0
        ) {
          var addedTexts = after.payments_added.map(function (p) {
            return (
              (p.pay_action || '-') +
              '(' +
              fmt(p.pay_type) +
              ') ' +
              fmt(p.pay_amount) +
              '元'
            )
          })
          segments.push('新增收款：' + addedTexts.join('；'))
        }

        if (segments.length > 0) {
          return (action ? action + '：' : '') + segments.join('，')
        }

        // 无可识别 diff 时退回后端描述或 remark（中文注释）
        return log.desc || detail.remark || ''
      } catch (e) {
        return (log && log.desc) || ''
      }
    },

    // 取消分房：与 index.vue 的取消分房逻辑等价，但确认由 confirmPopup 完成，这里只执行实际操作（中文注释）
    async handleCancelRoom() {
      try {
        // 找到需要取消分房的房间明细ID（可扩展为批量，中文注释）
        console.log('[DEBUG] 当前房间订单数据:', this.roomOrders)
        const ordRoomIds = (this.roomOrders || [])
          .filter((r) => r.is_assigned !== false)
          .map((r) => r.ord_room_id)
          .filter(Boolean)
        console.log('[DEBUG] 筛选出的房间明细ID:', ordRoomIds)
        console.log(
          '[DEBUG] 房间分配状态:',
          (this.roomOrders || []).map((r) => ({
            ord_room_id: r.ord_room_id,
            is_assigned: r.is_assigned,
            room_id: r.room_id,
          }))
        )

        if (ordRoomIds.length === 0) {
          uni.showToast({ title: '无可取消分房的房间', icon: 'none' })
          return
        }

        // 获取账号身份信息（中文注释）
        let account_type, account_id
        try {
          console.log('[DEBUG] 开始获取账号身份信息...')
          const accountIdentity = getOrderAccountIdentity(
            this.operaterInfo && this.operaterInfo.operater_id
          )
          account_type = accountIdentity.account_type
          account_id = accountIdentity.account_id
          console.log('[DEBUG] 账号身份获取成功:', { account_type, account_id })
        } catch (e) {
          console.error('[op-order] 获取账号身份失败:', e.message)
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

        console.log('[DEBUG] 准备调用云函数...')
        console.log('[DEBUG] operaterInfo:', this.operaterInfo)
        console.log('[DEBUG] hotelInfo.hotel_id:', this.hotelInfo.hotel_id)
        console.log('[DEBUG] orderInfo.hotel_id:', this.orderInfo.hotel_id)

        uni.showLoading({ title: '取消分房中...' })
        try {
          const callData = {
            action: 'unassignRoom',
            ord_room_id: ordRoomIds,
            operater_id: this.operaterInfo.operater_id,
            hotel_id: this.hotelInfo.hotel_id || this.orderInfo.hotel_id,
            account_type,
            account_id,
          }
          console.log('[DEBUG] 调用云函数参数:', callData)

          const ret = await uniCloud.callFunction({
            name: 'fangtai-manage',
            data: callData,
          })

          console.log('[DEBUG] 云函数返回结果:', ret)
          uni.hideLoading()

          if (ret.result && ret.result.code === 0) {
            uni.showToast({ title: '取消分房成功', icon: 'success' })
            // 刷新订单详情，以便UI立即显示已取消分房状态（中文注释）
            setTimeout(() => this.loadOrderDetail(), 400)
          } else {
            const message =
              (ret && ret.result && ret.result.message) || '取消失败'
            console.error('[DEBUG] 取消分房失败:', ret.result)
            uni.showToast({ title: message, icon: 'none' })
          }
        } catch (e) {
          console.error('[DEBUG] 云函数调用异常:', e)
          uni.hideLoading()
          uni.showToast({ title: '取消分房失败: ' + e.message, icon: 'none' })
        }
      } catch (e) {
        console.error('[DEBUG] 取消分房整体异常:', e)
        uni.showToast({ title: '操作失败，请重试: ' + e.message, icon: 'none' })
      }
    },

    // 取消入住
    handleCancelCheckIn() {
      uni.showModal({
        title: '确认操作',
        content: '确定要取消入住吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({
              title: '取消入住功能开发中',
              icon: 'none',
            })
          }
        },
      })
    },

    // 办理退房
    handleCheckOut() {
      if (!this.ordId) {
        uni.showToast({
          title: '订单ID不存在',
          icon: 'none',
        })
        return
      }

      // 弹窗方式打开办理退房（中文注释）
      this.bookingOrderModalParams = {
        ordId: this.ordId,
        startDate: this.startDate || '',
        endDate: this.endDate || '',
        businessType: 'checkout',
        fromPage: this.fromPage, // 传递来源页面标识（中文注释）
      }
      this.showBookingOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.bookingOrderPopup && this.$refs.bookingOrderPopup.open()
        } catch (e) {}
      })
    },

    // 测试连接
    async pingTest() {
      try {
        console.log('开始测试云函数连接...')

        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'ping',
            test_param: 'hello from frontend',
          },
        })

        console.log('ping测试结果:', result)

        if (result.result && result.result.code === 0) {
          uni.showToast({
            title: '云函数连接正常',
            icon: 'success',
          })
          console.log('云函数响应时间:', result.result.data.timestamp)
        } else {
          uni.showToast({
            title: '云函数连接异常',
            icon: 'none',
          })
        }
      } catch (error) {
        console.error('ping测试失败:', error)
        uni.showToast({
          title: 'ping测试失败: ' + error.message,
          icon: 'none',
        })
      }
    },

    // 添加 daily_prices 解析方法
    parseDailyPrices(dailyPricesData) {
      try {
        // 如果是字符串，尝试解析
        if (typeof dailyPricesData === 'string') {
          return JSON.parse(dailyPricesData)
        }
        // 如果已经是对象，直接返回
        if (typeof dailyPricesData === 'object' && dailyPricesData !== null) {
          return dailyPricesData
        }
        return null
      } catch (e) {
        console.warn('解析 daily_prices 失败:', e)
        return null
      }
    },

    // 获取房间状态样式类
    getRoomStatusClass(status) {
      switch (status) {
        case '干净':
          return 'status-available'
        case '脏房':
          return 'status-dirty'
        case '已预订':
          return 'status-reserved'
        case '已入住':
          return 'status-occupied'
        case '已退房':
          return 'status-checked-out'
        case '已取消':
          return 'status-cancelled-room' // 房间已取消状态（中文注释）
        case '维修':
          return 'status-under-maintenance'
        default:
          return ''
      }
    },

    // 关闭编辑订单弹窗（中文注释）
    closeEditOrderModal() {
      this.showEditOrderModal = false
      try {
        this.$refs.editOrderPopup && this.$refs.editOrderPopup.close()
      } catch (e) {}
    },
    openCompanionDialogForEditOrder() {
      this.companionDialogName = ''
      this.companionDialogIdNo = ''
      this.showCompanionDialog = true
    },
    closeCompanionDialog() {
      this.showCompanionDialog = false
      this.companionDialogName = ''
      this.companionDialogIdNo = ''
    },
    confirmCompanionAdd() {
      const name = (this.companionDialogName || '').trim()
      const idNo = (this.companionDialogIdNo || '').trim()
      if (!name) {
        uni.showToast({ title: '请输入姓名', icon: 'none' })
        return
      }
      if (this.$refs.editOrderRef && typeof this.$refs.editOrderRef.addCompanionLine === 'function') {
        this.$refs.editOrderRef.addCompanionLine(name, idNo)
      }
      this.closeCompanionDialog()
    },

    // 处理编辑订单成功事件（中文注释）
    handleEditSuccess(data) {
      console.log('[DEBUG-OpOrder] ===== 收到 edit-order 的 success 事件 =====')
      console.log('[DEBUG-OpOrder] 事件数据:', data)
      console.log(
        '[DEBUG-OpOrder] 当前模式:',
        this.isModal ? '弹窗模式' : '页面模式'
      )
      console.log('[DEBUG-OpOrder] fromPage:', data.fromPage)

      // 关闭弹窗（中文注释）
      this.closeEditOrderModal()

      // 重新加载订单详情（中文注释）
      setTimeout(() => {
        console.log('[DEBUG-OpOrder] 重新加载订单详情')
        this.loadOrderDetail()
      }, 300)

      // 如果当前 op-order 也是弹窗模式，需要通知父组件刷新（中文注释）
      if (this.isModal) {
        console.log(
          '[DEBUG-OpOrder] 弹窗模式：emit needRefresh 事件到父组件，携带 fromPage:',
          data.fromPage
        )
        this.$emit('needRefresh', data)
      } else {
        console.log('[DEBUG-OpOrder] 页面模式：不需要 emit needRefresh')
      }
    },

    // 关闭入住/退房弹窗（中文注释）
    closeBookingOrderModal() {
      this.showBookingOrderModal = false
      try {
        this.$refs.bookingOrderPopup && this.$refs.bookingOrderPopup.close()
      } catch (e) {}
    },

    // 处理办理入住/退房成功事件（中文注释）
    handleBookingSuccess(data) {
      console.log('[DEBUG-OpOrder] ========================================')
      console.log(
        '[DEBUG-OpOrder] ===== 收到 booking-order 的 success 事件 ====='
      )
      console.log('[DEBUG-OpOrder] ========================================')
      console.log(
        '[DEBUG-OpOrder] 完整事件数据:',
        JSON.stringify(data, null, 2)
      )
      console.log('[DEBUG-OpOrder] action:', data.action)
      console.log('[DEBUG-OpOrder] ordId:', data.ordId)
      console.log('[DEBUG-OpOrder] fromPage:', data.fromPage)
      console.log(
        '[DEBUG-OpOrder] 当前 op-order 模式:',
        this.isModal ? '弹窗模式' : '页面模式'
      )
      console.log('[DEBUG-OpOrder] 本地 fromPage:', this.fromPage)

      // 关闭弹窗（中文注释）
      console.log('[DEBUG-OpOrder] 开始关闭 booking-order 弹窗...')
      this.closeBookingOrderModal()
      console.log('[DEBUG-OpOrder] booking-order 弹窗已关闭')

      // 重新加载订单详情（中文注释）
      setTimeout(() => {
        console.log('[DEBUG-OpOrder] 准备重新加载订单详情...')
        this.loadOrderDetail()
      }, 300)

      // 如果当前 op-order 也是弹窗模式，需要通知父组件刷新（中文注释）
      if (this.isModal) {
        console.log('[DEBUG-OpOrder] ========================================')
        console.log(
          '[DEBUG-OpOrder] 当前是弹窗模式，准备向父组件 emit needRefresh 事件'
        )
        console.log('[DEBUG-OpOrder] ========================================')
        console.log(
          '[DEBUG-OpOrder] 将要 emit 的数据:',
          JSON.stringify(data, null, 2)
        )

        this.$emit('needRefresh', data)

        console.log('[DEBUG-OpOrder] ========================================')
        console.log('[DEBUG-OpOrder] needRefresh 事件已 emit')
        console.log('[DEBUG-OpOrder] ========================================')
      } else {
        console.log('[DEBUG-OpOrder] 当前是页面模式，不需要 emit needRefresh')
      }
      console.log('[DEBUG-OpOrder] handleBookingSuccess 处理完成')
    },
    // 关闭取消订单弹窗（中文注释）
    closeCancelOrderModal() {
      this.showCancelOrderModal = false
      try {
        this.$refs.cancelOrderPopup && this.$refs.cancelOrderPopup.close()
      } catch (e) {}
    },

    // 处理取消订单成功事件（中文注释）
    handleCancelOrderSuccess(data) {
      console.log('取消订单成功:', data)
      // 关闭弹窗（中文注释）
      this.closeCancelOrderModal()
      // 重新加载订单详情（中文注释）
      setTimeout(() => {
        this.loadOrderDetail()
      }, 300)
      // 如果当前 op-order 也是弹窗模式，需要通知父组件（订单列表）刷新（中文注释）
      if (this.isModal) {
        this.$emit('needRefresh', { action: 'cancel_order', ordId: this.ordId })
      }
    },

    // 修复价格一致性
    async fixPriceConsistency() {
      try {
        console.log('开始修复价格一致性，订单ID:', this.ordId)

        // 显示确认对话框
        const confirmResult = await new Promise((resolve) => {
          uni.showModal({
            title: '确认修复',
            content:
              '是否要修复价格不一致的问题？这将根据每日价格重新计算总价。',
            success: (res) => {
              resolve(res.confirm)
            },
          })
        })

        if (!confirmResult) {
          return
        }

        // 显示加载提示
        uni.showLoading({
          title: '正在修复价格...',
        })

        // 调用云函数修复价格
        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'fixPriceConsistency',
            ord_id: this.ordId,
            operater_id: this.operaterInfo.operater_id,
          },
        })

        uni.hideLoading()

        if (result.result && result.result.code === 0) {
          const fixData = result.result.data
          console.log('价格修复成功:', fixData)

          // 显示修复结果
          uni.showModal({
            title: '修复成功',
            content: `已修复${fixData.corrections_count}个房间的价格不一致问题，订单总价已更新为¥${fixData.total_price}`,
            showCancel: false,
            success: () => {
              // 重新加载订单详情
              this.loadOrderDetail()
            },
          })
        } else {
          console.error('价格修复失败:', result.result)
          uni.showToast({
            title: result.result?.message || '修复失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (error) {
        uni.hideLoading()
        console.error('修复价格一致性异常:', error)
        uni.showToast({
          title: '修复失败: ' + error.message,
          icon: 'none',
          duration: 3000,
        })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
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
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  font-family: 'PingFang SC', 'Helvetica Neue', Arial, sans-serif;
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
  -ms-user-select: text;
  width: 100%; /* 确保容器宽度（中文注释） */
  max-width: 100%; /* 限制最大宽度（中文注释） */
  box-sizing: border-box; /* 边距计算正确（中文注释） */
  overflow-x: hidden; /* 隐藏水平溢出（中文注释） */
}

/* 弹窗模式下的特殊调整（中文注释） */
.container.modal-mode {
  height: 100%;
  max-height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .nav-header {
    flex-shrink: 0; /* 头部不收缩（中文注释） */
  }

  .main-content {
    flex: 1; /* 占用剩余空间（中文注释） */
    height: 0; /* 配合flex使用（中文注释） */
    overflow-y: auto; /* 允许滚动（中文注释） */
    overflow-x: hidden; /* 隐藏水平滚动（中文注释） */
    padding: 15px; /* 弹窗模式下减少内边距（中文注释） */
  }
}

/* 顶部导航栏 */
.nav-header {
  display: flex;
  height: 20px; /* 头部高度参照 booking-order（中文注释） */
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

      &.error {
        background: rgba(255, 0, 0, 0.3);
        color: #ffcccc;
      }
    }
  }

  .right {
    padding-top: 15px;
    display: flex;
    gap: 12px;

    .top-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;

      @media (max-width: 768px) {
        gap: 8px;
      }
    }

    .top-btn {
      background: rgba(30, 11, 136, 0.15);
      color: white;
      border: 1px solid rgba(150, 37, 37, 0.25);
      border-radius: 6px; /* 圆角参照 booking-order（中文注释） */
      padding: 0 10px; /* 水平内边距参照 booking-order（中文注释） */
      font-size: 13px; /* 字号参照 booking-order（中文注释） */
      font-weight: 500;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
      white-space: nowrap;
      height: 30px; /* 高度参照 booking-order（中文注释） */
      line-height: 30px; /* 行高参照 booking-order（中文注释） */

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }

      // 主要操作 - 蓝色
      &.btn-primary {
        background: rgba(52, 152, 219, 0.8);
        border: 1px solid rgba(52, 152, 219, 0.9);

        &:hover {
          background: rgba(52, 152, 219, 0.9);
          box-shadow: 0 4px 12px rgba(52, 152, 219, 0.4);
        }
      }

      // 成功操作 - 绿色
      &.btn-success {
        background: rgba(46, 204, 113, 0.8);
        border: 1px solid rgba(46, 204, 113, 0.9);

        &:hover {
          background: rgba(46, 204, 113, 0.9);
          box-shadow: 0 4px 12px rgba(46, 204, 113, 0.4);
        }
      }

      // 警告操作 - 橙色
      &.btn-warning {
        background: rgba(230, 126, 34, 0.8);
        border: 1px solid rgba(230, 126, 34, 0.9);

        &:hover {
          background: rgba(230, 126, 34, 0.9);
          box-shadow: 0 4px 12px rgba(230, 126, 34, 0.4);
        }
      }

      // 危险操作 - 红色
      &.btn-danger {
        background: rgba(231, 76, 60, 0.8);
        border: 1px solid rgba(231, 76, 60, 0.9);

        &:hover {
          background: rgba(231, 76, 60, 0.9);
          box-shadow: 0 4px 12px rgba(231, 76, 60, 0.4);
        }
      }

      // 信息操作 - 青色
      &.btn-info {
        background: rgba(52, 73, 94, 0.8);
        border: 1px solid rgba(52, 73, 94, 0.9);

        &:hover {
          background: rgba(52, 73, 94, 0.9);
          box-shadow: 0 4px 12px rgba(52, 73, 94, 0.4);
        }
      }
    }

    .back-btn {
      background: linear-gradient(
        135deg,
        rgba(199, 198, 198, 0.95) 0%,
        rgba(199, 198, 198, 0.95) 100%
      );
      height: 30px; /* 高度参照 booking-order（中文注释） */
      line-height: 30px; /* 行高参照 booking-order（中文注释） */
      color: #2c3e50;
      border-radius: 18px; /* 圆角参照 booking-order（中文注释） */
      padding: 0 12px; /* 内边距参照 booking-order（中文注释） */
      font-size: 13px; /* 字号参照 booking-order（中文注释） */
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

/* 主要内容区域 */
.main-content {
  padding: 20px; /* 减少内边距避免超出边界（中文注释） */
  margin: 0 auto;
  width: calc(100% - 40px); /* 预留边距防止溢出（中文注释） */
  max-width: 100%; /* 设置最大宽度不超过容器（中文注释） */
  box-sizing: border-box; /* 确保边距计算正确（中文注释） */

  /* 始终显示滚动条 */
  overflow-y: scroll !important;
  overflow-x: hidden; /* 隐藏水平滚动条（中文注释） */
  max-height: calc(100vh - 120px);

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

  /* Firefox浏览器滚动条样式 */
  scrollbar-width: thin;
  scrollbar-color: #6c757d #f8f9fa;

  @media (max-width: 768px) {
    padding: 20px 15px;
    max-height: calc(100vh - 100px);
  }
}

/* 左右两列布局 */
.content-columns {
  display: flex;
  gap: 20px; /* 减少间距（中文注释） */
  width: 100%;
  box-sizing: border-box; /* 边距计算正确（中文注释） */

  @media (max-width: 1024px) {
    flex-direction: column;
    gap: 15px;
  }
}

.left-content {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0; /* 防止 flex 项目超出边界（中文注释） */
  max-width: 100%; /* 限制最大宽度（中文注释） */
  box-sizing: border-box;
}

.right-content {
  flex: 1;
  min-width: 320px; /* 减少最小宽度（中文注释） */
  max-width: 100%; /* 限制最大宽度（中文注释） */
  min-width: 0; /* 防止溢出（中文注释） */
  box-sizing: border-box;

  @media (max-width: 1024px) {
    min-width: auto;
  }
}

/* 信息卡片通用样式 */
.info-card {
  background: white;
  border-radius: 16px;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;
  width: 100%; /* 确保卡片不超出边界（中文注释） */
  box-sizing: border-box; /* 边距计算正确（中文注释） */

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }
}

/* 订单基本信息卡片 */
.order-info-card {
  background: white;
  border-radius: 16px;
  margin-bottom: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;
  width: 100%; /* 确保卡片不超出边界（中文注释） */
  box-sizing: border-box;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }
}

/* 房间信息卡片 */
.room-info-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;
  width: 100%; /* 确保卡片不超出边界（中文注释） */
  box-sizing: border-box;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }
}

/* 收款信息卡片 */
.payment-info-card {
  background: white;
  border-radius: 16px;
  margin-bottom: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;
  width: 100%; /* 确保卡片不超出边界（中文注释） */
  box-sizing: border-box;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }
}

/* 卡片头部 */
.card-header {
  display: flex;
  height: 10px;
  justify-content: space-between;
  align-items: center;
  padding: 25px 30px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #e8ecef;

  .card-title {
    font-size: 20px;
    font-weight: 700;
    color: #2c3e50;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .order-status {
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 600;

    &.status-pending {
      background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
      color: #e17055;
    }

    &.status-checked-in {
      background: linear-gradient(135deg, #55efc4 0%, #00b894 100%);
      color: white;
    }

    &.status-checked-out {
      background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%);
      color: white;
    }

    // 部分入住（中文注释）
    &.status-partial-in {
      background: linear-gradient(135deg, #81ecec 0%, #00cec9 100%);
      color: #083b43;
    }

    // 部分退房（中文注释）
    &.status-partial-out {
      background: linear-gradient(135deg, #fdcb6e 0%, #e17055 100%);
      color: #5c2a0c;
    }

    /* 已取消状态样式参照 index.vue（中文注释） */
    &.status-cancelled {
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      color: #6c757d;
      border: 1px solid #dee2e6;
    }
  }

  .room-count,
  .payment-count {
    background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
    color: white;
    padding: 6px 12px;
    border-radius: 15px;
    font-size: 12px;
    font-weight: 600;
  }
}

/* 卡片内容 */
.card-content {
  padding: 30px;
}

/* 基本信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 15px;
  }
}

.info-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border-left: 4px solid #3498db;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .label {
    min-width: 120px;
    font-weight: 600;
    color: #495057;
    margin-right: 15px;
    font-size: 14px;
  }

  .value {
    flex: 1;
    color: #2c3e50;
    font-weight: 500;
    font-size: 14px;
  }
}

/* 备注信息样式 */
.remark-section {
  margin-top: 15px;

  .remark-item {
    display: flex;
    flex-direction: column;
    padding: 12px 20px;
    background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
    border-radius: 12px;
    border-left: 4px solid #f39c12;
    transition: all 0.3s ease;

    &:hover {
      transform: translateX(4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .remark-label {
      font-weight: 600;
      color: #856404;
      margin-bottom: 6px;
      font-size: 14px;
    }

    .remark-value {
      color: #533f03;
      font-weight: 500;
      font-size: 14px;
      line-height: 1.4;
      word-break: break-all;
    }
  }
}

/* 已取消订单信息样式（中文注释） */
.cancel-info-section {
  margin-top: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #fee 0%, #fdd 100%);
  border-radius: 12px;
  border-left: 4px solid #e74c3c;
  box-shadow: 0 2px 8px rgba(231, 76, 60, 0.15);

  .cancel-info-header {
    margin-bottom: 15px;
    border-bottom: 2px solid rgba(231, 76, 60, 0.3);
    padding-bottom: 10px;

    .cancel-info-title {
      font-size: 16px;
      font-weight: 700;
      color: #c0392b;
      display: flex;
      align-items: center;

      &::before {
        content: '⚠️';
        margin-right: 8px;
        font-size: 18px;
      }
    }
  }

  .cancel-info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .cancel-info-item {
      display: flex;
      flex-direction: column;
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 8px;
      border: 1px solid rgba(231, 76, 60, 0.2);
      transition: all 0.3s ease;

      &:hover {
        background: rgba(255, 255, 255, 1);
        box-shadow: 0 2px 8px rgba(231, 76, 60, 0.15);
      }

      &.full-width {
        grid-column: 1 / -1;
      }

      .cancel-label {
        font-size: 12px;
        font-weight: 600;
        color: #c0392b;
        margin-bottom: 6px;
      }

      .cancel-value {
        font-size: 14px;
        font-weight: 500;
        color: #2c3e50;
        word-break: break-all;

        &.financial-yes {
          color: #e74c3c;
          font-weight: 700;
          padding: 4px 8px;
          background: rgba(231, 76, 60, 0.1);
          border-radius: 6px;
          display: inline-block;
          width: fit-content;
        }

        &.financial-no {
          color: #27ae60;
          font-weight: 700;
          padding: 4px 8px;
          background: rgba(39, 174, 96, 0.1);
          border-radius: 6px;
          display: inline-block;
          width: fit-content;
        }
      }
    }
  }
}

/* 房间列表 */
.room-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.room-item {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 25px;
  border-left: 4px solid #28a745;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  }
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .room-info {
    display: flex;
    flex-direction: column;
    gap: 5px;

    .room-number {
      font-size: 18px;
      font-weight: 700;
      color: #2c3e50;
    }
  }

  .room-type {
    font-size: 14px;
    color: #6c757d;
    font-weight: 500;
  }

  /* 房间状态样式 - 移到 room-header 层级（中文注释） */
  .room-status {
    padding: 6px 12px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    display: inline-block;
    width: fit-content;
    margin-left: 10px;

    &.status-available {
      background: linear-gradient(135deg, #55efc4 0%, #00b894 100%);
      color: white;
    }

    /* 房间状态样式参照 fangtai-order-index.vue（中文注释） */
    /* 已预订状态 - 绿色渐变（中文注释） */
    &.status-reserved {
      background: linear-gradient(135deg, #58d68d 0%, #27ae60 100%);
      color: #ffffff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      box-shadow: 0 1px 3px rgba(88, 214, 141, 0.3);
    }

    /* 已入住状态 - 粉红色渐变（中文注释） */
    &.status-occupied {
      background: linear-gradient(135deg, #ffb6c1 0%, #ff9fac 100%);
      color: #ffffff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      box-shadow: 0 1px 3px rgba(255, 182, 193, 0.3);
    }

    /* 已退房状态 - 天蓝色渐变（中文注释） */
    &.status-checked-out {
      background: linear-gradient(135deg, #87ceeb 0%, #5f9ea0 100%);
      color: #ffffff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      box-shadow: 0 1px 3px rgba(135, 206, 235, 0.3);
    }

    /* 维修状态 - 深灰色渐变（中文注释） */
    &.status-under-maintenance {
      background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
      color: #424242;
      border: 1px solid #9e9e9e;
      text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    /* 已取消状态 - 浅灰色渐变（中文注释） */
    &.status-cancelled-room {
      background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
      color: #424242;
      border: 1px solid #9e9e9e;
      text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    &.status-dirty {
      background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%);
      color: white;
    }
  }

  /* 取消分房徽章样式（参照 fangtai-order-index.vue，中文注释） */
  .unassigned-badge {
    margin-top: 8px;
    display: inline-block;

    .badge-text {
      display: inline-block;
      padding: 6px 12px;
      background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
      color: #ffffff;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 2px 6px rgba(255, 152, 0, 0.3);
      border: 1px solid #ef6c00;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
      transition: all 0.2s ease;

      &:hover {
        background: linear-gradient(135deg, #fb8c00 0%, #e65100 100%);
        transform: scale(1.05);
        box-shadow: 0 2px 4px rgba(255, 152, 0, 0.4);
      }
    }
  }
}

.room-price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;

  .price-label {
    font-size: 12px;
    color: #6c757d;
  }

  .price-value {
    font-size: 20px;
    font-weight: 700;
    color: #e74c3c;
  }
}

.room-details {
  .date-range {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 20px;
    padding: 15px;
    background: white;
    border-radius: 8px;

    @media (max-width: 768px) {
      flex-direction: column;
      gap: 10px;
    }

    .date-item {
      display: flex;
      flex-direction: column;
      gap: 5px;

      .date-label {
        font-size: 12px;
        color: #6c757d;
        font-weight: 600;
      }

      .date-value {
        font-size: 14px;
        color: #2c3e50;
        font-weight: 500;
      }
    }

    .date-separator {
      font-size: 18px;
      color: #3498db;
      font-weight: 700;
    }
  }

  .daily-prices {
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px dashed #e8ecef;

    .daily-prices-title {
      font-size: 14px;
      font-weight: 600;
      color: #2c3e50;
      margin-bottom: 10px;
      display: block;
    }

    .daily-price-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;

      .daily-price-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: white;
        border-radius: 8px;
        border: 1px solid #e8ecef;
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .daily-date {
          font-size: 12px;
          color: #6c757d;
        }

        .daily-price {
          font-size: 12px;
          font-weight: 600;
          color: #e74c3c;
        }
      }
    }
  }

  // 实际时间显示（中文注释）
  .actual-range {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-top: 10px;
    padding: 12px 15px;
    background: #fff;
    border-radius: 8px;
    border: 1px dashed #e8ecef;

    .date-item {
      display: flex;
      flex-direction: column;
      gap: 5px;

      .date-label {
        font-size: 12px;
        color: #6c757d;
        font-weight: 600;
      }

      .date-value {
        font-size: 14px;
        color: #2c3e50;
        font-weight: 500;
      }
    }

    .date-separator {
      font-size: 18px;
      color: #6c5ce7;
      font-weight: 700;
    }
  }
}
O
/* 收款列表 */
.payment-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.payment-item {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 20px;
  border-left: 4px solid #17a2b8;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  }
}

.payment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;

  .payment-action {
    padding: 6px 12px;
    border-radius: 15px;
    font-size: 14px;
    font-weight: 600;
    background: linear-gradient(135deg, #55efc4 0%, #00b894 100%);
    color: white;

    &.negative {
      background: linear-gradient(135deg, #fd79a8 0%, #e84393 100%);
    }
  }

  .payment-amount {
    font-size: 18px;
    font-weight: 700;
    color: #28a745;

    &.negative {
      color: #dc3545;
    }
  }
}

.payment-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .payment-detail {
    display: flex;
    flex-direction: column;
    gap: 5px;

    .detail-label {
      font-size: 12px;
      color: #6c757d;
      font-weight: 600;
    }

    .detail-value {
      font-size: 14px;
      color: #2c3e50;
      font-weight: 500;
    }
  }
}

/* 统计信息卡片 */
.summary-info-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px;
  margin-bottom: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }

  .card-header {
    background: rgba(255, 255, 255, 0.1);
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);

    .card-title {
      color: white;
    }
  }
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-2px);
  }

  &.highlight {
    background: rgba(255, 255, 255, 0.2);
    border: 2px solid rgba(255, 255, 255, 0.4);

    .summary-value {
      font-size: 18px;
      font-weight: 700;
    }
  }

  &.order-id-item {
    background: rgba(255, 255, 255, 0.25);
    border: 2px solid rgba(255, 255, 255, 0.5);

    .order-id-value {
      font-size: 18px;
      font-weight: 700;
      font-family: 'Courier New', monospace;
      letter-spacing: 1px;
      color: #fdcb6e;
    }
  }

  .summary-label {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.9);
    flex: 1;
  }

  .summary-value {
    font-size: 16px;
    font-weight: 600;
    color: white;
    text-align: right;
    word-break: break-all; /* 长文本自动换行（中文注释） */
    overflow-wrap: break-word; /* 兼容性支持（中文注释） */
    max-width: 100%; /* 限制最大宽度（中文注释） */

    &.negative {
      color: #ff6b6b;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      font-weight: 700;
    }

    &.price {
      color: #ffd93d;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      font-weight: 700;
    }

    // 为应收余额添加特殊样式
    &.balance {
      font-size: 18px;
      font-weight: 800;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);

      // 正数余额 - 使用亮绿色
      &:not(.negative) {
        color: #00ff88;
        text-shadow: 0 0 8px rgba(0, 255, 136, 0.3),
          0 2px 4px rgba(0, 0, 0, 0.4);
      }

      // 负数余额 - 使用亮橙色
      &.negative {
        color: #ff9f43;
        text-shadow: 0 0 8px rgba(255, 159, 67, 0.3),
          0 2px 4px rgba(0, 0, 0, 0.4);
      }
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
  background: transparent; /* 透明底参照 booking-order 弹窗模式（中文注释） */
  backdrop-filter: none; /* 去除模糊（中文注释） */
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
    background: transparent; /* 无卡片（中文注释） */
    border-radius: 16px;
    box-shadow: none; /* 去阴影（中文注释） */
    border: none; /* 去边框（中文注释） */

    .loading-spinner {
      width: 48px;
      height: 48px;
      border: 4px solid #e8ecef;
      border-top: 4px solid #667eea;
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

/* 弹窗模式下进一步保证透明加载遮罩（中文注释） */
.container.modal-mode .page-loading-overlay {
  background: transparent;
  backdrop-filter: none;
}
.container.modal-mode .page-loading-overlay .loading-container {
  background: transparent;
  box-shadow: none;
  border: none;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 空状态 */
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 20px;

  .empty-text {
    font-size: 16px;
    color: #6c757d;
    font-weight: 500;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-header {
    padding: 15px 20px;
    flex-direction: column;
    gap: 15px;

    .left .title {
      font-size: 24px;
    }

    .right {
      width: 100%;
      justify-content: space-between;

      .top-actions {
        flex: 1;
        justify-content: flex-start;
        flex-wrap: wrap;
        gap: 6px;
      }

      .top-btn {
        padding: 6px 12px;
        font-size: 11px;
      }

      .back-btn {
        padding: 8px 16px;
        font-size: 12px;
      }
    }
  }

  .content-columns {
    flex-direction: column;
    gap: 20px;
  }

  .left-content {
    gap: 20px;
  }

  .card-header {
    padding: 20px;

    .card-title {
      font-size: 18px;
    }
  }

  .card-content {
    padding: 20px;
  }

  .room-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .payment-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .summary-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;

    .summary-label {
      font-size: 12px;
    }

    .summary-value {
      font-size: 14px;
      text-align: left;
    }

    &.highlight .summary-value {
      font-size: 16px;
    }
  }
}

/* 超小屏幕优化 */
@media (max-width: 480px) {
  .nav-header {
    .right {
      .top-actions {
        .top-btn {
          padding: 4px 8px;
          font-size: 10px;
        }
      }
    }
  }
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.info-card {
  animation: fadeInUp 0.6s ease-out;
}

.info-card:nth-child(1) {
  animation-delay: 0.1s;
}
.info-card:nth-child(2) {
  animation-delay: 0.2s;
}
.info-card:nth-child(3) {
  animation-delay: 0.3s;
}
.info-card:nth-child(4) {
  animation-delay: 0.4s;
}
.action-section {
  animation-delay: 0.5s;
}

/* 订单日志卡片 */
.order-logs-card {
  background: white;
  border-radius: 16px;
  margin-bottom: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }

  .logs-count {
    background: linear-gradient(135deg, #fd79a8 0%, #e84393 100%);
    color: white;
    padding: 6px 12px;
    border-radius: 15px;
    font-size: 12px;
    font-weight: 600;
  }
}

/* 日志列表 */
.logs-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: none; /* 高度随内容自动增长（中文注释） */
  overflow-y: visible; /* 去除内部滚动条（中文注释） */

  /* 滚动条样式 */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f3f4;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }
}

.log-item {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 20px;
  border-left: 4px solid #6c5ce7;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  }
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

.log-action {
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 13px;
  font-weight: 600;
  color: white;

  // 创建订单 - 绿色
  &.action-create {
    background: linear-gradient(135deg, #55efc4 0%, #00b894 100%);
  }

  // 修改订单 - 蓝色
  &.action-update {
    background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
  }

  // 取消相关 - 红色
  &.action-cancel,
  &.action-cancel-checkin,
  &.action-cancel-room {
    background: linear-gradient(135deg, #fd79a8 0%, #e84393 100%);
  }

  // 入住 - 青色
  &.action-checkin {
    background: linear-gradient(135deg, #81ecec 0%, #00cec9 100%);
  }

  // 退房 - 紫色
  &.action-checkout {
    background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%);
  }

  // 开票 - 橙色
  &.action-invoice {
    background: linear-gradient(135deg, #fdcb6e 0%, #e17055 100%);
  }

  // 收款相关 - 黄色
  &.action-payment {
    background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
    color: #2d3436;
  }

  // 默认 - 灰色
  &.action-default {
    background: linear-gradient(135deg, #b2bec3 0%, #636e72 100%);
  }
}

.log-time {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

.log-content {
  .log-desc {
    font-size: 14px;
    color: #2c3e50;
    line-height: 1.5;
    margin-bottom: 8px;
    display: block;
  }

  .log-meta {
    .log-account {
      font-size: 12px;
      color: #6c757d;
      font-style: italic;
    }
  }
}

.ex-roomstatus-tag.clean {
  background: linear-gradient(90deg, #72e1b7 0%, #27c285 100%);
  color: #fff;
}
.ex-roomstatus-tag.dirty {
  background: linear-gradient(90deg, #fd9499 0%, #e25353 100%);
  color: #fff;
}
.ex-roomstatus-tag.maintenance {
  background: linear-gradient(90deg, #a4a8b4 0%, #8b919e 100%);
  color: #fff;
}
.ex-roomstatus-tag.other {
  background: #bbb;
  color: #fff;
}

.companion-modal-overlay {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99999;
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
.companion-input {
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
