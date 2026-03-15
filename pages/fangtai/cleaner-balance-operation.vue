<template>
  <!-- 余额操作（Fangtai版）：右上角关闭按钮，风格统一 -->
  <view class="container">
    <FangtaiNavHeader v-if="!isModal" active="clean" />
    <view class="body">
      <view class="main">
        <view class="top-bar"> <!-- 顶部栏：左侧标题，右侧操作按钮（中文注释） -->
          <text class="title">余额操作</text> <!-- 标题：与按钮同排（中文注释） -->
          <view class="actions"> <!-- 右侧操作按钮容器（中文注释） -->
            <button class="submit-btn" @click="submit">确认操作</button> <!-- 确认操作按钮（中文注释） -->
            <button class="close-btn" @click="closeWin">关闭</button> <!-- 关闭按钮（中文注释） -->
          </view>
        </view>
        <view class="card"> <!-- 主卡片容器（中文注释） -->
          <view class="content"> <!-- 内容区域：上下布局（中文注释） -->
            <view class="info">
              <view class="row row-2"> <!-- 姓名与余额同一行（中文注释） -->
                <text class="label">姓名</text>
                <text class="static">{{ localCleaner.name }}</text>
                <text class="label">当前余额</text>
                <text :class="['static', localCleaner.balance>=0?'pos':'neg']">{{ localCleaner.balance }}</text>
              </view>
            </view>
            <view class="form">
              <view class="row narrow"> <!-- 缩小宽度为原来的2/3（中文注释） -->
                <text class="label">操作类型</text> <!-- 操作类型标签（中文注释） -->
                <radio-group class="radio-group" :value="type" @change="onTypeChange"> <!-- 单选分组：美化为胶囊式切换（中文注释） -->
                  <label class="radio-pill add" :class="{ active: type==='增加' }"> <!-- 胶囊：增加（中文注释） -->
                    <radio value="增加" :checked="type==='增加'" /> <!-- 隐藏的原生单选：增加（中文注释） -->
                    <text class="icon">＋</text> <!-- 图标：加号（中文注释） -->
                    <text class="pill-text">增加</text> <!-- 文本：增加（中文注释） -->
                  </label>
                  <label class="radio-pill sub" :class="{ active: type==='扣除' }"> <!-- 胶囊：扣除（中文注释） -->
                    <radio value="扣除" :checked="type==='扣除'" /> <!-- 隐藏的原生单选：扣除（中文注释） -->
                    <text class="icon">－</text> <!-- 图标：减号（中文注释） -->
                    <text class="pill-text">扣除</text> <!-- 文本：扣除（中文注释） -->
                  </label>
                </radio-group>
              </view>
              <view class="row narrow amount"> <!-- 金额行：在2/3基础上再减少1/20（约5%）（中文注释） -->
                <text class="label">操作金额</text>
                <input class="input" type="digit" v-model="amount" placeholder="请输入大于0的金额" />
              </view>
              <view class="row">
                <text class="label">备注</text>
                <textarea class="textarea" v-model="remark" placeholder="备注（可选）" />
              </view>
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
  props: {
    isModal: { type: Boolean, default: false }, // 是否作为弹窗内嵌组件使用（中文注释）
    hotelId: { type: String, default: '' }, // 注入酒店ID（弹窗模式）（中文注释）
    operaterId: { type: String, default: '' }, // 注入操作员ID（弹窗模式）（中文注释）
    cleaner: { // 注入清扫员信息（弹窗模式）（中文注释）
      type: Object,
      default: () => ({ id: '', name: '', account: '', balance: 0 })
    }
  },
  data() {
    return {
      localCleaner: { id: '', name: '', account: '', balance: 0 }, // 本地副本：避免直接修改props（中文注释）
      type: '增加',
      amount: '',
      remark: ''
    }
  },
  created() {
    // 弹窗模式优先使用 props 数据（中文注释）
    if (this.isModal && this.cleaner && (this.cleaner.id || this.cleaner.cleaner_id)) {
      this.localCleaner = {
        id: this.cleaner.id || this.cleaner.cleaner_id || '',
        name: this.cleaner.name || '',
        account: this.cleaner.account || '',
        balance: Number(this.cleaner.balance || 0)
      }
    }
  },
  onLoad(q) {
    // 页面直开模式从URL参数读取（中文注释）
    if (!this.isModal) {
      this.localCleaner.id = q && (q.id || q.cleaner_id) || ''
      this.localCleaner.name = q && (q.name || '')
      this.localCleaner.account = q && (q.account || '')
      this.localCleaner.balance = Number(q && (q.balance || 0))
    }
  },
  methods: {
    closeWin() { // 关闭窗口：弹窗优先发出事件，否则尝试后退/关闭（中文注释）
      if (this.isModal) { this.$emit('close'); return }
      if (typeof window !== 'undefined' && window.close) window.close(); else uni.navigateBack();
    },
    onTypeChange(e) { // 单选变更事件：同步更新操作类型（中文注释）
      try { this.type = (e && e.detail && e.detail.value) || this.type } catch(err) { /* ignore */ }
    },
    async submit() {
      if (!this.amount || isNaN(Number(this.amount)) || Number(this.amount) <= 0) { uni.showToast({ title: '请输入大于0的金额', icon: 'none' }); return }
      try {
        // 读取 hotel_id 与 operater_id：优先 props，其次本地缓存（中文注释）
        const hotel = this.isModal ? { hotel_id: this.hotelId } : (uni.getStorageSync('fangtai_hotel') || {})
        const operLocal = (uni.getStorageSync('fangtai_operater') || {})
        const oper = this.isModal ? { operater_id: this.operaterId, group_id: operLocal.group_id } : operLocal
        if (!hotel.hotel_id) { uni.showToast({ title: '未获取到酒店信息', icon: 'none' }); return }
        if (!oper.operater_id) { uni.showToast({ title: '未获取到操作员信息', icon: 'none' }); return }
        const payload = { 
          action: 'operate_balance', 
          hotel_id: hotel.hotel_id, 
          cleaner_id: this.localCleaner.id, 
          admin_id: oper.operater_id, // 兼容旧字段（后台仍校验admin_id）
          operater_id: oper.operater_id, // 新增：记录酒店操作员ID
          group_id: oper.group_id || '', // 若为集团管理员，则带上 group_id（中文注释）
          amount: Number(this.amount), 
          type: this.type, 
          remark: this.remark 
        }
        uni.showLoading({ title: '处理中...' })
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: payload })
        uni.hideLoading()
        if (result && result.code === 0) { // 成功：提示并通知父级刷新（中文注释）
          try { if (this.isModal) this.$emit('success') } catch(e) { /* ignore */ } // 弹窗模式下向父组件派发成功事件，用于刷新列表（中文注释）
          uni.showToast({ title: '操作成功', icon: 'success' }) // 成功提示（中文注释）
          setTimeout(()=> this.closeWin(), 800) // 延时关闭窗口（中文注释）
        }
        else { uni.showToast({ title: (result && result.message) || '操作失败', icon: 'none' }) }
      } catch(e) { uni.hideLoading(); uni.showToast({ title: '操作失败', icon: 'none' }); console.error(e) }
    }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; }
