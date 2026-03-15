<template>
  <!-- 余额流水（Fangtai版）：右上角关闭按钮，风格统一 -->
  <view class="container">
    <FangtaiNavHeader v-if="!isModal" active="clean" />
    <view class="body">
      <view class="main">
        <view class="top-bar"> <!-- 顶部栏：左侧标题，右侧仅关闭（中文注释） -->
          <view class="left">
            <text class="title">余额流水</text>
            <text class="sub">（{{ localCleanerName || '-' }}）</text>
          </view>
          <view class="actions">
            <button class="close-btn" @click="closeWin">关闭</button>
          </view>
        </view>
        <view class="filter-bar"> <!-- 第二行筛选：类型+日期+查询（中文注释） -->
          <radio-group class="radio-group" :value="typeOptions[typeIndex]" @change="onTypeChange">
            <label class="radio-pill all" :class="{ active: typeOptions[typeIndex]==='全部' }">
              <radio value="全部" :checked="typeOptions[typeIndex]==='全部'" />
              <text class="pill-text">全部</text>
            </label>
            <label class="radio-pill add" :class="{ active: typeOptions[typeIndex]==='增加' }">
              <radio value="增加" :checked="typeOptions[typeIndex]==='增加'" />
              <text class="pill-text">增加</text>
            </label>
            <label class="radio-pill sub" :class="{ active: typeOptions[typeIndex]==='扣除' }">
              <radio value="扣除" :checked="typeOptions[typeIndex]==='扣除'" />
              <text class="pill-text">扣除</text>
            </label>
          </radio-group>
          <view class="inline-right">
            <uni-datetime-picker
              class="date-range"
              type="daterange"
              :clear-icon="true"
              v-model="dateRange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            />
            <button class="query-btn" @click="load">查询</button>
          </view>
        </view>
        <view class="card">
          <view class="table">
            <view class="thead">
              <text class="th">序号</text>
              <text class="th">类型</text>
              <text class="th">金额</text>
              <text class="th">备注</text>
              <text class="th">酒店</text>
              <text class="th">操作员</text>
              <text class="th">时间</text>
            </view>
            <view class="tbody">
              <view v-if="loading" class="state">加载中...</view>
              <view v-else-if="!rows.length" class="state">暂无记录</view>
              <view class="tr" v-for="(r,i) in rows" :key="r.record_id">
                <text class="td">{{ (page-1)*pageSize + i + 1 }}</text>
                <text class="td"><text :class="['tag', r.type==='增加'?'tag-add':'tag-sub']">{{ r.type || (r.amount>=0?'增加':'扣除') }}</text></text>
                <text class="td" :class="r.type==='增加' || r.amount>=0 ? 'pos':'neg'">{{ (r.type==='增加'||r.amount>=0?'+':'-') + Math.abs(r.amount) }}</text>
                <text class="td remark">{{ r.remark || '无' }}</text>
                <text class="td">{{ r.hotel_name || '-' }}</text>
                <text class="td">{{ r.operater_person_name || r.operater_name_from_operater || (r.group_name ? (r.group_name + ' 管理员') : '-') }}</text>
                <text class="td">{{ formatTime(r.create_time) }}</text>
              </view>
            </view>
          </view>
          <view class="pager">
            <button class="pg-btn" :disabled="page<=1" @click="changePage(page-1)">上一页</button>
            <text class="pg-info">第 {{page}} / {{totalPages}} 页，共 {{total}} 条</text>
            <button class="pg-btn" :disabled="page>=totalPages" @click="changePage(page+1)">下一页</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue'
import UniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue'
export default {
  components: { FangtaiNavHeader, 'uni-datetime-picker': UniDatetimePicker },
  props: {
    isModal: { type: Boolean, default: false }, // 是否作为弹窗组件使用（中文注释）
    cleanerId: { type: String, default: '' }, // 注入清扫员ID（弹窗模式）（中文注释）
    cleanerName: { type: String, default: '' } // 注入清扫员姓名（弹窗模式）（中文注释）
  },
  data() {
    return {
      localCleanerId: '', // 本地副本：避免直接修改props（中文注释）
      localCleanerName: '', // 本地副本：避免直接修改props（中文注释）
      typeOptions: ['全部','增加','扣除'],
      typeIndex: 0,
      rows: [],
      loading: false,
      page: 1,
      pageSize: 10,
      total: 0,
      dateRange: [] // 日期范围：用于过滤 create_time（中文注释）
    }
  },
  created() {
    // 弹窗模式：优先使用 props（中文注释）
    if (this.isModal && this.$props) {
      this.localCleanerId = this.$props.cleanerId || ''
      this.localCleanerName = this.$props.cleanerName || ''
      if (this.localCleanerId) this.load()
    }
  },
  onLoad(q) {
    // 页面直开：从URL读取（中文注释）
    if (!this.isModal) {
      this.localCleanerId = q && (q.id || q.cleaner_id) || ''
      this.localCleanerName = q && (q.name || '')
      console.log('[balance-records] onLoad cleanerId=', this.localCleanerId, 'name=', this.localCleanerName)
      this.load()
    }
  },
  computed: { totalPages() { return Math.max(1, Math.ceil(this.total / this.pageSize)) } },
  methods: {
    closeWin() { // 弹窗模式派发关闭事件；页面模式则后退或尝试关闭窗口（中文注释）
      if (this.isModal) { this.$emit('close'); return }
      try { if (typeof window !== 'undefined' && window.close) window.close() } catch(e) { /* ignore */ }
      uni.navigateBack();
    },
    onTypeChange(e) { // 过滤条件：类型切换（全部/增加/扣除）
      try {
        const v = (e && e.detail && e.detail.value) || '全部'
        const idx = this.typeOptions.indexOf(v)
        this.typeIndex = idx >= 0 ? idx : 0
        this.page = 1
        this.load()
      } catch(err) { /* ignore */ }
    },
    async load() {
      if (!this.localCleanerId) return
      this.loading = true
      try {
        const payload = { action: 'list_balance_records', cleaner_id: this.localCleanerId, page: this.page, pageSize: this.pageSize }
        if (this.typeIndex > 0) payload.type = this.typeOptions[this.typeIndex]
        // 日期范围：转为时间戳传给后端（中文注释）
        try {
          if (Array.isArray(this.dateRange) && this.dateRange.length === 2 && this.dateRange[0] && this.dateRange[1]) {
            const start = new Date(this.dateRange[0] + ' 00:00:00').getTime()
            const end = new Date(this.dateRange[1] + ' 23:59:59').getTime()
            if (!isNaN(start) && !isNaN(end)) { payload.start_time = start; payload.end_time = end }
          }
        } catch(e) { /* ignore */ }
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: payload })
        if (result && result.code === 0) { this.rows = result.data.list||[]; this.total = result.data.total||0 }
        else { this.rows = []; this.total = 0; const msg=(result && result.message)||'获取失败'; uni.showToast({ title: msg, icon: 'none' }) }
      } catch(e) { this.rows = []; this.total = 0; console.error(e); uni.showToast({ title: '获取失败', icon: 'none' }) }
      finally { this.loading = false }
    },
    changePage(p) { this.page = Math.max(1, Math.min(p, this.totalPages)); this.load() },
    formatTime(ts) { try { const d = new Date(ts); const pad=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` } catch(e){ return '' } }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; }
.body { flex: 1; display: flex; overflow: hidden; }
.main { flex: 1; padding: 10px; overflow: auto; display: flex; flex-direction: column; }
.top-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; margin-bottom: 10px; overflow: visible; }
.close-btn { height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 4px; background: #fff; color: #5a6c7d; font-size: 12px; }
.card { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; }
.header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.left { display: flex; align-items: center; gap: 8px; }
.title { font-size: 16px; font-weight: 600; color: #2c3e50; }
.sub { font-size: 12px; color: #7f8c8d; }
.picker { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; display: flex; align-items: center; padding: 0 8px; }
.select { font-size: 12px; color: #2c3e50; }
.query-btn { height: 32px; padding: 0 12px; border: 1px solid #3498db; color: #2980b9; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%); font-size: 12px; }
.actions { display: inline-flex; align-items: center; gap: 8px; }
.date-range { height: 32px; min-width: 330px; width: 330px; }
/* 提升日期弹窗层级，确保盖过弹窗容器与其它元素（中文注释） */
::v-deep .uni-calendar { z-index: 10000 !important; }
::v-deep .uni-date-editor { z-index: 10000 !important; }
::v-deep .uni-date-picker { z-index: 10000 !important; }
/* 第二行筛选条：自适应布局并留足空间给日期控件（中文注释） */
.filter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 8px 12px; margin-bottom: 10px; }
/* 日期控件与查询按钮成一组，紧邻展示（中文注释） */
.inline-right { display: inline-flex; align-items: center; gap: 8px; }
/* 强制缩小uni-datetime-picker内部编辑器宽度为一半（中文注释） */
::v-deep .filter-bar .date-range .uni-date-editor { width: 330px !important; }
::v-deep .filter-bar .date-range .uni-date-editor .uni-date__x-input { min-width: 0 !important; }
.table { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; }
.thead, .tr { display: grid; grid-template-columns: 80px 100px 120px 2fr 200px 120px 160px; align-items: center; }
.thead { background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-bottom: 1px solid #e8ecef; color: #5a6c7d; font-size: 12px; font-weight: 600; }
.tbody { max-height: calc(100vh - 300px); overflow: auto; }
.td, .th { padding: 8px 10px; color: #2c3e50; font-size: 12px; }
.state { padding: 40px;  text-align: center; color: #95a5a6; font-size: 14px; }
.tag { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 12px; }
.tag-add { background: #e6f7ff; color: #1890ff; border: 1px solid #91d5ff; }
.tag-sub { background: #fff7e6; color: #fa8c16; border: 1px solid #ffd591; }
.pos { color: #52c41a; font-weight: 500; }
.neg { color: #e74c3c; font-weight: 500; }
.remark { white-space: normal; word-break: break-all; line-height: 1.4; }
.pager { margin-top: 8px; display: flex; align-items: center; gap: 8px; }
.pg-btn { min-width: 36px; height: 32px; padding: 0 10px; border: 1px solid #d5dbdb; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); color: #5a6c7d; font-size: 13px; }
.pg-info { color: #5a6c7d; font-size: 12px; }
.tbody::-webkit-scrollbar { width: 10px; height: 10px; }
.tbody::-webkit-scrollbar-track { background: #f1f3f5; border-radius: 6px; }
.tbody::-webkit-scrollbar-thumb { background: #c1c7cd; border-radius: 6px; }
.tbody::-webkit-scrollbar-thumb:hover { background: #a0a7ae; }
.debug-panel { margin: 8px 0; padding: 8px; background: #fff7e6; border: 1px dashed #e67e22; color: #7f5539; border-radius: 6px; font-size: 12px; display: grid; row-gap: 4px; }

/* 过滤条件：单选胶囊样式（与余额操作一致） */
.radio-group { display: inline-flex; gap: 10px; align-items: center; padding: 2px; border: 1px solid #e8ecef; border-radius: 10px; background: #f8fafc; }
.radio-pill { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 16px; background: #fff; cursor: pointer; user-select: none; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all .15s ease-in-out; }
.radio-pill:hover { box-shadow: 0 2px 6px rgba(0,0,0,0.06); transform: translateY(-1px); }
.radio-pill:active { transform: translateY(0); }
.radio-pill .icon { font-size: 12px; opacity: .9; }
.radio-pill .pill-text { font-size: 12px; color: #2c3e50; letter-spacing: .5px; }
.radio-pill radio { position: absolute; opacity: 0; width: 0; height: 0; }
.radio-pill.add { border-color: #cfe8d9; background: linear-gradient(180deg,#ffffff 0%, #f3fbf7 100%); }
.radio-pill.add.active { border-color: #34c759; background: linear-gradient(180deg,#34c759 0%, #2dbb52 100%); color: #fff; box-shadow: 0 2px 10px rgba(52,199,89,.25); }
.radio-pill.sub { border-color: #f2c9c9; background: linear-gradient(180deg,#ffffff 0%, #fff6f6 100%); }
.radio-pill.sub.active { border-color: #ff4d4f; background: linear-gradient(180deg,#ff4d4f 0%, #e84142 100%); color: #fff; box-shadow: 0 2px 10px rgba(255,77,79,.25); }
.radio-pill.all { border-color: #d5dbdb; background: linear-gradient(180deg,#ffffff 0%, #f8f9fa 100%); }
.radio-pill.all.active { border-color: #95a5a6; background: linear-gradient(180deg,#95a5a6 0%, #7f8c8d 100%); color: #fff; }
/* 选中态：统一内部图标与文字为白色，保持与余额操作页一致 */
.radio-pill.active .icon, .radio-pill.active .pill-text { color: #fff; }
/* 选中态：兜底让所有子元素继承白色（防止层叠顺序导致未生效） */
.radio-pill.active { color: #fff; }
.radio-group:focus-within .radio-pill { outline: none; box-shadow: 0 0 0 2px rgba(52,152,219,0.12); }
</style>



