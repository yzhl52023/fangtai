<template>
  <!-- 通通锁 - 配置详情页（中文注释） -->
  <view class="container">
    <FangtaiNavHeader v-if="!isModal" active="locks" />
    <view class="body">
      <view class="main">
        <!-- 顶部工具行（返回 + 保存）（中文注释） -->
        <view class="filters">
          <view class="filter-row">
            <view class="page-title" style="flex:1; text-align:left;">配置</view>
            <button class="pg-btn primary" @click="saveAll" :disabled="saving">{{ saving ? '保存中...' : '保存设置' }}</button>
            <button v-if="isModal" class="pg-btn" @click="onBack">关闭</button>
          </view>
        </view>

        <!-- 基本信息（中文注释） -->
        <view class="card">
          <view class="card-title">基本信息</view>
          <view class="kv">
            <view class="row"><text class="key">lockId</text><text class="val">{{ detail.lockId }}</text></view>
            <view class="row"><text class="key">lockName</text><text class="val">{{ detail.lockName }}</text></view>
            <view class="row"><text class="key">lockAlias</text><text class="val">{{ detail.lockAlias }}</text></view>
            <view class="row"><text class="key">lockMac</text><text class="val">{{ detail.lockMac }}</text></view>
            <view class="row"><text class="key">battery</text><text class="val">{{ detail.electricQuantity }}%</text></view>
            <view class="row"><text class="key">hasGateway</text><text class="val">{{ detail.hasGateway === 1 ? '是' : '否' }}</text></view>
            <view class="row"><text class="key">WiFi省电模式</text><text class="val">{{ settings[10]===1 ? '开启' : '关闭' }}</text></view>
            <view class="row"><text class="key">featureValue</text><text class="val">{{ detail.featureValue }}</text></view>
            <view class="row"><text class="key">bindDate</text><text class="val">{{ fmt(detail.bindDate || detail.date) }}</text></view>
          </view>
        </view>

        <!-- 常规配置项（无需网关）（中文注释） -->
        <view class="card">
          <view class="card-title">常规配置（可离线设置）</view>
          <view class="formgrid">
            <view class="form-item">
              <text class="label">锁名称</text>
              <input class="input" v-model="lockAliasEdit" placeholder="请输入锁名称" />
            </view>
            <view class="form-item">
              <text class="label">管理员开锁密码</text>
              <input class="input" v-model="adminPasscodeEdit" placeholder="新密码，留空不修改" password="true" />
            </view>
            <view class="form-item">
              <text class="label">反锁开关</text>
              <switch :checked="settings[2]===1" @change="e=>onToggle(2,e)" />
            </view>
            <view class="form-item">
              <text class="label">防撬通知开关</text>
              <switch :checked="settings[3]===1" @change="e=>onToggle(3,e)" />
            </view>
            <view class="form-item">
              <text class="label">重置键开关</text>
              <switch :checked="settings[4]===1" @change="e=>onToggle(4,e)" />
            </view>
            <view class="form-item">
              <text class="label">锁声音开关</text>
              <switch :checked="settings[6]===1" @change="e=>onToggle(6,e)" />
            </view>
            <view class="form-item">
              <text class="label">音量(0~5)</text>
              <picker mode="selector" :range="volumeOptions" :value="volumeIndex" @change="onVolumeChange">
                <view class="select">{{ volumeOptions[volumeIndex] }}</view>
              </picker>
            </view>
            <view class="form-item">
              <text class="label">双重验证</text>
              <switch :checked="settings[12]===1" @change="e=>onToggle(12,e)" />
            </view>
          </view>
        </view>

        <!-- 高级配置项（需要网关或蓝牙）（中文注释）-->
        <view class="card">
          <view class="card-header">
            <view class="card-title">网关配置（云端远程）</view>
            <view v-if="!hasGateway" class="warning-badge">网关离线</view>
          </view>
          <view v-if="!hasGateway" class="info-tip">
            <text class="info-icon">ℹ️</text>
            <text class="info-text">当前网关离线，配置已提交到云端，将在锁下次联网时自动同步。如需立即生效，请使用通通锁APP通过蓝牙直连设置。</text>
          </view>
          <view class="formgrid">
            <view class="form-item">
              <text class="label">常开模式</text>
              <switch :checked="settings[5]===1" @change="e=>onToggle(5,e)" />
            </view>
            <view class="form-item">
              <text class="label">开门方向</text>
              <picker mode="selector" :range="doorOptions" :value="doorIndex" @change="onDoorChange">
                <view class="select">{{ doorOptions[doorIndex] }}</view>
              </picker>
            </view>
            <view class="form-item">
              <text class="label">自动上锁时间(秒)</text>
              <input class="input" v-model="settings[9]" placeholder="秒" type="number" @input="onAutoLockInput" @blur="onAutoLockBlur" />
              <button class="pg-btn" @click="onSaveAutoLock">立即设置</button>
              <button class="pg-btn" @click="onVerifyAutoLock">查询确认</button>
            </view>
            <view class="form-item">
              <text class="label">WiFi省电模式</text>
              <switch :checked="settings[10]===1" @change="e=>onToggle(10,e)" />
            </view>
            <view class="form-item">
              <text class="label">门未关报警(秒)</text>
              <input class="input" v-model="settings[11]" placeholder="秒" type="number" />
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'

