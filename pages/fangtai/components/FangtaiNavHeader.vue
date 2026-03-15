<template>
  <view class="nav-root">
    <view class="nav-header">
      <view class="left">
        <!-- 酒店切换下拉框 - 自定义样式版（支持显示到期状态，中文注释） -->
        <view v-if="hotelList.length > 1" class="hotel-picker">
          <view class="hotel-select-custom" @click="toggleHotelDropdown">
            <text class="hotel-select-text">{{
              hotelInfo.name || '选择酒店'
            }}</text>
            <text class="hotel-select-arrow">{{
              showHotelDropdown ? '▲' : '▼'
            }}</text>
          </view>
          <!-- 自定义下拉列表（中文注释） -->
          <view v-if="showHotelDropdown" class="hotel-dropdown">
            <view
              v-for="(hotel, index) in hotelListWithExpire"
              :key="hotel.hotel_id"
              class="hotel-dropdown-item"
              :class="{
                'is-selected': hotel.hotel_id === hotelInfo.hotel_id,
                'is-expired': hotel.expireStatus === 'expired',
                'is-not-set': hotel.expireStatus === 'not_set',
                'is-expiring': hotel.expireStatus === 'expiring',
              }"
              @click="onHotelSelect(index, hotel)"
            >
              <view class="hotel-item-content">
                <text class="hotel-item-name">{{ hotel.name }}</text>
                <text
                  v-if="hotel.expireStatus === 'expired'"
                  class="expire-tag expired"
                  >已过期</text
                >
                <text
                  v-else-if="hotel.expireStatus === 'not_set'"
                  class="expire-tag expired"
                  >未设置期限</text
                >
                <text
                  v-else-if="hotel.expireStatus === 'expiring'"
                  class="expire-tag expiring"
                  >剩余{{ hotel.remainingDays }}天</text
                >
              </view>
              <text
                v-if="hotel.hotel_id === hotelInfo.hotel_id"
                class="hotel-item-check"
                >✓</text
              >
            </view>
          </view>
          <!-- 点击外部关闭下拉框的遮罩（中文注释） -->
          <view
            v-if="showHotelDropdown"
            class="hotel-dropdown-mask"
            @click="showHotelDropdown = false"
          ></view>
        </view>
        <text v-else class="hotel-name-single">{{ hotelInfo.name || '' }}</text>
        <!-- 显示酒店到期日期（仅在即将过期≤60天时显示，中文注释） -->
        <text
          v-if="isExpiringSoon && hotelInfo.expire_date_str"
          class="expire-date-tag expire-warning"
        >
          到期：{{ hotelInfo.expire_date_str }}
        </text>
        <view class="tabs">
          <view
            class="tab-item"
            :class="{ active: active === 'status' }"
            @click="goStatus"
          >
            <text>房态</text>
          </view>
          <view
            class="tab-item"
            :class="{ active: active === 'orders' }"
            @click="goOrders"
          >
            <text>订单</text>
          </view>
          <view
            class="tab-item"
            :class="{ active: active === 'reports' }"
            @click="goReports"
          >
            <text>报表</text>
          </view>
          <!-- 新增：门锁菜单（中文注释） -->
          <view
            class="tab-item"
            :class="{ active: active === 'locks' }"
            @click="goLocks"
          >
            <text>门锁</text>
          </view>
          <!-- 新增：清扫菜单（插入在门锁与设置之间，中文注释） -->
          <view
            class="tab-item"
            :class="{ active: active === 'clean' }"
            @click="goClean"
          >
            <text>清扫</text>
          </view>
          <!-- 新增：设置紧挨报表（中文注释） -->
          <view
            class="tab-item"
            :class="{ active: active === 'settings' }"
            @click="goSettings"
          >
            <text>设置</text>
          </view>
          <!-- 移除房型管理标签，改为右侧设置按钮（中文注释） -->
        </view>
      </view>
      <!-- Logo 居中显示 -->
      <view class="center">
        <image class="nav-logo" src="/static/logo.png" mode="aspectFit"></image>
        <!-- 软件版本标签（中文注释） -->
        <text
          class="version-tag"
          :class="'level-' + (hotelInfo.account_level || 1)"
        >
          {{ accountLevelText }}
        </text>
      </view>
      <view class="right">
        <!-- 使用向导开关按钮：只在房态首页(active==='status')显示（中文注释） -->
        <view
          v-if="active === 'status'"
          class="icon-btn guide-btn"
          :class="{ active: showGuide }"
          @click="toggleGuide"
        >
          <text class="icon">📖</text>
          <text class="icon-label">使用向导</text>
        </view>
        <text v-if="active === 'status'" class="divider">|</text>
        <!-- OTA 截图按钮：只在房态首页(active==='status')显示（中文注释） -->
        <view
          v-if="active === 'status'"
          ref="guideOcrButton"
          class="icon-btn"
          @click="handleOpenOcrPreview"
        >
          <text class="icon">📷</text>
          <text class="icon-label">OTA截图添加预约</text>
        </view>
        <text v-if="active === 'status'" class="divider">|</text>
        <!-- 记账按钮：只在房态首页(active==='status')显示（中文注释） -->
        <view v-if="active === 'status'" ref="guideAccBookButton" class="icon-btn" @click="openAccBook">
          <text class="icon">📒</text>
          <text class="icon-label">记账</text>
        </view>
        <text v-if="active === 'status'" class="divider">|</text>
        <text class="operator-name">{{ operaterInfo.name || '' }}</text>
        <text class="divider">|</text>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </view>
    </view>

    <view v-if="showAccBook">
      <view class="acc-mask" @click="closeAccBook"></view>
      <view class="acc-modal large">
        <view class="acc-header">
          <text>记账本</text>
          <text class="acc-close" @click="closeAccBook">×</text>
        </view>
        <view class="acc-body">
          <view class="acc-row">
            <text class="acc-label">类型</text>
            <view class="seg">
              <view
                :class="[
                  'seg-item',
                  accForm.io_type === '收入' ? 'active' : '',
                ]"
                @click="accForm.io_type = '收入'"
                >收入</view
              >
              <view
                :class="[
                  'seg-item',
                  accForm.io_type === '支出' ? 'active' : '',
                ]"
                @click="accForm.io_type = '支出'"
                >支出</view
              >
            </view>
          </view>
          <view class="acc-row">
            <text class="acc-label">金额</text>
            <input
              class="acc-input"
              type="digit"
              v-model="accForm.amount"
              placeholder="¥0"
            />
          </view>
          <view class="acc-row">
            <text class="acc-label">时间</text>
            <view class="acc-picker">
              <uni-datetime-picker
                type="datetime"
                :value="accForm.book_ts"
                return-type="timestamp"
                :clear-icon="false"
                @change="onPickTime"
              />
            </view>
          </view>
          <view class="acc-row">
            <text class="acc-label">项目</text>
            <!-- #ifdef H5 -->
            <!-- H5 平台：使用原生 select，避免 picker 弹层被遮罩挡住无法选择（中文注释） -->
            <select
              class="acc-input acc-select-native"
              v-model="accForm.category"
            >
              <option value="" disabled>请选择项目</option>
              <option
                v-for="(item, index) in accCategories"
                :key="index"
                :value="item"
              >
                {{ item }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              class="acc-select picker-block"
              mode="selector"
              :range="accCategories"
              @change="
                (e) => (accForm.category = accCategories[e.detail.value])
              "
            >
              <view class="acc-input readonly">{{
                accForm.category || '请选择项目'
              }}</view>
            </picker>
            <!-- #endif -->
          </view>
          <view class="acc-row">
            <text class="acc-label">支付方式</text>
            <!-- #ifdef H5 -->
            <!-- H5 平台：使用原生 select 作为支付方式下拉（中文注释） -->
            <select
              class="acc-input acc-select-native"
              v-model="accForm.pay_type"
            >
              <option value="" disabled>请选择支付方式</option>
              <option
                v-for="(item, index) in payTypeOptions"
                :key="index"
                :value="item"
              >
                {{ item }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              class="acc-select picker-block"
              mode="selector"
              :range="payTypeOptions"
              @change="
                (e) => (accForm.pay_type = payTypeOptions[e.detail.value])
              "
            >
              <view class="acc-input readonly">{{
                accForm.pay_type || '请选择支付方式'
              }}</view>
            </picker>
            <!-- #endif -->
          </view>
          <view class="acc-row">
            <text class="acc-label">备注</text>
            <textarea
              class="acc-textarea"
              v-model="accForm.remark"
              placeholder="备注：如叫车接送费用"
            />
          </view>
        </view>
        <view class="acc-footer">
          <button class="btn cancel" @click="closeAccBook">取消</button>
          <button class="btn primary" @click="submitAccBook">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'

export default {
  name: 'FangtaiNavHeader',
  components: {
    uniDatetimePicker: () =>
      import(
        '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
      ),
    uniPopup,
  },
  props: {
    // 激活的标签：status/orders/reports/roomtype（中文注释）
    active: { type: String, default: 'status' }, // 当前激活的导航标签（中文注释）
    // 是否显示 OTA 截图录单按钮（仅房态首页显示，中文注释）
    showOcrButton: { type: Boolean, default: false },
    // 是否显示记账按钮（仅房态首页显示，中文注释）
    showAccBookButton: { type: Boolean, default: false },
    // 是否显示使用向导（中文注释）
    showGuide: { type: Boolean, default: false },
  },
  computed: {
    // 账号等级文本（中文注释）
    accountLevelText() {
      const level = this.hotelInfo.account_level || 1
      const levelMap = {
        1: '标准版门店',
        2: '旗舰版门店',
        3: '集团版门店',
      }
      return levelMap[level] || '标准版门店'
    },
    // 判断酒店是否即将过期（≤60天，用于显示警告样式，中文注释）
    isExpiringSoon() {
      if (!this.hotelInfo || !this.hotelInfo.expire_date_str) {
        return false
      }
      const expireDateStr = this.hotelInfo.expire_date_str
      const expireDate = new Date(expireDateStr + ' 23:59:59')
      if (isNaN(expireDate.getTime())) {
        return false
      }
      const now = new Date()
      const timeDiff = expireDate.getTime() - now.getTime()
      const remainingDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24))
      return remainingDays <= 60
    },
    // 计算每个酒店的到期状态（用于下拉框显示，中文注释）
    hotelListWithExpire() {
      return this.hotelList.map((hotel) => {
        const result = { ...hotel, expireStatus: 'ok', remainingDays: null }
        if (!hotel.expire_date_str) {
          result.expireStatus = 'not_set'
          return result
        }
        const expireDate = new Date(hotel.expire_date_str + ' 23:59:59')
        if (isNaN(expireDate.getTime())) {
          result.expireStatus = 'not_set'
          return result
        }
        const now = new Date()
        const timeDiff = expireDate.getTime() - now.getTime()
        const remainingDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24))
        result.remainingDays = remainingDays
        if (remainingDays <= 0) {
          result.expireStatus = 'expired'
        } else if (remainingDays <= 60) {
          result.expireStatus = 'expiring'
        }
        return result
      })
    },
  },
  data() {
    return {
      hotelInfo: {},
      operaterInfo: {},
      hotelList: [], // 可访问的酒店列表
      selectedHotelIndex: 0, // 当前选中的酒店索引
      showHotelDropdown: false, // 是否显示酒店下拉框（中文注释）
      showAccBook: false,
      accForm: {
        io_type: '收入',
        amount: '',
        book_time: '',
        book_ts: '',
        category: '',
        pay_type: '',
        remark: '',
      },
      accCategories: [
        '餐饮美食',
        '烟酒饮料',
        '物品赔付',
        '景点门票',
        '特色纪念品',
        '其他',
      ],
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
    }
  },
  created() {
    console.log('=== FangtaiNavHeader 组件初始化 ===')

    try {
      // 从本地读取登录缓存（中文注释）
      this.hotelInfo = uni.getStorageSync('fangtai_hotel') || {}
      this.operaterInfo = uni.getStorageSync('fangtai_operater') || {}
      this.hotelList = uni.getStorageSync('fangtai_hotels') || []

      console.log('本地存储数据:', {
        hotelInfo: this.hotelInfo,
        hotelList: this.hotelList.map((h) => ({
          hotel_id: h.hotel_id,
          name: h.name,
        })),
      })

      // 验证数据
      if (!Array.isArray(this.hotelList)) {
        console.error('hotelList 不是数组:', this.hotelList)
        this.hotelList = []
      }

      if (this.hotelList.length === 0) {
        console.warn('hotelList 为空')
        return
      }

      if (!this.hotelInfo || !this.hotelInfo.hotel_id) {
        console.warn('hotelInfo 无效:', this.hotelInfo)
        // 默认选择第一个酒店
        this.selectedHotelIndex = 0
        return
      }

      // 设置当前选中的酒店索引（类型安全比较）
      const currentHotelId = String(this.hotelInfo.hotel_id)
      const index = this.hotelList.findIndex(
        (h) => String(h.hotel_id) === currentHotelId
      )

      console.log('索引计算:', {
        currentHotelId,
        foundIndex: index,
        hotelIds: this.hotelList.map((h) => String(h.hotel_id)),
      })

      if (index >= 0) {
        this.selectedHotelIndex = index
        console.log('设置 selectedHotelIndex 为:', index)
      } else {
        console.warn('未找到当前酒店，使用默认索引 0')
        this.selectedHotelIndex = 0
      }

      // 每天首次加载时验证当前酒店的使用期限（中文注释）
      this.checkHotelExpireOnLoad()
    } catch (e) {
      console.error('读取登录信息失败:', e)
      this.hotelList = []
      this.selectedHotelIndex = 0
    }
  },
  methods: {
    // 切换酒店下拉框显示/隐藏（中文注释）
    toggleHotelDropdown() {
      this.showHotelDropdown = !this.showHotelDropdown
    },
    // 选择酒店（自定义下拉框版本，中文注释）
    onHotelSelect(index, hotel) {
      this.showHotelDropdown = false

      // 如果选择了当前酒店，不做任何操作
      if (String(hotel.hotel_id) === String(this.hotelInfo.hotel_id)) {
        return
      }

      // 如果酒店已过期，提示无法切换（中文注释）
      if (hotel.expireStatus === 'expired') {
        uni.showModal({
          title: '无法切换',
          content: `【${hotel.name}】酒店账号已过期，无法切换。请联系系统管理员：13318972585 进行充值续费，延长使用期。`,
          showCancel: false,
          confirmText: '我知道了',
        })
        return
      }

      // 如果酒店未设置期限，提示无法切换（中文注释）
      if (hotel.expireStatus === 'not_set') {
        uni.showModal({
          title: '无法切换',
          content: `【${hotel.name}】酒店账号未设置使用期限，请联系系统管理员：13318972585 进行充值续费，延长使用期。`,
          showCancel: false,
          confirmText: '我知道了',
        })
        return
      }

      // 显示确认对话框
      uni.showModal({
        title: '切换酒店',
        content: `确认切换到"${hotel.name}"？`,
        success: async (res) => {
          if (res.confirm) {
            this.selectedHotelIndex = index
            await this.performHotelSwitch(index, hotel)
          }
        },
      })
    },
    // 每天首次加载时验证当前酒店的使用期限（中文注释）
    async checkHotelExpireOnLoad() {
      if (!this.hotelInfo || !this.hotelInfo.hotel_id) {
        return
      }

      // 检查今天是否已经验证过（避免频繁弹窗，中文注释）
      const today = new Date().toISOString().split('T')[0] // 格式：2026-01-02
      const lastCheckDate = uni.getStorageSync('hotel_expire_check_date') || ''
      const lastCheckHotelId =
        uni.getStorageSync('hotel_expire_check_hotel_id') || ''

      // 如果今天已经验证过同一个酒店，跳过（中文注释）
      if (
        lastCheckDate === today &&
        lastCheckHotelId === this.hotelInfo.hotel_id
      ) {
        console.log('今天已验证过该酒店期限，跳过')
        return
      }

      try {
        console.log('开始验证当前酒店使用期限...')
        const expireRes = await uniCloud.callFunction({
          name: 'fangtai-operater-login',
          data: {
            action: 'validateHotelExpire',
            hotel_id: this.hotelInfo.hotel_id,
          },
        })

        console.log('酒店期限验证结果:', expireRes.result)

        if (expireRes.result.code === 0) {
          const { expire_status, message, can_access } = expireRes.result

          // 记录今天已验证（中文注释）
          uni.setStorageSync('hotel_expire_check_date', today)
          uni.setStorageSync(
            'hotel_expire_check_hotel_id',
            this.hotelInfo.hotel_id
          )

          // 如果酒店已过期或未设置期限，强制退出登录（中文注释）
          if (!can_access) {
            uni.showModal({
              title: '账号使用期限问题',
              content: message,
              showCancel: false,
              confirmText: '重新登录',
              success: () => {
                // 清除缓存并跳转到登录页（中文注释）
                this.handleLogout()
              },
            })
            return
          }

          // 如果即将过期，显示提醒（中文注释）
          if (expire_status === 'expiring') {
            uni.showModal({
              title: '使用期限提醒',
              content: message,
              showCancel: false,
              confirmText: '我知道了',
            })
          }
        }
      } catch (e) {
        console.error('验证酒店期限失败:', e)
        // 网络错误不阻止使用，静默失败（中文注释）
      }
    },
    // 导航：房态（权限守卫，中文注释）
    async goStatus() {
      try {
        const { navigateWithGuard } = require('@/utils/permission.js')
        console.log('[click] nav->status')
        await navigateWithGuard('fangtai_index', '/pages/fangtai/index')
      } catch (e) {
        uni.redirectTo({ url: '/pages/fangtai/index' })
      }
    },
    // 导航：订单（权限守卫，中文注释）
    async goOrders() {
      try {
        const { navigateWithGuard } = require('@/utils/permission.js')
        console.log('[click] nav->orders')
        await navigateWithGuard(
          'fangtai_order_index',
          '/pages/fangtai/fangtai-order-index'
        )
      } catch (e) {
        uni.redirectTo({ url: '/pages/fangtai/fangtai-order-index' })
      }
    },
    // 导航：报表首页（权限守卫，中文注释）
    async goReports() {
      try {
        const { navigateWithGuard } = require('@/utils/permission.js')
        console.log('[click] nav->reports')
        await navigateWithGuard(
          'fangtai_report_index',
          '/pages/fangtai/fangtai-report-index'
        )
      } catch (e) {
        uni.redirectTo({ url: '/pages/fangtai/fangtai-report-index' })
      }
    },
    // 导航：通通锁（统一使用 navigateWithGuard，中文注释）
    async goLocks() {
      try {
        const { navigateWithGuard } = require('@/utils/permission.js')
        console.log('[click] nav->locks')
        await navigateWithGuard('room_manage', '/pages/fangtai/tt_locks_index')
      } catch (e) {
        uni.redirectTo({ url: '/pages/fangtai/tt_locks_index' })
      }
    },
    // 导航：清扫首页（权限守卫，中文注释）
    async goClean() {
      try {
        const { navigateWithGuard } = require('@/utils/permission.js')
        console.log('[click] nav->clean')
        await navigateWithGuard(
          'fangtai_clean_index',
          '/pages/fangtai/fangtai-clean-index'
        )
      } catch (e) {
        uni.redirectTo({ url: '/pages/fangtai/fangtai-clean-index' })
      }
    },
    // 导航：设置中心（权限守卫，中文注释）
    async goSettings() {
      try {
        const { navigateWithGuard } = require('@/utils/permission.js')
        console.log('[click] nav->settings')
        await navigateWithGuard('setting', '/pages/fangtai/setting')
      } catch (e) {
        uni.redirectTo({ url: '/pages/fangtai/setting' })
      }
    },
    // 简化的 select 变化事件（H5 专用）
    onSelectChange() {
      console.log('=== Select 变化 ===')
      console.log('新的 selectedHotelIndex:', this.selectedHotelIndex)

      const newHotel = this.hotelList[this.selectedHotelIndex]
      console.log('选择的酒店:', newHotel)

      if (!newHotel) {
        console.error('酒店不存在')
        return
      }

      // 检查是否选择了相同的酒店
      if (String(newHotel.hotel_id) === String(this.hotelInfo.hotel_id)) {
        console.log('选择了当前酒店，无需切换')
        return
      }

      // 显示确认对话框
      uni.showModal({
        title: '切换酒店',
        content: `确认切换到"${newHotel.name}"？`,
        success: async (res) => {
          if (res.confirm) {
            await this.performHotelSwitch(this.selectedHotelIndex, newHotel)
          } else {
            // 用户取消，恢复原索引
            const oldIndex = this.hotelList.findIndex(
              (h) => String(h.hotel_id) === String(this.hotelInfo.hotel_id)
            )
            this.selectedHotelIndex = oldIndex >= 0 ? oldIndex : 0
          }
        },
      })
    },
    // 执行酒店切换（中文注释）
    async performHotelSwitch(newIndex, newHotel) {
      console.log('=== 开始执行酒店切换 ===')

      try {
        // 先验证目标酒店的使用期限（中文注释）
        const expireRes = await uniCloud.callFunction({
          name: 'fangtai-operater-login',
          data: {
            action: 'validateHotelExpire',
            hotel_id: newHotel.hotel_id,
          },
        })

        console.log('酒店期限验证结果:', expireRes.result)

        if (expireRes.result.code === 0) {
          const { expire_status, remaining_days, message, can_access } =
            expireRes.result

          // 如果酒店未设置期限或已过期，阻止切换（中文注释）
          if (!can_access) {
            uni.showModal({
              title: '无法切换酒店',
              content: message,
              showCancel: false,
              confirmText: '我知道了',
            })
            // 恢复原索引
            const oldIndex = this.hotelList.findIndex(
              (h) => String(h.hotel_id) === String(this.hotelInfo.hotel_id)
            )
            this.selectedHotelIndex = oldIndex >= 0 ? oldIndex : 0
            return
          }

          // 如果即将过期，显示提示但允许切换（中文注释）
          if (expire_status === 'expiring') {
            uni.showModal({
              title: '使用期限提醒',
              content: message,
              showCancel: false,
              confirmText: '我知道了',
            })
          }
        }

        const oldHotelName = this.hotelInfo.name
        const oldHotelId = this.hotelInfo.hotel_id

        // 1. 更新响应式状态（只在确认后才更新）
        this.selectedHotelIndex = newIndex
        this.hotelInfo = newHotel
        console.log('已更新组件状态')

        // 强制更新视图
        this.$forceUpdate()
        console.log('已强制更新视图')

        // 2. 持久化到本地存储
        try {
          uni.setStorageSync('fangtai_hotel', newHotel)
          console.log('已更新本地存储')
        } catch (storageErr) {
          console.error('本地存储更新失败:', storageErr)
          throw new Error('保存失败，请重试')
        }

        // 3. 更新后端记录
        try {
          await this.updateLastChanelHotel(newHotel)
          console.log('已更新后端记录')
        } catch (updateErr) {
          console.error('更新后端失败:', updateErr)
          // 不抛出错误，继续执行（后端更新失败不影响切换）
        }

        // 4. 记录日志
        try {
          await this.logHotelSwitch(
            oldHotelName,
            newHotel.name,
            newHotel.hotel_id
          )
          console.log('已记录切换日志')
        } catch (logErr) {
          console.error('记录日志失败:', logErr)
          // 不抛出错误，继续执行（日志失败不影响切换）
        }

        // 5. 显示成功提示
        uni.showToast({
          title: '已切换到' + newHotel.name,
          icon: 'success',
          duration: 1500,
        })

        // 6. 延迟后重新加载页面
        console.log('准备重新加载页面...')
        setTimeout(() => {
          uni.reLaunch({
            url: '/pages/fangtai/index',
            fail: (err) => {
              console.error('页面重载失败:', err)
              // 尝试使用 redirectTo 作为备选
              uni.redirectTo({
                url: '/pages/fangtai/index',
                fail: (err2) => {
                  console.error('页面跳转失败:', err2)
                },
              })
            },
          })
        }, 500)
      } catch (e) {
        console.error('切换酒店失败:', e)

        // 显示错误提示
        uni.showToast({
          title: e.message || '切换失败',
          icon: 'none',
          duration: 2000,
        })

        // 注意：不需要恢复 selectedHotelIndex
        // 因为页面会重新加载，会从 storage 重新读取正确的状态
      }
    },
    // 更新最后选择的酒店（中文注释）
    async updateLastChanelHotel(newHotel) {
      const accountType = this.operaterInfo.is_group_admin
        ? 'hotel_group'
        : 'hotel_operater'

      console.log('更新最后选择的酒店:', {
        accountType,
        operater_id: this.operaterInfo.operater_id,
        hotel_id: newHotel.hotel_id,
      })

      const result = await uniCloud.callFunction({
        name: 'fangtai-operater-login',
        data: {
          action: 'updateLastChanelHotel',
          account_type: accountType,
          operater_id: this.operaterInfo.operater_id,
          group_id: this.operaterInfo.group_id,
          hotel_id: newHotel.hotel_id,
        },
      })

      console.log('后端更新结果:', result)

      // 更新本地 operaterInfo
      this.operaterInfo.last_chanel_hotel_id = newHotel.hotel_id
      uni.setStorageSync('fangtai_operater', this.operaterInfo)
    },
    // 记录酒店切换日志（中文注释）
    async logHotelSwitch(oldName, newName, newHotelId) {
      const db = uniCloud.database()
      const now = Date.now()

      const formatTimeStr = (timestamp) => {
        const date = new Date(timestamp)
        return date
          .toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          })
          .replace(/\//g, '-')
      }

      const logData = {
        logs_id:
          'LOG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        logs_time: now,
        hotel_id: newHotelId,
        logs_time_str: formatTimeStr(now),
        operater_id: this.operaterInfo.operater_id,
        action: '切换酒店',
        detail: {
          remark: `从"${oldName}"切换到"${newName}"`,
        },
      }

      console.log('记录日志:', logData)

      const result = await db.collection('hotel_operater_logs').add(logData)
      console.log('日志记录结果:', result)
    },
    // 退出登录（中文注释）
    handleLogout() {
      try {
        uni.removeStorageSync('fangtai_token')
        uni.removeStorageSync('fangtai_operater')
        uni.removeStorageSync('fangtai_hotel')
        uni.removeStorageSync('fangtai_hotels')
        uni.removeStorageSync('fangtai_permissions')
        uni.redirectTo({ url: '/pages/fangtai/login' })
      } catch (e) {}
    },
    // 打开 OTA 截图识别 - 触发事件传递给父组件（中文注释）
    handleOpenOcrPreview() {
      console.log('🔍 [FangtaiNavHeader] 按钮被点击，触发事件')
      // 触发事件，让父组件 index.vue 处理弹窗打开逻辑
      this.$emit('open-ocr-preview')
    },
    // 打开记账本（中文注释）
    openAccBook() {
      this.showAccBook = true
      const nowStr = this.formatNow()
      this.accForm.book_time = nowStr
      this.accForm.book_ts = Date.now()
    },
    // 关闭记账本（中文注释）
    closeAccBook() {
      this.showAccBook = false
    },
    // 提交记账（中文注释）
    async submitAccBook() {
      // 读取并兜底 hotel_id/operater_id（中文注释）
      const hotelObj =
        this.hotelInfo && Object.keys(this.hotelInfo).length
          ? this.hotelInfo
          : uni.getStorageSync('fangtai_hotel') || {}
      const operObj =
        this.operaterInfo && Object.keys(this.operaterInfo).length
          ? this.operaterInfo
          : uni.getStorageSync('fangtai_operater') || {}
      const hotel = hotelObj.hotel_id || hotelObj._id || hotelObj.id
      const oper = operObj.operater_id || operObj._id || operObj.id
      if (!hotel || !oper) {
        console.warn('[acc-book] missing ids', { hotelObj, operObj })
        uni.showToast({ title: '未登录', icon: 'none' })
        return
      }
      if (!this.accForm.amount || Number(this.accForm.amount) <= 0) {
        uni.showToast({ title: '请输入金额', icon: 'none' })
        return
      }
      if (!this.accForm.category) {
        uni.showToast({ title: '请选择项目', icon: 'none' })
        return
      }
      if (!this.accForm.pay_type) {
        uni.showToast({ title: '请选择支付方式', icon: 'none' })
        return
      }
      try {
        const payload = { ...this.accForm, hotel_id: hotel, operater_id: oper }
        delete payload.book_ts
        payload.amount = Number(payload.amount)
        const tryActions = [
          'createAccBook',
          'accBookCreate',
          'acc_book_create',
          'create-acc-book',
        ]
        // 调试日志移除（中文注释）
        let lastResult = null
        for (const act of tryActions) {
          const resp = await uniCloud.callFunction({
            name: 'fangtai-manage',
            data: { action: act, data: payload },
          })
          // 调试日志移除（中文注释）
          lastResult = resp?.result
          if (lastResult && lastResult.code === 0) break
          if (
            !(
              lastResult &&
              typeof lastResult.message === 'string' &&
              lastResult.message.indexOf('未知的操作类型') !== -1
            )
          )
            break
        }
        // 最终兜底：不带 action 直接提交（后端已支持自动识别）（中文注释）
        if (!(lastResult && lastResult.code === 0)) {
          const flat = { ...payload }
          const resp = await uniCloud.callFunction({
            name: 'fangtai-manage',
            data: flat,
          })
          // 调试日志移除（中文注释）
          lastResult = resp?.result
        }
        if (lastResult && lastResult.code === 0) {
          uni.showToast({ title: '已保存', icon: 'success' })
          this.showAccBook = false
          this.resetForm()
        } else {
          uni.showToast({
            title: (lastResult && lastResult.message) || '保存失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error('[acc-book] submit error:', e)
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },
    // 重置表单（中文注释）
    resetForm() {
      const nowStr = this.formatNow()
      this.accForm = {
        io_type: '收入',
        amount: '',
        book_time: nowStr,
        book_ts: Date.now(),
        category: '',
        pay_type: '',
        remark: '',
      }
    },
    // 当前时间字符串（中文注释）
    formatNow() {
      const d = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
        d.getDate()
      )} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    },
    // 时间选择回调（中文注释）
    onPickTime(e) {
      const v = (e && (e.detail?.value ?? e.value)) || Date.now()
      const ts = typeof v === 'string' ? parseInt(v) : v
      this.accForm.book_ts = ts
      const d = new Date(ts)
      const pad = (n) => String(n).padStart(2, '0')
      this.accForm.book_time = `${d.getFullYear()}-${pad(
        d.getMonth() + 1
      )}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(
        d.getSeconds()
      )}`
    },
    // 切换使用向导显示状态（中文注释）
    toggleGuide() {
      this.$emit('toggle-guide')
    },
  },
}
</script>

