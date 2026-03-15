<template>
  <view class="container" @click="closeContextMenu">
    <!-- 顶部导航栏 -->
    <FangtaiNavHeader
      active="status"
      :showOcrButton="true"
      :showAccBookButton="true"
      :showGuide="showGuide"
      @open-ocr-preview="openOcrPreviewFromHeader"
      @toggle-guide="toggleGuide"
    />

    <!-- 交互式引导组件 -->
    <InteractiveGuide
      :visible="showGuide"
      :step="guideStep"
      :target="guideTarget"
      @close="closeGuide"
    />

    <!-- 主要内容区域 -->
    <view class="main-content">
      <!-- 全局加载提示 -->
      <view v-if="isPageLoading" class="page-loading-overlay">
        <view class="loading-container">
          <view class="loading-spinner"></view>
          <text class="loading-text">{{ loadingText }}</text>
        </view>
      </view>

      <view class="content-wrapper">
        <!-- 统一的表格结构 -->
        <view class="unified-table">
          <view class="table-content">
            <!-- 表格主体 -->
            <view class="table-body" ref="tableBody">
              <!-- 表头行 -->
              <view class="table-row header-row">
                <!-- 固定列：日期选择和房间信息 -->
                <view class="fixed-columns">
                  <view class="date-selector">
                    <!-- 第一排：日期选择器 -->
                    <view class="date-picker" @click="toggleCalendar">
                      <text class="calendar-text">{{
                        formatDateRange(
                          dateList[0].date,
                          dateList[dateList.length - 1].date
                        )
                      }}</text>
                      <text class="calendar-icon">▼</text>

                      <!-- 日历弹出框 -->
                      <view
                        class="calendar-dropdown"
                        v-if="showCalendar"
                        @click.stop
                      >
                        <view class="calendar-header">
                          <text class="prev-month" @click="changeMonth(-1)"
                            >◀</text
                          >
                          <text class="current-month"
                            >{{ currentYear }}年{{ currentMonth + 1 }}月</text
                          >
                          <text class="next-month" @click="changeMonth(1)"
                            >▶</text
                          >
                        </view>
                        <view class="weekdays">
                          <text
                            v-for="day in [
                              '日',
                              '一',
                              '二',
                              '三',
                              '四',
                              '五',
                              '六',
                            ]"
                            :key="day"
                            >{{ day }}</text
                          >
                        </view>
                        <view class="days">
                          <text
                            v-for="(day, index) in calendarDays"
                            :key="index"
                            :class="[
                              'day',
                              day.isCurrentMonth ? 'current' : 'other',
                              day.isToday ? 'today' : '',
                              isSelectedDay(day.date) ? 'selected' : '',
                            ]"
                            @click="selectStartDate(day)"
                          >
                            {{ day.date.getDate() }}
                          </text>
                        </view>
                      </view>
                    </view>
                    <!-- 第二排：导航按钮 -->
                    <view class="nav-buttons">
                      <button class="nav-btn" @click="changeDate('prev')">
                        <
                      </button>
                      <button class="nav-btn" @click="changeDate('next')">
                        >
                      </button>
                    </view>
                  </view>
                </view>
                <!-- 日期列 -->
                <view class="status-columns">
                  <!-- 使用 tooltip 包裹每个日期列，展示当日总额（中文注释） -->
                  <uni-tooltip
                    v-for="(date, index) in dateList"
                    :key="index"
                    :content="formatDateTooltip(date)"
                    placement="top"
                  >
                    <view
                      class="date-column"
                      :class="{ today: date.isToday }"
                      :title="formatDateTooltip(date)"
                      @mouseenter="handleDateHover(date)"
                      @mouseleave="handleDateHover(null)"
                    >
                      <text class="day">{{ date.day }}</text>
                      <text class="week">{{ date.week }}</text>
                      <text class="month" v-if="date.day === 1 || index === 0"
                        >{{ date.month }}月</text
                      >
                    </view>
                  </uni-tooltip>
                </view>
              </view>

              <!-- 房间行 -->
              <view class="rooms-container">
                <!-- 原有房间列表内容 -->
                <view
                  v-for="(type, typeIndex) in roomTypes"
                  :key="type.id"
                  class="type-container"
                  :class="{
                    'odd-group': typeIndex % 2 === 0,
                    'even-group': typeIndex % 2 === 1,
                  }"
                  :style="{
                    height: type.rooms.length * 64 + 'px',
                  }"
                >
                  <!-- 房型名称列 -->
                  <view class="type-name-container">
                    <text class="type-name">{{ type.name }}</text>
                  </view>

                  <!-- 房间列表 -->
                  <view class="rooms-container">
                    <view
                      v-for="(room, roomIndex) in type.rooms"
                      :key="room.room_id"
                      class="table-row"
                    >
                      <view
                        class="room-number-container"
                        :class="{
                          'room-clean': room.room_status === '干净',
                          'room-dirty': room.room_status === '脏房',
                        }"
                        @click="handleRoomStatusClick(room)"
                        :style="getRoomBgStyle(room)"
                      >
                        <text class="room-number">{{ room.room_number }}</text>
                        <text
                          v-if="room.room_status"
                          class="room-status"
                          :class="{
                            clean: room.room_status === '干净',
                            dirty: room.room_status === '脏房',
                            occupied: room.room_status === '已入住',
                            maintenance: room.room_status === '维修中',
                          }"
                          >{{ room.room_status }}</text
                        >
                      </view>

                      <!-- 状态列 -->
                      <view class="status-columns">
                        <template v-for="(date, dateIndex) in dateList">
                          <!-- 检查是否应该渲染这个单元格 -->
                          <view
                            v-if="shouldRenderCell(room, date)"
                            :key="dateIndex"
                            class="status-cell"
                            :class="{
                              empty: getCellClass(room, date) === 'empty',
                              'guide-target-cell': isGuideTargetCell(room, date),
                              reserved: getCellClass(room, date) === 'reserved',
                              occupied: getCellClass(room, date) === 'occupied',
                              checkout: getCellClass(room, date) === 'checkout',
                              cancelled:
                                getCellClass(room, date) === 'cancelled',
                              maintenance:
                                getCellClass(room, date) === 'maintenance',
                              dragging:
                                draggingCellId ===
                                `${room.room_id}-${date.date}`,
                              selected: isCellSelected(room, date),
                              'drop-preview': isPreviewCell(room, date),
                              today: date.isToday, // 当天列标记（中文注释）
                              merged: getCellStyle(room, date).width,
                            }"
                            :style="getCellStyle(room, date)"
                            :data-room-id="room.room_id"
                            :data-date="date.date"
                            :draggable="
                              !!(
                                getCellOrder(room, date) &&
                                getCellOrder(room, date).is_assigned !==
                                  false &&
                                getCellOrder(room, date).ord_status !==
                                  '已取消' &&
                                getCellOrder(room, date).room_status !==
                                  '已取消'
                              )
                            "
                            @dragstart="handleDragStart($event, room, date)"
                            @dragover.prevent="
                              handleDragOver($event, room, date)
                            "
                            @dragenter.prevent="
                              handleDragOver($event, room, date)
                            "
                            @dragleave="handleDragLeave($event, room, date)"
                            @drop="handleDrop($event, room, date)"
                            @click.stop="debugClick($event, room, date)"
                            @contextmenu.stop.prevent="
                              debugRightClick($event, room, date)
                            "
                            @mouseenter="
                              handleOrderMouseEnter($event, room, date)
                            "
                            @mouseleave="handleOrderMouseLeave()"
                          >
                            <template
                              v-if="
                                getCellOrder(room, date) &&
                                getCellOrder(room, date).is_assigned !==
                                  false &&
                                shouldShowOrderInfo(room, date)
                              "
                            >
                              <view class="order-info">
                                <view
                                  class="guest-name"
                                  v-overflow-tooltip="
                                    getCellOrder(room, date).tenant_name
                                  "
                                  >{{
                                    getCellOrder(room, date).tenant_name
                                  }}</view
                                >
                                <view
                                  class="order-source"
                                  v-overflow-tooltip="
                                    getCellOrder(room, date).tenant_name ===
                                      '维修房' &&
                                    getCellOrder(room, date).operator_name
                                      ? getCellOrder(room, date).operator_name
                                      : getCellOrder(room, date).ord_from
                                  "
                                  >{{
                                    getCellOrder(room, date).tenant_name ===
                                      '维修房' &&
                                    getCellOrder(room, date).operator_name
                                      ? getCellOrder(room, date).operator_name
                                      : getCellOrder(room, date).ord_from
                                  }}</view
                                >
                                <!-- 添加标签和支付类型显示（维修房订单不显示这些字段） -->
                                <view
                                  class="order-badges"
                                  v-if="
                                    getCellOrder(room, date).tenant_name !==
                                    '维修房'
                                  "
                                >
                                  <view
                                    v-if="
                                      getOrderLabelDisplay(
                                        getCellOrder(room, date).ord_label
                                      )
                                    "
                                    class="order-label"
                                  >
                                    {{
                                      getOrderLabelDisplay(
                                        getCellOrder(room, date).ord_label
                                      )
                                    }}
                                  </view>
                                  <view
                                    v-if="
                                      getPayTypeDisplay(
                                        getCellOrder(room, date).ord_pay_type
                                      )
                                    "
                                    class="pay-type-badge"
                                  >
                                    {{
                                      getPayTypeDisplay(
                                        getCellOrder(room, date).ord_pay_type
                                      )
                                    }}
                                  </view>
                                  <!-- 欠款徽标（仅在订单有欠款时显示）（中文注释） -->
                                  <view
                                    v-if="getCellOrder(room, date).is_arrears"
                                    class="arrears-badge"
                                    title="存在未结清金额"
                                    >欠</view
                                  >
                                </view>
                              </view>
                            </template>
                            <!-- 取消分房标记：显示该单元格内未分房（取消分房）订单数量（中文注释）-->
                            <view
                              v-if="getUnassignedCount(room, date) > 0"
                              class="unassign-flag"
                              :title="`已取消分房：${getUnassignedCount(
                                room,
                                date
                              )} 条`"
                              >{{ getUnassignedCount(room, date) }}</view
                            >
                            <!-- 添加选中标记 -->
                            <text
                              v-if="isCellSelected(room, date)"
                              class="check-mark"
                              >✓</text
                            >
                          </view>
                        </template>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 修改上下文菜单 -->
      <view
        class="context-menu"
        v-if="showContextMenu"
        :style="contextMenuStyle"
        @click.stop
      >
        <!-- 维修房订单菜单 -->
        <template v-if="rightClickedMaintenanceOrder">
          <view
            class="menu-item"
            @click.stop="handleMenuAction('cancel_maintenance')"
            >取消维修房</view
          >
        </template>

        <!-- 订单单元格菜单（根据明细状态显隐） -->
        <template v-else-if="selectedCellOrder">
          <view class="menu-item" @click.stop="handleMenuAction('order_view')"
            >查看订单</view
          >
          <view class="menu-item" @click.stop="handleMenuAction('order_edit')"
            >修改订单</view
          >
          <view
            v-if="
              selectedCellOrder.order &&
              (selectedCellOrder.order.room_status === '已预订' ||
                selectedCellOrder.order.room_status === '已入住')
            "
            class="menu-item"
            @click.stop="handleMenuAction('order_checkin')"
            >办理入住</view
          >
          <view
            v-if="
              selectedCellOrder.order &&
              (selectedCellOrder.order.room_status === '已入住' ||
                selectedCellOrder.order.room_status === '已退房')
            "
            class="menu-item"
            @click.stop="handleMenuAction('order_checkout')"
            >办理退房</view
          >
          <view class="menu-item" @click.stop="handleMenuAction('order_cancel')"
            >取消订单</view
          >
          <view
            class="menu-item"
            @click.stop="handleMenuAction('order_cancel_room')"
            >取消分房</view
          >
          <view
            class="menu-item"
            @click.stop="handleMenuAction('arrange_cleaning')"
            >安排清扫</view
          >
          <view class="menu-item" @click.stop="handleMenuAction('cancel')"
            >取消</view
          >
        </template>

        <!-- 空单元格菜单 -->
        <template v-else-if="!selectedCellOrder">
          <view 
            class="menu-item guide-new-order-item" 
            ref="guideNewOrderMenuItem"
            @click.stop="handleMenuAction('new_order')"
            >新增预定</view
          >
          <view class="menu-item" @click.stop="handleMenuAction('maintenance')"
            >维修房</view
          >
          <!-- 只有在有选中的格子时才显示取消选择选项 -->
          <view
            v-if="selectedCells.length > 0"
            class="menu-item"
            @click.stop="handleMenuAction('clear_selection')"
            >取消选择</view
          >
          <view class="menu-item" @click.stop="handleMenuAction('cancel')"
            >取消</view
          >
        </template>
      </view>
    </view>

    <!-- 订单详情悬浮层（中文注释） -->
    <view
      v-if="showOrderTooltip && tooltipOrder"
      class="order-tooltip"
      :class="{ 'tooltip-below': tooltipOrder.showBelow }"
      :style="{
        left: tooltipPosition.x + 'px',
        top: tooltipPosition.y + 'px',
      }"
      @mouseenter="handleTooltipMouseEnter"
      @mouseleave="handleTooltipMouseLeave"
    >
      <view class="tooltip-arrow"></view>
      <view class="tooltip-content">
        <view class="tooltip-body">
          <!-- 客人信息（中文注释） -->
          <view class="tooltip-row">
            <text class="tooltip-label">客人姓名</text>
            <text class="tooltip-value primary">{{
              tooltipOrder.tenant_name || '-'
            }}</text>
          </view>

          <!-- 订单来源 与 支付方式同一排（中文注释） -->
          <view class="tooltip-row">
            <text class="tooltip-label">{{
              tooltipOrder.tenant_name === '维修房'
                ? '操作员/支付'
                : '来源/支付'
            }}</text>
            <text class="tooltip-value">{{
              (tooltipOrder.tenant_name === '维修房' &&
              tooltipOrder.operator_name
                ? tooltipOrder.operator_name
                : tooltipOrder.ord_from || '-') +
              ' / ' +
              (tooltipOrder.ord_pay_type || '-')
            }}</text>
          </view>

          <!-- 实付/应付同一排且不换行；应付始终黑色；实付与应付不一致时实付红色（中文注释） -->
          <view class="tooltip-row">
            <text class="tooltip-label">实付/应付</text>
            <text
              class="tooltip-value"
              :style="{ 'white-space': 'nowrap', display: 'inline-block' }"
            >
              <text
                :style="{
                  color:
                    Number(tooltipOrder.net_paid || 0) ===
                    Number(tooltipOrder.total_price || 0)
                      ? '#2c3e50'
                      : '#e74c3c',
                }"
              >
                {{
                  '¥' +
                  (tooltipOrder.net_paid != null ? tooltipOrder.net_paid : 0)
                }}
              </text>
              /
              <text :style="{ color: '#2c3e50' }">
                {{
                  tooltipOrder.total_price != null
                    ? '¥' + tooltipOrder.total_price
                    : '-'
                }}
              </text>
            </text>
          </view>

          <!-- 所有房间列表（只展示房号，显示平均价，中文注释） -->
          <view
            class="tooltip-section"
            v-if="tooltipOrder.all_rooms && tooltipOrder.all_rooms.length > 0"
          >
            <view class="tooltip-section-title">
              预订房间（{{ tooltipOrder.all_rooms.length }}间）
              <text class="avg-price" v-if="tooltipOrder.total_nights"
                >· 共 {{ tooltipOrder.total_nights }} 间夜</text
              >
              <text class="avg-price" v-if="tooltipOrder.avg_room_price">
                · 平均 ¥{{ tooltipOrder.avg_room_price }}/间夜</text
              >
            </view>
            <view class="tooltip-room-list simple">
              <text class="tooltip-room-line">
                {{
                  (tooltipOrder.all_rooms || [])
                    .map((r) => r && r.room_number)
                    .filter((n) => !!n)
                    .join('，')
                }}
              </text>
            </view>
          </view>
          <view class="tooltip-row" style="color: red" v-else>
            <text class="tooltip-label">房间列表</text>
            <text class="tooltip-value"
              >未找到（调试：长度={{
                (tooltipOrder &&
                  tooltipOrder.all_rooms &&
                  tooltipOrder.all_rooms.length) ||
                0
              }}）</text
            >
          </view>

          <!-- 入住时间（中文注释） -->
          <view class="tooltip-row">
            <text class="tooltip-label">入住时间</text>
            <text class="tooltip-value">{{
              formatDateTime(tooltipOrder.check_in_time_str)
            }}</text>
          </view>

          <!-- 退房时间（中文注释） -->
          <view class="tooltip-row">
            <text class="tooltip-label">退房时间</text>
            <text class="tooltip-value">{{
              formatDateTime(tooltipOrder.check_out_time_str)
            }}</text>
          </view>

          <!-- 房间状态/订单状态同一排（颜色参考 op-order.vue / index.vue，中文注释） -->
          <view class="tooltip-row">
            <text class="tooltip-label">房间状态/订单状态</text>
            <text
              class="tooltip-value"
              :style="{ 'white-space': 'nowrap', display: 'inline-block' }"
            >
              <text
                :style="{ color: getStatusColor(tooltipOrder.room_status) }"
                >{{ getRoomStatusText(tooltipOrder.room_status) || '-' }}</text
              >
              /
              <text
                :style="{ color: getStatusColor(tooltipOrder.ord_status) }"
                >{{ getOrderStatusText(tooltipOrder.ord_status) || '-' }}</text
              >
            </text>
          </view>

          <!-- 下方支付方式与欠款去掉（中文注释） -->

          <!-- 订单标签（中文注释） -->
          <view class="tooltip-row" v-if="tooltipOrder.ord_label">
            <text class="tooltip-label">标签</text>
            <text class="tooltip-value">{{ tooltipOrder.ord_label }}</text>
          </view>
        </view>

        <!-- 去除底部提示（中文注释） -->
      </view>
    </view>

    <!-- 新增：新增预定弹窗容器（中文注释） -->
    <uni-popup
      ref="newOrderPopup"
      type="center"
      :mask-click="false"
      v-if="showNewOrderModal"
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
        <!-- 主体：直接复用 new-order 组件（中文注释） -->
        <view style="flex: 1; overflow: hidden; height: 100%">
          <NewOrder
            ref="newOrderRef"
            :isModal="true"
            :initialCells="newOrderModalParams.cells"
            :startDate="newOrderModalParams.startDate"
            :endDate="newOrderModalParams.endDate"
            :ocrData="newOrderModalParams.ocrData"
            @close="closeNewOrderModal"
            @success="handleNewOrderSuccess"
            @open-companion-dialog="openCompanionDialogForNewOrder"
          />
        </view>
      </view>
    </uni-popup>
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
          height: 92vh;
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
            @close="closeEditOrderModal"
            @success="handleEditOrderSuccess"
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
          height: 92vh;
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
            @success="handleBookingOrderSuccess"
          />
        </view>
      </view>
    </uni-popup>
    <!-- 订单详情弹窗（中文注释） -->
    <uni-popup
      ref="viewOrderPopup"
      type="center"
      :mask-click="false"
      v-if="showViewOrderModal"
    >
      <view
        style="
          width: 1750px;
          max-width: 98vw;
          height: 94vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        "
      >
        <view style="flex: 1; overflow: hidden; height: 100%">
          <OpOrder
            :isModal="true"
            :ordIdProp="viewOrderModalParams.ordId"
            :startDateProp="viewOrderModalParams.startDate"
            :endDateProp="viewOrderModalParams.endDate"
            :fromPageProp="'index'"
            @close="closeViewOrderModal"
            @needRefresh="handleNeedRefresh"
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
      ref="arrangeCleaningPopup"
      type="center"
      :mask-click="false"
      v-if="showArrangeCleaningModal"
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
            :ordId="arrangeCleaningModalParams.ordId"
            :hotelId="arrangeCleaningModalParams.hotelId"
            @close="closeArrangeCleaningModal"
            @success="handleArrangeCleaningSuccess"
          />
        </view>
      </view>
    </uni-popup>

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

    <!-- 同行人员弹窗：由父页面顶层渲染，供 NewOrder/EditOrder 弹窗内点击 + 时显示 -->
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
// 使用本地路径导入组件
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import uniTransition from '@/uni_modules/uni-transition/components/uni-transition/uni-transition.vue'
import uniTooltip from '@/uni_modules/uni-tooltip/components/uni-tooltip/uni-tooltip.vue' // 引入tooltip组件（中文注释）
import NewOrder from '@/pages/fangtai/new-order.vue' // 引入新增预定页面作为子组件（中文注释）
import CancelOrder from '@/pages/fangtai/cancel-order.vue' // 引入取消订单弹窗组件（中文注释）
import EditOrder from '@/pages/fangtai/edit-order.vue' // 引入编辑订单子组件（中文注释）
import BookingOrder from '@/pages/fangtai/booking-order.vue' // 引入住/退房子组件（中文注释）
import OpOrder from '@/pages/fangtai/op-order.vue' // 引入订单详情子组件（中文注释）
import FangtaiOrderCleaner from '@/pages/fangtai/fangtai-order-cleaner.vue' // 引入安排清扫子组件（中文注释）
import OcrPreview from '@/pages/fangtai/ocr-preview.vue' // 引入 OCR 预览子组件（中文注释）
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 统一导航栏组件（中文注释）
import InteractiveGuide from './components/InteractiveGuide.vue' // 交互式引导组件（中文注释）

export default {
  components: {
    uniPopup,
    uniTransition,
    uniTooltip, // 注册tooltip组件（中文注释）
    FangtaiNavHeader,
    InteractiveGuide, // 注册交互式引导组件（中文注释）
    NewOrder, // 注册新增预定子组件（中文注释）
    EditOrder, // 注册编辑订单子组件（中文注释）
    BookingOrder, // 注册入住/退房子组件（中文注释）
    CancelOrder, // 注册取消订单弹窗组件（中文注释）
    OpOrder, // 注册订单详情子组件（中文注释）
    FangtaiOrderCleaner, // 注册安排清扫子组件（中文注释）
    OcrPreview, // 注册 OCR 预览子组件（中文注释）
  },
  data() {
    return {
      // 日期范围常量（中文注释）
      VISIBLE_DAYS: 26, // 可视日期天数（从22天改为26天）
      BUFFER_DAYS: 7, // 前后缓冲天数
      TOTAL_LOAD_DAYS: 40, // 总加载天数（26 + 7 + 7）
      NAVIGATION_STEP: 5, // 箭头导航步长

      hotelInfo: {},
      operaterInfo: {},
      dateList: [],
      roomTypes: [],
      flatRooms: [],
      selectedOrder: null,
      ordersMap: new Map(), // 用于存储日期-房间-订单的映射
      showCalendar: false,
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth(),
      calendarDays: [],
      isRoomLoading: false, // 房间信息加载状态
      isOrderLoading: false, // 订单数据加载状态
      isPageLoading: true, // 页面整体加载状态
      loadingText: '正在加载页面数据...', // 加载提示文本
      pullRefreshText: {
        contentdown: '上拉显示更多',
        contentrefresh: '正在加载...',
        contentnomore: '没有更多数据了',
      },
      isLoading: false, // 添加加载状态
      ordersCache: new Map(), // 添加订单数据缓存
      currentDateRangeKey: '', // 当前日期范围的key
      dragData: null,
      draggingCellId: null, // 添加当前拖拽单元格的ID
      hoverPreview: { room_id: '', dates: [] }, // 预览高亮范围（中文注释）
      hoverPreviewKeys: {}, // 预览键集合（以时间戳为键，加速命中判断）（中文注释）
      lastPreview: { room_id: '', startIndex: -1, length: 0 }, // 上一次预览参数，避免重复计算（中文注释）
      dragRAF: null, // rAF 节流句柄（中文注释）
      showContextMenu: false,
      contextMenuStyle: {
        top: '0px',
        left: '0px',
      },
      selectedCellOrder: null,
      selectedCells: [], // 改为存储更多房间信息
      rightClickedMaintenanceOrder: null, // 存储右键点击的维修房订单信息

      // 保留系统设置相关
      checkInTime: '', // 系统设置的入住时间
      checkOutTime: '', // 系统设置的退房时间

      // 标记图标选项（与new-order.vue保持一致）
      labelIcons: ['🌟', '❤️', '🎯', '🎨', '🎭', '🎪', '🎢', '🎡', '🎠', '🎮'],

      debug: false, // 调试标志（为性能默认关闭大量日志）
      // 新增：新增预定弹窗控制（中文注释）
      showNewOrderModal: false, // 是否显示新增预定弹窗（中文注释）
      newOrderModalParams: {
        // 传给子组件的参数（中文注释）
        cells: [], // 初始选中的格子（中文注释）
        startDate: '', // 起始日期（中文注释）
        endDate: '', // 结束日期（中文注释）
        ocrData: null, // OCR 识别数据（中文注释）
      },
      // 编辑订单弹窗控制（中文注释）
      showEditOrderModal: false,
      editOrderModalParams: { ordId: '', startDate: '', endDate: '' },
      // 同行人员弹窗（由本页顶层渲染，供 NewOrder/EditOrder 内 + 点击时显示）（中文注释）
      showCompanionDialog: false,
      companionTarget: null, // 'newOrder' | 'editOrder'
      companionDialogName: '',
      companionDialogIdNo: '',
      // 办理入住/退房弹窗控制（中文注释）
      showBookingOrderModal: false,
      bookingOrderModalParams: {
        ordId: '',
        startDate: '',
        endDate: '',
        businessType: 'checkin',
      },
      // 订单详情弹窗控制（中文注释）
      showViewOrderModal: false,
      viewOrderModalParams: { ordId: '', startDate: '', endDate: '' },
      // 取消订单弹窗控制（中文注释）
      showCancelOrderModal: false,
      cancelOrderModalParams: { ordId: '' },
      // 安排清扫弹窗控制（中文注释）
      showArrangeCleaningModal: false,
      arrangeCleaningModalParams: { ordId: '', hotelId: '' },
      // OCR 预览弹窗控制（中文注释）
      showOcrPreviewModal: false,
      hoverDateKey: null, // 悬停的日期键（中文注释）
      dateAmountMap: new Map(), // 日期-金额缓存（中文注释）
      // 使用向导控制（中文注释）
      showGuide: false, // 是否显示使用向导（中文注释）
      guideStep: 0, // 当前引导步骤（0: 未开始, 1: 点击单元格, 2: 右键点击, 3: 点击新建订单，中文注释）
      guideTarget: '', // 引导目标元素选择器（中文注释）
      guideEmptyCell: null, // 引导用的空白单元格信息（中文注释）
        // 交互式引导：新建订单操作流程（中文注释）
        {
          title: '第一步：选择空白单元格',
          description: '请点击鼠标左键，选中一个空白的单元格。空白单元格表示该房间在该日期可以预订。',
          target: '.guide-empty-cell',
          targetType: 'selector',
          tooltipPosition: 'right',
          padding: 12,
          interactive: true, // 标记为交互式步骤（中文注释）
          steps: [
            '找到日历网格中的空白单元格（白色背景）',
            '点击鼠标左键选中该单元格',
            '选中的单元格会显示高亮边框',
          ],
          tips: ['空白单元格表示该房间在该日期可以预订', '可以同时选择多个单元格'],
        },
        {
          title: '第二步：打开操作菜单',
          description: '请在选中的单元格上点击鼠标右键，打开操作菜单。',
          target: '.guide-empty-cell',
          targetType: 'selector',
          tooltipPosition: 'right',
          padding: 12,
          interactive: true, // 标记为交互式步骤（中文注释）
          steps: [
            '确保单元格已被选中（显示高亮边框）',
            '在选中的单元格上点击鼠标右键',
            '会弹出操作菜单，包含"新增预定"等选项',
          ],
          tips: ['右键菜单提供了多种操作选项', '包括新增预定、维修房等功能'],
        },
        {
          title: '第三步：点击新建订单',
          description: '请在右键菜单中点击"新增预定"选项，打开新建订单窗口。',
          target: '.guide-new-order-item',
          targetType: 'selector',
          waitForElement: true, // 等待元素渲染（中文注释）
          tooltipPosition: 'left',
          padding: 12,
          interactive: true, // 标记为交互式步骤（中文注释）
          steps: [
            '在右键菜单中找到"新增预定"选项',
            '点击"新增预定"菜单项',
            '系统会打开新建订单窗口',
            '在窗口中填写订单信息后即可创建订单',
          ],
          tips: ['新建订单窗口会自动填充已选中的房间和日期', '填写完整信息后保存即可完成订单创建'],
        },
        {
          title: '日期选择器',
          description: '点击这里可以选择要查看的日期范围。系统会显示该日期范围内所有房间的预订情况。',
          target: 'guideDatePicker',
          targetType: 'ref',
          tooltipPosition: 'bottom',
          padding: 8,
          steps: [
            '点击日期选择器打开日历',
            '在日历中选择起始日期',
            '系统会自动显示该日期范围的房态',
          ],
          tips: ['默认显示5天的日期范围', '可以通过左右箭头按钮快速切换日期'],
        },
        {
          title: '日期导航按钮',
          description: '使用左右箭头按钮可以快速向前或向后切换日期范围，每次切换5天。',
          target: 'guideNavButtons',
          targetType: 'ref',
          tooltipPosition: 'bottom',
          padding: 8,
          steps: [
            '点击左箭头（<）向前切换5天',
            '点击右箭头（>）向后切换5天',
            '日期范围会相应更新',
          ],
          tips: ['快速浏览不同日期的房态', '适合查看未来或过去的预订情况'],
        },
        {
          title: '房间清洁状态',
          description: '点击房间号可以切换房间的清洁状态。绿色表示干净，红色表示脏房。',
          target: 'guideFirstRoom',
          targetType: 'ref',
          tooltipPosition: 'right',
          padding: 8,
          steps: [
            '找到左侧的房间列表',
            '点击房间号或状态标签',
            '房间状态会在"干净"和"脏房"之间切换',
            '状态会立即保存到系统',
          ],
          tips: ['房间状态影响房间的可预订性', '干净房间显示绿色背景，脏房显示红色背景'],
        },
        {
          title: '订单单元格操作',
          description: '日历网格中的每个单元格代表一个房间在某个日期的预订情况。点击单元格可以查看订单详情，右键可以执行更多操作。',
          target: 'guideFirstRoom',
          targetType: 'ref',
          tooltipPosition: 'right',
          padding: 12,
          steps: [
            '找到日历网格中的订单单元格',
            '空单元格（白色）：表示该房间该日期可预订',
            '有订单的单元格：会显示客人姓名和来源',
            '左键点击单元格：查看订单详情',
            '右键点击单元格：打开操作菜单',
            '可以执行：新增预订、修改订单、办理入住/退房等操作',
          ],
          tips: ['支持拖拽订单到不同房间和日期', '订单单元格会显示订单的关键信息'],
        },
        {
          title: '新增预订',
          description: '在空单元格上右键，选择"新增预定"可以创建新的订单。支持选择多个房间和日期范围。',
          target: 'guideFirstRoom',
          targetType: 'ref',
          tooltipPosition: 'right',
          padding: 12,
          steps: [
            '在日历网格中找到空单元格（白色）',
            '可以连续点击多个单元格，选择多个房间和日期',
            '右键点击选中的单元格',
            '选择"新增预定"菜单项',
            '在弹出的窗口中填写客人信息、日期、房价等',
            '保存后订单会显示在对应的单元格中',
          ],
          tips: ['支持同时选择多个房间和日期范围', '订单创建后会自动刷新房态数据'],
        },
        {
          title: '查看和编辑订单',
          description: '点击有订单的单元格可以查看订单详情，右键选择"修改订单"可以编辑订单信息。',
          target: 'guideFirstRoom',
          targetType: 'ref',
          tooltipPosition: 'right',
          padding: 12,
          steps: [
            '找到有订单的单元格（显示客人姓名）',
            '左键点击：直接打开订单详情窗口',
            '右键点击：选择"查看订单"或"修改订单"',
            '在订单详情中可以查看完整的订单信息',
            '在编辑窗口中可以修改订单信息',
          ],
          tips: ['订单详情包括客人信息、房间、价格、支付方式等', '修改订单后房态数据会自动刷新'],
        },
        {
          title: '办理入住和退房',
          description: '为已预订的订单办理入住手续，或为已入住的订单办理退房手续。',
          target: 'guideFirstRoom',
          targetType: 'ref',
          tooltipPosition: 'right',
          padding: 12,
          steps: [
            '找到状态为"已预订"或"已入住"的订单单元格',
            '右键点击该订单单元格',
            '选择"办理入住"或"办理退房"',
            '在弹出的窗口中确认信息',
            '填写实际入住/退房时间等信息',
            '点击确认后，订单状态会相应更新',
          ],
          tips: [
            '只有状态为"已预订"或"已入住"的订单才能办理入住',
            '只有状态为"已入住"或"已退房"的订单才能办理退房',
            '办理入住/退房后，房间状态会相应更新',
          ],
        },
        {
          title: 'OTA截图识别',
          description: '通过上传OTA平台的订单截图，系统会自动识别并创建订单，大大提高录入效率。',
          target: 'guideOcrButton',
          targetType: 'ref',
          tooltipPosition: 'bottom',
          padding: 8,
          steps: [
            '点击顶部导航栏右侧的"OTA截图添加预约"按钮（📷图标）',
            '在弹出的OCR识别窗口中上传或拍摄订单截图',
            '系统会自动识别截图中的订单信息',
            '识别成功后会自动打开新增订单窗口，并填入识别到的信息',
            '检查并完善订单信息后，点击保存即可创建订单',
          ],
          tips: [
            '支持识别携程、去哪儿、美团等主流OTA平台的订单截图',
            '识别后需要人工核对和补充信息',
            'OCR识别功能可以大大提高录入效率',
          ],
        },
        {
          title: '记账功能',
          description: '记录酒店的各项收入和支出，方便财务管理。',
          target: 'guideAccBookButton',
          targetType: 'ref',
          tooltipPosition: 'bottom',
          padding: 8,
          steps: [
            '点击顶部导航栏右侧的"记账"按钮（📒图标）',
            '在弹出的记账窗口中填写信息',
            '选择类型：收入或支出',
            '填写金额、时间、项目、支付方式等',
            '添加备注信息（可选）',
            '点击确认保存记账记录',
          ],
          tips: [
            '记账记录会保存在系统中，可以在报表中查看',
            '支持多种支付方式：现金、微信、支付宝等',
          ],
        },
      ],
      // 订单详情悬浮层（中文注释）
      showOrderTooltip: false, // 是否显示订单悬浮层（中文注释）
      tooltipOrder: null, // 悬浮层显示的订单信息（中文注释）
      tooltipPosition: { x: 0, y: 0 }, // 悬浮层位置（中文注释）
      tooltipTimer: null, // 悬浮层延迟定时器（中文注释）
      tooltipCache: new Map(), // 悬浮层数据缓存（按 ord_id 缓存，中文注释）
      tooltipCacheTTL: 120000, // 悬浮层缓存有效期（毫秒，默认2分钟，中文注释）
    }
  },
  directives: {
    // 指令：当文本发生省略（单/多行）时，显示完整内容为title（中文注释）
    overflowTooltip: {
      inserted(el, binding) {
        try {
          const compute = () => {
            // 调试：强制显示title，便于验证数据（中文注释）
            const isOverflow = true
            el.setAttribute(
              'title',
              isOverflow ? binding.value || el.innerText || '' : ''
            )
          }
          // 初次与下一帧测量（中文注释）
          compute()
          setTimeout(compute, 0)
          // 监听尺寸变化（中文注释）
          const ro = new ResizeObserver(() => compute())
          ro.observe(el)
          el.__ot_ro__ = ro
        } catch (e) {
          // 失败时回退为直接赋值（中文注释）
          el.setAttribute('title', binding.value || el.innerText || '')
        }
      },
      componentUpdated(el, binding) {
        // 内容更新后重算（中文注释）
        const isOverflow = true
        el.setAttribute(
          'title',
          isOverflow ? binding.value || el.innerText || '' : ''
        )
      },
      unbind(el) {
        if (el.__ot_ro__) {
          try {
            el.__ot_ro__.disconnect()
          } catch (e) {}
          delete el.__ot_ro__
        }
      },
    },
  },

  onLoad(options) {
    this.checkLoginStatus()
    // 页面权限守卫：房态页 P001（resource_code: fangtai_index）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js') // 动态引入以避免打包时循环依赖（中文注释）
      guardPage('fangtai_index') // 校验页面权限（中文注释）
    } catch (e) {
      console.warn('[page-guard] fangtai_index failed or not loaded:', e)
    }

    // 优先级：URL参数 > 本地存储 > 默认22天（中文注释）
    if (options.startDate && options.endDate) {
      console.log('接收到返回的日期范围参数:', {
        startDate: options.startDate,
        endDate: options.endDate,
      })

      // 根据传递的日期范围初始化日期列表（中文注释）
      this.initDateListFromParams(options.startDate, options.endDate)
    } else {
      // 尝试从本地存储恢复日期范围（中文注释）
      const savedDateRange = uni.getStorageSync('fangtai_date_range')
      if (
        savedDateRange &&
        savedDateRange.startDate &&
        savedDateRange.endDate
      ) {
        console.log('从本地存储恢复日期范围:', savedDateRange)
        this.initDateListFromParams(
          savedDateRange.startDate,
          savedDateRange.endDate
        )
      } else {
        // 默认初始化日期列表（中文注释）
        this.initDateList()
      }
    }

    this.loadPageData()
  },

  onUnload() {
    // 页面卸载时保存当前日期范围（中文注释）
    this.saveDateRange()
  },

  methods: {
    // 工具方法：本地日期格式化，避免 toISOString() 的 UTC 时区问题（中文注释）
    formatLocalDateKey(date) {
      const d = date instanceof Date ? date : new Date(date)
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },

    // 保存当前日期范围到本地存储（中文注释）
    saveDateRange() {
      try {
        if (this.dateList && this.dateList.length > 0) {
          // 修复时区问题：使用本地时间格式化日期，避免 toISOString() 的 UTC 转换
          const formatLocalDate = (date) => {
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            return `${year}-${month}-${day}`
          }
          const startDate = formatLocalDate(this.dateList[0].date)
          const endDate = formatLocalDate(
            this.dateList[this.dateList.length - 1].date
          )
          uni.setStorageSync('fangtai_date_range', {
            startDate,
            endDate,
          })
          console.log('已保存日期范围:', { startDate, endDate })
        }
      } catch (e) {
        console.error('保存日期范围失败:', e)
      }
    },

    // 计算包含缓冲区的实际加载范围（中文注释）
    calculateLoadRange(visibleStartDate, visibleEndDate) {
      // 计算实际加载起始日期（可视起始 - 7天）
      const loadStartDate = new Date(visibleStartDate)
      loadStartDate.setDate(loadStartDate.getDate() - this.BUFFER_DAYS)

      // 计算实际加载结束日期（可视结束 + 7天）
      const loadEndDate = new Date(visibleEndDate)
      loadEndDate.setDate(loadEndDate.getDate() + this.BUFFER_DAYS)

      // 生成40天的日期字符串数组
      const dateRangeStr = []
      const currentDate = new Date(loadStartDate)
      while (currentDate <= loadEndDate) {
        const dateStr = `${currentDate.getFullYear()}-${String(
          currentDate.getMonth() + 1
        ).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`
        dateRangeStr.push(dateStr)
        currentDate.setDate(currentDate.getDate() + 1)
      }

      console.log('计算加载范围:', {
        可视起始: this.formatLocalDateKey(visibleStartDate),
        可视结束: this.formatLocalDateKey(visibleEndDate),
        实际加载起始: this.formatLocalDateKey(loadStartDate),
        实际加载结束: this.formatLocalDateKey(loadEndDate),
        总天数: dateRangeStr.length,
      })

      return {
        loadStartDate,
        loadEndDate,
        dateRangeStr: dateRangeStr.join(','),
      }
    },

    // 判断两个日期是否是同一天（辅助方法）（中文注释）
    isSameDay(date1, date2) {
      return (
        date1.getDate() === date2.getDate() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getFullYear() === date2.getFullYear()
      )
    },

    // 关闭数据加载卡片（中文注释）
    closeLoadingOverlay() {
      if (this.isPageLoading) {
        console.log('[Index] 打开弹窗前关闭加载卡片')
        this.isPageLoading = false
      }
    },

    // 关闭订单详情弹窗（中文注释）
    async closeViewOrderModal() {
      this.showViewOrderModal = false // 关闭查看订单弹窗（中文注释）
      try {
        this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.close()
      } catch (e) {} // 安全关闭弹窗引用（中文注释）
      try {
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear() // 清空订单缓存，确保获取最新数据（中文注释）
        await this.loadRoomData() // 刷新房间列表与房号信息（中文注释）
        await this.loadOrderData() // 刷新房态订单数据（中文注释）
      } catch (e) {
        console.warn('[Index] 关闭订单详情后刷新失败:', e) // 错误日志（中文注释）
      }
    },

    // 处理需要刷新的事件（来自子弹窗操作，如办理入住/退房/编辑等）（中文注释）
    async handleNeedRefresh(data) {
      console.log('[DEBUG-Index] ========================================')
      console.log('[DEBUG-Index] ========================================')
      console.log('[DEBUG-Index] ===== 收到 needRefresh 事件 =====')
      console.log('[DEBUG-Index] ========================================')
      console.log('[DEBUG-Index] ========================================')
      console.log('[DEBUG-Index] 完整事件数据:', JSON.stringify(data, null, 2))
      console.log('[DEBUG-Index] action:', data.action)
      console.log('[DEBUG-Index] ordId:', data.ordId)
      console.log('[DEBUG-Index] fromPage:', data.fromPage)
      console.log('[DEBUG-Index] 当前日期范围:', {
        startDate:
          this.dateList && this.dateList.length > 0
            ? this.dateList[0].date
            : 'N/A',
        endDate:
          this.dateList && this.dateList.length > 0
            ? this.dateList[this.dateList.length - 1].date
            : 'N/A',
      })

      // 只有来源是 'index' 的事件才刷新房态页面（中文注释）
      if (data.fromPage === 'index') {
        console.log('[DEBUG-Index] ========================================')
        console.log(
          '[DEBUG-Index] ✅ fromPage === "index"，开始刷新房态数据...'
        )
        console.log('[DEBUG-Index] ========================================')

        // 刷新房态数据（带当前日期范围，中文注释）
        console.log(
          '[DEBUG-Index] 清空缓存并调用 loadOrderData 刷新订单数据...'
        )
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear() // 清空缓存（中文注释）
        try {
          await this.loadRoomData()
        } catch (e) {
          console.warn('[DEBUG-Index] 刷新房间失败:', e)
        } // 同步刷新房间列表（中文注释）
        await this.loadOrderData() // 重新加载订单数据（中文注释）
        console.log('[DEBUG-Index] loadOrderData() 已调用')

        // 显示操作成功提示（中文注释）
        if (data && data.action) {
          const actionMap = {
            check_in: '办理入住',
            check_out: '办理退房',
            cancel_check_in: '取消入住',
            cancel_check_out: '取消退房',
            edit_order: '编辑订单',
            cancel_order: '取消订单',
          }
          const actionName = actionMap[data.action] || '操作'
          console.log(`[DEBUG-Index] ${actionName}成功，房态页已刷新`)
        }
      } else {
        console.log('[DEBUG-Index] ========================================')
        console.log(
          '[DEBUG-Index] ❌ fromPage !== "index" (实际值: "' +
            data.fromPage +
            '")，不刷新房态数据'
        )
        console.log('[DEBUG-Index] ========================================')
      }
      console.log('[DEBUG-Index] ========================================')
      console.log('[DEBUG-Index] handleNeedRefresh 处理完成')
      console.log('[DEBUG-Index] ========================================')
    },

    // 计算单元格内取消分房（未分房）订单数量（中文注释）
    getUnassignedCount(room, date) {
      try {
        // 获取单元格主显示数据（中文注释）
        const orderData = this.getCellOrder(room, date)
        if (!orderData) return 0 // 无订单则为0（中文注释）
        // 使用 Set 按 ord_room_id 去重，避免同一明细被多处来源重复统计（中文注释）
        const ids = new Set()
        // 主显示（中文注释）
        if (orderData.is_assigned === false) {
          const id = orderData.ord_room_id || orderData._id
          if (id) ids.add(id)
        }
        // 合并时附加的未分房列表（中文注释）
        if (Array.isArray(orderData.unassignedOrders)) {
          orderData.unassignedOrders.forEach((x) => {
            if (x && x.is_assigned === false) {
              const id = x.ord_room_id || x._id
              if (id) ids.add(id)
            }
          })
        }
        // 兜底：extraOrders 中如存在未分房，亦纳入但同样去重（中文注释）
        if (Array.isArray(orderData.extraOrders)) {
          orderData.extraOrders.forEach((x) => {
            if (x && x.is_assigned === false) {
              const id = x.ord_room_id || x._id
              if (id) ids.add(id)
            }
          })
        }
        return ids.size
      } catch (e) {
        return 0
      }
    },
    // 日期提示文案（列头/格子悬停）（中文注释）
    formatDateTooltip(date) {
      try {
        const dateKey = this.formatLocalDateKey(date.date) // 生成日期键（中文注释）
        const amount = this.dateAmountMap.get(dateKey) || 0 // 获取该日聚合金额（中文注释）
        return `${dateKey} | 总额：¥${(amount || 0).toFixed(2)}` // 返回标题提示（中文注释）
      } catch (e) {
        return ''
      }
    },
    // 悬停处理（保留可扩展）（中文注释）
    handleDateHover(date) {
      this.hoverDateKey = date ? this.formatLocalDateKey(date.date) : null // 保存悬停日期（中文注释）
    },

    // ========== 订单悬浮层功能 ==========（中文注释）

    // 鼠标进入订单单元格（中文注释）
    handleOrderMouseEnter(event, room, date) {
      // 清除之前的定时器（中文注释）
      if (this.tooltipTimer) {
        clearTimeout(this.tooltipTimer)
      }

      // 获取订单信息（中文注释）
      const order = this.getCellOrder(room, date)

      console.log('🔍 [悬浮层调试] 获取到的订单信息:', {
        ord_id: order && order.ord_id,
        tenant_name: order && order.tenant_name,
        total_price: order && order.total_price,
        ord_from: order && order.ord_from,
        是否有total_price: order && order.total_price !== undefined,
        完整订单对象: order,
      })

      if (!order || !order.ord_id) return // 无订单则不显示（中文注释）
      if (order.is_assigned === false) return // 未分房不显示（中文注释）
      if (order.ord_status === '已取消' || order.room_status === '已取消')
        return // 已取消不显示（中文注释）
      if (order.room_status === '维修') return // 维修房不显示（中文注释）

      // 获取目标元素（中文注释）
      let targetElement = event.currentTarget || event.target

      if (!targetElement) return

      // UniApp/H5环境下可能需要获取实际的DOM元素（中文注释）
      if (!targetElement.getBoundingClientRect) {
        // 尝试通过其他方式获取DOM元素（中文注释）
        if (targetElement.$el) {
          targetElement = targetElement.$el
        }

        // 如果还是不行，尝试通过 data 属性查询 DOM（中文注释）
        if (!targetElement || !targetElement.getBoundingClientRect) {
          const selector = `.status-cell[data-room-id="${room.room_id}"][data-date="${date.date}"]`
          targetElement = document.querySelector(selector)

          if (!targetElement || !targetElement.getBoundingClientRect) {
            return
          }
        }
      }

      // 立即计算位置（中文注释）
      const rect = targetElement.getBoundingClientRect()

      // 智能定位：检测是否会向上溢出（中文注释）
      const tooltipEstimatedHeight = 450 // 悬浮层预估高度（中文注释）
      const spaceAbove = rect.top // 上方可用空间（中文注释）
      const spaceBelow = window.innerHeight - rect.bottom // 下方可用空间（中文注释）

      let x = rect.left + rect.width / 2 // 水平居中（中文注释）
      let y, showBelow

      // 判断显示位置（中文注释）
      if (spaceAbove < tooltipEstimatedHeight && spaceBelow > spaceAbove) {
        // 上方空间不足且下方空间更大，向下显示（中文注释）
        y = rect.bottom + 10 // 下方10px（中文注释）
        showBelow = true
      } else {
        // 默认向上显示（中文注释）
        y = rect.top - 10 // 上方10px（中文注释）
        showBelow = false
      }

      // 延迟120ms显示，减少等待时间同时避免频闪（中文注释）
      this.tooltipTimer = setTimeout(async () => {
        console.log('⏰ [悬浮层调试] 300ms延迟结束，开始查询房间信息')
        console.log('📋 [悬浮层调试] 当前订单ID:', order.ord_id)

        // 查询该订单的所有房间信息与订单头信息（中文注释）
        const { rooms: allRooms, orderInfo: headerInfo } =
          await this.fetchOrderAllRooms(order.ord_id)

        console.log('🏨 [悬浮层调试] 查询到的所有房间:', allRooms)
        console.log(
          '🏨 [悬浮层调试] 房间数量:',
          (allRooms && allRooms.length) || 0
        )

        // 计算总间夜数与间夜平均价（中文注释）
        let totalNights = 0
        let avgRoomPrice = 0
        if (allRooms && allRooms.length > 0) {
          const calcNights = (r) => {
            try {
              // 优先按 daily_prices 的天数（更稳妥，中文注释）
              if (r && r.daily_prices) {
                const dp =
                  typeof r.daily_prices === 'string'
                    ? JSON.parse(r.daily_prices)
                    : r.daily_prices
                const keys = dp ? Object.keys(dp) : []
                if (Array.isArray(keys) && keys.length > 0) return keys.length
              }
              // 回退用 check_in/out 计算（中文注释）
              const cin = new Date(r.check_in_time_str)
              const cout = new Date(r.check_out_time_str)
              const cinDay = new Date(
                cin.getFullYear(),
                cin.getMonth(),
                cin.getDate()
              )
              const coutDay = new Date(
                cout.getFullYear(),
                cout.getMonth(),
                cout.getDate()
              )
              const n = Math.max(
                0,
                Math.round((coutDay - cinDay) / (1000 * 60 * 60 * 24))
              )
              return n || 1
            } catch (e) {
              return 1
            }
          }
          const totalRoomPrice = allRooms.reduce((sum, room) => {
            const price =
              parseFloat(room.ord_room_price || room.room_night_price) || 0
            console.log('💰 [悬浮层调试] 房间价格:', {
              room_number: room.room_number,
              price,
            })
            totalNights += calcNights(room)
            return sum + price
          }, 0)
          avgRoomPrice =
            totalRoomPrice > 0 && totalNights > 0
              ? (totalRoomPrice / totalNights).toFixed(2)
              : 0
          console.log(
            '📊 [悬浮层调试] 总价:',
            totalRoomPrice,
            '总间夜:',
            totalNights,
            '平均价:',
            avgRoomPrice
          )
        }

        // 设置订单信息和位置（中文注释）
        this.tooltipOrder = {
          ...order,
          // 使用云函数返回的订单头信息补齐/覆盖（中文注释）
          total_price: headerInfo && headerInfo.total_price,
          net_paid: headerInfo && headerInfo.net_paid,
          ord_pay_type: headerInfo && headerInfo.ord_pay_type,
          ord_status: headerInfo && headerInfo.ord_status,
          arrears_amount: headerInfo && headerInfo.arrears_amount,
          room_number: room.room_number,
          room_spec_name: this.getRoomSpecName(room),
          showBelow: showBelow, // 标记是否向下显示（中文注释）
          all_rooms: allRooms, // 所有房间信息（中文注释）
          total_nights: totalNights, // 总间夜数（中文注释）
          avg_room_price: avgRoomPrice, // 间夜价平均值（中文注释）
        }

        console.log('✅ [悬浮层调试] 最终设置的tooltipOrder:', {
          ord_id: this.tooltipOrder.ord_id,
          total_price: this.tooltipOrder.total_price,
          all_rooms_count:
            (this.tooltipOrder.all_rooms &&
              this.tooltipOrder.all_rooms.length) ||
            0,
          avg_room_price: this.tooltipOrder.avg_room_price,
          完整对象: this.tooltipOrder,
        })

        this.tooltipPosition = { x, y }
        this.showOrderTooltip = true

        // 强制触发视图更新（中文注释）
        this.$forceUpdate()
      }, 300)
    },

    // 鼠标离开订单单元格（中文注释）
    handleOrderMouseLeave() {
      // 清除定时器（中文注释）
      if (this.tooltipTimer) {
        clearTimeout(this.tooltipTimer)
        this.tooltipTimer = null
      }

      // 延迟200ms隐藏，允许鼠标移动到悬浮层上（中文注释）
      setTimeout(() => {
        this.showOrderTooltip = false
        this.tooltipOrder = null
      }, 200)
    },

    // 鼠标进入悬浮层（保持显示）（中文注释）
    handleTooltipMouseEnter() {
      if (this.tooltipTimer) {
        clearTimeout(this.tooltipTimer)
      }
    },

    // 鼠标离开悬浮层（隐藏）（中文注释）
    handleTooltipMouseLeave() {
      this.showOrderTooltip = false
      this.tooltipOrder = null
    },
    // 隐藏订单缩略信息悬浮层（中文注释）
    hideOrderTooltipOverlay() {
      if (this.tooltipTimer) {
        try {
          clearTimeout(this.tooltipTimer)
        } catch (e) {}
        this.tooltipTimer = null
      } // 清理延迟定时器（中文注释）
      this.showOrderTooltip = false // 关闭悬浮层显示（中文注释）
      this.tooltipOrder = null // 清空悬浮层数据（中文注释）
    },

    // 获取房型名称（中文注释）
    getRoomSpecName(room) {
      if (!room) return ''
      return room.hotel_spec_name || room.spec_name || ''
    },

    // 查询订单的所有房间信息（改为云函数以与 op-order.vue 保持一致，中文注释）
    async fetchOrderAllRooms(ordId) {
      console.log('🔍 [fetchOrderAllRooms] 开始查询，订单ID:', ordId)

      if (!ordId) {
        console.log('❌ [fetchOrderAllRooms] 订单ID为空')
        return []
      }

      try {
        // 优先使用本地缓存（中文注释）
        const cache = this.tooltipCache.get(ordId) // 读取缓存（中文注释）
        const nowTs = Date.now() // 当前时间戳（中文注释）
        if (cache && nowTs - cache.time < this.tooltipCacheTTL) {
          // 未过期直接返回（中文注释）
          console.log('⚡ [fetchOrderAllRooms] 使用缓存数据')
          return { rooms: cache.rooms || [], orderInfo: cache.orderInfo || {} }
        }

        // 使用轻量接口：单次聚合避免 N+1，并剔除日志/收款等与悬浮层无关的数据（中文注释）
        console.log(
          '📦 [fetchOrderAllRooms] 调用 fangtai-manage.getOrderDetailLite'
        )
        const res = await uniCloud.callFunction({
          name: 'fangtai-manage', // 云函数名称（中文注释）
          data: {
            action: 'getOrderDetailLite', // 轻量化动作（中文注释）
            ord_id: ordId, // 订单ID（中文注释）
          },
        })

        // 解析返回结果并兜底（中文注释）
        const ok = !!(res && res.result && res.result.code === 0) // 是否成功（中文注释）
        const data = ok ? res.result.data || {} : {} // 读取数据（中文注释）
        const orderInfo = data.orderInfo || {} // 订单头（中文注释）
        const roomOrders = Array.isArray(data.roomOrders) ? data.roomOrders : [] // 明细数组（中文注释）
        console.log('✅ [fetchOrderAllRooms] 云函数返回房间列表:', roomOrders)

        // 兼容悬浮层展示所需字段（中文注释）
        const mapped = roomOrders.map((r) => ({
          ord_room_id: r && r.ord_room_id, // 订单房间ID（中文注释）
          room_id: r && r.room_id, // 房间ID（中文注释）
          room_number: (r && (r.room_number || r.hotel_room_number)) || '-', // 房号（中文注释）
          hotel_spec_name: (r && (r.hotel_spec_name || r.spec_name)) || '-', // 房型名称（中文注释）
          room_night_price:
            (r && (r.ord_room_price || r.room_night_price)) || 0, // 房间总价（中文注释）
          ord_room_price: (r && (r.ord_room_price || r.room_night_price)) || 0, // 兼容旧字段（中文注释）
          room_status: r && r.room_status, // 房间状态（中文注释）
          check_in_time_str: r && r.check_in_time_str, // 入住时间（中文注释）
          check_out_time_str: r && r.check_out_time_str, // 离店时间（中文注释）
          actual_check_in_time_str: r && r.actual_check_in_time_str, // 实际入住时间（中文注释）
          actual_check_out_time_str: r && r.actual_check_out_time_str, // 实际退房时间（中文注释）
          daily_prices: r && r.daily_prices, // 每日价格（中文注释）
        }))
        // 写入缓存（中文注释）
        try {
          this.tooltipCache.set(ordId, {
            time: nowTs,
            rooms: mapped,
            orderInfo,
          })
        } catch (e) {}
        return { rooms: mapped, orderInfo }
      } catch (e) {
        // 错误处理（中文注释）
        console.error('❌ [fetchOrderAllRooms] 查询订单房间失败:', e)
        uni.showToast({ title: '查询房间失败', icon: 'none' })
        return { rooms: [], orderInfo: {} }
      }
    },

    // 格式化时间显示（中文注释）
    formatDateTime(timeStr) {
      if (!timeStr) return '-'
      try {
        const date = new Date(timeStr)
        const month = date.getMonth() + 1
        const day = date.getDate()
        const hour = String(date.getHours()).padStart(2, '0')
        const minute = String(date.getMinutes()).padStart(2, '0')
        return `${month}月${day}日 ${hour}:${minute}`
      } catch (e) {
        return timeStr
      }
    },

    // 获取房间状态显示文字（中文注释）
    getRoomStatusText(status) {
      const statusMap = {
        已预订: '待入住',
        已入住: '已入住',
        已退房: '已退房',
        已取消: '已取消',
        维修: '维修中',
      }
      return statusMap[status] || status || '-'
    },

    // 获取订单状态显示文字（中文注释）
    getOrderStatusText(status) {
      const statusMap = {
        待确认: '待确认',
        已确认: '已确认',
        已取消: '已取消',
      }
      return statusMap[status] || status || '-'
    },
    // 统一状态颜色（参考 index/op-order 颜色体系，中文注释）
    getStatusColor(status) {
      switch (status) {
        // 房间/订单共有：颜色取自 index.vue 的映射（中文注释）
        case '已预订':
          return '#27ae60' // 绿色（待入住，房间状态映射已预订）
        case '已入住':
          return '#e74c3c' // 红色（入住）
        case '已退房':
          return '#3498db' // 蓝色（退房）
        case '已取消':
          return '#95a5a6' // 灰色（取消）
        case '维修':
          return '#7f8c8d' // 灰蓝（维修）
        case '待确认':
          return '#f39c12' // 橙色（订单待确认）
        case '已确认':
          return '#2c3e50' // 深色（订单已确认）
        default:
          return '#2c3e50'
      }
    },
    // 检查登录状态
    checkLoginStatus() {
      const token = uni.getStorageSync('fangtai_token')
      const operaterInfo = uni.getStorageSync('fangtai_operater')
      const hotelInfo = uni.getStorageSync('fangtai_hotel')

      // 如果没有登录信息,跳转到登录页
      if (!token || !operaterInfo || !hotelInfo) {
        // 使用 redirectTo 替代 reLaunch，避免出现页面栈问题
        uni.redirectTo({
          url: '/pages/fangtai/login',
        })
        return false
      }

      this.operaterInfo = operaterInfo
      this.hotelInfo = hotelInfo
      return true
    },

    // 初始化日期列表（中文注释）
    initDateList(startDate = new Date(), visibleDays = null) {
      // 使用传入的天数或默认的 VISIBLE_DAYS 常量（26天）
      const days = visibleDays !== null ? visibleDays : this.VISIBLE_DAYS
      const today = new Date()

      this.dateList = Array.from({ length: days }, (_, i) => {
        const date = new Date(startDate)
        date.setDate(startDate.getDate() + i)
        return {
          date: date,
          day: date.getDate(),
          month: date.getMonth() + 1,
          week: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()],
          isToday: this.isSameDay(date, today),
          isSelected: i === 0,
        }
      })

      this.saveDateRange() // 保存默认日期范围（中文注释）

      // 使用本地时间格式化日期用于日志输出
      const formatLocalDate = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }
      console.log('初始化日期列表:', {
        起始日期: formatLocalDate(startDate),
        天数: days,
        结束日期: formatLocalDate(this.dateList[this.dateList.length - 1].date),
      })
    },

    // 根据参数初始化日期列表（中文注释）
    initDateListFromParams(startDateStr, endDateStr) {
      console.log('根据参数初始化日期列表:', { startDateStr, endDateStr })

      // 修复时区问题：使用本地时间解析日期字符串
      // new Date("2024-11-19") 会被解析为 UTC 时间，导致时区偏移
      // 改用 new Date(year, month-1, day) 确保使用本地时间
      const startParts = startDateStr.split('-').map(Number)
      const endParts = endDateStr.split('-').map(Number)
      const startDate = new Date(
        startParts[0],
        startParts[1] - 1,
        startParts[2]
      )
      const endDate = new Date(endParts[0], endParts[1] - 1, endParts[2])

      // 验证日期有效性
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        console.error('无效的日期参数，使用默认日期列表')
        this.initDateList()
        return
      }

      // 计算日期范围的天数
      const daysDiff =
        Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
      const daysCount = Math.max(daysDiff, this.VISIBLE_DAYS) // 至少显示26天

      this.dateList = Array.from({ length: daysCount }, (_, i) => {
        const date = new Date(startDate)
        date.setDate(startDate.getDate() + i)
        const today = new Date()
        return {
          date: date,
          day: date.getDate(),
          month: date.getMonth() + 1,
          week: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()],
          isToday: this.isSameDay(date, today),
          isSelected: i === 0,
        }
      })

      this.saveDateRange() // 保存初始化的日期范围（中文注释）

      console.log('已根据参数初始化日期列表:', {
        起始日期: this.formatDateRange(
          this.dateList[0].date,
          this.dateList[this.dateList.length - 1].date
        ),
        总天数: this.dateList.length,
      })
    },

    // 切换日历显示
    toggleCalendar() {
      this.showCalendar = !this.showCalendar
      if (this.showCalendar) {
        this.generateCalendarDays()
      }
    },

    // 判断是否是选中的日期
    isSelectedDay(date) {
      const selectedDate = this.dateList[0].date
      return (
        date.getDate() === selectedDate.getDate() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getFullYear() === selectedDate.getFullYear()
      )
    },

    // 点击空白处关闭日历
    closeCalendar() {
      this.showCalendar = false
    },

    // 阻止事件冒泡
    preventBubble(e) {
      e.stopPropagation()
    },

    // 生成日历天数
    generateCalendarDays() {
      const firstDay = new Date(this.currentYear, this.currentMonth, 1)
      const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0)
      const days = []

      // 获取当前月第一天是星期几
      const firstDayWeek = firstDay.getDay()

      // 上个月的天数
      for (let i = firstDayWeek - 1; i >= 0; i--) {
        const date = new Date(this.currentYear, this.currentMonth, -i)
        days.push({
          date: date,
          isCurrentMonth: false,
          isToday: this.isToday(date),
        })
      }

      // 当前月的天数
      for (let i = 1; i <= lastDay.getDate(); i++) {
        const date = new Date(this.currentYear, this.currentMonth, i)
        days.push({
          date: date,
          isCurrentMonth: true,
          isToday: this.isToday(date),
        })
      }

      // 下个月的天数
      const remainingDays = 42 - days.length // 6行7列
      for (let i = 1; i <= remainingDays; i++) {
        const date = new Date(this.currentYear, this.currentMonth + 1, i)
        days.push({
          date: date,
          isCurrentMonth: false,
          isToday: this.isToday(date),
        })
      }

      this.calendarDays = days
    },

    // 切换月份
    changeMonth(offset) {
      const newDate = new Date(this.currentYear, this.currentMonth + offset, 1)
      this.currentYear = newDate.getFullYear()
      this.currentMonth = newDate.getMonth()
      this.generateCalendarDays()
    },

    // 选择日期（中文注释）
    selectStartDate(day) {
      const selectedDate = day.date

      // 使用 initDateList 生成26天可视列表
      this.initDateList(selectedDate, this.VISIBLE_DAYS)

      this.showCalendar = false
      this.saveDateRange() // 保存新选择的日期范围（中文注释）

      // 加载40天数据（含缓冲区）
      this.loadOrderData()
    },

    // 判断是否是今天（中文注释）
    isToday(date) {
      const today = new Date()
      return this.isSameDay(date, today)
    },

    // 加载页面数据
    async loadPageData() {
      if (!this.checkLoginStatus()) {
        return
      }

      try {
        // 🔥 强制清空缓存以确保获取最新数据（调试ord_room_id问题）（中文注释）
        this.ordersCache.clear()
        console.log('🔥 已强制清空订单缓存，将从后端重新获取数据（调试模式）')

        this.isPageLoading = true
        this.loadingText = '正在获取系统设置...'

        console.log('开始获取系统设置...')
        // 获取系统设置
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getSystemSettings',
            setting_keys: ['check_in_time', 'check_out_time'],
          },
        })

        console.log('系统设置API返回结果:', result)

        if (result.code === 0 && result.data) {
          this.checkInTime = result.data.check_in_time || '14:00'
          this.checkOutTime = result.data.check_out_time || '12:00'
          console.log('设置成功:', {
            入住时间: this.checkInTime,
            退房时间: this.checkOutTime,
            原始数据: result.data,
          })
        } else {
          console.error('获取系统设置失败:', result.message)
          // 使用默认值
          this.checkInTime = '14:00'
          this.checkOutTime = '12:00'

          uni.showToast({
            title: '使用默认时间设置',
            icon: 'none',
          })
        }

        this.loadingText = '正在加载房间数据...'
        // 加载房间数据
        await this.loadRoomData()

        this.loadingText = '正在加载订单数据...'
        // 获取订单数据
        await this.loadOrderData()

        this.loadingText = '数据加载完成'

        // 延迟隐藏加载提示，让用户看到完成状态
        setTimeout(() => {
          this.isPageLoading = false
        }, 500)
      } catch (e) {
        console.error('loadPageData错误:', e)
        this.isPageLoading = false
        uni.showToast({
          title: '数据加载失败',
          icon: 'none',
        })
      }
    },

    // 加载房间数据
    async loadRoomData() {
      this.isRoomLoading = true
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getRoomListWithSpec',
            hotel_id: this.hotelInfo.hotel_id,
          },
        })

        if (result.code === 0) {
          // 优先使用 hotel_room_spec（酒店自定义房型）；兼容旧的 room_spec 分组（中文注释）
          const groups = Array.isArray(result.data) ? result.data : []
          this.roomTypes = groups.map((group) => {
            // 兼容不同后端字段命名（中文注释）
            const groupId = group.hotel_spec_id || group.id || group.spec_id
            const groupName =
              group.hotel_spec_name || group.name || group.spec_name
            const rooms = Array.isArray(group.rooms)
              ? group.rooms.map((room) => ({
                  ...room,
                  // 确保每个房间带有 hotel_room_spec_id（如缺失则回填为所属分组ID）（中文注释）
                  hotel_room_spec_id:
                    room.hotel_room_spec_id ||
                    group.hotel_spec_id ||
                    room.hotel_spec_id ||
                    groupId,
                }))
              : []
            return { id: groupId, name: groupName, rooms }
          })
          this.flatRooms = this.getFlatRooms()
        } else {
          uni.showToast({
            title: result.message || '加载房间数据失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error('加载房间数据失败:', e)
        uni.showToast({
          title: '加载房间数据失败',
          icon: 'none',
        })
      } finally {
        this.isRoomLoading = false
      }
    },

    // 处理房间列表数据
    processRoomList(rooms) {
      // 基于酒店自定义房型 hotel_room_spec 分组；兼容旧字段（中文注释）
      const types = {}
      rooms.forEach((room) => {
        const hid =
          room.hotel_room_spec_id || room.hotel_spec_id || room.spec_id
        const hname = room.hotel_spec_name || room.spec_name || '未命名房型'
        if (!types[hid]) {
          types[hid] = {
            id: hid,
            name: hname,
            rooms: [],
          }
        }
        types[hid].rooms.push(room)
      })
      return Object.values(types)
    },

    // 获取扁平化的房间列表
    getFlatRooms() {
      return this.roomTypes.reduce((acc, type) => {
        return acc.concat(type.rooms)
      }, [])
    },

    // 生成日期范围的缓存key
    generateDateRangeKey(startDate, endDate) {
      return `${this.formatLocalDateKey(startDate)}_${this.formatLocalDateKey(
        endDate
      )}`
    },

    // 检查是否有缓存数据
    hasDateRangeCache(dateRangeKey) {
      return this.ordersCache.has(dateRangeKey)
    },

    // 从缓存获取数据
    getOrdersFromCache(dateRangeKey) {
      return this.ordersCache.get(dateRangeKey)
    },

    // 保存数据到缓存
    saveOrdersToCache(dateRangeKey, orders) {
      this.ordersCache.set(dateRangeKey, orders)
    },

    // 加载订单数据（中文注释）
    async loadOrderData() {
      try {
        // 获取可视范围的起止日期
        const visibleStartDate = this.dateList[0].date
        const visibleEndDate = this.dateList[this.dateList.length - 1].date

        // 计算包含缓冲区的实际加载范围（40天）
        const { loadStartDate, loadEndDate, dateRangeStr } =
          this.calculateLoadRange(visibleStartDate, visibleEndDate)

        // 基于40天范围生成缓存键
        const dateRangeKey = this.generateDateRangeKey(
          loadStartDate,
          loadEndDate
        )

        console.log('🔍 loadOrderData开始，日期范围:', {
          可视范围: `${this.formatLocalDateKey(
            visibleStartDate
          )} ~ ${this.formatLocalDateKey(visibleEndDate)}`,
          实际加载范围: `${this.formatLocalDateKey(
            loadStartDate
          )} ~ ${this.formatLocalDateKey(loadEndDate)}`,
          缓存键: dateRangeKey,
        })
        console.log(
          '🔍 缓存状态检查，hasCache:',
          this.hasDateRangeCache(dateRangeKey)
        )

        // 如果当前日期范围的数据已经在缓存中,直接使用缓存数据（但若缓存缺少必要字段则强制刷新）（中文注释）
        if (this.hasDateRangeCache(dateRangeKey)) {
          console.log('✅ 使用缓存数据（40天范围）')
          const cached = this.getOrdersFromCache(dateRangeKey) || []
          const hasPriceFields = cached.some(
            (o) => o.room_night_price != null || o.daily_prices != null
          )
          const hasOrdRoomId = cached.some((o) => o.ord_room_id != null) // 检查是否有ord_room_id（中文注释）
          if (hasPriceFields && hasOrdRoomId) {
            this.processOrderData(cached)
            return
          } else {
            console.warn('缓存缺少必要字段（价格或ord_room_id），触发后端刷新')
            this.ordersCache.delete(dateRangeKey) // 清除无效缓存（中文注释）
          }
        }

        // 没有缓存数据,需要查询40天数据
        this.isOrderLoading = true

        console.log('📡 从后端加载40天订单数据...')

        const res = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getOrderData',
            hotel_id: this.hotelInfo.hotel_id,
            date_range: dateRangeStr, // 40天的日期字符串
          },
        })

        if (res.result.code === 0) {
          console.log(
            `✅ 从后端获取到订单数据: ${res.result.data.length} 条记录（40天范围）`
          )
          console.log('订单数据详情:', res.result.data.slice(0, 3)) // 只打印前3条用于调试
          try {
            const ua = (res.result.data || []).filter(
              (x) => x && x.is_assigned === false
            )
            if (ua.length > 0) {
              const grouped = ua.reduce((acc, it) => {
                const rid = it.room_id
                if (!acc[rid]) acc[rid] = []
                acc[rid].push({
                  ord_id: it.ord_id,
                  ord_room_id: it.ord_room_id || it._id,
                  check_in_time_str: it.check_in_time_str,
                  check_out_time_str: it.check_out_time_str,
                })
                return acc
              }, {})
              console.log('前端|未分房明细(按房间):', grouped)
            } else {
              console.log('前端|本次数据中未发现 is_assigned=false 明细')
            }
          } catch (e) {}

          // 保存到缓存（基于40天范围）
          this.saveOrdersToCache(dateRangeKey, res.result.data)
          this.processOrderData(res.result.data)
        } else {
          console.error('加载订单数据失败:', res.result.message)
          uni.showToast({
            title: res.result.message || '加载订单数据失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error(e)
        uni.showToast({
          title: '加载订单数据失败',
          icon: 'none',
        })
      } finally {
        this.isOrderLoading = false
      }
    },

    // 处理订单数据
    processOrderData(orders) {
      console.log('开始处理订单数据，订单数量:', orders.length)

      // 本地日期格式化函数，避免 toISOString() 的 UTC 时区问题
      const formatLocalDate = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      // 调试：检查前几条数据是否包含ord_room_id（中文注释）
      orders.slice(0, 3).forEach((order, index) => {
        console.log(`调试订单${index}:`, {
          ord_id: order.ord_id,
          ord_room_id: order.ord_room_id,
          room_id: order.room_id,
          tenant_name: order.tenant_name,
        })
      })

      this.ordersMap.clear()
      this.dateAmountMap.clear() // 重置当日金额聚合（中文注释）
      orders.forEach((order) => {
        // 获取入住和离店日期
        const checkIn = new Date(order.check_in_time_str)
        const checkOut = new Date(order.check_out_time_str)

        // 修复时区问题：使用本地时间格式化日期
        const checkInDate = formatLocalDate(checkIn)
        const checkOutDate = formatLocalDate(checkOut)

        // 为长期订单添加详细日志
        const daysDiff = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
        if (daysDiff > 10) {
          console.log('🏨 处理长期订单:', {
            ord_id: order.ord_id,
            room_number: order.room_number,
            tenant_name: order.tenant_name,
            checkInDate,
            checkOutDate,
            daysDiff,
          })
        }

        // 从入住日期开始，到离店日期前一天结束（中文注释）
        // 修复时区问题：使用本地时间解析日期字符串
        const checkInParts = checkInDate.split('-').map(Number)
        const checkOutParts = checkOutDate.split('-').map(Number)
        let currentDate = new Date(
          checkInParts[0],
          checkInParts[1] - 1,
          checkInParts[2]
        )
        const endDate = new Date(
          checkOutParts[0],
          checkOutParts[1] - 1,
          checkOutParts[2]
        )
        let processedDays = 0

        while (currentDate < endDate) {
          // 修复时区问题：使用本地时间格式化日期键
          const dateKey = formatLocalDate(currentDate)
          const mapKey = `${dateKey}-${order.room_id}`

          // 组装本次遍历到的订单作为候选（中文注释）
          // 使用后端返回的 is_arrears 字段（后端已根据 net_paid 和 total_price 正确计算）（中文注释）
          // 后端计算逻辑：arrears = totalPrice - netPaid，is_arrears = arrears > 0
          const incoming = {
            ord_id: order.ord_id,
            ord_room_id:
              order.ord_room_id || `temp_${order.ord_id}_${order.room_id}`,
            tenant_name: order.tenant_name,
            ord_from: order.ord_from,
            operator_name: order.operator_name, // 操作员姓名（维修房订单使用）
            ord_status: order.ord_status,
            room_status: order.room_status,
            is_assigned:
              typeof order.is_assigned === 'boolean' ? order.is_assigned : true,
            ord_label: order.ord_label,
            ord_pay_type: order.ord_pay_type,
            is_arrears: !!order.is_arrears, // 直接使用后端返回的欠款标识（中文注释）
            arrears_amount:
              typeof order.arrears_amount === 'number'
                ? order.arrears_amount
                : 0,
            total_price: order.total_price || 0, // 订单总额（中文注释）
            display_color: order.display_color,
            check_in_time_str: order.check_in_time_str,
            check_out_time_str: order.check_out_time_str,
          }

          // 合并到单元格：优先选择 is_assigned !== false 的订单作为主显示；
          // 若同一格存在 is_assigned=false 的记录，则在返回数据中附加 hasUnassigned=true 以便绘制"多"标（中文注释）
          const exist = this.ordersMap.get(mapKey)
          if (!exist) {
            const unassignedOrders =
              incoming.is_assigned === false
                ? [
                    {
                      ord_id: incoming.ord_id,
                      ord_room_id: incoming.ord_room_id,
                      room_status: incoming.room_status,
                      is_assigned: incoming.is_assigned,
                      tenant_name: incoming.tenant_name,
                      ord_from: incoming.ord_from,
                      check_in_time_str: incoming.check_in_time_str,
                      check_out_time_str: incoming.check_out_time_str,
                    },
                  ]
                : []
            const extraOrders = [
              {
                ord_id: incoming.ord_id,
                ord_room_id: incoming.ord_room_id,
                is_assigned: incoming.is_assigned,
                room_status: incoming.room_status,
                check_in_time_str: incoming.check_in_time_str,
                check_out_time_str: incoming.check_out_time_str,
              },
            ]
            this.ordersMap.set(mapKey, {
              ...incoming,
              hasUnassigned: unassignedOrders.length > 0,
              unassignedOrders,
              extraOrders,
            })
          } else {
            const current = exist
            const unassignedOrders = [
              ...(exist.unassignedOrders || []),
              ...(incoming.is_assigned === false
                ? [
                    {
                      ord_id: incoming.ord_id,
                      ord_room_id: incoming.ord_room_id,
                      room_status: incoming.room_status,
                      is_assigned: incoming.is_assigned,
                      tenant_name: incoming.tenant_name,
                      ord_from: incoming.ord_from,
                      check_in_time_str: incoming.check_in_time_str,
                      check_out_time_str: incoming.check_out_time_str,
                    },
                  ]
                : []),
            ]
            const extraOrders = [
              ...(exist.extraOrders || []),
              {
                ord_id: incoming.ord_id,
                ord_room_id: incoming.ord_room_id,
                is_assigned: incoming.is_assigned,
                room_status: incoming.room_status,
                check_in_time_str: incoming.check_in_time_str,
                check_out_time_str: incoming.check_out_time_str,
              },
            ]
            // 选择主显示：若当前是未分房而新记录已分房，则替换为新记录；否则保留现有（中文注释）
            let main = current
            if (
              current.is_assigned === false &&
              incoming.is_assigned !== false
            ) {
              main = incoming
            }
            // 若当前是已分房，新记录未分房，则仍保留当前（中文注释）
            // 若两者均已分房，保留先到者（维持合并稳定性）（中文注释）
            const merged = {
              ...main,
              hasUnassigned: unassignedOrders.length > 0,
              unassignedOrders,
              extraOrders,
            }
            this.ordersMap.set(mapKey, merged)
            try {
              if (merged.extraOrders && merged.extraOrders.length > 1) {
                console.log('[MergeCell] 多记录单元格', {
                  mapKey,
                  total: merged.extraOrders.length,
                  extraOrders: merged.extraOrders,
                })
              }
            } catch (e) {}
          }

          // 统计当日金额：优先按 daily_prices 分摊，否则均摊（中文注释）
          try {
            let dayAmount = 0 // 当天金额（中文注释）
            if (order.daily_prices) {
              const daily =
                typeof order.daily_prices === 'string'
                  ? JSON.parse(order.daily_prices)
                  : order.daily_prices
              if (daily && daily[dateKey] != null) {
                dayAmount = parseFloat(daily[dateKey]) || 0
              }
            }
            if (!dayAmount) {
              // 均摊到每个入住日（不含离店日）（中文注释）
              const nights = Math.max(
                1,
                Math.ceil(
                  (new Date(order.check_out_time_str) -
                    new Date(order.check_in_time_str)) /
                    (1000 * 60 * 60 * 24)
                )
              )
              const per = (parseFloat(order.room_night_price) || 0) / nights
              dayAmount = per
            }
            const prev = this.dateAmountMap.get(dateKey) || 0
            this.dateAmountMap.set(dateKey, prev + dayAmount)
          } catch (e) {
            console.warn('聚合日金额失败', e)
          }

          processedDays++

          // 移动到下一天
          currentDate.setDate(currentDate.getDate() + 1)
        }

        // 为长期订单记录处理的天数
        if (daysDiff > 10) {
          console.log(
            `📊 长期订单 ${order.ord_id} 处理完成，处理了 ${processedDays} 天`
          )
        }
      })

      console.log('订单数据处理完成，ordersMap 大小:', this.ordersMap.size)

      // 强制触发视图更新（因为Vue 2无法自动检测Map对象的变化）（中文注释）
      this.$forceUpdate()
      console.log('[processOrderData] 已强制触发视图更新')
    },

    // 获取单元格的订单信息
    getCellOrder(room, date) {
      // 修复时区问题：使用本地时间格式化日期键
      const d = new Date(date.date)
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(d.getDate()).padStart(2, '0')}`
      const mapKey = `${dateKey}-${room.room_id}`
      const orderData = this.ordersMap.get(mapKey)

      // 🔍 调试：检查ordersMap中的数据（中文注释）
      if (orderData && this.debug) {
        console.log('🔍 getCellOrder找到订单:', {
          mapKey,
          ord_id: orderData.ord_id,
          ord_room_id: orderData.ord_room_id,
          tenant_name: orderData.tenant_name,
        })
      }

      if (!orderData) return null

      // 返回完整的订单信息
      return {
        ord_id: orderData.ord_id,
        // 兼容 schema：优先返回业务主键 ord_room_id，若缺失则回退为 _id（后端响应里可能没有返回该字段）（中文注释）
        ord_room_id: orderData.ord_room_id || orderData._id,
        room_status: orderData.room_status, // 明细房间状态：用于颜色判定（中文注释）
        is_assigned:
          typeof orderData.is_assigned === 'boolean'
            ? orderData.is_assigned
            : true, // 是否分房（中文注释）
        hasUnassigned: !!orderData.hasUnassigned, // 是否存在未分房记录（中文注释）
        unassignedOrders: orderData.unassignedOrders || [], // 未分房记录列表（中文注释）
        extraOrders: orderData.extraOrders || [], // 该格所有记录（含主显示）（中文注释）
        tenant_name: orderData.tenant_name,
        ord_from: orderData.ord_from,
        ord_status: orderData.ord_status,
        ord_label: orderData.ord_label,
        ord_pay_type: orderData.ord_pay_type,
        operator_name: orderData.operator_name, // 操作员姓名或集团名称（维修房订单使用）
        is_arrears: !!orderData.is_arrears, // 是否欠款（中文注释）
        arrears_amount:
          typeof orderData.arrears_amount === 'number'
            ? orderData.arrears_amount
            : 0, // 欠款金额（中文注释）
        display_color: orderData.display_color, // 重新添加display_color
      }
    },

    // 获取单元格的样式类
    getCellClass(room, date) {
      const order = this.getCellOrder(room, date)
      if (!order) return 'empty'

      // 若主显示本身是未分房，则显示为空（中文注释）
      if (order && order.is_assigned === false) return 'empty'

      // 若订单已取消（订单级别或房间级别），显示为已取消状态（中文注释）
      if (
        order &&
        (order.ord_status === '已取消' || order.room_status === '已取消')
      ) {
        return 'cancelled'
      }

      // 检查是否为连续订单的一部分
      const isConnected = this.isConnectedOrder(room, date, order)
      const connectedPosition = isConnected
        ? this.getConnectedOrderPosition(room, date, order)
        : null

      // 直接使用 fangtai_ord_room 的 room_status 作为整段状态（中文注释）
      let baseClass = ''
      const detailStatus = order.room_status || ''
      if (detailStatus === '已入住') baseClass = 'occupied'
      else if (detailStatus === '已退房') baseClass = 'checkout'
      else if (detailStatus === '维修') baseClass = 'maintenance'
      else baseClass = 'reserved'

      // 如果是连续订单，添加连接样式
      if (isConnected) {
        return `${baseClass} connected ${connectedPosition}`
      }

      return baseClass
    },

    // 获取默认订单颜色
    getDefaultOrderColor(cellClass) {
      // 提取基础状态类（处理连接类的情况）
      let baseClass = cellClass
      if (typeof cellClass === 'string' && cellClass.includes(' ')) {
        // 获取第一个类名作为基础状态
        baseClass = cellClass.split(' ')[0]
      }

      const colorMap = {
        empty: '#ffffff',
        reserved: '#58d68d', // 绿色 - 待入住
        occupied: '#ffb6c1', // 淡红色 - 已入住
        checkout: '#87ceeb', // 淡蓝色 - 已退房
        cancelled: '#f8f9fa', // 浅灰 - 已取消
        maintenance: '#e0e0e0', // 浅灰色 - 维修房
      }

      return colorMap[baseClass] || '#58d68d' // 默认绿色(待入住)
    },

    // 检测是否为连续订单的一部分
    isConnectedOrder(room, date, currentOrder) {
      if (!currentOrder || !currentOrder.ord_id) return false
      // 取消分房：不参与连续合并（中文注释）
      if (currentOrder && currentOrder.is_assigned === false) return false

      const currentDate = new Date(date.date)
      const currentDateKey = this.formatLocalDateKey(currentDate)
      const ordRoomId = currentOrder.ord_room_id || currentOrder.ordRoomId // 使用房间明细ID判定连续（中文注释）

      // 检查前一天是否有相同订单
      const prevDate = new Date(currentDate)
      prevDate.setDate(prevDate.getDate() - 1)
      const prevDateKey = this.formatLocalDateKey(prevDate)
      const prevMapKey = `${prevDateKey}-${room.room_id}`
      const prevOrder = this.ordersMap.get(prevMapKey)

      // 检查后一天是否有相同订单
      const nextDate = new Date(currentDate)
      nextDate.setDate(nextDate.getDate() + 1)
      const nextDateKey = this.formatLocalDateKey(nextDate)
      const nextMapKey = `${nextDateKey}-${room.room_id}`
      const nextOrder = this.ordersMap.get(nextMapKey)
      // 新增：仅考虑当前可视范围内的相邻日期（处理翻页边界）（中文注释）
      const prevInRange = this.dateList.some(
        (d) => this.formatLocalDateKey(d.date) === prevDateKey
      )
      const nextInRange = this.dateList.some(
        (d) => this.formatLocalDateKey(d.date) === nextDateKey
      )

      // 如果前一天或后一天在范围内且房间明细相同，则为连续订单（避免同一主单不同明细被合并，中文注释）
      return (
        (prevInRange && prevOrder && prevOrder.ord_room_id === ordRoomId) ||
        (nextInRange && nextOrder && nextOrder.ord_room_id === ordRoomId)
      )
    },

    // 获取连续订单的位置类型
    getConnectedOrderPosition(room, date, currentOrder) {
      if (!currentOrder || !currentOrder.ord_id) return null
      // 取消分房：不计算连接态（中文注释）
      if (currentOrder && currentOrder.is_assigned === false) return null

      const currentDate = new Date(date.date)
      const ordRoomId = currentOrder.ord_room_id || currentOrder.ordRoomId // 使用房间明细ID（中文注释）

      // 检查前一天是否有相同订单
      const prevDate = new Date(currentDate)
      prevDate.setDate(prevDate.getDate() - 1)
      const prevDateKey = this.formatLocalDateKey(prevDate)
      const prevMapKey = `${prevDateKey}-${room.room_id}`
      const prevOrder = this.ordersMap.get(prevMapKey)

      // 检查后一天是否有相同订单
      const nextDate = new Date(currentDate)
      nextDate.setDate(nextDate.getDate() + 1)
      const nextDateKey = this.formatLocalDateKey(nextDate)
      const nextMapKey = `${nextDateKey}-${room.room_id}`
      const nextOrder = this.ordersMap.get(nextMapKey)
      // 新增：仅在相邻日期处于当前可视范围内时，认为存在前/后连接（处理翻页边界）（中文注释）
      const prevInRange = this.dateList.some(
        (d) => this.formatLocalDateKey(d.date) === prevDateKey
      )
      const nextInRange = this.dateList.some(
        (d) => this.formatLocalDateKey(d.date) === nextDateKey
      )

      const hasPrev =
        prevInRange && prevOrder && prevOrder.ord_room_id === ordRoomId
      const hasNext =
        nextInRange && nextOrder && nextOrder.ord_room_id === ordRoomId

      if (hasPrev && hasNext) {
        return 'connected-middle'
      } else if (hasPrev) {
        return 'connected-end'
      } else if (hasNext) {
        return 'connected-start'
      }

      return null
    },

    // 判断是否应该显示订单信息（只在连续订单的起始位置显示）
    shouldShowOrderInfo(room, date) {
      const order = this.getCellOrder(room, date)
      if (!order || !order.ord_id) return false
      // 取消分房：整段不显示订单信息（中文注释）
      if (order && order.is_assigned === false) return false
      // 已取消订单：整段不显示订单信息（中文注释）
      if (
        order &&
        (order.ord_status === '已取消' || order.room_status === '已取消')
      )
        return false

      const currentDate = new Date(date.date)
      const ordRoomId = order.ord_room_id || order.ordRoomId // 使用房间明细ID（中文注释）

      // 检查前一天是否有相同订单
      const prevDate = new Date(currentDate)
      prevDate.setDate(prevDate.getDate() - 1)
      const prevDateKey = this.formatLocalDateKey(prevDate)
      const prevMapKey = `${prevDateKey}-${room.room_id}`
      const prevOrder = this.ordersMap.get(prevMapKey)
      // 新增：仅当前一天在当前可视日期范围内时才判定为续单，从而隐藏信息（处理翻页边界）（中文注释）
      const prevInRange = this.dateList.some(
        (d) => this.formatLocalDateKey(d.date) === prevDateKey
      )

      // 如果前一天有相同订单，说明不是起始位置，不显示订单信息
      if (prevInRange && prevOrder && prevOrder.ord_room_id === ordRoomId) {
        return false
      }

      // 否则显示订单信息（起始位置或单个订单）
      return true
    },

    // 判断是否应该渲染这个单元格（用于合并单元格效果）
    shouldRenderCell(room, date) {
      const order = this.getCellOrder(room, date)
      if (!order || !order.ord_id) return true // 没有订单的单元格正常渲染
      // 取消分房：视为可预约空格，必须渲染当前格（不隐藏以实现"取消合并"）（中文注释）
      if (order && order.is_assigned === false) return true
      // 已取消订单：视为可预约空格，必须渲染当前格（不隐藏以实现"取消合并"）（中文注释）
      if (
        order &&
        (order.ord_status === '已取消' || order.room_status === '已取消')
      )
        return true

      const currentDate = new Date(date.date)
      const ordRoomId = order.ord_room_id || order.ordRoomId // 使用房间明细ID（中文注释）

      // 检查前一天是否有相同订单
      const prevDate = new Date(currentDate)
      prevDate.setDate(prevDate.getDate() - 1)
      const prevDateKey = this.formatLocalDateKey(prevDate)
      const prevMapKey = `${prevDateKey}-${room.room_id}`
      const prevOrder = this.ordersMap.get(prevMapKey)
      // 新增：仅当前一天在当前可视日期范围内时才隐藏渲染（处理翻页边界）（中文注释）
      const prevInRange = this.dateList.some(
        (d) => this.formatLocalDateKey(d.date) === prevDateKey
      )

      // 如果前一天有相同订单，说明不是起始位置，不渲染这个单元格（实现合并效果）
      if (prevInRange && prevOrder && prevOrder.ord_room_id === ordRoomId) {
        return false
      }

      // 否则渲染这个单元格（起始位置或单个订单）
      return true
    },

    // 获取单元格的样式（用于合并单元格）
    getCellStyle(room, date) {
      const order = this.getCellOrder(room, date)
      if (!order || !order.ord_id) {
        // 没有订单时返回空白背景
        return {
          background: '#ffffff',
        }
      }
      // 主显示为未分房：不进行合并与着色（以空格展示），但保留右上角"多"标（中文注释）
      if (order && order.is_assigned === false) {
        return { background: '#ffffff' }
      }
      // 已取消订单：显示为浅灰色背景，不进行合并（中文注释）
      if (
        order &&
        (order.ord_status === '已取消' || order.room_status === '已取消')
      ) {
        return { background: '#f8f9fa' }
      }

      const currentDate = new Date(date.date)
      const ordRoomId = order.ord_room_id || order.ordRoomId // 明细ID（中文注释）

      // 计算连续订单的结束日期，但需要限制在当前dateList范围内
      let endDate = new Date(currentDate)
      let daysCount = 1

      // 向后查找连续的订单日期，但限制在当前显示的日期范围内
      while (true) {
        const nextDate = new Date(endDate)
        nextDate.setDate(nextDate.getDate() + 1)
        const nextDateKey = this.formatLocalDateKey(nextDate)
        const nextMapKey = `${nextDateKey}-${room.room_id}`
        const nextOrder = this.ordersMap.get(nextMapKey)

        // 检查下一个日期是否在当前显示的日期范围内
        const isInDateRange = this.dateList.some(
          (d) => this.formatLocalDateKey(d.date) === nextDateKey
        )

        if (
          !nextOrder ||
          nextOrder.ord_room_id !== ordRoomId ||
          !isInDateRange
        ) {
          break
        }

        endDate = nextDate
        daysCount++
      }

      // 为长期订单添加合并调试日志
      if (daysCount > 5) {
        console.log(
          `🔗 合并单元格 - 房间${room.room_number}: ${daysCount}天，宽度${
            90 * daysCount
          }px`
        )
      }

      // 获取订单状态对应的背景颜色
      const cellClass = this.getCellClass(room, date)
      const backgroundColor = this.getDefaultOrderColor(cellClass) // 颜色仅由 room_status 映射决定（中文注释）

      // 如果只有一天，只返回背景颜色
      if (daysCount === 1) {
        return {
          background: backgroundColor,
        }
      }

      // 计算合并单元格的宽度
      const cellWidth = 90 // 每个单元格的宽度
      const totalWidth = cellWidth * daysCount

      return {
        width: `${totalWidth}px`,
        minWidth: `${totalWidth}px`,
        position: 'relative',
        background: backgroundColor,
      }
    },

    // 修改处理单元格点击
    handleCellClick(event, room, date) {
      // 阻止事件冒泡
      if (event && event.stopPropagation) {
        event.stopPropagation()
      }

      const order = this.getCellOrder(room, date)

      // 如果点击的格子有订单，检查是否为维修房订单；取消分房和已取消订单视为可预约空格（中文注释）
      if (
        order &&
        order.is_assigned !== false &&
        order.ord_status !== '已取消' &&
        order.room_status !== '已取消'
      ) {
        console.log('点击有订单的单元格，订单信息:', order)

        // 检查是否为维修房订单
        if (order.tenant_name === '维修房') {
          uni.showToast({
            title: '维修房订单不能查看详情',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        // 获取当前页面的日期范围参数
        const startDate = this.formatLocalDateKey(this.dateList[0].date)
        const endDate = this.formatLocalDateKey(
          this.dateList[this.dateList.length - 1].date
        )

        // 弹窗方式打开订单详情（与 new-order 尺寸一致，中文注释）
        this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
        this.viewOrderModalParams = { ordId: order.ord_id, startDate, endDate } // 设置查看订单弹窗参数（中文注释）
        this.hideOrderTooltipOverlay() // 打开前隐藏订单缩略图层（中文注释）
        this.showViewOrderModal = true // 显示查看订单弹窗（中文注释）
        this.$nextTick(() => {
          try {
            this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.open()
          } catch (e) {}
        })

        // 清除选中状态和菜单
        this.selectedCells = []
        this.showContextMenu = false
        return
      }

      // 对于空格子或"已取消分房"的格子，左键点击用于选择/取消选择格子（中文注释）
      const existingIndex = this.selectedCells.findIndex(
        (cell) =>
          cell.room_id === room.room_id &&
          cell.date.getTime() === date.date.getTime()
      )

      if (existingIndex > -1) {
        // 如果已经选中，则取消选中
        this.selectedCells.splice(existingIndex, 1)
      } else {
        // 如果未选中，则添加到选中列表
        this.selectedCells.push({
          room_id: room.room_id,
          date: date.date,
        })
      }

      // 关闭菜单（如果正在显示的话）
      this.showContextMenu = false
      
      // 检查引导：第一步完成（中文注释）
      if (this.showGuide && this.guideStep === 1) {
        // 检查是否点击的是引导目标单元格（中文注释）
        if (this.guideEmptyCell && 
            this.guideEmptyCell.room.room_id === room.room_id &&
            this.guideEmptyCell.date.getTime() === date.date.getTime()) {
          // 进入第二步：等待右键点击（中文注释）
          this.guideStep = 2
          this.guideTarget = '.guide-target-cell'
        }
      }
    },

    // 新增处理右键点击显示菜单
    handleRightClick(event, room, date) {
      // 阻止默认的右键菜单
      if (event && event.preventDefault) {
        event.preventDefault()
      }
      // 阻止事件冒泡
      if (event && event.stopPropagation) {
        event.stopPropagation()
      }

      // 获取当前单元格的订单信息
      const cellOrder = this.getCellOrder(room, date)

      // 初始化菜单上下文
      this.rightClickedMaintenanceOrder = null
      this.selectedCellOrder = null

      if (cellOrder) {
        // 有订单：根据不同类型展示相应菜单
        const isMaintenanceOrder = cellOrder.tenant_name === '维修房'
        // 检查是否为已取消订单（订单级别或房间级别取消）（中文注释）
        const isCancelledOrder =
          cellOrder.ord_status === '已取消' ||
          cellOrder.room_status === '已取消'

        if (isMaintenanceOrder) {
          console.log('右键点击维修房订单:', cellOrder)
          this.rightClickedMaintenanceOrder = cellOrder
        } else if (cellOrder.is_assigned === false || isCancelledOrder) {
          // 取消分房或已取消订单：按空格处理，提供"新增预定/维修房"等菜单（中文注释）
          const exists = this.selectedCells.some(
            (cell) =>
              cell.room_id === room.room_id &&
              cell.date.getTime() === date.date.getTime()
          )
          if (!exists) {
            this.selectedCells = [{ room_id: room.room_id, date: date.date }]
          }
          // 保持 selectedCellOrder 为空以走"空单元格菜单"分支（中文注释）
          if (isCancelledOrder) {
            console.log('右键点击已取消订单，按空格处理:', cellOrder)
          }
        } else {
          // 调试：若该格存在未分房或有多条记录，打印完整extraOrders（中文注释）
          if (
            (cellOrder.hasUnassigned &&
              Array.isArray(cellOrder.unassignedOrders)) ||
            (cellOrder.extraOrders && cellOrder.extraOrders.length > 1)
          ) {
            console.log(
              '右键点击订单单元格(聚合): 主显示=',
              cellOrder,
              '；未分房子项=',
              cellOrder.unassignedOrders || [],
              '；全部记录=',
              cellOrder.extraOrders || []
            )
          } else {
            console.log('右键点击订单单元格:', cellOrder)
          }
          this.selectedCellOrder = { order: cellOrder, room, date }
        }
      } else {
        // 空单元格：若未选中则自动选中当前格，方便直接操作（中文注释）
        const exists = this.selectedCells.some(
          (cell) =>
            cell.room_id === room.room_id &&
            cell.date.getTime() === date.date.getTime()
        )
        if (!exists) {
          this.selectedCells = [{ room_id: room.room_id, date: date.date }]
        }
      }

      // 获取点击位置
      let x = 0
      let y = 0

      // 处理移动端和PC端的事件对象差异
      if (event.touches && event.touches[0]) {
        x = event.touches[0].pageX
        y = event.touches[0].pageY
      } else if (event.changedTouches && event.changedTouches[0]) {
        x = event.changedTouches[0].pageX
        y = event.changedTouches[0].pageY
      } else {
        x = event.pageX || event.clientX
        y = event.pageY || event.clientY
      }

      // 设置菜单位置，添加一些偏移以避免被手指遮挡
      this.contextMenuStyle = {
        left: x + 10 + 'px',
        top: y + 10 + 'px',
      }

      // 显示菜单
      this.showContextMenu = true
      
      // 检查引导：第二步完成（中文注释）
      if (this.showGuide && this.guideStep === 2) {
        // 检查是否右键点击的是引导目标单元格（中文注释）
        if (this.guideEmptyCell && 
            this.guideEmptyCell.room.room_id === room.room_id &&
            this.guideEmptyCell.date.getTime() === date.date.getTime()) {
          // 延迟进入第三步，确保菜单已显示（中文注释）
          this.$nextTick(() => {
            setTimeout(() => {
              this.guideStep = 3
              this.guideTarget = '.guide-new-order-item'
            }, 100)
          })
        }
      }
    },

    // 调试包装：输出事件命中与命中的订单（中文注释）
    debugClick(e, room, date) {
      console.log('🖱️ 单击命中', {
        room_id: room.room_id,
        date: date.date,
        target: e.target && e.target.className,
      })
      this.handleCellClick(e, room, date)
    },

    // 调试包装：输出右键事件命中（中文注释）
    debugRightClick(e, room, date) {
      console.log('🖱️ 右键命中', {
        room_id: room.room_id,
        date: date.date,
        target: e.target && e.target.className,
      })
      this.handleRightClick(e, room, date)
    },

    // 检查格子是否被选中
    isCellSelected(room, date) {
      return this.selectedCells.some(
        (cell) =>
          cell.room_id === room.room_id &&
          cell.date.getTime() === date.date.getTime()
      )
    },

    // 清空所有选中的格子
    clearSelectedCells() {
      this.selectedCells = []
      uni.showToast({
        title: `已清空所有选择`,
        icon: 'success',
        duration: 1500,
      })
    },

    // 处理菜单操作
    async handleMenuAction(action) {
      console.log('handleMenuAction:', action)

      // 权限映射表（中文注释）
      const permissionMap = {
        new_order: 'fangtai_new_order', // 新增预订（中文注释）
        maintenance: 'fangtai_maintenance', // 维修房（中文注释）
        order_edit: 'order_edit', // 修改订单（中文注释）
        order_checkin: 'order_checkin', // 办理入住（中文注释）
        order_checkout: 'order_checkout', // 办理退房（中文注释）
        order_cancel: 'order_cancel', // 取消订单（中文注释）
        order_cancel_room: 'order_unassign_room', // 取消分房（中文注释）
        arrange_cleaning: 'order_arrange_cleaning', // 安排清扫（中文注释）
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
          console.warn('[handleMenuAction] 权限校验异常:', e)
        }
      }

      switch (action) {
        case 'order_view': {
          try {
            const ordId = this.selectedCellOrder?.order?.ord_id
            if (!ordId) return
            const startDate = this.formatLocalDateKey(this.dateList[0].date)
            const endDate = this.formatLocalDateKey(
              this.dateList[this.dateList.length - 1].date
            )
            // 弹窗方式打开订单详情（与左键点击一致，中文注释）
            this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
            this.viewOrderModalParams = { ordId, startDate, endDate } // 设置查看订单弹窗参数（中文注释）
            this.hideOrderTooltipOverlay() // 打开前隐藏订单缩略图层（中文注释）
            this.showViewOrderModal = true // 显示查看订单弹窗（中文注释）
            this.$nextTick(() => {
              try {
                this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.open()
              } catch (e) {}
            })
          } catch (e) {}
          break
        }
        case 'order_edit': {
          // 修改订单：以弹窗方式打开 edit-order（中文注释）
          try {
            const ordId = this.selectedCellOrder?.order?.ord_id // 取当前单元格订单ID（中文注释）
            if (!ordId) return // 无ID直接返回（中文注释）
            const startDate = this.formatLocalDateKey(this.dateList[0].date) // 起始日期（中文注释）
            const endDate = this.formatLocalDateKey(
              this.dateList[this.dateList.length - 1].date
            ) // 结束日期（中文注释）
            // 设置弹窗参数并打开（中文注释）
            this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
            this.editOrderModalParams = { ordId, startDate, endDate } // 设置编辑订单弹窗参数（中文注释）
            this.hideOrderTooltipOverlay() // 打开前隐藏订单缩略图层（中文注释）
            this.showEditOrderModal = true // 显示编辑订单弹窗（中文注释）
            this.$nextTick(() => {
              try {
                this.$refs.editOrderPopup && this.$refs.editOrderPopup.open()
              } catch (e) {}
            })
          } catch (e) {}
          break
        }
        case 'order_checkin': {
          try {
            const ordId = this.selectedCellOrder?.order?.ord_id
            if (!ordId) return
            const startDate = this.formatLocalDateKey(this.dateList[0].date)
            const endDate = this.formatLocalDateKey(
              this.dateList[this.dateList.length - 1].date
            )
            // 打开办理入住弹窗（中文注释）
            this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
            this.bookingOrderModalParams = {
              ordId,
              startDate,
              endDate,
              businessType: 'checkin',
              fromPage: 'index',
            } // 设置办理入住弹窗参数（中文注释）
            this.hideOrderTooltipOverlay() // 打开前隐藏订单缩略图层（中文注释）
            this.showBookingOrderModal = true // 显示办理入住弹窗（中文注释）
            this.$nextTick(() => {
              try {
                this.$refs.bookingOrderPopup &&
                  this.$refs.bookingOrderPopup.open()
              } catch (e) {}
            })
          } catch (e) {}
          break
        }
        case 'order_checkout': {
          try {
            const ordId = this.selectedCellOrder?.order?.ord_id
            if (!ordId) return
            const startDate = this.formatLocalDateKey(this.dateList[0].date)
            const endDate = this.formatLocalDateKey(
              this.dateList[this.dateList.length - 1].date
            )
            // 打开办理退房弹窗（中文注释）
            this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
            this.bookingOrderModalParams = {
              ordId,
              startDate,
              endDate,
              businessType: 'checkout',
              fromPage: 'index',
            } // 设置办理退房弹窗参数（中文注释）
            this.hideOrderTooltipOverlay() // 打开前隐藏订单缩略图层（中文注释）
            this.showBookingOrderModal = true // 显示办理退房弹窗（中文注释）
            this.$nextTick(() => {
              try {
                this.$refs.bookingOrderPopup &&
                  this.$refs.bookingOrderPopup.open()
              } catch (e) {}
            })
          } catch (e) {}
          break
        }
        case 'order_cancel': {
          try {
            const ordId = this.selectedCellOrder?.order?.ord_id // 获取订单ID（中文注释）
            if (!ordId) break // 无订单则结束（中文注释）
            // 打开取消订单弹窗（中文注释）
            this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
            this.cancelOrderModalParams = { ordId }
            this.showCancelOrderModal = true
            this.$nextTick(() => {
              try {
                this.$refs.cancelOrderPopup &&
                  this.$refs.cancelOrderPopup.open()
              } catch (e) {}
            })
          } catch (e) {
            uni.showToast({ title: '取消失败', icon: 'none' })
          }
          break
        }
        case 'order_cancel_room': {
          try {
            const ordRoomId = this.selectedCellOrder?.order?.ord_room_id
            console.log(
              '[取消分房] 当前选中单元格订单信息:',
              this.selectedCellOrder
            )
            console.log('[取消分房] ord_room_id:', ordRoomId)
            if (!ordRoomId) {
              console.warn('[取消分房] 缺少 ord_room_id，无法执行取消分房')
              break
            }
            const ok = await new Promise((resolve) => {
              uni.showModal({
                title: '取消分房',
                content:
                  '取消分房：订单依然存在，但房间可以被再次安排客人入住。是否取消分房？',
                success: (res) => resolve(!!res.confirm),
                fail: () => resolve(false),
              })
            })
            if (!ok) {
              console.log('[取消分房] 用户取消操作')
              break
            }
            const params = {
              action: 'unassignRoom',
              ord_room_id: ordRoomId,
              is_assigned: false,
            }
            console.log(
              '[取消分房] 即将调用云函数 fangtai-manage，参数:',
              params
            )
            const result = await uniCloud.callFunction({
              name: 'fangtai-manage',
              data: params,
            })
            console.log('[取消分房] 云函数返回结果:', result)
            if (result && result.result && result.result.code === 0) {
              this.ordersCache.clear()
              await this.loadOrderData()
              uni.showToast({ title: '已取消分房', icon: 'success' })
            } else {
              const message =
                (result && result.result && result.result.message) ||
                '取消分房失败'
              console.warn('[取消分房] 业务返回失败:', { message, raw: result })
              uni.showToast({ title: message, icon: 'none' })
            }
          } catch (e) {
            console.error('[取消分房] 调用云函数异常:', e)
            uni.showToast({ title: '取消分房失败', icon: 'none' })
          }
          break
        }
        case 'arrange_cleaning': {
          // 安排清扫（中文注释）
          try {
            const ordId = this.selectedCellOrder?.order?.ord_id // 获取房态订单ID（中文注释）
            if (!ordId) break // 无订单则结束（中文注释）
            const hotelId =
              this.selectedCellOrder?.order?.hotel_id ||
              this.hotelInfo?.hotel_id ||
              '' // 获取酒店ID（中文注释）
            // 打开安排清扫弹窗（中文注释）
            this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
            this.arrangeCleaningModalParams = { ordId, hotelId } // 设置参数（中文注释）
            this.showArrangeCleaningModal = true // 显示弹窗（中文注释）
            this.$nextTick(() => {
              try {
                this.$refs.arrangeCleaningPopup &&
                  this.$refs.arrangeCleaningPopup.open()
              } catch (e) {}
            })
          } catch (e) {
            uni.showToast({ title: '打开失败', icon: 'none' })
          }
          break
        }
        case 'new_order':
          console.log('新增预约', this.selectedCells)
          
          // 检查引导：第三步完成（中文注释）
          if (this.showGuide && this.guideStep === 3) {
            // 引导完成，关闭引导（中文注释）
            this.showGuide = false
            this.resetGuide()
            uni.showToast({
              title: '引导完成！',
              icon: 'success',
              duration: 2000,
            })
          }
          
          // 不再打开弹窗，而是导航到新页面
          this.navigateToNewOrder()
          break
        case 'maintenance':
          console.log('维修房', this.selectedCells)
          await this.createMaintenanceOrder()
          break
        case 'cancel_maintenance':
          console.log('取消维修房', this.rightClickedMaintenanceOrder)
          await this.cancelMaintenanceOrder()
          break
        case 'clear_selection':
          console.log('取消选择，清空选中格子')
          this.clearSelectedCells()
          break
        case 'cancel':
          break
      }
      this.showContextMenu = false
      // 清理订单上下文
      this.selectedCellOrder = null
    },

    // 点击其他区域关闭菜单
    closeContextMenu(event) {
      // 如果点击的是菜单项，不关闭菜单（兼容性处理）
      if (event && event.target) {
        // 检查closest方法是否存在（兼容性处理）
        if (typeof event.target.closest === 'function') {
          // 排除上下文菜单本身
          if (event.target.closest('.context-menu')) {
            return
          }
          // 排除导航栏区域（包括酒店选择器、记账本等）
          if (
            event.target.closest('.nav-root') ||
            event.target.closest('.nav-header')
          ) {
            return
          }
        } else {
          // 备用方案：手动向上查找父元素
          let element = event.target
          while (element && element !== document) {
            if (element.classList) {
              // 排除上下文菜单
              if (element.classList.contains('context-menu')) {
                return
              }
              // 排除导航栏区域
              if (
                element.classList.contains('nav-root') ||
                element.classList.contains('nav-header')
              ) {
                return
              }
            }
            element = element.parentNode
          }
        }
      }
      this.showContextMenu = false
      // 清除选中状态
      this.selectedCells = []
    },

    // 关闭订单详情
    closeOrderDetail() {
      this.selectedOrder = null
      this.$refs.orderDetailPopup.close()
    },

    // 切换日期（中文注释）
    changeDate(direction) {
      const firstDate = new Date(this.dateList[0].date)
      // 使用 NAVIGATION_STEP 常量（5天）作为移动步长
      const offset =
        direction === 'prev' ? -this.NAVIGATION_STEP : this.NAVIGATION_STEP
      firstDate.setDate(firstDate.getDate() + offset)

      // 使用 initDateList 生成26天可视列表
      this.initDateList(firstDate, this.VISIBLE_DAYS)

      this.saveDateRange() // 保存新的日期范围（中文注释）

      // 加载40天数据（含缓冲区）
      this.loadOrderData()
    },

    // 处理订单操作
    async handleOrderAction(action) {
      if (!this.selectedOrder) return

      switch (action) {
        case 'checkin':
          // 实现入住逻辑
          break
        case 'checkout':
          // 实现退房逻辑
          break
        case 'edit':
          // 实现编辑逻辑
          break
      }
    },

    // 处理退出登录
    handleLogout() {
      try {
        // 清除存储的信息
        uni.removeStorageSync('fangtai_token')
        uni.removeStorageSync('fangtai_operater')
        uni.removeStorageSync('fangtai_hotel')

        // 跳转到登录页
        uni.redirectTo({
          url: '/pages/fangtai/login',
        })
      } catch (e) {
        console.error(e)
      }
    },

    // 格式化日期范围显示
    formatDateRange(start, end) {
      const formatDate = (date) => {
        const d = new Date(date)
        return `${d.getMonth() + 1}月${d.getDate()}日`
      }
      return `${formatDate(start)} - ${formatDate(end)}`
    },

    // 处理拖拽开始
    handleDragStart(event, room, date) {
      const order = this.getCellOrder(room, date)
      if (!order) {
        console.log('没有找到订单信息')
        return
      }

      console.log('开始拖拽的订单信息:', order)
      console.log('订单中的ord_room_id:', order.ord_room_id) // 调试日志（中文注释）

      if (!order.ord_room_id) {
        console.error('⚠️ 拖拽失败：订单缺少ord_room_id字段!', order)
        uni.showToast({
          title: '拖拽失败：订单数据异常',
          icon: 'none',
        })
        return
      }

      // 获取连续订单的日期
      const connectedDates = this.getConnectedDates(room, date)

      // 存储拖拽数据
      this.dragData = {
        orderId: order.ord_id,
        ordRoomId: order.ord_room_id, // 使用房间订单唯一标识进行精确拖拽（中文注释）
        sourceRoomId: room.room_id,
        dates: connectedDates,
        startDate: connectedDates[0],
        endDate: connectedDates[connectedDates.length - 1],
        order: order,
      }

      // 设置当前拖拽单元格的ID
      this.draggingCellId = `${room.room_id}-${date.date}`

      console.log('拖拽数据:', this.dragData)
    },

    // 拖拽经过目标格时，计算并高亮预览范围（中文注释）
    handleDragOver(event, targetRoom, targetDate) {
      if (
        !this.dragData ||
        !this.dragData.dates ||
        this.dragData.dates.length === 0
      )
        return
      const daysCount = this.dragData.dates.length // 连住天数（中文注释）
      const baseIndex = this.dateList.findIndex(
        (d) => d.date.getTime() === targetDate.date.getTime()
      ) // 目标格在日期数组中的索引（中文注释）
      if (baseIndex === -1) return

      // 兼容在"合并的连续订单格"上方预览：根据指针在格内的相对X推算真实起始列（中文注释）
      let offsetDays = 0
      try {
        const el = event.currentTarget || event.target
        const rect =
          el && el.getBoundingClientRect ? el.getBoundingClientRect() : null
        const clientX =
          event &&
          (event.clientX ||
            (event.touches && event.touches[0] && event.touches[0].clientX))
        const relX =
          rect && typeof clientX === 'number'
            ? Math.max(0, Math.min(clientX - rect.left, rect.width))
            : 0
        const cellWidth = 90 // 单列宽度需与样式保持一致（中文注释）
        offsetDays = Math.floor(relX / cellWidth)
      } catch (e) {
        offsetDays = 0
      }

      const startIndex = baseIndex + offsetDays

      // rAF 节流，避免同一帧内多次 DOM 更新（中文注释）
      if (this.dragRAF) cancelAnimationFrame(this.dragRAF)
      this.dragRAF = requestAnimationFrame(() => {
        if (
          this.lastPreview.room_id === targetRoom.room_id &&
          this.lastPreview.startIndex === startIndex &&
          this.lastPreview.length === daysCount
        ) {
          return
        }
        this.lastPreview = {
          room_id: targetRoom.room_id,
          startIndex,
          length: daysCount,
        }

        const previewDates = []
        const keys = {}
        for (let i = 0; i < daysCount; i++) {
          const cell = this.dateList[startIndex + i]
          if (cell) {
            previewDates.push(cell.date)
            keys[new Date(cell.date).getTime()] = true
          }
        }
        this.hoverPreview = { room_id: targetRoom.room_id, dates: previewDates }
        this.hoverPreviewKeys = keys
      })
    },

    // 拖拽离开时清理预览（中文注释）
    handleDragLeave(event, targetRoom, targetDate) {
      if (!this.dragData) return
      // 仅当离开的格属于当前预览范围时才清理（中文注释）
      const isSameRoom =
        this.hoverPreview && this.hoverPreview.room_id === targetRoom.room_id
      if (isSameRoom) {
        this.hoverPreview = { room_id: '', dates: [] }
        this.hoverPreviewKeys = {}
        this.lastPreview = { room_id: '', startIndex: -1, length: 0 }
        if (this.dragRAF) {
          cancelAnimationFrame(this.dragRAF)
          this.dragRAF = null
        }
      }
    },

    // 处理拖拽放下
    async handleDrop(event, targetRoom, targetDate) {
      event.preventDefault()

      // 重置拖拽单元格ID（不立即清理预览，后续计算需要用到起始日期）（中文注释）
      this.draggingCellId = null

      if (!this.dragData || !this.dragData.orderId) {
        console.log('无效的拖拽数据:', this.dragData)
        return
      }

      console.log('目标房间:', targetRoom)
      console.log('目标日期:', targetDate)

      // 计算基于合并格偏移后的真实起始列；优先使用拖拽预览起点，保证与视觉一致（中文注释）
      const originalDays = this.dragData.dates.length // 原连住天数（中文注释）
      let adjustedStartCell = null
      if (
        this.hoverPreview &&
        this.hoverPreview.room_id === targetRoom.room_id &&
        this.hoverPreview.dates &&
        this.hoverPreview.dates.length > 0
      ) {
        adjustedStartCell = { date: this.hoverPreview.dates[0] }
      } else {
        const baseIndex = this.dateList.findIndex(
          (d) => d.date.getTime() === targetDate.date.getTime()
        )
        let offsetDays = 0
        try {
          const el = event.currentTarget || event.target
          const rect =
            el && el.getBoundingClientRect ? el.getBoundingClientRect() : null
          const clientX =
            event &&
            (event.clientX ||
              (event.changedTouches &&
                event.changedTouches[0] &&
                event.changedTouches[0].clientX))
          const relX =
            rect && typeof clientX === 'number'
              ? Math.max(0, Math.min(clientX - rect.left, rect.width))
              : 0
          const cellWidth = 90
          offsetDays = Math.floor(relX / cellWidth)
        } catch (e) {
          offsetDays = 0
        }
        const startIndex = Math.max(0, baseIndex + offsetDays)
        adjustedStartCell = this.dateList[startIndex]
      }

      // 检测"向后拖拽到自身覆盖区域 → 视作向右扩展一天"的场景（中文注释）
      const originalStart = new Date(this.dragData.startDate) // 原起始（中文注释）
      const originalEndInclusive = new Date(this.dragData.endDate) // 原最后一天（含）（中文注释）
      const originalEndExclusive = new Date(originalEndInclusive)
      originalEndExclusive.setDate(originalEndExclusive.getDate() + 1) // 原离店日（不含）（中文注释）
      const dropDate = new Date(adjustedStartCell.date)
      const isSameRoom = targetRoom.room_id === this.dragData.sourceRoomId
      const isInsideOriginalRange =
        dropDate >= originalStart && dropDate < originalEndExclusive

      let finalStartCell = adjustedStartCell // 默认按拖拽起点移动（中文注释）
      let finalDays = originalDays // 默认维持原天数（中文注释）
      let extensionMode = false // 是否进入"仅扩展一天"模式（中文注释）
      let shiftMode = false // 是否进入"整体向后平移一天"模式（中文注释）

      if (isSameRoom && isInsideOriginalRange) {
        // 与自身覆盖：按业务"向后拖拽一天"理解为整体平移+1天，而不是增加一天（中文注释）
        shiftMode = true
        const shiftedStart = new Date(originalStart)
        shiftedStart.setDate(shiftedStart.getDate() + 1) // 起点+1天（中文注释）
        finalStartCell = { date: shiftedStart } // 空间校验基于+1后的起点（中文注释）
        finalDays = originalDays // 天数不变（中文注释）
        console.log('[拖拽检测] 命中"向自身覆盖区域拖拽"→按平移+1天处理:', {
          originalStart: this.formatDateTimeStr(originalStart),
          originalEnd: this.formatDateTimeStr(originalEndExclusive),
          dropOn: this.formatDateTimeStr(dropDate),
        })
      }

      // 检查目标位置是否有足够的空间（使用最终的起始与天数）（中文注释）
      if (!this.checkSpaceAvailable(targetRoom, finalStartCell, finalDays)) {
        uni.showToast({
          title: '目标位置没有足够的空间',
          icon: 'none',
        })
        return
      }

      try {
        // 计算新的入住和离店时间（中文注释）
        let newStartDate
        let newEndDate
        if (extensionMode) {
          // 仅扩展：起点不变，离店+1天（中文注释）
          newStartDate = new Date(originalStart)
          newEndDate = new Date(originalEndExclusive)
          newEndDate.setDate(newEndDate.getDate() + 1)
        } else if (shiftMode) {
          // 平移：起点+1天，离店+1天（中文注释）
          newStartDate = new Date(originalStart)
          newStartDate.setDate(newStartDate.getDate() + 1)
          newEndDate = new Date(originalEndExclusive)
          newEndDate.setDate(newEndDate.getDate() + 1)
        } else {
          // 常规移动：以finalStartCell为起点，长度=finalDays（中文注释）
          newStartDate = new Date(finalStartCell.date)
          newEndDate = new Date(newStartDate)
          newEndDate.setDate(newEndDate.getDate() + finalDays)
        }

        // 准备参数
        const params = {
          action: 'updateOrderRoom',
          ord_room_id: this.dragData.ordRoomId, // 使用房间订单唯一标识进行精确更新（中文注释）
          old_room_id: this.dragData.sourceRoomId, // 保留用于日志记录（中文注释）
          new_room_id: targetRoom.room_id,
          check_in_time: newStartDate.toISOString(),
          check_in_time_str: this.formatDateTimeStr(newStartDate),
          check_out_time: newEndDate.toISOString(),
          check_out_time_str: this.formatDateTimeStr(newEndDate),
          // 传递原始起止时间，便于后端在缺少ord_room_id时精确定位旧记录（中文注释）
          source_check_in_time_str: this.formatDateTimeStr(
            new Date(this.dragData.startDate)
          ),
          source_check_out_time_str: (() => {
            const d = new Date(this.dragData.endDate)
            d.setDate(d.getDate() + 1)
            return this.formatDateTimeStr(d)
          })(),
          operater_id: this.operaterInfo.operater_id, // 添加操作人ID用于记录日志（中文注释）
        }

        console.log('更新参数:', {
          ...params,
          _debug: {
            extensionMode,
            shiftMode,
            originalStart: this.formatDateTimeStr(originalStart),
            originalEndExclusive: this.formatDateTimeStr(originalEndExclusive),
            dropOn: this.formatDateTimeStr(dropDate),
            finalDays,
          },
        })
        console.log('调试-ord_room_id一致性:', {
          dragDataOrdRoomId: this.dragData.ordRoomId,
          sendingOrdRoomId: params.ord_room_id,
          same: this.dragData.ordRoomId === params.ord_room_id,
        })

        // 调用云函数更新订单房间信息
        const res = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: params,
        })

        console.log('更新结果:', res)
        if (res && res.result && res.result.code === 0) {
          const diff = res.result.data || {}
          console.log('✅ 更新前后对比:', diff)
          const upd = diff.updateResult || {}
          if (
            upd.updated === 0 ||
            !diff.after ||
            (diff.before &&
              diff.after &&
              diff.before.room_id === diff.after.room_id &&
              diff.before.check_in_time_str === diff.after.check_in_time_str &&
              diff.before.check_out_time_str === diff.after.check_out_time_str)
          ) {
            uni.showModal({
              title: '调试：未发生实际更新',
              content: `updated=${upd.updated || 0}\nbefore=${JSON.stringify(
                diff.before || {}
              )}\nafter=${JSON.stringify(diff.after || {})}`,
              showCancel: false,
            })
          }
        }

        if (res.result.code === 0) {
          // 清除缓存,因为数据已经改变
          this.ordersCache.clear()
          // 更新成功后重新加载数据
          await this.loadOrderData()
          uni.showToast({
            title: '更新成功',
            icon: 'success',
          })
        } else {
          uni.showToast({
            title: res.result.message || '更新失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error('更新失败:', e)
        uni.showToast({
          title: '更新失败',
          icon: 'none',
        })
      }

      // 计算完成后清理预览（中文注释）
      this.hoverPreview = { room_id: '', dates: [] }

      // 清除拖拽数据
      this.dragData = null
    },

    // 预览：判断该单元格是否在预览范围内（中文注释）
    isPreviewCell(room, date) {
      if (!this.hoverPreview || !this.hoverPreview.room_id) return false
      if (room.room_id !== this.hoverPreview.room_id) return false
      // 使用 O(1) 的时间戳键判断是否在预览集合中（中文注释）
      const ts = new Date(date.date).getTime()
      return !!this.hoverPreviewKeys[ts]
    },

    // 获取连续订单的所有日期
    getConnectedDates(room, startDate) {
      const dates = []
      let currentDate = new Date(startDate.date)
      const startOrder = this.getCellOrder(room, { date: currentDate })

      if (!startOrder) return dates

      const orderId = startOrder.ord_id

      // 向后查找连续的订单日期
      while (true) {
        const dateIndex = this.dateList.findIndex(
          (d) => d.date.getTime() === currentDate.getTime()
        )

        if (dateIndex === -1) break

        const order = this.getCellOrder(room, { date: currentDate })
        if (!order || order.ord_id !== orderId) break

        dates.push(new Date(currentDate))

        // 移动到下一天
        currentDate = new Date(currentDate)
        currentDate.setDate(currentDate.getDate() + 1)
      }

      return dates
    },

    // 检查目标位置是否有足够的空间
    checkSpaceAvailable(targetRoom, targetDate, daysCount) {
      const startIndex = this.dateList.findIndex(
        (d) => d.date.getTime() === targetDate.date.getTime()
      )

      if (startIndex === -1) return false

      // 检查目标位置的每一天是否都是空的
      for (let i = 0; i < daysCount; i++) {
        const checkDate = this.dateList[startIndex + i]
        if (!checkDate) return false

        const order = this.getCellOrder(targetRoom, checkDate)
        // 排除当前正在拖拽的房间订单记录，避免自己与自己冲突（中文注释）
        if (
          order &&
          (!this.dragData || order.ord_room_id !== this.dragData.ordRoomId)
        ) {
          return false
        }
      }

      return true
    },

    // 格式化日期时间字符串
    formatDateTimeStr(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hour = String(12).padStart(2, '0')
      const minute = String(0).padStart(2, '0')
      return `${year}-${month}-${day} ${hour}:${minute}` // 修改时间格式
    },

    // 获取酒店所有房间列表
    async getHotelRooms() {
      console.log('getHotelRooms called')
      try {
        if (!this.hotelInfo || !this.hotelInfo.hotel_id) {
          console.error('Missing hotel_id')
          uni.showToast({
            title: '缺少酒店信息',
            icon: 'none',
          })
          return
        }

        console.log(
          'Calling cloud function with hotel_id:',
          this.hotelInfo.hotel_id
        )
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'getRoomListWithSpec',
            hotel_id: this.hotelInfo.hotel_id,
          },
        })

        console.log('Cloud function result:', result)

        if (result.code === 0) {
          // 扁平结构：优先使用 hotel_room_spec 字段；兼容旧的 room_spec（中文注释）
          this.availableRooms = result.data.reduce((acc, type) => {
            const groupName =
              type.hotel_spec_name || type.name || type.spec_name
            const groupId = type.hotel_spec_id || type.id || type.spec_id
            const retailPrice =
              typeof type.retail_price === 'number'
                ? type.retail_price
                : typeof type.price === 'number'
                ? type.price
                : undefined
            const rooms = (type.rooms || []).map((room) => ({
              ...room,
              hotel_spec_name: groupName,
              hotel_spec_id: room.hotel_room_spec_id || groupId,
              retail_price: retailPrice,
              display_text: `${room.room_number} ${groupName}`,
            }))
            return [...acc, ...rooms]
          }, [])

          console.log('Processed availableRooms:', this.availableRooms)
        } else {
          console.error('Failed to get rooms:', result.message)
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

    // 获取房间号
    getRoomNumber(roomId) {
      console.log('getRoomNumber called with roomId:', roomId)
      console.log('availableRooms:', this.availableRooms)
      if (!roomId) return ''
      const room = this.availableRooms.find((r) => r.room_id === roomId)
      return room ? room.room_number : ''
    },

    // 获取房型名称
    getRoomTypeName(roomId) {
      console.log('getRoomTypeName called with roomId:', roomId)
      if (!roomId) return ''
      const room = this.availableRooms.find((r) => r.room_id === roomId)
      return room ? room.hotel_spec_name || room.spec_name || '' : ''
    },

    // 获取房间显示文本
    getRoomDisplay(roomId) {
      if (!roomId) return '请选择房间'
      const room = this.availableRooms.find((r) => r.room_id === roomId)
      const name = room && (room.hotel_spec_name || room.spec_name)
      return room ? `${room.room_number} ${name || ''}` : '请选择房间'
    },

    handleRoomPickerClick(index) {
      // 切换当前房间选择器的显示状态
      this.$set(this.showRoomPicker, index, !this.showRoomPicker[index])

      // 关闭其他房间选择器
      this.showRoomPicker.forEach((value, i) => {
        if (i !== index) {
          this.$set(this.showRoomPicker, i, false)
        }
      })
    },

    handleRoomOptionClick(index, option) {
      console.log(
        'handleRoomOptionClick called with index:',
        index,
        'option:',
        option
      )
      this.handleRoomChange(index, option)
    },

    // 跳转到房型管理
    goToRoomType() {
      uni.redirectTo({
        url: '/pages/fangtai/room-type',
      })
    },
    // 新增：跳转到订单首页（中文注释）
    goToOrders() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-order-index' })
    },
    // 新增：跳转到报表首页（中文注释）
    goToReports() {
      uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index' })
    },

    // 打开"新增预定"弹窗（使用子组件 new-order.vue）（中文注释）
    navigateToNewOrder() {
      // 计算当前页面的日期范围（中文注释）
      const startDate = this.formatLocalDateKey(this.dateList[0].date)
      const endDate = this.formatLocalDateKey(
        this.dateList[this.dateList.length - 1].date
      )
      // 记录传参并显示弹窗（中文注释）
      this.closeLoadingOverlay() // 关闭加载卡片（中文注释）
      this.newOrderModalParams = {
        cells: JSON.parse(JSON.stringify(this.selectedCells || [])), // 深拷贝（中文注释）
        startDate,
        endDate,
        ocrData: null, // 从房间格子创建订单时没有 OCR 数据（中文注释）
      }
      this.showNewOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.newOrderPopup && this.$refs.newOrderPopup.open()
        } catch (e) {}
      }) // 打开弹窗（中文注释）
    },
    // 从 Header 打开新增房态弹窗（中文注释）
    openNewOrderFromHeader() {
      console.log('[Index] 收到 Header 的 open-new-order 事件，打开弹窗')
      // 使用空参数打开弹窗
      this.newOrderModalParams = {
        cells: [],
        startDate: '',
        endDate: '',
        ocrData: null, // 从 Header 创建订单时没有 OCR 数据（中文注释）
      }
      this.showNewOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.newOrderPopup && this.$refs.newOrderPopup.open()
        } catch (e) {
          console.error('[Index] 打开弹窗失败:', e)
        }
      })
    },
    // 关闭"新增预定"弹窗（中文注释）
    closeNewOrderModal() {
      this.showNewOrderModal = false
      try {
        this.$refs.newOrderPopup && this.$refs.newOrderPopup.close()
      } catch (e) {}
    },
    openCompanionDialogForNewOrder() {
      this.companionTarget = 'newOrder'
      this.companionDialogName = ''
      this.companionDialogIdNo = ''
      this.showCompanionDialog = true
    },
    openCompanionDialogForEditOrder() {
      this.companionTarget = 'editOrder'
      this.companionDialogName = ''
      this.companionDialogIdNo = ''
      this.showCompanionDialog = true
    },
    closeCompanionDialog() {
      this.showCompanionDialog = false
      this.companionTarget = null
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
      if (this.companionTarget === 'newOrder' && this.$refs.newOrderRef && typeof this.$refs.newOrderRef.addCompanionLine === 'function') {
        this.$refs.newOrderRef.addCompanionLine(name, idNo)
      } else if (this.companionTarget === 'editOrder' && this.$refs.editOrderRef && typeof this.$refs.editOrderRef.addCompanionLine === 'function') {
        this.$refs.editOrderRef.addCompanionLine(name, idNo)
      }
      this.closeCompanionDialog()
    },
    // 从 Header 打开 OTA 截图识别弹窗（中文注释）
    openOcrPreviewFromHeader() {
      console.log('🔍 [Index] 打开 OCR 预览弹窗')
      console.log('🔍 [Index] 当前状态:', {
        showOcrPreviewModal: this.showOcrPreviewModal,
        showNewOrderModal: this.showNewOrderModal,
        showEditOrderModal: this.showEditOrderModal,
        showBookingOrderModal: this.showBookingOrderModal,
        showViewOrderModal: this.showViewOrderModal,
        showCancelOrderModal: this.showCancelOrderModal,
        showArrangeCleaningModal: this.showArrangeCleaningModal,
        showContextMenu: this.showContextMenu,
        showOrderTooltip: this.showOrderTooltip,
        showCalendar: this.showCalendar,
        isPageLoading: this.isPageLoading,
      })

      // 1. 强制关闭所有其他弹窗
      this.showNewOrderModal = false
      this.showEditOrderModal = false
      this.showBookingOrderModal = false
      this.showViewOrderModal = false
      this.showCancelOrderModal = false
      this.showArrangeCleaningModal = false

      // 2. 关闭所有浮层元素
      this.showContextMenu = false
      this.showOrderTooltip = false
      this.showCalendar = false
      this.closeLoadingOverlay()

      // 3. 清理定时器
      if (this.tooltipTimer) {
        clearTimeout(this.tooltipTimer)
        this.tooltipTimer = null
      }

      // 4. 强制关闭所有 uni-popup 实例
      try {
        const popupRefs = [
          'newOrderPopup',
          'editOrderPopup',
          'bookingOrderPopup',
          'viewOrderPopup',
          'cancelOrderPopup',
          'arrangeCleaningPopup',
        ]

        popupRefs.forEach((refName) => {
          if (this.$refs[refName]) {
            this.$refs[refName].close()
            console.log(`✅ [Index] 已关闭 ${refName}`)
          }
        })
      } catch (e) {
        console.error('❌ [Index] 关闭其他弹窗失败:', e)
      }

      console.log('✅ [Index] 所有弹窗已关闭，准备打开 OCR 弹窗')

      // 5. 延迟打开 OCR 弹窗，确保其他弹窗完全关闭
      setTimeout(() => {
        this.showOcrPreviewModal = true

        this.$nextTick(() => {
          setTimeout(() => {
            try {
              if (this.$refs.ocrPreviewPopup) {
                this.$refs.ocrPreviewPopup.open()
                console.log('✅ [Index] OCR 弹窗已打开')
              } else {
                console.error('❌ [Index] ocrPreviewPopup ref 不存在')
              }
            } catch (e) {
              console.error('❌ [Index] 打开 OCR 弹窗失败:', e)
            }
          }, 100) // 再延迟 100ms 确保 DOM 完全更新
        })
      }, 200) // 延迟 200ms 确保其他弹窗完全关闭
    },
    // 关闭 OCR 预览弹窗（中文注释）
    closeOcrPreviewModal() {
      console.log('🔍 [Index] 关闭 OCR 预览弹窗')

      this.showOcrPreviewModal = false

      try {
        if (this.$refs.ocrPreviewPopup) {
          this.$refs.ocrPreviewPopup.close()
          console.log('✅ [Index] OCR 弹窗已关闭')
        }
      } catch (e) {
        console.error('❌ [Index] 关闭 OCR 弹窗失败:', e)
      }
    },
    // OCR 识别成功回调（中文注释）
    handleOcrPreviewSuccess(ocrData) {
      console.log('[Index] OCR 识别成功，数据:', ocrData)
      this.closeOcrPreviewModal()

      // 延迟打开新增订单弹窗，避免与 OCR 弹窗关闭冲突
      setTimeout(() => {
        this.openNewOrderModalWithOcrData(ocrData)
      }, 300)
    },

    // 使用 OCR 数据打开新增订单弹窗（中文注释）
    openNewOrderModalWithOcrData(ocrData) {
      console.log('[Index] 使用 OCR 数据打开新增订单弹窗')

      // 设置新增订单弹窗参数（空的选中格子，因为是从 OCR 直接创建）
      this.newOrderModalParams = {
        cells: [], // 没有预选的房间格子
        startDate: '',
        endDate: '',
        ocrData: ocrData, // 传递 OCR 数据
      }

      this.showNewOrderModal = true

      this.$nextTick(() => {
        try {
          if (this.$refs.newOrderPopup) {
            this.$refs.newOrderPopup.open()
            console.log('[Index] 新增订单弹窗已打开（带 OCR 数据）')
          }
        } catch (e) {
          console.error('[Index] 打开新增订单弹窗失败:', e)
        }
      })
    },
    // 打开"编辑订单"弹窗（供其他页面/菜单调用）（中文注释）
    openEditOrderModal(ordId, startDate, endDate) {
      this.editOrderModalParams = { ordId, startDate, endDate } // 设置编辑订单弹窗参数（中文注释）
      this.hideOrderTooltipOverlay() // 打开前隐藏订单缩略图层（中文注释）
      this.showEditOrderModal = true // 显示编辑订单弹窗（中文注释）
      this.$nextTick(() => {
        try {
          this.$refs.editOrderPopup && this.$refs.editOrderPopup.open()
        } catch (e) {}
      })
    },
    // 关闭"编辑订单"弹窗（中文注释）
    closeEditOrderModal() {
      this.showEditOrderModal = false
      try {
        this.$refs.editOrderPopup && this.$refs.editOrderPopup.close()
      } catch (e) {}
    },
    // 关闭"办理入住/退房"弹窗（中文注释）
    closeBookingOrderModal() {
      this.showBookingOrderModal = false
      try {
        this.$refs.bookingOrderPopup && this.$refs.bookingOrderPopup.close()
      } catch (e) {}
    },

    // 直接打开的 BookingOrder 成功回调：刷新房态（中文注释）
    handleBookingOrderSuccess(data) {
      try {
        console.log(
          '[DEBUG-Index] ===== 收到 BookingOrder success（直连） ====='
        )
        console.log('[DEBUG-Index] 事件数据:', data)
        console.log('[DEBUG-Index] fromPage:', data && data.fromPage)
        if (!data || data.fromPage !== 'index') {
          console.log('[DEBUG-Index] 非 index 来源，忽略刷新')
          return
        }
        console.log(
          '[DEBUG-Index] 清空缓存并调用 loadOrderData 刷新订单数据...'
        )
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear()
        this.loadOrderData()
        console.log('[DEBUG-Index] loadOrderData() 已调用（直连）')
      } catch (e) {
        console.warn(e)
      }
    },
    // 关闭"取消订单"弹窗（中文注释）
    closeCancelOrderModal() {
      this.showCancelOrderModal = false
      try {
        this.$refs.cancelOrderPopup && this.$refs.cancelOrderPopup.close()
      } catch (e) {}
    },
    // 取消订单成功后刷新页面（中文注释）
    async handleCancelOrderSuccess() {
      try {
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear()
        await this.loadOrderData()
      } catch (e) {}
    },
    // 关闭"安排清扫"弹窗（中文注释）
    closeArrangeCleaningModal() {
      this.showArrangeCleaningModal = false
      try {
        this.$refs.arrangeCleaningPopup &&
          this.$refs.arrangeCleaningPopup.close()
      } catch (e) {}
    },
    // 安排清扫成功后刷新页面（中文注释）
    async handleArrangeCleaningSuccess() {
      this.closeArrangeCleaningModal()
      try {
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear()
        await this.loadOrderData()
        uni.showToast({ title: '安排成功', icon: 'success' })
      } catch (e) {}
    },
    // 编辑订单成功回调：关闭编辑弹窗并刷新房态（中文注释）
    async handleEditOrderSuccess(payload) {
      // payload: { action: 'edit_order', ordId, fromPage }
      this.closeEditOrderModal()
      try {
        // 清空缓存并按当前日期范围重载（中文注释）
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear()
        await this.loadOrderData()
        uni.showToast({ title: '已刷新房态', icon: 'success' })
      } catch (e) {}
    },
    // 弹窗创建成功回调：关闭并按返回的范围刷新主页面数据（中文注释）
    async handleNewOrderSuccess({ startDate, endDate }) {
      console.log('[index] 收到new-order的success事件:', { startDate, endDate }) // 调试日志（中文注释）
      this.closeNewOrderModal()
      try {
        // 收到成功后，清空缓存并按回传范围重载（中文注释）
        console.log('[index] 开始刷新房态数据...') // 调试日志（中文注释）
        this.ordersCache && this.ordersCache.clear && this.ordersCache.clear()
        if (startDate && endDate) {
          console.log('[index] 重新初始化日期范围:', { startDate, endDate }) // 调试日志（中文注释）
          this.initDateListFromParams(startDate, endDate)
        }
        await this.loadOrderData()
        console.log('[index] 房态数据刷新完成') // 调试日志（中文注释）

        // 额外的强制更新确保视图刷新（中文注释）
        this.$nextTick(() => {
          this.$forceUpdate()
          console.log('[index] 已执行额外的强制视图更新')
        })

        uni.showToast({ title: '已刷新房态', icon: 'success' })
      } catch (e) {
        console.error('[index] 刷新房态数据失败:', e) // 调试日志（中文注释）
      }
    },

    // 获取支付类型显示文字
    getPayTypeDisplay(ordPayType) {
      if (!ordPayType) return ''

      const payTypeMap = {
        到店现付: '现',
        已担保: '担',
        全额预付: '预',
        会员卡预付: '会',
      }

      return payTypeMap[ordPayType] || ''
    },

    // 获取订单标签显示
    getOrderLabelDisplay(ordLabel) {
      // 如果没有标签或标签为空，返回空字符串
      if (!ordLabel || ordLabel.trim() === '') return ''

      // 检查标签是否在预定义的图标列表中
      if (this.labelIcons.includes(ordLabel)) {
        // 如果是预定义的图标，直接返回
        return ordLabel
      }

      // 如果不是预定义的图标，可能是旧数据或其他格式
      // 尝试解析或使用默认图标
      console.warn('未识别的订单标签:', ordLabel)

      // 可以选择返回默认图标或原始值
      // 这里选择返回原始值，以保持兼容性
      return ordLabel
    },

    // 获取房间状态样式类
    getRoomStatusClass(status) {
      switch (status) {
        case '干净':
          return 'status-clean'
        case '脏房':
          return 'status-dirty'
        default:
          return ''
      }
    },

    // 获取房间底色内联样式（中文注释）
    getRoomBgStyle(room) {
      if (room.room_status === '干净') {
        return {
          background: 'linear-gradient(135deg, #d5f4e6 0%, #a7eed1 100%)',
          borderRight: '2px solid #27ae60',
        }
      } else if (room.room_status === '脏房') {
        return {
          background: 'linear-gradient(135deg, #ffe5e5 0%, #ffc9c9 100%)',
          borderRight: '2px solid #e74c3c',
        }
      }
      return {}
    },

    // 处理房间状态点击
    async handleRoomStatusClick(room) {
      try {
        console.log('点击房间状态，房间信息:', room)

        // 验证房间数据
        if (!room) {
          console.error('房间数据为空')
          uni.showToast({
            title: '房间数据为空',
            icon: 'none',
          })
          return
        }

        if (!room.room_id) {
          console.error('房间ID不存在:', room)
          uni.showToast({
            title: '房间ID不存在',
            icon: 'none',
          })
          return
        }

        if (!room.room_number) {
          console.error('房间号不存在:', room)
          uni.showToast({
            title: '房间号不存在',
            icon: 'none',
          })
          return
        }

        // 确定新的状态：脏房 -> 干净，干净 -> 脏房（中文注释）
        const currentStatus = room.room_status || '干净'
        const newStatus = currentStatus === '干净' ? '脏房' : '干净'

        console.log('状态切换:', { currentStatus, newStatus })

        // 直接切换，无需确认（中文注释）

        // 准备云函数参数
        const params = {
          action: 'updateRoomStatus',
          room_id: room.room_id,
          room_status: newStatus,
          operater_id: this.operaterInfo.operater_id,
        }

        console.log('调用云函数参数:', params)

        // 验证必要参数
        if (!params.room_id) {
          console.error('房间ID为空')
          uni.showToast({
            title: '房间ID为空',
            icon: 'none',
          })
          return
        }

        if (!params.operater_id) {
          console.error('操作员ID为空')
          uni.showToast({
            title: '操作员信息缺失',
            icon: 'none',
          })
          return
        }

        // 调用云函数更新房间状态（中文注释）
        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: params,
        })

        console.log('云函数返回结果:', result)

        if (result.result && result.result.code === 0) {
          // 更新本地数据（仅更新当前房间，避免整表刷新带来的闪烁，中文注释）
          this.$set(room, 'room_status', newStatus) // 使用$set确保深层对象的响应式更新（中文注释）
          console.log('本地数据已更新（局部刷新）:', room) // 调试日志（中文注释）

          // 局部刷新即可：不再调用整表重载，避免所有房间短暂变白（中文注释）
          // 可选：强制刷新视图，确保样式即时生效（中文注释）
          if (this.$forceUpdate) {
            this.$forceUpdate()
          } // 触发视图更新（中文注释）

          // 简短提示，快速切换（中文注释）
          uni.showToast({
            title: newStatus,
            icon: 'success',
            duration: 800,
          })
        } else {
          console.error('云函数返回错误:', result.result)
          const errorMessage = result.result?.message || '未知错误'
          console.error('错误详情:', errorMessage)

          uni.showToast({
            title: `切换失败: ${errorMessage}`,
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (error) {
        uni.hideLoading()
        console.error('切换房间状态失败:', error)
        console.error('错误堆栈:', error.stack)

        let errorMessage = '网络错误'
        if (error.message) {
          errorMessage = error.message
        } else if (error.errMsg) {
          errorMessage = error.errMsg
        }

        uni.showToast({
          title: `切换失败: ${errorMessage}`,
          icon: 'none',
          duration: 3000,
        })
      }
    },

    // 创建维修房订单
    async createMaintenanceOrder() {
      try {
        console.log('开始创建维修房订单，选中的房间:', this.selectedCells)

        // 验证选中的房间
        if (!this.selectedCells || this.selectedCells.length === 0) {
          uni.showToast({
            title: '请先选择要维修的房间',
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

        // 显示确认对话框
        const modalResult = await new Promise((resolve) => {
          uni.showModal({
            title: '创建维修房订单',
            content: `确定要为选中的${this.selectedCells.length}个房间创建维修房订单吗？\n\n维修房订单特点：\n• 客人姓名：维修房\n• 所有金额：0元\n• 房间状态：维修\n• 不能点击查看详情`,
            confirmText: '确定创建',
            cancelText: '取消',
            success: (res) => {
              resolve(res)
            },
            fail: (err) => {
              console.error('显示确认对话框失败:', err)
              resolve({ confirm: false })
            },
          })
        })

        if (!modalResult.confirm) {
          console.log('用户取消创建维修房订单')
          return
        }

        // 显示加载提示
        uni.showLoading({
          title: '正在创建维修房订单...',
        })

        // 🔍 调试：检查选中的房间是否有订单（中文注释）
        console.log('🔍 [维修房调试] 开始检查选中的房间...')
        const debugInfo = []
        this.selectedCells.forEach((cell) => {
          const dateObj = new Date(cell.date)
          const dateKey = this.formatLocalDateKey(dateObj)
          const mapKey = `${dateKey}-${cell.room_id}`
          const order = this.ordersMap.get(mapKey)

          const cellDebug = {
            房间ID: cell.room_id,
            日期: dateKey,
            有订单: !!order,
            订单ID: order ? order.ord_id : '-',
            订单状态: order ? order.ord_status : '-',
            房间状态: order ? order.room_status : '-',
            是否分房: order ? (order.is_assigned !== false ? '是' : '否') : '-',
            客人姓名: order ? order.tenant_name : '-',
          }
          debugInfo.push(cellDebug)

          if (order) {
            console.log(
              `🔍 [维修房] 房间 ${cell.room_id} 日期 ${dateKey} 有订单:`,
              {
                ord_id: order.ord_id,
                ord_status: order.ord_status,
                room_status: order.room_status,
                is_assigned: order.is_assigned,
                tenant_name: order.tenant_name,
                应该被排除:
                  order.is_assigned === false ||
                  order.ord_status === '已取消' ||
                  order.room_status === '已取消'
                    ? '是'
                    : '否',
              }
            )
          }
        })

        console.table(debugInfo)
        console.log('🔍 [维修房调试] 表格数据详情:', debugInfo)

        // 按房间ID分组选中的单元格
        const roomGroups = {}
        this.selectedCells.forEach((cell) => {
          if (!roomGroups[cell.room_id]) {
            roomGroups[cell.room_id] = {
              room_id: cell.room_id,
              dates: [],
            }
          }
          roomGroups[cell.room_id].dates.push(new Date(cell.date))
        })

        // 准备房间订单数据
        const roomOrders = Object.values(roomGroups).map((group) => {
          // 获取日期范围
          const minDate = new Date(Math.min(...group.dates))
          const maxDate = new Date(Math.max(...group.dates))
          maxDate.setDate(maxDate.getDate() + 1)

          // 设置入住时间
          const checkInTime = new Date(minDate)
          const [inHours, inMinutes] = this.checkInTime.split(':')
          checkInTime.setHours(parseInt(inHours), parseInt(inMinutes), 0, 0)

          // 设置退房时间
          const checkOutTime = new Date(maxDate)
          const [outHours, outMinutes] = this.checkOutTime.split(':')
          checkOutTime.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0)

          const roomOrder = {
            room_id: group.room_id,
            check_in_time: checkInTime.getTime(),
            check_in_time_str: this.formatDateTimeStr(checkInTime),
            check_out_time: checkOutTime.getTime(),
            check_out_time_str: this.formatDateTimeStr(checkOutTime),
            room_night_price: 0,
            daily_prices: '{}',
          }

          console.log('🔍 [维修房调试] 房间时间范围:', {
            room_id: group.room_id,
            选中日期数: group.dates.length,
            入住时间: roomOrder.check_in_time_str,
            退房时间: roomOrder.check_out_time_str,
          })

          return roomOrder
        })

        console.log('🚀 [前端] 准备创建维修房订单数据:', {
          hotel_id: this.hotelInfo.hotel_id,
          operater_id: this.operaterInfo.operater_id,
          roomOrders: roomOrders,
        })

        // 调用云函数创建维修房订单
        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'createMaintenanceOrder',
            hotel_id: this.hotelInfo.hotel_id,
            operater_id: this.operaterInfo.operater_id,
            roomOrders: roomOrders,
          },
        })

        console.log('🎯 [前端] 云函数返回结果:', result)

        uni.hideLoading()

        if (result.result && result.result.code === 0) {
          uni.showToast({
            title: '维修房订单创建成功',
            icon: 'success',
            duration: 2000,
          })

          // 清空缓存并重新加载数据
          this.ordersCache.clear()
          this.selectedCells = [] // 清空选中状态

          // 重新加载订单数据
          await this.loadOrderData()
        } else {
          // 输出后端返回的冲突详情，便于调试（中文注释）
          try {
            console.warn(
              '[Maintenance][Conflict] 后端返回:',
              JSON.stringify(result.result, null, 2)
            )
            if (
              result.result &&
              result.result.data &&
              result.result.data.conflict
            ) {
              console.table(result.result.data.conflict)
            }
          } catch (e) {}
          uni.showToast({
            title:
              (result.result && result.result.message) || '创建维修房订单失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (error) {
        uni.hideLoading()
        console.error('创建维修房订单失败:', error)
        uni.showToast({
          title: '创建维修房订单失败: ' + error.message,
          icon: 'none',
          duration: 3000,
        })
      }
    },

    // 取消维修房订单
    async cancelMaintenanceOrder() {
      try {
        console.log(
          '开始取消维修房订单，订单信息:',
          this.rightClickedMaintenanceOrder
        )

        // 验证维修房订单信息
        if (
          !this.rightClickedMaintenanceOrder ||
          !this.rightClickedMaintenanceOrder.ord_id
        ) {
          uni.showToast({
            title: '未找到维修房订单信息',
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

        // 显示确认对话框
        const modalResult = await new Promise((resolve) => {
          uni.showModal({
            title: '取消维修房订单',
            content: `确定要取消维修房订单吗？\n\n订单信息：\n• 客人姓名：${this.rightClickedMaintenanceOrder.tenant_name}\n• 订单ID：${this.rightClickedMaintenanceOrder.ord_id}\n\n取消后房间将变为空闲状态`,
            confirmText: '确定取消',
            cancelText: '保留订单',
            confirmColor: '#e74c3c',
            success: (res) => {
              resolve(res)
            },
            fail: (err) => {
              console.error('显示确认对话框失败:', err)
              resolve({ confirm: false })
            },
          })
        })

        if (!modalResult.confirm) {
          console.log('用户取消了取消维修房订单操作')
          return
        }

        // 显示加载提示
        uni.showLoading({
          title: '正在取消维修房订单...',
        })

        // 调用云函数取消维修房订单
        const result = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'cancelMaintenanceOrder',
            ord_id: this.rightClickedMaintenanceOrder.ord_id,
            hotel_id: this.hotelInfo.hotel_id,
            operater_id: this.operaterInfo.operater_id,
          },
        })

        console.log('取消维修房订单云函数返回结果:', result)

        uni.hideLoading()

        if (result.result && result.result.code === 0) {
          uni.showToast({
            title: '维修房订单已取消',
            icon: 'success',
            duration: 2000,
          })

          // 清空缓存并重新加载数据
          this.ordersCache.clear()
          this.selectedCells = [] // 清空选中状态
          this.rightClickedMaintenanceOrder = null // 清空右键点击的维修房订单

          // 重新加载订单数据
          await this.loadOrderData()
        } else {
          uni.showToast({
            title:
              (result.result && result.result.message) || '取消维修房订单失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (error) {
        uni.hideLoading()
        console.error('取消维修房订单失败:', error)
        uni.showToast({
          title: '取消维修房订单失败: ' + error.message,
          icon: 'none',
          duration: 3000,
        })
      }
    },
    // 切换使用向导显示状态（中文注释）
    toggleGuide() {
      this.showGuide = !this.showGuide
      if (this.showGuide) {
        // 启动引导时，初始化状态（中文注释）
        this.startGuide()
      } else {
        // 关闭引导时，重置状态（中文注释）
        this.resetGuide()
      }
    },
    // 关闭引导（中文注释）
    closeGuide() {
      this.showGuide = false
      this.resetGuide()
    },
    // 启动引导（中文注释）
    startGuide() {
      // 重置引导状态（中文注释）
      this.guideStep = 0
      this.guideTarget = ''
      this.guideEmptyCell = null
      
      // 查找第一个空白单元格（中文注释）
      this.$nextTick(() => {
        this.findFirstEmptyCell()
      })
    },
    // 重置引导状态（中文注释）
    resetGuide() {
      this.guideStep = 0
      this.guideTarget = ''
      this.guideEmptyCell = null
    },
    // 查找第一个空白单元格（中文注释）
    findFirstEmptyCell() {
      for (let typeIndex = 0; typeIndex < this.roomTypes.length; typeIndex++) {
        const type = this.roomTypes[typeIndex]
        for (let roomIndex = 0; roomIndex < type.rooms.length; roomIndex++) {
          const room = type.rooms[roomIndex]
          for (let dateIndex = 0; dateIndex < this.dateList.length; dateIndex++) {
            const date = this.dateList[dateIndex]
            if (this.shouldRenderCell(room, date) && this.getCellClass(room, date) === 'empty') {
              // 找到第一个空白单元格（中文注释）
              this.guideEmptyCell = { room, date }
              // 开始第一步引导（中文注释）
              this.guideStep = 1
              this.guideTarget = '.guide-target-cell'
              return
            }
          }
        }
      }
      // 如果找不到空白单元格，提示用户（中文注释）
      uni.showToast({
        title: '当前没有空白单元格',
        icon: 'none',
        duration: 2000,
      })
      this.showGuide = false
    },
    // 判断是否是引导目标单元格（中文注释）
    isGuideTargetCell(room, date) {
      if (this.guideEmptyCell && 
          this.guideEmptyCell.room.room_id === room.room_id &&
          this.guideEmptyCell.date.getTime() === date.date.getTime()) {
        return true
      }
      return false
    },
  },
  mounted() {
    this.$nextTick(() => {
      // 获取表体元素
      let tableBody =
        this.$refs && this.$refs.tableBody ? this.$refs.tableBody : null
      // 兼容组件实例场景（$el）
      if (tableBody && tableBody.$el) tableBody = tableBody.$el
      // 兜底：直接查询
      if (!tableBody) tableBody = document.querySelector('.table-body')

      if (tableBody && tableBody.style) {
        // 强制重新计算布局，确保滚动条显示
        tableBody.style.overflow = 'hidden'
        setTimeout(() => {
          tableBody.style.overflowX = 'scroll'
          tableBody.style.overflowY = 'scroll'

          // 添加一些微小的滚动以触发滚动条显示
          tableBody.scrollLeft = 1
          tableBody.scrollTop = 1
        }, 100)
      }
    })
  },
  watch: {
    selectedCells: {
      handler(newVal) {
        this.showRoomPicker = []
      },
      deep: true,
    },
    // 监听查看订单弹窗显示：一旦显示则隐藏订单缩略层（中文注释）
    showViewOrderModal(val) {
      if (val) {
        this.hideOrderTooltipOverlay()
      }
    },
    // 监听编辑订单弹窗显示：一旦显示则隐藏订单缩略层（中文注释）
    showEditOrderModal(val) {
      if (val) {
        this.hideOrderTooltipOverlay()
      }
    },
    // 监听办理入住/退房弹窗显示：一旦显示则隐藏订单缩略层（中文注释）
    showBookingOrderModal(val) {
      if (val) {
        this.hideOrderTooltipOverlay()
      }
    },
  },
}
</script>

<style lang="scss">
.container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.nav-header {
  height: 48px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e1e5e9;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  .left {
    display: flex;
    align-items: center;

    .hotel-name {
      width: 300px;
      font-size: 15px;
      font-weight: 600;
      color: #2c3e50;
      margin-right: 24px;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .tabs {
      display: flex;
      align-items: center;

      .tab-item {
        padding: 0 16px;
        height: 48px;
        line-height: 48px;
        font-size: 13px;
        color: #5a6c7d;
        cursor: pointer;
        position: relative;
        transition: all 0.3s ease;
        border-radius: 4px 4px 0 0;

        &:hover {
          color: #3498db;
          background: rgba(52, 152, 219, 0.05);
        }

        &.active {
          color: #2980b9;
          font-weight: 500;
          background: linear-gradient(180deg, #ecf0f1 0%, #ffffff 100%);

          &:after {
            content: '';
            position: absolute;
            top: 0;
            left: 20%;
            width: 60%;
            height: 3px;
            background: linear-gradient(90deg, #3498db 0%, #2980b9 100%);
            border-radius: 0 0 2px 2px;
            box-shadow: 0 1px 3px rgba(52, 152, 219, 0.3);
          }
        }
      }
    }
  }

  .right {
    display: flex;
    align-items: center;

    .time-settings {
      display: flex;
      align-items: center;
      margin-right: 10px;
      padding: 4px 8px;
      background: rgba(236, 240, 241, 0.6);
      border-radius: 4px;
      border: 1px solid #d5dbdb;

      .time-label {
        font-size: 13px;
        color: #5a6c7d;
        margin-right: 4px;
      }

      .time-value {
        font-size: 13px;
        color: #2980b9;
        font-weight: 500;
        margin-right: 8px;
      }

      .time-divider {
        color: #bdc3c7;
        margin: 0 8px;
      }
    }

    .divider {
      margin: 0 10px;
      color: #bdc3c7;
    }

    .operator-name {
      font-size: 13px;
      color: #34495e;
      font-weight: 500;
    }

    .logout-btn {
      padding: 6px 14px;
      font-size: 13px;
      color: #5a6c7d;
      background: linear-gradient(180deg, #ffffff 0%, #ecf0f1 100%);
      border: 1px solid #bdc3c7;
      border-radius: 4px;
      transition: all 0.2s ease;
      cursor: pointer;

      &:hover {
        color: #e74c3c;
        background: linear-gradient(180deg, #fdedec 0%, #fadbd8 100%);
        border-color: #e74c3c;
        box-shadow: 0 2px 4px rgba(231, 76, 60, 0.15);
      }
    }
  }
}

/* 覆盖优先级：在文件末尾追加高特异性规则，让"欠"徽标更接近设计稿（中文注释） */
.status-columns .status-cell .order-info .order-badges .arrears-badge {
  font-size: 9px; /* 缩小字号，减少占位（中文注释） */
  padding: 0 3px; /* 缩小内边距，留出更多行高（中文注释） */
  background: linear-gradient(
    135deg,
    #ff6b6b 0%,
    #d32f2f 100%
  ); /* 保持醒目但更小（中文注释） */
  border-radius: 8px; /* 略小圆角（中文注释） */
  color: #ffffff; /* 白字（中文注释） */
  border: 1px solid rgba(255, 255, 255, 0.4); /* 边框略柔和（中文注释） */
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.15); /* 降低阴影，减轻视觉体积（中文注释） */
  line-height: 1.1; /* 降低行高，压缩整体高度（中文注释） */
}

/* 取消分房"多"字标记样式（中文注释） */
.status-columns .status-cell .order-info .order-badges .unassign-flag {
  font-size: 12px;
  padding: 0 4px;
  color: rgba(0, 0, 0, 0.6);
  background: rgba(255, 255, 255, 0.35);
  border: 1px dashed rgba(0, 0, 0, 0.25);
  border-radius: 3px;
}

/* 将"多"字标定位到格子右上角（中文注释） */
.status-cell .unassign-flag {
  position: absolute;
  top: 2px;
  right: 2px;
  z-index: 5; /* 高于订单信息/今日覆盖层（中文注释） */
  color: #3498db;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(52, 152, 219, 0.35);
  border-radius: 3px;
  padding: 0 4px;
  line-height: 1.2;
  pointer-events: none; /* 不阻挡事件（中文注释） */
}

.main-content {
  flex: 1;
  overflow: hidden;

  .content-wrapper {
    height: 100%;
    width: 100%;
    overflow: hidden;
    padding-bottom: 8px;
  }

  .unified-table {
    height: 100%;
    width: auto;
    min-width: 100%;
    display: flex;
    flex-direction: column;
    overflow: visible;
    position: relative;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 8px 8px 0 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    margin: 8px;

    .table-content {
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: visible;

      .table-body {
        flex: 1;
        overflow-x: scroll !important;
        overflow-y: scroll !important;
        position: relative;
        padding-bottom: 10px;

        scrollbar-width: auto;
        scrollbar-color: #85a5cc #f0f3f7;

        &::-webkit-scrollbar {
          height: 12px;
          width: 12px;
          display: block !important;
        }

        &::-webkit-scrollbar-thumb {
          background: linear-gradient(45deg, #85a5cc 0%, #7fb3d3 100%);
          border-radius: 6px;
          border: 2px solid #f0f3f7;
          min-height: 30px;
          min-width: 30px;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);

          &:hover {
            background: linear-gradient(45deg, #5dade2 0%, #3498db 100%);
          }
        }

        &::-webkit-scrollbar-track {
          background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%);
          border-radius: 6px;
          border: 1px solid #e8ecef;
        }

        &::-webkit-scrollbar-corner {
          background: #f8f9fa;
        }

        .header-row {
          height: 96px;
          border-bottom: 2px solid #d5dbdb;
          background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
          position: sticky;
          top: 0;
          z-index: 20;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

          .fixed-columns {
            display: flex;
            flex-shrink: 0;
            width: 205px !important;
            border-right: 2px solid #d5dbdb;
            background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
            position: sticky;
            left: 0;
            z-index: 5;

            .date-selector {
              height: 100%;
              display: flex;
              flex-direction: column;
              background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
              padding-top: 0px;
              margin-left: 14px;
              width: 260px;
              border-radius: 6px;
              border: 1px solid #e8ecef;

              .date-picker {
                flex: 2;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 0 12px;
                cursor: pointer;
                border-bottom: 1px solid #e8ecef;
                position: relative;
                border-radius: 6px 6px 0 0;

                .calendar-text {
                  font-size: 14px;
                  color: #2c3e50;
                  font-weight: 500;
                }

                .calendar-icon {
                  font-size: 12px;
                  color: #7f8c8d;
                  margin-left: 4px;
                  transition: transform 0.2s ease;
                }

                &:hover {
                  background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
                  .calendar-text,
                  .calendar-icon {
                    color: #2980b9;
                  }
                  .calendar-icon {
                    transform: rotate(180deg);
                  }
                }

                .calendar-dropdown {
                  position: absolute;
                  top: 100%;
                  left: 0;
                  width: 280px;
                  background: #ffffff;
                  border: 1px solid #d5dbdb;
                  border-radius: 6px;
                  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                  z-index: 10100 !important; /* 提升到最高层级，确保不被遮挡 */
                  padding: 12px;

                  .calendar-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 12px;

                    .prev-month,
                    .next-month {
                      padding: 6px 10px;
                      font-size: 12px;
                      color: #5a6c7d;
                      cursor: pointer;
                      border: 1px solid #d5dbdb;
                      border-radius: 4px;
                      background: linear-gradient(
                        180deg,
                        #ffffff 0%,
                        #f8f9fa 100%
                      );
                      transition: all 0.2s ease;

                      &:hover {
                        color: #2980b9;
                        border-color: #3498db;
                        background: linear-gradient(
                          180deg,
                          #ebf3fd 0%,
                          #d6eaf8 100%
                        );
                        transform: scale(1.05);
                      }
                    }

                    .current-month {
                      font-size: 14px;
                      font-weight: 600;
                      color: #2c3e50;
                    }
                  }

                  .weekdays {
                    display: grid;
                    grid-template-columns: repeat(7, 1fr);
                    margin-bottom: 8px;

                    text {
                      font-size: 12px;
                      color: #7f8c8d;
                      text-align: center;
                      padding: 6px 0;
                      font-weight: 500;
                    }
                  }

                  .days {
                    display: grid;
                    grid-template-columns: repeat(7, 1fr);
                    gap: 2px;

                    .day {
                      font-size: 13px;
                      color: #2c3e50;
                      text-align: center;
                      padding: 8px 0;
                      cursor: pointer;
                      border-radius: 4px;
                      transition: all 0.2s ease;

                      &.other {
                        color: #bdc3c7;
                      }

                      &.today {
                        color: #2980b9;
                        font-weight: 600;
                        background: rgba(52, 152, 219, 0.1);
                      }

                      &.selected {
                        background: linear-gradient(
                          135deg,
                          #3498db 0%,
                          #2980b9 100%
                        );
                        color: #ffffff;
                        box-shadow: 0 2px 4px rgba(52, 152, 219, 0.3);
                      }

                      &:hover:not(.selected) {
                        background: linear-gradient(
                          180deg,
                          #ebf3fd 0%,
                          #d6eaf8 100%
                        );
                        transform: scale(1.1);
                      }
                    }
                  }
                }
              }

              .nav-buttons {
                height: 36px;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                padding: 0 12px;
                background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%);
                border-radius: 0 0 6px 6px;

                .nav-btn {
                  padding: 0 14px;
                  height: 28px;
                  line-height: 26px;
                  font-size: 12px;
                  color: #5a6c7d;
                  cursor: pointer;
                  border: 1px solid #d5dbdb;
                  border-radius: 4px;
                  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
                  margin: 0;
                  transition: all 0.2s ease;
                  font-weight: 500;

                  &:hover {
                    color: #2980b9;
                    border-color: #3498db;
                    background: linear-gradient(
                      180deg,
                      #ebf3fd 0%,
                      #d6eaf8 100%
                    );
                    transform: translateY(-1px);
                    box-shadow: 0 2px 4px rgba(52, 152, 219, 0.2);
                  }
                }
              }
            }
          }

          .status-columns {
            display: flex;
            min-width: 2340px; // 26天 × 90px = 2340px（中文注释）
            width: 2340px; // 26天 × 90px = 2340px（中文注释）
            flex-shrink: 0;
            overflow-x: visible;

            // 日期列样式（表头行）
            .date-column {
              text-align: center;
              padding: 8px 2px;
              display: flex;
              flex-direction: column;
              justify-content: center;
              width: 90px;
              flex: none;
              box-sizing: border-box;
              transition: background-color 0.2s ease;

              &:hover {
                background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
              }

              &.today {
                background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);

                .day,
                .week,
                .month {
                  color: #ffffff;
                  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
                }
              }

              .day {
                font-size: 14px;
                font-weight: 600;
                line-height: 1.4;
                color: #2c3e50;
              }

              .week {
                font-size: 12px;
                color: #7f8c8d;
                line-height: 1.4;
                margin-top: 2px;
                font-weight: 500;
              }

              .month {
                font-size: 12px;
                color: #5a6c7d;
                line-height: 1.4;
                margin-top: 2px;
                font-weight: 500;
              }
            }

            // 状态单元格样式（房间行）
            .status-cell {
              width: 90px;
              flex: none;
              box-sizing: border-box;

              &.today {
                // 当天列淡色底（中文注释）
                background: rgba(52, 152, 219, 0.06);
              }
              border-right: 1px solid #e8ecef;
              padding: 4px;
              cursor: pointer;
              position: relative;
              z-index: 2; /* 确保格子内容在today叠加层之上（中文注释） */
              transition: background-color 0.2s ease;

              // 合并单元格样式
              &[style*='width'] {
                flex: none;
                min-width: 90px;
                border-right: 1px solid rgba(255, 255, 255, 0.3);

                // 移除内部边框
                &:not(:last-child) {
                  border-right: none;
                }

                // 合并单元格的圆角样式
                &.connected-start {
                  border-radius: 6px 0 0 6px;
                }

                &.connected-end {
                  border-radius: 0 6px 6px 0;
                }

                &.connected-middle {
                  border-radius: 0;
                }
              }

              &.empty {
                background: linear-gradient(
                  135deg,
                  #ffffff 0%,
                  #f8f9fa 100%
                ) !important;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #ebf3fd 0%,
                    #d6eaf8 100%
                  ) !important;
                }
              }

              &.reserved {
                background: linear-gradient(
                  135deg,
                  #58d68d 0%,
                  #27ae60 100%
                ) !important;
                color: #ffffff;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #2ecc71 0%,
                    #229954 100%
                  ) !important;
                }
              }

              &.occupied {
                background: linear-gradient(
                  135deg,
                  #ffb6c1 0%,
                  #ff9fac 100%
                ) !important;
                color: #ffffff;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #ff9fac 0%,
                    #f08080 100%
                  ) !important;
                }
              }

              &.checkout {
                background: linear-gradient(
                  135deg,
                  #87ceeb 0%,
                  #5f9ea0 100%
                ) !important;
                color: #ffffff;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #5f9ea0 0%,
                    #4682b4 100%
                  ) !important;
                }
              }

              &.maintenance {
                background: linear-gradient(
                  135deg,
                  #e0e0e0 0%,
                  #bdbdbd 100%
                ) !important;
                color: #424242;
                border: 1px solid #9e9e9e;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #d5d5d5 0%,
                    #a8a8a8 100%
                  ) !important;
                }

                .order-info {
                  .guest-name {
                    font-weight: 600;
                    color: #424242;
                    text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
                  }

                  .order-source {
                    opacity: 0.8;
                    font-weight: 500;
                    color: #616161;
                  }
                }
              }

              &.dragging {
                opacity: 0.7;
                border: 2px dashed #3498db;
                background: rgba(52, 152, 219, 0.1);
                transform: rotate(2deg);
              }

              &.selected {
                background: linear-gradient(
                  135deg,
                  rgba(52, 152, 219, 0.2) 0%,
                  rgba(41, 128, 185, 0.3) 100%
                ) !important;
                border: 2px solid #3498db;
                box-shadow: 0 0 8px rgba(52, 152, 219, 0.4);

                .check-mark {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  font-size: 24px;
                  color: #2980b9;
                  font-weight: bold;
                  pointer-events: none;
                  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
                }
              }

              .order-info {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: center;
                height: 100%;
                font-size: 12px;
                padding-left: 8px;
                padding-right: 4px;
                overflow: hidden;
                position: relative;
                z-index: 2; /* 提升信息层级，避免被today或背景覆盖（中文注释） */

                .guest-name {
                  font-weight: 600;
                  margin-bottom: 2px;
                  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
                  text-align: left;
                  width: 100%;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  max-width: 100%;
                }

                .order-source {
                  font-size: 11px;
                  opacity: 0.9;
                  font-weight: 500;
                  margin-bottom: 2px;
                  text-align: left;
                  width: 100%;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  max-width: 100%;
                }

                .order-badges {
                  display: flex;
                  align-items: center;
                  justify-content: flex-start;
                  gap: 4px;
                  margin-top: 2px;
                  width: 100%;

                  .order-label {
                    font-size: 14px;
                    line-height: 1;
                    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
                  }

                  .pay-type-badge {
                    font-size: 10px;
                    font-weight: 600;
                    color: #ffffff;
                    background: rgba(0, 0, 0, 0.3);
                    padding: 1px 4px;
                    border-radius: 2px;
                    line-height: 1.2;
                    text-shadow: none;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                  }

                  /* 欠款徽标样式（中文注释） */
                  .arrears-badge {
                    font-size: 10px;
                    font-weight: 700;
                    color: #ffffff;
                    background: #e74c3c;
                    padding: 1px 4px;
                    border-radius: 3px;
                    line-height: 1.2;
                    border: 1px solid rgba(255, 255, 255, 0.4);
                    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
                  }
                }
              }
            }
          }
        }

        .table-row {
          display: flex;
          height: 64px;
          border-bottom: 1px solid #e8ecef;
          transition: background-color 0.2s ease;

          &:hover {
            background: rgba(235, 243, 253, 0.3);
          }

          .fixed-columns {
            display: flex;
            flex-shrink: 0;
            width: 200px;
            border-right: 1px solid #e8ecef;
            background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%);
            position: sticky;
            left: 0;
            z-index: 5;

            .room-info {
              display: flex;
              width: 100%;

              .type-name-container {
                width: 44px;
                min-width: 44px;
                flex: none;
                position: sticky;
                left: 0;
                z-index: 15;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: #f8f9fa;
                border-right: 1px solid #e8ecef;

                .type-name {
                  writing-mode: vertical-rl;
                  text-orientation: upright;
                  text-align: center;
                  font-size: 13px;
                  width: calc(100% - 4px);
                  padding: 0 2px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  letter-spacing: 2px;
                  font-weight: 600;
                  color: #2c3e50;
                }
              }

              .room-number-container {
                width: 160px;
                min-width: 160px;
                flex: none;
                position: sticky;
                left: 44px;
                z-index: 10;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                background-color: #ffffff;
                border-right: 1px solid #e8ecef;
                cursor: pointer;
                transition: all 0.2s ease;

                /* 干净状态底色（中文注释） */
                &.room-clean {
                  background-color: #eafaf1 !important;
                  border-right: 2px solid #27ae60 !important;

                  &:hover {
                    background-color: #d5f5e3 !important;
                  }
                }

                /* 脏房状态底色（中文注释） */
                &.room-dirty {
                  background-color: #fdf2f2 !important;
                  border-right: 2px solid #e74c3c !important;

                  &:hover {
                    background-color: #fadbd8 !important;
                  }
                }

                /* 默认悬停效果，仅用于无状态的房间（中文注释） */
                &:not(.room-clean):not(.room-dirty):hover {
                  background-color: #e8f4fd;
                }

                &:active {
                  background-color: #d6eaf8;
                }

                .room-number {
                  font-size: 14px;
                  color: #2c3e50;
                  font-weight: 600;
                }

                .room-status {
                  font-size: 10px;
                  padding: 2px 8px;
                  border-radius: 10px;
                  margin-top: 2px;
                  font-weight: 500;
                  display: block;

                  /* 干净状态标签（中文注释） */
                  &.clean {
                    background-color: #27ae60;
                    color: white;
                  }

                  /* 脏房状态标签（中文注释） */
                  &.dirty {
                    background-color: #e74c3c;
                    color: white;
                  }

                  /* 已入住状态（中文注释） */
                  &.occupied {
                    background-color: #3498db;
                    color: white;
                  }

                  /* 维修中状态（中文注释） */
                  &.maintenance {
                    background: linear-gradient(
                      135deg,
                      #95a5a6 0%,
                      #7f8c8d 100%
                    );
                    color: white;
                  }
                }
              }
            }
          }

          .status-columns {
            display: flex;
            min-width: 2340px; // 26天 × 90px = 2340px（中文注释）
            width: 2340px; // 26天 × 90px = 2340px（中文注释）
            flex-shrink: 0;
            overflow-x: visible;

            .status-cell {
              width: 90px;
              flex: none;
              box-sizing: border-box;

              &.today {
                // 当天列淡色底（中文注释）
                background: rgba(52, 152, 219, 0.06);
              }
              border-right: 1px solid #e8ecef;
              padding: 4px;
              cursor: pointer;
              position: relative;
              z-index: 2;
              transition: background-color 0.2s ease;

              // 合并单元格样式
              &[style*='width'] {
                flex: none;
                min-width: 90px;
                border-right: 1px solid rgba(255, 255, 255, 0.3);

                // 移除内部边框
                &:not(:last-child) {
                  border-right: none;
                }
              }

              &.empty {
                background: linear-gradient(
                  135deg,
                  #ffffff 0%,
                  #f8f9fa 100%
                ) !important;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #ebf3fd 0%,
                    #d6eaf8 100%
                  ) !important;
                }
              }

              &.reserved {
                background: linear-gradient(
                  135deg,
                  #58d68d 0%,
                  #27ae60 100%
                ) !important;
                color: #ffffff;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #2ecc71 0%,
                    #229954 100%
                  ) !important;
                }
              }

              &.occupied {
                background: linear-gradient(
                  135deg,
                  #ffb6c1 0%,
                  #ff9fac 100%
                ) !important;
                color: #ffffff;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #ff9fac 0%,
                    #f08080 100%
                  ) !important;
                }
              }

              &.checkout {
                background: linear-gradient(
                  135deg,
                  #87ceeb 0%,
                  #5f9ea0 100%
                ) !important;
                color: #ffffff;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #5f9ea0 0%,
                    #4682b4 100%
                  ) !important;
                }
              }

              &.maintenance {
                background: linear-gradient(
                  135deg,
                  #e0e0e0 0%,
                  #bdbdbd 100%
                ) !important;
                color: #424242;
                border: 1px solid #9e9e9e;

                &:hover {
                  background: linear-gradient(
                    135deg,
                    #d5d5d5 0%,
                    #a8a8a8 100%
                  ) !important;
                }

                .order-info {
                  .guest-name {
                    font-weight: 600;
                    color: #424242;
                    text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
                  }

                  .order-source {
                    opacity: 0.8;
                    font-weight: 500;
                    color: #616161;
                  }
                }
              }

              &.dragging {
                opacity: 0.7;
                border: 2px dashed #3498db;
                background: rgba(52, 152, 219, 0.1);
                transform: rotate(2deg);
              }

              &.selected {
                background: linear-gradient(
                  135deg,
                  rgba(52, 152, 219, 0.2) 0%,
                  rgba(41, 128, 185, 0.3) 100%
                ) !important;
                border: 2px solid #3498db;
                box-shadow: 0 0 8px rgba(52, 152, 219, 0.4);

                .check-mark {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  font-size: 24px;
                  color: #2980b9;
                  font-weight: bold;
                  pointer-events: none;
                  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
                }
              }

              .order-info {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: center;
                height: 100%;
                font-size: 12px;
                padding-left: 8px;
                padding-right: 4px;
                overflow: hidden;
                position: relative;
                z-index: 2;

                .guest-name {
                  font-weight: 600;
                  margin-bottom: 2px;
                  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
                  text-align: left;
                  width: 100%;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  max-width: 100%;
                }

                .order-source {
                  font-size: 11px;
                  opacity: 0.9;
                  font-weight: 500;
                  margin-bottom: 2px;
                  text-align: left;
                  width: 100%;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  max-width: 100%;
                }

                .order-badges {
                  display: flex;
                  align-items: center;
                  justify-content: flex-start;
                  gap: 4px;
                  margin-top: 2px;
                  width: 100%;

                  .order-label {
                    font-size: 14px;
                    line-height: 1;
                    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
                  }

                  .pay-type-badge {
                    font-size: 10px;
                    font-weight: 600;
                    color: #ffffff;
                    background: rgba(0, 0, 0, 0.3);
                    padding: 1px 4px;
                    border-radius: 2px;
                    line-height: 1.2;
                    text-shadow: none;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

.order-detail {
  width: 360px;
  height: 100vh;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  display: flex;
  flex-direction: column;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);

  .detail-header {
    padding: 12px;
    border-bottom: 1px solid #e8ecef;
    background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);

    .title {
      font-size: 14px;
      font-weight: 600;
      color: #2c3e50;
    }

    .close {
      font-size: 16px;
      color: #7f8c8d;
      cursor: pointer;

      &:hover {
        color: #e74c3c;
      }
    }
  }

  .detail-content {
    padding: 12px;
    font-size: 13px;

    .detail-item {
      margin-bottom: 12px;
      padding: 8px;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 4px;
      border: 1px solid #e8ecef;

      .label {
        color: #5a6c7d;
        margin-right: 8px;
        font-weight: 500;
      }

      .value {
        color: #2c3e50;
        font-weight: 500;
      }
    }
  }

  .detail-actions {
    padding: 12px;
    border-top: 1px solid #e8ecef;
    background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%);

    .action-btn {
      width: 100%;
      height: 32px;
      margin-bottom: 8px;
      font-size: 13px;
      border-radius: 4px;
      font-weight: 500;
      transition: all 0.2s ease;

      &:last-child {
        margin-bottom: 0;
      }

      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
      }
    }
  }
}

