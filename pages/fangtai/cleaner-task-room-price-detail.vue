<template>
  <!-- 基础任务定价详情：按房型配置各清扫任务工时价（中文注释） -->
  <view class="container" :class="{ 'modal-mode': isModal }"> <!-- 根容器（中文注释） -->
    <view class="top-bar"> <!-- 顶部栏（中文注释） -->
      <view class="left"> <!-- 左侧标题（中文注释） -->
        <text class="title">基础任务定价</text> <!-- 标题（中文注释） -->
        <text class="sub">{{ specName || '-' }}</text> <!-- 显示房型名称（中文注释） -->
      </view>
      <view class="actions"> <!-- 右侧操作（中文注释） -->
        <button class="btn save" @click="handleSave" :disabled="saving">保存</button> <!-- 保存按钮（中文注释） -->
        <button class="btn close" @click="handleClose">关闭</button> <!-- 关闭按钮（中文注释） -->
      </view>
    </view>

    <view class="main"> <!-- 主体（中文注释） -->
      <view v-if="loading" class="state">加载中...</view> <!-- 加载态（中文注释） -->
      <view v-else-if="rows.length===0" class="state">暂无清扫任务</view> <!-- 空态（中文注释） -->

      <view v-else class="table"> <!-- 表格容器（中文注释） -->
        <view class="thead"> <!-- 表头（中文注释） -->
          <text class="th">序号</text> <!-- 列：序号（中文注释） -->
          <text class="th">清扫任务</text> <!-- 列：任务名（中文注释） -->
          <text class="th price">清扫工时价(元)</text> <!-- 列：工时价（中文注释） -->
          <text class="th time">更新时间</text> <!-- 列：更新时间（中文注释） -->
          <text class="th">任务简述</text> <!-- 列：简述（中文注释） -->
        </view>
        <view class="tbody"> <!-- 表体（中文注释） -->
          <view class="tr" v-for="(r,i) in rows" :key="r.product_id"> <!-- 行（中文注释） -->
            <text class="td">{{ i + 1 }}</text> <!-- 序号（中文注释） -->
            <text class="td name" :title="r.product_name">{{ r.product_name }}</text> <!-- 任务名（中文注释） -->
            <view class="td price">
              <input class="price-input" type="digit" :value="fmtPrice(r.labor_price)" @input="onInputPrice($event, i)" placeholder="0.00" /> <!-- 价格输入（中文注释） -->
            </view>
            <text class="td time">{{ formatTime(r.update_time) || '-' }}</text> <!-- 更新时间（中文注释） -->
            <text class="td sub" :title="r.subtitle">{{ r.subtitle || '-' }}</text> <!-- 简述（中文注释） -->
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default { // 导出组件（中文注释）
  props: { // 属性（中文注释）
    isModal: { type: Boolean, default: false }, // 是否弹窗模式（中文注释）
    hotelRoomSpecId: { type: String, default: '' } // 酒店房型ID（中文注释）
  },
  data() { // 数据（中文注释）
    return { // 返回（中文注释）
      loading: false, // 加载态（中文注释）
      saving: false, // 保存中标记（中文注释）
      rows: [], // 行数据：{product_id, product_name, subtitle, labor_price, update_time}（中文注释）
      specName: '' // 房型名称（中文注释）
    }
  },
  created() { // 生命周期：创建时（中文注释）
    this.load() // 加载数据（中文注释）
  },
  methods: { // 方法（中文注释）
    async load() { // 加载清扫任务与现有定价（中文注释）
      try { // 捕获（中文注释）
        if (!this.hotelRoomSpecId) { uni.showToast({ title: '缺少房型ID', icon: 'none' }); return } // 校验（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 从缓存读hotel（中文注释）
        if (!hotel.hotel_id) { uni.showToast({ title: '未登录酒店', icon: 'none' }); return } // 校验（中文注释）
        this.loading = true // 开始加载（中文注释）
        const { result } = await uniCloud.callFunction({ // 调用云函数（中文注释）
          name: 'fangtai_cleaner_manage', // 函数名（中文注释）
          data: { // 参数（中文注释）
            action: 'list_room_spec_pricing', // 动作（中文注释）
            hotel_id: hotel.hotel_id, // 酒店ID（中文注释）
            hotel_room_spec_id: this.hotelRoomSpecId // 房型ID（中文注释）
          }
        })
        if (result && result.code === 0) { // 成功（中文注释）
          this.rows = (result.data && result.data.list) || [] // 赋值（中文注释）
        } else { // 失败（中文注释）
          this.rows = [] // 清空（中文注释）
          uni.showToast({ title: (result && result.message) || '获取失败', icon: 'none' }) // 提示（中文注释）
        }

        // 读取房型名称（复用列表接口筛选匹配项，中文注释）
        try {
          const specRes = await uniCloud.callFunction({
            name: 'fangtai_cleaner_manage',
            data: { action: 'list_hotel_room_specs', hotel_id: hotel.hotel_id, page: 1, pageSize: 999 }
          })
          if (specRes && specRes.result && specRes.result.code === 0) {
            const list = (specRes.result.data && specRes.result.data.list) || []
            const found = list.find(x => (x.hotel_spec_id === this.hotelRoomSpecId))
            this.specName = (found && (found.hotel_spec_name || found.name)) || ''
          }
        } catch (e) { /* ignore */ }
      } catch (e) { // 异常（中文注释）
        this.rows = [] // 清空（中文注释）
        console.error(e) // 打印（中文注释）
        uni.showToast({ title: '获取失败', icon: 'none' }) // 提示（中文注释）
      } finally { // 收尾（中文注释）
        this.loading = false // 结束（中文注释）
      }
    },
    fmtPrice(v) { // 显示格式化：不自动追加小数点（中文注释）
      if (v === null || v === undefined || v === '') return ''
      return String(v)
    },
    onInputPrice(e, idx) { // 输入事件：两位小数、最大10000（中文注释）
      try { // 捕获（中文注释）
        let val = (e && e.detail && e.detail.value) || '' // 读取值（中文注释）
        val = String(val).replace(/[^0-9.]/g, '') // 仅保留数字与点（中文注释）
        // 限制两位小数（中文注释）
        if (val.includes('.')) {
          const [a,b] = val.split('.')
          val = a + '.' + (b || '').slice(0,2)
        }
        let num = Number(val)
        if (isNaN(num) || num < 0) num = 0
        if (num > 10000) num = 10000
        // 写回本地数据（中文注释）
        const cloned = [...this.rows]
        cloned[idx] = { ...cloned[idx], labor_price: Math.round(num * 100) / 100 }
        this.rows = cloned
      } catch (err) { /* ignore */ }
    },
    async handleSave() { // 保存（中文注释）
      try { // 捕获（中文注释）
        if (!this.rows || this.rows.length === 0) { this.handleClose(); return } // 无数据直接关闭（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店（中文注释）
        const oper = uni.getStorageSync('fangtai_operater') || {} // 操作员（中文注释）
        if (!hotel.hotel_id) { uni.showToast({ title: '未登录酒店', icon: 'none' }); return } // 校验（中文注释）
        this.saving = true // 标记保存中（中文注释）
        // 组织明细（中文注释）
        const items = (this.rows || []).map(r => ({ product_id: r.product_id, labor_price: Number(r.labor_price) || 0 }))
        const { result } = await uniCloud.callFunction({ // 调用保存（中文注释）
          name: 'fangtai_cleaner_manage', // 函数（中文注释）
          data: { // 参数（中文注释）
            action: 'save_room_spec_pricing', // 动作（中文注释）
            hotel_id: hotel.hotel_id, // 酒店（中文注释）
            hotel_room_spec_id: this.hotelRoomSpecId, // 房型（中文注释）
            operater_id: oper.operater_id || '', // 操作员（中文注释）
            items // 明细（中文注释）
          }
        })
        if (result && result.code === 0) { // 成功（中文注释）
          uni.showToast({ title: '保存成功', icon: 'success' }) // 提示（中文注释）
          this.handleClose() // 关闭（中文注释）
        } else { // 失败（中文注释）
          uni.showToast({ title: (result && result.message) || '保存失败', icon: 'none' }) // 提示（中文注释）
        }
      } catch (e) { // 异常（中文注释）
        console.error(e) // 打印（中文注释）
        uni.showToast({ title: '保存失败', icon: 'none' }) // 提示（中文注释）
      } finally { // 收尾（中文注释）
        this.saving = false // 结束（中文注释）
      }
    },
    handleClose() { // 关闭（中文注释）
      this.$emit('close') // 向父组件派发关闭（中文注释）
    },
    formatTime(ts) { // 时间格式化（中文注释）
      try { if (!ts) return ''; const d = new Date(ts); if (isNaN(d.getTime())) return ''; const pad=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` } catch(e){ return '' }
    }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100%; } /* 根容器（中文注释） */
.top-bar { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; margin-bottom: 10px; } /* 顶部栏（中文注释） */
.left { display: flex; align-items: center; gap: 8px; } /* 左侧（中文注释） */
.title { font-size: 16px; font-weight: 600; color: #2c3e50; } /* 标题（中文注释） */
.sub { font-size: 12px; color: #7f8c8d; } /* 副标题（中文注释） */
.actions { display: inline-flex; align-items: center; gap: 8px; } /* 操作区（中文注释） */
.btn { height: 30px; padding: 0 12px; border-radius: 4px; font-size: 12px; } /* 按钮（中文注释） */
.btn.save { border: 1px solid #3498db; color: #2980b9; background: linear-gradient(180deg,#fff 0%,#ebf3fd 100%); } /* 保存（中文注释） */
.btn.close { border: 1px solid #d5dbdb; color: #5a6c7d; background: #fff; } /* 关闭（中文注释） */
.main { flex: 1; display: flex; flex-direction: column; overflow: auto; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; margin: 3px; } /* 主体（中文注释） */
.state { padding: 40px; text-align: center; color: #95a5a6; font-size: 14px; } /* 状态（中文注释） */
.table { display: flex; flex-direction: column; height: 100%; } /* 表格（中文注释） */
.thead, .tr { display: grid; grid-template-columns: 0.6fr 1.2fr 0.8fr 1fr 2fr; align-items: center; } /* 列布局：序号 + 任务 + 价格 + 时间 + 简述（中文注释） */
.thead { padding: 8px 10px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-bottom: 1px solid #e8ecef; color: #5a6c7d; font-size: 12px; font-weight: 600; } /* 表头（中文注释） */
.tbody { flex: 1; overflow: auto; } /* 可滚动（中文注释） */
.td, .th { padding: 8px 10px; font-size: 12px; color: #2c3e50; } /* 单元格（中文注释） */
.td.name, .td.sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } /* 截断（中文注释） */
.price-input { width: 120px; height: 28px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 8px; font-size: 12px; } /* 输入（中文注释） */

/* 滚动条样式参考 op-order.vue（中文注释） */
.tbody::-webkit-scrollbar { width: 10px; height: 10px; }
.tbody::-webkit-scrollbar-track { background: #f1f3f5; border-radius: 6px; }
.tbody::-webkit-scrollbar-thumb { background: #adb5bd; border-radius: 6px; }
.tbody::-webkit-scrollbar-thumb:hover { background: #868e96; }
</style>