.body { flex: 1; display: flex; overflow: hidden; }
.main { 
  flex: 1; 
  padding: 10px; 
  display: flex; 
  flex-direction: column;
  /* 参照 op-order.vue 的滚动条设置（中文注释） */
  overflow-y: scroll;
  overflow-x: hidden;
}
/* 顶部工具栏：带边框与圆角容器（中文注释） */
.top-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; margin-bottom: 10px; }
/* 顶部右侧按钮容器（中文注释） */
.actions { display: inline-flex; gap: 8px; }
/* WebKit浏览器滚动条样式（参照 op-order.vue，中文注释） */
.main::-webkit-scrollbar {
  width: 10px;
  background-color: rgba(0, 0, 0, 0.03);
}
.main::-webkit-scrollbar-track {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 5px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}
.main::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #adb5bd 0%, #6c757d 100%);
  border-radius: 5px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}
.main::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
  transform: scaleX(1.05);
}
.main::-webkit-scrollbar-thumb:active {
  background: linear-gradient(135deg, #495057 0%, #343a40 100%);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.25);
}
/* Firefox浏览器滚动条样式（参照 op-order.vue，中文注释） */
.main {
  scrollbar-width: thin;
  scrollbar-color: #6c757d #f8f9fa;
}
.top-actions { display: flex; justify-content: flex-end; margin-bottom: 10px; }
.close-btn { height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 4px; background: #fff; color: #5a6c7d; font-size: 12px; }
.card { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; }
.title { font-size: 16px; font-weight: 600; color: #2c3e50; }
.content { display: grid; grid-template-columns: 1fr; gap: 16px; } /* 内容纵向排列（中文注释） */
.info, .form { display: grid; row-gap: 10px; }
.row { display: grid; grid-template-columns: 100px 1fr; align-items: center; column-gap: 10px; }
.row-2 { grid-template-columns: 100px 1fr 100px 1fr; } /* 双列标签值布局（中文注释） */
.label { text-align: right; font-size: 12px; color: #5a6c7d; }
.static { font-size: 12px; color: #2c3e50; height: 32px; display: flex; align-items: center; }
.pos { color: #52c41a; }
.neg { color: #e74c3c; }
.seg { display: inline-flex; border: 1px solid #d5dbdb; border-radius: 6px; overflow: hidden; }
.seg-item { padding: 6px 12px; font-size: 12px; color: #5a6c7d; cursor: pointer; }
.seg-item.active { background: #3498db; color: #fff; }
.input { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 10px; font-size: 12px; }
.textarea { min-height: 80px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 8px 10px; font-size: 12px; }
.submit-btn { height: 32px; padding: 0 16px; border: 1px solid #3498db; color: #fff; border-radius: 4px; background: linear-gradient(180deg, #3498db 0%, #2980b9 100%); font-size: 13px; }
/* 单选按钮组：胶囊式美化（中文注释） */
.radio-group { display: inline-flex; gap: 10px; align-items: center; padding: 2px; border: 1px solid #e8ecef; border-radius: 10px; background: #f8fafc; } /* 分组容器（中文注释） */
.radio-pill { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 16px; background: #fff; cursor: pointer; user-select: none; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all .15s ease-in-out; } /* 胶囊：基础外观（中文注释） */
.radio-pill:hover { box-shadow: 0 2px 6px rgba(0,0,0,0.06); transform: translateY(-1px); } /* 悬停态（中文注释） */
.radio-pill:active { transform: translateY(0); } /* 点击态（中文注释） */
.radio-pill .icon { font-size: 12px; opacity: .9; } /* 图标样式（中文注释） */
.radio-pill .pill-text { font-size: 12px; color: #2c3e50; letter-spacing: .5px; } /* 文本样式（中文注释） */
.radio-pill radio { position: absolute; opacity: 0; width: 0; height: 0; } /* 隐藏原生单选（中文注释） */
.radio-pill.add { border-color: #cfe8d9; background: linear-gradient(180deg,#ffffff 0%, #f3fbf7 100%); } /* 增加：默认态（中文注释） */
.radio-pill.add.active { border-color: #34c759; background: linear-gradient(180deg,#34c759 0%, #2dbb52 100%); color: #fff; box-shadow: 0 2px 10px rgba(52,199,89,.25); } /* 增加：选中态（中文注释） */
.radio-pill.sub { border-color: #f2c9c9; background: linear-gradient(180deg,#ffffff 0%, #fff6f6 100%); } /* 扣除：默认态（中文注释） */
.radio-pill.sub.active { border-color: #ff4d4f; background: linear-gradient(180deg,#ff4d4f 0%, #e84142 100%); color: #fff; box-shadow: 0 2px 10px rgba(255,77,79,.25); } /* 扣除：选中态（中文注释） */
.radio-pill.active .icon, .radio-pill.active .pill-text { color: #fff; } /* 选中文本与图标跟随（中文注释） */
.radio-group:focus-within .radio-pill { outline: none; box-shadow: 0 0 0 2px rgba(52,152,219,0.12); } /* 焦点可见性（中文注释） */
/* 缩小操作类型与操作金额的控件宽度为 2/3（中文注释） */
.row.narrow .radio-group, .row.narrow .input { width: 66%; justify-self: start; }
/* 操作金额在2/3基础上再缩小1/20 ≈ 5%（即约61%）（中文注释） */
.row.narrow.amount .input { width: 61%; }
</style>



