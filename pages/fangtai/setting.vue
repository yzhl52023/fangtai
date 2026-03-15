<template>
  <!-- 设置中心布局（中文注释） -->
  <SettingLayout currentPage="system">
    <!-- 系统设置：直连 hotel 资料编辑（中文注释） -->
    <view class="panel">
      <text class="panel-title">系统设置</text>
      <view class="panel-body grid">
        <!-- 左侧：可编辑资料（中文注释） -->
        <view class="col left">
          <view class="section-title">可编辑信息</view>

          <!-- 酒店名称（中文注释） -->
          <view class="form-item">
            <text class="label">酒店名称</text>
            <input
              class="input"
              v-model.trim="form.name"
              placeholder="请输入酒店名称"
            />
          </view>

          <!-- 联系人（中文注释） -->
          <view class="form-item">
            <text class="label">联系人</text>
            <input
              class="input"
              v-model.trim="form.contact"
              placeholder="请输入联系人"
            />
          </view>

          <!-- 电话（中文注释） -->
          <view class="form-item">
            <text class="label">联系电话</text>
            <input
              class="input"
              v-model.trim="form.phone"
              placeholder="请输入联系电话"
            />
          </view>

          <!-- 地址（中文注释） -->
          <view class="form-item">
            <text class="label">酒店地址</text>
            <input
              class="input"
              v-model.trim="form.address"
              placeholder="请输入酒店地址"
            />
          </view>

          <!-- 入住/退房默认时间（中文注释） -->
          <view class="form-item two-cols">
            <view class="sub">
              <text class="label">默认入住时间</text>
              <picker
                class="time-picker"
                mode="time"
                :value="form.check_in_time_str"
                @change="(e) => onTimeChange('check_in', e)"
              >
                <view class="picker-value">{{
                  form.check_in_time_str || '请选择时间'
                }}</view>
              </picker>
            </view>
            <view class="sub">
              <text class="label">默认退房时间</text>
              <picker
                class="time-picker"
                mode="time"
                :value="form.check_out_time_str"
                @change="(e) => onTimeChange('check_out', e)"
              >
                <view class="picker-value">{{
                  form.check_out_time_str || '请选择时间'
                }}</view>
              </picker>
            </view>
          </view>

          <!-- 自动审核清洁任务（中文注释） -->
          <view class="form-item">
            <text class="label">自动审核清洁任务订单</text>
            <label style="display: flex; align-items: center; gap: 6px">
              <checkbox
                :checked="form.auto_shenhe_clean"
                @tap="toggleAutoAuditSetting"
              />
              <text class="small"
                >开启后，新订单自动从“待确认”进入“未完成”</text
              >
            </label>
          </view>

          <!-- 自动审核优先级策略（中文注释） -->
          <view class="form-item">
            <text class="label">自动审核优先级策略</text>
            <radio-group @change="onStrategyChange">
              <label class="radio-item">
                <radio
                  value="A"
                  :checked="form.auto_shenhe_clean_lunxun === 'A'"
                />
                <text class="radio-label">A: 优先填满高优先级人员</text>
              </label>
              <label class="radio-item">
                <radio
                  value="B"
                  :checked="form.auto_shenhe_clean_lunxun === 'B'"
                />
                <text class="radio-label"
                  >B: 保持轮询，但只在同优先级内轮询</text
                >
              </label>
            </radio-group>
          </view>

          <!-- 保存（中文注释） -->
          <view class="form-item">
            <button class="btn primary" :disabled="saving" @click="save">
              {{ saving ? '保存中...' : '保存设置' }}
            </button>
          </view>
        </view>

        <!-- 右侧：当前登录账号信息与改密（中文注释） -->
        <view class="col right">
          <view class="section-title">当前登录账号</view>
          <view class="ro-item"
            ><text class="ro-label">账号名称</text
            ><text class="ro-value">{{
              readonly.operater_name || '-'
            }}</text></view
          >
          <view class="ro-item"
            ><text class="ro-label">登录身份</text
            ><text class="ro-value">{{ loginRoleText || '-' }}</text></view
          >
          <view class="ro-item"
            ><text class="ro-label">所属酒店</text
            ><text class="ro-value">{{
              readonly.hotel_name || '-'
            }}</text></view
          >
          <view class="ro-item"
            ><text class="ro-label">最后登录时间</text
            ><text class="ro-value">{{
              formatDateTime(readonly.operater_last_login_time) || '-'
            }}</text></view
          >
          <view class="section-title" style="margin-top: 16px">酒店信息</view>
          <view class="ro-item"
            ><text class="ro-label">账号使用期限</text
            ><text
              class="ro-value"
              :class="{ 'expire-warning': isExpiringSoon }"
              >{{ readonly.expire_date_str || '未设置' }}</text
            ></view
          >
          <view class="ro-item"
            ><text class="ro-label">账号等级</text
            ><text
              class="ro-value account-level"
              :class="'level-' + readonly.account_level"
              >{{ accountLevelText }}</text
            ></view
          >
          <view class="ro-item"
            ><text class="ro-label">房间数量上限</text
            ><text
              class="ro-value"
              :class="{ 'not-set-warning': !readonly.rooms_num_limit }"
              >{{ readonly.rooms_num_limit || '未设置' }}</text
            ></view
          >

          <view class="section-title" style="margin-top: 20px">修改密码</view>
          <view class="form-item">
            <text class="label">旧密码</text>
            <input
              class="input"
              v-model.trim="pwd.password_old"
              placeholder="请输入旧密码"
              password
            />
          </view>
          <view class="form-item">
            <text class="label">新密码</text>
            <input
              class="input"
              v-model.trim="pwd.password_new"
              placeholder="请输入新密码"
              password
            />
          </view>
          <view class="form-item">
            <text class="label">确认新密码</text>
            <input
              class="input"
              v-model.trim="pwd.password_new_confirm"
              placeholder="请再次输入新密码"
              password
            />
          </view>
        </view>
      </view>
    </view>
  </SettingLayout>
