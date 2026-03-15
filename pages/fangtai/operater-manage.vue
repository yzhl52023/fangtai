<template>
  <SettingLayout currentPage="operater">
    <!-- 主要内容区域 -->
    <view class="main-content">
      <!-- 工具栏 -->
      <view class="toolbar">
        <button
          class="btn primary"
          @click="showAddModal"
          v-if="canManageOperater"
        >
          + 新增操作员
        </button>
      </view>

      <!-- 操作员列表 -->
      <view class="table-container">
        <view class="table-header">
          <view class="table-cell" style="width: 120px">账号</view>
          <view class="table-cell" style="width: 100px">姓名</view>
          <view class="table-cell" style="width: 580px">所属酒店</view>
          <view class="table-cell" style="width: 80px">状态</view>
          <view class="table-cell" style="width: 100px">授权酒店数</view>
          <view class="table-cell" style="width: 100px">功能权限数</view>
          <view class="table-cell" style="width: 160px">最后登录时间</view>
          <view class="table-cell" style="width: 260px">操作</view>
        </view>

        <view class="table-body">
          <view
            v-for="item in operaterList"
            :key="item.operater_id"
            class="table-row"
          >
            <view class="table-cell" style="width: 120px">{{
              item.account
            }}</view>
            <view class="table-cell" style="width: 100px">{{
              item.person_name || '未设置'
            }}</view>
            <view
              class="table-cell"
              style="width: 580px"
              :title="fullHotels(item)"
              >{{ shortHotels(item) }}</view
            >
            <view class="table-cell" style="width: 80px">
              <text
                :class="[
                  'status-badge',
                  item.status === '在用' ? 'status-active' : 'status-disabled',
                ]"
              >
                {{ item.status }}
              </text>
            </view>
            <view class="table-cell" style="width: 100px"
              >{{ item.authorized_hotels_count }}个</view
            >
            <view class="table-cell" style="width: 100px"
              >{{ item.authorized_functions_count }}个</view
            >
            <view class="table-cell" style="width: 160px">
              {{
                item.last_login_time
                  ? formatTime(item.last_login_time)
                  : '未登录'
              }}
            </view>
            <view class="table-cell actions" style="width: 260px">
              <button
                class="action-btn edit-btn"
                @click="showEditModal(item)"
                v-if="canManageOperater"
              >
                编辑
              </button>
              <button
                class="action-btn permission-btn"
                @click="showPermissionModal(item)"
                v-if="canAssignPermission"
              >
                分配权限
              </button>
              <button
                class="action-btn delete-btn"
                @click="deleteOperater(item)"
                v-if="canManageOperater"
              >
                删除
              </button>
            </view>
          </view>

          <!-- 空状态 -->
          <view v-if="operaterList.length === 0" class="empty-state">
            <text>暂无操作员数据</text>
          </view>
        </view>

        <!-- 分页 -->
        <view class="pagination" v-if="total > 0">
          <text class="pagination-info">共 {{ total }} 条记录</text>
          <view class="pagination-btns">
            <button
              class="pagination-btn"
              :disabled="currentPage === 1"
              @click="prevPage"
            >
              上一页
            </button>
            <text class="pagination-current"
              >{{ currentPage }} / {{ totalPages }}</text
            >
            <button
              class="pagination-btn"
              :disabled="currentPage === totalPages"
              @click="nextPage"
            >
              下一页
            </button>
          </view>
        </view>
      </view>
    </view>

    <!-- 新增/编辑操作员弹窗 -->
    <uni-popup ref="formPopup" type="center" :mask-click="false">
      <view class="popup-content">
        <view class="popup-header">
          <text class="popup-title">{{
            isEdit ? '编辑操作员' : '新增操作员'
          }}</text>
          <text class="popup-close" @click="closeFormModal">✕</text>
        </view>

        <view class="popup-body">
          <view class="form-item">
            <view class="form-label">账号 <text class="required">*</text></view>
            <input
              class="form-input"
              v-model="formData.account"
              placeholder="请输入账号"
              :disabled="isEdit"
            />
          </view>

          <view class="form-item">
            <view class="form-label"
              >密码 <text class="required" v-if="!isEdit">*</text></view
            >
            <input
              class="form-input"
              type="password"
              v-model="formData.password"
              :placeholder="isEdit ? '不修改请留空' : '请输入密码'"
            />
          </view>

          <view class="form-item">
            <view class="form-label">姓名</view>
            <input
              class="form-input"
              v-model="formData.name"
              placeholder="请输入姓名"
            />
          </view>

          <view class="form-item form-item-hotels">
            <view class="form-label"
              >所属酒店 <text class="required">*</text></view
            >
            <view class="hotel-multi-select">
              <view class="hotel-select-wrapper" @click="toggleFormHotelPanel">
                <text class="hotel-display">{{ formSelectedHotelsText }}</text>
                <text class="arrow">{{ showFormHotelPanel ? '▲' : '▼' }}</text>
              </view>
              <view v-if="showFormHotelPanel" class="hotel-panel">
                <view class="panel-header">
                  <text class="panel-title">选择所属酒店</text>
                  <text class="close-btn" @click="cancelFormHotelPanel">✕</text>
                </view>
                <view class="panel-content">
                  <uni-data-checkbox
                    v-model="tempFormHotelIds"
                    :localdata="hotelSelectData"
                    multiple
                    mode="tag"
                  />
                </view>
                <view class="panel-footer">
                  <button
                    class="panel-btn cancel-btn"
                    @click="clearFormHotelPanel"
                  >
                    清空
                  </button>
                  <button class="panel-btn" @click="selectAllFormHotelPanel">
                    全选
                  </button>
                  <button
                    class="panel-btn confirm-btn"
                    @click="confirmFormHotelPanel"
                  >
                    确定
                  </button>
                </view>
              </view>
            </view>
          </view>

          <view class="form-item">
            <view class="form-label">状态</view>
            <!-- #ifdef H5 -->
            <select
              class="picker-select"
              :value="formData.status"
              @change="onStatusChangeNative"
            >
              <option
                v-for="(item, index) in statusOptions"
                :key="index"
                :value="item"
              >
                {{ item }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              mode="selector"
              :range="statusOptions"
              :value="selectedStatusIndex"
              @change="onStatusChange"
            >
              <view class="form-picker">
                {{ formData.status || '在用' }}
              </view>
            </picker>
            <!-- #endif -->
          </view>
        </view>

        <view class="popup-footer">
          <button class="popup-btn cancel-btn" @click="closeFormModal">
            取消
          </button>
          <button class="popup-btn confirm-btn" @click="saveOperater">
            确定
          </button>
        </view>
      </view>
    </uni-popup>

    <!-- 权限分配弹窗 -->
    <uni-popup ref="permissionPopup" type="center" :mask-click="false">
      <view class="popup-content permission-popup">
        <view class="popup-header">
          <text class="popup-title"
            >分配权限 -
            {{
              currentOperater.person_name ||
              currentOperater.name ||
              currentOperater.account
            }}</text
          >
          <text class="popup-close" @click="closePermissionModal">✕</text>
        </view>

        <view class="popup-body">
          <!-- 酒店访问权限 -->
          <view class="permission-section">
            <view class="section-title">酒店访问权限</view>
            <view class="checkbox-group">
              <!-- 采用逐项勾选的方式来可靠地展示已选状态（中文注释） -->
              <checkbox-group>
                <label
                  v-for="hotel in hotelOptions"
                  :key="hotel.hotel_id"
                  class="checkbox-item"
                >
                  <!-- 根据 selectedHotels 包含关系控制勾选态，并在点击时切换（中文注释） -->
                  <checkbox
                    :value="hotel.hotel_id"
                    :checked="selectedHotels.includes(String(hotel.hotel_id))"
                    @click="toggleHotel(String(hotel.hotel_id))"
                  />
                  <text>{{ hotel.name }}</text>
                </label>
              </checkbox-group>
            </view>
          </view>

          <!-- 功能权限（Tab 切换：PC功能权限 / 手机端权限） -->
          <view class="permission-section">
            <view class="permission-tabs">
              <view
                class="permission-tab"
                :class="{ active: permissionTab === 'pc' }"
                @click="permissionTab = 'pc'"
              >
                PC功能权限
              </view>
              <view
                class="permission-tab"
                :class="{ active: permissionTab === 'mobile' }"
                @click="permissionTab = 'mobile'"
              >
                手机端权限
              </view>
            </view>

            <!-- PC功能权限内容 -->
            <view class="resource-tree" v-show="permissionTab === 'pc'">
              <view
                v-for="resource in pcPageResources"
                :key="resource.resource_id"
                class="resource-group"
              >
                <label
                  class="checkbox-item parent-item"
                  :class="{
                    partial:
                      isGroupResource(resource, 'pc') &&
                      areSomeChildrenSelected(resource, 'pc') &&
                      !areAllChildrenSelected(resource, 'pc'),
                  }"
                  @click.stop="
                    isGroupResource(resource, 'pc')
                      ? toggleParentResource(resource, 'pc')
                      : toggleResource(String(resource.resource_id))
                  "
                >
                  <checkbox
                    :value="resource.resource_id"
                    :checked="
                      selectedResources.includes(String(resource.resource_id))
                    "
                  />
                  <text class="resource-name">{{
                    resource.resource_name
                  }}</text>
                </label>

                <view
                  v-for="child in getChildResources(resource.resource_id, 'pc')"
                  :key="child.resource_id"
                  class="child-item"
                >
                  <label
                    class="checkbox-item"
                    @click.stop="
                      toggleChildResource(resource, String(child.resource_id))
                    "
                  >
                    <checkbox
                      :value="child.resource_id"
                      :checked="
                        selectedResources.includes(String(child.resource_id))
                      "
                    />
                    <text class="resource-name">{{ child.resource_name }}</text>
                  </label>
                </view>
              </view>
              <view
                v-if="pcPageResources.length === 0"
                class="empty-permission"
              >
                <text>暂无PC功能权限配置</text>
              </view>
            </view>

            <!-- 手机端权限内容 -->
            <view class="resource-tree" v-show="permissionTab === 'mobile'">
              <view
                v-for="resource in mobilePageResources"
                :key="resource.resource_id"
                class="resource-group"
              >
                <label
                  class="checkbox-item parent-item"
                  :class="{
                    partial:
                      isGroupResource(resource, 'mobile') &&
                      areSomeChildrenSelected(resource, 'mobile') &&
                      !areAllChildrenSelected(resource, 'mobile'),
                  }"
                  @click.stop="
                    isGroupResource(resource, 'mobile')
                      ? toggleParentResource(resource, 'mobile')
                      : toggleResource(String(resource.resource_id))
                  "
                >
                  <checkbox
                    :value="resource.resource_id"
                    :checked="
                      selectedResources.includes(String(resource.resource_id))
                    "
                  />
                  <text class="resource-name">{{
                    resource.resource_name
                  }}</text>
                </label>

                <view
                  v-for="child in getChildResources(
                    resource.resource_id,
                    'mobile'
                  )"
                  :key="child.resource_id"
                  class="child-item"
                >
                  <label
                    class="checkbox-item"
                    @click.stop="
                      toggleChildResource(resource, String(child.resource_id))
                    "
                  >
                    <checkbox
                      :value="child.resource_id"
                      :checked="
                        selectedResources.includes(String(child.resource_id))
                      "
                    />
                    <text class="resource-name">{{ child.resource_name }}</text>
                  </label>
                </view>
              </view>
              <view
                v-if="mobilePageResources.length === 0"
                class="empty-permission"
              >
                <text>暂无手机端权限配置</text>
              </view>
            </view>
          </view>
        </view>

        <view class="popup-footer">
          <button class="popup-btn cancel-btn" @click="closePermissionModal">
            取消
          </button>
          <button class="popup-btn confirm-btn" @click="savePermissions">
            保存权限
          </button>
        </view>
      </view>
    </uni-popup>
  </SettingLayout>
