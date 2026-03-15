<template>
  <!-- 页面容器：参考房态订单列表的整体布局 -->
  <view class="container">
    <!-- 根容器 -->
    <FangtaiNavHeader active="clean" />
    <!-- 顶部导航，激活清扫菜单 -->
    <view class="body">
      <!-- 主体区域 -->
      <CleanNavMenu active="cleaners" />
      <!-- 左侧清扫菜单：激活清扫人员 -->
      <view class="main">
        <!-- 右侧主内容 -->
        <!-- 顶部工具条：右上角按钮与关键字查询 -->
        <view class="tools-bar">
          <!-- 工具栏容器 -->
          <view class="tools-left">
            <!-- 左侧：操作按钮区 -->
            <button class="primary-btn" @click="openAddModal">
              新增清扫人员
            </button>
            <!-- 新增按钮（改为弹窗） -->
          </view>
          <view class="tools-right">
            <!-- 右侧：查询区，靠右对齐 -->
            <input
              class="input"
              v-model="keyword"
              placeholder="查询：账号/姓名"
            />
            <!-- 关键字输入 -->
            <button class="query-btn" @click="fetch">查询</button>
            <!-- 查询按钮 -->
          </view>
        </view>

        <!-- 列表表格：参考订单列表样式栅格 -->
        <view class="table">
          <!-- 表格容器 -->
          <view class="thead">
            <!-- 表头行 -->
            <text class="th">序号</text>
            <!-- 列：序号 -->
            <text class="th">账号</text>
            <!-- 列：账号 -->
            <text class="th">姓名</text>
            <!-- 列：姓名 -->
            <text class="th">状态</text>
            <!-- 列：状态 -->
            <text class="th">余额</text>
            <!-- 列：余额 -->
            <text class="th">类型</text>
            <!-- 列：类型 -->
            <text class="th">每日上限</text>
            <!-- 列：上限 -->
            <text class="th">优先级</text>
            <!-- 列：优先级 -->
            <text class="th th-ops">操作</text>
            <!-- 列：操作 -->
          </view>
          <view class="tbody">
            <!-- 表体区域，滚动 -->
            <view v-if="loading" class="state">加载中...</view>
            <!-- 加载态 -->
            <view v-else-if="!rows.length" class="state">暂无数据</view>
            <!-- 空态 -->
            <view class="tr" v-for="(row, idx) in rows" :key="row.cleaner_id">
              <!-- 数据行 -->
              <text class="td">{{ (page - 1) * pageSize + idx + 1 }}</text>
              <!-- 序号：随分页递增 -->
              <text class="td">{{ row.account }}</text>
              <!-- 账号 -->
              <text class="td">{{ row.person_name || '-' }} </text>
              <!-- 姓名 -->
              <text class="td">{{ row.status }}</text>
              <!-- 状态 -->
              <text class="td">{{ formatMoney(row.balance) }}</text>
              <!-- 余额 -->
              <text class="td">{{ row.type }}</text>
              <!-- 类型 -->
              <text class="td">{{ row.daily_room_limit }}</text>
              <!-- 上限 -->
              <text class="td">{{ row.priority }}</text>
              <!-- 优先级 -->
              <view class="td ops">
                <!-- 操作按钮区 -->
                <button class="link-btn" @click="openEditModal(row)">
                  编辑
                </button>
                <!-- 编辑（弹窗） -->
                <button class="link-btn" @click="openPriorityModal(row)">
                  优先级
                </button>
                <!-- 优先级（弹窗） -->
                <button class="link-btn" @click="openBalanceOpModal(row)">
                  余额
                </button>
                <!-- 余额操作（弹窗） -->
                <button class="link-btn" @click="openRecordsModal(row)">
                  流水
                </button>
                <!-- 流水（弹窗） -->
                <button class="danger-btn" @click="remove(row)">删除</button>
                <!-- 删除 -->
              </view>
            </view>
          </view>
        </view>

        <!-- 分页控件：简化版 -->
        <view class="pager">
          <!-- 分页容器 -->
          <button
            class="pg-btn"
            :disabled="page <= 1"
            @click="changePage(page - 1)"
          >
            上一页
          </button>
          <!-- 上一页 -->
          <text class="pg-info"
            >第 {{ page }} / {{ totalPages }} 页，共 {{ total }} 条</text
          >
          <!-- 页信息 -->
          <button
            class="pg-btn"
            :disabled="page >= totalPages"
            @click="changePage(page + 1)"
          >
            下一页
          </button>
          <!-- 下一页 -->
        </view>

        <!-- ========== 新增清扫人员弹窗（合并到主模板内） ========== -->
        <uni-popup
          ref="addPopup"
          type="center"
          :mask-click="false"
          v-if="showAddModal"
        >
          <view class="modal-wrapper form-modal">
            <!-- 弹窗包裹容器：表单弹窗尺寸更大 -->
            <view class="modal-header">
              <!-- 顶部标题与操作按钮 -->
              <text class="modal-title">新增清扫人员</text>
              <view class="modal-actions">
                <button class="btn-primary" @click="submitAdd">提交</button>
                <button class="btn-plain" @click="closeAddModal">关闭</button>
              </view>
            </view>
            <view class="modal-body">
              <!-- 表单主体 -->
              <view class="form-grid">
                <!-- 双列布局 -->
                <view class="box">
                  <!-- 左列方框：cleaner 表单 -->
                  <view class="group">
                    <view class="row"
                      ><text class="label required">账号</text
                      ><input
                        class="input"
                        v-model="addForm.account"
                        placeholder="请输入账号"
                    /></view>
                    <view class="row"
                      ><text class="label required">密码</text
                      ><input
                        class="input"
                        type="password"
                        v-model="addForm.password"
                        placeholder="请输入密码"
                    /></view>
                    <view class="row"
                      ><text class="label required">状态</text>
                      <!-- #ifdef H5 -->
                      <select class="picker-select" v-model="addForm.status">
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
                        class="picker"
                        :range="statusOptions"
                        :value="statusOptions.indexOf(addForm.status)"
                        @change="
                          (e) =>
                            (addForm.status = statusOptions[e.detail.value])
                        "
                        ><view class="picker-display">{{
                          addForm.status
                        }}</view></picker
                      >
                      <!-- #endif -->
                    </view>
                    <view class="row"
                      ><text class="label required">类型</text>
                      <!-- #ifdef H5 -->
                      <select class="picker-select" v-model="addForm.type">
                        <option
                          v-for="(item, index) in typeOptions"
                          :key="index"
                          :value="item"
                        >
                          {{ item }}
                        </option>
                      </select>
                      <!-- #endif -->
                      <!-- #ifndef H5 -->
                      <picker
                        class="picker"
                        :range="typeOptions"
                        :value="typeOptions.indexOf(addForm.type)"
                        @change="
                          (e) => (addForm.type = typeOptions[e.detail.value])
                        "
                        ><view class="picker-display">{{
                          addForm.type
                        }}</view></picker
                      >
                      <!-- #endif -->
                    </view>
                    <view class="row">
                      <!-- 每日上限：输入下方展示tips -->
                      <text class="label required">每日上限</text>
                      <view class="field">
                        <input
                          class="input"
                          type="number"
                          v-model="addForm.daily_room_limit"
                          placeholder="10"
                        />
                        <view
                          class="field-tip"
                          :class="debugTips ? 'debug-tip-outline' : ''"
                          >每日清扫人员的清扫房间上限数量，超出上限，系统会安排给其他清扫人员。</view
                        >
                      </view>
                    </view>
                    <view class="row">
                      <!-- 优先级：下方展示tips -->
                      <text class="label required">优先级</text>
                      <view class="field">
                        <!-- #ifdef H5 -->
                        <select
                          class="picker-select"
                          v-model="addForm.priority"
                        >
                          <option
                            v-for="(item, index) in priorityOptions"
                            :key="index"
                            :value="item"
                          >
                            {{ item }}
                          </option>
                        </select>
                        <!-- #endif -->
                        <!-- #ifndef H5 -->
                        <picker
                          class="picker"
                          :range="priorityOptions"
                          :value="priorityOptions.indexOf(addForm.priority)"
                          @change="
                            (e) =>
                              (addForm.priority =
                                priorityOptions[e.detail.value])
                          "
                          ><view class="picker-display">{{
                            addForm.priority
                          }}</view></picker
                        >
                        <!-- #endif -->
                        <view
                          class="field-tip"
                          :class="debugTips ? 'debug-tip-outline' : ''"
                          >系统会根据优先级别给清扫人员派送清扫订单。</view
                        >
                      </view>
                    </view>
                    <view class="row"
                      ><text class="label">所属区域</text
                      ><view class="static">{{
                        hotelAreaName || hotelAreaId || '-'
                      }}</view></view
                    >
                    <view class="row"
                      ><text class="label">简介</text
                      ><textarea
                        class="textarea"
                        v-model="addForm.introduction"
                        placeholder="人员简介（可选）"
                      />
                    </view>
                  </view>
                </view>
                <view class="box">
                  <!-- 右列方框：person 表单 -->
                  <view class="group">
                    <view class="row"
                      ><text class="label required">人员姓名</text
                      ><input
                        class="input"
                        v-model="addForm.person_name"
                        placeholder="请输入人员姓名"
                    /></view>
                    <view class="row"
                      ><text class="label">手机号</text
                      ><input
                        class="input"
                        v-model="addForm.person_phone"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">证件号</text
                      ><input
                        class="input"
                        v-model="addForm.person_id_card"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">紧急联系人</text
                      ><input
                        class="input"
                        v-model="addForm.emergency_contact"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">紧急电话</text
                      ><input
                        class="input"
                        v-model="addForm.emergency_phone"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">住址</text
                      ><input
                        class="input"
                        v-model="addForm.person_address"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">入职时间</text>
                      <uni-datetime-picker
                        v-model="addJoinTimeStr"
                        type="date"
                        :clear-icon="true"
                        placeholder="选择入职日期"
                        @change="onPickJoinDate"
                        class="date-picker-input"
                      />
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </uni-popup>

        <!-- ========== 编辑清扫人员弹窗 ========== -->
        <uni-popup
          ref="editPopup"
          type="center"
          :mask-click="false"
          v-if="showEditModal"
        >
          <view class="modal-wrapper form-modal">
            <!-- 弹窗包裹容器：表单弹窗尺寸更大 -->
            <view class="modal-header">
              <!-- 顶部标题与操作按钮 -->
              <text class="modal-title">编辑清扫人员</text>
              <view class="modal-actions">
                <button class="btn-primary" @click="submitEdit">保存</button>
                <button class="btn-plain" @click="closeEditModal">关闭</button>
              </view>
            </view>
            <view class="modal-body">
              <!-- 表单主体，与新增基本一致 -->
              <view class="form-grid">
                <!-- 双列布局 -->
                <view class="box">
                  <!-- 左列方框：cleaner 表单 -->
                  <view class="group">
                    <view class="row"
                      ><text class="label required">账号</text
                      ><input
                        class="input"
                        v-model="editForm.account"
                        placeholder="请输入账号"
                    /></view>
                    <view class="row">
                      <!-- 密码：不输入则不修改 -->
                      <text class="label">密码</text>
                      <view class="field">
                        <input
                          class="input"
                          type="password"
                          v-model="editForm.password"
                          placeholder="不输入则不修改密码"
                        />
                        <view
                          class="field-tip"
                          :class="debugTips ? 'debug-tip-outline' : ''"
                          >不输入密码，则维持原密码不变</view
                        >
                      </view>
                    </view>
                    <view class="row"
                      ><text class="label required">状态</text>
                      <!-- #ifdef H5 -->
                      <select class="picker-select" v-model="editForm.status">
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
                        class="picker"
                        :range="statusOptions"
                        :value="statusOptions.indexOf(editForm.status)"
                        @change="
                          (e) =>
                            (editForm.status = statusOptions[e.detail.value])
                        "
                        ><view class="picker-display">{{
                          editForm.status
                        }}</view></picker
                      >
                      <!-- #endif -->
                    </view>
                    <view class="row"
                      ><text class="label required">类型</text>
                      <!-- #ifdef H5 -->
                      <select class="picker-select" v-model="editForm.type">
                        <option
                          v-for="(item, index) in typeOptions"
                          :key="index"
                          :value="item"
                        >
                          {{ item }}
                        </option>
                      </select>
                      <!-- #endif -->
                      <!-- #ifndef H5 -->
                      <picker
                        class="picker"
                        :range="typeOptions"
                        :value="typeOptions.indexOf(editForm.type)"
                        @change="
                          (e) => (editForm.type = typeOptions[e.detail.value])
                        "
                        ><view class="picker-display">{{
                          editForm.type
                        }}</view></picker
                      >
                      <!-- #endif -->
                    </view>
                    <view class="row">
                      <!-- 每日上限：下方tips -->
                      <text class="label required">每日上限</text>
                      <view class="field">
                        <input
                          class="input"
                          type="number"
                          v-model="editForm.daily_room_limit"
                        />
                        <view
                          class="field-tip"
                          :class="debugTips ? 'debug-tip-outline' : ''"
                          >每日清扫人员的清扫房间上限数量，超出上限，系统会安排给其他清扫人员。</view
                        >
                      </view>
                    </view>
                    <view class="row">
                      <!-- 优先级：下方tips -->
                      <text class="label required">优先级</text>
                      <view class="field">
                        <!-- #ifdef H5 -->
                        <select
                          class="picker-select"
                          v-model="editForm.priority"
                        >
                          <option
                            v-for="(item, index) in priorityOptions"
                            :key="index"
                            :value="item"
                          >
                            {{ item }}
                          </option>
                        </select>
                        <!-- #endif -->
                        <!-- #ifndef H5 -->
                        <picker
                          class="picker"
                          :range="priorityOptions"
                          :value="priorityOptions.indexOf(editForm.priority)"
                          @change="
                            (e) =>
                              (editForm.priority =
                                priorityOptions[e.detail.value])
                          "
                          ><view class="picker-display">{{
                            editForm.priority
                          }}</view></picker
                        >
                        <!-- #endif -->
                        <view
                          class="field-tip"
                          :class="debugTips ? 'debug-tip-outline' : ''"
                          >系统会根据优先级别给清扫人员派送清扫订单。</view
                        >
                      </view>
                    </view>
                    <view class="row"
                      ><text class="label">所属区域</text
                      ><view class="static">{{
                        hotelAreaName || hotelAreaId || '-'
                      }}</view></view
                    >
                    <view class="row"
                      ><text class="label">简介</text
                      ><textarea
                        class="textarea"
                        v-model="editForm.introduction"
                        placeholder="人员简介（可选）"
                      />
                    </view>
                  </view>
                </view>
                <view class="box">
                  <!-- 右列方框：person 表单 -->
                  <view class="group">
                    <view class="row"
                      ><text class="label required">人员姓名</text
                      ><input
                        class="input"
                        v-model="editForm.person_name"
                        placeholder="请输入人员姓名"
                    /></view>
                    <view class="row"
                      ><text class="label">手机号</text
                      ><input
                        class="input"
                        v-model="editForm.person_phone"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">证件号</text
                      ><input
                        class="input"
                        v-model="editForm.person_id_card"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">紧急联系人</text
                      ><input
                        class="input"
                        v-model="editForm.emergency_contact"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">紧急电话</text
                      ><input
                        class="input"
                        v-model="editForm.emergency_phone"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">住址</text
                      ><input
                        class="input"
                        v-model="editForm.person_address"
                        placeholder="未填将默认111"
                    /></view>
                    <view class="row"
                      ><text class="label">入职时间</text
                      ><view class="static">{{
                        editJoinTimeStr || '-'
                      }}</view></view
                    >
                  </view>
                </view>
              </view>
            </view>
          </view>
        </uni-popup>

        <!-- ========== 区域优先级弹窗 ========== -->
        <uni-popup
          ref="prioPopup"
          type="center"
          :mask-click="false"
          v-if="showPrioModal"
        >
          <view class="modal-wrapper priority-modal">
            <!-- 弹窗包裹容器：优先级弹窗更小 -->
            <view class="modal-header">
              <text class="modal-title"
                >区域优先级（{{ prioCleanerName || '-' }}）</text
              >
              <view class="modal-actions">
                <button class="btn-primary" @click="savePriority">保存</button>
                <button class="btn-plain" @click="closePrioModal">关闭</button>
              </view>
            </view>
            <view class="modal-body">
              <view class="group">
                <view class="row"
                  ><text class="label">酒店区域</text
                  ><view class="static">{{
                    hotelAreaName || hotelAreaId || '-'
                  }}</view></view
                >
                <view class="row"
                  ><text class="label">优先级</text>
                  <!-- #ifdef H5 -->
                  <select class="picker-select" v-model="prioValue">
                    <option
                      v-for="(item, index) in priorityOptions"
                      :key="index"
                      :value="item"
                    >
                      {{ item }}
                    </option>
                  </select>
                  <!-- #endif -->
                  <!-- #ifndef H5 -->
                  <picker
                    class="picker"
                    :range="priorityOptions"
                    :value="priorityOptions.indexOf(prioValue)"
                    @change="
                      (e) => (prioValue = priorityOptions[e.detail.value])
                    "
                    ><view class="picker-display">{{ prioValue }}</view></picker
                  >
                  <!-- #endif -->
                </view>
              </view>
            </view>
          </view>
        </uni-popup>

        <!-- ========== 余额操作弹窗 ========== -->
        <uni-popup
          ref="balanceOpPopup"
          type="center"
          :mask-click="false"
          v-if="showBalanceOpModal"
        >
          <view class="modal-wrapper balance-modal">
            <!-- 弹窗包裹容器：宽度减1/3，高度减1/5 -->
            <CleanerBalanceOperation
              :isModal="true"
              :hotelId="modalHotelId"
              :operaterId="modalOperaterId"
              :cleaner="balanceOpCleaner"
              @success="onBalanceOpSuccess"
              @close="closeBalanceOpModal"
            />
          </view>
        </uni-popup>

        <!-- ========== 余额流水弹窗 ========== -->
        <uni-popup
          ref="recordsPopup"
          type="center"
          :mask-click="false"
          v-if="showRecordsModal"
        >
          <view class="modal-wrapper" style="width: 1496px; height: 60vh">
            <!-- 弹窗包裹容器：在1280px基础上宽+1/6， 高保持60vh -->
            <CleanerBalanceRecords
              :isModal="true"
              :cleanerId="recordsCleanerId"
              :cleanerName="recordsCleanerName"
              @close="closeRecordsModal"
            />
          </view>
        </uni-popup>
      </view>
    </view>
  </view>
  <!-- 结束 -->