.type-container {
  display: flex;
  position: relative;
  min-width: 2184px;
  border-bottom: 1px solid #e8ecef;
  margin-bottom: 2px; /* 添加少量间距 */

  .type-name-container {
    width: 44px;
    min-width: 44px;
    flex: none;
    position: sticky;
    left: 0;
    z-index: 15;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f8f9fa;
    border-right: 1px solid #e8ecef;

    .type-name {
      writing-mode: vertical-rl;
      text-orientation: upright;
      text-align: center;
      font-size: 13px;
      width: calc(100% - 4px);
      padding: 0 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      letter-spacing: 2px;
      font-weight: 600;
      color: #2c3e50;
    }
  }

  .rooms-container {
    flex: 1;
    display: flex;
    flex-direction: column;

    .table-row {
      height: 64px;
      display: flex;
      border-bottom: 1px solid #f0f0f0;

      .room-number-container {
        width: 160px;
        min-width: 160px;
        flex: none;
        position: sticky;
        left: 44px;
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: #ffffff;
        border-right: 1px solid #e8ecef;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background-color: #e8f4fd;
        }

        &:active {
          background-color: #d6eaf8;
        }

        .room-number {
          font-size: 14px;
          color: #2c3e50;
          font-weight: 600;
        }

        .room-status {
          font-size: 10px;
          padding: 2px 8px;
          border-radius: 10px;
          margin-top: 2px;
          font-weight: 500;
          display: block;

          &.status-clean {
            background-color: #27ae60;
            color: white;
          }

          &.status-dirty {
            background-color: #e74c3c;
            color: white;
          }
        }
      }

      .status-columns {
        display: flex;
        min-width: 2340px; // 26天 × 90px = 2340px（中文注释）
        width: 2340px; // 26天 × 90px = 2340px（中文注释）
        flex-shrink: 0;
        margin-left: 0;
      }
    }
  }
}

