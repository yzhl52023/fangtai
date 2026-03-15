<template>
  <!-- 房型与房间统一管理页面（中文注释） -->
  <view class="page-root">
    <!-- 嵌入模式：仅内容区域（中文注释） -->
    <view v-if="embedded" :class="['container', 'embedded']">
      <view class="main">
        <view class="toolbar"
          ><button class="btn primary" @click="onCreateSpec">
            新增房型
          </button></view
        >
        <!-- 房型排序区域（中文注释） -->
        <view class="spec-sort-area">
          <view class="spec-sort-title">房型排序（拖拽调整顺序）</view>
          <view class="spec-sort-list">
            <view
              class="spec-sort-insert"
              :class="dragOverSortIdx === 0 ? 'over' : ''"
              @dragover.prevent="onSpecSortInsertOver($event, 0)"
              @dragleave.prevent="onSpecSortInsertLeave($event, 0)"
              @drop="onSpecSortInsertDrop($event, 0)"
            ></view>
            <block v-for="(group, idx) in groups" :key="group.id">
              <view
                :class="[
                  'spec-sort-item',
                  draggingSortSpecId === group.id ? 'dragging' : '',
                ]"
                :draggable="true"
                @dragstart="onSpecSortDragStart($event, group)"
                @dragend="onSpecSortDragEnd"
              >
                <text class="spec-sort-name">{{ group.name || '未命名' }}</text>
                <text class="spec-sort-meta"
                  >{{ group.area }}m² {{ group.beds_num }}张床</text
                >
              </view>
              <view
                class="spec-sort-insert"
                :class="dragOverSortIdx === idx + 1 ? 'over' : ''"
                @dragover.prevent="onSpecSortInsertOver($event, idx + 1)"
                @dragleave.prevent="onSpecSortInsertLeave($event, idx + 1)"
                @drop="onSpecSortInsertDrop($event, idx + 1)"
              ></view>
            </block>
          </view>
        </view>
        <!-- 分组列表：默认展开，可折叠（中文注释） -->
        <view
          v-for="(group, idx) in groups"
          :key="group.id"
          :class="['group', dragOverSpecId === group.id ? 'drag-over' : '']"
          @dragover.prevent="onGroupDragOver($event, group)"
          @dragenter.prevent="onGroupDragEnter($event, group)"
          @dragleave.prevent="onGroupDragLeave($event, group)"
          @drop="onGroupDrop($event, group)"
        >
          <!-- 组头（中文注释） -->
          <view class="group-header" @click="toggle(idx)">
            <view class="title">
              <text class="name">{{ group.name || '未分组' }}</text>
              <text class="meta"
                >{{ group.area }}m² {{ group.beds_num }}张床</text
              >
            </view>
            <view class="actions" @click.stop>
              <button class="btn" @click="onEditSpec(group)">编辑房型</button>
              <button class="btn danger" @click="onDeleteSpec(group)">
                删除房型
              </button>
              <button class="btn primary" @click="onCreateRoom(group)">
                新增房间
              </button>
            </view>
          </view>

          <!-- 组内容（中文注释） -->
          <view v-show="group.expanded" class="group-body">
            <view v-if="!group.rooms || group.rooms.length === 0" class="empty"
              >暂无房间</view
            >
            <view
              class="room-list"
              v-else
              @dragover.prevent="onGroupDragOver($event, group)"
              @drop="onGroupDrop($event, group)"
            >
              <view
                v-for="room in group.rooms"
                :key="room.room_id"
                :class="[
                  'room-item',
                  draggingRoomId === room.room_id ? 'dragging' : '',
                ]"
                :draggable="true"
                @dragstart="onRoomDragStart($event, room, group)"
                @dragend="onRoomDragEnd"
              >
                <text class="room-del-text" @click="onDeleteRoom(room)">×</text>
                <text class="room-no">{{ room.room_number }}</text>
                <text class="room-status">{{
                  room.room_status || '干净'
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 非嵌入模式：使用 SettingLayout 组件（中文注释） -->
    <SettingLayout v-else currentPage="room">
      <view class="toolbar">
        <button class="btn primary" @click="onCreateSpec">新增房型</button>
        <!-- 占位符，将房间数量统计推到右边（中文注释） -->
        <view class="toolbar-spacer"></view>
        <!-- 房间数量统计（中文注释） -->
        <view class="room-stats">
          <text class="room-stats-label">房间数量：</text>
          <text
            class="room-stats-value"
            :class="{
              'at-limit':
                roomStats.roomsNumLimit > 0 &&
                roomStats.currentCount >= roomStats.roomsNumLimit,
            }"
          >
            {{ roomStats.currentCount }}
          </text>
          <text class="room-stats-separator">/</text>
          <text
            class="room-stats-limit"
            :class="{ 'not-set': roomStats.roomsNumLimit <= 0 }"
          >
            {{
              roomStats.roomsNumLimit > 0 ? roomStats.roomsNumLimit : '未设置'
            }}
          </text>
          <text v-if="roomStats.roomsNumLimit <= 0" class="room-stats-warning"
            >（请联系管理员设置）</text
          >
        </view>
      </view>
      <!-- 房型排序区域（中文注释） -->
      <view class="spec-sort-area">
        <view class="spec-sort-title">房型排序（拖拽调整顺序）</view>
        <view class="spec-sort-list">
          <view
            class="spec-sort-insert"
            :class="dragOverSortIdx === 0 ? 'over' : ''"
            @dragover.prevent="onSpecSortInsertOver($event, 0)"
            @dragleave.prevent="onSpecSortInsertLeave($event, 0)"
            @drop="onSpecSortInsertDrop($event, 0)"
          ></view>
          <block v-for="(group, idx) in groups" :key="group.id">
            <view
              :class="[
                'spec-sort-item',
                draggingSortSpecId === group.id ? 'dragging' : '',
              ]"
              :draggable="true"
              @dragstart="onSpecSortDragStart($event, group)"
              @dragend="onSpecSortDragEnd"
            >
              <text class="spec-sort-name">{{ group.name || '未命名' }}</text>
              <text class="spec-sort-meta"
                >{{ group.area }}m² {{ group.beds_num }}张</text
              >
            </view>
            <view
              class="spec-sort-insert"
              :class="dragOverSortIdx === idx + 1 ? 'over' : ''"
              @dragover.prevent="onSpecSortInsertOver($event, idx + 1)"
              @dragleave.prevent="onSpecSortInsertLeave($event, idx + 1)"
              @drop="onSpecSortInsertDrop($event, idx + 1)"
            ></view>
          </block>
        </view>
      </view>
      <!-- 分组列表：默认展开，可折叠（中文注释） -->
      <view
        v-for="(group, idx) in groups"
        :key="group.id"
        :class="['group', dragOverSpecId === group.id ? 'drag-over' : '']"
        @dragover.prevent="onGroupDragOver($event, group)"
        @dragenter.prevent="onGroupDragEnter($event, group)"
        @dragleave.prevent="onGroupDragLeave($event, group)"
        @drop="onGroupDrop($event, group)"
      >
        <!-- 组头（中文注释） -->
        <view class="group-header" @click="toggle(idx)">
          <view class="title">
            <text class="name">{{ group.name || '未分组' }}</text>
            <text class="meta">{{ group.area }}m² {{ group.beds_num }}张</text>
          </view>
          <view class="actions" @click.stop>
            <button class="btn" @click="onEditSpec(group)">编辑房型</button>
            <button class="btn danger" @click="onDeleteSpec(group)">
              删除房型
            </button>
            <button class="btn primary" @click="onCreateRoom(group)">
              新增房间
            </button>
          </view>
        </view>

        <!-- 组内容（中文注释） -->
        <view v-show="group.expanded" class="group-body">
          <view v-if="!group.rooms || group.rooms.length === 0" class="empty"
            >暂无房间</view
          >
          <view
            class="room-list"
            v-else
            @dragover.prevent="onGroupDragOver($event, group)"
            @drop="onGroupDrop($event, group)"
          >
            <view
              v-for="room in group.roomsSorted"
              :key="room.room_id"
              :class="[
                'room-item',
                draggingRoomId === room.room_id ? 'dragging' : '',
              ]"
              :draggable="true"
              @dragstart="onRoomDragStart($event, room, group)"
              @dragend="onRoomDragEnd"
            >
              <text class="room-del-text" @click="onDeleteRoom(room)">×</text>
              <text class="room-no">{{ room.room_number }}</text>
              <text class="room-status">{{ room.room_status || '干净' }}</text>
            </view>
          </view>
        </view>
      </view>
    </SettingLayout>

    <!-- 新增房型弹窗（中文注释） -->
    <uni-popup ref="createSpecPopup" type="center" :mask-click="false">
      <!-- 禁止点击遮罩关闭（中文注释） -->
      <view class="popup-card">
        <view class="popup-title">{{
          editMode ? '编辑房型' : '新增房型'
        }}</view>
        <view class="popup-body">
          <!-- 房型名称输入（中文注释） -->
          <view class="form-item">
            <text class="label">房型名称</text>
            <input
              class="input"
              type="text"
              placeholder="请输入房型名称"
              v-model.trim="createForm.name"
            />
          </view>
          <!-- 面积输入（中文注释） -->
          <view class="form-item">
            <text class="label">面积 （㎡）</text>
            <input
              class="input"
              type="text"
              placeholder="请输入面积"
              v-model.trim="createForm.area"
            />
          </view>
          <!-- 床量输入（中文注释） -->
          <view class="form-item">
            <text class="label">床量 （张）</text>
            <input
              class="input"
              type="text"
              placeholder="请输入床量"
              v-model.trim="createForm.beds"
            />
          </view>
          <!-- 排序输入（中文注释） -->
          <view class="form-item">
            <text class="label">排序 （数字越小越靠前 默认0）</text>
            <input
              class="input"
              type="number"
              placeholder="数字，默认0"
              v-model.number="createForm.sort_order"
            />
          </view>
        </view>
        <view class="popup-footer">
          <button class="btn" @click="onCancelCreate">取消</button>
          <button
            class="btn primary"
            @click="onSubmitCreate"
            :disabled="creating"
          >
            {{ creating ? '提交中...' : '提交' }}
          </button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import SettingLayout from './components/SettingLayout.vue' // 设置布局组件（中文注释）
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue' // 弹窗组件（中文注释）