</template>

<script>
import FangtaiNavHeader from './components/FangtaiNavHeader.vue' // 引入头部
import CleanNavMenu from './components/CleanNavMenu.vue' // 引入左侧清扫菜单
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue' // 引入弹窗组件
import CleanerBalanceOperation from '@/pages/fangtai/cleaner-balance-operation.vue' // 余额操作页面作为子组件（中文注释）
import CleanerBalanceRecords from '@/pages/fangtai/cleaner-balance-records.vue' // 余额流水页面作为子组件（中文注释）
export default {
  // 导出页面
  components: {
    FangtaiNavHeader,
    CleanNavMenu,
    uniPopup,
    CleanerBalanceOperation,
    CleanerBalanceRecords,
  }, // 注册组件
  data() {
    // 数据
    return {
      // 返回初始数据
      debugTips: true, // 是否开启tips调试（显示红框与统计信息）
      tipCountAdd: 0, // 新增弹窗tips数量
      tipCountEdit: 0, // 编辑弹窗tips数量
      keyword: '', // 查询关键字
      rows: [], // 列表数据
      total: 0, // 总条数
      page: 1, // 当前页码
      pageSize: 20, // 每页数量
      loading: false, // 加载状态
      // ========== 新增弹窗相关 ==========
      showAddModal: false, // 是否显示新增弹窗
      hotelAreaId: '', // 酒店所属区域ID（只展示）
      hotelAreaName: '', // 酒店所属区域名称（展示）
      addForm: {
        // 新增表单数据
        account: '', // 账号
        password: '', // 密码
        status: '可接单', // 状态
        type: '全职', // 类型
        daily_room_limit: 10, // 每日上限
        priority: 5, // 优先级
        introduction: '', // 简介
        person_name: '', // 人名
        person_phone: '', // 手机
        person_id_card: '', // 证件
        person_address: '', // 地址
        emergency_contact: '', // 紧急联系人
        emergency_phone: '', // 紧急电话
      },
      statusOptions: ['可接单', '休息中', '禁用'], // 状态选项
      typeOptions: ['全职', '兼职'], // 类型选项
      priorityOptions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // 优先级选项（1-10）
      // ========== 编辑弹窗相关 ==========
      showEditModal: false, // 是否显示编辑弹窗
      editCleanerId: '', // 正在编辑的清扫员ID
      editJoinTimeStr: '', // 编辑：入职时间展示
      editForm: {
        // 编辑表单
        account: '', // 账号
        password: '', // 密码（可空）
        status: '可接单', // 状态
        type: '全职', // 类型
        daily_room_limit: 10, // 每日上限
        priority: 5, // 优先级
        introduction: '', // 简介
        person_name: '', // 人名
        person_phone: '', // 手机
        person_id_card: '', // 证件
        person_address: '', // 地址
        emergency_contact: '', // 紧急联系人
        emergency_phone: '', // 紧急电话
      },
      // ========== 区域优先级弹窗相关 ==========
      showPrioModal: false, // 是否显示优先级弹窗
      prioCleanerId: '', // 清扫员ID
      prioCleanerName: '', // 清扫员姓名
      prioValue: 5, // 优先级值
      // ========== 余额操作弹窗相关 ==========
      showBalanceOpModal: false, // 是否显示余额操作弹窗
      balanceOpCleaner: { id: '', name: '', account: '', balance: 0 }, // 清扫员信息
      balanceOpType: '增加', // 操作类型
      balanceOpAmount: '', // 金额
      balanceOpRemark: '', // 备注
      // ========== 余额流水弹窗相关 ==========
      showRecordsModal: false, // 是否显示流水弹窗
      recordsCleanerId: '', // 清扫员ID
      recordsCleanerName: '', // 清扫员姓名
      records: [], // 流水列表
      recordsLoading: false, // 加载状态
      recordsPage: 1, // 页码
      recordsPageSize: 10, // 页大小
      recordsTotal: 0, // 总数
      recordsTypeOptions: ['全部', '增加', '扣除'], // 类型筛选
      recordsTypeIndex: 0, // 当前类型索引
      // ========== 新增弹窗补充字段 ==========
      addJoinTimeStr: '', // 新增：入职时间显示（字符串格式，如 2023-10-01）
      addJoinTimeTs: 0, // 新增：入职时间时间戳
      // ========== 弹窗共享上下文（供子组件props使用） ==========
      modalHotelId: '', // 弹窗：酒店ID
      modalOperaterId: '', // 弹窗：操作员ID
    }
  },
  created() {
    // 创建时
    this.fetch() // 首次拉取
    // 读取酒店区域（用于展示）
    try {
      const hotel = uni.getStorageSync('fangtai_hotel') || {}
      this.hotelAreaId = hotel.area_id || ''
      this.hotelAreaName = hotel.area_name || hotel.area || ''
    } catch (e) {}
    // 读取弹窗共享上下文（酒店/操作员）
    try {
      const h = uni.getStorageSync('fangtai_hotel') || {}
      this.modalHotelId = h.hotel_id || ''
    } catch (e) {}
    try {
      const o = uni.getStorageSync('fangtai_operater') || {}
      this.modalOperaterId = o.operater_id || ''
    } catch (e) {}
    // 若名称缺失，尝试从库中读取
    if (!this.hotelAreaName && this.hotelAreaId) {
      this.resolveHotelAreaName()
    }
  },
  computed: {
    // 计算属性
    totalPages() {
      // 总页数
      return Math.max(1, Math.ceil(this.total / this.pageSize)) // 计算
    },
    // 余额流水弹窗：总页数（用于分页禁用与显示）
    recordsTotalPages() {
      return Math.max(
        1,
        Math.ceil((this.recordsTotal || 0) / (this.recordsPageSize || 10))
      )
    },
  },
  methods: {
    // 方法
    onBalanceOpSuccess() {
      // 余额操作提交成功：刷新清扫员列表（中文注释）
      try {
        this.fetch()
      } catch (e) {
        /* ignore */
      }
    },
    onBalanceTypeChange(e) {
      // 余额操作-单选变更（中文注释）
      try {
        this.balanceOpType =
          (e && e.detail && e.detail.value) || this.balanceOpType
      } catch (err) {
        /* ignore */
      }
    },
    async fetch() {
      // 拉取列表
      try {
        // 捕获异常
        this.loading = true // 开启加载
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 读取酒店缓存
        if (!hotel.hotel_id) {
          // 无酒店信息
          this.rows = [] // 清空
          this.total = 0 // 清空
          return // 返回
        }
        const payload = {
          // 组装参数
          action: 'list_cleaners', // 操作
          hotel_id: hotel.hotel_id, // 酒店ID
          keyword: this.keyword, // 关键字
          page: this.page, // 页码
          pageSize: this.pageSize, // 页大小
        }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        }) // 调用CF
        if (result && result.code === 0) {
          // 成功
          this.rows = (result.data && result.data.list) || [] // 赋值列表
          this.total = (result.data && result.data.total) || 0 // 赋值总数
        } else {
          // 失败
          this.rows = [] // 清空
          this.total = 0 // 清空
          uni.showToast({
            title: (result && result.message) || '查询失败',
            icon: 'none',
          }) // 提示
        }
      } catch (e) {
        // 异常
        this.rows = [] // 清空
        this.total = 0 // 清空
        uni.showToast({ title: '查询失败', icon: 'none' }) // 提示
        console.error(e) // 打印
      } finally {
        // 收尾
        this.loading = false // 关闭加载
      }
    },
    changePage(p) {
      // 切换页
      this.page = Math.max(1, Math.min(p, this.totalPages)) // 边界
      this.fetch() // 重新拉取
    },
    formatMoney(v) {
      // 金额格式化
      return typeof v === 'number' ? v.toFixed(2) : (Number(v) || 0).toFixed(2) // 两位小数
    },
    // 时间格式化（余额流水弹窗使用）
    formatTime(ts) {
      try {
        const d = new Date(ts)
        const pad = (n) => String(n).padStart(2, '0')
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
          d.getDate()
        )} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      } catch (e) {
        return ''
      }
    },
    openWindow(url, name, w = 980, h = 720) {
      // 打开新窗口
      const y = Math.max(0, (window.screen.height - h) / 2) // 垂直居中
      const x = Math.max(0, (window.screen.width - w) / 2) // 水平居中
      const features = `width=${w},height=${h},left=${x},top=${y},scrollbars=1,resizable=1` // 窗口特性
      window.open(url, name, features) // 打开
    },
    openAddModal() {
      // 打开新增弹窗
      this.showAddModal = true // 显示弹窗
      // 生成今日日期字符串供显示（格式：YYYY-MM-DD）
      try {
        const d = new Date()
        const pad = (n) => String(n).padStart(2, '0')
        this.addJoinTimeStr = `${d.getFullYear()}-${pad(
          d.getMonth() + 1
        )}-${pad(d.getDate())}`
        this.addJoinTimeTs = new Date(
          this.addJoinTimeStr + ' 00:00:00'
        ).getTime()
      } catch (e) {
        this.addJoinTimeStr = ''
        this.addJoinTimeTs = Date.now()
      }
      this.$nextTick(() => {
        try {
          this.$refs.addPopup && this.$refs.addPopup.open()
          this.countTips('add')
        } catch (e) {
          this.countTips('add')
        }
      }) // 打开并统计tips
    },
    closeAddModal() {
      // 关闭新增弹窗
      this.showAddModal = false // 隐藏
      try {
        this.$refs.addPopup && this.$refs.addPopup.close()
      } catch (e) {} // 关闭
    },
    async submitAdd() {
      // 提交新增
      // 基本校验：账号、密码、状态、类型、每日上限、优先级、人员姓名
      if (!this.addForm.account) {
        uni.showToast({ title: '请输入账号', icon: 'none' })
        return
      }
      if (!this.addForm.password) {
        uni.showToast({ title: '请输入密码', icon: 'none' })
        return
      }
      if (!this.addForm.status) {
        uni.showToast({ title: '请选择状态', icon: 'none' })
        return
      }
      if (!this.addForm.type) {
        uni.showToast({ title: '请选择类型', icon: 'none' })
        return
      }
      if (
        this.addForm.daily_room_limit === '' ||
        isNaN(Number(this.addForm.daily_room_limit)) ||
        Number(this.addForm.daily_room_limit) <= 0
      ) {
        uni.showToast({ title: '请输入有效的每日上限', icon: 'none' })
        return
      }
      if (!this.addForm.priority) {
        uni.showToast({ title: '请选择优先级', icon: 'none' })
        return
      }
      if (!this.addForm.person_name) {
        uni.showToast({ title: '请输入人员姓名', icon: 'none' })
        return
      }
      try {
        // 捕获
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未获取到酒店信息', icon: 'none' })
          return
        }
        const payload = {
          // 组装参数
          action: 'add_cleaner', // 动作
          hotel_id: hotel.hotel_id, // 酒店
          account: this.addForm.account, // 账号
          password: this.addForm.password, // 密码
          status: this.addForm.status, // 状态
          type: this.addForm.type, // 类型
          introduction: this.addForm.introduction, // 简介
          area_id: this.hotelAreaId || '', // 区域
          daily_room_limit: Number(this.addForm.daily_room_limit) || 10, // 上限
          priority: Number(this.addForm.priority) || 5, // 优先
          person_name: this.addForm.person_name, // 人名
          person_phone: this.addForm.person_phone || '111', // 手机
          person_id_card: this.addForm.person_id_card || '111', // 证件
          person_address: this.addForm.person_address || '111', // 地址
          emergency_contact: this.addForm.emergency_contact || '111', // 紧急联系人
          emergency_phone: this.addForm.emergency_phone || '111', // 紧急电话
          position: '清洁员', // 岗位
          join_time: this.addJoinTimeTs || Date.now(), // 入职时间
        }
        uni.showLoading({ title: '提交中...' }) // 加载
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        }) // 调CF
        uni.hideLoading() // 关
        if (result && result.code === 0) {
          // 成功
          uni.showToast({ title: '添加成功', icon: 'success' }) // 提示
          this.closeAddModal() // 关闭
          this.fetch() // 刷新列表
          // 重置表单
          this.addForm = {
            account: '',
            password: '',
            status: '可接单',
            type: '全职',
            daily_room_limit: 10,
            priority: 5,
            introduction: '',
            person_name: '',
            person_phone: '',
            person_id_card: '',
            person_address: '',
            emergency_contact: '',
            emergency_phone: '',
          }
        } else {
          // 失败
          uni.showToast({
            title: (result && result.message) || '添加失败',
            icon: 'none',
          }) // 提示
        }
      } catch (e) {
        // 异常
        uni.hideLoading()
        uni.showToast({ title: '提交失败', icon: 'none' })
        console.error(e)
      }
    },
    // 选择入职时间
    onPickJoinDate(e) {
      // 选择日期
      // uni-datetime-picker 返回的是字符串格式 YYYY-MM-DD，需要转为时间戳
      const dateStr = e || this.addJoinTimeStr
      if (dateStr) {
        try {
          this.addJoinTimeTs = new Date(dateStr + ' 00:00:00').getTime()
        } catch (err) {
          this.addJoinTimeTs = Date.now()
        }
      }
    },
    // 解析区域名称
    async resolveHotelAreaName() {
      // 拉取区域名称（经由云函数，避免前端匿名权限）
      try {
        const hotel = uni.getStorageSync('fangtai_hotel') || {}
        if (!this.hotelAreaId) return
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: {
            action: 'get_area_name',
            hotel_id: hotel.hotel_id || 'tmp',
            area_id: this.hotelAreaId,
          },
        })
        if (result && result.code === 0 && result.data && result.data.name)
          this.hotelAreaName = result.data.name
      } catch (e) {
        /* ignore */
      }
    },
    async openEditModal(row) {
      // 打开编辑弹窗
      try {
        // 捕获
        this.editCleanerId = row.cleaner_id // 记录ID
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未获取到酒店信息', icon: 'none' })
          return
        }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: {
            action: 'get_cleaner_detail',
            hotel_id: hotel.hotel_id,
            cleaner_id: row.cleaner_id,
          },
        }) // 拉取详情
        if (result && result.code === 0 && result.data) {
          // 成功
          const d = result.data // 数据
          this.editForm.account = d.account || '' // 账号
          this.editForm.password = '' // 密码清空
          this.editForm.status = d.status || '可接单' // 状态
          this.editForm.type = d.type || '全职' // 类型
          this.editForm.daily_room_limit = d.daily_room_limit || 10 // 上限
          this.editForm.priority = d.priority || 5 // 优先
          this.editForm.introduction = d.introduction || '' // 简介
          this.editForm.person_name = d.person_name || '' // 人名
          this.editForm.person_phone = d.person_phone || '' // 手机
          this.editForm.person_id_card = d.person_id_card || '' // 证件
          this.editForm.person_address = d.person_address || '' // 地址
          // 入职时间展示
          try {
            const ts = d.join_time || d.person_join_time
            if (ts) {
              const dd = new Date(ts)
              const pad = (n) => String(n).padStart(2, '0')
              this.editJoinTimeStr = `${dd.getFullYear()}-${pad(
                dd.getMonth() + 1
              )}-${pad(dd.getDate())}`
            } else {
              this.editJoinTimeStr = ''
            }
          } catch (e) {
            this.editJoinTimeStr = ''
          }
        }
        this.showEditModal = true // 显示
        this.$nextTick(() => {
          try {
            this.$refs.editPopup && this.$refs.editPopup.open()
            this.countTips('edit')
          } catch (e) {
            this.countTips('edit')
          }
        }) // 打开并统计tips
      } catch (e) {
        console.error(e)
        uni.showToast({ title: '加载失败', icon: 'none' })
      }
    },
    closeEditModal() {
      // 关闭编辑
      this.showEditModal = false // 隐藏
      try {
        this.$refs.editPopup && this.$refs.editPopup.close()
      } catch (e) {} // 关闭
    },
    async submitEdit() {
      // 提交编辑
      // 基本校验：账号、状态、类型、每日上限、优先级、人员姓名（密码可空）
      if (!this.editForm.account) {
        uni.showToast({ title: '请输入账号', icon: 'none' })
        return
      }
      if (!this.editForm.status) {
        uni.showToast({ title: '请选择状态', icon: 'none' })
        return
      }
      if (!this.editForm.type) {
        uni.showToast({ title: '请选择类型', icon: 'none' })
        return
      }
      if (
        this.editForm.daily_room_limit === '' ||
        isNaN(Number(this.editForm.daily_room_limit)) ||
        Number(this.editForm.daily_room_limit) <= 0
      ) {
        uni.showToast({ title: '请输入有效的每日上限', icon: 'none' })
        return
      }
      if (!this.editForm.priority) {
        uni.showToast({ title: '请选择优先级', icon: 'none' })
        return
      }
      if (!this.editForm.person_name) {
        uni.showToast({ title: '请输入人员姓名', icon: 'none' })
        return
      }
      try {
        // 捕获
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未获取到酒店信息', icon: 'none' })
          return
        }
        const payload = {
          // 组装
          action: 'update_cleaner', // 动作
          hotel_id: hotel.hotel_id, // 酒店
          cleaner_id: this.editCleanerId, // ID
          account: this.editForm.account, // 账号
          status: this.editForm.status, // 状态
          type: this.editForm.type, // 类型
          introduction: this.editForm.introduction, // 简介
          area_id: this.hotelAreaId || '', // 区域
          daily_room_limit: Number(this.editForm.daily_room_limit) || 10, // 上限
          priority: Number(this.editForm.priority) || 5, // 优先
          person_name: this.editForm.person_name, // 人名
          person_phone: this.editForm.person_phone, // 手机
          person_id_card: this.editForm.person_id_card, // 证件
          person_address: this.editForm.person_address, // 地址
        }
        if (this.editForm.password) payload.password = this.editForm.password // 可选密码
        uni.showLoading({ title: '保存中...' }) // 加载
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        }) // 调CF
        uni.hideLoading() // 关
        if (result && result.code === 0) {
          // 成功
          uni.showToast({ title: '保存成功', icon: 'success' }) // 提示
          this.closeEditModal() // 关闭
          this.fetch() // 刷新
        } else {
          // 失败
          uni.showToast({
            title: (result && result.message) || '保存失败',
            icon: 'none',
          }) // 提示
        }
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: '保存失败', icon: 'none' })
        console.error(e)
      } // 异常
    },

    async openPriorityModal(row) {
      // 打开优先级弹窗
      try {
        // 捕获
        this.prioCleanerId = row.cleaner_id // 记录ID
        this.prioCleanerName = row.person_name || row.account // 记录姓名
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未获取到酒店信息', icon: 'none' })
          return
        }
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: {
            action: 'get_area_priorities',
            hotel_id: hotel.hotel_id,
            cleaner_id: row.cleaner_id,
            hotel_area_id: this.hotelAreaId,
          },
        }) // 拉取
        if (
          result &&
          result.code === 0 &&
          result.data &&
          result.data.areas &&
          result.data.areas[0]
        )
          this.prioValue = Number(result.data.areas[0].priority) || 5 // 赋值
        else this.prioValue = Number(row.priority) || 5 // 兜底
        this.showPrioModal = true // 显示
        this.$nextTick(() => {
          try {
            this.$refs.prioPopup && this.$refs.prioPopup.open()
          } catch (e) {}
        }) // 打开
      } catch (e) {
        console.error(e)
      }
    },
    closePrioModal() {
      // 关闭优先级
      this.showPrioModal = false
      try {
        this.$refs.prioPopup && this.$refs.prioPopup.close()
      } catch (e) {}
    },
    async savePriority() {
      // 保存优先级
      try {
        // 捕获
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未获取到酒店信息', icon: 'none' })
          return
        }
        const payload = {
          action: 'save_area_priorities',
          hotel_id: hotel.hotel_id,
          cleaner_id: this.prioCleanerId,
          area_priorities: [
            {
              area_id: this.hotelAreaId,
              priority: Number(this.prioValue) || 5,
            },
          ],
        } // 参数
        uni.showLoading({ title: '保存中...' }) // 加载
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        }) // 调CF
        uni.hideLoading() // 关
        if (result && result.code === 0) {
          uni.showToast({ title: '保存成功', icon: 'success' })
          this.closePrioModal()
          this.fetch()
        } // 成功
        else {
          uni.showToast({
            title: (result && result.message) || '保存失败',
            icon: 'none',
          })
        } // 失败
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: '保存失败', icon: 'none' })
        console.error(e)
      } // 异常
    },

    openBalanceOpModal(row) {
      // 打开余额操作
      this.balanceOpCleaner = {
        id: row.cleaner_id,
        name: row.person_name || '',
        account: row.account,
        balance: row.balance,
      } // 赋值
      // 刷新弹窗上下文，确保取到最新的hotel/operater（例如切换账号后）
      try {
        const h = uni.getStorageSync('fangtai_hotel') || {}
        this.modalHotelId = h.hotel_id || this.modalHotelId
      } catch (e) {}
      try {
        const o = uni.getStorageSync('fangtai_operater') || {}
        this.modalOperaterId = o.operater_id || this.modalOperaterId
      } catch (e) {}
      this.balanceOpType = '增加' // 默认
      this.balanceOpAmount = '' // 清空
      this.balanceOpRemark = '' // 清空
      this.showBalanceOpModal = true // 显示
      this.$nextTick(() => {
        try {
          this.$refs.balanceOpPopup && this.$refs.balanceOpPopup.open()
        } catch (e) {}
      }) // 打开
    },
    closeBalanceOpModal() {
      // 关闭余额操作
      this.showBalanceOpModal = false
      try {
        this.$refs.balanceOpPopup && this.$refs.balanceOpPopup.close()
      } catch (e) {}
    },
    async submitBalanceOp() {
      // 提交余额操作
      if (
        !this.balanceOpAmount ||
        isNaN(Number(this.balanceOpAmount)) ||
        Number(this.balanceOpAmount) <= 0
      ) {
        uni.showToast({ title: '请输入大于0的金额', icon: 'none' })
        return
      }
      try {
        // 捕获
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        const oper = uni.getStorageSync('fangtai_operater') || {} // 操作员
        if (!hotel.hotel_id) {
          uni.showToast({ title: '未获取到酒店信息', icon: 'none' })
          return
        }
        if (!oper.operater_id) {
          uni.showToast({ title: '未获取到操作员信息', icon: 'none' })
          return
        }
        const payload = {
          action: 'operate_balance',
          hotel_id: hotel.hotel_id,
          cleaner_id: this.balanceOpCleaner.id,
          admin_id: oper.operater_id,
          amount: Number(this.balanceOpAmount),
          type: this.balanceOpType,
          remark: this.balanceOpRemark,
        } // 参数
        uni.showLoading({ title: '处理中...' }) // 加载
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        }) // 调CF
        uni.hideLoading() // 关
        if (result && result.code === 0) {
          uni.showToast({ title: '操作成功', icon: 'success' })
          this.closeBalanceOpModal()
          this.fetch()
        } else {
          uni.showToast({
            title: (result && result.message) || '操作失败',
            icon: 'none',
          })
        }
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: '操作失败', icon: 'none' })
        console.error(e)
      }
    },

    async openRecordsModal(row) {
      // 打开流水列表
      this.recordsCleanerId = row.cleaner_id // 赋值
      this.recordsCleanerName = row.person_name || '' // 赋值
      this.recordsPage = 1 // 重置
      this.recordsTypeIndex = 0 // 重置
      this.showRecordsModal = true // 显示
      this.$nextTick(() => {
        try {
          this.$refs.recordsPopup && this.$refs.recordsPopup.open()
          this.loadRecords()
        } catch (e) {
          this.loadRecords()
        }
      }) // 打开并拉取
    },
    closeRecordsModal() {
      // 关闭流水
      this.showRecordsModal = false
      try {
        this.$refs.recordsPopup && this.$refs.recordsPopup.close()
      } catch (e) {}
    },
    async loadRecords() {
      // 拉取流水
      if (!this.recordsCleanerId) return // 无ID返回
      this.recordsLoading = true // 加载
      try {
        // 捕获
        const payload = {
          action: 'list_balance_records',
          cleaner_id: this.recordsCleanerId,
          page: this.recordsPage,
          pageSize: this.recordsPageSize,
        } // 基本参数
        if (this.recordsTypeIndex > 0)
          payload.type = this.recordsTypeOptions[this.recordsTypeIndex] // 类型筛选
        const { result } = await uniCloud.callFunction({
          name: 'fangtai_cleaner_manage',
          data: payload,
        }) // 调CF
        if (result && result.code === 0) {
          // 成功
          this.records = result.data.list || [] // 列表
          this.recordsTotal = result.data.total || 0 // 总数
        } else {
          // 失败
          this.records = []
          this.recordsTotal = 0
          uni.showToast({
            title: (result && result.message) || '获取失败',
            icon: 'none',
          })
        }
      } catch (e) {
        this.records = []
        this.recordsTotal = 0
        console.error(e)
        uni.showToast({ title: '获取失败', icon: 'none' })
      } finally {
        // 异常
        this.recordsLoading = false
      } // 结束
    },
    changeRecordsPage(p) {
      // 切换流水页
      this.recordsPage = Math.max(1, Math.min(p, this.recordsTotalPages)) // 边界
      this.loadRecords() // 拉取
    },
    async remove(row) {
      // 删除
      try {
        // 捕获
        const ok = await new Promise((resolve) => {
          // 弹窗确认
          uni.showModal({
            // 弹窗
            title: '确认删除', // 标题
            content: `确定删除清扫人员【${
              row.person_name || row.account
            }】吗？`, // 内容
            success: (res) => resolve(!!res.confirm), // 结果
          })
        })
        if (!ok) return // 取消
        const hotel = uni.getStorageSync('fangtai_hotel') || {} // 酒店
        const { result } = await uniCloud.callFunction({
          // 调用CF
          name: 'fangtai_cleaner_manage', // 云函数
          data: {
            action: 'delete_cleaner',
            hotel_id: hotel.hotel_id,
            cleaner_id: row.cleaner_id,
          }, // 参数
        })
        if (result && result.code === 0) {
          // 成功
          uni.showToast({ title: '删除成功', icon: 'success' }) // 提示
          this.fetch() // 刷新
        } else {
          // 失败
          uni.showToast({
            title: (result && result.message) || '删除失败',
            icon: 'none',
          }) // 提示
        }
      } catch (e) {
        // 异常
        uni.showToast({ title: '删除失败', icon: 'none' }) // 提示
        console.error(e) // 打印
      }
    },
    // 统计弹窗内tips数量
    countTips(which) {
      try {
        const root =
          which === 'add' ? this.$refs.addPopup : this.$refs.editPopup
        if (!root) return
        const el = root.$el || root
        const n =
          el && el.querySelectorAll
            ? el.querySelectorAll('.field-tip').length
            : 0
        if (which === 'add') this.tipCountAdd = n
        else this.tipCountEdit = n
        console.log('[cleaner-lst]', which, 'field-tip count =', n)
      } catch (e) {
        console.log('[cleaner-lst] countTips failed', which, e)
      }
    },
  },
}
</script>