.type-container {
  &.odd-group {
    .type-name-container {
      background-color: #f8f9fa;
      border-left: 3px solid #3498db;
      .type-name {
        color: #2c3e50;
        font-weight: 600;
        letter-spacing: 2px;
      }
    }

    // 为奇数组房型的房间行添加背景色
    .rooms-container .table-row {
      background-color: rgba(248, 249, 250, 0.5);

      &:hover {
        background-color: rgba(52, 152, 219, 0.02);
      }

      .room-number-container {
        background-color: #ffffff;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background-color: #e8f4fd;
        }

        &:active {
          background-color: #d6eaf8;
        }
      }
    }
  }

  &.even-group {
    .type-name-container {
      background-color: #f8f9fa;
      border-left: 3px solid #2980b9;
      .type-name {
        color: #2c3e50;
        font-weight: 600;
        letter-spacing: 2px;
      }
    }

    // 为偶数组房型的房间行添加背景色
    .rooms-container .table-row {
      background-color: rgba(248, 249, 250, 0.3);

      &:hover {
        background-color: rgba(52, 152, 219, 0.02);
      }

      .room-number-container {
        background-color: #ffffff;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background-color: #e8f4fd;
        }

        &:active {
          background-color: #d6eaf8;
        }
      }
    }
  }
}

