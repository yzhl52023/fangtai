<template>
  <view class="container">
    <!-- 顶部条（中文注释） -->
    <view class="topbar">
      <view class="left">
        <text class="title">安排清扫</text>
      </view>
      <view class="right">
        <button class="btn primary" @click="handleConfirm">确定安排</button>
        <button class="btn" @click="handleClose">关闭</button>
      </view>
    </view>

    <!-- 控件行：日期 / 自动审核 / 备注（中文注释） -->
    <view class="controls">
      <view class="ctrl-item date">
        <text class="label">清扫日期</text>
        <uni-datetime-picker type="date" v-model="cleanDate" :clear-icon="false" />
      </view>
      <view class="ctrl-item flex1 half">
        <input class="remark" v-model="remark" :placeholder="remarkPlaceholder" />
      </view>
      <view class="ctrl-item rightmost">
        <label class="checkbox"> <!-- 使用 tap 更稳妥地捕获单个复选框点击（中文注释） -->
          <checkbox :checked="autoAudit" @tap="onToggleAutoAudit" @change="onCheckboxChangeLog" />
          <text>自动审核</text>
        </label>
      </view>
    </view>

    <!-- 列表（中文注释） -->
    <view class="list">
      <view class="thead">
        <text class="th room">房间</text>
        <text class="th status">状态</text>
        <text class="th today-arranged">今日安排</text>
        <view class="th tasks th-control">
          <uni-data-select v-model="headerTaskSelected" :localdata="tasksOptionsWithHeader" :clear="false" placeholder="清扫任务/不打扫" :z-index="99999" @change="onHeaderTaskChange" />
        </view>
        <view class="th cleaner th-control">
          <uni-data-select v-model="headerCleanerSelected" :localdata="cleanerOptionsWithHeader" :clear="false" placeholder="清洁员" :z-index="99999" @change="onHeaderCleanerChange" />
        </view>
      </view>
      <view class="list-scroll">
        <view class="tbody">
          <view class="tr" v-for="(row, idx) in rows" :key="row.ord_room_id || row.room_id">
            <text class="td room">{{ formatRoomLabel(row) }}</text>
            <text class="td status" :class="{ 'status-clean': row.room_status === '干净', 'status-dirty': row.room_status === '脏房' }">{{ row.room_status || '-' }}</text>
            <text class="td today-arranged" :class="{ 'arranged': row.today_arranged === '已安排', 'not-arranged': row.today_arranged === '未安排' }">{{ row.today_arranged || '未安排' }}</text>
            <view class="td tasks">
              <uni-data-select v-model="row.selectedProductId" :localdata="tasksOptions" :clear="false" placeholder="清扫任务/不打扫" :z-index="99999" />
            </view>
            <view class="td cleaner">
              <uni-data-select v-model="row.selectedCleanerId" :localdata="cleanerOptions" :clear="false" placeholder="选择清洁员" :z-index="99999" />
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
  
</template>

<script>
import UniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue' // 日期控件（中文注释）
import UniDataSelect from '@/uni_modules/uni-data-select/components/uni-data-select/uni-data-select.vue' // 下拉选择（中文注释）