<style scoped>
/* 整体布局：参考 fangtai-order-index */
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
} /* 根容器 */
.body {
  flex: 1;
  display: flex;
  overflow: hidden;
} /* 主体区域 */
.main {
  flex: 1;
  padding: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
} /* 主内容 */

/* 顶部工具条：左右分栏，右侧按钮靠右 */
.tools-bar {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 10px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tools-left {
  display: flex;
  gap: 8px;
  align-items: center;
}
.tools-right {
  display: flex;
  gap: 8px;
  align-items: center;
}
.input {
  width: 240px;
  height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 12px;
}
.query-btn {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #3498db;
  color: #2980b9;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #ebf3fd 100%);
  font-size: 13px;
  line-height: 32px;
}
.primary-btn {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #3498db;
  color: #fff;
  border-radius: 4px;
  background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
  font-size: 13px;
  line-height: 32px;
}

/* 表格样式：与订单列表一致的栅格列数与密度 */
.table {
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 6px;
  overflow: visible;
  display: flex;
  flex-direction: column;
}
.thead,
.tr {
  display: grid;
  grid-template-columns: 80px 160px 140px 100px 120px 100px 110px 110px 360px;
  align-items: center;
}
.thead {
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-bottom: 1px solid #e8ecef;
  color: #5a6c7d;
  font-size: 12px;
  font-weight: 600;
}
.tbody {
  max-height: calc(100vh - 260px);
  overflow: auto;
}
.td,
.th {
  padding: 8px 10px;
  color: #2c3e50;
  font-size: 12px;
}
.tr:nth-child(even) {
  background: rgba(235, 243, 253, 0.25);
}
.state {
  padding: 40px;
  text-align: center;
  color: #95a5a6;
  font-size: 14px;
}

/* 操作列按钮样式：参考 op-order 的轻量按钮 */
.ops {
  display: flex;
  gap: 8px;
  align-items: center;
}
.link-btn {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #fff;
  color: #2980b9;
  font-size: 12px;
}
.danger-btn {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #e67e22;
  border-radius: 4px;
  background: #fff7e6;
  color: #d35400;
  font-size: 12px;
}

/* 分页 */
.pager {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-btn {
  min-width: 36px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  color: #5a6c7d;
  font-size: 13px;
}
.pg-info {
  color: #5a6c7d;
  font-size: 12px;
}

/* 滚动条样式：参考 op-order */
.tbody::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.tbody::-webkit-scrollbar-track {
  background: #f1f3f5;
  border-radius: 6px;
}
.tbody::-webkit-scrollbar-thumb {
  background: #c1c7cd;
  border-radius: 6px;
}
.tbody::-webkit-scrollbar-thumb:hover {
  background: #a0a7ae;
}

/* ========== 新增弹窗样式 ========== */
.modal-wrapper {
  width: 820px;
  max-width: 96vw;
  height: 40vh;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.form-modal {
  width: 1150px;
  max-width: 96vw;
  height: 59vh;
} /* 表单弹窗：高度在原基础上提升 1/3 */
.priority-modal {
  width: 600px;
  height: 40vh;
} /* Priority modal: doubled height from 20vh to 40vh */
.balance-modal {
  width: 653px;
  max-width: 96vw;
  height: 432px;
} /* Balance modal: height reduced by 1/4 from 576px */
.modal-header {
  padding: 10px 12px;
  border-bottom: 1px solid #e8ecef;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.modal-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}
.modal-actions {
  display: flex;
  gap: 8px;
}
.btn-plain {
  height: 28px;
  padding: 0 12px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  background: #fff;
  color: #5a6c7d;
  font-size: 12px;
}
.btn-primary {
  height: 28px;
  padding: 0 12px;
  border: 1px solid #3498db;
  border-radius: 4px;
  background: linear-gradient(180deg, #3498db 0%, #2980b9 100%);
  color: #fff;
  font-size: 12px;
}
.modal-body {
  flex: 1;
  overflow: auto;
  padding: 12px;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.box {
  border: 1px solid #e8ecef;
  border-radius: 6px;
  padding: 12px;
  background: #fff;
}
.group {
  display: grid;
  row-gap: 10px;
}
.row {
  display: grid;
  grid-template-columns: 110px 1fr;
  align-items: center;
  column-gap: 10px;
}
.label {
  text-align: right;
  font-size: 12px;
  color: #5a6c7d;
}
.required::before {
  content: '*';
  color: #e74c3c;
  margin-right: 4px;
}
.input {
  height: 32px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 10px;
  font-size: 12px;
  max-width: 260px;
}
.picker {
  height: 32px;
  border: 1px solid #a3c6ee;
  border-radius: 4px;
  display: flex;
  align-items: center;
  padding: 0 8px;
  max-width: 260px;
  background: linear-gradient(180deg, #ffffff 0%, #f0f6ff 100%);
}
.picker-select {
  height: 32px;
  border: 1px solid #a3c6ee;
  border-radius: 4px;
  padding: 0 8px;
  max-width: 260px;
  background: linear-gradient(180deg, #ffffff 0%, #f0f6ff 100%);
  font-size: 12px;
  color: #2c3e50;
  cursor: pointer;
  outline: none;
}
.form-modal .picker-select {
  max-width: 156px;
}
.form-modal .picker {
  max-width: 156px;
} /* 表单弹窗的下拉更窄 */
.date-picker {
  height: 32px;
  border: 1px solid #a3c6ee;
  border-radius: 4px;
  display: flex;
  align-items: center;
  padding: 0 6px;
  max-width: 156px;
  background: linear-gradient(180deg, #ffffff 0%, #f0f6ff 100%);
}
.date-picker uni-datetime-picker {
  width: 100%;
}
.picker-display {
  font-size: 12px;
  color: #2c3e50;
  width: 100%;
}
.select {
  font-size: 12px;
  color: #2c3e50;
}
.static {
  font-size: 12px;
  color: #2c3e50;
  display: flex;
  align-items: center;
  height: 32px;
}
.textarea {
  min-height: 80px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 8px 10px;
  font-size: 12px;
}
.records-table .thead,
.records-table .tr {
  grid-template-columns: 80px 100px 120px 2fr 200px 160px 180px;
} /* Balance records: remark double width + hotel/operator columns */
.field {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
} /* 字段容器：纵向堆叠 */
.field-tip {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #95a5a6;
  line-height: 1.4;
  max-width: 320px;
} /* 字段说明：块级显示 */
.debug-tip-outline {
  outline: 1px dashed #e74c3c;
  background: rgba(231, 76, 60, 0.06);
  padding: 2px 4px;
  border-radius: 3px;
} /* 调试样式：红色虚线框 */
.debug-bar {
  margin: 8px 0 0;
  padding: 6px 10px;
  background: #fff7e6;
  border: 1px dashed #e67e22;
  color: #7f5539;
  font-size: 12px;
  border-radius: 4px;
} /* 调试条 */
.active-btn {
  border-color: #3498db;
  color: #2980b9;
  background: #ebf3fd;
}
.date-picker-input {
  max-width: 156px;
}

/* 确保日期选择器弹出层在弹窗之上 */
::v-deep .uni-calendar {
  z-index: 10000 !important;
}
::v-deep .uni-date-editor {
  z-index: 10000 !important;
}
::v-deep .uni-date-picker {
  z-index: 10000 !important;
}

/* ========== 胶囊单选样式：与 cleaner-balance-operation 保持一致 ========== */
.radio-group {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  padding: 2px;
  border: 1px solid #e8ecef;
  border-radius: 10px;
  background: #f8fafc;
} /* 分组容器（中文注释） */
.radio-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 14px;
  border: 1px solid #d5dbdb;
  border-radius: 16px;
  background: #fff;
  cursor: pointer;
  user-select: none;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.15s ease-in-out;
} /* 胶囊：基础外观（中文注释） */
.radio-pill:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  transform: translateY(-1px);
} /* 悬停态（中文注释） */
.radio-pill:active {
  transform: translateY(0);
} /* 点击态（中文注释） */
.radio-pill .icon {
  font-size: 12px;
  opacity: 0.9;
} /* 图标样式（中文注释） */
.radio-pill .pill-text {
  font-size: 12px;
  color: #2c3e50;
  letter-spacing: 0.5px;
} /* 文本样式（中文注释） */
.radio-pill radio {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
} /* 隐藏原生单选（中文注释） */
.radio-pill.add {
  border-color: #cfe8d9;
  background: linear-gradient(180deg, #ffffff 0%, #f3fbf7 100%);
} /* 增加：默认态（中文注释） */
.radio-pill.add.active {
  border-color: #34c759;
  background: linear-gradient(180deg, #34c759 0%, #2dbb52 100%);
  color: #fff;
  box-shadow: 0 2px 10px rgba(52, 199, 89, 0.25);
} /* 增加：选中态（中文注释） */
.radio-pill.sub {
  border-color: #f2c9c9;
  background: linear-gradient(180deg, #ffffff 0%, #fff6f6 100%);
} /* 扣除：默认态（中文注释） */
.radio-pill.sub.active {
  border-color: #ff4d4f;
  background: linear-gradient(180deg, #ff4d4f 0%, #e84142 100%);
  color: #fff;
  box-shadow: 0 2px 10px rgba(255, 77, 79, 0.25);
} /* 扣除：选中态（中文注释） */
.radio-pill.active .icon,
.radio-pill.active .pill-text {
  color: #fff;
} /* 选中文本与图标跟随（中文注释） */
.radio-group:focus-within .radio-pill {
  outline: none;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.12);
} /* 焦点可见性（中文注释） */
</style>
