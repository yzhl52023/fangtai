<template>
  <view class="assign-container"> <!-- 容器（中文注释） -->
    <view class="assign-header"> <!-- 顶部（中文注释） -->
      <text class="title">房间任务分配</text> <!-- 标题（中文注释） -->
      <view class="spacer" /> <!-- 占位（中文注释） -->
      <button v-if="orderInfo.status !== '已完成'" class="auto-btn" @click="handleAutoAssign">自动分配</button> <!-- 自动分配（中文注释） -->
      <button v-if="orderInfo.status !== '已完成'" class="save-btn" :disabled="saving" @click="saveAssignments">保存</button> <!-- 保存（中文注释） -->
      <button class="close-btn" @click="handleClose">关闭</button> <!-- 关闭（中文注释） -->
    </view>

    <scroll-view scroll-y class="assign-body"> <!-- 内容滚动（中文注释） -->
      <!-- 订单信息（中文注释） -->
      <view class="section">
        <view class="info-row"><text class="label">订单编号</text><text class="val">{{ orderInfo.order_id || '-' }}</text></view>
        <view class="info-row"><text class="label">订单状态</text><text class="val"><text :class="['status-tag','status-'+(orderInfo.status||'')]">{{ orderInfo.status || '-' }}</text></text></view>
        <view class="info-row"><text class="label">订单日期</text><text class="val">{{ formatDate(orderInfo.order_date) }}</text></view>
        <view class="info-row"><text class="label">酒店名称</text><text class="val">{{ hotelInfo.name || '-' }}</text></view>
        <view class="info-row"><text class="label">联系电话</text><text class="val">{{ hotelInfo.phone || '-' }}</text></view>
      </view>

      <!-- 清洁员当日接单（简版，中文注释） -->
      <view class="section">
        <view class="sub-title">清洁员当日接单（按优先级排序）</view>
        <view class="cleaner-row cleaner-head">
          <text class="c-col">工号</text>
          <text class="c-col">姓名</text>
          <text class="c-col">类型</text>
          <text class="c-col">当日接单</text>
          <text class="c-col">上限</text>
          <text class="c-col">全局优先级</text>
          <text class="c-col">区域优先级</text>
          <text class="c-col">联系方式</text>
        </view>
        <view v-for="(c,idx) in cleanerDaily" :key="c.cleaner_id||idx" class="cleaner-row">
          <text class="c-col">{{ c.account || '-' }}</text>
          <text class="c-col">{{ c.name || '-' }}</text>
          <text class="c-col">{{ c.type || '-' }}</text>
          <text class="c-col">{{ c.date_limit_num || 0 }}</text>
          <text class="c-col">{{ c.daily_room_limit || '-' }}</text>
          <text class="c-col">{{ c.priority || 0 }}</text>
          <text class="c-col">{{ c.area_priority || 0 }}</text>
          <text class="c-col">{{ c.phone || c.contact || '-' }}</text>
        </view>
      </view>

      <!-- 房间分配（中文注释） -->
      <view class="section"> <!-- 区块容器（中文注释） -->
        <view class="sub-title">房间任务</view> <!-- 标题（中文注释） -->
        <view class="room-grid-head"> <!-- 表头容器（中文注释） -->
          <view class="room-head"> <!-- 表头（中文注释） -->
            <text class="r-col w-1">序号</text> <!-- 序号（中文注释） -->
            <text class="r-col w-2">房号</text> <!-- 房号（中文注释） -->
            <text class="r-col w-3">规格</text> <!-- 规格（中文注释） -->
            <text class="r-col w-2">清洁员</text> <!-- 清洁员（中文注释） -->
            <text class="r-col w-2">价格来源</text> <!-- 价格来源（中文注释） -->
            <text class="r-col w-2">工时价</text> <!-- 工时价（中文注释） -->
            <text class="r-col w-2">状态</text> <!-- 状态（中文注释） -->
          </view>
        </view>
        <view class="room-grid-body"> <!-- 单列数据容器（中文注释） -->
          <view v-for="(item,index) in roomDetailsList" :key="item._id || item.room_detail_id || index" :class="['room-row', {alt: index % 2 === 1}]"> <!-- 每行一条（中文注释） -->
            <text class="r-col w-1">{{ index + 1 }}</text> <!-- 序号（中文注释） -->
            <text class="r-col w-2">{{ (item && item.room_info && item.room_info[0] && item.room_info[0].room_number) || '' }}</text> <!-- 房号（中文注释） -->
            <text class="r-col w-3"> <!-- 规格与细节（中文注释） -->
              {{ (item && item.hotel_room_spec_info && item.hotel_room_spec_info[0] && item.hotel_room_spec_info[0].hotel_spec_name) || '' }}
              <text
                v-if="item && item.hotel_room_spec_info && item.hotel_room_spec_info[0] && (item.hotel_room_spec_info[0].area || item.hotel_room_spec_info[0].beds_num)"
                class="spec-detail"
              >
                (面积: {{ (item && item.hotel_room_spec_info && item.hotel_room_spec_info[0] && item.hotel_room_spec_info[0].area) || '' }}, 床数: {{ (item && item.hotel_room_spec_info && item.hotel_room_spec_info[0] && item.hotel_room_spec_info[0].beds_num) || '' }})
              </text>
            </text>
            <view class="r-col w-2"> <!-- 清洁员（中文注释） -->
              <template v-if="item && item.status === '已打扫'">
                <text>{{ getCleanerName(item.cleaner_id) || '未分配' }}</text>
              </template>
              <template v-else>
                <uni-data-select :value="(item && item.cleaner_id) || ''" :localdata="cleanerOptions" @change="(v)=>onCleanerSelectChange(v,index)" :clear="true" class="combobox"/>
              </template>
            </view>
            <view class="r-col w-2"> <!-- 价格来源（中文注释） -->
              <text :class="['price-source-tag', (item && item.price_from)==='calendar' ? 'special-price' : ((item && item.price_from)==='basic' ? 'basic-price' : 'custom-price')]">
                {{ (item && item.price_from)==='calendar' ? '特殊时段' : ((item && item.price_from)==='basic' ? '基础价格' : '自定义价格') }}
              </text>
            </view>
            <view class="r-col w-2">
              <template v-if="item && item.status === '已打扫'">
                <text>{{ item.labor_price }}</text>
              </template>
              <template v-else>
                <input class="input" type="number" v-model="item.labor_price" placeholder="工时价" />
              </template>
            </view> <!-- 工时价（中文注释） -->
            <view class="r-col w-2"> <!-- 状态（中文注释） -->
              <template v-if="item && item.status === '已打扫'">
                <view class="status-display bg-status-已打扫">已打扫</view>
              </template>
              <template v-else>
                <uni-data-select :value="(item && item.status) || '待接单'" :localdata="statusOptionsData" @change="(v)=>onStatusSelectChange(v,index)" class="combobox"/>
              </template>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="assign-footer"></view>
  </view>