</template>

<script>
// 引入布局与组件（中文注释）
import SettingLayout from './components/SettingLayout.vue' // 设置布局（中文注释）

export default {
  components: { SettingLayout }, // 注册组件（中文注释）
  computed: {
    // 判断账号是否即将过期（≤60天，用于显示警告样式，中文注释）
    isExpiringSoon() {
      if (!this.readonly.expire_date_str) {
        return false
      }
      const expireDateStr = this.readonly.expire_date_str
      const expireDate = new Date(expireDateStr + ' 23:59:59')
      if (isNaN(expireDate.getTime())) {
        return false
      }
      const now = new Date()
      const timeDiff = expireDate.getTime() - now.getTime()
      const remainingDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24))
      return remainingDays <= 60
    },
    // 账号等级文本（中文注释）
    accountLevelText() {
      const level = this.readonly.account_level
      if (level === 1) return '标准版门店'
      if (level === 2) return '旗舰版门店'
      if (level === 3) return '集团版门店'
      return '未设置'
    },
  },
  data() {
    return {
      // 表单数据（中文注释）
      form: {
        name: '', // 酒店名称（中文注释）
        contact: '', // 联系人（中文注释）
        phone: '', // 电话（中文注释）
        address: '', // 地址（中文注释）
        check_in_time: '', // 入住时间戳（中文注释）
        check_out_time: '', // 退房时间戳（中文注释）
        check_in_time_str: '', // 入住时间（HH:mm，仅用于UI）（中文注释）
        check_out_time_str: '', // 退房时间（HH:mm，仅用于UI）（中文注释）
        auto_shenhe_clean: false, // 自动审核清洁任务（中文注释）
        auto_shenhe_clean_lunxun: 'A', // 自动审核优先级策略：A=优先填满高优先级，B=同优先级内轮询（中文注释）
      },
      // 只读信息（中文注释）
      readonly: {
        account: '', // 账号（中文注释）
        hotel_name: '', // 所属酒店名称（中文注释）
        operater_name: '', // 当前登录操作员名称（中文注释）
        operater_last_login_time: '', // 操作员最后登录时间（中文注释）
        expire_date_str: '', // 账号使用期限（中文注释）
        account_level: 0, // 账号等级（中文注释）
        rooms_num_limit: 0, // 房间数量上限（中文注释）
      },
      // 改密数据（中文注释）
      pwd: {
        password_old: '', // 旧密码（中文注释）
        password_new: '', // 新密码（中文注释）
        password_new_confirm: '', // 新密码确认（中文注释）
      },
      // 基本上下文（中文注释）
      hotelId: '',
      operaterId: '',
      // 保存中（中文注释）
      saving: false,
      loginRoleText: '',
    }
  },
  onLoad() {
    // 初始化上下文并加载数据（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js') // 动态引入（中文注释）
      guardPage('setting') // 页面权限：系统设置 P007（resource_code: setting）（中文注释）
    } catch (e) {
      console.warn('[page-guard] setting failed or not loaded:', e)
    }
    this.initContext()
    this.loadProfile()
  },
  methods: {
    // 初始化上下文：获取 hotel_id 与 operater_id（中文注释）
    initContext() {
      try {
        const hotelInfo = uni.getStorageSync('fangtai_hotel') || {}
        const operaterInfo = uni.getStorageSync('fangtai_operater') || {}
        const pmsAccountType = uni.getStorageSync('pms_accountType') || ''
        this.hotelId = hotelInfo.hotel_id || ''
        const operId = operaterInfo.operater_id || ''
        this.operaterId = operId

        // 设置登录身份文本（中文注释）
        if (pmsAccountType === 'hotel_group') {
          this.loginRoleText = '集团管理员'
        } else if (pmsAccountType === 'hotel_operater') {
          this.loginRoleText = '酒店操作员'
        } else if (
          typeof operId === 'string' &&
          operId.indexOf('GROUP_ADMIN_') === 0
        ) {
          this.loginRoleText = '集团管理员'
        } else if (operId) {
          this.loginRoleText = '酒店操作员'
        } else {
          this.loginRoleText = ''
        }

        // 从本地存储读取操作员信息（中文注释）
        this.readonly.operater_name = operaterInfo.name || ''
        this.readonly.hotel_name = hotelInfo.name || ''

        // 兼容如有经纬度字段：lng/lat 或 longitude/latitude（中文注释）
        this.amapLng = hotelInfo.lng || hotelInfo.longitude || ''
        this.amapLat = hotelInfo.lat || hotelInfo.latitude || ''
        if (!this.hotelId || !this.operaterId) {
          uni.showToast({ title: 'Missing hotel or operater', icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: 'Init context failed', icon: 'none' })
      }
    },

    // 加载酒店资料（中文注释）
    async loadProfile() {
      try {
        uni.showLoading({ title: 'Loading...', mask: true })
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage', // 云函数名（中文注释）
          data: { action: 'getHotelProfile', hotel_id: this.hotelId }, // 入参（中文注释）
        })
        uni.hideLoading()
        if (!result || result.code !== 0) {
          uni.showToast({
            title: (result && result.message) || 'Load failed',
            icon: 'none',
          })
          return
        }
        const info = result.data || {}
        // 回填可编辑（中文注释）
        this.form.name = info.name || ''
        this.form.contact = info.contact || ''
        this.form.phone = info.phone || ''
        this.form.address = info.address || ''
        // 时间戳优先，兼容字符串（中文注释）
        this.form.check_in_time = this.pickTimestamp(
          info.check_in_time,
          info.check_in_time_str
        )
        this.form.check_out_time = this.pickTimestamp(
          info.check_out_time,
          info.check_out_time_str
        )
        // 仅保留时间部分用于UI（中文注释）
        this.form.check_in_time_str = this.pickTimePart(
          info.check_in_time_str,
          this.form.check_in_time
        )
        this.form.check_out_time_str = this.pickTimePart(
          info.check_out_time_str,
          this.form.check_out_time
        )
        // 回填只读（中文注释）
        this.readonly.account = info.account || ''
        this.readonly.expire_date_str = info.expire_date_str || ''
        this.readonly.account_level = Number(info.account_level) || 0
        this.readonly.rooms_num_limit = Number(info.rooms_num_limit) || 0

        // 从数据库实时读取操作员最后登录时间（中文注释）
        try {
          const operaterRes = await uniCloud.callFunction({
            name: 'fangtai-operater-login',
            data: { action: 'getOperaterInfo', operater_id: this.operaterId },
          })
          if (
            operaterRes &&
            operaterRes.result &&
            operaterRes.result.code === 0
          ) {
            const operaterData = operaterRes.result.data || {}
            this.readonly.operater_last_login_time =
              operaterData.last_login_time || ''
          }
        } catch (e) {
          console.warn('获取操作员信息失败:', e)
        }

        // 追加：读取自动审核开关（中文注释）
        try {
          const flagRes = await uniCloud.callFunction({
            name: 'fangtai_cleaner_manage',
            data: { action: 'get_auto_shenhe_clean', hotel_id: this.hotelId },
          })
          if (flagRes && flagRes.result && flagRes.result.code === 0) {
            this.form.auto_shenhe_clean = !!(
              flagRes.result.data && flagRes.result.data.auto_shenhe_clean
            )
          }
        } catch (e) {
          /* ignore */
        }
        // 读取自动审核优先级策略（中文注释）
        this.form.auto_shenhe_clean_lunxun =
          info.auto_shenhe_clean_lunxun || 'A'
      } catch (e) {
        uni.hideLoading()
        console.error('loadProfile error:', e)
        uni.showToast({ title: 'Network error', icon: 'none' })
      }
    },

    // 选择时间戳：优先毫秒，其次字符串解析（中文注释）
    pickTimestamp(ts, str) {
      try {
        if (typeof ts === 'number' && ts > 0) return ts
        if (typeof ts === 'string' && /^\d+$/.test(ts)) return Number(ts)
        if (typeof str === 'string' && str) {
          const safe = str.replace(/-/g, '/')
          const v = Date.parse(safe)
          return isNaN(v) ? '' : v
        }
      } catch (e) {}
      return ''
    },

    // 提取HH:mm时间部分（中文注释）
    pickTimePart(str, ts) {
      try {
        if (typeof str === 'string' && str.includes(':')) {
          const m = str.match(/(\d{2}:\d{2})/)
          if (m && m[1]) return m[1]
        }
        if (ts) {
          const d = new Date(Number(ts))
          if (!isNaN(d.getTime())) {
            const hh = String(d.getHours()).padStart(2, '0')
            const mm = String(d.getMinutes()).padStart(2, '0')
            return `${hh}:${mm}`
          }
        }
      } catch (e) {}
      return ''
    },

    // 时间变更（仅HH:mm），保存时拼接日期（中文注释）
    onTimeChange(type, e) {
      try {
        const timeStr = e && e.detail && e.detail.value ? e.detail.value : ''
        if (type === 'check_in') this.form.check_in_time_str = timeStr
        if (type === 'check_out') this.form.check_out_time_str = timeStr
      } catch (err) {}
    },

    // 格式化日期时间：yyyy-MM-dd HH:mm（中文注释）
    formatDateTime(v) {
      try {
        if (!v) return ''
        const d = new Date(Number(v))
        if (isNaN(d.getTime())) return ''
        const y = d.getFullYear()
        const m = String(d.getMonth() + 1).padStart(2, '0')
        const dd = String(d.getDate()).padStart(2, '0')
        const hh = String(d.getHours()).padStart(2, '0')
        const mm = String(d.getMinutes()).padStart(2, '0')
        return `${y}-${m}-${dd} ${hh}:${mm}`
      } catch (e) {
        return ''
      }
    },

    // 校验表单（中文注释）
    validate() {
      if (!this.form.name) {
        uni.showToast({ title: '请填写酒店名称', icon: 'none' })
        return false
      }
      if (!this.form.phone) {
        uni.showToast({ title: '请填写联系电话', icon: 'none' })
        return false
      }
      if (!this.form.check_in_time_str || !this.form.check_out_time_str) {
        uni.showToast({ title: '请选择默认入住/退房时间', icon: 'none' })
        return false
      }
      if (this.pwd.password_new) {
        if (!this.pwd.password_old) {
          uni.showToast({ title: '请输入旧密码', icon: 'none' })
          return false
        }
        if (this.pwd.password_new !== this.pwd.password_new_confirm) {
          uni.showToast({ title: '两次新密码不一致', icon: 'none' })
          return false
        }
      }
      return true
    },

    // 保存（中文注释）
    async save() {
      if (this.saving) return
      if (!this.validate()) return
      try {
        this.saving = true
        uni.showLoading({ title: 'Saving...', mask: true })
        const payload = {
          name: this.form.name,
          contact: this.form.contact,
          phone: this.form.phone,
          address: this.form.address,
          check_in_time_str: this.form.check_in_time_str,
          check_out_time_str: this.form.check_out_time_str,
          auto_shenhe_clean_lunxun: this.form.auto_shenhe_clean_lunxun,
        }
        if (this.pwd.password_new) {
          payload.password_old = this.pwd.password_old
          payload.password_new = this.pwd.password_new
        }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'updateHotelProfile',
            hotel_id: this.hotelId,
            payload,
            operater_id: this.operaterId,
          },
        })
        uni.hideLoading()
        if (!result || result.code !== 0) {
          uni.showToast({
            title: (result && result.message) || 'Save failed',
            icon: 'none',
          })
        } else {
          // 同步保存自动审核设置（中文注释）
          try {
            try {
              console.log(
                '[setting] will update auto_shenhe_clean:',
                this.form.auto_shenhe_clean
              )
            } catch (e) {}
            const up = await uniCloud.callFunction({
              name: 'fangtai_cleaner_manage',
              data: {
                action: 'update_auto_shenhe_clean',
                hotel_id: this.hotelId,
                value: !!this.form.auto_shenhe_clean,
                operater_id: this.operaterId,
              },
            })
            // 调试：打印写回结果（中文注释）
            try {
              console.log(
                '[setting] update_auto_shenhe_clean result:',
                up && up.result
              )
            } catch (e) {}
            if (!(up && up.result && up.result.code === 0)) {
              console.warn(
                '[setting] update_auto_shenhe_clean failed:',
                up && up.result && up.result.message
              )
            } else {
              // 再读一次验证（中文注释）
              const verify = await uniCloud.callFunction({
                name: 'fangtai_cleaner_manage',
                data: {
                  action: 'get_auto_shenhe_clean',
                  hotel_id: this.hotelId,
                },
              })
              try {
                console.log(
                  '[setting] verify auto_shenhe_clean after save:',
                  verify && verify.result
                )
              } catch (e) {}
            }
          } catch (e) {
            /* ignore */
          }
          uni.showToast({ title: '保存成功', icon: 'success' })
          // 清理改密字段（中文注释）
          this.pwd.password_old = ''
          this.pwd.password_new = ''
          this.pwd.password_new_confirm = ''
          // 刷新只读（中文注释）
          this.loadProfile()
        }
      } catch (e) {
        uni.hideLoading()
        console.error('save error:', e)
        uni.showToast({ title: 'Network error', icon: 'none' })
      } finally {
        this.saving = false
      }
    },
    // 切换自动审核（中文注释）
    toggleAutoAuditSetting() {
      // 显式切换勾选状态（中文注释）
      try {
        // 捕获（中文注释）
        this.form.auto_shenhe_clean = !this.form.auto_shenhe_clean // 切换（中文注释）
        try {
          console.log(
            '[setting] toggleAutoAuditSetting:',
            this.form.auto_shenhe_clean
          )
        } catch (e) {}
      } catch (e) {}
    },
    // 优先级策略变更（中文注释）
    onStrategyChange(e) {
      try {
        const value = e && e.detail && e.detail.value
        if (value === 'A' || value === 'B') {
          this.form.auto_shenhe_clean_lunxun = value
          try {
            console.log('[setting] onStrategyChange:', value)
          } catch (e) {}
        }
      } catch (e) {}
    },
  },
}
</script>