export default {
  components: { UniDatetimePicker, UniDataSelect }, // 注册组件（中文注释）
  props: { // 父级传参（中文注释）
    isModal: { type: Boolean, default: false }, // 是否弹窗（中文注释）
    ordId: { type: String, default: '' }, // 房态订单ID（中文注释）
    hotelId: { type: String, default: '' }, // 当前酒店ID（中文注释）
    orderId: { type: String, default: '' } // （可选）清扫任务订单ID，用于从 hotel_order 读取日期（中文注释）
  },
  data() {
    return {
      resolvedHotelId: this.hotelId || '', // 解析后的酒店ID（中文注释）
      operaterId: '', // 操作员ID（中文注释）
      autoAudit: false, // 自动审核（中文注释）
      cleanDate: this.today(), // 清扫日期（中文注释）
      remark: '', // 备注（中文注释）
      remarkPlaceholder: '备注内容:此内容会展示给清洁人员客户端', // 占位（中文注释）
      headerTaskSelected: '', // 表头任务选择（默认为空，即列头默认选项）（中文注释）
      headerCleanerSelected: '', // 表头清洁员选择（默认为空，即列头默认选项）（中文注释）
      rows: [], // 房间行（中文注释）
      tasks: [], // 任务列表（中文注释）
      cleaners: [] // 清洁员原始列表（中文注释）
    }
  },
  computed: {
    cleanerOptions() { // 下拉选项（中文注释）
      return (this.cleaners || []).map(c => ({ value: c.cleaner_id, text: (c.person_name || c.account || '-') })) // 生成选项（中文注释）
    },
    cleanerOptionsWithHeader() { // 清洁员下拉选项（含列头默认项）（中文注释）
      const list = [{ value: '', text: '清洁员' }] // 添加列头默认选项（中文注释）
      ;(this.cleaners || []).forEach(c => { list.push({ value: c.cleaner_id, text: (c.person_name || c.account || '-') }) })
      return list
    },
    tasksOptions() { // 任务下拉（含不清扫）（中文注释）
      const list = [{ value: 'none', text: '不清扫' }]
      ;(this.tasks || []).forEach(t => { list.push({ value: t.product_id, text: t.product_name }) })
      return list
    },
    tasksOptionsWithHeader() { // 任务下拉（含列头默认项）（中文注释）
      const list = [{ value: '', text: '清扫任务/不打扫' }] // 添加列头默认选项（中文注释）
      list.push({ value: 'none', text: '不清扫' })
      ;(this.tasks || []).forEach(t => { list.push({ value: t.product_id, text: t.product_name }) })
      return list
    },
    selectWidthTask() { return '61%' }, // 任务下拉宽度（中文注释）
    selectWidthCleaner() { return this.selectWidthTask } // 清洁员宽度与任务一致（中文注释）
  },
  created() {
    try { // 捕获异常（中文注释）
      const cache = uni.getStorageSync('fangtai_operater') // 读取登录信息（中文注释）
      console.log('[FOC] created ordId=', this.ordId, ' cache=', cache) // 调试日志（中文注释）
      // 尝试多种来源解析 hotelId（中文注释）
      if (!this.resolvedHotelId) {
        if (cache && cache.hotel && cache.hotel.hotel_id) { this.resolvedHotelId = cache.hotel.hotel_id }
        else if (cache && cache.hotel_id) { this.resolvedHotelId = cache.hotel_id }
        else if (cache && Array.isArray(cache.hotels) && cache.hotels.length>0 && cache.hotels[0].hotel_id) { this.resolvedHotelId = cache.hotels[0].hotel_id }
      }
      if (cache && cache.operater && cache.operater.operater_id) { // 校验（中文注释）
        this.operaterId = cache.operater.operater_id // 操作员ID（中文注释）
      }
    } catch (e) {}
    console.log('[FOC] init params -> hotelId=', this.resolvedHotelId, ' ordId=', this.ordId) // 调试日志（中文注释）
    if (!this.ordId || !this.resolvedHotelId) { // 校验必要参数（中文注释）
      const tip = `参数缺失: ordId=${this.ordId || '-'} hotelId=${this.resolvedHotelId || '-'}`
      console.warn('[FOC] ', tip)
      uni.showToast({ title: tip, icon: 'none' }) // 提示（中文注释）
      return // 终止（中文注释）
    }
    // 若传入了 hotel_order 的 orderId，则优先尝试从 hotel_order.prefill 日期（不阻塞初始化，中文注释）
    try { if (this.orderId) { this.prefillDateFromHotelOrder() } } catch(e) {}
    this.loadInit() // 加载初始化数据（中文注释）
  },
  methods: {
    today() { // 返回今日 yyyy-MM-dd（中文注释）
      const d = new Date(); const p=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`
    },
    formatRoomLabel(r) { // 拼接房号+房型（中文注释）
      const n = r && r.room_number ? r.room_number : '-' // 房号（中文注释）
      const s = r && r.hotel_spec_name ? r.hotel_spec_name : '-' // 房型（中文注释）
      return `${n}（${s}）` // 返回（中文注释）
    },
    async loadInit() { // 初始化加载（中文注释）
      try { // 捕获（中文注释）
        console.log('[FOC] call ft_order_cleaner_init params:', { hotel_id: this.resolvedHotelId, ord_id: this.ordId }) // 调试（中文注释）
        const res = await uniCloud.callFunction({ // 调云函数（中文注释）
          name: 'fangtai_cleaner_manage', // 名称（中文注释）
          data: { action: 'ft_order_cleaner_init', hotel_id: this.resolvedHotelId, ord_id: this.ordId } // 参数（中文注释）
        })
        console.log('[FOC] init raw result:', res) // 调试（中文注释）
        const ret = res && res.result || {} // 结果（中文注释）
        if (ret.code !== 0) { uni.showToast({ title: ret.message || '加载失败', icon: 'none' }); return }
        const data = ret.data || {} // 数据（中文注释）
        try { console.log('[FOC] backend debug:', data && data.debug) } catch(e){}
        this.autoAudit = !!(data && data.hotel && data.hotel.auto_shenhe_clean) // 自动审核（中文注释）
        try { console.log('[FOC] after init -> autoAudit(from hotel.auto_shenhe_clean)=', this.autoAudit) } catch(e){}
        this.tasks = Array.isArray(data.tasks) ? data.tasks : [] // 任务（中文注释）
        this.cleaners = Array.isArray(data.cleaners) ? data.cleaners : [] // 清洁员（中文注释）
        // 默认选择清洁员为排序后的第一项（中文注释）
        if (this.cleaners && this.cleaners[0] && this.cleaners[0].cleaner_id) {
          this.headerCleanerSelected = this.cleaners[0].cleaner_id
        }
        const rawRows = Array.isArray(data.rooms) ? data.rooms : [] // 房间（中文注释）
        this.rows = rawRows.map(r => ({ ...r, selectedProductId: 'none', selectedCleanerId: this.headerCleanerSelected || '' })) // 追加选择字段（中文注释）
        console.log('[FOC] init parsed -> rows:', this.rows, ' tasks:', this.tasks.length, ' cleaners:', this.cleaners.length) // 调试（中文注释）
      } catch (e) {
        console.error('[ft_order_cleaner_init] error:', e && e.message)
        uni.showToast({ title: '加载失败', icon: 'none' })
      }
    },
    async prefillDateFromHotelOrder() { // （可选）从 hotel_order 预填清扫日期（中文注释）
      try { // 捕获异常，避免影响主流程（中文注释）
        console.log('[FOC] prefillDateFromHotelOrder orderId=', this.orderId) // 调试（中文注释）
        const res = await uniCloud.callFunction({ // 调用云函数获取 hotel_order 详情（中文注释）
          name: 'get-order-detail', // 云函数名称（中文注释）
          data: { order_id: this.orderId } // 传递订单ID（中文注释）
        })
        const ret = res && res.result // 解析返回（中文注释）
        if (ret && ret.success && ret.data && ret.data.order) { // 校验返回结构（中文注释）
          const d = ret.data.order.order_date_str // 读取订单日期（中文注释）
          if (d && typeof d === 'string') {
            // 保留 yyyy-MM-dd（若包含时间，截断到日期，中文注释）
            const onlyDate = d.length > 10 ? d.slice(0, 10) : d
            this.cleanDate = onlyDate // 赋值到控件（中文注释）
            console.log('[FOC] prefill date from hotel_order:', onlyDate) // 调试（中文注释）
          }
        }
      } catch (e) { /* 忽略异常：保持默认日期（中文注释） */ }
    },
    onHeaderTaskChange(val) { // 表头任务变更（中文注释）
      try {
        const v = this.headerTaskSelected
        // 如果选择的是列头默认选项（空值），不应用到所有行（中文注释）
        if (v !== '') {
          this.rows = (this.rows || []).map(r => ({ ...r, selectedProductId: v }))
        }
      } catch (e) {}
    },
    onHeaderCleanerChange(val) { // 表头清洁员变更（中文注释）
      try {
        const v = this.headerCleanerSelected
        // 如果选择的是列头默认选项（空值），不应用到所有行（中文注释）
        if (v !== '') {
          this.rows = (this.rows || []).map(r => ({ ...r, selectedCleanerId: v }))
        }
      } catch (e) {}
    },
    async onToggleAutoAudit(e) { // 切换自动审核（中文注释）
      try { // 捕获（中文注释）
        const prev = this.autoAudit // 记录切换前（中文注释）
        const rawEvt = (e && e.detail && typeof e.detail.value !== 'undefined') ? e.detail.value : undefined // 事件原始值（中文注释）
        const nextVal = !this.autoAudit // 直接基于当前值取反，避免依赖事件细节（中文注释）
        try { console.log('[FOC] onToggleAutoAudit prev=', prev, ' rawEventVal=', rawEvt, ' nextVal=', nextVal, ' hotelId=', this.resolvedHotelId, ' operaterId=', this.operaterId) } catch(e){}
        this.autoAudit = nextVal // 先本地赋值（中文注释）
        // 本页面只影响本次提交的行为，不改数据库开关（中文注释）
        try { uni.showToast({ title: nextVal ? '本次提交将自动审核' : '本次提交将待确认', icon: 'none' }) } catch(_) {}
      } catch (e2) { /* 忽略失败，保持本地值（中文注释） */ }
    },
    onCheckboxChangeLog(e) { // 仅记录 checkbox 原始 change 事件（中文注释）
      try { console.log('[FOC] checkbox@change detail=', e && e.detail) } catch(_) {}
    },
    async handleConfirm() { // 提交安排（中文注释）
      try { // 捕获（中文注释）
        // 仅提交“选择了清扫任务”的房间，其余房间不参与本次安排（中文注释）
        const assigns = (this.rows || [])
          .filter(r => r && r.selectedProductId && r.selectedProductId !== 'none') // 过滤出有任务的房间（中文注释）
          .map(r => ({ // 映射提交项（中文注释）
            room_id: r.room_id, // 房间（中文注释）
            product_id: r.selectedProductId, // 清扫任务（必填，中文注释）
            cleaner_id: r.selectedCleanerId || '', // 清洁员（中文注释）
            not_clean: false // 已选择清扫任务的房间不标记为不清扫（中文注释）
          }))

        // 校验：至少选择一个需要清扫的房间（中文注释）
        if (!assigns.length) {
          uni.showToast({ title: '请至少选择一个需要清扫的房间', icon: 'none' })
          return
        }

        // 校验：所有已选择清扫任务的房间都必须选择清洁员（中文注释）
        const invalidCleanerIdx = assigns.findIndex(a => !a.cleaner_id)
        if (invalidCleanerIdx !== -1) {
          uni.showToast({ title: '有已选择清扫任务的房间未选择清洁员', icon: 'none' })
          return
        }
        // 提交前打印一次本地与DB值用于调试（中文注释）
        try {
          console.log('[FOC] before arrange -> local.autoAudit=', this.autoAudit, ' cleanDate=', this.cleanDate)
          const flag = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'get_auto_shenhe_clean', hotel_id: this.resolvedHotelId } })
          const dbVal = !!(flag && flag.result && flag.result.data && flag.result.data.auto_shenhe_clean)
          console.log('[FOC] before arrange -> db.auto_shenhe_clean=', dbVal)
        } catch (e4) {}
        // 提交（中文注释）
        uni.showLoading({ title: '提交中...' })
        console.log('[FOC] call arrange_cleaning params:', { hotel_id: this.resolvedHotelId, ord_id: this.ordId, clean_date_str: this.cleanDate, auto_shenhe_clean: this.autoAudit, remark: this.remark, assignments: assigns }) // 调试（中文注释）
        const res = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: { action: 'arrange_cleaning', hotel_id: this.resolvedHotelId, ord_id: this.ordId, clean_date_str: this.cleanDate, auto_shenhe_clean: this.autoAudit, remark: this.remark, assignments: assigns, operater_id: this.operaterId }
        })
        uni.hideLoading()
        console.log('[FOC] arrange raw result:', res) // 调试（中文注释）
        const ret = res && res.result || {}
        if (ret.code !== 0) { uni.showToast({ title: ret.message || '提交失败', icon: 'none' }); return }
        uni.showToast({ title: '安排成功', icon: 'success' })
        this.$emit('success', { created: (ret.data && ret.data.created) || [] })
      } catch (e) {
        uni.hideLoading()
        console.error('[arrange_cleaning] error:', e && e.message)
        uni.showToast({ title: '提交失败', icon: 'none' })
      }
    },
    handleClose() { // 关闭（中文注释）
      this.$emit('close') // 通知父组件（中文注释）
    }
  }
}
</script>

<style scoped>
.container { /* 容器（中文注释） */
  display: flex; flex-direction: column; gap: 12px; padding: 16px; background: #f7f8fa; height: 100%; box-sizing: border-box; overflow: visible; /* 允许combox下拉框突破容器（中文注释） */
}
.topbar { /* 顶部（中文注释） */
  display: flex; align-items: center; justify-content: space-between; padding: 8px 4px;
}
.title { /* 标题（中文注释） */
  font-size: 18px; font-weight: 700; color: #2c3e50;
}
.right { /* 右侧（中文注释） */
  display: flex; gap: 8px;
}
.btn { /* 按钮（中文注释） */
  height: 30px; line-height: 30px; padding: 0 12px; border-radius: 6px; background: #e9ecef; color: #2c3e50; border: 1px solid #dfe3e6;
}
.btn.primary { /* 主按钮（中文注释） */
  background: #3498db; color: #fff; border-color: #2e86c1;
}
.controls { /* 控件行（中文注释） */
  background: #fff; border-radius: 8px; padding: 12px; display: flex; align-items: center; gap: 12px; border: 1px solid #eee; flex-wrap: nowrap;
}
.ctrl-item { /* 控件项（中文注释） */
  display: flex; align-items: center; gap: 8px;
}
.ctrl-item .label { /* 标签（中文注释） */
  color: #6c757d; font-size: 12px; font-weight: 600;
}
.ctrl-item.flex1 { /* 自适应（中文注释） */
  flex: 1; min-width: 240px;
}
.ctrl-item.half { /* 一半宽度（中文注释） */
  flex: 0 0 40%;
}
.ctrl-item.rightmost { /* 右侧对齐（中文注释） */
  margin-left: auto;
}
.remark { /* 备注输入（中文注释） */
  flex: 1; height: 30px; line-height: 30px; border: 1px solid #e1e5ea; border-radius: 6px; padding: 0 10px; background: #fafbfc;
}
.list { /* 列表（中文注释） */
  background: #fff; border: 1px solid #eee; border-radius: 8px; overflow: visible; /* 允许下拉层不被裁剪（中文注释） */
  display: flex; flex-direction: column; /* 改为flex布局以便固定表头（中文注释） */
}
.list-scroll { /* 列表滚动容器（中文注释） */
  flex: 1; overflow-y: scroll !important; overflow-x: hidden; box-sizing: border-box;
  /* 固定高度（中文注释） */
  min-height: 50vh;
  height: 50vh;
  max-height: 50vh;
  padding-bottom: 250px; /* 为底部下拉框预留空间（中文注释） */
  
  /* 参照 op-order.vue 的滚动条样式（中文注释） */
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
}
.thead { /* 表头（中文注释） */
  display: grid; 
  /* 列宽分配：房间 状态 今日安排 清扫任务 清洁员 */
  grid-template-columns: 180px 80px 100px 1fr 200px; 
  gap: 12px; 
  background: #f1f3f5; 
  color: #2c3e50; 
  font-weight: 700; 
  padding: 12px 16px; 
  overflow: visible;
  flex-shrink: 0; /* 表头不收缩（中文注释） */
  z-index: 10; /* 确保在下拉层下方但在数据行上方（中文注释） */
  border-bottom: 2px solid #dee2e6; /* 增加底部边框以区分表头和数据（中文注释） */
}
.tbody { /* 表体（中文注释） */
  display: flex; 
  flex-direction: column; 
  overflow: visible;
}
.tr { /* 行（中文注释） */
  display: grid; 
  /* 列宽分配：房间 状态 今日安排 清扫任务 清洁员 */
  grid-template-columns: 180px 80px 100px 1fr 200px; 
  gap: 12px; 
  padding: 12px 16px; 
  border-top: 1px solid #f2f2f2; 
  align-items: center; 
  overflow: visible;
}
.td.room, .th.room { /* 房间列（中文注释） */
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
}
.td.status, .th.status { /* 状态列（中文注释） */
  text-align: center;
  font-weight: 600;
  font-size: 13px;
}
.td.status.status-clean { /* 干净状态（中文注释） */
  color: #27ae60; /* 绿色（中文注释） */
  background: rgba(39, 174, 96, 0.1); /* 浅绿背景（中文注释） */
  padding: 4px 8px;
  border-radius: 4px;
}
.td.status.status-dirty { /* 脏房状态（中文注释） */
  color: #e74c3c; /* 红色（中文注释） */
  background: rgba(231, 76, 60, 0.1); /* 浅红背景（中文注释） */
  padding: 4px 8px;
  border-radius: 4px;
}
.td.today-arranged, .th.today-arranged { /* 今日安排列（中文注释） */
  text-align: center; 
  font-size: 13px; 
  white-space: nowrap; /* 文字不换行（中文注释） */
  font-weight: 600;
}
.th.today-arranged { /* 今日安排表头（中文注释） */
  font-weight: 700;
  color: #2c3e50;
}
.td.today-arranged.not-arranged { /* 未安排样式（中文注释） */
  color: #95a5a6; /* 灰色（中文注释） */
  background: rgba(149, 165, 166, 0.1); /* 浅灰背景（中文注释） */
  padding: 4px 8px;
  border-radius: 4px;
}
.td.today-arranged.arranged { /* 已安排样式（中文注释） */
  color: #3498db; /* 蓝色（中文注释） */
  background: rgba(52, 152, 219, 0.1); /* 浅蓝背景（中文注释） */
  padding: 4px 8px;
  border-radius: 4px;
}
.td.tasks, .th.tasks { /* 清扫任务列（中文注释） */
  overflow: visible;
  min-width: 0; /* 允许收缩（中文注释） */
}
.td.cleaner, .th.cleaner { /* 清洁员列（中文注释） */
  overflow: visible;
  min-width: 0; /* 允许收缩（中文注释） */
}
.radio-item { /* 单选项（中文注释） */
  margin-right: 12px; display: inline-flex; align-items: center; gap: 4px; margin-bottom: 6px;
}
/* 置顶下拉层（中文注释） */
:deep(.uni-select__selector) { z-index: 999999 !important; }
:deep(.uni-data-select) { z-index: 999999 !important; position: relative; width: 100% !important; }
:deep(.uni-select) { z-index: 999999 !important; }

/* 控件宽度：日期更宽（中文注释） */
.ctrl-item.date { flex: 0 0 24%; min-width: 240px; }

/* 列内下拉宽度（中文注释） */
.td.tasks :deep(.uni-data-select), 
.th.tasks :deep(.uni-data-select) { 
  width: 100% !important; 
}
.td.cleaner :deep(.uni-data-select), 
.th.cleaner :deep(.uni-data-select) { 
  width: 100% !important; 
}
</style>