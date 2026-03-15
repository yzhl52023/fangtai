<template>
  <!-- 房型定价：框架参照清扫首页，样式参照订单列表（中文注释） -->
  <view class="container"> <!-- 根容器：垂直布局（中文注释） -->
    <FangtaiNavHeader active="clean" /> <!-- 顶部导航：清扫激活（中文注释） -->
    <view class="body"> <!-- 主体区域：左侧菜单 + 右侧列表（中文注释） -->
      <CleanNavMenu active="pricing" /> <!-- 左侧菜单：激活房型定价（中文注释） -->
      <view class="main"> <!-- 右侧主内容（中文注释） -->
        <view class="header"> <!-- 顶部标题栏（中文注释） -->
          <text class="title">房型定价</text> <!-- 标题文本（中文注释） -->
        </view>
        <view class="table"> <!-- 列表表格容器（中文注释） -->
          <view class="thead"> <!-- 表头（中文注释） -->
            <text class="th">序号</text> <!-- 列：序号（中文注释） -->
            <text class="th">酒店名称</text> <!-- 列：酒店名称（中文注释） -->
            <text class="th">房型名称</text> <!-- 列：房型名称（中文注释） -->
            <text class="th">面积</text> <!-- 列：面积（中文注释） -->
            <text class="th">床数</text> <!-- 列：床数（中文注释） -->
            <text class="th">排序</text> <!-- 列：排序（中文注释） -->
            <text class="th">操作</text> <!-- 列：操作（中文注释） -->
          </view>
          <view class="tbody"> <!-- 表体（中文注释） -->
            <view v-if="loading" class="state">加载中...</view> <!-- 加载态（中文注释） -->
            <view v-else-if="!rows.length" class="state">暂无数据</view> <!-- 空态（中文注释） -->
            <view class="tr" v-for="(row, idx) in rows" :key="row.hotel_spec_id || idx"> <!-- 行（中文注释） -->
              <text class="td">{{ (page-1)*pageSize + idx + 1 }}</text> <!-- 序号（中文注释） -->
              <text class="td">{{ row.hotel_name || '-' }}</text> <!-- 酒店名称（中文注释） -->
              <text class="td">{{ row.hotel_spec_name }}</text> <!-- 房型名称（中文注释） -->
              <text class="td">{{ row.area }}</text> <!-- 面积（中文注释） -->
              <text class="td">{{ row.beds_num }}</text> <!-- 床数（中文注释） -->
              <text class="td">{{ row.sort_order }}</text> <!-- 排序（中文注释） -->
              <view class="td ops"> <!-- 操作列（中文注释） -->
                <button class="op-btn" @click="goSpecPricing(row)">基础定价</button> <!-- 基础定价按钮（中文注释） -->
                <button class="op-btn" style="border-color:#52c41a;color:#3d9a13" @click="goSpecialPricing(row)">特殊时段定价</button> <!-- 特殊时段定价按钮（中文注释） -->
              </view>
            </view>
          </view>
        </view>
        <view class="pager"> <!-- 分页条（中文注释） -->
          <button class="pg-btn" :disabled="page<=1" @click="changePage(page-1)">上一页</button> <!-- 上一页（中文注释） -->
          <text class="pg-info">第 {{page}} / {{totalPages}} 页，共 {{total}} 条</text> <!-- 信息（中文注释） -->
          <button class="pg-btn" :disabled="page>=totalPages" @click="changePage(page+1)">下一页</button> <!-- 下一页（中文注释） -->
        </view>

        <!-- 定价详情弹窗（中文注释） -->
        <uni-popup ref="detailPopup" type="center" :mask-click="false" v-if="showDetailModal"> <!-- 弹窗容器（中文注释） -->
          <view style="width: 1120px; max-width: 96vw; height: 32vh; background: #fff; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;"> <!-- 尺寸样式：宽+2/5，高-1/3（中文注释） -->
            <view style="flex: 1; overflow: hidden; height: 100%"> <!-- 内容包裹（中文注释） -->
              <PricingDetail :isModal="true" :hotelRoomSpecId="selectedHotelSpecId" @close="closeDetailModal" style="height: 100%; display: flex; flex-direction: column;" /> <!-- 子组件（中文注释） -->
            </view>
          </view>
        </uni-popup>
        <!-- 特殊时段定价弹窗（中文注释） -->
        <uni-popup ref="specialPopup" type="center" :mask-click="false" v-if="showSpecialModal"> <!-- 弹窗容器（中文注释） -->
          <view style="width: 1120px; max-width: 96vw; height: 64vh; background: #fff; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;"> <!-- 尺寸样式（中文注释） -->
            <view style="flex: 1; overflow: hidden; height: 100%"> <!-- 内容包裹（中文注释） -->
              <SpecialPricingDetail :isModal="true" :hotelRoomSpecId="selectedHotelSpecId" @close="closeSpecialModal" style="height: 100%; display: flex; flex-direction: column;" /> <!-- 子组件（中文注释） -->
            </view>
          </view>
        </uni-popup>
      </view>
    </view>
  </view>
  
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 引入头部（中文注释）
import CleanNavMenu from './components/CleanNavMenu.vue' // 引入左侧菜单（中文注释）
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue' // 引入弹窗（中文注释）
import PricingDetail from './cleaner-task-room-price-detail.vue' // 引入定价详情（中文注释）
import SpecialPricingDetail from './cleaner-task-room-price-detail2.vue' // 引入特殊时段定价详情（中文注释）
export default { // 导出页面（中文注释）
  components: { FangtaiNavHeader, CleanNavMenu, uniPopup, PricingDetail, SpecialPricingDetail }, // 注册组件（中文注释）
  data() { // 数据（中文注释）
    return { // 返回（中文注释）
      rows: [], // 列表数据（中文注释）
      loading: false, // 加载中标记（中文注释）
      page: 1, // 当前页（中文注释）
      pageSize: 20, // 分页大小（中文注释）
      total: 0, // 总数（中文注释）
      showDetailModal: false, // 是否显示定价详情弹窗（中文注释）
      showSpecialModal: false, // 是否显示特殊时段定价弹窗（中文注释）
      selectedHotelSpecId: '' // 当前选择的房型ID（中文注释）
    }
  },
  computed: { // 计算属性（中文注释）
    totalPages() { // 总页数（中文注释）
      return Math.max(1, Math.ceil(this.total / this.pageSize)) // 计算总页数（中文注释）
    }
  },
  created() { // 生命周期：创建时（中文注释）
    this.fetch() // 加载数据（中文注释）
  },
  methods: { // 方法（中文注释）
    async fetch() { // 加载列表（中文注释）
      try { // 捕获异常（中文注释）
        this.loading = true // 设置加载中（中文注释）
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取登录酒店（中文注释）
        const { result } = await uniCloud.callFunction({ // 调用云函数（中文注释）
          name: 'fangtai_cleaner_manage', // 云函数名（中文注释）
          data: { // 入参（中文注释）
            action: 'list_hotel_room_specs', // 动作：读取房型规格（中文注释）
            hotel_id: hotel.hotel_id, // 酒店ID（中文注释）
            page: this.page, // 当前页（中文注释）
            pageSize: this.pageSize // 分页大小（中文注释）
          }
        })
        if (result && result.code === 0) { // 成功（中文注释）
          this.rows = (result.data && result.data.list) || [] // 赋值列表（中文注释）
          this.total = (result.data && result.data.total) || 0 // 赋值总数（中文注释）
        } else { // 失败（中文注释）
          this.rows = [] // 清空（中文注释）
          this.total = 0 // 清空（中文注释）
          uni.showToast({ title: (result && result.message) || '获取失败', icon: 'none' }) // 提示（中文注释）
        }
      } catch (e) { // 异常（中文注释）
        this.rows = [] // 清空（中文注释）
        this.total = 0 // 清空（中文注释）
        console.error(e) // 打印错误（中文注释）
        uni.showToast({ title: '获取失败', icon: 'none' }) // 提示（中文注释）
      } finally { // 收尾（中文注释）
        this.loading = false // 结束加载（中文注释）
      }
    },
    changePage(p) { // 翻页（中文注释）
      this.page = Math.max(1, Math.min(p, this.totalPages)) // 限制页码（中文注释）
      this.fetch() // 重新加载（中文注释）
    },
    goSpecPricing(row) { // 打开房型定价弹窗（中文注释）
      try { // 捕获（中文注释）
        this.selectedHotelSpecId = row && (row.hotel_spec_id || row.hotel_room_spec_id) || '' // 赋值（中文注释）
        if (!this.selectedHotelSpecId) { uni.showToast({ title: '缺少房型ID', icon: 'none' }); return } // 校验（中文注释）
        this.showDetailModal = true // 显示弹窗（中文注释）
        this.$nextTick(() => { try { this.$refs.detailPopup && this.$refs.detailPopup.open() } catch (e) {} }) // 打开（中文注释）
      } catch(e) { /* ignore */ } // 忽略错误（中文注释）
    },
    closeDetailModal() { // 关闭定价弹窗（中文注释）
      this.showDetailModal = false // 标记（中文注释）
      try { this.$refs.detailPopup && this.$refs.detailPopup.close() } catch(e) {}
    },
    goSpecialPricing(row) { // 打开特殊时段定价弹窗（中文注释）
      try { // 捕获（中文注释）
        this.selectedHotelSpecId = row && (row.hotel_spec_id || row.hotel_room_spec_id) || '' // 赋值（中文注释）
        if (!this.selectedHotelSpecId) { uni.showToast({ title: '缺少房型ID', icon: 'none' }); return } // 校验（中文注释）
        this.showSpecialModal = true // 显示弹窗（中文注释）
        this.$nextTick(() => { try { this.$refs.specialPopup && this.$refs.specialPopup.open() } catch (e) {} }) // 打开（中文注释）
      } catch(e) { /* ignore */ }
    },
    closeSpecialModal() { // 关闭特殊时段定价弹窗（中文注释）
      this.showSpecialModal = false // 标记（中文注释）
      try { this.$refs.specialPopup && this.$refs.specialPopup.close() } catch(e) {}
    }
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100vh; } /* 根容器（中文注释） */
.body { flex: 1; display: flex; overflow: hidden; } /* 主体区域（中文注释） */
.main { flex: 1; padding: 10px; overflow: hidden; display: flex; flex-direction: column; } /* 主内容（中文注释） */
.header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; background: #fff; border: 1px solid #e8ecef; border-radius: 6px; padding: 10px; } /* 标题栏（中文注释） */
.title { font-size: 16px; font-weight: 600; color: #2c3e50; } /* 标题样式（中文注释） */
.table { background: #fff; border: 1px solid #e8ecef; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; } /* 表格容器（中文注释） */
.thead, .tr { display: grid; grid-template-columns: 80px 200px 220px 120px 100px 100px 220px; align-items: center; } /* 列宽定义（中文注释） */
.thead { background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-bottom: 1px solid #e8ecef; color: #5a6c7d; font-size: 12px; font-weight: 600; } /* 表头样式（中文注释） */
.tbody { max-height: calc(100vh - 260px); overflow: auto; } /* 表体滚动（中文注释） */
.td, .th { padding: 8px 10px; color: #2c3e50; font-size: 12px; } /* 单元格（中文注释） */
.state { padding: 40px;  text-align: center; color: #95a5a6; font-size: 14px; } /* 状态提示（中文注释） */
.ops { display: inline-flex; align-items: center; gap: 8px; } /* 操作列容器（中文注释） */
.op-btn { height: 28px; padding: 0 12px; border: 1px solid #3498db; color: #2980b9; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%); font-size: 12px; white-space: nowrap; } /* 操作按钮（中文注释） */
.pager { margin-top: 8px; display: flex; align-items: center; gap: 8px; } /* 分页容器（中文注释） */
.pg-btn { min-width: 36px; height: 32px; padding: 0 10px; border: 1px solid #d5dbdb; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); color: #5a6c7d; font-size: 13px; } /* 分页按钮（中文注释） */
.pg-info { color: #5a6c7d; font-size: 12px; } /* 分页信息（中文注释） */
.tbody::-webkit-scrollbar { width: 10px; height: 10px; } /* 滚动条宽度（中文注释） */
.tbody::-webkit-scrollbar-track { background: #f1f3f5; border-radius: 6px; } /* 滚动条轨道（中文注释） */
.tbody::-webkit-scrollbar-thumb { background: #c1c7cd; border-radius: 6px; } /* 滚动条拇指（中文注释） */
.tbody::-webkit-scrollbar-thumb:hover { background: #a0a7ae; } /* 滚动条悬停（中文注释） */
</style>

 