<style scoped>
.nav-root {
  position: relative;
  z-index: 100; /* 导航栏层级 */
}
/* 确保导航栏内的按钮不会覆盖弹窗 */
.nav-root .right {
  position: relative;
  z-index: 1; /* 相对于导航栏的层级，不影响全局弹窗 */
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
}
.left {
  display: flex;
  align-items: center;
}
.center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
}
.nav-logo {
  width: 36px;
  height: 36px;
}
/* 软件版本标签样式（中文注释） */
.version-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  margin-left: 8px;
  white-space: nowrap;
  font-weight: 500;
}
/* 标准版门店 - 蓝色（中文注释） */
.version-tag.level-1 {
  background: #e8f4fd;
  color: #3498db;
  border: 1px solid #b8daef;
}
/* 旗舰版门店 - 金色（中文注释） */
.version-tag.level-2 {
  background: #fef9e7;
  color: #d68910;
  border: 1px solid #f9e79f;
}
/* 集团版门店 - 紫色（中文注释） */
.version-tag.level-3 {
  background: #f4ecf7;
  color: #8e44ad;
  border: 1px solid #d7bde2;
}
.hotel-picker {
  width: 300px;
  margin-right: 24px;
  position: relative;
}
/* 自定义下拉框样式（中文注释） */
.hotel-select-custom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 38px;
  padding: 6px 12px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  cursor: pointer;
  transition: all 0.2s ease;
  box-sizing: border-box;
}
.hotel-select-custom:hover {
  border-color: #3498db;
  background: linear-gradient(135deg, #ebf3fd 0%, #d6eaf8 100%);
}
.hotel-select-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hotel-select-arrow {
  font-size: 10px;
  color: #7f8c8d;
  margin-left: 8px;
}
/* 下拉列表遮罩（中文注释） */
.hotel-dropdown-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
}
/* 下拉列表容器（中文注释） */
.hotel-dropdown {
  position: absolute;
  top: 42px;
  left: 0;
  width: 100%;
  max-height: 300px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}