export default {
  components: { FangtaiNavHeader },
  data() {
    return {
      lockId: '', // 当前锁ID（中文注释）
      hotelId: '', // 酒店ID（中文注释）
      operaterId: '', // 操作员ID（中文注释）
      detail: {}, // 锁详情（中文注释）
      original: {}, // 原始配置（中文注释）
      settings: { 2:0, 3:0, 4:0, 5:0, 6:0, 7:1, 8:3, 9:0, 10:0, 11:0, 12:0 }, // 可编辑值（中文注释）
      doorOptions: ['1-左开门','2-右开门'],
      doorIndex: 0,
      volumeOptions: ['0','1','2','3','4','5'],
      volumeIndex: 3,
      saving: false,
      hasGateway: false, // 是否有网关（中文注释）
      lockAliasEdit: '', // 可编辑锁名称（中文注释）
      originalAlias: '', // 原始锁名称（中文注释）
      adminPasscodeEdit: '', // 待设置的管理员开锁密码（中文注释）
      autoLockTouched: false, // 是否手动改动过自动上锁时间（中文注释）
      hotelId: '' // 当前酒店ID（用于读取ttlock_setting与token，中文注释）
    }
  },
  props: { isModal: { type: Boolean, default: false }, lockIdProp: { type: [Number, String], default: '' } },
  created() {
    // 获取操作员ID（中文注释）
    try {
      const operaterInfo = uni.getStorageSync('fangtai_operater') || {}; // 从本地存储读取操作员信息（中文注释）
      this.operaterId = operaterInfo.operater_id || ''; // 保存操作员ID（中文注释）
    } catch (e) {
      console.error('读取操作员信息失败:', e); // 错误日志（中文注释）
    }
    
    // 弹窗子组件初次挂载：若父级已传入 lockIdProp，则立即加载详情（中文注释）
    if (this.lockIdProp) {
      this.lockId = Number(this.lockIdProp)
      this.initHotelId() // 初始化酒店ID（中文注释）
      this.loadDetail()
    }
  },
  async onLoad(query) {
    // 进入配置页前校验 L006：locks_config（中文注释）
    try {
      const { guardAction } = require('@/utils/permission.js')
      console.log('[tt_lock_detail] onLoad guardAction locks_config')
      const ok = await guardAction('locks_config')
      if (!ok) { return }
    } catch (e) { console.warn('[tt_lock_detail] guardAction error:', e) }
    const qid = query && query.lockId ? Number(query.lockId) : ''
    this.lockId = qid || this.lockIdProp || ''
    this.initHotelId() // 初始化酒店ID（中文注释）
    this.loadDetail()
  },
  watch: {
    // 作为弹窗子组件时，依赖父组件传入的 lockIdProp（中文注释）
    lockIdProp(newVal) {
      if (newVal && String(newVal) !== String(this.lockId)) {
        this.lockId = Number(newVal)
        this.loadDetail()
      }
    }
  },
  methods: {
    // 初始化酒店ID：从本地缓存 fangtai_hotel 获取（中文注释）
    initHotelId() {
      try { // 开始异常捕获（中文注释）
        const hotelData = uni.getStorageSync('fangtai_hotel') // 读取缓存（中文注释）
        const hotel = typeof hotelData === 'string' ? JSON.parse(hotelData) : hotelData // 兼容字符串（中文注释）
        this.hotelId = (hotel && hotel.hotel_id) ? hotel.hotel_id : '' // 赋值酒店ID（中文注释）
      } catch (e) { // 捕获异常（中文注释）
        this.hotelId = '' // 兜底为空（中文注释）
      }
    },
    // 调试输出（仅在 debugMode 开启时打印）（中文注释）
    logDebug(label, payload) {
      try {
        const enable = true // 本地开发默认开启；上线可改为 false 或基于环境变量（中文注释）
        if (!enable) return
        // 将对象安全序列化（中文注释）
        const safe = (v)=>{
          try { return typeof v === 'string' ? v : JSON.stringify(v) } catch (_) { return String(v) }
        }
        console.log(`[tt_lock_detail][debug] ${label}:`, payload && payload.result ? { result: payload.result, raw: safe(payload) } : payload)
      } catch (_) {}
    },
    fmt(ts) { if (!ts) return ''; const d = new Date(ts); const p=n=>(''+n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}` },
    onBack() { this.isModal ? this.$emit('close') : uni.navigateBack({ delta: 1 }) },
    async loadDetail() {
      if (!this.lockId) return
      try {
        const res = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'detail', data: { lockId: this.lockId, hotel_id: this.hotelId } } }) // 附带hotel_id（中文注释）
        this.logDebug('detail resp', res) // 打印详情返回（中文注释）
        const d = (res.result && res.result.data) || {}
        this.detail = { ...d }
        // 检查是否有网关（中文注释）
        this.hasGateway = d.hasGateway === 1
        // 初始化可编辑锁名称（中文注释）
        this.lockAliasEdit = d.lockAlias || ''
        this.originalAlias = d.lockAlias || ''
        // 初始化可配置项（根据API实际返回字段映射，中文注释）
        // 2-反锁开关：privacyLock (1=开启, 2=关闭)（中文注释）
        this.settings[2] = d.privacyLock === 1 ? 1 : 0
        // 3-防撬通知开关：tamperAlert (1=开启, 2=关闭)（中文注释）
        this.settings[3] = d.tamperAlert === 1 ? 1 : 0
        // 4-重置键开关：resetButton (1=开启, 2=关闭)（中文注释）
        this.settings[4] = d.resetButton === 1 ? 1 : 0
        // 5-常开模式：passageMode (1=开启, 2=关闭)（中文注释）
        this.settings[5] = d.passageMode === 1 ? 1 : 0
        // 6-锁声音开关：lockSound (1=开启, 2=关闭)（中文注释）
        this.settings[6] = d.lockSound === 1 ? 1 : 0
        // 7-开门方向：openDirection (0=左开门, 1=右开门, 2=右开门)（中文注释）
        // 页面：1=左开门, 2=右开门；API：0=左开门, 1=右开门, 2=右开门（中文注释）
        this.settings[7] = (d.openDirection === 0) ? 1 : 2
        // 8-音量：soundVolume (0-5)（中文注释）
        this.settings[8] = typeof d.soundVolume === 'number' ? d.soundVolume : 3
        // 9-自动上锁时间：autoLockTime（秒）（中文注释）
        this.settings[9] = d.autoLockTime || 0
        // 10-WiFi省电模式：优先查询设置项 type=10（1=开 2=关），未取到则默认0显示为关闭（中文注释）
        try {
          const ps = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'querySetting', data: { lockId: this.lockId, type: 10, hotel_id: this.hotelId } } }) // 附带hotel_id（中文注释）
          const val = ps && ps.result && ps.result.data && ps.result.data.value
          if (val !== undefined && val !== null) {
            const num = Number(val)
            this.settings[10] = (num === 1) ? 1 : 0 // 1=开启 其他按关闭处理（中文注释）
          } else {
            this.settings[10] = 0
          }
        } catch (_) { this.settings[10] = 0 }
        // 11-门未关报警时间：暂无对应字段，默认0（中文注释）
        this.settings[11] = 0
        // 12-双重验证：doubleVerification (1=开启, 2=关闭)（中文注释）
        this.settings[12] = d.doubleVerification === 1 ? 1 : 0
        this.doorIndex = this.settings[7] === 2 ? 1 : 0
        this.volumeIndex = Math.min(5, Math.max(0, Number(this.settings[8] || 3)))
        this.original = JSON.parse(JSON.stringify(this.settings))
      } catch (e) {
        console.error('[tt_lock_detail] loadDetail异常:', e)
        uni.showToast({ title: '读取详情失败', icon: 'none' })
      }
    },
    onToggle(key, e) { this.settings[key] = e.detail.value ? 1 : 0 },
    onDoorChange(e) { this.doorIndex = e.detail.value; this.settings[7] = this.doorIndex === 1 ? 2 : 1 },
    onVolumeChange(e) { this.volumeIndex = e.detail.value; this.settings[8] = Number(this.volumeOptions[this.volumeIndex]) },
    onAutoLockInput(e) { // 监听自动上锁时间输入，标记为手动改动（中文注释）
      try {
        const val = (e && e.detail && e.detail.value) || (e && e.target && e.target.value) || this.settings[9]
        const num = Math.max(0, Number(val || 0))
        this.settings[9] = num
        this.autoLockTouched = true
        this.logDebug('onAutoLockInput', { raw: val, num })
      } catch (_) {}
    },
    onAutoLockBlur(e) { // 失焦再兜底一次（中文注释）
      try {
        const val = (e && e.detail && e.detail.value) || (e && e.target && e.target.value) || this.settings[9]
        const num = Math.max(0, Number(val || 0))
        this.settings[9] = num
        this.autoLockTouched = true
        this.logDebug('onAutoLockBlur', { raw: val, num })
      } catch (_) {}
    },
    async saveAll() {
      const changes = []
      Object.keys(this.settings).forEach(k => { 
        const key = Number(k); 
        if (String(this.settings[key]) !== String(this.original[key])) { 
          changes.push({ key, val: this.settings[key] }) 
        } 
      })
      // 若自动上锁时间被手动改动过，即使与原值相同也强制提交（中文注释）
      if (this.autoLockTouched && !changes.find(it => it.key === 9)) {
        changes.push({ key: 9, val: this.settings[9] })
        this.logDebug('force include key=9 by touched', { value: this.settings[9], original: this.original[9] })
      }
      // 判断是否修改了锁名称（中文注释）
      const aliasChanged = String(this.lockAliasEdit || '') !== String(this.originalAlias || '')
      // 判断是否需要更新管理员密码：有填写即视为需要更新（中文注释）
      const adminPwdChanged = !!(this.adminPasscodeEdit && String(this.adminPasscodeEdit).trim())
      if (!changes.length && !aliasChanged && !adminPwdChanged) { 
        uni.showToast({ title: '无改动', icon: 'none' }); 
        return 
      }
      this.saving = true
      const successList = []
      const failList = []
      try {
        // 先处理不需要网关的：修改锁名称（中文注释）
        if (aliasChanged) {
          const params = { lockId: this.lockId, lockAlias: String(this.lockAliasEdit || ''), old_lock_alias: this.originalAlias || '' }
          this.logDebug('renameLock req', params) // 打印请求参数（中文注释）
          const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'renameLock', data: { ...params, hotel_id: this.hotelId, operater_id: this.operaterId } } }) // 附带hotel_id和operater_id（中文注释）
          this.logDebug('renameLock resp', r) // 打印响应（中文注释）
          if (r.result && r.result.code === 0) {
            successList.push('rename')
          } else {
            console.error('[tt_lock_detail] 锁名称修改失败，result=', JSON.stringify(r.result))
            failList.push({ key: 'rename', error: r.result })
          }
        }
        // 再处理需要网关（或上线同步）的：管理员开锁密码（中文注释）
        if (adminPwdChanged) {
          // 校验管理员密码为6~9位数字（中文注释）
          const pwd = String(this.adminPasscodeEdit).trim()
          if (!/^\d{6,9}$/.test(pwd)) {
            uni.showToast({ title: '管理员密码需为6~9位数字', icon: 'none' })
            throw new Error('invalid admin passcode format')
          }
          // 根据网关状态选择changeType：有网关=2，无网关=1（中文注释）
          const changeType = this.hasGateway ? 2 : 1
          const params = { lockId: this.lockId, adminPasscode: pwd, changeType }
          this.logDebug('updateAdminPasscode req', params) // 打印请求参数（中文注释）
          const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'updateAdminPasscode', data: { ...params, hotel_id: this.hotelId, operater_id: this.operaterId } } }) // 附带hotel_id和operater_id（中文注释）
          this.logDebug('updateAdminPasscode resp', r) // 打印响应（中文注释）
          if (r.result && r.result.code === 0) {
            successList.push('adminPasscode')
          } else {
            console.error('[tt_lock_detail] 管理员开锁密码修改失败，result=', JSON.stringify(r.result))
            failList.push({ key: 'adminPasscode', error: r.result })
          }
        }
        // 保存前打印本次变更项与网关状态（中文注释）
        this.logDebug('saveAll changes', { hasGateway: this.hasGateway, changes })
        for (const c of changes) {
          // 特殊处理：常开模式使用专用API（中文注释）
          if (c.key === 5) {
            // 5-常开模式：优先尝试 type=2（网关/WiFi 直设），失败则回退至 type=1；关闭用 type=3（中文注释）
            const wantOn = (c.val === 1 || c.val === '1')
            const tryTypes = wantOn ? [2, 1] : [3]
            let ok = false
            let lastErr = null
            for (const t of tryTypes) {
              const params = {
                lockId: this.lockId, // 锁ID（中文注释）
                passageMode: wantOn ? 1 : 2, // 1开启常开 2关闭常开（中文注释）
                type: t, // 设置方式：优先 2（网关/WiFi直设），失败回退 1（中文注释）
                isAllDay: 1, // 按接口要求：全天（中文注释）
                autoUnlock: 1 // 常开开始自动开门（中文注释）
              }
              this.logDebug('configurePassageMode try', params) // 调试（中文注释）
              const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'configurePassageMode', data: { ...params, hotel_id: this.hotelId, operater_id: this.operaterId } } }) // 附带hotel_id和operater_id（中文注释）
              this.logDebug('configurePassageMode resp', r) // 打印响应（中文注释）
              if (r.result && r.result.code === 0) { ok = true; break }
              lastErr = r && r.result
            }
            if (ok) {
              successList.push(c.key)
            } else {
              console.error('[tt_lock_detail] 常开模式保存失败，lastErr=', JSON.stringify(lastErr))
              failList.push({ key: c.key, error: lastErr })
            }
            continue // 跳过通用处理（中文注释）
          }
          
          // 通用处理：其他配置使用 updateSetting（中文注释）
          let apiValue = c.val
          const switchTypes = [2, 3, 4, 6, 10, 12] // 开关类型（不含5-常开模式）（中文注释）
          
          if (switchTypes.includes(c.key)) {
            // 开关类型：页面0=关闭转为API的2，页面1=开启对应API的1（中文注释）
            apiValue = (c.val === 1 || c.val === '1') ? 1 : 2
          } else if (c.key === 7) {
            // 7-开门方向：页面1=左开门转为API的0，页面2=右开门转为API的1或2（中文注释）
            apiValue = (c.val === 1 || c.val === '1') ? 0 : 1
          } else if (c.key === 8) {
            // 8-音量：直接使用数值（中文注释）
            apiValue = Number(c.val)
          } else if (c.key === 9) {
            // 9-自动上锁时间：使用专用API setAutoLockTime（中文注释）
            // 校验数值：取整、限制范围5~300、四舍五入到5的倍数（中文注释）
            const raw = Number(c.val)
            let seconds = isNaN(raw) ? 0 : Math.round(raw) // 取整（中文注释）
            seconds = Math.max(5, Math.min(300, seconds)) // 限制范围（中文注释）
            seconds = Math.round(seconds / 5) * 5 // 转为5的倍数（中文注释）
            // 若网关离线则直接判定失败并提示（中文注释）
            if (!this.hasGateway) {
              uni.showToast({ title: '网关离线，无法设置自动上锁', icon: 'none' })
              failList.push({ key: c.key, error: { code: 503, message: 'gateway offline' } })
              continue
            }
            const params = { lockId: this.lockId, time: seconds }
            this.logDebug('setAutoLockTime req', params) // 打印请求参数（中文注释）
            const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'setAutoLockTime', data: { ...params, hotel_id: this.hotelId, operater_id: this.operaterId } } }) // 附带hotel_id和operater_id（中文注释）
            this.logDebug('setAutoLockTime resp', r) // 打印响应（中文注释）
            if (r.result && r.result.code === 0) {
              successList.push(c.key)
            } else {
              console.error('[tt_lock_detail] 自动上锁时间保存失败，result=', JSON.stringify(r.result))
              failList.push({ key: c.key, error: r.result })
            }
            continue
          } else if (c.key === 11) {
            // 11-门未关报警：仍使用通用 updateSetting（中文注释）
            apiValue = Number(c.val)
          }
          
          const params = { lockId: this.lockId, settingType: c.key, settingValue: apiValue }
          this.logDebug('updateSetting req', params) // 打印请求参数（中文注释）
          const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'updateSetting', data: { ...params, hotel_id: this.hotelId, operater_id: this.operaterId } } }) // 附带hotel_id和operater_id（中文注释）
          this.logDebug('updateSetting resp', r) // 打印响应（中文注释）
          if (r.result && r.result.code === 0) {
            successList.push(c.key)
          } else {
            console.error('[tt_lock_detail] settingType', c.key, '保存失败，result=', JSON.stringify(r.result))
            failList.push({ key: c.key, error: r.result })
          }
        }
        // 统一结果处理：支持“全部成功 / 部分成功 / 全部失败”（中文注释）
        if (failList.length === 0) {
          // 全部成功（中文注释）
          this.original = JSON.parse(JSON.stringify(this.settings))
          this.originalAlias = this.lockAliasEdit
          this.adminPasscodeEdit = ''
          this.autoLockTouched = false
          uni.showToast({ title: '保存成功', icon: 'success' })
          setTimeout(() => { this.loadDetail() }, 3000) // 成功后刷新（中文注释）
        } else if (successList.length > 0) {
          // 部分成功（中文注释）
          uni.showToast({ title: '部分设置保存失败: ' + failList.map(f => 'type' + f.key).join(', '), icon: 'none' })
          setTimeout(() => { this.loadDetail() }, 3000) // 刷新同步实际状态（中文注释）
        } else {
          // 全部失败（中文注释）
          uni.showToast({ title: '保存失败: ' + failList.map(f => 'type' + f.key).join(', '), icon: 'none' })
        }
        // 弹窗模式下：通知父级并交由父级关闭弹窗与刷新列表（中文注释）
        if (this.isModal) {
          this.$emit('saved', { lockId: this.lockId })
        }
      } catch (e) {
        console.error('[tt_lock_detail] saveAll异常:', e)
        uni.showToast({ title: '保存失败: ' + (e.message || e), icon: 'none' })
      } finally {
        this.saving = false
      }
    }
    ,async onSaveAutoLock() { // 单独保存自动上锁时间（中文注释）
      try {
        if (!this.lockId) { uni.showToast({ title: '无效的锁ID', icon: 'none' }); return }
        if (!this.hasGateway) { uni.showToast({ title: '网关离线，无法设置自动上锁', icon: 'none' }); return }
        const raw = Number(this.settings[9])
        let seconds = isNaN(raw) ? 0 : Math.round(raw)
        seconds = Math.max(5, Math.min(300, seconds))
        seconds = Math.round(seconds / 5) * 5
        const params = { lockId: this.lockId, time: seconds }
        this.logDebug('onSaveAutoLock req', params)
        const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'setAutoLockTime', data: { ...params, hotel_id: this.hotelId } } }) // 附带hotel_id（中文注释）
        this.logDebug('onSaveAutoLock resp', r)
        if (r.result && r.result.code === 0) {
          uni.showToast({ title: '设置成功', icon: 'success' })
          // 立即发起一次确认查询（中文注释）
          try {
            const once = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'queryAutoLockTime', data: { lockId: this.lockId, hotel_id: this.hotelId } } }) // 附带hotel_id（中文注释）
            const onceVal = once && once.result && once.result.data && Number(once.result.data.autoLockTime)
            this.logDebug('verify after set (once)', { parsed: onceVal, raw: once })
            if (!isNaN(onceVal)) {
              if (onceVal === seconds) {
                this.settings[9] = seconds
                uni.showToast({ title: `已生效: ${seconds}s`, icon: 'success' })
                setTimeout(() => { this.loadDetail() }, 1000)
                return
              }
            }
          } catch (_) {}
          // 若一次性确认未命中，则启动轮询确认，避免 detail 接口缓存导致的显示滞后（中文注释）
          this.pollVerifyAutoLock(seconds, 6, 2000)
        } else {
          uni.showToast({ title: '设置失败', icon: 'none' })
        }
      } catch (e) {
        console.error('[tt_lock_detail] onSaveAutoLock异常:', e)
        uni.showToast({ title: '设置失败', icon: 'none' })
      }
    }
    ,async pollVerifyAutoLock(expectedSeconds, maxAttempts = 5, intervalMs = 2000) { // 轮询查询自动上锁时间直至匹配或超时（中文注释）
      try {
        let attempt = 0 // 当前尝试次数（中文注释）
        const timer = setInterval(async () => { // 定时器轮询（中文注释）
          attempt++ // 递增尝试次数（中文注释）
          try {
            const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'queryAutoLockTime', data: { lockId: this.lockId, hotel_id: this.hotelId } } }) // 云函数查询（附带hotel_id，中文注释）
            const val = r && r.result && r.result.data && Number(r.result.data.autoLockTime)
            this.logDebug('pollVerifyAutoLock resp', { attempt, parsed: val, raw: r }) // 打印调试（中文注释）
            if (val === expectedSeconds) { // 命中目标（中文注释）
              clearInterval(timer) // 清除轮询（中文注释）
              this.settings[9] = expectedSeconds // 同步本地显示（中文注释）
              uni.showToast({ title: `已生效: ${expectedSeconds}s`, icon: 'success' }) // 提示成功（中文注释）
              // 命中后再刷新一次详情用于其他字段同步（中文注释）
              setTimeout(() => { this.loadDetail() }, 1000)
            } else if (attempt >= maxAttempts) { // 超过次数（中文注释）
              clearInterval(timer) // 清除轮询（中文注释）
              // 兜底：再调用一次 detail 查询显示（中文注释）
              try {
                const d = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'detail', data: { lockId: this.lockId, hotel_id: this.hotelId } } }) // 附带hotel_id（中文注释）
                const dv = d && d.result && d.result.data && (d.result.data.autoLockTime || (d.result.data.data && d.result.data.data.autoLockTime))
                this.logDebug('pollVerifyAutoLock detail', { attempt, parsed: Number(dv), raw: d })
                if (Number(dv) === expectedSeconds) {
                  this.settings[9] = expectedSeconds
                  uni.showToast({ title: `已生效: ${expectedSeconds}s`, icon: 'success' })
                  setTimeout(() => { this.loadDetail() }, 1000)
                } else {
                  uni.showToast({ title: '已提交，稍后再查或点“查询确认”', icon: 'none' })
                }
              } catch (_) {
                uni.showToast({ title: '已提交，稍后再查或点“查询确认”', icon: 'none' })
              }
            }
          } catch (e) {
            this.logDebug('pollVerifyAutoLock error', { attempt, error: String(e && e.message || e) }) // 打印异常（中文注释）
            if (attempt >= maxAttempts) { clearInterval(timer); uni.showToast({ title: '查询失败', icon: 'none' }) }
          }
        }, Math.max(800, Number(intervalMs || 2000)))
      } catch (e) {
        console.error('[tt_lock_detail] pollVerifyAutoLock异常:', e) // 控制台输出异常（中文注释）
      }
    }
    ,async onVerifyAutoLock() { // 主动查询自动上锁时间，确认是否生效（中文注释）
      try {
        if (!this.lockId) { uni.showToast({ title: '无效的锁ID', icon: 'none' }); return }
        const r = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'queryAutoLockTime', data: { lockId: this.lockId, hotel_id: this.hotelId } } }) // 附带hotel_id（中文注释）
        this.logDebug('onVerifyAutoLock resp', r)
        const val = r && r.result && r.result.data && (r.result.data.autoLockTime || r.result.data.value)
        if (r.result && r.result.code === 0) {
          if (val !== undefined) {
            uni.showToast({ title: `当前: ${val}s`, icon: 'none' })
          } else {
            uni.showToast({ title: '查询成功', icon: 'success' })
          }
        } else {
          uni.showToast({ title: '查询失败', icon: 'none' })
        }
      } catch (e) {
        console.error('[tt_lock_detail] onVerifyAutoLock异常:', e)
        uni.showToast({ title: '查询失败', icon: 'none' })
      }
    }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; }
.body { flex: 1; display: flex; overflow: hidden; }
.main { flex: 1; padding: 10px; overflow: auto; display: flex; flex-direction: column; gap: 10px; }
.filters { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
.filter-row { display: flex; gap: 12px; align-items: center; }
.page-title { font-size: 14px; font-weight: 600; color: #2c3e50; }
.pg-btn { min-width: 80px; height: 32px; line-height: 32px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); color: #5a6c7d; font-size: 13px; text-align: center; display: inline-flex; align-items: center; justify-content: center; }
.pg-btn.primary { border-color: #3498db; color: #fff; background: linear-gradient(180deg, #3498db 0%, #2980b9 100%); }
.card { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
.card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.card-title { font-size: 14px; font-weight: 600; color: #2c3e50; }
.warning-badge { padding: 2px 8px; background: #ff9800; color: #fff; border-radius: 3px; font-size: 11px; }
.info-tip { display: flex; align-items: flex-start; gap: 8px; padding: 10px; margin-bottom: 12px; background: #e3f2fd; border: 1px solid #2196f3; border-radius: 4px; }
.info-icon { font-size: 16px; line-height: 1; }
.info-text { flex: 1; color: #0d47a1; font-size: 12px; line-height: 1.5; }
.kv { display: grid; grid-template-columns: 160px 1fr; row-gap: 8px; }
.row { display: contents; }
.key { color: #5a6c7d; font-size: 12px; }
.val { color: #2c3e50; font-size: 12px; }
.formgrid { display: grid; grid-template-columns: repeat(3, minmax(220px, 1fr)); gap: 12px; }
.disabled-grid { opacity: 0.6; pointer-events: none; }
.form-item { display: flex; align-items: center; gap: 8px; }
.label { min-width: 130px; color: #2c3e50; font-size: 12px; text-align: right; }
.select { min-width: 100px; height: 32px; line-height: 32px; padding: 0 8px; border: 1px solid #d5dbdb; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); color: #2c3e50; font-size: 12px; }
.select.disabled { background: #f5f5f5; color: #999; }
.input { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 8px; font-size: 12px; min-width: 120px; }
</style>


