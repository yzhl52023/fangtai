<template>
  <!-- 特殊时段价格设置（中文注释） -->
  <view class="container">
    <!-- 根容器（中文注释） -->
    <view class="top-bar">
      <!-- 顶部栏（中文注释） -->
      <text class="title">特殊时段价格设置</text>
      <!-- 标题（中文注释） -->
      <view class="actions">
        <!-- 操作（中文注释） -->
        <button class="btn add" @click="addGroup">添加特殊时段</button>
        <!-- 新增组（中文注释） -->
        <button class="btn close" @click="$emit('close')">关闭</button>
        <!-- 关闭（中文注释） -->
      </view>
    </view>

    <view class="main">
      <!-- 主体（中文注释） -->
      <view v-if="loading" class="state">加载中...</view>
      <!-- 加载（中文注释） -->
      <view v-else-if="groups.length === 0" class="state">暂无特殊时段</view>
      <!-- 空态（中文注释） -->

      <view class="group" v-for="(g, gi) in groups" :key="gi">
        <!-- 分组（中文注释） -->
        <view class="group-controls">
          <!-- 组控件（中文注释） -->
          <view class="ctrl">
            <text class="label">开始日期</text>
            <!-- 标签（中文注释） -->
            <picker
              mode="date"
              :value="formatDate(g.start_date)"
              @change="(e) => onGroupDateChange(gi, 'start_date', e)"
            >
              <view class="picker">{{ formatDate(g.start_date) }}</view>
              <!-- 日期显示（中文注释） -->
            </picker>
          </view>
          <view class="ctrl">
            <text class="label">结束日期</text>
            <!-- 标签（中文注释） -->
            <picker
              mode="date"
              :value="formatDate(g.end_date)"
              @change="(e) => onGroupDateChange(gi, 'end_date', e)"
            >
              <view class="picker">{{ formatDate(g.end_date) }}</view>
              <!-- 日期显示（中文注释） -->
            </picker>
          </view>
          <view class="ctrl">
            <text class="label">价格类型</text>
            <!-- 标签（中文注释） -->
            <!-- #ifdef H5 -->
            <select
              class="picker-select"
              @change="(e) => onGroupTypeChangeNative(gi, e)"
            >
              <option
                v-for="(item, index) in priceTypes"
                :key="index"
                :value="item"
                :selected="g.price_type === item"
              >
                {{ item }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              :range="priceTypes"
              :value="priceTypes.indexOf(g.price_type)"
              @change="(e) => onGroupTypeChange(gi, e)"
            >
              <view class="picker">{{ g.price_type }}</view>
              <!-- 类型显示（中文注释） -->
            </picker>
            <!-- #endif -->
          </view>
          <view class="ctrl ops">
            <!-- 操作区（中文注释） -->
            <button class="btn save" @click="saveGroup(gi)" :disabled="saving">
              保存
            </button>
            <!-- 保存组（中文注释） -->
            <button class="btn del" @click="deleteGroup(gi)">删除</button>
            <!-- 删除组（中文注释） -->
          </view>
        </view>

        <view class="table">
          <!-- 表格（中文注释） -->
          <view class="thead">
            <!-- 表头（中文注释） -->
            <text class="th">任务名称</text>
            <!-- 列（中文注释） -->
            <text class="th">开始日期</text>
            <!-- 列（中文注释） -->
            <text class="th">结束日期</text>
            <!-- 列（中文注释） -->
            <text class="th">价格类型</text>
            <!-- 列（中文注释） -->
            <text class="th">工时价(元)</text>
            <!-- 列（中文注释） -->
            <text class="th">备注</text>
            <!-- 列（中文注释） -->
            <text class="th">更新时间</text>
            <!-- 列（中文注释） -->
          </view>
          <view class="tbody">
            <!-- 表体（中文注释） -->
            <view class="tr" v-for="(row, ri) in g.rows" :key="row.product_id">
              <!-- 行（中文注释） -->
              <text class="td name" :title="row.product_name">{{
                row.product_name
              }}</text>
              <!-- 任务名（中文注释） -->
              <text class="td">{{ formatDate(g.start_date) }}</text>
              <!-- 开始日期（中文注释） -->
              <text class="td">{{ formatDate(g.end_date) }}</text>
              <!-- 结束日期（中文注释） -->
              <text class="td">{{ g.price_type }}</text>
              <!-- 价格类型（中文注释） -->
              <view class="td price">
                <input
                  class="price-input"
                  type="digit"
                  :value="fmtPrice(row.labor_price)"
                  @input="onInputPrice($event, gi, ri)"
                  placeholder="0.00"
                />
                <!-- 工时价输入（中文注释） -->
              </view>
              <view class="td remark">
                <input
                  class="remark-input"
                  type="text"
                  :value="row.remark || ''"
                  @input="(e) => onInputRemark(e, gi, ri)"
                  placeholder="备注"
                />
                <!-- 备注输入（中文注释） -->
              </view>
              <text class="td time">{{
                formatTime(row.update_time) || '-'
              }}</text>
              <!-- 更新时间（中文注释） -->
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  // 导出组件（中文注释）
  name: 'SpecialPricingDetail', // 组件名（中文注释）
  props: {
    // 属性（中文注释）
    isModal: { type: Boolean, default: false }, // 是否弹窗（中文注释）
    hotelRoomSpecId: { type: String, default: '' }, // 房型ID（中文注释）
  },
  data() {
    // 数据（中文注释）
    return {
      // 返回（中文注释）
      loading: false, // 加载中（中文注释）
      saving: false, // 保存中（中文注释）
      groups: [], // 分组数据（中文注释）
      tasks: [], // 任务列表缓存：用于新增分组时补齐行（中文注释）
      priceTypes: ['节假日', '旺季', '淡季', '其他'], // 类型枚举（中文注释）
    }
  },
  created() {
    // 创建时（中文注释）
    this.load() // 加载（中文注释）
  },
  methods: {
    // 方法（中文注释）
    async load() {
      // 加载数据（中文注释）
      try {
        // 捕获（中文注释）
        if (!this.hotelRoomSpecId) {
          uni.showToast({ title: '缺少房型ID', icon: 'none' })
          return
        } // 校验（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取酒店（中文注释）
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未登录酒店', icon: 'none' })
          return
        } // 校验（中文注释）
        this.loading = true // 标记（中文注释）
        const { result } = await uniCloud.callFunction({
          // 调用云函数（中文注释）
          name: 'fangtai_cleaner_manage', // 函数名（中文注释）
          data: {
            // 参数（中文注释）
            action: 'list_room_spec_special_pricing', // 动作（中文注释）
            hotel_id: hotel.hotel_id, // 酒店ID（中文注释）
            hotel_room_spec_id: this.hotelRoomSpecId, // 房型ID（中文注释）
          },
        })
        if (!(result && result.code === 0)) {
          // 失败（中文注释）
          uni.showToast({
            title: (result && result.message) || '获取失败',
            icon: 'none',
          })
          this.groups = []
          return // 返回（中文注释）
        }
        const tasks = (result.data && result.data.tasks) || [] // 任务列表（中文注释）
        this.tasks = tasks // 缓存任务列表（中文注释）
        const rows = (result.data && result.data.records) || [] // 价格记录（中文注释）
        if (!tasks.length) {
          uni.showToast({ title: '无清扫任务，请联系管理员添加', icon: 'none' })
          this.groups = []
          return
        } // 校验（中文注释）
        const mapByKey = {} // 分组映射（中文注释）
        rows.forEach((r) => {
          // 遍历（中文注释）
          const k = `${r.start_date}|${r.end_date}|${r.price_type || ''}` // 组键（中文注释）
          if (!mapByKey[k])
            mapByKey[k] = {
              start_date: r.start_date,
              end_date: r.end_date,
              price_type: r.price_type || '节假日',
              rows: [],
            } // 初始化（中文注释）
          mapByKey[k].rows.push({
            // 推入行（中文注释）
            _id: r._id, // 记录ID（中文注释）
            product_id: r.task_product_id, // 任务ID（中文注释）
            product_name: r.product_name, // 任务名（中文注释）
            labor_price: r.labor_price, // 工时价（中文注释）
            remark: r.remark, // 备注（中文注释）
            update_time: r.update_time, // 更新时间（中文注释）
          })
        })
        const list = Object.values(mapByKey) // 取数组（中文注释）
        // 补齐缺失任务（中文注释）
        list.forEach((g) => {
          const exists = new Set(g.rows.map((x) => x.product_id)) // 已有任务（中文注释）
          tasks.forEach((t) => {
            if (!exists.has(t.product_id)) {
              g.rows.push({
                _id: '',
                product_id: t.product_id,
                product_name: t.product_name,
                labor_price: '',
                remark: '',
                update_time: '',
              })
            }
          }) // 填充（中文注释）
        })
        // 排序（中文注释）
        list.sort(
          (a, b) =>
            (a.start_date || 0) - (b.start_date || 0) ||
            (a.end_date || 0) - (b.end_date || 0)
        ) // 按日期排序（中文注释）
        this.groups = list // 赋值（中文注释）
      } catch (e) {
        // 异常（中文注释）
        console.error(e) // 打印（中文注释）
        uni.showToast({ title: '获取失败', icon: 'none' }) // 提示（中文注释）
      } finally {
        // 收尾（中文注释）
        this.loading = false // 结束（中文注释）
      }
    },
    addGroup() {
      // 新增组（中文注释）
      const now = new Date() // 当前（中文注释）
      const start = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ).getTime() // 今日零点（中文注释）
      const end = start + 7 * 24 * 3600 * 1000 // +7天（中文注释）
      const rows = (this.tasks || []).map((t) => ({
        // 以任务列表生成默认行（中文注释）
        _id: '', // 初始无ID（中文注释）
        product_id: t.product_id, // 任务ID（中文注释）
        product_name: t.product_name, // 任务名称（中文注释）
        labor_price: '', // 初始空（中文注释）
        remark: '', // 初始空（中文注释）
        update_time: '', // 初始空（中文注释）
      }))
      this.groups = [
        ...this.groups,
        { start_date: start, end_date: end, price_type: '节假日', rows },
      ] // 追加（中文注释）
    },
    onGroupDateChange(gi, field, e) {
      // 修改日期（中文注释）
      const d = new Date(e.detail.value).getTime() // 转毫秒（中文注释）
      const list = [...this.groups] // 克隆（中文注释）
      list[gi] = { ...list[gi], [field]: d }
      this.groups = list // 回写（中文注释）
    },
    onGroupTypeChange(gi, e) {
      // 修改类型（中文注释）
      const idx = Number(e.detail.value) // 索引（中文注释）
      const list = [...this.groups] // 克隆（中文注释）
      list[gi] = { ...list[gi], price_type: this.priceTypes[idx] || '节假日' }
      this.groups = list // 回写（中文注释）
    },
    // #ifdef H5
    onGroupTypeChangeNative(gi, e) {
      // H5 平台修改类型（中文注释）
      const val = e.target.value // 直接取值（中文注释）
      const list = [...this.groups] // 克隆（中文注释）
      list[gi] = { ...list[gi], price_type: val || '节假日' }
      this.groups = list // 回写（中文注释）
    },
    // #endif
    onInputPrice(e, gi, ri) {
      // 价格输入（中文注释）
      let v = (e && e.detail && e.detail.value) || '' // 值（中文注释）
      v = String(v).replace(/[^0-9.]/g, '') // 清洗（中文注释）
      if (v.includes('.')) {
        const [a, b] = v.split('.')
        v = a + '.' + (b || '').slice(0, 2)
      } // 两位小数（中文注释）
      let n = Number(v)
      if (isNaN(n) || n < 0) n = 0
      if (n > 10000) n = 10000 // 边界（中文注释）
      const groups = [...this.groups] // 克隆（中文注释）
      const g = { ...groups[gi] } // 组（中文注释）
      const rows = [...g.rows] // 行（中文注释）
      rows[ri] = { ...rows[ri], labor_price: Math.round(n * 100) / 100 } // 写值（中文注释）
      g.rows = rows
      groups[gi] = g
      this.groups = groups // 回写（中文注释）
    },
    onInputRemark(e, gi, ri) {
      // 备注输入（中文注释）
      const v = (e && e.detail && e.detail.value) || '' // 值（中文注释）
      const groups = [...this.groups]
      const g = { ...groups[gi] }
      const rows = [...g.rows]
      rows[ri] = { ...rows[ri], remark: v }
      g.rows = rows
      groups[gi] = g
      this.groups = groups // 回写（中文注释）
    },
    async saveGroup(gi) {
      // 保存组（中文注释）
      try {
        // 捕获（中文注释）
        uni.showLoading({ title: '正在保存...', mask: true }) // 显示加载提示（中文注释）
        const g = this.groups[gi] // 取组（中文注释）
        if (!g) return // 校验（中文注释）
        if (!g.start_date || !g.end_date) {
          uni.showToast({ title: '请选择开始/结束日期', icon: 'none' })
          return
        } // 校验（中文注释）
        if (g.start_date > g.end_date) {
          uni.showToast({ title: '开始日期不能大于结束日期', icon: 'none' })
          return
        } // 校验（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店（中文注释）
        const oper = uni.getStorageSync('fangtai_operater') || {} // 操作员（中文注释）
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未登录酒店', icon: 'none' })
          return
        } // 校验（中文注释）
        this.saving = true // 标记（中文注释）
        const items = (g.rows || []).map((r) => ({
          // 明细（中文注释）
          product_id: r.product_id, // 任务ID（中文注释）
          labor_price: Number(r.labor_price) || 0, // 工时价（中文注释）
          remark: r.remark || '', // 备注（中文注释）
        }))
        const { result } = await uniCloud.callFunction({
          // 调用保存（中文注释）
          name: 'fangtai_cleaner_manage', // 函数（中文注释）
          data: {
            // 参数（中文注释）
            action: 'save_room_spec_special_pricing_group', // 动作（中文注释）
            hotel_id: hotel.hotel_id, // 酒店（中文注释）
            hotel_room_spec_id: this.hotelRoomSpecId, // 房型（中文注释）
            operater_id: oper.operater_id || '', // 操作员（中文注释）
            start_date: g.start_date, // 开始（中文注释）
            end_date: g.end_date, // 结束（中文注释）
            price_type: g.price_type || '节假日', // 类型（中文注释）
            items, // 明细（中文注释）
          },
        })
        if (result && result.code === 0) {
          // 成功（中文注释）
          uni.showToast({ title: '保存成功', icon: 'success' }) // 提示（中文注释）
          this.load() // 刷新（中文注释）
        } else {
          // 失败（中文注释）
          uni.showToast({
            title: (result && result.message) || '保存失败',
            icon: 'none',
          }) // 提示（中文注释）
        }
      } catch (e) {
        // 异常（中文注释）
        console.error(e) // 打印（中文注释）
        uni.showToast({ title: '保存失败', icon: 'none' }) // 提示（中文注释）
      } finally {
        // 收尾（中文注释）
        try {
          uni.hideLoading()
        } catch (e) {}
        this.saving = false // 结束（中文注释）
      }
    },
    async deleteGroup(gi) {
      // 删除组（中文注释）
      const g = this.groups[gi]
      if (!g) return // 校验（中文注释）
      const ids = (g.rows || []).map((r) => r._id).filter(Boolean) // 取ID（中文注释）
      if (!ids.length) {
        // 无数据（中文注释）
        const list = [...this.groups]
        list.splice(gi, 1)
        this.groups = list
        return // 直接移除（中文注释）
      }
      try {
        // 捕获（中文注释）
        uni.showLoading({ title: '正在删除...', mask: true }) // 显示加载提示（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店（中文注释）
        const oper = uni.getStorageSync('fangtai_operater') || {} // 操作员（中文注释）
        const { result } = await uniCloud.callFunction({
          // 调用（中文注释）
          name: 'fangtai_cleaner_manage', // 函数（中文注释）
          data: {
            action: 'delete_room_spec_special_pricing_group',
            hotel_id: hotel.hotel_id,
            operater_id: oper.operater_id || '',
            ids,
          }, // 参数（中文注释）
        })
        if (result && result.code === 0) {
          uni.showToast({ title: '删除成功', icon: 'success' })
          this.load()
        } else {
          uni.showToast({
            title: (result && result.message) || '删除失败',
            icon: 'none',
          })
        }
      } catch (e) {
        console.error(e)
        uni.showToast({ title: '删除失败', icon: 'none' })
      } finally {
        try {
          uni.hideLoading()
        } catch (e) {}
      }
    },
    fmtPrice(v) {
      // 显示价格：不自动补小数（中文注释）
      if (v === null || v === undefined || v === '') return '' // 空值（中文注释）
      return String(v) // 原样显示（中文注释）
    },
    formatDate(ts) {
      // 日期格式（中文注释）
      if (!ts) return '' // 空（中文注释）
      const d = new Date(ts)
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const da = String(d.getDate()).padStart(2, '0')
      return `${d.getFullYear()}-${m}-${da}` // 拼接（中文注释）
    },
    formatTime(ts) {
      // 时间格式（中文注释）
      try {
        if (!ts) return ''
        const d = new Date(ts)
        if (isNaN(d)) return ''
        const p = (n) => String(n).padStart(2, '0')
        return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
          d.getHours()
        )}:${p(d.getMinutes())}`
      } catch (e) {
        return ''
      }
    },
  },
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100%;
} /* 根容器（中文注释） */
.container .main {
  min-height: 0;
} /* 解决弹窗内flex滚动容器不出现滚动条的问题（中文注释） */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  margin-bottom: 10px;
} /* 顶部栏（中文注释） */
.title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
} /* 标题（中文注释） */
.actions {
  display: inline-flex;
  gap: 8px;
} /* 操作（中文注释） */
.btn {
  height: 30px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 12px;
} /* 按钮（中文注释） */
.btn.add {
  border: 1px solid #52c41a;
  color: #3d9a13;
  background: #f6ffed;
} /* 新增（中文注释） */
.btn.save {
  border: 1px solid #3498db;
  color: #2980b9;
  background: #ebf3fd;
} /* 保存（中文注释） */
.btn.del {
  border: 1px solid #ff4d4f;
  color: #ff4d4f;
  background: #fff5f5;
} /* 删除（中文注释） */
.btn.close {
  border: 1px solid #d5dbdb;
  color: #5a6c7d;
  background: #fff;
} /* 关闭（中文注释） */
.main {
  flex: 1;
  overflow-y: scroll !important;
  overflow-x: hidden;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  scrollbar-width: thin;
} /* 主体（中文注释） */
.state {
  padding: 40px;
  text-align: center;
  color: #95a5a6;
  font-size: 14px;
} /* 状态（中文注释） */
.group {
  margin: 10px;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  background: #fff;
} /* 组容器（中文注释） */
.group-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-bottom: 1px solid #e8ecef;
} /* 组控件（中文注释） */
.ctrl {
  display: inline-flex;
  align-items: center;
  gap: 6px;
} /* 控件（中文注释） */
.label {
  font-size: 12px;
  color: #7f8c8d;
} /* 标签（中文注释） */
.picker {
  min-width: 120px;
  height: 28px;
  line-height: 28px;
  padding: 0 8px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #f5f5f5;
  text-align: center;
} /* 选择器（中文注释） */
.picker-select {
  min-width: 120px;
  height: 28px;
  line-height: 28px;
  padding: 0 8px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #f5f5f5;
  text-align: center;
  font-size: 12px;
  color: #2c3e50;
  cursor: pointer;
  outline: none;
} /* H5平台select样式（中文注释） */
.ctrl.ops {
  margin-left: auto;
  display: inline-flex;
  gap: 8px;
} /* 右侧操作（中文注释） */
.table {
  display: flex;
  flex-direction: column;
} /* 表格（中文注释） */
.thead,
.tr {
  display: grid;
  grid-template-columns: 1.2fr 0.9fr 0.9fr 0.9fr 0.8fr 1fr 1fr;
  align-items: center;
} /* 列宽（中文注释） */
.thead {
  padding: 8px 10px;
  background: #f8f9fa;
  border-bottom: 1px solid #e8ecef;
  color: #5a6c7d;
  font-weight: 600;
  font-size: 12px;
} /* 表头（中文注释） */
.tbody {
  max-height: 50vh;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
} /* 表体滚动（中文注释） */
.td,
.th {
  padding: 8px 10px;
  font-size: 12px;
  color: #2c3e50;
} /* 单元格（中文注释） */
.td.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
} /* 截断（中文注释） */
.price-input {
  width: 120px;
  height: 28px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 12px;
  text-align: center;
} /* 输入（中文注释） */
.remark-input {
  width: 100%;
  height: 28px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 12px;
} /* 备注（中文注释） */

/* 滚动条样式（中文注释） */
.main::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.main::-webkit-scrollbar-track {
  background: #f1f3f5;
  border-radius: 6px;
}
.main::-webkit-scrollbar-thumb {
  background: #adb5bd;
  border-radius: 6px;
}
.main::-webkit-scrollbar-thumb:hover {
  background: #868e96;
}
.tbody::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.tbody::-webkit-scrollbar-track {
  background: #f1f3f5;
  border-radius: 6px;
}
.tbody::-webkit-scrollbar-thumb {
  background: #adb5bd;
  border-radius: 6px;
}
.tbody::-webkit-scrollbar-thumb:hover {
  background: #868e96;
}
</style>