.rooms-container {
  position: relative;

  .loading-mask {
    position: absolute;
    top: 0;
    bottom: 0;
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(248, 249, 250, 0.95) 100%
    );
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    backdrop-filter: blur(2px);

    &.room-loading {
      left: 0;
      width: 204px;
      border-right: 1px solid #e8ecef;
    }

    &.order-loading {
      left: 204px;
      right: 0;
    }

    .loading-text {
      font-size: 13px;
      color: #5a6c7d;
      background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #d5dbdb;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      font-weight: 500;
    }
  }
}

.context-menu {
  position: fixed;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  z-index: 6000; /* 右键菜单层级：6000-6999 范围 */
  min-width: 120px;
  padding: 6px 0;
  transform: translate(0, -50%);

  .menu-item {
    padding: 10px 16px;
    font-size: 13px;
    color: #2c3e50;
    line-height: 1.5;
    cursor: pointer;
    transition: all 0.2s ease;
    font-weight: 500;

    &:hover {
      background: linear-gradient(90deg, #ebf3fd 0%, #d6eaf8 100%);
      color: #2980b9;
    }
  }
}

.status-cell {
  position: relative;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1;
    pointer-events: none; // 关键：避免覆盖层拦截点击/右键事件（中文注释）
  }

  /* today overlay to ensure visible tint above inline background (中文注释) */
  &.today::before {
    content: ''; /* 空内容，占位（中文注释） */
    position: absolute; /* 绝对定位，覆盖整个单元格（中文注释） */
    top: 0; /* 顶部对齐（中文注释） */
    right: 0; /* 右侧对齐（中文注释） */
    bottom: 0; /* 底部对齐（中文注释） */
    left: 0; /* 左侧对齐（中文注释） */
    background: rgba(52, 152, 219, 0.08); /* 淡蓝色覆盖（中文注释） */
    pointer-events: none; /* 不拦截事件（中文注释） */
    z-index: 1; /* 覆盖在背景之上（中文注释） */
  }
}