export default {
  components: { SettingLayout, uniPopup }, // 注册布局与弹窗（中文注释）
  props: {
    // 嵌入模式：隐藏自身导航，适配父容器（中文注释）
    embedded: { type: Boolean, default: false },
  },
  data() {
    return {
      groups: [], // 分组数据（中文注释）
      // 房间数量统计（中文注释）
      roomStats: {
        currentCount: 0, // 当前房间数量（中文注释）
        roomsNumLimit: 0, // 房间数量上限（中文注释）
      },
      // 新建房型表单数据（中文注释）
      createForm: { name: '', area: '', beds: '', sort_order: 0 },
      // 提交中状态（中文注释）
      creating: false,
      // 是否编辑模式（中文注释）
      editMode: false,
      // 当前编辑房型ID（中文注释）
      editingSpecId: '',
      // 拖拽高亮状态：组与组头（中文注释）
      dragOverSpecId: '',
      dragOverHeaderId: '',
      // 拖拽数据兜底（当 dataTransfer 不可用时，使用此变量传递，中文注释）
      dragPayload: null,
      // 正在拖拽的房间ID（中文注释）
      draggingRoomId: '',
      // 房型排序拖拽状态（中文注释）
      draggingSortSpecId: '',
      dragOverSortIdx: -1,
    }
  },
  async onLoad() {
    // 页面加载时读取数据（中文注释）
    await this.fetchData()
    await this.fetchRoomStats() // 获取房间数量统计（中文注释）
  },
  methods: {
    // 读取 hotel_id（中文注释）
    getHotelId() {
      const hotel = uni.getStorageSync('fangtai_hotel') || {}
      return hotel.hotel_id || hotel._id || hotel.id || ''
    },
    // 兼容获取 dataTransfer（中文注释）
    getDT(e) {
      return (
        (e &&
          (e.dataTransfer ||
            (e.originalEvent && e.originalEvent.dataTransfer))) ||
        (typeof window !== 'undefined' &&
          window.event &&
          window.event.dataTransfer) ||
        null
      )
    },
    // 拖拽开始：记录当前拖拽的房间与来源分组（中文注释）
    onRoomDragStart(e, room, fromGroup) {
      const payload = {
        type: 'room',
        room_id: room.room_id,
        from_spec_id: fromGroup.id,
      }
      const dt = this.getDT(e)
      if (dt && dt.setData) {
        try {
          dt.setData('text/plain', JSON.stringify(payload))
        } catch (err) {
          this.dragPayload = payload
        }
      } else {
        this.dragPayload = payload
      }
      this.draggingRoomId = room.room_id
    },
    // 房间拖拽结束：无行为（中文注释）
    onRoomDragEnd() {
      this.draggingRoomId = ''
    },
    // 组容器允许放置（中文注释）
    onGroupDragOver(e, group) {
      e.preventDefault()
    },
    onGroupDragEnter(e, group) {
      this.dragOverSpecId = group.id
    },
    onGroupDragLeave(e, group) {
      if (this.dragOverSpecId === group.id) this.dragOverSpecId = ''
    },
    // 放下房间到分组（中文注释）
    async onGroupDrop(e, targetGroup) {
      e.preventDefault()
      this.dragOverSpecId = ''

      let loadingShown = false
      try {
        const dt = this.getDT(e)
        const txt = dt && dt.getData ? dt.getData('text/plain') : ''
        const data = txt ? JSON.parse(txt) : this.dragPayload || {}
        if (data.type !== 'room') return

        // 显示加载提示（中文注释）
        uni.showLoading({ title: '正在移动房间...', mask: true })
        loadingShown = true

        const operater = uni.getStorageSync('fangtai_operater') || {}
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'roomMoveToSpec',
            room_id: data.room_id,
            target_hotel_spec_id: targetGroup.id,
            operater_id: operater.operater_id || '',
          },
        })

        if (loadingShown) {
          uni.hideLoading()
          loadingShown = false
        }

        if (result && result.code === 0) {
          uni.showToast({
            title: '房间已移动',
            icon: 'success',
            duration: 1500,
          })
          this.fetchData()
        } else {
          uni.showToast({
            title: (result && result.message) || '移动失败',
            icon: 'none',
          })
        }
      } catch (err) {
        if (loadingShown) {
          uni.hideLoading()
          loadingShown = false
        }
        uni.showToast({ title: '网络错误', icon: 'none' })
      } finally {
        this.dragOverSpecId = ''
        this.dragPayload = null
      }
    },
    // 房型排序区拖拽（中文注释）
    onSpecSortDragStart(e, group) {
      const payload = { type: 'spec_sort', spec_id: group.id }
      const dt = this.getDT(e)
      if (dt && dt.setData) {
        try {
          dt.setData('text/plain', JSON.stringify(payload))
        } catch (err) {
          this.dragPayload = payload
        }
      } else {
        this.dragPayload = payload
      }
      this.draggingSortSpecId = group.id
    },
    onSpecSortDragEnd() {
      this.draggingSortSpecId = ''
      this.dragOverSortIdx = -1
    },
    onSpecSortInsertOver(e, insertIdx) {
      e.preventDefault()
      this.dragOverSortIdx = insertIdx
    },
    onSpecSortInsertLeave(e, insertIdx) {
      if (this.dragOverSortIdx === insertIdx) this.dragOverSortIdx = -1
    },
    async onSpecSortInsertDrop(e, insertIdx) {
      e.preventDefault()
      this.dragOverSortIdx = -1

      let loadingShown = false
      try {
        const dt = this.getDT(e)
        const txt = dt && dt.getData ? dt.getData('text/plain') : ''
        const data = txt ? JSON.parse(txt) : this.dragPayload || {}
        if (data.type !== 'spec_sort') return
        const current = this.groups.map((g) => g.id)
        const fromIdx = current.indexOf(data.spec_id)
        if (fromIdx === -1) return
        current.splice(fromIdx, 1)
        const safeIdx = Math.max(0, Math.min(insertIdx, current.length))
        current.splice(safeIdx, 0, data.spec_id)

        // 显示加载提示（中文注释）
        uni.showLoading({ title: '正在更新排序...', mask: true })
        loadingShown = true

        const operater = uni.getStorageSync('fangtai_operater') || {}
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        const hotel_id = hotel.hotel_id || hotel._id || hotel.id || ''
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'roomSpecReorder',
            hotel_id,
            ordered_spec_ids: current,
            operater_id: operater.operater_id || '',
          },
        })

        if (loadingShown) {
          uni.hideLoading()
          loadingShown = false
        }

        if (result && result.code === 0) {
          uni.showToast({
            title: '排序已更新',
            icon: 'success',
            duration: 1500,
          })
          await this.fetchData()
        } else {
          uni.showToast({
            title: (result && result.message) || '排序保存失败',
            icon: 'none',
          })
        }
      } catch (err) {
        if (loadingShown) {
          uni.hideLoading()
          loadingShown = false
        }
        uni.showToast({ title: '网络错误', icon: 'none' })
      } finally {
        this.dragOverSortIdx = -1
        this.dragPayload = null
      }
    },
    // 拉取分组数据（中文注释）
    async fetchData() {
      const hotel_id = this.getHotelId() // 获取酒店ID（中文注释）
      if (!hotel_id) {
        uni.showToast({ title: '缺少hotel_id', icon: 'none' })
        return
      }
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'roomManageList', hotel_id },
        })
        if (result && result.code === 0) {
          // 排序规则：按添加时间倒序，然后房型名升序（中文注释）
          const arr = (result.data || []).map((it) => ({
            ...it,
            roomsSorted: (it.rooms || [])
              .slice()
              .sort((a, b) =>
                String(a.room_number || '').localeCompare(
                  String(b.room_number || '')
                )
              ),
            expanded: true,
          }))
          // 后端已排序，这里直接赋值（中文注释）
          this.groups = arr
          // 更新当前房间数量（中文注释）
          this.roomStats.currentCount = arr.reduce(
            (sum, g) => sum + (g.rooms ? g.rooms.length : 0),
            0
          )
        } else {
          uni.showToast({
            title: (result && result.message) || '加载失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },
    // 获取房间数量统计（中文注释）
    async fetchRoomStats() {
      const hotel_id = this.getHotelId()
      if (!hotel_id) return
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'getHotelProfile', hotel_id },
        })
        if (result && result.code === 0 && result.data) {
          this.roomStats.roomsNumLimit =
            Number(result.data.rooms_num_limit) || 0
        }
      } catch (e) {
        console.warn('获取房间数量上限失败:', e)
      }
    },
    // 折叠/展开（中文注释）
    toggle(index) {
      this.$set(this.groups[index], 'expanded', !this.groups[index].expanded)
    },

    // 打开新增房型弹窗（中文注释）
    onCreateSpec() {
      // 重置表单（中文注释）
      this.createForm = { name: '', area: '', beds: '', sort_order: 0 }
      this.editMode = false // 设置为新增模式（中文注释）
      this.editingSpecId = '' // 清空编辑ID（中文注释）
      // 打开弹窗（中文注释）
      this.$refs.createSpecPopup && this.$refs.createSpecPopup.open()
    },
    // 打开编辑房型弹窗（中文注释）
    async onEditSpec(group) {
      // 预填充表单（中文注释）
      this.createForm = {
        name: group.name || '',
        area: group.area || '',
        beds: group.beds_num || '',
        sort_order: Number(group.sort_order || 0),
      }
      this.editMode = true // 设置为编辑模式（中文注释）
      this.editingSpecId = group.id // 记录被编辑ID（中文注释）
      // 先从后端拉取最新详情，确保排序等值为数据库最新（中文注释）
      await this.loadSpecDetail(group.id)
      // 拉取完成后再打开弹窗（中文注释）
      this.$refs.createSpecPopup && this.$refs.createSpecPopup.open()
    },
    // 拉取房型详情用于编辑（中文注释）
    async loadSpecDetail(specId) {
      try {
        // 读取当前 hotel_id，并随请求一并传入，避免跨酒店误匹配（中文注释）
        const hotel_id = this.getHotelId()
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'roomSpecGet', hotel_spec_id: specId, hotel_id },
        })
        if (result && result.code === 0 && result.data) {
          const d = result.data
          // 使用后端返回填充表单（中文注释）
          this.createForm = {
            name: d.hotel_spec_name || '',
            area: d.area || '',
            beds: d.beds_num || '',
            sort_order:
              typeof d.sort_order === 'number'
                ? d.sort_order
                : Number(d.sort_order || 0),
          }
        }
      } catch (e) {
        // 忽略错误，仅保留原有展示（中文注释）
      }
    },
    // 取消创建（中文注释）
    onCancelCreate() {
      // 关闭弹窗（中文注释）
      this.$refs.createSpecPopup && this.$refs.createSpecPopup.close()
    },
    // 提交创建（中文注释）
    async onSubmitCreate() {
      const hotel_id = this.getHotelId() // 获取酒店ID（中文注释）
      if (!hotel_id) {
        uni.showToast({ title: '缺少hotel_id', icon: 'none' })
        return
      }
      const name = String(this.createForm.name || '').trim() // 校验名称（中文注释）
      if (!name) {
        uni.showToast({ title: '请填写房型名称', icon: 'none' })
        return
      }
      const area = String(this.createForm.area || '').trim() // 校验面积（中文注释）
      if (!area) {
        uni.showToast({ title: '请填写面积', icon: 'none' })
        return
      }
      const beds = String(this.createForm.beds || '').trim() // 校验床量（中文注释）
      if (!beds) {
        uni.showToast({ title: '请填写床量', icon: 'none' })
        return
      }
      const sort_order = Number(this.createForm.sort_order || 0) // 读取排序（中文注释）
      if (this.creating) return // 防重入（中文注释）
      this.creating = true // 标记提交中（中文注释）
      try {
        // 根据模式选择创建或更新（中文注释）
        const payload = this.editMode
          ? {
              action: 'roomSpecUpdate',
              hotel_spec_id: this.editingSpecId,
              hotel_spec_name: name,
              area,
              beds_num: beds,
              sort_order,
            }
          : {
              action: 'roomSpecCreate',
              hotel_id,
              hotel_spec_name: name,
              area,
              beds_num: beds,
              sort_order,
            }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: payload,
        })
        if (result && result.code === 0) {
          uni.showToast({
            title: this.editMode ? '已保存' : '已新增',
            icon: 'success',
          }) // 成功提示（中文注释）
          this.$refs.createSpecPopup && this.$refs.createSpecPopup.close() // 提交成功后关闭弹窗（中文注释）
          this.fetchData() // 刷新列表（中文注释）
        } else {
          uni.showToast({
            title: (result && result.message) || '提交失败',
            icon: 'none',
          }) // 失败提示（中文注释）
        }
      } catch (e) {
        uni.showToast({ title: '网络错误', icon: 'none' }) // 网络错误提示（中文注释）
      } finally {
        this.creating = false // 恢复状态（中文注释）
      }
    },

    // 删除房型（中文注释）
    async onDeleteSpec(group) {
      // 仅进行用户确认，不做业务校验，交由后端校验（中文注释）
      const ok = await this.confirm(
        `删除房型“${group.name}”？（若存在房间将被拒绝）`
      )
      if (!ok) return
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'roomSpecDelete', hotel_spec_id: group.id },
        })
        if (result.code === 0) {
          uni.showToast({ title: '已删除', icon: 'success' })
          this.fetchData()
        } else {
          uni.showToast({ title: result.message, icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 新增房间（中文注释）
    async onCreateRoom(group) {
      const hotel_id = this.getHotelId()

      // 前端验证房间数量上限（中文注释）
      const limit = this.roomStats.roomsNumLimit
      const current = this.roomStats.currentCount
      if (limit <= 0) {
        uni.showModal({
          title: '提示',
          content: '房间数量上限未设置，请联系管理员 13318972585（微信同号）',
          showCancel: false,
        })
        return
      }
      if (current >= limit) {
        uni.showModal({
          title: '提示',
          content: `房间数量已达上限（${limit}间），如需增加请联系管理员 13318972585（微信同号）`,
          showCancel: false,
        })
        return
      }

      const roomNo = await this.prompt('请输入房号')
      if (!roomNo) return
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: {
            action: 'roomCreate',
            hotel_id,
            hotel_room_spec_id: group.id,
            room_number: roomNo,
          },
        })
        if (result.code === 0) {
          uni.showToast({ title: '已新增', icon: 'success' })
          this.fetchData()
        } else {
          uni.showToast({ title: result.message, icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },
    // 删除房间（中文注释）
    async onDeleteRoom(room) {
      const ok = await this.confirm(`删除房间 ${room.room_number}？`)
      if (!ok) return
      try {
        const { result } = await uniCloud.callFunction({
          name: 'fangtai-manage',
          data: { action: 'roomDelete', room_id: room.room_id },
        })
        if (result.code === 0) {
          uni.showToast({ title: '已删除', icon: 'success' })
          this.fetchData()
        } else {
          uni.showToast({ title: result.message, icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 轻量 confirm（中文注释）
    confirm(msg) {
      return new Promise((resolve) => {
        uni.showModal({
          title: '确认',
          content: String(msg || ''),
          success: (res) => resolve(!!res.confirm),
          fail: () => resolve(false),
        })
      })
    },
    // 轻量 prompt：使用 showModal 获取输入（中文注释）
    prompt(title, defaultValue = '') {
      return new Promise((resolve) => {
        // H5 下可使用 prompt；此处统一模拟（中文注释）
        const modal = () =>
          uni.showModal({
            title: String(title || ''),
            editable: true,
            placeholderText: String(defaultValue || ''),
            success: (res) => resolve(res.content),
            fail: () => resolve(null),
          })
        // 兼容不支持 editable 的平台（中文注释）
        try {
          modal()
        } catch (e) {
          const v =
            window && window.prompt
              ? window.prompt(String(title || ''), String(defaultValue || ''))
              : null
          resolve(v)
        }
      })
    },
  },
}
</script>

<style scoped>
/* 根元素样式（中文注释） */
.page-root {
  display: contents;
}
/* 嵌入模式容器样式（中文注释） */
.container.embedded {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.main {
  flex: 1;
  padding: 14px;
  overflow-y: auto;
}
.toolbar {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
/* 房间数量统计样式（中文注释） */
.room-stats {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #5a6c7d;
  background: #f8f9fa;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #e1e5e9;
}
.room-stats-label {
  color: #7f8c8d;
}
.room-stats-value {
  font-weight: 700;
  color: #2c3e50;
}
.room-stats-value.at-limit {
  color: #e74c3c;
}
.room-stats-separator {
  color: #bdc3c7;
}
.room-stats-limit {
  font-weight: 600;
  color: #3498db;
}
.room-stats-limit.not-set {
  color: #e74c3c;
}
.room-stats-warning {
  color: #e74c3c;
  font-size: 12px;
  margin-left: 4px;
}
/* 工具栏占位符，将右侧元素推到最右边（中文注释） */
.toolbar-spacer {
  flex: 1;
}
/* 强制按钮为自适应宽度且左对齐（中文注释） */
button.btn,
.btn {
  display: inline-flex;
  align-items: center;
  width: auto !important;
  max-width: 100%;
  box-sizing: border-box;
}
/* 兼容 uni-app H5 可能注入的 weui/uni 样式（中文注释） */
.weui-btn.btn,
.uni-button.btn {
  width: auto !important;
  display: inline-flex;
}
.btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  border: 1px solid #d5dbdb;
  background: #fff;
  color: #34495e;
}
.btn.primary {
  border-color: #3498db;
  background: #3498db;
  color: #fff;
}
.btn.danger {
  border-color: #e74c3c;
  color: #e74c3c;
}
.group {
  background: #fff;
  border: 2px dashed rgba(52, 152, 219, 0.2);
  border-radius: 10px;
  margin-bottom: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
}
.group.drag-over {
  outline: 3px dashed #3498db;
  background: rgba(52, 152, 219, 0.08);
  box-shadow: 0 0 0 4px rgba(52, 152, 219, 0.12),
    0 4px 16px rgba(52, 152, 219, 0.2);
  border-color: #3498db;
}
.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  cursor: pointer;
  transition: background-color 0.12s ease;
}
.title {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.name {
  font-size: 15px;
  font-weight: 700;
  color: #2c3e50;
}
.meta {
  font-size: 12px;
  color: #7f8c8d;
}
.actions {
  display: flex;
  gap: 8px;
}
.group-body {
  padding: 0 12px 10px;
}
.room-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
}
.room-item {
  position: relative;
  border: 2px solid #eef2f5;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 64px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: move;
  background: #fff;
}
.room-item:hover {
  border-color: #3498db;
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.15);
  transform: translateY(-2px);
}
.room-item.dragging {
  opacity: 0.6;
  transform: scale(1.08) rotate(-1deg);
  box-shadow: 0 8px 20px rgba(52, 152, 219, 0.3);
  border-color: #3498db;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  z-index: 1000;
}
.room-no {
  font-size: 13px;
  font-weight: 700;
  color: #34495e;
}
.room-status {
  font-size: 11px;
  color: #7f8c8d;
}
.room-actions {
  display: none;
}
/* 删除“×”文本样式（无圆圈，中文注释） */
.room-del-text {
  position: absolute;
  top: 4px;
  right: 6px;
  color: #e74c3c;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  user-select: none;
}
.room-del-text:hover {
  color: #c0392b;
}
/* 精致的房间删除按钮样式（中文注释） */
.room-del {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  line-height: 24px;
  padding: 0;
  text-align: center;
  border-radius: 50%;
  font-size: 14px;
  font-weight: 700;
  border: none;
  color: #e74c3c;
  background: #fff;
  box-shadow: inset 0 0 0 1px rgba(231, 76, 60, 0.4);
  transition: all 0.15s ease;
}
.room-del:hover {
  background: #e74c3c;
  color: #fff;
  box-shadow: 0 2px 8px rgba(231, 76, 60, 0.35);
  transform: scale(1.06);
}
.room-del:active {
  transform: scale(0.95);
}
.sidebar-actions {
  padding: 0 0 10px 0;
}
/* 弹窗卡片容器样式（中文注释） */
.popup-card {
  width: 520px;
  max-width: 92vw;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
  padding: 16px 16px 12px;
  box-sizing: border-box;
}
/* 弹窗标题样式（中文注释） */
.popup-title {
  font-size: 16px;
  font-weight: 700;
  text-align: center;
  color: #2c3e50;
  margin-bottom: 6px;
}
/* 弹窗主体布局（中文注释） */
.popup-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 2px;
}
/* 表单项容器（中文注释） */
.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
/* 表单标签样式（中文注释） */
.label {
  font-size: 13px;
  color: #34495e;
}
/* 表单输入框样式（中文注释） */
.input {
  height: 34px;
  line-height: 34px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  padding: 0 10px;
  font-size: 13px;
  color: #2c3e50;
  background: #fff;
  box-sizing: border-box;
}
/* 弹窗底部按钮区域（中文注释） */
.popup-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 8px;
}
/* 房型排序区域样式（中文注释） */
.spec-sort-area {
  background: #f8f9fa;
  border: 1px solid #e1e5e9;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 16px;
}
.spec-sort-title {
  font-size: 13px;
  font-weight: 600;
  color: #34495e;
  margin-bottom: 10px;
}
.spec-sort-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.spec-sort-item {
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
  border: 2px solid #d5dbdb;
  border-radius: 8px;
  cursor: move;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  position: relative;
}
.spec-sort-item:hover {
  border-color: #3498db;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.25);
  transform: translateY(-2px);
}
.spec-sort-item.dragging {
  opacity: 0.6;
  transform: scale(1.05) rotate(2deg);
  box-shadow: 0 8px 24px rgba(52, 152, 219, 0.35);
  border-color: #3498db;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  z-index: 1000;
}
.spec-sort-name {
  font-size: 13px;
  font-weight: 600;
  color: #2c3e50;
}
.spec-sort-meta {
  font-size: 11px;
  color: #7f8c8d;
}
.spec-sort-insert {
  width: 12px;
  height: 48px;
  border-radius: 6px;
  background: rgba(52, 152, 219, 0.05);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px dashed rgba(52, 152, 219, 0.3);
}
.spec-sort-insert.over {
  background: linear-gradient(
    180deg,
    rgba(52, 152, 219, 0.45) 0%,
    rgba(52, 152, 219, 0.25) 100%
  );
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.15),
    inset 0 0 8px rgba(52, 152, 219, 0.3);
  transform: scaleX(1.5);
}
</style>
