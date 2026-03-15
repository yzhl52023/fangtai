<template>
  <!-- 新增清扫人员（Fangtai版）：右上角关闭按钮，布局与房态风格统一 -->
  <view class="container"> <!-- 根容器 -->
    <FangtaiNavHeader active="clean" /> <!-- 顶部导航 -->
    <view class="body"> <!-- 主体区域 -->
      <view class="main"> <!-- 主内容区 -->
        <view class="top-actions"> <!-- 右上角按钮区 -->
          <button class="close-btn" @click="closeWin">关闭</button> <!-- 关闭窗口 -->
        </view>

        <view class="form-card"> <!-- 表单卡片 -->
          <view class="form-header"> <!-- 表单头 -->
            <text class="title">添加清扫人员</text> <!-- 标题 -->
            <text class="note">为保证后续沟通与对账，请尽量填写完整的人员资料；若未填写，将以“111”占位。</text> <!-- 提示 -->
          </view>

          <view class="grid"> <!-- 双栏表单布局 -->
            <view class="col"> <!-- 左列：账号与清扫信息（方框） -->
              <view class="box">
              <view class="group">
                <view class="row">
                  <text class="label required">账号</text>111
                  <input class="input" v-model="form.account" placeholder="请输入账号" />
                </view>
                <view class="row">
                  <text class="label required">密码</text>
                  <input class="input" type="password" v-model="form.password" placeholder="请输入密码" />
                </view>
                <view class="row">
                  <text class="label">状态</text>
                  <picker class="picker" :range="statusOptions" :value="statusIndex" @change="e=>statusIndex=e.detail.value">
                    <view class="select">{{ statusOptions[statusIndex] }}</view>
                  </picker>
                </view>
                <view class="row">
                  <text class="label">类型</text>
                  <picker class="picker" :range="typeOptions" :value="typeIndex" @change="e=>typeIndex=e.detail.value">
                    <view class="select">{{ typeOptions[typeIndex] }}</view>
                  </picker>
                </view>
                <view class="row"> <!-- 每日上限行：tips展示在输入框下方 -->
                  <text class="label">每日上限</text> <!-- 标签 -->
                  <view class="field"> <!-- 字段容器：纵向堆叠输入与tips -->
                    <input class="input" type="number" v-model="form.daily_room_limit" placeholder="10" /> <!-- 输入框 -->
                    <view class="field-tip" :class="debugTips ? 'debug-tip-outline' : ''">每日清扫人员的清扫房间上限数量，超出上限，系统会安排给其他清扫人员。</view> <!-- 说明 -->
                  </view>
                </view>
                <view class="row"> <!-- 优先级行：tips展示在输入框下方 -->
                  <text class="label">优先级</text> <!-- 标签 -->
                  <view class="field"> <!-- 字段容器 -->
                    <input class="input" type="number" v-model="form.priority" placeholder="5" /> <!-- 输入框 -->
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

            <view class="col"> <!-- 右列：人员信息（方框） -->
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
                <view class="row date-row"> <!-- 入职时间行：增加date-row用于控制弹层不被裁剪 -->
                  <text class="label">入职时间</text>
                  <uni-datetime-picker 
                    v-model="joinDateStr"
                    type="date"
                    :clear-icon="true"
                    placeholder="选择入职日期"
                    @change="onPickJoinDate"
                    class="date-picker"
                    border
                    :popup-style="popupStyle"
                  />
                </view>
                <view class="row tip">
                  <text class="tip-text">岗位将自动写入为“清洁员”。未填写的人员资料将以“111”保存。</text>
                </view>
              </view>
              </view>
            </view>
          </view>

          <view v-if="debugTips" class="debug-bar">DEBUG tips: {{ tipCount }} found</view> <!-- 调试条：统计tips数量，用于排查是否渲染到DOM -->

          <view class="footer-actions"> <!-- 底部操作条（右上角已有关闭，这里仅提交） -->
            <button class="submit-btn" @click="submit">提交</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 头部