/* 恢复正常层级：保持可点，但不越权（中文注释） */
.status-cell {
  position: relative;
  z-index: 2;
  pointer-events: auto;
}
.status-cell.merged {
  z-index: 2;
  pointer-events: auto;
}

/* 拖拽与预览样式（中文注释） */
.status-cell.dragging {
  opacity: 0.8;
  border: 2px dashed #3498db;
  background: rgba(52, 152, 219, 0.08);
}
.status-cell.drop-preview {
  outline: 2px dashed rgba(41, 128, 185, 0.6); /* 虚线轮廓，突出可放置区域（中文注释） */
  outline-offset: -2px; /* 向内偏移，避免撑破布局（中文注释） */
  box-shadow: inset 0 0 0 2px rgba(41, 128, 185, 0.25); /* 内阴影增加层次（中文注释） */
  background: rgba(
    41,
    128,
    185,
    0.12
  ) !important; /* 淡淡蓝色透明底，与空闲区区分（中文注释） */
}

.datetime-picker {
  position: relative;
  width: 100%;

  :deep(.uni-datetime-picker) {
    width: 100%;
  }

  :deep(.uni-datetime-picker-timebox) {
    width: 100%;
    height: 36px;
    line-height: 36px;
    padding: 0 30px 0 12px;
    border: 1px solid #d5dbdb;
    border-radius: 4px;
    font-size: 14px;
    background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
    color: #2c3e50;
  }

  .picker-value {
    width: 100%;
    height: 36px;
    line-height: 36px;
    padding: 0 30px 0 12px;
    border: 1px solid #d5dbdb;
    border-radius: 4px;
    font-size: 14px;
    background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
    color: #2c3e50;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .picker-arrow {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 12px;
    color: #7f8c8d;
    pointer-events: none;
  }

  &:hover {
    .picker-value,
    :deep(.uni-datetime-picker-timebox) {
      border-color: #3498db;
      background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
    }
  }
}