<style scoped>
/* 外层卡片（中文注释） */
.panel {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 10px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  width: 50%;
  margin: 0;
}
.panel-title {
  font-size: 16px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 12px;
}
.panel-body.grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 16px;
}

/* 列与标题（中文注释） */
.col {
  background: #fff;
  border: 1px solid #eef2f5;
  border-radius: 8px;
  padding: 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.col.right {
  align-self: start;
}
.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #34495e;
  margin-bottom: 10px;
  border-bottom: 1px solid #eef2f5;
  padding-bottom: 8px;
}

/* 表单（中文注释） */
.form-item {
  display: grid;
  gap: 6px;
  margin-bottom: 12px;
}
.form-item.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.form-item .sub {
  display: grid;
  gap: 6px;
}
.label {
  font-size: 12px;
  color: #5a6c7d;
  font-weight: 600;
}
.input {
  height: 34px;
  line-height: 34px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  padding: 0 10px;
  font-size: 13px;
  background: #fff;
}
.picker-value {
  height: 34px;
  line-height: 34px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0 12px;
  font-size: 13px;
  background: #fff;
  color: #606266;
}
.action-row {
  display: flex;
  gap: 8px;
}
.time-picker {
  width: 100%;
}

/* 只读（中文注释） */
.ro-item {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dashed #eef2f5;
  padding: 8px 2px;
}
.ro-label {
  color: #7f8c8d;
  font-size: 12px;
}
.ro-value {
  color: #2c3e50;
  font-size: 12px;
  font-weight: 600;
}
/* 即将过期警告样式（中文注释） */
.ro-value.expire-warning {
  color: #e74c3c;
  font-weight: 700;
}
/* 账号等级样式（中文注释） */
.ro-value.account-level {
  font-weight: 700;
}
.ro-value.account-level.level-1 {
  color: #7f8c8d;
}
.ro-value.account-level.level-2 {
  color: #3498db;
}
.ro-value.account-level.level-3 {
  color: #9b59b6;
}
/* 未设置警告样式（中文注释） */
.ro-value.not-set-warning {
  color: #e74c3c;
}

/* 按钮（中文注释） */
.btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  border: 1px solid #d5dbdb;
  background: #fff;
  color: #34495e;
}
.btn.primary {
  border-color: #3498db;
  background: #3498db;
  color: #fff;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Radio 样式（中文注释） */
.radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  cursor: pointer;
}
.radio-label {
  font-size: 13px;
  color: #34495e;
}
.small {
  font-size: 12px;
  color: #7f8c8d;
}
</style>
