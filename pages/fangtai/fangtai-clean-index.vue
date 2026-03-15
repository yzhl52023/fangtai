<template>
  <!-- 清扫首页：上方头部，下方左右结构，左侧菜单，右侧预留内容 -->
  <view class="container">
    <!-- 根容器 -->
    <FangtaiNavHeader active="clean" />
    <!-- 顶部导航：清扫激活 -->
    <view class="body">
      <!-- 主体区域 -->
      <CleanNavMenu active="tasks" />
      <!-- 左侧菜单：激活清扫任务 -->
      <view class="main">
        <!-- 右侧主内容：订单列表与筛选（中文注释） -->
        <!-- 筛选区域（中文注释） -->
        <view class="filters">
          <!-- 过滤栏容器（中文注释） -->
          <view class="filter-row">
            <!-- 行A：日期范围选择 + 订单时间（中文注释） -->
            <view class="filter-item">
              <!-- 日期范围单选（中文注释） -->
              <text class="label">日期范围：</text>
              <radio-group
                @change="handleDateRangeChange"
                class="date-range-group"
              >
                <label
                  v-for="(item, idx) in dateRangeOptions"
                  :key="idx"
                  class="date-range-item"
                >
                  <radio
                    :value="item.value"
                    :checked="dateRangeType === item.value"
                  />
                  <text class="small">{{ item.label }}</text>
                </label>
              </radio-group>
            </view>
            <view class="filter-item">
              <!-- 时间范围（中文注释） -->
              <text class="label">订单时间：</text>
              <view class="date-inline">
                <!-- 使用 uni-datetime-picker，确保“至”在中间（中文注释） -->
                <uni-datetime-picker
                  v-model="dateFormat.startDate"
                  type="date"
                  :clear-icon="true"
                  class="date-picker"
                  @change="onDateAChangeFromUni"
                />
                <text class="date-sep">至</text>
                <uni-datetime-picker
                  v-model="dateFormat.endDate"
                  type="date"
                  :clear-icon="true"
                  class="date-picker"
                  @change="onDateBChangeFromUni"
                />
              </view>
            </view>
          </view>

          <view class="filter-row">
            <!-- 行B：订单编号 + 订单状态 + 按钮（中文注释） -->
            <view class="filter-item">
              <!-- 订单编号（中文注释） -->
              <text class="label">订单编号：</text>
              <input
                class="input"
                v-model="searchForm.s_order_id"
                placeholder="请输入订单编号"
              />
            </view>
            <view class="filter-item">
              <!-- 状态多选（中文注释） -->
              <text class="label">订单状态：</text>
              <checkbox-group @change="handleStatusChange" class="status-group">
                <label
                  v-for="st in statusList"
                  :key="st.value"
                  class="status-item"
                >
                  <checkbox
                    :value="st.value"
                    :checked="searchForm.s_order_status.includes(st.value)"
                  />
                  <text class="small" :style="{ color: st.color }">{{
                    st.label
                  }}</text>
                </label>
              </checkbox-group>
            </view>
            <view class="filter-item">
              <!-- 查询重置（中文注释） -->
              <button class="btn" @click="handleSearch">搜索</button>
              <button class="btn" @click="handleReset">重置</button>
            </view>
            <!-- 右侧：仅保留批量审核按钮（同一行靠右，中文注释） -->
            <view
              class="filter-item"
              style="
                margin-left: auto;
                display: flex;
                align-items: center;
                gap: 10px;
              "
            >
              <button class="btn" @click="handleAuditSelected">
                审核选中的所有订单
              </button>
            </view>
          </view>
        </view>

        <!-- 表格（中文注释） -->
        <view class="table">
          <!-- 表格容器（中文注释） -->
          <view class="thead">
            <!-- 表头（中文注释） -->
            <view class="th" style="width: 5%">
              <checkbox :checked="selectAll" @tap="toggleSelectAll" />
            </view>
            <text class="th" style="width: 5%">序号</text>
            <text class="th" style="width: 17%">订单编号</text>
            <text class="th" style="width: 8%">状态</text>
            <text class="th" style="width: 8%">订单日期</text>
            <text class="th" style="width: 14%">酒店名</text>
            <text class="th" style="width: 12%">商品名称</text>
            <text class="th" style="width: 8%">区域</text>
            <text class="th" style="width: 8%">用工总价</text>
            <text class="th" style="width: 9%">下单时间</text>
            <text class="th" style="width: 6%">负责人</text>
            <text class="th" style="width: 5%">操作</text>
          </view>
          <view class="tbody">
            <!-- 表体（中文注释） -->
            <view v-if="loading" class="state">加载中...</view>
            <!-- 加载态（中文注释） -->
            <view v-else-if="!orderList.length" class="state">暂无数据</view>
            <!-- 空态（中文注释） -->
            <view
              v-else
              v-for="(item, index) in orderList"
              :key="index"
              :class="['tr', index % 2 === 0 ? 'row-even' : 'row-odd']"
            >
              <!-- 行（中文注释） -->
              <view class="td" style="width: 5%">
                <checkbox
                  :checked="isSelected(item.order_id)"
                  :value="item.order_id"
                  @tap="() => toggleRow(item.order_id)"
                />
              </view>
              <text class="td" style="width: 5%">{{
                (currentPage - 1) * pageSize + index + 1
              }}</text>
              <text class="td" style="width: 17%">{{ item.order_id }}</text>
              <view class="td" style="width: 8%"
                ><text :class="['status-text', 'status-' + item.status]">{{
                  item.status
                }}</text></view
              >
              <text class="td" style="width: 8%">{{
                formatDate(item.order_date)
              }}</text>
              <text class="td" style="width: 14%">{{ item.hotel_name }}</text>
              <text class="td" style="width: 12%">{{ item.product_name }}</text>
              <text class="td" style="width: 8%">{{ item.area_name }}</text>
              <text class="td" style="width: 8%">{{
                item.total_labor_price
              }}</text>
              <text class="td" style="width: 9%">{{
                formatDate(item.create_time)
              }}</text>
              <text class="td" style="width: 6%">{{ item.contact }}</text>
              <view class="td ops" style="width: 5%">
                <!-- 操作列（中文注释） -->
                <button size="mini" class="op-btn" @click="handleDetail(item)">
                  详细
                </button>
                <button size="mini" class="op-btn" @click="handleAssign(item)">
                  分配
                </button>
                <!-- 打开任务分配（中文注释） -->
              </view>
            </view>
          </view>
        </view>

        <!-- 分页（中文注释） -->
        <view class="pager">
          <!-- 分页容器（中文注释） -->
          <button
            class="pg-btn"
            :disabled="currentPage <= 1"
            @click="handlePageChange(currentPage - 1)"
          >
            上一页
          </button>
          <text class="pg-info"
            >第 {{ currentPage }} 页 / 共 {{ totalPages }} 页</text
          >
          <button
            class="pg-btn"
            :disabled="currentPage >= totalPages"
            @click="handlePageChange(currentPage + 1)"
          >
            下一页
          </button>
        </view>

        <!-- 订单详情弹窗（中文注释） -->
        <uni-popup
          ref="viewOrderPopup"
          type="center"
          :mask-click="false"
          v-if="showViewOrderModal"
        >
          <view
            style="
              width: 825px;
              max-width: 98vw;
              height: 47vh;
              background: #fff;
              border-radius: 8px;
              overflow: hidden;
              display: flex;
              flex-direction: column;
            "
          >
            <view
              style="
                flex: 1;
                overflow-y: scroll;
                overflow-x: hidden;
                height: 100%;
              "
            >
              <CleanerOrderDetail
                :key="viewOrderModalParams.orderId"
                :isModal="true"
                :orderIdProp="viewOrderModalParams.orderId"
                @close="closeViewOrderModal"
                @needRefresh="handleNeedRefresh"
              />
            </view>
          </view>
        </uni-popup>

        <!-- 任务分配弹窗（中文注释） -->
        <uni-popup
          ref="assignOrderPopup"
          type="center"
          :mask-click="false"
          v-if="showAssignOrderModal"
        >
          <view
            style="
              width: 1750px;
              max-width: 98vw;
              height: 98vh;
              background: #fff;
              border-radius: 8px;
              overflow: visible;
              display: flex;
              flex-direction: column;
            "
          >
            <view style="flex: 1; overflow: visible; height: 100%">
              <CleanerAssignDetail
                :key="assignOrderModalParams.orderId"
                :isModal="true"
                :orderIdProp="assignOrderModalParams.orderId"
                @close="closeAssignOrderModal"
                @needRefresh="handleNeedRefresh"
              />
            </view>
          </view>
        </uni-popup>
      </view>
    </view>
  </view>
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 引入头部（中文注释）
import CleanNavMenu from './components/CleanNavMenu.vue' // 引入清扫菜单（中文注释）
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue' // 弹窗组件（中文注释）
import CleanerOrderDetail from '@/pages/fangtai/cleaner_order_detail.vue' // 订单详情子组件（中文注释）
import CleanerAssignDetail from '@/pages/fangtai/cleaner-assign-detail.vue' // 任务分配子组件（中文注释）
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue' // 日期选择器（中文注释）
export default {
  // 导出页面
  components: {
    FangtaiNavHeader,
    CleanNavMenu,
    uniPopup,
    CleanerOrderDetail,
    CleanerAssignDetail,
    uniDatetimePicker,
  }, // 注册组件（中文注释）
  data() {
    // 本地状态（中文注释）
    return {
      // 返回初始数据（中文注释）
      // 查询表单（中文注释）
      searchForm: {
        s_order_id: '',
        s_order_date: ['', ''],
        s_order_status: [],
      },
      dateFormat: { startDate: '', endDate: '' }, // 日期显示（中文注释）
      dateRangeType: '', // 快捷类型（中文注释）
      dateRangeOptions: [
        // 快捷选项（中文注释）
        { label: '今日订单', value: 'today' },
        { label: '三天订单', value: 'threeDays' },
        { label: '本周订单', value: 'week' },
        { label: '本月订单', value: 'month' },
      ],
      statusList: [
        // 状态选项（中文注释）
        { label: '待确认', value: '待确认', color: '#ff9900' },
        { label: '未完成', value: '未完成', color: '#2d8cf0' },
        { label: '已完成', value: '已完成', color: '#19be6b' },
        { label: '已取消', value: '已取消', color: '#ed4014' },
      ],
      orderList: [], // 列表数据（中文注释）
      currentPage: 1, // 页码（中文注释）
      pageSize: 20, // 页大小（中文注释）
      total: 0, // 总数（中文注释）
      loading: false, // 加载态（中文注释）
      // 弹窗（中文注释）
      showViewOrderModal: false, // 显示详情弹窗（中文注释）
      viewOrderModalParams: { orderId: '' }, // 弹窗参数（中文注释）
      showAssignOrderModal: false, // 显示任务分配弹窗（中文注释）
      assignOrderModalParams: { orderId: '' }, // 分配弹窗参数（中文注释）
      // 自动审核与选择（中文注释）
      autoShenheClean: false, // 自动审核开关（中文注释）
      selectedOrderIds: [], // 已选订单ID数组（中文注释）
      selectAll: false, // 全选状态（中文注释）
    }
  },
  computed: {
    // 计算属性（中文注释）
    totalPages() {
      // 总页数（中文注释）
      return Math.max(1, Math.ceil(this.total / this.pageSize))
    },
  },
  created() {
    // 创建时加载（中文注释）
    this.loadOrderList() // 加载列表（中文注释）
    this.loadAutoAuditFlag() // 加载自动审核开关（中文注释）
  },
  methods: {
    // 方法集合（中文注释）
    // 读取自动审核开关（中文注释）
    async loadAutoAuditFlag() {
      try {
        // 捕获（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 当前酒店（中文注释）
        const res = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: { action: 'get_auto_shenhe_clean', hotel_id: hotel.hotel_id },
        }) // 云函数（中文注释）
        if (res && res.result && res.result.code === 0) {
          // 成功（中文注释）
          this.autoShenheClean = !!(
            res.result.data && res.result.data.auto_shenhe_clean
          ) // 赋值（中文注释）
          try {
            console.log('[CleanIndex] loadAutoAuditFlag:', {
              hotel_id: hotel.hotel_id,
              autoShenheClean: this.autoShenheClean,
            })
          } catch (e) {}
        }
      } catch (e) {
        /* ignore */
      }
    },
    // 切换自动审核（中文注释）
    async toggleAutoAudit(e) {
      try {
        // 捕获（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店（中文注释）
        const checked = !!(
          e &&
          e.detail &&
          (e.detail.checked ||
            (Array.isArray(e.detail.value)
              ? e.detail.value.length > 0
              : e.detail.value))
        ) // 提取勾选（中文注释）
        this.autoShenheClean = checked // 本地更新（中文注释）
        try {
          console.log('[CleanIndex] toggleAutoAudit change:', { checked })
        } catch (e) {}
        await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: {
            action: 'update_auto_shenhe_clean',
            hotel_id: hotel.hotel_id,
            value: checked,
          },
        }) // 保存（中文注释）
        try {
          console.log('[CleanIndex] toggleAutoAudit saved')
        } catch (e) {}
      } catch (err) {
        /* ignore */
      }
    },
    // 加载订单列表（中文注释）
    async loadOrderList() {
      try {
        // 捕获（中文注释）
        this.loading = true // 标记加载（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 当前酒店（中文注释）
        const payload = {
          // 组合参数（中文注释）
          action: 'order_get_list', // 动作（中文注释）
          hotel_id: hotel.hotel_id, // 酒店ID（中文注释）
          ...this.searchForm, // 查询条件（中文注释）
          page: this.currentPage, // 页码（中文注释）
          pageSize: this.pageSize, // 页大小（中文注释）
        }
        // 日期字符串范围（中文注释）
        if (this.dateFormat.startDate && this.dateFormat.endDate) {
          payload.s_order_date_str = [
            this.dateFormat.startDate,
            this.dateFormat.endDate,
          ]
        }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        })
        console.log('[CleanIndex] 云函数返回结果:', result) // 调试：查看完整返回（中文注释）
        if (result && result.code === 0) {
          // 成功（中文注释）
          console.log(
            '[CleanIndex] 原始数据示例:',
            result.data && result.data[0]
          ) // 调试：查看第一条原始数据（中文注释）
          this.orderList = (result.data || []).map((item) => {
            // 映射字段（中文注释）
            console.log(
              '[CleanIndex] 映射前 item.total_labor_price:',
              item.total_labor_price
            ) // 调试：查看原始值（中文注释）
            const mapped = {
              order_id: item.order_id, // 订单号（中文注释）
              status: item.status, // 状态（中文注释）
              order_date: item.order_date, // 订单日期（中文注释）
              create_time: item.create_time, // 下单时间（中文注释）
              total_labor_price:
                item.total_labor_price !== undefined &&
                item.total_labor_price !== null
                  ? item.total_labor_price
                  : 0, // 用工总价，老数据默认0（中文注释）
              hotel_name: item.hotel_info ? item.hotel_info.name || '' : '', // 酒店名（中文注释）
              product_name: item.product_info
                ? item.product_info.product_name || '未知商品'
                : '未知商品', // 商品（中文注释）
              contact: item.hotel_info ? item.hotel_info.contact || '' : '', // 联系人（中文注释）
              phone: item.hotel_info ? item.hotel_info.phone || '' : '', // 电话（中文注释）
              area_name: item.area_info ? item.area_info.name || '' : '', // 区域（中文注释）
            }
            console.log(
              '[CleanIndex] 映射后 mapped.total_labor_price:',
              mapped.total_labor_price
            ) // 调试：查看映射后的值（中文注释）
            return mapped
          })
          this.total = Number(result.total || 0) // 总数（中文注释）
          // 列表刷新后重置选择（中文注释）
          this.selectedOrderIds = [] // 清空选择（中文注释）
          this.selectAll = false // 关闭全选（中文注释）
          try {
            console.log('[CleanIndex] loadOrderList ok:', { total: this.total })
          } catch (e) {}
        } else {
          // 失败（中文注释）
          this.orderList = [] // 清空（中文注释）
          this.total = 0 // 清零（中文注释）
          uni.showToast({
            title: (result && result.message) || '获取失败',
            icon: 'none',
          }) // 提示（中文注释）
        }
      } catch (e) {
        // 异常（中文注释）
        this.orderList = [] // 清空（中文注释）
        this.total = 0 // 清零（中文注释）
        uni.showToast({ title: '获取失败', icon: 'none' }) // 提示（中文注释）
      } finally {
        // 收尾（中文注释）
        this.loading = false // 结束（中文注释）
      }
    },
    // 是否选中（中文注释）
    isSelected(orderId) {
      // 查询选中状态（中文注释）
      return this.selectedOrderIds.indexOf(orderId) !== -1 // 包含判断（中文注释）
    },
    // 行选择切换（兼容H5与小程序，使用tap显式切换，中文注释）
    toggleRow(orderId) {
      // 切换单行（中文注释）
      try {
        // 捕获（中文注释）
        if (!orderId) return // 校验（中文注释）
        const idx = this.selectedOrderIds.indexOf(orderId) // 下标（中文注释）
        if (idx === -1) this.selectedOrderIds.push(orderId) // 添加（中文注释）
        else this.selectedOrderIds.splice(idx, 1) // 移除（中文注释）
        // 维护全选状态（中文注释）
        this.selectAll =
          this.orderList.length > 0 &&
          this.selectedOrderIds.length === this.orderList.length // 更新（中文注释）
        try {
          console.log('[CleanIndex] toggleRow:', {
            orderId,
            selectedCount: this.selectedOrderIds.length,
            selectAll: this.selectAll,
          })
        } catch (e) {}
      } catch (err) {
        /* ignore */
      }
    },
    // 全选切换（使用tap显式切换，中文注释）
    toggleSelectAll() {
      // 全选（中文注释）
      try {
        // 捕获（中文注释）
        const target = !this.selectAll // 目标状态（中文注释）
        this.selectAll = target // 更新（中文注释）
        if (target) {
          // 勾选（中文注释）
          this.selectedOrderIds = (this.orderList || []).map((x) => x.order_id) // 全部选中（中文注释）
        } else {
          // 取消（中文注释）
          this.selectedOrderIds = [] // 清空（中文注释）
        }
        try {
          console.log('[CleanIndex] toggleSelectAll:', {
            target,
            selectedCount: this.selectedOrderIds.length,
          })
        } catch (e) {}
      } catch (err) {
        /* ignore */
      }
    },
    // 批量审核（中文注释）
    async handleAuditSelected() {
      // 审核按钮（中文注释）
      try {
        // 捕获（中文注释）
        const ids = this.selectedOrderIds.slice() // 拷贝（中文注释）
        if (!ids.length) {
          uni.showToast({ title: '请先选择订单', icon: 'none' })
          return
        } // 校验（中文注释）
        try {
          console.log('[CleanIndex] handleAuditSelected submit:', { ids })
        } catch (e) {}
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 上下文（中文注释）
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: {
            action: 'audit_orders',
            hotel_id: hotel.hotel_id,
            order_ids: ids,
          },
        }) // 调用（中文注释）
        if (result && result.code === 0) {
          // 成功（中文注释）
          try {
            console.log(
              '[CleanIndex] handleAuditSelected result:',
              result && result.data
            )
          } catch (e) {}
          uni.showToast({ title: '已审核', icon: 'success' }) // 提示（中文注释）
          this.loadOrderList() // 刷新（中文注释）
        } else {
          // 失败（中文注释）
          uni.showToast({
            title: (result && result.message) || '审核失败',
            icon: 'none',
          }) // 提示（中文注释）
        }
      } catch (e) {
        // 异常（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' }) // 提示（中文注释）
      }
    },
    // 打开任务分配（中文注释）
    handleAssign(item) {
      // 打开任务分配弹窗（中文注释）
      if (!item || !item.order_id) return
      this.assignOrderModalParams = { orderId: item.order_id }
      this.showAssignOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.assignOrderPopup && this.$refs.assignOrderPopup.open()
        } catch (e) {}
      })
    },
    // 关闭任务分配（中文注释）
    closeAssignOrderModal() {
      // 关闭分配弹窗并刷新（中文注释）
      this.showAssignOrderModal = false
      try {
        this.$refs.assignOrderPopup && this.$refs.assignOrderPopup.close()
      } catch (e) {}
      this.loadOrderList()
    },
    // 快捷日期（中文注释）
    handleDateRangeChange(e) {
      // 处理快捷日期（中文注释）
      const type = e.detail.value // 类型（中文注释）
      this.dateRangeType = type // 记录（中文注释）
      const now = new Date() // 当前（中文注释）
      let startDate, endDate // 变量（中文注释）
      switch (
        type // 分支（中文注释）
      ) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
          endDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59
          )
          break
        case 'threeDays':
          startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - 2
          )
          endDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59
          )
          break
        case 'week': {
          const day = now.getDay() || 7
          startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - day + 1
          )
          endDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() + (7 - day),
            23,
            59,
            59
          )
          break
        }
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          endDate = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0,
            23,
            59,
            59
          )
          break
      }
      this.dateFormat.startDate = this.formatDate(startDate) // 格式化（中文注释）
      this.dateFormat.endDate = this.formatDate(endDate) // 格式化（中文注释）
    },
    // 精确日期（中文注释）
    handleStartDateChange(e) {
      this.dateFormat.startDate = e.detail.value
      this.dateRangeType = ''
    }, // 开始（中文注释）
    handleEndDateChange(e) {
      this.dateFormat.endDate = e.detail.value
      this.dateRangeType = ''
    }, // 结束（中文注释）
    // 使用 uni-datetime-picker 的变更事件（中文注释）
    onDateAChangeFromUni(e) {
      this.dateFormat.startDate = e || ''
      this.dateRangeType = ''
    }, // 开始（中文注释）
    onDateBChangeFromUni(e) {
      this.dateFormat.endDate = e || ''
      this.dateRangeType = ''
    }, // 结束（中文注释）
    // 状态（中文注释）
    handleStatusChange(e) {
      this.searchForm.s_order_status = e.detail.value
    }, // 多选（中文注释）
    // 查询（中文注释）
    handleSearch() {
      // 执行查询（中文注释）
      if (this.dateFormat.startDate && this.dateFormat.endDate) {
        // 校验（中文注释）
        const s = new Date(this.dateFormat.startDate)
        const e = new Date(this.dateFormat.endDate)
        if (s > e) {
          uni.showToast({ title: '开始日期不能大于结束日期', icon: 'none' })
          return
        }
      }
      this.currentPage = 1
      this.loadOrderList() // 重置页码并查询（中文注释）
    },
    // 重置（中文注释）
    handleReset() {
      // 表单重置（中文注释）
      this.searchForm = {
        s_order_id: '',
        s_order_date: ['', ''],
        s_order_status: [],
      }
      this.dateFormat = { startDate: '', endDate: '' }
      this.dateRangeType = ''
      this.handleSearch()
    },
    // 分页（中文注释）
    handlePageChange(p) {
      this.currentPage = p
      this.loadOrderList()
    }, // 改变页码（中文注释）
    // 日期格式化（中文注释）
    formatDate(timestamp) {
      // 将时间戳或日期对象转 yyyy-MM-dd（中文注释）
      if (!timestamp) return ''
      let t = timestamp
      if (typeof t === 'string' && /^\d+$/.test(t)) t = parseInt(t)
      if (typeof t !== 'number') {
        if (t instanceof Date) t = t.getTime()
        else {
          try {
            t = new Date(t).getTime()
          } catch (e) {
            return ''
          }
        }
      }
      if (isNaN(t)) return ''
      const d = new Date(t)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    },
    // 详情（中文注释）
    handleDetail(item) {
      // 打开订单详情弹窗（中文注释）
      if (!item || !item.order_id) return
      this.viewOrderModalParams = { orderId: item.order_id }
      this.showViewOrderModal = true
      this.$nextTick(() => {
        try {
          this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.open()
        } catch (e) {}
      })
    },
    // 关闭详情（中文注释）
    closeViewOrderModal() {
      // 关闭弹窗并刷新列表（中文注释）
      this.showViewOrderModal = false
      try {
        this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.close()
      } catch (e) {}
      this.loadOrderList()
    },
    // 接收子弹窗的刷新事件（中文注释）
    handleNeedRefresh(data) {
      try {
        console.log('[CleanIndex] needRefresh from modal:', data)
      } catch (e) {}
      this.loadOrderList()
    },
  },
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.main {
  flex: 1;
  padding: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}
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
.label {
  color: #5a6c7d;
  font-size: 12px;
}
.input {
  width: 200px;
  height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 12px;
}
.select {
  min-width: 120px;
  height: 32px;
  line-height: 32px;
  padding: 0 8px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #fff;
}
.date-picker {
  width: 130px;
}
.date-input {
  width: 130px;
  height: 32px;
  line-height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 8px;
  background: #fff;
}
.date-text {
  font-size: 12px;
}
.date-sep {
  margin: 0 10px;
  color: #5a6c7d;
  font-size: 12px;
  align-self: center;
}
.date-inline {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.status-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.status-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.small {
  font-size: 12px;
}
.btn {
  height: 32px;
  padding: 0 12px;
  border: 1px solid #3498db;
  color: #2980b9;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%);
  font-size: 12px;
}

.table {
  margin-top: 10px;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  overflow: visible;
  display: flex;
  flex-direction: column;
}
.thead {
  display: flex;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 1px solid #e8ecef;
  color: #5a6c7d;
  font-size: 12px;
  font-weight: 600;
  padding: 12px 0;
}
.th {
  padding: 0 10px;
  text-align: center;
}
.tbody {
  max-height: calc(100vh - 260px);
  overflow: auto;
}
.tr {
  display: flex;
  border-bottom: 1px solid #ebeef5;
  padding: 12px 0;
}
.row-even {
  background: #ffffff;
}
.row-odd {
  background: #f9f9f9;
}
.td {
  padding: 0 10px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: #2c3e50;
}
.ops {
  display: flex;
  justify-content: center;
  gap: 4px;
}
.op-btn {
  margin: 0 !important;
  padding: 0 8px !important;
  min-width: 40px;
  line-height: 1.8;
}

/* 状态色块 */
.status-text {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #fff;
}
.status-待确认 {
  background-color: #ff9900;
}
.status-未完成 {
  background-color: #2d8cf0;
}
.status-已完成 {
  background-color: #19be6b;
}
.status-已取消 {
  background-color: #ed4014;
}

.pager {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}
.pg-btn {
  min-width: 36px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #5a6c7d;
  font-size: 13px;
}
.pg-info {
  color: #5a6c7d;
  font-size: 12px;
}

/* 弹窗层级优化 */
::v-deep .uni-popup {
  z-index: 8000; /* 模态弹窗层级：6000-9999 范围 */
}
::v-deep .uni-popup__mask {
  background-color: rgba(44, 62, 80, 0.4);
  backdrop-filter: blur(3px);
  z-index: 8000; /* 遮罩层与弹窗同级 */
}
::v-deep .uni-popup__wrapper {
  position: fixed;
  z-index: 8001; /* 弹窗内容层级 */
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