</template>

<script>
import UniDataSelect from '@/uni_modules/uni-data-select/components/uni-data-select/uni-data-select.vue'
export default { // 导出组件（中文注释）
  name: 'CleanerAssignDetail', // 名称（中文注释）
  components: { UniDataSelect },
  props: { // 入参（中文注释）
    isModal: { type: Boolean, default: false }, // 是否弹窗（中文注释）
    orderIdProp: { type: String, default: '' } // 订单ID（中文注释）
  },
  data() { // 本地状态（中文注释）
  return { loading: false, saving: false, orderInfo: {}, hotelInfo: {}, roomDetailsList: [], cleanerList: [], cleanerDaily: [], statusOptions: ['待接单','待打扫','已打扫'] } // 状态（中文注释）：与schema一致（中文注释）
  },
  computed: { // 计算属性（中文注释）
    cleanerOptions() { // 下拉选项-清洁员（中文注释）
      return (this.cleanerList || []).map(c => ({ text: `${(c.name || c.account || '-')}`, value: c.cleaner_id }))
    },
    statusOptionsData() { // 下拉选项-状态（中文注释）
      return (this.statusOptions || []).map(s => ({ text: s, value: s }))
    },
    roomPairs() { // 将房间明细两两成组用于两列展示（中文注释）
      const src = Array.isArray(this.roomDetailsList) ? this.roomDetailsList : []
      const out = []
      for (let i = 0; i < src.length; i += 2) { out.push([src[i], src[i + 1] || null]) }
      return out
    }
  },
  watch: { // 监听（中文注释）
    orderIdProp: { immediate: true, handler(val){ if (val) { this.initLoad(val) } } } // 变更加载（中文注释）
  },
  methods: { // 方法集（中文注释）
    async initLoad(orderId) { // 初始化加载（中文注释）
      try { this.loading = true; await this.fetchOrderRooms(orderId); await this.fetchCleanerDaily(orderId) } catch(e) { uni.showToast({ title: '加载失败', icon: 'none' }) } finally { this.loading = false }
    },
    async fetchOrderRooms(orderId) { // 获取订单与房间（中文注释）
      const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取酒店（中文注释）
      if (!hotel || !hotel.hotel_id) { uni.showToast({ title: '未获取到酒店信息，请重新登录', icon: 'none' }); throw new Error('hotel_id 缺失') }
      const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'assign_get_order_room_details', hotel_id: hotel.hotel_id, order_id: orderId } }) // 调用（中文注释）
      if (result && result.code === 0) { this.orderInfo = result.data.orderInfo||{}; this.hotelInfo = result.data.hotelInfo||{}; this.roomDetailsList = Array.isArray(result.data.roomDetails)?result.data.roomDetails:[]; this.cleanerList = Array.isArray(result.data.cleanerList)?result.data.cleanerList:[] } else { throw new Error(result && result.message || '获取失败') }
    },
    async fetchCleanerDaily(orderId) { // 获取清洁员统计（中文注释）
      const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取酒店（中文注释）
      if (!hotel || !hotel.hotel_id) { uni.showToast({ title: '未获取到酒店信息，请重新登录', icon: 'none' }); return }
      const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'assign_get_cleaner_daily_stats', hotel_id: hotel.hotel_id, order_id: orderId } }) // 调用（中文注释）
      if (result && result.code === 0) { this.cleanerDaily = Array.isArray(result.data && result.data.cleanerList)?result.data.cleanerList:[] } else { this.cleanerDaily = [] }
    },
    formatDate(ts) { // 格式化日期（中文注释）
      if (!ts) return ''; try { const d = new Date(typeof ts==='number'?ts:new Date(ts).getTime()); const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${day}` } catch(e){ return '' }
    },
    getCleanerName(id) { const c = (this.cleanerList||[]).find(x=>x.cleaner_id===id); return (c && (c.name||c.account)) || '' },
    onCleanerSelectChange(val, idx) { // 选择清洁员（中文注释）
      const v = (val && val.detail && (val.detail.value||val.detail.data && val.detail.data.value)) || (val && val.value) || val
      this.$set(this.roomDetailsList[idx], 'cleaner_id', v)
    },
    onStatusSelectChange(val, idx) { // 选择状态（中文注释）
      const v = (val && val.detail && (val.detail.value||val.detail.data && val.detail.data.value)) || (val && val.value) || val
      this.$set(this.roomDetailsList[idx], 'status', v)
    },
    handleAutoAssign() { // 入口：自动分配（中文注释）
      try { // 捕获异常（中文注释）
        if (this.orderInfo && this.orderInfo.status === '已完成') { uni.showToast({ title: '订单已完成，不能自动分配', icon: 'none' }); return }
        if (!Array.isArray(this.roomDetailsList) || this.roomDetailsList.length === 0) { // 校验房间（中文注释）
          uni.showToast({ title: '没有可分配的房间', icon: 'none' }) // 提示（中文注释）
          return // 退出（中文注释）
        }
        if (!Array.isArray(this.cleanerDaily) || this.cleanerDaily.length === 0) { // 校验清洁员（中文注释）
          uni.showToast({ title: '没有可用的清洁人员', icon: 'none' }) // 提示（中文注释）
          return // 退出（中文注释）
        }
        // 直接执行自动分配（移除确认弹窗，中文注释）
        this.autoAssignRooms()
      } catch(e) { // 异常（中文注释）
        uni.showToast({ title: '自动分配异常', icon: 'none' }) // 提示（中文注释）
      }
    },
    autoAssignRooms() { // 自动分配核心算法（中文注释）
      try { // 捕获异常（中文注释）
        // 1) 仅选择可接单且未达上限的清洁员（中文注释）
        const availableCleanersRaw = (this.cleanerDaily||[]).filter(c => (c && c.status === '可接单') && Number(c.date_limit_num||0) < Number(c.daily_room_limit||0)) // 过滤（中文注释）

        if (availableCleanersRaw.length === 0) { // 无可用（中文注释）
          uni.showToast({ title: '没有可接单的清洁人员', icon: 'none' }) // 提示（中文注释）
          return // 退出（中文注释）
        }

        // 2) 计算剩余容量并按类型拆分（中文注释）
        const cleaners = availableCleanersRaw.map(c => ({ // 映射（中文注释）
          ...c, // 保留原字段（中文注释）
          remainingCapacity: Math.max(0, Number(c.daily_room_limit||0) - Number(c.date_limit_num||0)) // 剩余容量（中文注释）
        }))
        const fulltime = cleaners.filter(c => c.type === '全职') // 全职组（中文注释）
        const parttime = cleaners.filter(c => c.type !== '全职') // 兼职组（中文注释）

        // 3) 排序：优先区域优先级，其次全局优先级，最后剩余容量（中文注释）
        const sorter = (a, b) => { // 比较器（中文注释）
          const ap = Number(a.area_priority || 0), bp = Number(b.area_priority || 0) // 区域优先级（中文注释）
          if (ap !== bp) return bp - ap // 区域优先（中文注释）
          const ag = Number(a.priority || 0), bg = Number(b.priority || 0) // 全局优先（中文注释）
          if (ag !== bg) return bg - ag // 比较（中文注释）
          return Number(b.remainingCapacity||0) - Number(a.remainingCapacity||0) // 容量（中文注释）
        }
        fulltime.sort(sorter) // 排序全职（中文注释）
        parttime.sort(sorter) // 排序兼职（中文注释）

        // 4) 待分配的房间：仅对未标记“已打扫”的项进行分配（中文注释）
        const rooms = (this.roomDetailsList||[]).map((r, i) => ({ idx: i, item: r })) // 带索引列表（中文注释）
          .filter(x => (x && x.item && x.item.status !== '已打扫')) // 过滤（中文注释）

        if (rooms.length === 0) { // 没有目标（中文注释）
          uni.showToast({ title: '没有需要分配的房间', icon: 'none' }) // 提示（中文注释）
          return // 退出（中文注释）
        }

        // 5) 构建 cleanerId 映射：优先使用 cleaner_id；若缺失，尝试通过 account/name 映射到 this.cleanerList 的 cleaner_id（中文注释）
        const localCleanerMap = {} // 本地映射（中文注释）
        ;(this.cleanerList||[]).forEach(c => { // 遍历（中文注释）
          if (!c) return // 保护（中文注释）
          if (c.account) localCleanerMap[c.account] = c.cleaner_id // 账号→ID（中文注释）
          if (c.name) localCleanerMap[c.name] = c.cleaner_id // 姓名→ID（中文注释）
        })

        // 6) 分配函数：从有序清洁员列表中取第一个有容量的，映射到有效 cleaner_id（中文注释）
        const assignLoop = (targets, pool) => { // 循环分配（中文注释）
          const changes = [] // 记录变更（中文注释）
          for (let i = 0; i < targets.length; i++) { // 遍历房间（中文注释）
            const r = targets[i] // 当前房间（中文注释）
            const candidate = pool.find(c => Number(c.remainingCapacity||0) > 0) // 取首个有容量（中文注释）
            if (!candidate) break // 无可用则停止（中文注释）
            const mappedId = candidate.cleaner_id || localCleanerMap[candidate.account] || localCleanerMap[candidate.name] || '' // 选择ID（中文注释）
            if (!mappedId) continue // 未映射跳过（中文注释）
            changes.push({ index: r.idx, cleaner_id: mappedId }) // 记录修改（中文注释）
            candidate.remainingCapacity = Number(candidate.remainingCapacity||0) - 1 // 消耗容量（中文注释）
          }
          return changes // 返回修改集（中文注释）
        }

        // 7) 先分配全职，再分配兼职（中文注释）
        const firstBatch = assignLoop(rooms, fulltime) // 全职分配（中文注释）
        let remainingRooms = rooms.filter(r => !firstBatch.some(ch => ch.index === r.idx)) // 未分配集合（中文注释）
        const secondBatch = remainingRooms.length > 0 ? assignLoop(remainingRooms, parttime) : [] // 兼职分配（中文注释）

        // 8) 应用所有变更到响应式数据（中文注释）
        const allChanges = firstBatch.concat(secondBatch) // 合并（中文注释）
        allChanges.forEach(ch => { // 遍历（中文注释）
          this.$set(this.roomDetailsList[ch.index], 'cleaner_id', ch.cleaner_id) // 设置清洁员（中文注释）
        })

        // 9) 结果提示（中文注释）
        const unassigned = (this.roomDetailsList||[]).filter(r => !r.cleaner_id && r.status !== '已打扫').length // 统计（中文注释）
        if (unassigned > 0) { // 仍有未分配（中文注释）
          uni.showToast({ title: `还有${unassigned}个未分配`, icon: 'none' }) // 提示（中文注释）
        } else { // 全部分配（中文注释）
          uni.showToast({ title: '自动分配完成', icon: 'success' }) // 提示（中文注释）
        }
      } catch(e) { // 异常（中文注释）
        uni.showToast({ title: '自动分配失败', icon: 'none' }) // 提示（中文注释）
      }
    },
    async saveAssignments() { // 保存（中文注释）
      if (!this.orderIdProp) { uni.showToast({ title:'缺少订单ID', icon:'none' }); return }
      try {
        if (this.orderInfo && this.orderInfo.status === '已完成') { uni.showToast({ title: '订单已完成，不能保存', icon: 'none' }); return }
        this.saving = true
        const admin = uni.getStorageSync('adminInfo') || {}
        // 前置校验：清洁员与状态必填（中文注释）
        const allowedStatuses = ['待接单','待打扫','已打扫']
        const missingCleaner = (this.roomDetailsList||[]).filter(r => !r.cleaner_id).length
        const missingStatus = (this.roomDetailsList||[]).filter(r => !r.status || allowedStatuses.indexOf(r.status) === -1).length
        if (missingCleaner > 0 || missingStatus > 0) { uni.showToast({ title: `有${missingCleaner}个房间未选清洁员，${missingStatus}个房间未选状态`, icon: 'none' }); this.saving = false; return }
        // 组装（中文注释）
        const payloadRooms = (this.roomDetailsList||[]).map(r=>({ room_detail_id: r._id || r.room_detail_id, cleaner_id: r.cleaner_id, price: r.price, labor_price: r.labor_price, status: r.status })) // 必填：不再提供默认值（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取酒店（中文注释）
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'assign_save_room_assignments', hotel_id: hotel.hotel_id || '', order_id: this.orderIdProp, roomAssignments: payloadRooms, admin_id: admin.admin_id || 'system' } })
        if (result && result.code === 0) {
          uni.showToast({ title: '保存成功', icon: 'success' })
          // 刷新父页面并关闭弹窗/返回上一页（中文注释）
          const emitRefreshAndClose = () => {
            try { this.$emit('needRefresh', { action:'assign_saved', orderId:this.orderIdProp }) } catch(e) {}
            if (this.isModal) { this.$emit('close') } else { uni.navigateBack({ delta: 1 }) }
          }
          setTimeout(emitRefreshAndClose, 300)
        }
        else { throw new Error((result && result.message) || '保存失败') }
      } catch(e) { uni.showToast({ title: e.message || '保存失败', icon: 'none' }) } finally { this.saving = false }
    },
    handleClose() { // 关闭（中文注释）
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
 .assign-container { display: flex; flex-direction: column; width: 90%; height: 100%; background: #fff; margin: 0 auto; } /* 子容器宽度为弹窗的90%，避免溢出（中文注释） */
.assign-header { display: flex; align-items: center; padding: 10px 12px; border-bottom: 1px solid #e8ecef; }
.title { font-size: 14px; font-weight: 600; color: #2c3e50; }
.spacer { flex: 1; }
.save-btn { height: 28px; line-height: 28px; padding: 0 12px; font-size: 12px; border: 1px solid #3498db; background: #3498db; color: #fff; border-radius: 4px; margin-right: 8px; }
.auto-btn { height: 28px; line-height: 28px; padding: 0 12px; font-size: 12px; border: 1px solid #13c2c2; background: #13c2c2; color: #fff; border-radius: 4px; margin-right: 8px; }
.close-btn { height: 28px; line-height: 28px; padding: 0 12px; font-size: 12px; border: 1px solid #d5dbdb; background: #fff; border-radius: 4px; }
.assign-body { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 12px; }
.section { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 10px; margin-bottom: 10px; }
.info-row { display: grid; grid-template-columns: 120px 1fr; grid-column-gap: 10px; align-items: center; padding: 4px 0; }
.label { color: #5a6c7d; font-size: 12px; text-align: right; }
.val { color: #2c3e50; font-size: 12px; }
.status-tag { padding: 2px 8px; border-radius: 4px; color: #fff; font-size: 12px; }
.status-待确认 { background-color: #ff9900; }
.status-未完成 { background-color: #2d8cf0; }
.status-已完成 { background-color: #19be6b; }
.status-已取消 { background-color: #ed4014; }
.sub-title { font-size: 13px; font-weight: 600; color: #2c3e50; margin-bottom: 6px; }
.cleaner-row { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; padding: 6px 4px; border-bottom: 1px dashed #edf2f7; font-size: 12px; color: #2c3e50; }
.cleaner-head { background: #fafafa; font-weight: 600; color: #5a6c7d; }
.c-col { text-align: center; }
.room-head { display: grid; grid-template-columns: 50px 100px 1fr 160px 120px 120px 120px; gap: 6px; padding: 6px 4px; background: #fafafa; border: 1px solid #e8ecef; border-bottom: none; font-size: 12px; color: #5a6c7d; font-weight: 600; }
.room-row { display: grid; grid-template-columns: 50px 100px 1fr 160px 120px 120px 120px; gap: 6px; padding: 6px 4px; border: 1px solid #e8ecef; border-top: none; font-size: 12px; color: #2c3e50; }
.room-row.alt { background: #fafafa; }
.r-col { display: flex; align-items: center; justify-content: center; }
.w-1 { }
.w-2 { }
.w-3 { justify-content: flex-start; }
.combobox { width: 100%; }
.assign-container { overflow: visible; }
/* 提升下拉层级并避免被裁剪（中文注释） */
::v-deep .uni-select-lists { position: fixed !important; z-index: 10000 !important; }
.picker-box { width: 100%; height: 28px; line-height: 28px; border: 1px solid #dcdfe6; border-radius: 4px; padding: 0 8px; background: #fff; color: #2c3e50; font-size: 12px; }
.input { width: 100%; height: 28px; line-height: 28px; border: 1px solid #e1e6eb; border-radius: 4px; padding: 0 6px; font-size: 12px; }
.assign-footer { height: 0; padding: 0; border-top: 0; }
.btn { height: 30px; padding: 0 14px; border: 1px solid #dcdfe6; background: #fff; border-radius: 4px; font-size: 12px; color: #606266; }
.btn.primary { border-color: #3498db; background: #3498db; color: #fff; }
/* 两列表格容器（中文注释） */
.room-grid-head { display: grid; grid-template-columns: 1fr; gap: 8px; } /* 单列表头（中文注释） */
.room-grid-body { display: grid; grid-auto-rows: auto; gap: 8px; margin-top: 0; }
.room-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
/* 价格来源标签（中文注释） */
.price-source-tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.basic-price { background-color: #e6f7ff; color: #1890ff; border: 1px solid #91d5ff; }
.special-price { background-color: #fff7e6; color: #fa8c16; border: 1px solid #ffd591; }
.custom-price { background-color: #f5f5f5; color: #909399; border: 1px solid #e0e0e0; }
/* 规格细节样式（中文注释） */
.spec-detail { color: #909399; font-size: 12px; margin-left: 6px; }
</style>


