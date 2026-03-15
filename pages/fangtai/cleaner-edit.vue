<template>
  <!-- 编辑清扫人员（Fangtai版）：右上角关闭按钮，布局统一 -->
  <view class="container">
    <FangtaiNavHeader active="clean" />
    <view class="body">
      <view class="main">
        <view class="top-actions">
          <button class="close-btn" @click="closeWin">关闭</button>
        </view>
        <view class="form-card">
          <view class="form-header">
            <text class="title">编辑清扫人员</text>
          </view>

          <view class="grid">
            <view class="col"> <!-- 左列方框：cleaner 表单区域 -->
              <view class="box">
              <view class="group">
                <view class="row">
                  <text class="label required">账号</text>
                  <input class="input" v-model="form.account" placeholder="请输入账号" />
                </view>
                <view class="row"> <!-- 密码行：tips展示在输入框下方 -->
                  <text class="label">密码</text> <!-- 标签 -->
                  <view class="field"> <!-- 字段容器：纵向堆叠输入与tips -->
                    <input class="input" type="password" v-model="form.password" placeholder="不输入则不修改密码" /> <!-- 输入框 -->
                    <view class="field-tip" :class="debugTips ? 'debug-tip-outline' : ''">不输入密码，则维持原密码不变</view> <!-- 说明 -->
                  </view>
                </view>
                <view class="row">
                  <text class="label required">状态</text>
                  <picker class="picker" :range="statusOptions" :value="statusIndex" @change="e=>statusIndex=e.detail.value">
                    <view class="select">{{ statusOptions[statusIndex] }}</view>
                  </picker>
                </view>
                <view class="row">
                  <text class="label required">类型</text>
                  <picker class="picker" :range="typeOptions" :value="typeIndex" @change="e=>typeIndex=e.detail.value">
                    <view class="select">{{ typeOptions[typeIndex] }}</view>
                  </picker>
                </view>
                <view class="row"> <!-- 每日上限行：tips展示在输入框下方 -->
                  <text class="label required">每日上限</text> <!-- 标签 -->
                  <view class="field"> <!-- 字段容器 -->
                    <input class="input" type="number" v-model="form.daily_room_limit" /> <!-- 输入框 -->
                    <view class="field-tip" :class="debugTips ? 'debug-tip-outline' : ''">每日清扫人员的清扫房间上限数量，超出上限，系统会安排给其他清扫人员。</view> <!-- 说明 -->
                  </view>
                </view>
                <view class="row"> <!-- 优先级行：tips展示在输入框下方 -->
                  <text class="label required">优先级</text> <!-- 标签 -->
                  <view class="field"> <!-- 字段容器 -->
                    <input class="input" type="number" v-model="form.priority" /> <!-- 输入框 -->
                    <view class="field-tip" :class="debugTips ? 'debug-tip-outline' : ''">系统会根据优先级别给清扫人员派送清扫订单。</view> <!-- 说明 -->
                  </view>
                </view>
                <view class="row">
                  <text class="label">所属区域</text>
                  <view class="static">{{ hotelAreaName || hotelAreaId || '-' }}</view>
                </view>
                <view class="row">
                  <text class="label">简介</text>
                  <textarea class="textarea" v-model="form.introduction" placeholder="人员简介（可选）" />
                </view>
              </view>
              </view>
            </view>

            <view class="col"> <!-- 右列方框：person 表单区域 -->
              <view class="box">
              <view class="group">
                <view class="row">
                  <text class="label required">人员姓名</text>
                  <input class="input" v-model="form.person_name" placeholder="请输入人员姓名" />
                </view>
                <view class="row">
                  <text class="label">手机号</text>
                  <input class="input" v-model="form.person_phone" placeholder="未填将默认111" />
                </view>
                <view class="row">
                  <text class="label">证件号</text>
                  <input class="input" v-model="form.person_id_card" placeholder="未填将默认111" />
                </view>
                <view class="row">
                  <text class="label">紧急联系人</text>
                  <input class="input" v-model="form.emergency_contact" placeholder="未填将默认111" />
                </view>
                <view class="row">
                  <text class="label">紧急电话</text>
                  <input class="input" v-model="form.emergency_phone" placeholder="未填将默认111" />
                </view>
                <view class="row">
                  <text class="label">住址</text>
                  <input class="input" v-model="form.person_address" placeholder="未填将默认111" />
                </view>
                <view class="row">
                  <text class="label">入职时间</text>
                  <view class="static">{{ joinTimeStr || '-' }}</view>
                </view>
              </view>
              </view>
            </view>
          </view>

          <view v-if="debugTips" class="debug-bar">DEBUG tips: {{ tipCount }} found</view> <!-- 调试条：统计tips数量 -->

          <view class="footer-actions">
            <button class="submit-btn" @click="submit">保存</button>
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
      debugTips: true, // 是否开启tips调试
      tipCount: 0, // tips数量
      cleanerId: '',
      hotelAreaId: '',
      hotelAreaName: '',
      joinTimeStr: '',
      form: {
        account: '',
        password: '',
        status: '可接单',
        type: '全职',
        introduction: '',
        daily_room_limit: 10,
        priority: 5,
        person_name: '',
        person_phone: '',
        person_id_card: '',
        person_address: '',
        emergency_contact: '',
        emergency_phone: ''
      },
      statusOptions: ['可接单','休息中','禁用'],
      statusIndex: 0,
      typeOptions: ['全职','兼职'],
      typeIndex: 0
    }
  },
  onLoad(query) {
    this.cleanerId = query && (query.cleaner_id || query.id) || ''
  },
  async created() {
    const hotel = uni.getStorageSync('fangtai_hotel') || {}
    this.hotelAreaId = hotel.area_id || ''
    this.hotelAreaName = hotel.area_name || hotel.area || ''
    if (this.cleanerId && hotel.hotel_id) {
      await this.loadDetail(hotel.hotel_id, this.cleanerId)
    }
    // 调整弹窗窗口高度：在新窗口中打开时，尝试把高度提升1/3（可能被浏览器限制）
    try { const baseW = 980; const baseH = 720; const targetH = Math.min(window.screen.availHeight - 40, Math.round(baseH * 4 / 3)); if (window && window.resizeTo) { window.resizeTo(baseW, targetH) } } catch(e) {}
    // 统计tips数量
    this.$nextTick(()=>{ this.countTips && this.countTips() })
  },
  methods: {
    closeWin() { if (window && window.close) window.close(); else uni.navigateBack(); },
    async loadDetail(hotelId, cleanerId) {
      try {
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'get_cleaner_detail', hotel_id: hotelId, cleaner_id: cleanerId } })
        if (result && result.code === 0 && result.data) {
          const d = result.data
          this.form.account = d.account || ''
          this.form.status = d.status || '可接单'
          this.form.type = d.type || '全职'
          this.form.daily_room_limit = d.daily_room_limit || 10
          this.form.priority = d.priority || 5
          this.form.introduction = d.introduction || ''
          this.form.person_name = d.person_name || ''
          this.form.person_phone = d.person_phone || ''
          this.form.person_id_card = d.person_id_card || ''
          this.form.person_address = d.person_address || ''
          this.form.emergency_contact = d.emergency_contact || ''
          this.form.emergency_phone = d.emergency_phone || ''
          // 入职时间展示：如果为空值、没有值或"-"，则赋值当前系统时间
          try { 
            let ts = d.join_time || d.person_join_time // 读取入职时间（来自后端新增字段 person_join_time）
            // 检查是否为空值、没有值或"-"
            if (!ts || ts === '-' || ts === '' || ts === 0) {
              // 若为空：请求云函数将 person.join_time 立即写入为当前系统时间
              try { 
                const ensureRes = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'ensure_join_time', hotel_id: hotel.hotel_id, person_id: d.person_id } }) // 云函数：保证入职时间（中文注释）
                if (ensureRes && ensureRes.result && ensureRes.result.code === 0 && ensureRes.result.data) {
                  ts = ensureRes.result.data.join_time || Date.now() // 使用云函数返回的时间戳（中文注释）
                } else {
                  ts = Date.now() // 兜底（中文注释）
                }
              } catch(ex) { ts = Date.now() }
            }
            const dd = new Date(ts) // 转日期对象（中文注释）
            const pad = n => String(n).padStart(2,'0') // 补零（中文注释）
            this.joinTimeStr = `${dd.getFullYear()}-${pad(dd.getMonth()+1)}-${pad(dd.getDate())}` // 展示字符串（中文注释）
          } catch(e) {
            // 异常时使用当前时间
            const dd = new Date()
            const pad = n => String(n).padStart(2,'0')
            this.joinTimeStr = `${dd.getFullYear()}-${pad(dd.getMonth()+1)}-${pad(dd.getDate())}`
          }
          this.statusIndex = Math.max(0, this.statusOptions.indexOf(this.form.status))
          this.typeIndex = Math.max(0, this.typeOptions.indexOf(this.form.type))
        } else {
          uni.showToast({ title: '加载失败', icon: 'none' })
        }
      } catch(e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
        console.error(e)
      }
    },
    async submit() {
      // 基本校验：账号、状态、类型、每日上限、优先级、人员姓名为必填（密码可选）
      if (!this.form.account) { uni.showToast({ title: '请输入账号', icon: 'none' }); return }
      if (this.statusIndex < 0 || !this.statusOptions[this.statusIndex]) { uni.showToast({ title: '请选择状态', icon: 'none' }); return }
      if (this.typeIndex < 0 || !this.typeOptions[this.typeIndex]) { uni.showToast({ title: '请选择类型', icon: 'none' }); return }
      if (this.form.daily_room_limit === '' || isNaN(Number(this.form.daily_room_limit))) { uni.showToast({ title: '请输入每日上限', icon: 'none' }); return }
      if (this.form.priority === '' || isNaN(Number(this.form.priority))) { uni.showToast({ title: '请输入优先级', icon: 'none' }); return }
      if (!this.form.person_name) { uni.showToast({ title: '请输入人员姓名', icon: 'none' }); return }
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        if (!hotel.hotel_id) { uni.showToast({ title: '未获取到酒店信息', icon: 'none' }); return }
        const payload = {
          action: 'update_cleaner',
          hotel_id: hotel.hotel_id,
          cleaner_id: this.cleanerId,
          account: this.form.account,
          status: this.statusOptions[this.statusIndex],
          type: this.typeOptions[this.typeIndex],
          introduction: this.form.introduction,
          area_id: this.hotelAreaId || '',
          daily_room_limit: Number(this.form.daily_room_limit)||10,
          priority: Number(this.form.priority)||5,
          person_name: this.form.person_name,
          person_phone: this.form.person_phone || '111',
          person_id_card: this.form.person_id_card || '111',
          person_address: this.form.person_address || '111',
          emergency_contact: this.form.emergency_contact || '111',
          emergency_phone: this.form.emergency_phone || '111'
        }
        // 密码非必填：仅当用户输入时才更新密码，未输入则保持原密码
        if (this.form.password) { payload.password = this.form.password }
        console.log('[cleaner-edit] submit payload =', JSON.stringify(payload))
        uni.showLoading({ title: '保存中...' })
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: payload })
        uni.hideLoading()
        console.log('[cleaner-edit] submit result =', result)
        if (result && result.code === 0) { uni.showToast({ title: '保存成功', icon: 'success' }); setTimeout(()=> this.closeWin(), 800) }
        else { uni.showToast({ title: (result && result.message) || '保存失败', icon: 'none' }) }
      } catch(e) {
        uni.hideLoading(); uni.showToast({ title: '保存失败', icon: 'none' }); console.error(e)
      }
    },
    // 调试：统计tips数量
    countTips() { try { const n = (this.$el && this.$el.querySelectorAll) ? this.$el.querySelectorAll('.field-tip').length : 0; this.tipCount = n; console.log('[cleaner-edit] field-tip count =', n) } catch(e) { console.log('[cleaner-edit] countTips failed', e) } }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; }