export default { // 页面
  components: { FangtaiNavHeader }, // 注册
  data() { // 数据
    return { // 返回
      debugTips: true, // 是否开启tips调试（显示红色虚线框与统计条）
      tipCount: 0, // 已渲染的tips节点数量（调试）
      hotelAreaId: '', // 酒店所属区域ID
      hotelAreaName: '', // 酒店所属区域名称
      form: { // 表单
        account: '', // 账号
        password: '', // 密码
        introduction: '', // 简介
        daily_room_limit: 10, // 每日上限
        priority: 5, // 优先级
        person_name: '', // 人名
        person_phone: '', // 手机
        person_id_card: '', // 证件
        person_address: '', // 地址
        emergency_contact: '', // 紧急联系人
        emergency_phone: '' // 紧急电话
      },
      statusOptions: ['可接单','休息中','禁用'], // 状态选项
      statusIndex: 0, // 当前状态索引
      typeOptions: ['全职','兼职'], // 类型选项
      typeIndex: 0, // 当前类型索引
      joinTimeStr: '', // 入职时间字符串（显示用）
      joinTimeTs: 0, // 入职时间时间戳
      joinDateStr: '', // 入职时间（日期控件绑定字符串）
      popupStyle: 'transform: translateY(-100%); top: auto; bottom: 32px;' // 日期选择器向上弹出样式
    }
  },
  created() { // 创建
    const hotel = uni.getStorageSync('fangtai_hotel') || {} // 取酒店
    this.hotelAreaId = hotel.area_id || '' // 赋区域
    this.hotelAreaName = hotel.area_name || hotel.area || '' // 名称
    // 生成今日日期字符串
    const d = new Date(); const pad=n=>String(n).padStart(2,'0'); this.joinTimeStr = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; this.joinDateStr = this.joinTimeStr; this.joinTimeTs = new Date(this.joinTimeStr + ' 00:00:00').getTime()
    if (!this.hotelAreaName && this.hotelAreaId) { this.resolveHotelAreaName() }
    // 调整弹窗窗口高度：在新窗口中打开时，尝试把高度提升1/3（可能被浏览器限制）
    try { const baseW = 980; const baseH = 720; const targetH = Math.min(window.screen.availHeight - 40, Math.round(baseH * 4 / 3)); if (window && window.resizeTo) { window.resizeTo(baseW, targetH) } } catch(e) {}
    // 统计tips数量（渲染后执行）
    this.$nextTick(()=>{ this.countTips && this.countTips() })
  },
  methods: { // 方法
    closeWin() { // 关闭窗口
      if (window && window.close) window.close(); else uni.navigateBack(); // 关闭或后退
    },
    async submit() { // 提交
      // 基本校验：账号、密码、状态、类型、每日上限、优先级、人员姓名为必填
      if (!this.form.account) { uni.showToast({ title: '请输入账号', icon: 'none' }); return }
      if (!this.form.password) { uni.showToast({ title: '请输入密码', icon: 'none' }); return }
      if (this.statusIndex < 0 || !this.statusOptions[this.statusIndex]) { uni.showToast({ title: '请选择状态', icon: 'none' }); return }
      if (this.typeIndex < 0 || !this.typeOptions[this.typeIndex]) { uni.showToast({ title: '请选择类型', icon: 'none' }); return }
      if (this.form.daily_room_limit === '' || isNaN(Number(this.form.daily_room_limit))) { uni.showToast({ title: '请输入每日上限', icon: 'none' }); return }
      if (this.form.priority === '' || isNaN(Number(this.form.priority))) { uni.showToast({ title: '请输入优先级', icon: 'none' }); return }
      if (!this.form.person_name) { uni.showToast({ title: '请输入人员姓名', icon: 'none' }); return }
      try { // 捕获
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        if (!hotel.hotel_id) { uni.showToast({ title: '未获取到酒店信息', icon: 'none' }); return }
        const payload = { // 组装
          action: 'add_cleaner', // 动作
          hotel_id: hotel.hotel_id, // 酒店
          account: this.form.account, // 账号
          password: this.form.password, // 密码
          status: this.statusOptions[this.statusIndex], // 状态
          type: this.typeOptions[this.typeIndex], // 类型
          introduction: this.form.introduction, // 简介
          area_id: this.hotelAreaId || '', // 区域
          daily_room_limit: Number(this.form.daily_room_limit)||10, // 上限
          priority: Number(this.form.priority)||5, // 优先
          person_name: this.form.person_name, // 人名
          person_phone: this.form.person_phone || '111', // 手机（默认111）
          person_id_card: this.form.person_id_card || '111', // 证件（默认111）
          person_address: this.form.person_address || '111', // 地址（默认111）
          emergency_contact: this.form.emergency_contact || '111', // 紧急联系人（默认111）
          emergency_phone: this.form.emergency_phone || '111', // 紧急电话（默认111）
          position: '清洁员', // 岗位
          join_time: this.joinTimeTs || Date.now() // 入职时间（时间戳）
        }
        uni.showLoading({ title: '提交中...' }) // 加载
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: payload }) // 调CF
        uni.hideLoading() // 关
        if (result && result.code === 0) { // 成功
          uni.showToast({ title: '添加成功', icon: 'success' }) // 提示
          setTimeout(()=> this.closeWin(), 800) // 关闭
        } else { // 失败
          uni.showToast({ title: (result && result.message) || '添加失败', icon: 'none' }) // 提示
        }
      } catch(e) { // 异常
        uni.hideLoading() // 关
        uni.showToast({ title: '提交失败', icon: 'none' }) // 提示
        console.error(e) // 打印
      }
    },
    onPickJoinDate(e) { const v = (e && (e.detail?.value ?? e.value)) || this.joinDateStr; this.joinDateStr = typeof v==='number' ? this.joinDateStr : v; try { const ts = typeof v==='string' ? new Date(v + ' 00:00:00').getTime() : (typeof v==='number'? v: Date.now()); this.joinTimeTs = ts; const d = new Date(ts); const pad=n=>String(n).padStart(2,'0'); this.joinTimeStr = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}` } catch(err) {} },
    async resolveHotelAreaName() { try { const hotel = uni.getStorageSync('fangtai_hotel') || {}; if (!this.hotelAreaId) return; const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'get_area_name', hotel_id: hotel.hotel_id || 'tmp', area_id: this.hotelAreaId } }); if (result && result.code === 0 && result.data && result.data.name) this.hotelAreaName = result.data.name } catch(e) {} },
    // 调试：统计tips数量并打印
    countTips() { try { const n = (this.$el && this.$el.querySelectorAll) ? this.$el.querySelectorAll('.field-tip').length : 0; this.tipCount = n; console.log('[cleaner-add] field-tip count =', n) } catch(e) { console.log('[cleaner-add] countTips failed', e) } }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; } /* 根容器 */
.body { flex: 1; display: flex; overflow: visible; } /* 主体区域：改为visible，避免日期弹层被裁剪 */
.main { flex: 1; padding: 10px; overflow: visible; display: flex; flex-direction: column; } /* 主内容：改为visible，确保弹层完整显示 */
.top-actions { display: flex; justify-content: flex-end; margin-bottom: 10px; } /* 顶部操作 */
.close-btn { height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 4px; background: #fff; color: #5a6c7d; font-size: 12px; }
.form-card { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; }
.form-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.title { font-size: 16px; font-weight: 600; color: #2c3e50; }
.note { font-size: 12px; color: #7f8c8d; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.box { border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; background: #fff; }
.group { display: grid; row-gap: 10px; }
.row { display: grid; grid-template-columns: 100px 1fr; align-items: center; column-gap: 10px; } /* 行：两列布局，第二列用于输入与tips纵向展示 */
.row.date-row { overflow: visible; position: relative; z-index: 3; } /* 日期行：提升层级并允许溢出显示 */
.row.tip { grid-template-columns: 1fr; }
.label { text-align: right; font-size: 12px; color: #5a6c7d; }
.required::before { content: '*'; color: #e74c3c; margin-right: 4px; }
.input { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 10px; font-size: 12px; max-width: 260px; }
.picker { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; display: flex; align-items: center; padding: 0 8px; max-width: 156px; }
.date-picker { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; display:flex; align-items:center; padding:0 6px; max-width:156px; }
.select { font-size: 12px; color: #2c3e50; }
.static { font-size: 12px; color: #2c3e50; display: flex; align-items: center; height: 32px; }
.textarea { min-height: 80px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 8px 10px; font-size: 12px; max-width: 260px; }
.tip-text { font-size: 12px; color: #999; } /* 兼容旧class：保留 */
.field { display: flex; flex-direction: column; align-items: flex-start; } /* 字段容器：纵向堆叠 */
.field-tip { display: block; margin-top: 4px; font-size: 12px; color: #95a5a6; line-height: 1.4; max-width: 320px; } /* 字段说明：块级显示，避免被折叠 */
.debug-tip-outline { outline: 1px dashed #e74c3c; background: rgba(231,76,60,0.06); padding: 2px 4px; border-radius: 3px; } /* 调试样式：红色虚线框 */
.debug-bar { margin: 8px 0 0; padding: 6px 10px; background: #fff7e6; border: 1px dashed #e67e22; color: #7f5539; font-size: 12px; border-radius: 4px; } /* 调试条 */
.footer-actions { display: flex; justify-content: flex-end; margin-top: 10px; }
.submit-btn { height: 32px; padding: 0 16px; border: 1px solid #3498db; color: #fff; border-radius: 4px; background: linear-gradient(180deg, #3498db 0%, #2980b9 100%); font-size: 13px; }
</style>



