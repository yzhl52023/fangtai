<template>
  <!-- 通通锁列表页面（中文注释） -->
  <view class="container"
    ><!-- 页面容器（中文注释） -->
    <FangtaiNavHeader
      active="locks"
    /><!-- 顶部导航，激活门锁标签（中文注释） -->

    <view class="layout"
      ><!-- 主体布局（中文注释） -->
      <!-- 左侧菜单（中文注释） -->
      <view class="sidebar"
        ><!-- 左侧菜单容器（中文注释） -->
        <view class="menu-section"
          ><!-- 菜单分组（中文注释） -->
          <view class="menu-title">门锁管理</view
          ><!-- 菜单标题（中文注释） -->
          <view class="menu-item active" @click="goTtLocks"
            ><!-- 菜单项（中文注释） -->
            <text class="menu-icon">🔐</text
            ><!-- 菜单图标（中文注释） -->
            <text class="menu-text">通通锁</text
            ><!-- 菜单文字（中文注释） -->
          </view>
        </view>
      </view>

      <scroll-view class="main" scroll-y="true"
        ><!-- 右侧主内容可滚动（中文注释） -->
        <!-- 工具栏：筛选与刷新（中文注释） -->
        <view class="toolbar"
          ><!-- 工具栏容器（中文注释） -->
          <input
            class="input"
            v-model="query.lockAlias"
            placeholder="锁别名（模糊）"
          /><!-- 锁别名输入框（中文注释） -->
          <view class="field-group"
            ><!-- 分组ID和查询按钮组（中文注释） -->
            <input
              class="input"
              v-model="query.groupId"
              placeholder="分组ID（可选）"
            /><!-- 分组ID输入框（中文注释） -->
            <button class="btn" @click="loadList">查询</button
            ><!-- 查询按钮（中文注释） -->
          </view>
        </view>

        <!-- 列表表格（中文注释） -->
        <view class="table"
          ><!-- 表格容器（中文注释） -->
          <view class="thead"
            ><!-- 表头（中文注释） -->
            <text class="th w150">lockId/Name</text
            ><!-- 锁ID/蓝牙名称列（中文注释） -->
            <text class="th w120">lockAlias</text
            ><!-- 锁别名列（中文注释） -->
            <text class="th w170">房间</text
            ><!-- 房间绑定列（中文注释） -->
            <text class="th w140">lockMac/电量</text
            ><!-- MAC/电量列（中文注释） -->
            <!-- 隐藏 featureValue 原始列（用户要求不展示，中文注释） -->
            <text class="th w180">支持项/Features</text
            ><!-- 解析后的能力标签（中文注释） -->
            <text class="th w64">网关</text
            ><!-- 网关列（中文注释） -->
            <text class="th w150">lockData</text
            ><!-- 锁数据列（中文注释） -->
            <text class="th w130">groupId/name</text
            ><!-- 分组列（中文注释） -->
            <text class="th w150">bindDate</text
            ><!-- 绑定时间列（中文注释） -->
            <text class="th w70">记录</text
            ><!-- 操作记录列（中文注释） -->
            <text class="th w70">密码</text
            ><!-- 密码管理列（中文注释） -->
            <text class="th w70">配置</text
            ><!-- 配置操作列（中文注释） -->
          </view>
          <view v-for="item in list" :key="item.lockId" class="tr"
            ><!-- 行渲染（中文注释） -->
            <text
              class="td w150 copyable"
              :title="`${item.lockId} / ${item.lockName}`"
              @click="copyText(`${item.lockId}/${item.lockName}`)"
              >{{ item.lockId }}/{{ shortName(item.lockName) }}</text
            ><!-- 锁ID/蓝牙名称值（中文注释） -->
            <text
              class="td w120 copyable"
              :title="item.lockAlias"
              @click="copyText(item.lockAlias)"
              >{{ item.lockAlias }}</text
            ><!-- 锁别名值（中文注释） -->
            <view class="td w170"
              ><!-- 房间选择列（中文注释） -->
              <select
                class="room-select"
                :value="getLockRoomId(item.lockId)"
                @change="handleRoomSelectChange($event, item)"
                :data-lock-id="item.lockId"
              >
                <!-- 房间下拉框（中文注释） -->
                <option value="">未绑定</option>
                <!-- 默认选项（中文注释） -->
                <optgroup
                  v-for="group in roomGroups"
                  :key="group.spec_id"
                  :label="group.spec_name"
                >
                  <!-- 房型分组（中文注释） -->
                  <option
                    v-for="room in group.rooms"
                    :key="room.room_id"
                    :value="room.room_id"
                    :disabled="
                      room.disabled &&
                      room.room_id !== getLockRoomId(item.lockId)
                    "
                  >
                    {{ getRoomDisplayName(room) }}
                  </option>
                  <!-- 房间选项（中文注释） -->
                </optgroup>
              </select>
            </view>
            <text
              class="td w140 copyable"
              :title="`${item.lockMac} / ${item.electricQuantity}%`"
              @click="copyText(`${item.lockMac}/${item.electricQuantity}%`)"
              >{{ shortMac(item.lockMac) }}/{{ item.electricQuantity }}%</text
            ><!-- MAC/电量值（中文注释） -->
            <!-- 不再显示 featureValue 原始值（中文注释） -->
            <text
              class="td w180 copyable"
              :title="featureText(item)"
              @click="copyText(featureText(item))"
              >{{ featureText(item) }}</text
            ><!-- 能力标签说明（中文注释） -->
            <text
              class="td w64 copyable"
              @click="copyText(item.hasGateway === 1 ? '是' : '否')"
              >{{ item.hasGateway === 1 ? '是' : '否' }}</text
            ><!-- 是否网关（中文注释） -->
            <text
              class="td w150 copyable"
              :title="item.lockData"
              @click="copyText(item.lockData)"
              >{{ short(item.lockData) }}</text
            ><!-- 锁数据短显示（中文注释） -->
            <text
              class="td w130 copyable"
              @click="
                copyText(
                  `${
                    (item.lockVersion && item.lockVersion.groupId) ||
                    item.groupId
                  }/${item.groupName || '-'}`,
                )
              "
              >{{
                (item.lockVersion && item.lockVersion.groupId) || item.groupId
              }}/{{ item.groupName || '-' }}</text
            ><!-- 分组展示（中文注释） -->
            <text
              class="td w150 copyable"
              @click="copyText(fmt(item.bindDate || item.date))"
              >{{ fmt(item.bindDate || item.date) }}</text
            ><!-- 绑定时间展示（中文注释） -->
            <view class="td w70">
              <button class="btn minor" @click="openRecords(item)">记录</button>
            </view>
            <view class="td w70">
              <button class="btn minor" @click="openPasswords(item)">
                密码
              </button>
            </view>
            <view class="td w70">
              <button class="btn minor" @click="goConfig(item)">配置</button>
            </view>
          </view>
          <view v-if="!list || list.length === 0" class="empty">暂无数据</view
          ><!-- 空状态（中文注释） -->
        </view>

        <!-- 分页条（中文注释） -->
        <view class="pager"
          ><!-- 分页容器（中文注释） -->
          <button class="btn" :disabled="pageNo <= 1" @click="prev">
            上一页</button
          ><!-- 上一页按钮（中文注释） -->
          <text class="page-info"
            >{{ pageNo }} / {{ pages }}（共{{ total }}条）</text
          ><!-- 分页信息（中文注释） -->
          <button class="btn" :disabled="pageNo >= pages" @click="next">
            下一页</button
          ><!-- 下一页按钮（中文注释） -->
        </view>

        <!-- 通通锁详情弹窗（中文注释） -->
        <uni-popup
          ref="lockDetailPopup"
          type="center"
          :mask-click="false"
          v-if="showLockDetailModal"
        >
          <view
            style="
              width: 1100px;
              max-width: 98vw;
              height: 85vh;
              background: #fff;
              border-radius: 8px;
              overflow: hidden;
              display: flex;
              flex-direction: column;
            "
          >
            <view style="flex: 1; overflow: auto; height: 100%">
              <TtLockDetail
                :isModal="true"
                :lockIdProp="lockDetailParams.lockId"
                @close="closeLockDetailModal"
                @saved="onLockSaved"
              />
            </view>
          </view>
        </uni-popup>

        <!-- 通通锁操作记录弹窗（中文注释） -->
        <uni-popup
          ref="lockRecordsPopup"
          type="center"
          :mask-click="false"
          v-if="showLockRecordsModal"
        >
          <view
            style="
              width: 1100px;
              max-width: 98vw;
              height: 92vh;
              background: #fff;
              border-radius: 8px;
              overflow: hidden;
              display: flex;
              flex-direction: column;
            "
          >
            <view style="flex: 1; overflow: auto; height: 100%">
              <TtLocksRecords
                :isModal="true"
                :lockIdProp="lockRecordsParams.lockId"
                @close="closeLockRecordsModal"
              />
            </view>
          </view>
        </uni-popup>

        <!-- 通通锁密码管理弹窗（中文注释） -->
        <uni-popup
          ref="lockPasswordsPopup"
          type="center"
          :mask-click="false"
          v-if="showLockPasswordsModal"
        >
          <view
            style="
              width: 1400px;
              max-width: 98vw;
              height: 92vh;
              background: #fff;
              border-radius: 8px;
              overflow: hidden;
              display: flex;
              flex-direction: column;
            "
          >
            <view style="flex: 1; overflow: auto; height: 100%">
              <TtLockPwdList
                :isModal="true"
                :lockIdProp="lockPasswordsParams.lockId"
                :lockData="lockPasswordsParams.lockData"
                @close="closeLockPasswordsModal"
              />
            </view>
          </view>
        </uni-popup>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue' // 引入弹窗组件（中文注释）
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 引入顶部导航组件（中文注释）
import TtLockDetail from '@/pages/fangtai/tt_lock_detail.vue' // 引入通通锁详情页作为子组件（中文注释）
import TtLocksRecords from '@/pages/fangtai/tt_locks_records.vue' // 引入通通锁操作记录页作为子组件（中文注释）
import TtLockPwdList from '@/pages/fangtai/tt_lock_pwd_list.vue' // 引入通通锁密码管理页作为子组件（中文注释）