/* 下拉列表项（中文注释） */
.hotel-dropdown-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #f0f2f5;
}
.hotel-dropdown-item:last-child {
  border-bottom: none;
}
.hotel-dropdown-item:hover {
  background: #f5f7fa;
}
.hotel-dropdown-item.is-selected {
  background: #ecf5ff;
}
.hotel-dropdown-item.is-expired {
  background: #fef0f0;
}
.hotel-dropdown-item.is-expired .hotel-item-name,
.hotel-dropdown-item.is-not-set .hotel-item-name {
  color: #909399;
}
.hotel-dropdown-item.is-not-set {
  background: #fef0f0;
}
.hotel-dropdown-item.is-expiring {
  background: #fdf6ec;
}
.hotel-item-content {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  overflow: hidden;
}
.hotel-item-name {
  font-size: 14px;
  color: #2c3e50;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hotel-item-check {
  color: #409eff;
  font-size: 16px;
  font-weight: bold;
}
/* 到期状态标签（中文注释） */
.expire-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
}
.expire-tag.expired {
  background: #fde2e2;
  color: #f56c6c;
}
.expire-tag.expiring {
  background: #faecd8;
  color: #e6a23c;
}
/* H5 原生 select 样式 */
.hotel-select-native {
  width: 100%;
  height: 38px;
  padding: 6px 12px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  cursor: pointer;
  transition: all 0.2s ease;
}
.hotel-select-native:hover {
  border-color: #3498db;
  background: linear-gradient(135deg, #ebf3fd 0%, #d6eaf8 100%);
}
.hotel-select-native:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
.hotel-name-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  cursor: pointer;
  transition: all 0.2s ease;
}
.hotel-name-wrapper:hover {
  border-color: #3498db;
  background: linear-gradient(135deg, #ebf3fd 0%, #d6eaf8 100%);
}
.hotel-name {
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
}
.hotel-arrow {
  font-size: 10px;
  color: #7f8c8d;
  margin-left: 8px;
}
.hotel-name-single {
  width: 300px;
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  margin-right: 24px;
}
/* 到期日期标签样式（中文注释） */
.expire-date-tag {
  font-size: 12px;
  color: #7f8c8d;
  background: #f0f2f5;
  padding: 2px 8px;
  border-radius: 4px;
  margin-right: 16px;
  white-space: nowrap;
}
/* 即将过期时的警告样式（中文注释） */
.expire-date-tag.expire-warning {
  color: #e74c3c;
  background: #fdedec;
  font-weight: 500;
}
.tabs {
  display: flex;
  align-items: center;
}
.tab-item {
  padding: 0 16px;
  height: 48px;
  line-height: 48px;
  font-size: 13px;
  color: #5a6c7d;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  border-radius: 4px 4px 0 0;
}
.tab-item:hover {
  color: #3498db;
  background: rgba(52, 152, 219, 0.05);
}
.tab-item.active {
  color: #2980b9;
  font-weight: 500;
  background: linear-gradient(180deg, #ecf0f1 0%, #ffffff 100%);
}
.right {
  display: flex;
  align-items: center;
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
  padding: 4px 14px;
  font-size: 13px;
  color: #5a6c7d;
  background: linear-gradient(180deg, #ffffff 0%, #ecf0f1 100%);
  border: 1px solid #bdc3c7;
  border-radius: 4px;
  height: auto;
  line-height: normal;
}
.logout-btn:hover {
  color: #e74c3c;
  background: linear-gradient(180deg, #fdedec 0%, #fadbd8 100%);
  border-color: #e74c3c;
}
.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #fff;
  color: #2c3e50;
  font-size: 12px;
  cursor: pointer;
}
.icon-btn:hover {
  border-color: #3498db;
  color: #2980b9;
  background: #ebf3fd;
}
.icon-btn.guide-btn.active {
  border-color: #667eea;
  color: #667eea;
  background: #f0f0ff;
}
.icon {
  font-size: 14px;
}

/* 记账弹窗（中文注释） */
.acc-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 10998; /* 记账弹窗遮罩层级（中文注释） */
  backdrop-filter: blur(2px);
}
.acc-modal {
  position: fixed;
  top: 60px;
  right: 40px;
  width: 420px;
  height: 680px;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 10px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
  z-index: 10999; /* 记账弹窗内容层级（中文注释） */
  overflow: hidden;
}
.acc-modal.large {
  width: 520px;
}
.acc-header {
  padding: 12px 14px;
  border-bottom: 1px solid #eef1f3;
  font-weight: 600;
  color: #2c3e50;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.acc-close {
  cursor: pointer;
  color: #909399;
  font-size: 18px;
}
.acc-body {
  padding: 14px;
  display: grid;
  row-gap: 12px;
}
.acc-row {
  display: grid;
  grid-template-columns: 70px 1fr;
  align-items: center;
  column-gap: 10px;
}
.acc-label {
  color: #5a6c7d;
  font-size: 12px;
  text-align: right;
}
.seg {
  display: inline-flex;
  background: #f4f6f8;
  border: 1px solid #e1e5e9;
  border-radius: 6px;
  overflow: hidden;
}
.seg-item {
  padding: 6px 12px;
  font-size: 12px;
  color: #5a6c7d;
  cursor: pointer;
}
.seg-item.active {
  background: #3498db;
  color: #fff;
}
.acc-input {
  height: 34px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  padding: 0 10px;
  font-size: 12px;
  background: #fff;
}
.acc-input.readonly {
  display: flex;
  align-items: center;
  color: #34495e;
  background: #fff;
}
/* #ifdef H5 */
/* H5 平台：记账本弹窗内原生 select 样式（项目/支付方式下拉）（中文注释） */
.acc-select-native {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  background: #fff;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  font-size: 12px;
  color: #34495e;
  cursor: pointer;
  outline: none;
  box-sizing: border-box;
}
.acc-select-native:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
.acc-select-native:hover {
  border-color: #3498db;
}
/* #endif */
.acc-textarea {
  height: 200px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 12px;
  resize: vertical;
}
.acc-picker {
  height: 34px;
  display: flex;
  align-items: center;
}
.picker-block {
  width: 100%;
}
.acc-footer {
  padding: 12px 14px;
  border-top: 1px solid #eef1f3;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}
.btn.cancel {
  border: 1px solid #d5dbdb;
  background: #fff;
  color: #5a6c7d;
}
.btn.primary {
  border: 1px solid #3498db;
  background: #3498db;
  color: #fff;
}

/* 弹窗层级优化 - 统一提升到最高层 */
::v-deep .uni-popup {
  z-index: 10000 !important; /* 提升到最高层级 */
}
::v-deep .uni-popup__mask {
  background-color: rgba(44, 62, 80, 0.4);
  backdrop-filter: blur(3px);
  z-index: 10000 !important; /* 遮罩层同级 */
}
::v-deep .uni-popup__wrapper {
  position: fixed;
  z-index: 10001 !important; /* 弹窗内容层级更高 */
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 修复：H5 下 picker/日期选择器弹层被遮罩挡住导致“选项点不中”（中文注释）
 * 场景：记账弹窗有自己的 mask（acc-mask），而 uni-app H5 的 picker 弹层通常挂载到 body，
 * 如果其 z-index 小于 mask，会出现“列表能显示但无法点击/无法选中”的问题。
 */
::v-deep .uni-picker-container,
::v-deep .uni-picker-view,
::v-deep .uni-picker-view-wrapper,
::v-deep .uni-picker-view-mask,
::v-deep .uni-picker-view-content,
::v-deep .uni-datetime-picker {
  z-index: 12000 !important; /* 强制高于 acc-mask/acc-modal（中文注释） */
}
</style>