</template>

<script>
import SettingLayout from './components/SettingLayout.vue'
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'

export default {
  components: {
    SettingLayout,
    uniPopup,
  },

  data() {
    return {
      operaterInfo: {},
      hotelInfo: {},
      groupInfo: {},
      operaterList: [],
      hotelOptions: [],
      hotelSelectData: [], // 用于多选组件的数据格式（中文注释）
      statusOptions: ['在用', '禁用'],

      // 分页相关（中文注释）
      currentPage: 1,
      pageSize: 15,
      total: 0,

      // 表单数据
      isEdit: false,
      formData: {
        operater_id: '',
        account: '',
        password: '',
        name: '',
        hotel_id: '',
        status: '在用',
      },
      selectedHotelIndex: 0,
      selectedStatusIndex: 0,

      // 表单中酒店多选相关（中文注释）
      formSelectedHotelIds: [], // 表单当前选中的酒店ID数组
      tempFormHotelIds: [], // 临时选择的酒店ID数组
      showFormHotelPanel: false, // 是否显示酒店选择面板

      // 权限相关
      currentOperater: {},
      allResources: [],
      selectedHotels: [],
      selectedResources: [],
      permissionTab: 'pc', // 权限Tab切换：pc / mobile（中文注释）
      // 资源映射（中文注释）
      resourceIdToCode: {}, // 根据 resource_id 获取 resource_code（中文注释）
      resourceIdToName: {}, // 根据 resource_id 获取 resource_name（中文注释）
      // 校验相关（中文注释）
      validating: false, // 是否正在校验（中文注释）
      lastValidateResult: null, // 上次校验结果摘要（中文注释）

      // 权限控制
      canManageOperater: false,
      canAssignPermission: false,
    }
  },

  computed: {
    selectedHotelName() {
      if (this.formData.hotel_id && this.hotelOptions.length > 0) {
        const hotel = this.hotelOptions.find(
          (h) => h.hotel_id === this.formData.hotel_id
        )
        return hotel ? hotel.name : ''
      }
      return ''
    },

    // 表单中已选酒店的显示文本（中文注释）
    formSelectedHotelsText() {
      if (
        !this.formSelectedHotelIds ||
        this.formSelectedHotelIds.length === 0
      ) {
        return '请选择酒店'
      }
      const hotelMap = {}
      this.hotelOptions.forEach((h) => {
        hotelMap[h.hotel_id] = h.name
      })
      const names = this.formSelectedHotelIds.map((id) => hotelMap[id] || id)
      return names.length <= 2 ? names.join('、') : `已选${names.length}个酒店`
    },

    // 总页数（中文注释）
    totalPages() {
      return Math.ceil(this.total / this.pageSize) || 1
    },

    // 页面级权限资源（父级）- 保留兼容（中文注释）
    pageResources() {
      return this.allResources.filter(
        (r) => r.resource_type === 'page' && !r.parent_id
      )
    },

    // PC端页面级权限资源（platform 为空或 'pc' 的，兜底为 pc）（中文注释）
    pcPageResources() {
      return this.allResources.filter(
        (r) =>
          r.resource_type === 'page' &&
          !r.parent_id &&
          (!r.platform || r.platform === 'pc')
      )
    },

    // 手机端页面级权限资源（parent_id === 'MP000' 的页面，即手机端根节点的直接子节点）（中文注释）
    mobilePageResources() {
      return this.allResources.filter(
        (r) =>
          r.resource_type === 'page' &&
          r.parent_id === 'MP000' &&
          r.platform === 'mobile'
      )
    },
  },

  onLoad() {
    this.checkLoginStatus()
    this.loadData()
    // 页面权限守卫：操作员管理 A004（resource_code: operater_manage 或 resource_id: A004）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js') // 动态引入（中文注释）
      guardPage('A004') // 校验页面权限（使用 resource_id A004）（中文注释）
    } catch (e) {
      console.warn('[page-guard] A004 failed or not loaded:', e)
    }
  },

  methods: {
    // 是否为分组资源（存在子节点）（中文注释）
    isGroupResource(resource, platform) {
      return this.getChildResources(resource.resource_id, platform).length > 0
    },

    // 子节点是否全部选中（中文注释）
    areAllChildrenSelected(resource, platform) {
      const children = this.getChildResources(resource.resource_id, platform)
      if (!children || children.length === 0) return false
      return children.every((c) =>
        this.selectedResources.includes(String(c.resource_id))
      )
    },

    // 子节点是否部分选中（中文注释）
    areSomeChildrenSelected(resource, platform) {
      const children = this.getChildResources(resource.resource_id, platform)
      if (!children || children.length === 0) return false
      return children.some((c) =>
        this.selectedResources.includes(String(c.resource_id))
      )
    },

    // 切换父级资源（有子节点：全选/全不选；无子节点：当作功能权限本身）（中文注释）
    toggleParentResource(resource, platform) {
      const parentId = String(resource.resource_id)
      const isSelected = this.selectedResources.includes(parentId)

      if (isSelected) {
        // 取消父级：同时取消所有子项
        const children = this.getChildResources(resource.resource_id, platform)
        const childIds = children.map((c) => String(c.resource_id))
        this.selectedResources = this.selectedResources.filter(
          (id) => id !== parentId && !childIds.includes(id)
        )
      } else {
        // 勾选父级
        this.selectedResources = [...this.selectedResources, parentId]
      }
    },

    // 子节点切换后，父级勾选态由 areAllChildrenSelected/areSomeChildrenSelected 计算得出（中文注释）
    // 切换子项：勾选子项时自动勾选父级（中文注释）
    toggleChildResource(parent, childId) {
      const parentId = String(parent.resource_id)
      const isChildSelected = this.selectedResources.includes(childId)

      if (isChildSelected) {
        // 取消子项
        this.selectedResources = this.selectedResources.filter(
          (id) => id !== childId
        )
      } else {
        // 勾选子项：同时确保父级被勾选
        const newSelected = [...this.selectedResources, childId]
        if (!newSelected.includes(parentId)) {
          newSelected.push(parentId)
        }
        this.selectedResources = newSelected
      }
    },
    // 拼接完整酒店名（中文注释）
    fullHotels(row) {
      const name = row.hotel_name || ''
      return String(name)
    },
    // 显示截断酒店名，超过3个用省略（中文注释）
    shortHotels(row) {
      const name = String(row.hotel_name || '')
      if (!name) return ''
      const arr = name.split('、')
      if (arr.length <= 3) return name
      return arr.slice(0, 3).join('、') + '…'
    },
    // 检查登录状态
    checkLoginStatus() {
      const operaterInfo = uni.getStorageSync('fangtai_operater')
      const hotelInfo = uni.getStorageSync('fangtai_hotel')

      if (!operaterInfo || !hotelInfo) {
        uni.redirectTo({
          url: '/pages/fangtai/login',
        })
        return false
      }

      this.operaterInfo = operaterInfo
      this.hotelInfo = hotelInfo

      // 简化权限：只要能进入页面（P008）就能进行所有操作（中文注释）
      // 集团管理员或有页面权限就能操作（中文注释）
      this.canManageOperater = true // 能进页面就能增删改操作员（中文注释）
      this.canAssignPermission = true // 能进页面就能分配权限（中文注释）

      return true
    },

    // 加载数据
    async loadData() {
      await this.loadHotels()
      await this.loadOperaterList()
      await this.loadAllResources()
    },

    // 加载酒店列表（中文注释）
    async loadHotels() {
      try {
        const hotels = uni.getStorageSync('fangtai_hotels')
        if (hotels && hotels.length > 0) {
          this.hotelOptions = hotels
          // 同时构建用于多选组件的数据格式（中文注释）
          this.hotelSelectData = hotels.map((h) => ({
            value: h.hotel_id,
            text: h.name,
          }))
          console.log('[操作员管理] 加载酒店列表:', this.hotelSelectData)
        }
      } catch (e) {
        console.error('加载酒店列表失败:', e)
      }
    },

    // 加载操作员列表（支持分页，中文注释）
    async loadOperaterList() {
      try {
        uni.showLoading({ title: '加载中...' })

        const res = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: 'getOperaterList',
            data: {
              group_id: this.operaterInfo.group_id,
              page: this.currentPage,
              pageSize: this.pageSize,
            },
          },
        })

        uni.hideLoading()

        if (res.result.code === 0) {
          this.operaterList = res.result.data.list || []
          this.total = res.result.data.total || this.operaterList.length
        } else {
          uni.showToast({
            title: res.result.message || '加载失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('加载操作员列表失败:', e)
        uni.showToast({
          title: '加载失败',
          icon: 'none',
        })
      }
    },

    // 加载所有权限资源
    async loadAllResources() {
      try {
        // 先确保“门锁管理”相关权限资源已创建（幂等）（中文注释）
        try {
          await uniCloud.callFunction({
            name: 'operater-manage', // 统一到 operater-manage（中文注释）
            data: { action: 'ensureLockResources' }, // 初始化门锁权限资源（中文注释）
          })
        } catch (initErr) {
          console.warn('ensureLockResources 初始化失败或无变更:', initErr)
        }
        // 再确保“清扫模块”权限资源已创建（幂等）：调用 clean-permission-init（中文注释）
        try {
          await uniCloud.callFunction({
            name: 'clean-permission-init', // 清扫权限初始化云函数（中文注释）
            data: {}, // 无需参数（中文注释）
          })
        } catch (cleanInitErr) {
          console.warn(
            'clean-permission-init 初始化失败或无变更:',
            cleanInitErr
          ) // 仅告警不阻断（中文注释）
        }
        const res = await uniCloud.callFunction({
          name: 'operater-manage', // 统一到 operater-manage（中文注释）
          data: { action: 'getAllResources' },
        })

        if (res.result.code === 0) {
          this.allResources = res.result.data
          // 构建资源ID到编码/名称的映射，便于后续校验（中文注释）
          const id2code = {} // 临时映射（中文注释）
          const id2name = {} // 临时映射（中文注释）
          ;(this.allResources || []).forEach((r) => {
            // 遍历资源（中文注释）
            id2code[String(r.resource_id)] = r.resource_code || ''
            id2name[String(r.resource_id)] = r.resource_name || ''
          })
          this.resourceIdToCode = id2code // 赋值（中文注释）
          this.resourceIdToName = id2name // 赋值（中文注释）
        }
      } catch (e) {
        console.error('加载权限资源失败:', e)
      }
    },

    // 获取子权限资源（支持按平台过滤，中文注释）
    getChildResources(parent_id, platform) {
      return this.allResources.filter((r) => {
        if (r.parent_id !== parent_id) return false
        // 如果指定了平台，则过滤
        if (platform === 'pc') {
          return !r.platform || r.platform === 'pc'
        } else if (platform === 'mobile') {
          return r.platform === 'mobile'
        }
        return true
      })
    },

    // 显示新增弹窗（中文注释）
    showAddModal() {
      this.isEdit = false
      this.formData = {
        operater_id: '',
        account: '',
        password: '',
        name: '',
        hotel_id: '',
        status: '在用',
      }
      this.selectedHotelIndex = 0
      this.selectedStatusIndex = 0
      // 初始化酒店多选（中文注释）
      this.formSelectedHotelIds = []
      this.tempFormHotelIds = []
      this.showFormHotelPanel = false
      this.$refs.formPopup.open()
    },

    // 显示编辑弹窗（中文注释）
    showEditModal(item) {
      this.isEdit = true
      this.formData = {
        operater_id: item.operater_id,
        account: item.account,
        password: '',
        name: item.name || item.person_name || '',
        hotel_id: item.hotel_id,
        status: item.status,
      }

      // 设置选择器索引
      this.selectedHotelIndex = this.hotelOptions.findIndex(
        (h) => h.hotel_id === item.hotel_id
      )
      this.selectedStatusIndex = this.statusOptions.indexOf(item.status)

      // 初始化酒店多选：解析逗号分隔的酒店ID（中文注释）
      if (item.hotel_id) {
        this.formSelectedHotelIds = item.hotel_id.includes(',')
          ? item.hotel_id
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean)
          : [item.hotel_id]
      } else {
        this.formSelectedHotelIds = []
      }
      this.tempFormHotelIds = []
      this.showFormHotelPanel = false

      this.$refs.formPopup.open()
    },

    // 关闭表单弹窗
    closeFormModal() {
      this.$refs.formPopup.close()
    },

    // 表单中酒店多选面板交互方法（中文注释）
    toggleFormHotelPanel() {
      this.showFormHotelPanel = !this.showFormHotelPanel
      if (this.showFormHotelPanel) {
        this.tempFormHotelIds = [...this.formSelectedHotelIds]
      }
    },
    cancelFormHotelPanel() {
      this.showFormHotelPanel = false
    },
    clearFormHotelPanel() {
      this.tempFormHotelIds = []
    },
    selectAllFormHotelPanel() {
      this.tempFormHotelIds = this.hotelSelectData.map((h) => h.value)
    },
    confirmFormHotelPanel() {
      this.formSelectedHotelIds = [...this.tempFormHotelIds]
      this.showFormHotelPanel = false
    },

    // 酒店选择change（旧版单选，保留以防万一）
    onHotelChange(e) {
      const index = e.detail.value
      this.selectedHotelIndex = index
      this.formData.hotel_id = this.hotelOptions[index].hotel_id
    },

    // 状态选择change
    onStatusChange(e) {
      const index = e.detail.value
      this.selectedStatusIndex = index
      this.formData.status = this.statusOptions[index]
    },
    // #ifdef H5
    // H5 平台状态选择change（中文注释）
    onStatusChangeNative(e) {
      const val = e.target.value
      this.formData.status = val || '在用'
      this.selectedStatusIndex = this.statusOptions.indexOf(
        this.formData.status
      )
    },
    // #endif

    // 保存操作员（中文注释）
    async saveOperater() {
      // 验证
      if (!this.formData.account) {
        uni.showToast({ title: '请输入账号', icon: 'none' })
        return
      }
      if (!this.isEdit && !this.formData.password) {
        uni.showToast({ title: '请输入密码', icon: 'none' })
        return
      }
      if (
        !this.formSelectedHotelIds ||
        this.formSelectedHotelIds.length === 0
      ) {
        uni.showToast({ title: '请选择所属酒店', icon: 'none' })
        return
      }

      try {
        uni.showLoading({ title: '保存中...' })

        // 将选中的酒店ID数组转换为逗号分隔的字符串（中文注释）
        const hotelIdString = this.formSelectedHotelIds.join(',')

        const action = this.isEdit ? 'updateOperater' : 'addOperater'
        const data = {
          ...this.formData,
          hotel_id: hotelIdString, // 使用逗号分隔的酒店ID字符串
          group_id: this.operaterInfo.group_id,
          admin_id: this.operaterInfo.operater_id,
        }

        // 如果是编辑且密码为空，则不传密码字段
        if (this.isEdit && !data.password) {
          delete data.password
        }

        const res = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: action,
            data: data,
          },
        })

        // 如果操作员保存成功，同步更新酒店权限表（中文注释）
        if (res.result.code === 0 && this.isEdit) {
          await this.syncHotelPermissions(
            this.formData.operater_id,
            this.formSelectedHotelIds
          )
        }

        uni.hideLoading()

        if (res.result.code === 0) {
          uni.showToast({
            title: this.isEdit ? '修改成功' : '添加成功',
            icon: 'success',
          })
          this.closeFormModal()
          this.loadOperaterList()
        } else {
          uni.showToast({
            title: res.result.message || '保存失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('保存操作员失败:', e)
        uni.showToast({
          title: '保存失败',
          icon: 'none',
        })
      }
    },

    // 同步酒店权限（编辑操作员时调用，中文注释）
    async syncHotelPermissions(operater_id, hotelIds) {
      try {
        await uniCloud.callFunction({
          name: 'operater-manage', // 统一到 operater-manage（中文注释）
          data: {
            action: 'setHotelPermission',
            data: {
              operater_id: operater_id,
              hotel_ids: hotelIds,
              admin_id: this.operaterInfo.operater_id,
            },
          },
        })
      } catch (e) {
        console.error('同步酒店权限失败:', e)
      }
    },

    // 删除操作员
    async deleteOperater(item) {
      const confirmed = await new Promise((resolve) => {
        uni.showModal({
          title: '确认删除',
          content: `确定要删除操作员"${item.account}"吗？删除后将无法恢复。`,
          success: (res) => resolve(res.confirm),
        })
      })

      if (!confirmed) return

      try {
        uni.showLoading({ title: '删除中...' })

        const res = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: 'deleteOperater',
            data: {
              operater_id: item.operater_id,
              admin_id: this.operaterInfo.operater_id,
            },
          },
        })

        uni.hideLoading()

        if (res.result.code === 0) {
          uni.showToast({
            title: '删除成功',
            icon: 'success',
          })
          this.loadOperaterList()
        } else {
          uni.showToast({
            title: res.result.message || '删除失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('删除操作员失败:', e)
        uni.showToast({
          title: '删除失败',
          icon: 'none',
        })
      }
    },

    // 显示权限分配弹窗（中文注释）
    async showPermissionModal(item) {
      this.currentOperater = item
      console.log('[权限分配] 打开权限弹窗，操作员:', item)

      // 加载该操作员的权限
      try {
        uni.showLoading({ title: '加载权限中...' })

        const res = await uniCloud.callFunction({
          name: 'operater-manage', // 统一到 operater-manage（中文注释）
          data: {
            action: 'getOperaterPermissions',
            data: { operater_id: item.operater_id },
          },
        })

        console.log('[权限分配] 云函数返回结果:', res.result)
        uni.hideLoading()

        if (res.result.code === 0) {
          // 统一为字符串数组，避免类型不一致（中文注释）
          this.selectedHotels =
            res.result.data.hotels === 'all'
              ? this.hotelOptions.map((h) => String(h.hotel_id))
              : (res.result.data.hotels || []).map((id) => String(id))
          this.selectedResources =
            res.result.data.resources === 'all'
              ? this.allResources.map((r) => String(r.resource_id))
              : (res.result.data.resources || []).map((id) => String(id))

          console.log(
            '[权限分配] 已选酒店(标准化为字符串):',
            this.selectedHotels
          )
          console.log('[权限分配] 已选功能权限:', this.selectedResources)
          console.log('[权限分配] 所有可用酒店:', this.hotelOptions)
          console.log('[权限分配] 所有可用功能:', this.allResources)

          // 等待视图更新后再打开弹窗，确保勾选态已渲染（中文注释）
          this.$nextTick(() => this.$refs.permissionPopup.open())
        } else {
          uni.showToast({
            title: res.result.message || '加载权限失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('[权限分配] 加载权限失败:', e)
        uni.showToast({
          title: '加载权限失败',
          icon: 'none',
        })
      }
    },

    // 关闭权限弹窗
    closePermissionModal() {
      this.$refs.permissionPopup.close()
    },

    // 切换酒店权限（中文注释）
    toggleHotel(hotel_id) {
      // 保留旧方法备用（中文注释）
      const index = this.selectedHotels.indexOf(hotel_id)
      if (index > -1) this.selectedHotels.splice(index, 1)
      else this.selectedHotels.push(hotel_id)
      console.log(
        '[权限分配] toggleHotel 手动切换:',
        hotel_id,
        '=>',
        this.selectedHotels
      )
    },

    // 采用 checkbox-group 的变更回调，数据源以 v-model 为准（中文注释）
    onHotelsChange(e) {
      const values =
        (e && e.detail && e.detail.value) || this.selectedHotels || []
      // 强制转字符串，去重（中文注释）
      const normalized = Array.isArray(values)
        ? values.map((v) => String(v))
        : []
      this.selectedHotels = Array.from(new Set(normalized))
      console.log(
        '[权限分配] onHotelsChange 当前选中的酒店:',
        this.selectedHotels
      )
    },

    // 切换功能权限（中文注释）
    toggleResource(resource_id) {
      console.log('[权限分配] toggleResource 被调用，resource_id:', resource_id)
      console.log('[权限分配] 当前 selectedResources:', this.selectedResources)

      const index = this.selectedResources.indexOf(resource_id)
      console.log('[权限分配] indexOf 结果:', index)

      if (index > -1) {
        this.selectedResources.splice(index, 1)
        console.log('[权限分配] ✅ 取消选择功能:', resource_id)
        console.log('[权限分配] 当前已选数量:', this.selectedResources.length)
      } else {
        this.selectedResources.push(resource_id)
        console.log('[权限分配] ✅ 选择功能:', resource_id)
        console.log('[权限分配] 当前已选数量:', this.selectedResources.length)
      }
    },

    // 保存权限（中文注释）
    async savePermissions() {
      console.log('[权限分配] ========== 开始保存权限 ==========')
      console.log('[权限分配] 操作员ID:', this.currentOperater.operater_id)
      console.log('[权限分配] 当前选中的酒店:', this.selectedHotels)
      console.log('[权限分配] 当前选中的功能权限:', this.selectedResources)

      try {
        uni.showLoading({ title: '正在保存权限...' })

        // === 第1步：保存酒店权限 ===（中文注释）
        console.log('[权限分配] 准备保存酒店权限，参数:', {
          operater_id: this.currentOperater.operater_id,
          hotel_ids: this.selectedHotels,
          admin_id: this.operaterInfo.operater_id,
          hotel_id:
            (this.hotelInfo &&
              (this.hotelInfo.hotel_id ||
                this.hotelInfo._id ||
                this.hotelInfo.id)) ||
            '', // 当前酒店ID（用于日志，中文注释）
        })

        // 校验必填项（中文注释）
        if (!this.selectedHotels || this.selectedHotels.length === 0) {
          console.warn('[权限分配] 警告：未选择任何酒店，中断保存。')
          uni.hideLoading()
          uni.showToast({
            title: '请至少选择一个酒店',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        if (!this.selectedResources || this.selectedResources.length === 0) {
          console.warn('[权限分配] 警告：未选择任何功能权限，中断保存。')
          uni.hideLoading()
          uni.showToast({
            title: '请至少选择一个功能权限',
            icon: 'none',
            duration: 2000,
          })
          return
        }

        // 调用酒店权限保存（中文注释）
        // 读取当前酒店ID：优先取缓存，避免本页数据未刷新导致旧值（中文注释）
        const cachedHotel =
          uni.getStorageSync('fangtai_hotel') || this.hotelInfo || {}
        const currentHotelId =
          cachedHotel.hotel_id || cachedHotel._id || cachedHotel.id || ''

        const hotelRes = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: 'setHotelPermission',
            data: {
              operater_id: this.currentOperater.operater_id,
              hotel_ids: this.selectedHotels,
              admin_id: this.operaterInfo.operater_id,
              hotel_id: currentHotelId, // 传入当前酒店ID，便于后端记录日志所属酒店（中文注释）
            },
          },
        })

        console.log('[权限分配] 酒店权限保存结果:', hotelRes.result)

        // 检查酒店权限保存结果（中文注释）
        if (hotelRes.result.code !== 0) {
          uni.hideLoading()
          const errMsg = hotelRes.result.message || '保存酒店权限失败'
          console.error('[权限分配] 酒店权限保存失败:', errMsg)
          uni.showModal({
            title: '保存失败',
            content: errMsg,
            showCancel: false,
          })
          return
        }

        // === 第2步：保存功能权限（自动补全父级）===（中文注释）
        // 构建资源映射（中文注释）
        const allById = {}
        ;(this.allResources || []).forEach((r) => {
          allById[String(r.resource_id)] = r
        })

        // 补全父级资源（中文注释）
        const selectedSet = new Set(
          (this.selectedResources || []).map((x) => String(x))
        )
        const toAddParents = []
        selectedSet.forEach((id) => {
          const r = allById[String(id)]
          const pid = r && r.parent_id ? String(r.parent_id) : ''
          if (pid && !selectedSet.has(pid)) {
            toAddParents.push(pid)
          }
        })
        const finalResourceIds = Array.from(
          new Set([...selectedSet, ...toAddParents])
        )

        console.log('[权限分配] 功能权限补全前:', this.selectedResources)
        console.log('[权限分配] 自动补充的父级资源:', toAddParents)
        console.log('[权限分配] 功能权限补全后:', finalResourceIds)

        // 调用功能权限保存（中文注释）
        const funcRes = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: 'setFunctionPermission',
            data: {
              operater_id: this.currentOperater.operater_id,
              resource_ids: finalResourceIds,
              admin_id: this.operaterInfo.operater_id,
              hotel_id: currentHotelId, // 传入当前酒店ID，便于后端记录日志所属酒店（中文注释）
            },
          },
        })

        console.log('[权限分配] 功能权限保存结果:', funcRes.result)

        // 检查功能权限保存结果（中文注释）
        if (funcRes.result.code !== 0) {
          uni.hideLoading()
          const errMsg = funcRes.result.message || '保存功能权限失败'
          console.error('[权限分配] 功能权限保存失败:', errMsg)
          uni.showModal({
            title: '保存失败',
            content: errMsg,
            showCancel: false,
          })
          return
        }

        // === 第3步：验证保存结果 ===（中文注释）
        console.log('[权限分配-验证] 保存成功，开始读取验证...')
        await new Promise((resolve) => setTimeout(resolve, 300)) // 等待300ms让数据库写入完成（中文注释）

        const verifyRes = await uniCloud.callFunction({
          name: 'operater-manage',
          data: {
            action: 'getOperaterPermissions',
            data: { operater_id: this.currentOperater.operater_id },
          },
        })

        console.log('[权限分配-验证] 读取结果:', verifyRes.result)

        if (verifyRes.result && verifyRes.result.code === 0) {
          const allResourceIds = this.allResources.map((r) =>
            String(r.resource_id)
          )
          const actualHotelsArr =
            verifyRes.result.data.hotels === 'all'
              ? this.hotelOptions.map((h) => String(h.hotel_id))
              : (verifyRes.result.data.hotels || []).map((id) => String(id))
          const actualResourcesArr =
            verifyRes.result.data.resources === 'all'
              ? allResourceIds
              : (verifyRes.result.data.resources || []).map((id) => String(id))

          const actualHotels = new Set(actualHotelsArr)
          const actualResources = new Set(actualResourcesArr)
          const expectedHotels = new Set(
            (this.selectedHotels || []).map((id) => String(id))
          )
          const expectedResources = new Set(finalResourceIds) // 使用补全后的资源进行对比（中文注释）

          const missingHotels = [...expectedHotels].filter(
            (id) => !actualHotels.has(id)
          )
          const missingResources = [...expectedResources].filter(
            (id) => !actualResources.has(id)
          )

          console.log('[权限分配-验证] 期望酒店:', [...expectedHotels])
          console.log('[权限分配-验证] 实际酒店:', [...actualHotels])
          console.log('[权限分配-验证] 缺失酒店:', missingHotels)
          console.log('[权限分配-验证] 期望功能权限:', [...expectedResources])
          console.log('[权限分配-验证] 实际功能权限:', [...actualResources])
          console.log('[权限分配-验证] 缺失功能权限:', missingResources)

          if (missingHotels.length > 0 || missingResources.length > 0) {
            console.error('[权限分配-验证] 警告：保存后数据不完整！')
            console.error('[权限分配-验证] 缺失酒店数:', missingHotels.length)
            console.error(
              '[权限分配-验证] 缺失功能数:',
              missingResources.length
            )
          } else {
            console.log('[权限分配-验证] ✅ 验证通过：所有权限已正确保存')
          }
        }

        // === 第4步：刷新本地缓存（如果是当前操作员） ===（中文注释）
        if (
          this.currentOperater &&
          this.operaterInfo &&
          this.currentOperater.operater_id === this.operaterInfo.operater_id
        ) {
          try {
            const resourcesObjs = finalResourceIds.map((id) => {
              const r = allById[id] || { resource_id: id }
              return {
                resource_id: String(id),
                resource_code: r.resource_code || '',
                resource_name: r.resource_name || '',
              }
            })
            const normalized = {
              resource_ids: finalResourceIds,
              resources: resourcesObjs,
            }
            uni.setStorageSync('fangtai_permissions', normalized)
            console.log('[权限分配] ✅ 已刷新本地权限缓存:', normalized)
          } catch (e) {
            console.warn('[权限分配] 刷新本地权限缓存失败:', e)
          }
        }

        // === 第5步：显示成功提示并关闭弹窗 ===（中文注释）
        uni.hideLoading()

        // 使用模态框显示成功，更明显（中文注释）
        uni.showModal({
          title: '保存成功',
          content: `已为操作员"${
            this.currentOperater.name || this.currentOperater.account
          }"分配权限：\n酒店：${this.selectedHotels.length}个\n功能：${
            finalResourceIds.length
          }个`,
          showCancel: false,
          confirmText: '知道了',
          success: () => {
            console.log('[权限分配] ========== 权限保存流程完成 ==========')
            this.closePermissionModal()
            this.loadOperaterList() // 刷新列表（中文注释）
          },
        })
      } catch (e) {
        uni.hideLoading()
        console.error('[权限分配] 保存权限异常:', e)
        uni.showModal({
          title: '保存失败',
          content: e.message || '网络异常，请重试',
          showCancel: false,
        })
      }
    },

    // 一键校验权限（逐项对后端进行 checkPermission 验证，中文注释）
    async validatePermissions() {
      // 打印调试信息（中文注释）
      console.log(
        '[权限分配] 开始校验权限: operater=',
        this.currentOperater && this.currentOperater.operater_id
      )
      // 基础校验：必须选择至少一个酒店和一个功能（中文注释）
      if (!this.selectedHotels || this.selectedHotels.length === 0) {
        uni.showToast({ title: '请至少选择一个酒店', icon: 'none' })
        return
      }
      if (!this.selectedResources || this.selectedResources.length === 0) {
        uni.showToast({ title: '请至少选择一个功能/页面', icon: 'none' })
        return
      }
      if (!this.currentOperater || !this.currentOperater.operater_id) {
        uni.showToast({ title: '缺少操作员信息', icon: 'none' })
        return
      }
      // 进入忙碌态（中文注释）
      this.validating = true
      uni.showLoading({ title: '校验中...' })
      try {
        // 组合待校验的条目：按酒店×资源展开（中文注释）
        const hotels = Array.from(
          new Set((this.selectedHotels || []).map((h) => String(h)))
        ) // 去重酒店（中文注释）
        const resources = Array.from(
          new Set((this.selectedResources || []).map((r) => String(r)))
        ) // 去重资源（中文注释）
        // 将 resource_id 映射到 resource_code，若不存在则跳过（中文注释）
        const pairs = [] // 待请求的 (hotel_id, resource_code, resource_id) 三元组（中文注释）
        resources.forEach((rid) => {
          const code = this.resourceIdToCode[String(rid)] || ''
          if (!code) return // 没有编码则跳过该项（中文注释）
          hotels.forEach((hid) => {
            pairs.push({
              hotel_id: String(hid),
              resource_id: String(rid),
              resource_code: String(code),
            })
          })
        })
        // 顺序执行以避免后端并发过高（中文注释）
        const failed = [] // 失败项集合（中文注释）
        for (let i = 0; i < pairs.length; i++) {
          // 遍历请求（中文注释）
          const item = pairs[i] // 当前条目（中文注释）
          try {
            const res = await uniCloud.callFunction({
              // 调用云函数（中文注释）
              name: 'operater-manage', // 云函数名（中文注释）
              data: {
                action: 'checkPermission',
                data: {
                  operater_id: this.currentOperater.operater_id,
                  resource_code: item.resource_code,
                  hotel_id: item.hotel_id,
                },
              },
            })
            const ok =
              res &&
              res.result &&
              res.result.code === 0 &&
              res.result.data &&
              res.result.data.has_permission === true // 判定通过（中文注释）
            if (!ok) {
              // 若失败（中文注释）
              failed.push({
                hotel_id: item.hotel_id,
                resource_id: item.resource_id,
                resource_code: item.resource_code,
                resource_name:
                  this.resourceIdToName[item.resource_id] || item.resource_id,
                res: res && res.result,
              })
            }
          } catch (e) {
            failed.push({
              hotel_id: item.hotel_id,
              resource_id: item.resource_id,
              resource_code: item.resource_code,
              resource_name:
                this.resourceIdToName[item.resource_id] || item.resource_id,
              error: String((e && e.message) || e),
            })
          }
        }
        // 汇总结果（中文注释）
        const summary = {
          // 摘要对象（中文注释）
          total_checks: pairs.length,
          failed_count: failed.length,
          failed_items: failed,
        }
        this.lastValidateResult = summary // 记录（中文注释）
        console.log('[权限分配] 校验结果摘要:', summary)
        uni.hideLoading()
        if (failed.length === 0) {
          // 全部通过（中文注释）
          uni.showToast({ title: '校验通过', icon: 'success' })
        } else {
          // 存在失败（中文注释）
          // 仅提示失败条数，详细见控制台（中文注释）
          uni.showToast({ title: `有${failed.length}项未生效`, icon: 'none' })
        }
      } catch (err) {
        uni.hideLoading()
        console.error('[权限分配] 校验异常:', err)
        uni.showToast({ title: '校验失败', icon: 'none' })
      } finally {
        this.validating = false // 退出忙碌态（中文注释）
      }
    },

    // 在打开弹窗时增加更详细的调试信息，辅助排查“读取不到”的问题（中文注释）
    async showPermissionModal(item) {
      this.currentOperater = item
      console.log('[权限分配] 打开权限弹窗，操作员:', item)
      try {
        uni.showLoading({ title: '加载权限中...' })
        const res = await uniCloud.callFunction({
          name: 'operater-manage', // 统一到 operater-manage（中文注释）
          data: {
            action: 'getOperaterPermissions',
            data: { operater_id: item.operater_id },
          },
        })
        console.log('[权限分配] 云函数返回结果:', res.result)
        uni.hideLoading()
        if (res.result.code === 0) {
          this.selectedHotels =
            res.result.data.hotels === 'all'
              ? this.hotelOptions.map((h) => String(h.hotel_id))
              : (res.result.data.hotels || []).map((id) => String(id))
          const rawResources =
            res.result.data.resources === 'all'
              ? this.allResources.map((r) => String(r.resource_id))
              : (res.result.data.resources || []).map((id) => String(id))

          console.log('[权限分配-调试] 从数据库读取的原始资源:', rawResources)

          // 过滤掉父级资源ID，仅保留子节点作为有效功能权限（中文注释）
          const parentIds = this.allResources
            .filter((r) => this.getChildResources(r.resource_id).length > 0)
            .map((r) => String(r.resource_id))

          console.log('[权限分配-调试] 识别的父级资源ID:', parentIds)

          this.selectedResources = rawResources.filter(
            (id) => !parentIds.includes(String(id))
          )

          console.log('[权限分配-调试] 过滤后的子资源:', this.selectedResources)
          console.log(
            '[权限分配-调试] 被过滤掉的父级资源:',
            rawResources.filter((id) => parentIds.includes(String(id)))
          )

          // 详细调试信息：打印类型与样例值（中文注释）
          console.log(
            '[权限分配-调试] selectedHotels 类型示例:',
            this.selectedHotels.slice(0, 3).map((v) => typeof v)
          )
          console.log(
            '[权限分配-调试] selectedResources 类型示例:',
            this.selectedResources.slice(0, 3).map((v) => typeof v)
          )
          console.log(
            '[权限分配-调试] allResources 总数:',
            this.allResources.length
          )
          console.log(
            '[权限分配-调试] hotelOptions 总数:',
            this.hotelOptions.length
          )
          this.$nextTick(() => this.$refs.permissionPopup.open())
        } else {
          uni.showToast({
            title: res.result.message || '加载权限失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('[权限分配] 加载权限失败:', e)
        uni.showToast({ title: '加载权限失败', icon: 'none' })
      }
    },

    // 格式化时间
    formatTime(timestamp) {
      const date = new Date(timestamp)
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const d = String(date.getDate()).padStart(2, '0')
      const h = String(date.getHours()).padStart(2, '0')
      const min = String(date.getMinutes()).padStart(2, '0')
      return `${y}-${m}-${d} ${h}:${min}`
    },

    // 上一页（中文注释）
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.loadOperaterList()
      }
    },

    // 下一页（中文注释）
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.loadOperaterList()
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.main-content {
  width: 100%;
}

/* 工具栏（中文注释） */
.toolbar {
  margin-bottom: 16px;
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

.table-container {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header,
.table-row {
  display: grid;
  grid-template-columns: 120px 100px 580px 80px 100px 100px 160px 260px;
  align-items: center;
  border-bottom: 1px solid #e8ecef;
}

.table-header {
  background: linear-gradient(180deg, #f8f9fa 0%, #ecf0f1 100%);
  font-weight: 600;
  color: #2c3e50;
  padding: 15px 0;
}

.table-row {
  padding: 12px 0;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(235, 243, 253, 0.5);
  }
}

.table-cell {
  padding: 0 10px;
  font-size: 13px;
  color: #2c3e50;
}
.table-cell.actions {
  display: flex;
  gap: 6px;
  justify-content: flex-start;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;

  &.status-active {
    background: linear-gradient(135deg, #55efc4 0%, #00b894 100%);
    color: #ffffff;
  }

  &.status-disabled {
    background: linear-gradient(135deg, #dfe6e9 0%, #b2bec3 100%);
    color: #2d3436;
  }
}

.action-btn {
  height: 32px;
  padding: 0 12px;
  font-size: 12px;
  border-radius: 4px;
  border: 1px solid #d5dbdb;
  background: linear-gradient(180deg, #fff 0%, #f8f9fa 100%);
  color: #2c3e50;
}
.action-btn.edit-btn {
  border-color: #0984e3;
  color: #0969da;
}
.action-btn.permission-btn {
  border-color: #6c5ce7;
  color: #5a54e6;
}
.action-btn.delete-btn {
  border-color: #d63031;
  color: #d63031;
}

.empty-state {
  text-align: center;
  padding: 60px 0;
  color: #95a5a6;
  font-size: 14px;
}

/* 分页样式（中文注释） */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid #e8ecef;
  background: #fafbfc;
}

.pagination-info {
  font-size: 13px;
  color: #7f8c8d;
}

.pagination-btns {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-btn {
  height: 28px;
  padding: 0 12px;
  font-size: 12px;
  color: #34495e;
  background: #fff;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #3498db;
  color: #3498db;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-current {
  font-size: 13px;
  color: #2c3e50;
  font-weight: 500;
}

// 弹窗样式
.popup-content {
  width: 500px;
  max-width: 90vw;
  max-height: 80vh;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);

  &.permission-popup {
    width: 800px;
    max-width: 90vw;
    max-height: 80vh; // 限制最大高度为视口高度的80%（中文注释）
  }
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 24px;
  border-bottom: 1px solid #e8ecef;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .popup-title {
    font-size: 16px;
    font-weight: 600;
    color: #ffffff;
  }

  .popup-close {
    font-size: 24px;
    color: #ffffff;
    cursor: pointer;
    opacity: 0.8;
    transition: opacity 0.2s;

    &:hover {
      opacity: 1;
    }
  }
}

.popup-body {
  flex: 1;
  overflow-y: scroll !important; // 始终显示垂直滚动条（中文注释）
  padding: 20px;

  // WebKit浏览器滚动条样式（参照 op-order.vue）（中文注释）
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
    }

    &:active {
      background: linear-gradient(135deg, #495057 0%, #343a40 100%);
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.25);
    }
  }

  // Firefox浏览器滚动条样式（中文注释）
  scrollbar-width: thin;
  scrollbar-color: #6c757d #f8f9fa;
}

.form-item {
  margin-bottom: 20px;
  display: flex;
  align-items: center;

  &.form-item-hotels {
    align-items: flex-start; // 酒店多选时顶部对齐（中文注释）
  }

  .form-label {
    width: 100px;
    font-size: 14px;
    color: #2c3e50;
    text-align: right;
    padding-right: 12px;
    flex-shrink: 0;

    .required {
      color: #e74c3c;
    }
  }

  .form-input,
  .form-picker {
    flex: 1;
    height: 40px;
    line-height: 40px;
    padding: 0 12px;
    border: 1px solid #d5dbdb;
    border-radius: 4px;
    font-size: 14px;
    background: #ffffff;
    box-sizing: border-box;

    &:focus {
      border-color: #3498db;
      outline: none;
    }
  }

  .form-picker {
    color: #2c3e50;
    display: flex;
    align-items: center;
  }

  .picker-select {
    flex: 1;
    height: 40px;
    line-height: 40px;
    padding: 0 12px;
    border: 1px solid #d5dbdb;
    border-radius: 4px;
    font-size: 14px;
    background: #ffffff;
    color: #2c3e50;
    cursor: pointer;
    outline: none;
    box-sizing: border-box;
  }

  picker {
    flex: 1;
  }
}

.popup-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e8ecef;
  background: #f8f9fa;

  .popup-btn {
    padding: 10px 32px;
    font-size: 14px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 500;

    &.cancel-btn {
      background: #fff;
      color: #5a6c7d;
      border: 1px solid #d5dbdb;

      &:hover {
        background: #ecf0f1;
        border-color: #c1c7cd;
      }
    }

    &.confirm-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #ffffff;
      border: none;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }
    }
  }
}