::v-deep .uni-popup {
  z-index: 10000 !important; /* 统一提升到最高层级 */

  .uni-popup__mask {
    background-color: rgba(44, 62, 80, 0.4);
    backdrop-filter: blur(3px);
    z-index: 10000 !important; /* 遮罩层同级 */
  }

  .uni-popup__wrapper {
    position: fixed;
    z-index: 10001 !important; /* 弹窗内容层级更高 */
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
  }
}

// OCR 预览弹窗特殊样式 - 最高层级
::v-deep .ocr-preview-popup {
  z-index: 10002 !important; /* OCR 弹窗更高层级 */

  .uni-popup__mask {
    z-index: 10002 !important;
  }

  .uni-popup__wrapper {
    z-index: 10003 !important;
  }
}

.room-orders-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;

  .section-title {
    font-size: 14px;
    color: #5a6c7d;
    font-weight: 500;
  }

  .add-room-btn {
    padding: 8px 14px;
    font-size: 13px;
    color: #2980b9;
    border: 1px solid #3498db;
    border-radius: 4px;
    background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%);
    cursor: pointer;
    transition: all 0.2s ease;
    font-weight: 500;

    &:hover {
      background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(52, 152, 219, 0.2);
    }
  }
}

.room-orders {
  background: linear-gradient(135deg, #f8f9fa 0%, #ecf0f1 100%);
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e8ecef;

  .room-order-item {
    width: 100%;

    .room-info {
      display: inline-block;
      margin-right: 20px;
      width: 80px;

      .room-number {
        font-size: 16px;
        font-weight: 600;
        color: #2c3e50;
      }
    }

    .date-price-row {
      display: inline-flex;
      align-items: center;
      gap: 15px;

      .date-item {
        width: 140px;
        .label {
          display: block;
          font-size: 14px;
          color: #5a6c7d;
          margin-bottom: 8px;
          font-weight: 500;
        }

        .datetime-picker {
          width: 100%;

          .picker-value {
            width: 100%;
            height: 36px;
            line-height: 36px;
            padding: 0 25px 0 8px;
            font-size: 13px;
          }
        }
      }

      .price-item {
        width: 100px;
        margin-left: 15px;

        .input {
          width: 100%;
          height: 36px;
          padding: 0 8px;
          font-size: 13px;
          border: 1px solid #d5dbdb;
          border-radius: 4px;
          background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);

          &:focus {
            border-color: #3498db;
            background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
          }
        }
      }
    }
  }
}

