<template>
  <!-- 区域优先级（Fangtai版）：本期单一区域，右上角关闭 -->
  <view class="container">
    <FangtaiNavHeader active="clean" />
    <view class="body">
      <view class="main">
        <view class="top-actions">
          <button class="close-btn" @click="closeWin">关闭</button>
        </view>
        <view class="card">
          <view class="header">
            <text class="title">区域优先级</text>
            <text class="sub">（单一区域：使用当前酒店所属区域）</text>
          </view>
          <view class="content">
            <view class="row">
              <text class="label">清扫人员</text>
              <text class="static">{{ cleanerName || '-' }}</text>
            </view>
            <view class="row">
              <text class="label">酒店区域</text>
              <text class="static">{{ hotelAreaName || hotelAreaId || '-' }}</text>
            </view>
            <view class="row">
              <text class="label">优先级</text>
              <picker class="picker" :range="priorityOptions" :value="priorityOptions.indexOf(priority)" @change="e=>priority=priorityOptions[e.detail.value]">
                <view class="picker-display">{{ priority }}</view>
              </picker>
            </view>
          </view>
          <view class="footer">
            <button class="submit-btn" @click="save">保存设置</button>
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
      cleanerId: '',
      cleanerName: '',
      hotelAreaId: '',
      hotelAreaName: '', // 区域名称
      priority: 5,
      priorityOptions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] // 优先级选项（1-10）
    }
  },
  onLoad(query) {
    this.cleanerId = query && (query.cleaner_id || query.id) || ''
    this.cleanerName = query && (query.name || '')
  },
  async created() {
    const hotel = uni.getStorageSync('fangtai_hotel') || {}
    this.hotelAreaId = hotel.area_id || ''
    this.hotelAreaName = hotel.area_name || hotel.area || ''
    // 若名称缺失，尝试从库中读取
    if (!this.hotelAreaName && this.hotelAreaId) {
      await this.resolveHotelAreaName()
    }
    if (hotel.hotel_id && this.cleanerId) {
      await this.load(hotel.hotel_id)
    }
  },
  methods: {
    closeWin() { if (window && window.close) window.close(); else uni.navigateBack(); },
    // 解析区域名称
    async resolveHotelAreaName() {
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        if (!this.hotelAreaId) return
        const { result } = await uniCloud.callFunction({ 
          name: 'fangtai_cleaner_manage', 
          data: { 
            action: 'get_area_name', 
            hotel_id: hotel.hotel_id || 'tmp', 
            area_id: this.hotelAreaId 
          } 
        })
        if (result && result.code === 0 && result.data && result.data.name) {
          this.hotelAreaName = result.data.name
        }
      } catch(e) { /* ignore */ }
    },
    async load(hotelId) {
      try {
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: { action: 'get_area_priorities', hotel_id: hotelId, cleaner_id: this.cleanerId, hotel_area_id: this.hotelAreaId } })
        if (result && result.code === 0 && result.data && result.data.areas && result.data.areas[0]) {
          this.priority = Number(result.data.areas[0].priority)||5
        }
      } catch(e) { console.error(e) }
    },
    async save() {
      try {
        const { hotel_id } = uni.getStorageSync('fangtai_hotel') || {}
        if (!hotel_id) { uni.showToast({ title: '未获取到酒店信息', icon: 'none' }); return }
        const payload = { action: 'save_area_priorities', hotel_id, cleaner_id: this.cleanerId, area_priorities: [{ area_id: this.hotelAreaId, priority: Number(this.priority)||5 }] }
        uni.showLoading({ title: '保存中...' })
        const { result } = await uniCloud.callFunction({ name: 'fangtai_cleaner_manage', data: payload })
        uni.hideLoading()
        if (result && result.code === 0) { uni.showToast({ title: '保存成功', icon: 'success' }); setTimeout(()=> this.closeWin(), 800) }
        else { uni.showToast({ title: (result && result.message) || '保存失败', icon: 'none' }) }
      } catch(e) { uni.hideLoading(); uni.showToast({ title: '保存失败', icon: 'none' }); console.error(e) }
    }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; }
.body { flex: 1; display: flex; overflow: hidden; }
.main { flex: 1; padding: 10px; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; }
.top-actions { display: flex; justify-content: flex-end; margin-bottom: 10px; }
.close-btn { height: 30px; padding: 0 14px; border: 1px solid #d5dbdb; border-radius: 4px; background: #fff; color: #5a6c7d; font-size: 12px; }
.card { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 12px; }
.header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.title { font-size: 16px; font-weight: 600; color: #2c3e50; }
.sub { font-size: 12px; color: #7f8c8d; }
.content { display: grid; row-gap: 12px; }
.row { display: grid; grid-template-columns: 100px 1fr; align-items: center; column-gap: 10px; }
.label { text-align: right; font-size: 12px; color: #5a6c7d; }
.static { font-size: 12px; color: #2c3e50; height: 32px; display: flex; align-items: center; }
.picker { height: 32px; border: 1px solid #d5dbdb; border-radius: 4px; display: flex; align-items: center; padding: 0 8px; max-width: 156px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); }
.picker-display { font-size: 12px; color: #2c3e50; width: 100%; }
.footer { display: flex; justify-content: flex-end; margin-top: 10px; }
.submit-btn { height: 32px; padding: 0 16px; border: 1px solid #3498db; color: #fff; border-radius: 4px; background: linear-gradient(180deg, #3498db 0%, #2980b9 100%); font-size: 13px; }

/* Scrollbar styling similar to op-order.vue */
.main::-webkit-scrollbar { width: 10px; }
.main::-webkit-scrollbar-track { background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-radius: 5px; border: 1px solid rgba(0, 0, 0, 0.08); box-shadow: inset 0 1px 2px rgba(0,0,0,0.05); }
.main::-webkit-scrollbar-thumb { background: linear-gradient(135deg, #adb5bd 0%, #6c757d 100%); border-radius: 5px; border: 1px solid rgba(0, 0, 0, 0.15); box-shadow: 0 1px 2px rgba(0,0,0,0.15); }
.main::-webkit-scrollbar-thumb:hover { background: linear-gradient(135deg, #6c757d 0%, #495057 100%); box-shadow: 0 2px 4px rgba(0,0,0,0.25); transform: scaleX(1.05); }

/* Firefox */
.main { scrollbar-width: thin; scrollbar-color: #6c757d #f8f9fa; }
</style>