.permission-section {
  margin-bottom: 30px;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #2c3e50;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 2px solid #3498db;
  }
}

.checkbox-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  cursor: pointer;

  &:hover {
    background: rgba(235, 243, 253, 0.5);
  }

  &.parent-item {
    font-weight: 600;
    background: rgba(235, 243, 253, 0.3);
  }

  checkbox {
    margin-right: 8px;
  }

  .resource-name {
    font-size: 14px;
    color: #2c3e50;
  }
}

.resource-tree {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.resource-group {
  border: 1px solid #e8ecef;
  border-radius: 4px;
  padding: 10px;
}

.child-item {
  margin-left: 30px;
  margin-top: 8px;
}

/* 表单中酒店多选面板样式（参考 filter-panel-demo.vue，中文注释） */
.hotel-multi-select {
  flex: 1;
  position: relative;
}

.hotel-select-wrapper {
  min-width: 200px;
  height: 40px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  background: #ffffff;
  color: #2c3e50;
  cursor: pointer;
  transition: border-color 0.2s;
}

.hotel-select-wrapper:hover {
  border-color: #3498db;
}

.hotel-display {
  flex: 1;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arrow {
  color: #5a6c7d;
  font-size: 12px;
  margin-left: 8px;
}

.hotel-panel {
  position: fixed; /* 改为 fixed 定位，确保显示在最上层（中文注释） */
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #fff;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  z-index: 10000; /* 提高层级，确保在弹窗之上（中文注释） */
  min-width: 450px;
  max-height: 500px;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e8ecef;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}

.close-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  color: #5a6c7d;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e8ecef;
  color: #2c3e50;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.panel-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-top: 1px solid #e8ecef;
  background: #f8f9fa;
}

.panel-btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 4px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #d5dbdb;
  background: #fff;
  color: #5a6c7d;
}

.panel-btn.cancel-btn:hover {
  background: #f8f9fa;
  border-color: #c1c7cd;
}

.panel-btn.confirm-btn {
  border-color: #3498db;
  background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
  color: #fff;
}

.panel-btn.confirm-btn:hover {
  background: linear-gradient(180deg, #2980b9 0%, #2471a3 100%);
}

/* 权限Tab切换样式（中文注释） */
.permission-tabs {
  display: flex;
  gap: 0;
  margin-bottom: 15px;
  border-bottom: 2px solid #e8ecef;
}

.permission-tab {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  color: #7f8c8d;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s ease;

  &:hover {
    color: #3498db;
  }

  &.active {
    color: #3498db;
    border-bottom-color: #3498db;
  }
}

.empty-permission {
  text-align: center;
  padding: 40px 0;
  color: #95a5a6;
  font-size: 14px;
}
</style>