.room-picker {
  position: relative;
  width: 100%;

  .picker-value {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
    border: 1px solid #d5dbdb;
    border-radius: 4px;
    padding: 0 12px;
    height: 36px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #3498db;
      background: linear-gradient(180deg, #ebf3fd 0%, #d6eaf8 100%);
    }

    .room-number {
      flex: 1;
      font-size: 14px;
      color: #2c3e50;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 500;
    }

    .picker-arrow {
      font-size: 12px;
      color: #7f8c8d;
      margin-left: 4px;
      transition: transform 0.2s ease;
    }
  }

  .room-picker-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    background: #ffffff;
    border: 1px solid #d5dbdb;
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    max-height: 300px;
    overflow-y: auto;

    .picker-options {
      .picker-option {
        padding: 10px 12px;
        font-size: 14px;
        color: #2c3e50;
        cursor: pointer;
        transition: all 0.2s ease;
        font-weight: 500;

        &:hover {
          background: linear-gradient(90deg, #ebf3fd 0%, #d6eaf8 100%);
          color: #2980b9;
        }

        &.selected {
          color: #2980b9;
          font-weight: 600;
          background: linear-gradient(90deg, #d6eaf8 0%, #aed6f1 100%);
        }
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
  background: transparent; /* 透明底（中文注释） */
  backdrop-filter: none; /* 无模糊（中文注释） */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000; /* 全局加载层级：10000+ 范围 */

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    background: transparent; /* 无白色卡片（中文注释） */
    border-radius: 16px;
    box-shadow: none;
    border: none;

    .loading-spinner {
      width: 48px;
      height: 48px;
      border: 4px solid #e8ecef;
      border-top: 4px solid #3498db;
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

/* 合并单元格的特殊样式 */
.status-cell.merged {
  z-index: 2;
  border-right: 1px solid rgba(255, 255, 255, 0.3);

  .order-info {
    // 在合并的单元格中允许更宽的文字显示
    overflow: visible;

    .guest-name {
      max-width: 200px !important; // 合并单元格中可以显示更多文字
      font-size: 13px; // 稍微增大字体
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .order-source {
      max-width: 150px !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    // 为长期订单添加额外的视觉效果
    &::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      height: 3px;
      width: 100%;
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.6) 0%,
        rgba(255, 255, 255, 0.2) 50%,
        rgba(255, 255, 255, 0.6) 100%
      );
      border-radius: 0 0 4px 4px;
      pointer-events: none;
    }
  }
}

/* 合并单元格的边框处理 */
.status-cell[style*='width'] {
  flex: none;
  min-width: 90px;

  // 移除内部边框
  &:not(:last-child) {
    border-right: none;
  }

  // 合并单元格的圆角样式
  &.connected-start {
    border-radius: 6px 0 0 6px;
  }

  &.connected-end {
    border-radius: 0 6px 6px 0;
  }

  &.connected-middle {
    border-radius: 0;
  }
}

/* 订单详情悬浮层样式（中文注释） */
.order-tooltip {
  position: fixed;
  z-index: 7000; /* 悬浮提示层级：7000-7999 范围 */
  pointer-events: auto;
  transform: translate(-50%, -100%); /* 默认向上显示（中文注释） */
  animation: tooltipFadeIn 0.2s ease;

  /* 向上显示时箭头在底部指向下方（中文注释） */
  .tooltip-arrow {
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-top: 8px solid #ffffff;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  }

  /* 向下显示时的样式（中文注释） */
  &.tooltip-below {
    transform: translate(-50%, 0) !important; /* 向下显示（中文注释） */
    animation: tooltipFadeInBelow 0.2s ease !important; /* 使用向下显示的动画（中文注释） */

    /* 向下显示时箭头在顶部指向上方（中文注释） */
    .tooltip-arrow {
      top: -8px !important;
      bottom: auto !important;
      border-top: none !important;
      border-bottom: 8px solid #ffffff !important;
    }
  }

  .tooltip-content {
    background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
    border: 1px solid #d5dbdb;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    min-width: 280px;
    max-width: 350px;
    overflow: hidden;
  }

  .tooltip-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
    border-bottom: 1px solid #2573a7;

    .tooltip-title {
      font-size: 14px;
      font-weight: 600;
      color: #ffffff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
    }

    .tooltip-order-id {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.9);
      background: rgba(255, 255, 255, 0.2);
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 500;
    }
  }

  .tooltip-body {
    padding: 12px 16px;
    max-height: 500px;
    overflow-y: auto;

    .tooltip-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 6px 0;
      border-bottom: 1px solid #e8ecef;

      &:last-child {
        border-bottom: none;
      }

      .tooltip-label {
        font-size: 12px;
        color: #5a6c7d;
        font-weight: 500;
        min-width: 70px;
        line-height: 1.5;
      }

      .tooltip-value {
        font-size: 12px;
        color: #2c3e50;
        font-weight: 500;
        text-align: right;
        flex: 1;
        line-height: 1.5;

        &.primary {
          color: #2980b9;
          font-weight: 600;
          font-size: 13px;
        }

        &.warning {
          color: #e74c3c;
          font-weight: 600;
        }

        &.status-已预订 {
          color: #27ae60;
        }

        &.status-已入住 {
          color: #e74c3c;
        }

        &.status-已退房 {
          color: #3498db;
        }

        &.status-已取消 {
          color: #95a5a6;
        }

        &.status-维修 {
          color: #7f8c8d;
        }

        .tooltip-spec {
          color: #7f8c8d;
          font-size: 11px;
          margin-left: 4px;
        }

        /* 价格高亮样式（中文注释） */
        &.price-highlight {
          font-size: 15px;
          font-weight: 600;
          color: #e74c3c;
        }
      }
    }
  }

  /* 房间列表区域样式（中文注释） */
  .tooltip-section {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed #d5e8f7;

    .tooltip-section-title {
      font-size: 12px;
      font-weight: 600;
      color: #34495e;
      margin-bottom: 8px;
      display: flex;
      align-items: center;

      &::before {
        content: '';
        width: 3px;
        height: 12px;
        background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
        margin-right: 6px;
        border-radius: 2px;
      }

      .avg-price {
        font-size: 11px;
        font-weight: 500;
        color: #e74c3c;
        margin-left: 6px;
      }
    }

    .tooltip-room-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .tooltip-room-item {
      background: linear-gradient(135deg, #f8f9fa 0%, #ecf0f1 100%);
      border: 1px solid #d5e8f7;
      border-radius: 6px;
      padding: 8px 10px;
      transition: all 0.2s ease;

      &:hover {
        background: linear-gradient(135deg, #ebf5fb 0%, #d6eaf8 100%);
        border-color: #85c1e9;
        transform: translateX(2px);
      }

      .room-item-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;

        .room-item-number {
          font-size: 13px;
          font-weight: 600;
          color: #2c3e50;
        }

        .room-item-spec {
          font-size: 11px;
          color: #7f8c8d;
          background: #ffffff;
          padding: 2px 6px;
          border-radius: 3px;
          border: 1px solid #d5dbdb;
        }
      }

      .room-item-price {
        display: flex;
        align-items: center;
        gap: 4px;

        .price-label {
          font-size: 11px;
          color: #7f8c8d;
        }

        .price-value {
          font-size: 13px;
          font-weight: 600;
          color: #e74c3c;
        }
      }
    }
  }

  .tooltip-footer {
    padding: 8px 16px;
    background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%);
    border-top: 1px solid #e8ecef;

    .tooltip-hint {
      font-size: 11px;
      color: #7f8c8d;
      font-style: italic;
      text-align: center;
      display: block;
    }
  }
}

/* 向上显示的动画（中文注释） */
@keyframes tooltipFadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, calc(-100% - 10px));
  }
  to {
    opacity: 1;
    transform: translate(-50%, -100%);
  }
}

/* 向下显示的动画（中文注释） */
@keyframes tooltipFadeInBelow {
  from {
    opacity: 0;
    transform: translate(-50%, -10px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}

/* 悬浮层滚动条样式（中文注释） */
.tooltip-body {
  scrollbar-width: thin;
  scrollbar-color: #85a5cc #f0f3f7;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(45deg, #85a5cc 0%, #7fb3d3 100%);
    border-radius: 3px;

    &:hover {
      background: linear-gradient(45deg, #5dade2 0%, #3498db 100%);
    }
  }

  &::-webkit-scrollbar-track {
    background: #f0f3f7;
    border-radius: 3px;
  }
}

/* 同行人员弹窗（父页面顶层，避免被子窗口 overflow 裁剪） */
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