.body { flex: 1; display: flex; overflow: hidden; }
.main { flex: 1; padding: 10px; overflow: auto; display: flex; flex-direction: column; }
.top-actions { display: flex; justify-content: flex-end; margin-bottom: 10px; }
.close-btn { height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 4px; background: #fff; color: #5a6c7d; font-size: 12px; }
.form-card { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; }
.form-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.title { font-size: 16px; font-weight: 600; color: #2c3e50; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.box { border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; background: #fff; }
.group { display: grid; row-gap: 10px; }
.row { display: grid; grid-template-columns: 100px 1fr; align-items: center; column-gap: 10px; } /* 行：两列布局，第二列用于输入与tips纵向展示 */
.field { display: flex; flex-direction: column; align-items: flex-start; } /* 字段容器：纵向堆叠 */
.field-tip { display: block; margin-top: 4px; font-size: 12px; color: #95a5a6; line-height: 1.4; max-width: 320px; } /* 字段说明：块级显示 */
.debug-tip-outline { outline: 1px dashed #e74c3c; background: rgba(231,76,60,0.06); padding: 2px 4px; border-radius: 3px; } /* 调试样式：红色虚线框 */
.debug-bar { margin: 8px 0 0; padding: 6px 10px; background: #fff7e6; border: 1px dashed #e67e22; color: #7f5539; font-size: 12px; border-radius: 4px; } /* 调试条 */
.label { text-align: right; font-size: 12px; color: #5a6c7d; }
.tip-text { font-size: 12px; color: #95a5a6; margin-left: 8px; white-space: nowrap; }
.required::before { content: '*'; color: #e74c3c; margin-right: 4px; }
.input { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 10px; font-size: 12px; max-width: 260px; }
.picker { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; display: flex; align-items: center; padding: 0 8px; max-width: 156px; }
.select { font-size: 12px; color: #2c3e50; }
.static { font-size: 12px; color: #2c3e50; display: flex; align-items: center; height: 32px; }
.textarea { min-height: 80px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 8px 10px; font-size: 12px; max-width: 260px; }
.footer-actions { display: flex; justify-content: flex-end; margin-top: 10px; }
.submit-btn { height: 32px; padding: 0 16px; border: 1px solid #3498db; color: #fff; border-radius: 4px; background: linear-gradient(180deg, #3498db 0%, #2980b9 100%); font-size: 13px; }
</style>