export default {
  components: {
    FangtaiNavHeader,
    uniPopup,
    TtLockDetail,
    TtLocksRecords,
    TtLockPwdList,
  }, // 注册组件（中文注释）
  data() {
    return {
      list: [], // 锁列表数据（中文注释）
      pageNo: 1, // 当前页码（中文注释）
      pageSize: 50, // 每页数量（中文注释）
      pages: 1, // 总页数（中文注释）
      total: 0, // 总条数（中文注释）
      query: { lockAlias: '', groupId: '' }, // 查询条件（中文注释）
      // 弹窗控制（中文注释）
      showLockDetailModal: false, // 是否显示锁详情弹窗（中文注释）
      lockDetailParams: { lockId: null }, // 锁详情参数（中文注释）
      showLockRecordsModal: false, // 是否显示操作记录弹窗（中文注释）
      lockRecordsParams: { lockId: null }, // 操作记录参数（中文注释）
      showLockPasswordsModal: false, // 是否显示密码管理弹窗（中文注释）
      lockPasswordsParams: { lockId: null, lockData: '' }, // 密码管理参数（中文注释）
      // 房间绑定相关（中文注释）
      hotelId: '', // 当前酒店ID（中文注释）
      roomGroups: [], // 房间分组列表（中文注释）
      lockBindings: {}, // 锁绑定映射 lockId -> room_id（中文注释）
      LOCK_BRAND: '通通锁', // 锁品牌常量（中文注释）

      // 权限相关（中文注释）
      canViewLocks: false, // 是否可查看门锁页面（中文注释）
      canBind: false, // 是否可绑定房间（中文注释）
      canUnbind: false, // 是否可解绑房间（中文注释）
      canViewRecords: false, // 是否可查看操作记录（中文注释）
      canManagePassword: false, // 是否可管理密码（中文注释）
      canConfig: false, // 是否可配置门锁（中文注释）

      // 页面加载指示（中文注释）
      loading: false, // 是否处于加载中（中文注释）
    }
  },
  async onLoad() {
    // 改为异步，等待权限校验完成（中文注释）
    // 使用统一页面守卫：门锁管理 P006（resource_code: room_manage）（中文注释）
    try {
      const { guardPage } = require('@/utils/permission.js')
      const ok = await guardPage('room_manage')
      if (!ok) return
    } catch (e) {
      console.warn('[page-guard] room_manage failed or not loaded:', e)
    }
    await this.checkPermissions() // 继续设置细粒度功能权限（中文注释）
    this.initHotelId() // 初始化酒店ID（中文注释）
    // 在加载列表前，先校验是否已配置通通锁接口（中文注释）
    const ok = await this.ensureTtlockConfigured() // 校验配置（中文注释）
    if (!ok) return // 未配置则中止后续加载（中文注释）
    this.loadList() // 页面加载即查询（中文注释）
  },
  methods: {
    // 校验当前酒店是否已在数据库配置通通锁接口（中文注释）
    async ensureTtlockConfigured() {
      try {
        if (!this.hotelId) return true // 无hotelId时交由hotel流程提示（中文注释）
        // 调用getToken以触发配置校验与token缓存（中文注释）
        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: { action: 'getToken', data: { hotel_id: this.hotelId } },
        })
        const r = res && res.result
        if (r && r.code === 0) return true // 已配置且token可用（中文注释）
        const msg = r && r.message ? String(r.message) : ''
        // 命中未配置/未绑定类错误，提示管理员联系方式（中文注释）
        if (
          /clientId\/clientSecret not configured/i.test(msg) ||
          /username\/password required/i.test(msg)
        ) {
          uni.showModal({
            title: '系统未配置',
            content:
              '暂未绑定通通锁相关接口，请联系系统管理员，13318972585（微信同号）。',
            showCancel: false,
          })
          return false
        }
        return true
      } catch (e) {
        // 网络或其他异常时不阻断，但在列表加载里仍有兜底（中文注释）
        return true
      }
    },
    // 检查并设置权限标志（中文注释）
    async checkPermissions() {
      try {
        const operaterInfo = uni.getStorageSync('fangtai_operater') || {} // 操作员信息（中文注释）
        const hotelInfo = uni.getStorageSync('fangtai_hotel') || {} // 酒店信息（中文注释）
        const permissions = uni.getStorageSync('fangtai_permissions') // 权限信息（中文注释）
        // 集团管理员拥有全部权限（中文注释）
        if (permissions === 'all' || operaterInfo.is_group_admin) {
          this.canViewLocks = true
          this.canBind = true
          this.canUnbind = true
          this.canViewRecords = true
          this.canManagePassword = true
          this.canConfig = true
          return
        }
        // 普通操作员：兼容 resource_ids 或 resources（中文注释）
        const localIds = (
          (permissions &&
            (permissions.resource_ids || permissions.resources)) ||
          []
        ).map((x) => String(x))
        const hasLocal = (id) => localIds.includes(String(id)) // 判断包含（中文注释）
        // 先用本地快速判定（中文注释）
        // 页面进入权限(P006)由页面守卫负责；列表查看权限仅由 L001 控制（中文注释）
        this.canViewLocks = hasLocal('L001')
        this.canBind = hasLocal('L002')
        this.canUnbind = hasLocal('L003')
        this.canViewRecords = hasLocal('L004')
        this.canManagePassword = hasLocal('L005')
        this.canConfig = hasLocal('L006')

        // 输出权限标志调试（中文注释）
        try {
          console.log('[locks][flags-local]', {
            canViewLocks: this.canViewLocks,
            canBind: this.canBind,
            canUnbind: this.canUnbind,
            canViewRecords: this.canViewRecords,
            canManagePassword: this.canManagePassword,
            canConfig: this.canConfig,
          })
        } catch (e) {}
        // 若本地无权限但用户实际已被赋权，做一次云端校验兜底（避免本地缓存过期，中文注释）
        if (!this.canViewLocks && operaterInfo.operater_id) {
          try {
            const resp = await uniCloud.callFunction({
              name: 'operater-manage', // 统一云函数（中文注释）
              data: {
                action: 'checkPermission',
                data: {
                  operater_id: operaterInfo.operater_id,
                  resource_code: 'locks_page',
                  hotel_id: hotelInfo.hotel_id,
                },
              }, // 校验页面权限（中文注释）
            })
            if (
              resp &&
              resp.result &&
              resp.result.code === 0 &&
              resp.result.data &&
              resp.result.data.has_permission
            ) {
              this.canViewLocks = true // 纠正本地判断（中文注释）
            }
          } catch (e1) {
            /* 忽略网络异常（中文注释）*/
          }
        }

        // 如需更细粒度权限且本地缺失，按需云端校验（中文注释）
        if (operaterInfo.operater_id) {
          const ensure = async (flagKey, code) => {
            if (this[flagKey]) return // 已有则跳过（中文注释）
            try {
              const r = await uniCloud.callFunction({
                name: 'operater-manage',
                data: {
                  action: 'checkPermission',
                  data: {
                    operater_id: operaterInfo.operater_id,
                    resource_code: code,
                    hotel_id: hotelInfo.hotel_id,
                  },
                },
              })
              if (
                r &&
                r.result &&
                r.result.code === 0 &&
                r.result.data &&
                r.result.data.has_permission
              ) {
                this[flagKey] = true
              }
            } catch (e2) {
              /* 忽略（中文注释）*/
            }
          }
          // 按需兜底拉齐（中文注释）
          await Promise.all([
            ensure('canViewLocks', 'locks_view'),
            ensure('canBind', 'locks_bind_room'),
            ensure('canUnbind', 'locks_unbind_room'),
            ensure('canViewRecords', 'locks_view_records'),
            ensure('canManagePassword', 'locks_manage_password'),
            ensure('canConfig', 'locks_config'),
          ])
          try {
            console.log('[locks][flags-server-after]', {
              canViewLocks: this.canViewLocks,
              canBind: this.canBind,
              canUnbind: this.canUnbind,
              canViewRecords: this.canViewRecords,
              canManagePassword: this.canManagePassword,
              canConfig: this.canConfig,
            })
          } catch (e) {}
        }

        // 若云端返回了完整权限，可选择刷新本地缓存为统一结构（中文注释）
        try {
          if (operaterInfo.operater_id) {
            const full = await uniCloud.callFunction({
              name: 'operater-manage',
              data: {
                action: 'getOperaterPermissions',
                data: { operater_id: operaterInfo.operater_id },
              },
            })
            if (full && full.result && full.result.code === 0) {
              const resource_ids =
                (full.result.data && full.result.data.resources) || [] // 统一为 resource_ids（中文注释）
              const normalized = { resource_ids }
              uni.setStorageSync('fangtai_permissions', normalized) // 刷新本地（中文注释）
            }
          }
        } catch (e3) {
          /* 忽略（中文注释）*/
        }
      } catch (e) {
        console.error('checkPermissions error:', e) // 错误日志（中文注释）
        this.canViewLocks = false
      }
    },
    // 简短显示字符串（中文注释）
    short(s) {
      return (s || '').length > 12 ? s.substr(0, 12) + '…' : s || ''
    },
    // 缩短显示锁名称（中文注释）
    shortName(name) {
      const n = name || ''
      return n.length > 8 ? n.substr(0, 8) + '…' : n
    },
    // 缩短显示MAC地址（中文注释）
    shortMac(mac) {
      const m = mac || ''
      return m.length > 12 ? m.substr(0, 12) + '…' : m
    },
    // 将 featureValue 解析为能力标签文本（根据官方位定义映射，预留可扩展，中文注释）
    featureText(item) {
      try {
        const fv = String((item && item.featureValue) || '').trim() // 取特征值（中文注释）
        if (!fv) return '-' // 无值（中文注释）
        // 位定义映射（需按官方文档补充完整；当前为常见能力占位，中文注释）
        const FEATURE_MAP = {
          0: '键盘密码', // Keypad（示例，中文注释）
          1: 'IC卡', // IC Card（示例，中文注释）
          2: '指纹/人脸', // Fingerprint/Face（示例，中文注释）
          3: '遥控器', // Remote（示例，中文注释）
          4: '门磁', // Door Sensor（示例，中文注释）
          5: '门铃', // Doorbell（示例，中文注释）
          6: '网关', // Gateway（示例，中文注释）
          7: 'NB-IoT', // NB-IoT（示例，中文注释）
          8: 'WiFi', // WiFi（示例，中文注释）
          9: '常开模式', // Passage Mode（示例，中文注释）
          10: '自动上锁', // Auto Lock（示例，中文注释）
        }
        // 将十六进制转为二进制字符串（中文注释）
        const bin = BigInt('0x' + fv).toString(2) // 二进制（中文注释）
        const bits = bin.split('').reverse() // 低位在前（中文注释）
        const tags = []
        for (let i = 0; i < bits.length; i++) {
          if (bits[i] === '1' && FEATURE_MAP[i]) tags.push(FEATURE_MAP[i]) // 命中位（中文注释）
        }
        // 结合其他字段进行补充与兜底（中文注释）
        if (item && item.keyboardPwdVersion > 0 && !tags.includes('键盘密码'))
          tags.push('键盘密码')
        if (
          item &&
          item.wirelessKeypadFeatureValue &&
          item.wirelessKeypadFeatureValue !== '0' &&
          !tags.includes('键盘密码')
        )
          tags.push('键盘密码')
        if (item && item.hasGateway === 1 && !tags.includes('网关'))
          tags.push('网关')
        return tags.length ? tags.join(',') : '-'
      } catch (e) {
        return '-'
      }
    },
    // 打开操作记录弹窗（中文注释）
    openRecords(item) {
      if (!this.canViewRecords) {
        uni.showToast({ title: '无权查看操作记录', icon: 'none' })
        return
      } // 权限校验（中文注释）
      const id = item && item.lockId
      if (!id) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }
      this.lockRecordsParams = { lockId: id }
      this.showLockRecordsModal = true
      this.$nextTick(() => {
        try {
          this.$refs.lockRecordsPopup && this.$refs.lockRecordsPopup.open()
        } catch (e) {}
      })
    },
    // 关闭操作记录弹窗（中文注释）
    closeLockRecordsModal() {
      this.showLockRecordsModal = false
      try {
        this.$refs.lockRecordsPopup && this.$refs.lockRecordsPopup.close()
      } catch (e) {}
    },
    // 打开密码管理弹窗（中文注释）
    openPasswords(item) {
      if (!this.canManagePassword) {
        uni.showToast({ title: '无权管理密码', icon: 'none' })
        return
      } // 权限校验（中文注释）
      const id = item && item.lockId
      if (!id) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }
      this.lockPasswordsParams = { lockId: id, lockData: item.lockData || '' }
      this.showLockPasswordsModal = true
      this.$nextTick(() => {
        try {
          this.$refs.lockPasswordsPopup && this.$refs.lockPasswordsPopup.open()
        } catch (e) {}
      })
    },
    // 关闭密码管理弹窗（中文注释）
    closeLockPasswordsModal() {
      this.showLockPasswordsModal = false
      try {
        this.$refs.lockPasswordsPopup && this.$refs.lockPasswordsPopup.close()
      } catch (e) {}
    },
    // 时间格式化（中文注释）
    fmt(ts) {
      if (!ts) return ''
      const d = new Date(ts)
      const p = (n) => ('' + n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
        d.getHours(),
      )}:${p(d.getMinutes())}:${p(d.getSeconds())}`
    },
    // 加载锁列表（中文注释）
    async loadList() {
      try {
        console.log('[locks][loadList] enter, canViewLocks=', this.canViewLocks)
      } catch (e) {}
      // 开始加载：显示转圈并标记状态（中文注释）
      this.loading = true
      try {
        uni.showLoading({ title: '读取中...', mask: true })
      } catch (e) {}
      if (!this.canViewLocks) {
        // 无查看权限：清空并弹窗确认（中文注释）
        this.list = []
        try {
          uni.showModal({
            title: '无访问权限', // 标题（中文注释）
            content: '无权查看门锁列表', // 描述（中文注释）
            showCancel: false, // 不显示取消按钮（中文注释）
            confirmText: '知道了', // 确认按钮文案（中文注释）
          })
        } catch (_) {}
        // 结束加载：隐藏转圈（中文注释）
        this.loading = false
        try {
          uni.hideLoading()
        } catch (e) {}
        return
      }
      try {
        const res = await uniCloud.callFunction({
          // 调用云函数（中文注释）
          name: 'ttlock-manager', // 云函数名（中文注释）
          data: {
            action: 'list',
            data: {
              // 动作与参数（中文注释）
              pageNo: this.pageNo, // 当前页码（中文注释）
              pageSize: this.pageSize, // 每页数量（中文注释）
              groupId: this.query.groupId, // 分组ID（中文注释）
              lockAlias: this.query.lockAlias, // 锁别名（中文注释）
              hotel_id: this.hotelId, // 新增：按酒店读取配置与token（中文注释）
            },
          },
        })
        const r = res.result || {} // 读取返回（中文注释）
        if (r.code === 0 && r.data) {
          // 成功判断（中文注释）
          this.list = r.data.list || [] // 填充列表（中文注释）
          this.pageNo = r.data.pageNo || 1 // 更新页码（中文注释）
          this.pageSize = r.data.pageSize || this.pageSize // 更新每页数量（中文注释）
          this.pages = r.data.pages || 1 // 更新总页数（中文注释）
          this.total = r.data.total || 0 // 更新总条数（中文注释）

          // 加载房间列表和绑定关系（中文注释）
          if (this.hotelId) {
            await this.loadRoomList() // 加载房间列表（中文注释）
            await this.loadLockBindings() // 加载锁绑定关系（中文注释）
          }

          // 等待DOM渲染完成后再关闭Loading，避免视觉滞留（中文注释）
          try {
            await this.$nextTick()
          } catch (e) {}
          try {
            uni.hideLoading()
          } catch (e) {}
        } else {
          // 若因未配置导致失败，给出明确提示（中文注释）
          const msg = r && r.message ? String(r.message) : ''
          if (
            /clientId\/clientSecret not configured/i.test(msg) ||
            /username\/password required/i.test(msg)
          ) {
            uni.showModal({
              title: '系统未配置',
              content:
                '暂未绑定通通锁相关接口，请联系系统管理员，13318972585（微信同号）。',
              showCancel: false,
            })
          } else {
            uni.showToast({ title: r.message || '加载失败', icon: 'none' }) // 失败提示（中文注释）
          }
        }
      } catch (e) {
        console.error('loadList error:', e) // 控制台错误（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' }) // 网络错误提示（中文注释）
      } finally {
        // 结束加载：关闭转圈并复位标志（中文注释）
        this.loading = false
        try {
          uni.hideLoading()
        } catch (e) {}
      }
    },
    // 上一页（中文注释）
    prev() {
      if (this.pageNo > 1) {
        this.pageNo--
        this.loadList()
      }
    },
    // 下一页（中文注释）
    next() {
      if (this.pageNo < this.pages) {
        this.pageNo++
        this.loadList()
      }
    },
    // 打开配置弹窗（中文注释）
    goConfig(item) {
      if (!this.canConfig) {
        uni.showToast({ title: '无权配置门锁', icon: 'none' })
        return
      } // 权限校验（中文注释）
      this.lockDetailParams = { lockId: item.lockId } // 赋值锁ID（中文注释）
      this.showLockDetailModal = true // 显示弹窗（中文注释）
      this.$nextTick(() => {
        try {
          this.$refs.lockDetailPopup && this.$refs.lockDetailPopup.open()
        } catch (e) {}
      }) // 打开弹窗（中文注释）
    },
    // 关闭配置弹窗（中文注释）
    closeLockDetailModal() {
      this.showLockDetailModal = false
      try {
        this.$refs.lockDetailPopup && this.$refs.lockDetailPopup.close()
      } catch (e) {}
    },
    // 保存成功回调：关闭弹窗并刷新锁列表（中文注释）
    async onLockSaved() {
      this.closeLockDetailModal()
      try {
        await this.loadList()
      } catch (e) {}
      uni.showToast({ title: '已保存并刷新', icon: 'success' })
    },

    // ========== 房间绑定相关方法 ==========（中文注释）

    // 初始化酒店ID（从本地存储获取）（中文注释）
    initHotelId() {
      try {
        // 从 fangtai_hotel 获取酒店信息（中文注释）
        const hotelData = uni.getStorageSync('fangtai_hotel')

        if (hotelData) {
          // 数据可能是字符串或对象（中文注释）
          const hotel =
            typeof hotelData === 'string' ? JSON.parse(hotelData) : hotelData

          if (hotel && hotel.hotel_id) {
            this.hotelId = hotel.hotel_id
          } else {
            console.error('❌ 酒店数据格式错误，缺少 hotel_id')
            this.showNoHotelError()
          }
        } else {
          console.error('❌ 未找到 fangtai_hotel，请先登录')
          this.showNoHotelError()
        }
      } catch (e) {
        console.error('❌ 获取酒店ID异常:', e)
        this.showNoHotelError()
      }
    },

    // 显示无酒店信息错误（中文注释）
    showNoHotelError() {
      uni.showToast({
        title: '未找到酒店信息，请先登录',
        icon: 'none',
        duration: 3000,
      })
    },

    // 加载房间列表（按房型分组）（中文注释）
    async loadRoomList() {
      if (!this.hotelId) {
        uni.showToast({ title: '未获取到酒店ID', icon: 'none' })
        return
      }

      try {
        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'get_room_list',
            data: { hotel_id: this.hotelId },
          },
        })
        const r = res.result || {}
        if (r.code === 0 && r.data) {
          this.roomGroups = r.data.groups || []
        } else {
          console.error('❌ 加载房间列表失败')
          console.error('错误码:', r.code)
          console.error('错误信息:', r.message)
          uni.showToast({
            title: r.message || '加载房间列表失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (e) {
        console.error('❌ loadRoomList 异常:', e)
        uni.showToast({
          title: '加载房间列表异常:' + e.message,
          icon: 'none',
          duration: 3000,
        })
      }
    },

    // 加载所有锁的绑定关系（中文注释）
    async loadLockBindings() {
      if (!this.hotelId || !this.list || this.list.length === 0) return

      const bindingsMap = {}

      for (const lock of this.list) {
        try {
          const res = await uniCloud.callFunction({
            name: 'ttlock-manager',
            data: {
              action: 'get_lock_binding',
              data: {
                lock_id: lock.lockId,
                hotel_id: this.hotelId,
                lock_brand: this.LOCK_BRAND,
              },
            },
          })

          const r = res.result || {}
          if (r.code === 0 && r.data && r.data.binding) {
            bindingsMap[lock.lockId] = r.data.binding.room_id
          }
        } catch (e) {
          console.error('查询锁绑定失败:', lock.lockId, e)
        }
      }

      this.lockBindings = bindingsMap
    },

    // 获取锁当前绑定的房间ID（中文注释）
    getLockRoomId(lockId) {
      return this.lockBindings[lockId] || ''
    },

    // 获取房间显示名称（中文注释）
    getRoomDisplayName(room) {
      if (!room) return ''
      if (room.is_bound) {
        return `${room.room_number}(${room.lock_brand})`
      }
      return room.room_number
    },

    // 处理下拉框变化事件（中文注释）
    handleRoomSelectChange(e, lockItem) {
      // 尝试多种方式获取值（中文注释）
      let newRoomId = ''

      // 方式1: 从事件对象获取（中文注释）
      if (e.target && e.target.value !== undefined && e.target.value !== '') {
        newRoomId = e.target.value
      } else if (
        e.detail &&
        e.detail.value !== undefined &&
        e.detail.value !== ''
      ) {
        newRoomId = e.detail.value
      } else if (
        e.currentTarget &&
        e.currentTarget.value !== undefined &&
        e.currentTarget.value !== ''
      ) {
        newRoomId = e.currentTarget.value
      } else if (
        e.mp &&
        e.mp.detail &&
        e.mp.detail.value !== undefined &&
        e.mp.detail.value !== ''
      ) {
        newRoomId = e.mp.detail.value
      } else {
        // 方式2: 直接从 DOM 元素获取（兜底方案）（中文注释）
        if (e.target) {
          const selectEl = e.target
          if (selectEl.tagName === 'SELECT') {
            newRoomId = selectEl.value || ''
          } else if (selectEl.selectedIndex !== undefined) {
            const options = selectEl.options || []
            const selected = options[selectEl.selectedIndex]
            newRoomId = selected ? selected.value : ''
          }
        }

        // 方式3: 通过 lockId 查找对应的 select 元素（最后的兜底）（中文注释）
        if (!newRoomId && lockItem && lockItem.lockId) {
          const selector = `select[data-lock-id="${lockItem.lockId}"]`
          const selectEl = document.querySelector(selector)
          if (selectEl) {
            newRoomId = selectEl.value || ''
          }
        }
      }
      // 调用处理方法（中文注释）
      this.onRoomChange(lockItem, newRoomId)
    },

    // 处理房间选择变化（中文注释）
    async onRoomChange(lockItem, newRoomId) {
      const lockId = lockItem.lockId
      const lockAlias = lockItem.lockAlias || `锁${lockId}`
      const currentRoomId = this.getLockRoomId(lockId)

      // 如果选择的是"未绑定"（中文注释）
      if (newRoomId === '' || newRoomId === null || newRoomId === undefined) {
        if (!this.canUnbind) {
          uni.showToast({ title: '无权解绑房间', icon: 'none' })
          this.$forceUpdate()
          return
        } // 权限校验（中文注释）
        if (!currentRoomId) {
          uni.showToast({ title: '该锁未绑定房间', icon: 'none' })
          return
        }
        // 确认解绑（中文注释）
        const confirmed = await new Promise((resolve) => {
          uni.showModal({
            title: '确认解绑',
            content: `确定要解除锁"${lockAlias}"的房间绑定吗？`,
            success: (res) => {
              resolve(res.confirm)
            },
          })
        })

        if (!confirmed) {
          // 用户取消，恢复原值（中文注释）
          this.$forceUpdate()
          return
        }
        // 执行解绑（中文注释）
        await this.unbindLock(lockId, lockAlias)
        return
      }

      // 如果选择了具体房间（中文注释）

      if (currentRoomId === newRoomId) {
        uni.showToast({ title: '已绑定到该房间', icon: 'none' })
        return
      }

      // 查找新房间信息（中文注释）
      let selectedRoom = null
      let selectedRoomGroup = null
      for (const group of this.roomGroups) {
        selectedRoom = group.rooms.find((r) => r.room_id === newRoomId)
        if (selectedRoom) {
          selectedRoomGroup = group
          break
        }
      }

      if (!selectedRoom || !selectedRoomGroup) {
        console.error('新房间信息未找到，newRoomId:', newRoomId)
        uni.showToast({ title: '房间信息未找到', icon: 'none', duration: 3000 })
        return
      }

      // 检查是否是切换绑定（锁已绑定其他房间）（中文注释）
      if (currentRoomId) {
        if (!this.canUnbind || !this.canBind) {
          uni.showToast({ title: '无权切换绑定', icon: 'none' })
          this.$forceUpdate()
          return
        } // 同时需要解绑与绑定权限（中文注释）
        // 查找原房间信息（中文注释）
        let currentRoom = null
        let currentRoomGroup = null
        for (const group of this.roomGroups) {
          currentRoom = group.rooms.find((r) => r.room_id === currentRoomId)
          if (currentRoom) {
            currentRoomGroup = group
            break
          }
        }

        if (!currentRoom || !currentRoomGroup) {
          console.error('原房间信息未找到，currentRoomId:', currentRoomId)
          uni.showToast({
            title: '原房间信息未找到',
            icon: 'none',
            duration: 3000,
          })
          return
        }
        // 确认切换绑定（中文注释）
        const confirmed = await new Promise((resolve) => {
          uni.showModal({
            title: '确认切换绑定',
            content: `确定要将锁"${lockAlias}"从"${currentRoom.room_number}【${currentRoomGroup.spec_name}】"切换到"${selectedRoom.room_number}【${selectedRoomGroup.spec_name}】"吗？`,
            success: (res) => {
              resolve(res.confirm)
            },
          })
        })

        if (!confirmed) {
          // 用户取消，恢复原值（中文注释）
          this.$forceUpdate()
          return
        }
        // 先解绑原房间（中文注释）
        await this.unbindLock(lockId, lockAlias)

        // 再绑定到新房间（中文注释）
        await this.bindLock(
          lockId,
          lockAlias,
          newRoomId,
          selectedRoom.room_number,
        )
      } else {
        if (!this.canBind) {
          uni.showToast({ title: '无权绑定房间', icon: 'none' })
          this.$forceUpdate()
          return
        } // 权限校验（中文注释）
        // 确认新绑定（中文注释）
        const confirmed = await new Promise((resolve) => {
          uni.showModal({
            title: '确认绑定',
            content: `确定要将锁"${lockAlias}"绑定到房间"${selectedRoom.room_number}【${selectedRoomGroup.spec_name}】"吗？`,
            success: (res) => {
              resolve(res.confirm)
            },
          })
        })

        if (!confirmed) {
          // 用户取消，恢复原值（中文注释）
          this.$forceUpdate()
          return
        }
        // 执行新绑定（中文注释）
        await this.bindLock(
          lockId,
          lockAlias,
          newRoomId,
          selectedRoom.room_number,
        )
      }
    },

    // 绑定锁到房间（中文注释）
    async bindLock(lockId, lockAlias, roomId, roomNumber) {
      try {
        // 获取操作员信息（中文注释）
        const operaterInfo = uni.getStorageSync('fangtai_operater') || {} // 从本地存储读取操作员信息（中文注释）
        const operaterId = operaterInfo.operater_id || '' // 获取操作员ID（中文注释）

        uni.showLoading({ title: '绑定中...' })
        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'bind_room',
            data: {
              lock_id: lockId,
              lock_name: lockAlias,
              hotel_id: this.hotelId,
              room_id: roomId,
              lock_brand: this.LOCK_BRAND,
              operater_id: operaterId, // 传递操作员ID（中文注释）
            },
          },
        })
        uni.hideLoading()
        const r = res.result || {}
        if (r.code === 0) {
          // 更新本地绑定映射（中文注释）
          this.lockBindings = { ...this.lockBindings, [lockId]: roomId }

          uni.showToast({
            title: `成功绑定到房间${roomNumber}`,
            icon: 'success',
            duration: 2000,
          })

          // 重新加载房间列表（更新可用状态）（中文注释）
          await this.loadRoomList()
        } else {
          console.error('❌ 绑定失败')
          console.error('错误码:', r.code)
          console.error('错误信息:', r.message)
          console.error('详细数据:', r.data)
          uni.showToast({
            title: r.message || '绑定失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('❌ bindLock 异常:', e)
        console.error('异常详情:', e.message, e.stack)
        uni.showToast({
          title: '绑定失败: ' + e.message,
          icon: 'none',
          duration: 3000,
        })
      }
    },

    // 解绑锁（中文注释）
    async unbindLock(lockId, lockAlias) {
      try {
        // 获取操作员信息（中文注释）
        const operaterInfo = uni.getStorageSync('fangtai_operater') || {} // 从本地存储读取操作员信息（中文注释）
        const operaterId = operaterInfo.operater_id || '' // 获取操作员ID（中文注释）

        uni.showLoading({ title: '解绑中...' })
        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'unbind_room',
            data: {
              lock_id: lockId,
              hotel_id: this.hotelId,
              lock_brand: this.LOCK_BRAND,
              operater_id: operaterId, // 传递操作员ID（中文注释）
            },
          },
        })
        uni.hideLoading()
        const r = res.result || {}
        if (r.code === 0) {
          // 更新本地绑定映射（中文注释）
          const newBindings = { ...this.lockBindings }
          delete newBindings[lockId]
          this.lockBindings = newBindings

          uni.showToast({
            title: `已解除锁"${lockAlias}"的绑定`,
            icon: 'success',
            duration: 2000,
          })

          // 重新加载房间列表（更新可用状态）（中文注释）
          await this.loadRoomList()
        } else {
          console.error('❌ 解绑失败')
          console.error('错误码:', r.code)
          console.error('错误信息:', r.message)
          uni.showToast({
            title: r.message || '解绑失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('❌ unbindLock 异常:', e)
        console.error('异常详情:', e.message, e.stack)
        uni.showToast({
          title: '解绑失败: ' + e.message,
          icon: 'none',
          duration: 3000,
        })
      }
    },

    // ========== 左侧菜单导航方法 ==========（中文注释）

    // 导航到通通锁页面（当前页面，刷新）（中文注释）
    goTtLocks() {
      // 当前已经在通通锁页面，可以选择刷新（中文注释）
      this.pageNo = 1
      this.loadList()
    },

    // ========== 复制功能 ==========（中文注释）

    // 复制文本到剪贴板（中文注释）
    copyText(text) {
      if (!text || text === '-' || text === '') {
        uni.showToast({ title: '无内容可复制', icon: 'none', duration: 1500 })
        return
      }

      // H5环境使用 Clipboard API（中文注释）
      // #ifdef H5
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(String(text))
          .then(() => {
            uni.showToast({
              title: '复制成功',
              icon: 'success',
              duration: 1500,
            })
          })
          .catch(() => {
            // 降级方案（中文注释）
            this.copyTextFallback(text)
          })
      } else {
        this.copyTextFallback(text)
      }
      // #endif

      // 小程序和APP环境使用uni API（中文注释）
      // #ifndef H5
      uni.setClipboardData({
        data: String(text),
        success: () => {
          uni.showToast({ title: '复制成功', icon: 'success', duration: 1500 })
        },
        fail: () => {
          uni.showToast({ title: '复制失败', icon: 'none', duration: 1500 })
        },
      })
      // #endif
    },

    // 降级复制方案（中文注释）
    copyTextFallback(text) {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = String(text)
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        const success = document.execCommand('copy')
        document.body.removeChild(textarea)

        if (success) {
          uni.showToast({ title: '复制成功', icon: 'success', duration: 1500 })
        } else {
          uni.showToast({ title: '复制失败', icon: 'none', duration: 1500 })
        }
      } catch (e) {
        uni.showToast({ title: '复制失败', icon: 'none', duration: 1500 })
      }
    },
  },
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f7fa;
}
.layout {
  flex: 1;
  display: flex;
  min-height: 0;
}

/* 左侧菜单样式（中文注释） */
.sidebar {
  width: 200px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-right: 1px solid #e1e5e9;
  overflow-y: auto;
}
.menu-section {
  padding: 16px 0;
}
.menu-title {
  padding: 0 16px 10px 16px;
  font-size: 12px;
  font-weight: 600;
  color: #7f8c8d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  margin: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.menu-item:hover {
  background: linear-gradient(135deg, #ebf3fd 0%, #d6eaf8 100%);
}
.menu-item.active {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: #fff;
  box-shadow: 0 2px 6px rgba(52, 152, 219, 0.3);
}
.menu-icon {
  font-size: 16px;
  margin-right: 10px;
}
.menu-text {
  font-size: 14px;
  font-weight: 500;
}
.menu-item.active .menu-text {
  color: #fff;
}
.menu-item:not(.active) .menu-text {
  color: #2c3e50;
}

.main {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}
.toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.field-group {
  display: flex;
  gap: 6px;
  align-items: center;
}
.input {
  height: 34px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  padding: 0 10px;
  background: #fff;
}
.btn {
  height: 34px;
  line-height: 34px;
  padding: 0 14px;
  border: 1px solid #3498db;
  border-radius: 6px;
  background: #3498db;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.btn.minor {
  background: #fff;
  color: #34495e;
  border-color: #d5dbdb;
  padding: 0 10px;
  font-size: 12px;
}
.table {
  width: 100%;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 8px;
}
.thead,
.tr {
  display: grid;
  grid-template-columns: 150px 120px 170px 140px 180px 64px 150px 130px 150px 70px 70px 70px;
  align-items: center;
}
.thead {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
  padding: 10px;
  border-bottom: 1px solid #e8ecef;
  font-size: 12px;
}
.tr {
  padding: 10px;
  border-bottom: 1px solid #f0f2f4;
  font-size: 12px;
  color: #2c3e50;
}
.th,
.td {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.td.copyable {
  cursor: pointer;
  transition: all 0.2s ease;
}
.td.copyable:hover {
  background: linear-gradient(135deg, #ebf3fd 0%, #d6eaf8 100%);
  color: #2980b9;
}
.td.copyable:active {
  background: #d6eaf8;
}
.empty {
  padding: 16px;
  color: #909399;
  text-align: center;
}
.pager {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
}
.page-info {
  color: #2c3e50;
  font-size: 12px;
}

/* 列宽度定义（中文注释） */
.w64 {
  width: 64px;
}
.w70 {
  width: 70px;
}
.w80 {
  width: 80px;
}
.w90 {
  width: 90px;
}
.w100 {
  width: 100px;
}
.w120 {
  width: 120px;
}
.w130 {
  width: 130px;
}
.w140 {
  width: 140px;
}
.w150 {
  width: 150px;
}
.w160 {
  width: 160px;
}
.w170 {
  width: 170px;
}
.w180 {
  width: 180px;
}
.w200 {
  width: 200px;
}
.w220 {
  width: 220px;
}

/* 房间选择框样式（中文注释） */
.room-select {
  width: 100%;
  max-width: 160px;
  height: 28px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 6px;
  background: #fff;
  font-size: 12px;
  color: #2c3e50;
  cursor: pointer;
}
.room-select:hover {
  border-color: #3498db;
}
.room-select:focus {
  outline: none;
  border-color: #3498db;
}
.room-select option {
  font-size: 12px;
  padding: 4px 0;
}
.room-select optgroup {
  font-weight: 600;
  color: #606266;
}
</style>
