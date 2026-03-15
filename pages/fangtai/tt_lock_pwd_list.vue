<template>
  <!-- 通通锁密码管理页面（中文注释） -->
  <view class="pwd-container"
    ><!-- 密码管理容器（中文注释） -->
    <!-- 标题栏（中文注释） -->
    <view class="header-bar"
      ><!-- 标题栏（中文注释） -->
      <text class="title">密码管理 - 锁ID: {{ lockIdProp }}</text
      ><!-- 标题（中文注释） -->
      <view class="header-actions"
        ><!-- 右侧按钮组（中文注释） -->
        <button class="btn primary" @click="openGetRandomDialog">
          获取随机密码</button
        ><!-- 获取随机密码按钮（中文注释） -->
        <button class="btn primary" @click="openAddCustomDialog">
          添加自定义密码</button
        ><!-- 添加自定义密码按钮（中文注释） -->
        <button class="btn danger" @click="handleDeleteAll">删除所有密码</button
        ><!-- 删除所有密码按钮（中文注释） -->
        <button class="btn" @click="loadPasswordList">刷新</button
        ><!-- 刷新按钮（中文注释） -->
        <button class="btn-close" @click="handleClose" v-if="isModal">
          关闭</button
        ><!-- 关闭按钮（中文注释） -->
      </view>
    </view>

    <!-- 密码列表表格（中文注释） -->
    <view class="table-wrapper"
      ><!-- 表格包装器（中文注释） -->
      <view class="table"
        ><!-- 表格容器（中文注释） -->
        <view class="thead"
          ><!-- 表头（中文注释） -->
          <text class="th w100">密码ID</text
          ><!-- 密码ID列（中文注释） -->
          <text class="th w120">密码</text
          ><!-- 密码列（中文注释） -->
          <text class="th w100">类型</text
          ><!-- 类型列（中文注释） -->
          <text class="th w160">开始时间</text
          ><!-- 开始时间列（中文注释） -->
          <text class="th w160">结束时间</text
          ><!-- 结束时间列（中文注释） -->
          <text class="th w120">发送状态</text
          ><!-- 发送状态列（中文注释） -->
          <text class="th w160">创建时间</text
          ><!-- 创建时间列（中文注释） -->
          <text class="th w160">备注</text
          ><!-- 备注列（中文注释） -->
          <text class="th w200">操作</text
          ><!-- 操作列（中文注释） -->
        </view>
        <view v-for="item in passwordList" :key="item.keyboardPwdId" class="tr"
          ><!-- 行渲染（中文注释） -->
          <text class="td w100">{{ item.keyboardPwdId }}</text
          ><!-- 密码ID值（中文注释） -->
          <text class="td w120">{{ item.keyboardPwd || '-' }}</text
          ><!-- 密码值（中文注释） -->
          <text class="td w100">{{ getTypeText(item.keyboardPwdType) }}</text
          ><!-- 类型文本（中文注释） -->
          <text class="td w160">{{ formatTime(item.startDate) }}</text
          ><!-- 开始时间值（中文注释） -->
          <text class="td w160">{{ formatTime(item.endDate) }}</text
          ><!-- 结束时间值（中文注释） -->
          <text class="td w120">{{ getSendStatus(item.sendDate) }}</text
          ><!-- 发送状态（中文注释） -->
          <text class="td w160">{{ formatTime(item.sendDate) }}</text
          ><!-- 创建时间值（中文注释） -->
          <text class="td w160" :title="item.keyboardPwdName">{{
            item.keyboardPwdName || '-'
          }}</text
          ><!-- 备注值（中文注释） -->
          <view class="td w200 actions"
            ><!-- 操作列（中文注释） -->
            <button class="btn-mini copy" @click="copyPassword(item)">
              复制密码密码</button
            ><!-- 复制按钮（中文注释） -->
            <button class="btn-mini edit" @click="openEditDialog(item)">
              修改</button
            ><!-- 修改按钮（中文注释） -->
            <button class="btn-mini delete" @click="handleDelete(item)">
              删除</button
            ><!-- 删除按钮（中文注释） -->
          </view>
        </view>
        <view v-if="!passwordList || passwordList.length === 0" class="empty"
          >暂无密码数据</view
        ><!-- 空状态（中文注释） -->
      </view>
    </view>

    <!-- 分页条（中文注释） -->
    <view class="pager"
      ><!-- 分页容器（中文注释） -->
      <button class="btn" :disabled="pageNo <= 1" @click="prevPage">
        上一页</button
      ><!-- 上一页按钮（中文注释） -->
      <text class="page-info"
        >{{ pageNo }} / {{ totalPages }}（共{{ total }}条）</text
      ><!-- 分页信息（中文注释） -->
      <button class="btn" :disabled="pageNo >= totalPages" @click="nextPage">
        下一页</button
      ><!-- 下一页按钮（中文注释） -->
    </view>

    <!-- 获取随机密码弹窗（中文注释） -->
    <uni-popup ref="randomPwdPopup" type="center" :mask-click="false">
      <view class="dialog"
        ><!-- 弹窗容器（中文注释） -->
        <view class="dialog-title">获取随机密码</view
        ><!-- 弹窗标题（中文注释） -->
        <view class="dialog-body"
          ><!-- 弹窗内容（中文注释） -->
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">密码类型:</text
            ><!-- 标签（中文注释） -->
            <!-- #ifdef H5 -->
            <select
              class="picker-select"
              v-model="randomForm.keyboardPwdTypeIndex"
              @change="onRandomTypeChangeNative"
            >
              <option
                v-for="(item, index) in randomTypeOptions"
                :key="index"
                :value="index"
              >
                {{ item.label }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              class="picker"
              mode="selector"
              :range="randomTypeOptions"
              range-key="label"
              :value="randomForm.keyboardPwdTypeIndex"
              @change="onRandomTypeChange"
              @click="handlePickerClick"
            >
              <view class="picker-value">{{ getRandomTypeLabel() }}</view>
            </picker>
            <!-- #endif -->
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">密码名称:</text
            ><!-- 标签（中文注释） -->
            <input
              class="input"
              v-model="randomForm.keyboardPwdName"
              placeholder="密码备注名称（选填）"
            /><!-- 密码名称输入（中文注释） -->
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">开始时间:</text
            ><!-- 标签（中文注释） -->
            <uni-datetime-picker
              ref="randomStartPicker"
              class="flex1"
              type="datetime"
              v-model="randomForm.startDateStr"
              @change="onRandomStartDateChange"
              @show="() => onDatePickerShow('randomStart')"
              @hide="onDatePickerHide"
              :clear-icon="false"
              :disabled="randomForm.keyboardPwdType !== 3"
            /><!-- 开始时间选择器（中文注释） -->
          </view>
          <view
            class="form-row"
            v-if="randomForm.keyboardPwdType === 3"
            :style="{
              zIndex: currentOpenPicker === 'randomStart' ? -1 : 'auto',
            }"
            ><!-- 表单行，仅限期密码显示（中文注释） -->
            <text class="label">结束时间:</text
            ><!-- 标签（中文注释） -->
            <uni-datetime-picker
              ref="randomEndPicker"
              class="flex1"
              type="datetime"
              v-model="randomForm.endDateStr"
              @change="onRandomEndDateChange"
              @show="() => onDatePickerShow('randomEnd')"
              @hide="onDatePickerHide"
              :clear-icon="false"
            /><!-- 结束时间选择器（中文注释） -->
          </view>
          <view class="form-tip" v-if="randomForm.keyboardPwdType !== 3"
            ><!-- 提示信息（中文注释） -->
            <text class="tip-text"
              >💡
              {{
                randomForm.keyboardPwdType === 1
                  ? '单次密码将在6小时内有效，使用一次后自动失效'
                  : '永久密码从开始时间起永久有效'
              }}</text
            >
          </view>
        </view>
        <view class="dialog-footer"
          ><!-- 弹窗底部（中文注释） -->
          <button class="btn" @click="closeRandomDialog">取消</button
          ><!-- 取消按钮（中文注释） -->
          <button class="btn primary" @click="handleGetRandom">确定获取</button
          ><!-- 确定按钮（中文注释） -->
        </view>
      </view>
    </uni-popup>

    <!-- 添加自定义密码弹窗（中文注释） -->
    <uni-popup ref="addCustomPwdPopup" type="center" :mask-click="false">
      <view class="dialog"
        ><!-- 弹窗容器（中文注释） -->
        <view class="dialog-title">添加自定义密码</view
        ><!-- 弹窗标题（中文注释） -->
        <view class="dialog-body"
          ><!-- 弹窗内容（中文注释） -->
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">密码:</text
            ><!-- 标签（中文注释） -->
            <input
              class="input"
              v-model="addForm.keyboardPwd"
              placeholder="4-9位数字"
              maxlength="9"
            /><!-- 密码输入（中文注释） -->
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">密码类型:</text
            ><!-- 标签（中文注释） -->
            <!-- #ifdef H5 -->
            <select
              class="picker-select"
              v-model="addForm.keyboardPwdTypeIndex"
              @change="onAddTypeChangeNative"
            >
              <option
                v-for="(item, index) in addTypeOptions"
                :key="index"
                :value="index"
              >
                {{ item.label }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              class="picker"
              mode="selector"
              :range="addTypeOptions"
              range-key="label"
              :value="addForm.keyboardPwdTypeIndex"
              @change="onAddTypeChange"
              @click="handlePickerClick"
            >
              <view class="picker-value">{{ getAddTypeLabel() }}</view>
            </picker>
            <!-- #endif -->
          </view>
          <view class="form-tip"
            ><!-- 提示信息（中文注释） -->
            <text class="tip-text"
              >💡 {{ addTypeOptions[addForm.keyboardPwdTypeIndex].desc }}</text
            >
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">添加方式:</text
            ><!-- 标签（中文注释） -->
            <!-- #ifdef H5 -->
            <select
              class="picker-select"
              v-model="addForm.addMethodIndex"
              @change="onAddMethodChangeNative"
            >
              <option
                v-for="(item, index) in addMethodOptions"
                :key="index"
                :value="index"
              >
                {{ item.label }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              class="picker"
              mode="selector"
              :range="addMethodOptions"
              range-key="label"
              :value="addForm.addMethodIndex"
              @change="onAddMethodChange"
              @click="handlePickerClick"
            >
              <view class="picker-value">{{ getAddMethodLabel() }}</view>
            </picker>
            <!-- #endif -->
          </view>
          <view class="form-row" v-if="addForm.keyboardPwdType === 3"
            ><!-- 表单行，仅限期密码显示（中文注释） -->
            <text class="label">开始时间:</text
            ><!-- 标签（中文注释） -->
            <uni-datetime-picker
              ref="addStartPicker"
              class="flex1"
              type="datetime"
              v-model="addForm.startDateStr"
              @change="onAddStartDateChange"
              @show="() => onDatePickerShow('addStart')"
              @hide="onDatePickerHide"
              :clear-icon="false"
            /><!-- 开始时间选择器（中文注释） -->
          </view>
          <view
            class="form-row"
            v-if="addForm.keyboardPwdType === 3"
            :style="{ zIndex: currentOpenPicker === 'addStart' ? -1 : 'auto' }"
            ><!-- 表单行，仅限期密码显示（中文注释） -->
            <text class="label">结束时间:</text
            ><!-- 标签（中文注释） -->
            <uni-datetime-picker
              ref="addEndPicker"
              class="flex1"
              type="datetime"
              v-model="addForm.endDateStr"
              @change="onAddEndDateChange"
              @show="() => onDatePickerShow('addEnd')"
              @hide="onDatePickerHide"
              :clear-icon="false"
            /><!-- 结束时间选择器（中文注释） -->
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">备注:</text
            ><!-- 标签（中文注释） -->
            <input
              class="input"
              v-model="addForm.keyboardPwdName"
              placeholder="密码备注名称（选填）"
            /><!-- 备注输入（中文注释） -->
          </view>
        </view>
        <view class="dialog-footer"
          ><!-- 弹窗底部（中文注释） -->
          <button class="btn" @click="closeAddCustomDialog">取消</button
          ><!-- 取消按钮（中文注释） -->
          <button class="btn primary" @click="handleAddCustom">确定添加</button
          ><!-- 确定按钮（中文注释） -->
        </view>
      </view>
    </uni-popup>

    <!-- 修改密码弹窗（中文注释） -->
    <uni-popup ref="editPwdPopup" type="center" :mask-click="false">
      <view class="dialog"
        ><!-- 弹窗容器（中文注释） -->
        <view class="dialog-title">修改密码</view
        ><!-- 弹窗标题（中文注释） -->
        <view class="dialog-body"
          ><!-- 弹窗内容（中文注释） -->
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">新密码:</text
            ><!-- 标签（中文注释） -->
            <input
              class="input"
              v-model="editForm.newKeyboardPwd"
              placeholder="4-9位数字（选填）"
              maxlength="9"
            /><!-- 新密码输入（中文注释） -->
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">修改方式:</text
            ><!-- 标签（中文注释） -->
            <!-- #ifdef H5 -->
            <select
              class="picker-select"
              v-model="editForm.changeMethodIndex"
              @change="onChangeMethodChangeNative"
            >
              <option
                v-for="(item, index) in changeMethodOptions"
                :key="index"
                :value="index"
              >
                {{ item.label }}
              </option>
            </select>
            <!-- #endif -->
            <!-- #ifndef H5 -->
            <picker
              class="picker"
              mode="selector"
              :range="changeMethodOptions"
              range-key="label"
              :value="editForm.changeMethodIndex"
              @change="onChangeMethodChange"
              @click="handlePickerClick"
            >
              <view class="picker-value">{{ getChangeMethodLabel() }}</view>
            </picker>
            <!-- #endif -->
          </view>
          <view class="form-row" v-if="editForm.keyboardPwdType === 3"
            ><!-- 表单行，仅限期密码显示（中文注释） -->
            <text class="label">开始时间:</text
            ><!-- 标签（中文注释） -->
            <uni-datetime-picker
              ref="editStartPicker"
              class="flex1"
              type="datetime"
              v-model="editForm.startDateStr"
              @change="onEditStartDateChange"
              @show="() => onDatePickerShow('editStart')"
              @hide="onDatePickerHide"
              :clear-icon="false"
            /><!-- 开始时间选择器（中文注释） -->
          </view>
          <view
            class="form-row"
            v-if="editForm.keyboardPwdType === 3"
            :style="{ zIndex: currentOpenPicker === 'editStart' ? -1 : 'auto' }"
            ><!-- 表单行，仅限期密码显示（中文注释） -->
            <text class="label">结束时间:</text
            ><!-- 标签（中文注释） -->
            <uni-datetime-picker
              ref="editEndPicker"
              class="flex1"
              type="datetime"
              v-model="editForm.endDateStr"
              @change="onEditEndDateChange"
              @show="() => onDatePickerShow('editEnd')"
              @hide="onDatePickerHide"
              :clear-icon="false"
            /><!-- 结束时间选择器（中文注释） -->
          </view>
          <view class="form-tip" v-if="editForm.keyboardPwdType !== 3"
            ><!-- 提示信息（中文注释） -->
            <text class="tip-text"
              >💡
              {{
                editForm.keyboardPwdType === 1
                  ? '单次密码不支持修改时间范围'
                  : '永久密码不支持修改时间范围'
              }}</text
            >
          </view>
          <view class="form-row"
            ><!-- 表单行（中文注释） -->
            <text class="label">备注:</text
            ><!-- 标签（中文注释） -->
            <input
              class="input"
              v-model="editForm.keyboardPwdName"
              placeholder="密码备注名称（选填）"
            /><!-- 备注输入（中文注释） -->
          </view>
        </view>
        <view class="dialog-footer"
          ><!-- 弹窗底部（中文注释） -->
          <button class="btn" @click="closeEditDialog">取消</button
          ><!-- 取消按钮（中文注释） -->
          <button class="btn primary" @click="handleEdit">确定修改</button
          ><!-- 确定按钮（中文注释） -->
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue' // 引入弹窗组件（中文注释）
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue' // 引入日期时间选择器（中文注释）

export default {
  components: { uniPopup, uniDatetimePicker }, // 注册组件（中文注释）
  props: {
    isModal: { type: Boolean, default: false }, // 是否弹窗模式（中文注释）
    lockIdProp: { type: [String, Number], required: true }, // 锁ID（中文注释）
    lockData: { type: String, default: '' }, // 锁数据（中文注释）
    // 新增：来自房态页的透传参数（中文注释）
    relationId: { type: String, default: '' }, // 锁绑定关系ID（中文注释）
    roomId: { type: String, default: '' }, // 房间ID（中文注释）
    checkInTimeStr: { type: String, default: '' }, // 入住时间字符串（中文注释）
    checkOutTimeStr: { type: String, default: '' }, // 离店时间字符串（中文注释）
    tenantName: { type: String, default: '' }, // 客户姓名（中文注释）
  },
  data() {
    return {
      passwordList: [], // 密码列表（中文注释）
      pageNo: 1, // 当前页码（中文注释）
      pageSize: 50, // 每页数量（中文注释）
      total: 0, // 总条数（中文注释）
      totalPages: 1, // 总页数（中文注释）
      hotelId: '', // 当前酒店ID（用于读取ttlock_setting与token，中文注释）
      operaterId: '', // 操作员ID（中文注释）

      // 新增：当前打开的日期选择器标识
      currentOpenPicker: null, // 记录当前打开的选择器

      // 密码类型选项（中文注释）
      randomTypeOptions: [
        { label: '单次密码(1) - 6小时内使用一次', value: 1 },
        { label: '永久密码(2) - 从开始时间起永久有效', value: 2 },
        { label: '限期密码(3) - 在开始和结束时间内有效', value: 3 },
      ],
      addTypeOptions: [
        {
          label: '永久密码(2)',
          value: 2,
          desc: '从开始时间开始永久有效，必须在开始时间24小时内使用一次，否则将失效',
        },
        {
          label: '限期密码(3)',
          value: 3,
          desc: '在开始和结束时间内有效，必须在开始时间24小时内使用一次，否则将失效',
        },
      ],
      // 添加方式选项（中文注释）
      addMethodOptions: [
        { label: '通过APP蓝牙添加(1)', value: 1 },
        { label: '通过网关/WiFi远程添加(2)', value: 2 },
        { label: '通过NB-IoT添加(3)', value: 3 },
      ],
      // 删除方式选项（中文注释）
      deleteMethodOptions: [
        { label: '通过APP蓝牙删除(1)', value: 1 },
        { label: '通过网关/WiFi远程删除(2)', value: 2 },
        { label: '通过NB-IoT删除(3)', value: 3 },
      ],
      // 修改方式选项（中文注释）
      changeMethodOptions: [
        { label: '通过APP蓝牙修改(1)', value: 1 },
        { label: '通过网关/WiFi远程修改(2)', value: 2 },
        { label: '通过NB-IoT修改(3)', value: 3 },
      ],

      // 获取随机密码表单（中文注释）
      randomForm: {
        keyboardPwdTypeIndex: 2, // 默认限期密码
        keyboardPwdType: 3,
        keyboardPwdName: '',
        startDate: '',
        endDate: '',
        startDateStr: '', // 日期字符串格式（中文注释）
        endDateStr: '', // 日期字符串格式（中文注释）
      },

      // 添加自定义密码表单（中文注释）
      addForm: {
        keyboardPwd: '',
        keyboardPwdTypeIndex: 1, // 默认限期密码
        keyboardPwdType: 3,
        addMethodIndex: 0, // 默认APP蓝牙添加
        addType: 1, // 默认值1对应蓝牙
        startDate: '',
        endDate: '',
        keyboardPwdName: '',
        startDateStr: '', // 日期字符串格式（中文注释）
        endDateStr: '', // 日期字符串格式（中文注释）
      },

      // 修改密码表单（中文注释）
      editForm: {
        keyboardPwdId: '',
        newKeyboardPwd: '',
        keyboardPwdType: 3, // 原密码类型（中文注释）
        changeMethodIndex: 0, // 默认APP蓝牙修改
        changeType: 1, // 默认值1对应蓝牙
        startDate: '',
        endDate: '',
        keyboardPwdName: '',
        startDateStr: '', // 日期字符串格式（中文注释）
        endDateStr: '', // 日期字符串格式（中文注释）
      },
    }
  },
  created() {
    // 获取操作员ID（中文注释）
    try {
      const operaterInfo = uni.getStorageSync('fangtai_operater') || {} // 从本地存储读取操作员信息（中文注释）
      this.operaterId = operaterInfo.operater_id || '' // 保存操作员ID（中文注释）
    } catch (e) {
      console.error('读取操作员信息失败:', e) // 错误日志（中文注释）
    }

    // 根据传入参数预填默认值（中文注释）
    try {
      // 统一将入离时间转换为时间戳字符串（中文注释）
      const toTs = (s) => (s ? String(new Date(s).getTime()) : '')
      const startTs = toTs(this.checkInTimeStr)
      const endTs = toTs(this.checkOutTimeStr)
      const toStr = (ts) => (ts ? this.timestampToDateStr(Number(ts)) : '')
      const startStr = toStr(startTs)
      const endStr = toStr(endTs)
      const name = this.tenantName || ''

      // 随机密码默认限期+时间+备注（中文注释）
      this.randomForm.keyboardPwdTypeIndex = 2
      this.randomForm.keyboardPwdType = 3
      this.randomForm.startDate = startTs
      this.randomForm.endDate = endTs
      this.randomForm.startDateStr = startStr
      this.randomForm.endDateStr = endStr
      this.randomForm.keyboardPwdName = name

      // 自定义密码默认限期+时间+蓝牙+备注（中文注释）
      this.addForm.keyboardPwdTypeIndex = 1
      this.addForm.keyboardPwdType = 3
      this.addForm.addMethodIndex = 0
      this.addForm.addType = 1
      this.addForm.startDate = startTs
      this.addForm.endDate = endTs
      this.addForm.startDateStr = startStr
      this.addForm.endDateStr = endStr
      this.addForm.keyboardPwdName = name

      // 修改密码默认蓝牙+（若为限期则填时间）+备注（中文注释）
      this.editForm.changeMethodIndex = 0
      this.editForm.changeType = 1
      this.editForm.keyboardPwdName = name
      // 保持 keyboardPwdType 默认3，时间在打开修改弹窗时按类型填充（中文注释）
    } catch (e) {}
    // 初始化酒店ID：从本地缓存 fangtai_hotel 获取（中文注释）
    try {
      const hotelData = uni.getStorageSync('fangtai_hotel') // 读取缓存（中文注释）
      const hotel =
        typeof hotelData === 'string' ? JSON.parse(hotelData) : hotelData // 兼容字符串（中文注释）
      this.hotelId = hotel && hotel.hotel_id ? hotel.hotel_id : '' // 赋值hotelId（中文注释）
    } catch (_) {
      this.hotelId = ''
    }
  },
  onLoad() {
    this.loadPasswordList() // 页面加载即查询（中文注释）
  },
  mounted() {
    if (this.lockIdProp) {
      this.loadPasswordList() // 组件挂载时加载（中文注释）
    }
  },
  watch: {
    lockIdProp(newVal) {
      if (newVal) {
        this.pageNo = 1
        this.loadPasswordList() // 锁ID变化时重新加载（中文注释）
      }
    },
  },
  beforeDestroy() {
    // 清理工作（如果需要）
  },
  methods: {
    // 复制密码到剪贴板（中文注释）
    copyPassword(item) {
      try {
        const text = item && (item.keyboardPwd || '')
        if (!text) {
          uni.showToast({ title: '无可复制的密码', icon: 'none' })
          return
        }
        // H5 优先使用 Clipboard API（中文注释）
        // #ifdef H5
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(String(text))
            .then(() => {
              uni.showToast({ title: '复制成功', icon: 'success' })
            })
            .catch(() => {
              this.copyPasswordFallback(text)
            })
          return
        }
        // #endif
        // 其他端使用 uni API（中文注释）
        // #ifndef H5
        uni.setClipboardData({
          data: String(text),
          success: () => uni.showToast({ title: '复制成功', icon: 'success' }),
          fail: () => uni.showToast({ title: '复制失败', icon: 'none' }),
        })
        // #endif
      } catch (e) {
        this.copyPasswordFallback(item && item.keyboardPwd)
      }
    },
    // 降级复制（中文注释）
    copyPasswordFallback(text) {
      try {
        const t = document.createElement('textarea')
        t.value = String(text || '')
        t.style.position = 'fixed'
        t.style.opacity = '0'
        document.body.appendChild(t)
        t.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(t)
        uni.showToast({
          title: ok ? '复制成功' : '复制失败',
          icon: ok ? 'success' : 'none',
        })
      } catch (_) {
        uni.showToast({ title: '复制失败', icon: 'none' })
      }
    },
    // 关闭页面（中文注释）
    handleClose() {
      this.$emit('close')
    },

    // Picker 点击事件（用于调试）
    handlePickerClick(e) {
      console.log('【调试】Picker 被点击:', e)
    },

    // 日期选择器显示事件（用于调试）
    onDatePickerShow(pickerName) {
      console.log('【调试】日期选择器显示:', pickerName)
      this.currentOpenPicker = pickerName
      // 移除 hideOtherPickers 调用，让组件自己管理显示状态
      // 这样可以避免 DOM 操作破坏事件绑定
    },

    // 日期选择器隐藏事件
    onDatePickerHide() {
      console.log('【调试】日期选择器隐藏')
      // 延迟清空，避免结束时间输入框立即消失
      setTimeout(() => {
        this.currentOpenPicker = null
      }, 300)
    },

    // 隐藏其他日期选择器 - 新方案：直接操作 DOM

    // 安全获取随机密码类型标签（中文注释）
    getRandomTypeLabel() {
      const index = this.randomForm.keyboardPwdTypeIndex
      if (index >= 0 && index < this.randomTypeOptions.length) {
        return this.randomTypeOptions[index].label
      }
      return '请选择密码类型'
    },

    // 安全获取添加密码类型标签（中文注释）
    getAddTypeLabel() {
      const index = this.addForm.keyboardPwdTypeIndex
      if (index >= 0 && index < this.addTypeOptions.length) {
        return this.addTypeOptions[index].label
      }
      return '请选择密码类型'
    },

    // 安全获取添加方式标签（中文注释）
    getAddMethodLabel() {
      const index = this.addForm.addMethodIndex
      if (index >= 0 && index < this.addMethodOptions.length) {
        return this.addMethodOptions[index].label
      }
      return '请选择添加方式'
    },

    // 安全获取修改方式标签（中文注释）
    getChangeMethodLabel() {
      const index = this.editForm.changeMethodIndex
      if (index >= 0 && index < this.changeMethodOptions.length) {
        return this.changeMethodOptions[index].label
      }
      return '请选择修改方式'
    },

    // 时间戳转日期字符串（中文注释）
    timestampToDateStr(timestamp) {
      if (!timestamp) return ''
      const d = new Date(Number(timestamp))
      const p = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
        d.getHours()
      )}:${p(d.getMinutes())}:${p(d.getSeconds())}`
    },

    // 日期字符串转时间戳（中文注释）
    dateStrToTimestamp(dateStr) {
      if (!dateStr) return ''
      return String(new Date(dateStr).getTime())
    },

    // 获取密码类型文本（中文注释）
    getTypeText(type) {
      const map = {
        1: '单次',
        2: '永久',
        3: '限期',
        4: '删除',
        5: '周末循环',
        6: '每日循环',
        7: '工作日循环',
        8: '周一循环',
        9: '周二循环',
        10: '周三循环',
        11: '周四循环',
        12: '周五循环',
        13: '周六循环',
        14: '周日循环',
      }
      return map[type] || `未知(${type})`
    },

    // 获取发送状态（中文注释）
    getSendStatus(sendDate) {
      return sendDate > 0 ? '已发送' : '未发送'
    },

    // 时间格式化（中文注释）
    formatTime(ts) {
      if (!ts || ts <= 0) return '-'
      const d = new Date(ts)
      const p = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
        d.getHours()
      )}:${p(d.getMinutes())}`
    },

    // 加载密码列表（中文注释）
    async loadPasswordList() {
      console.log('【调试】加载密码列表 - 开始，lockId:', this.lockIdProp) // 调试日志（中文注释）
      if (!this.lockIdProp) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }
      try {
        uni.showLoading({ title: '加载中...' })
        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'password_list',
            data: {
              lockId: this.lockIdProp,
              pageNo: this.pageNo,
              pageSize: this.pageSize,
              hotel_id: this.hotelId, // 附带hotel_id（中文注释）
            },
          },
        })
        uni.hideLoading()

        console.log('【调试】加载密码列表 - 返回结果:', res.result) // 调试日志（中文注释）
        const r = res.result || {}
        if (r.code === 0 && r.data) {
          this.passwordList = r.data.list || []
          console.log('【调试】加载密码列表 - 密码列表数据:', this.passwordList) // 调试日志（中文注释）
          console.log(
            '【调试】加载密码列表 - 第一个密码详情:',
            this.passwordList[0]
          ) // 调试日志（中文注释）
          this.pageNo = r.data.pageNo || 1
          this.pageSize = r.data.pageSize || this.pageSize
          this.totalPages = r.data.pages || 1
          this.total = r.data.total || 0
        } else {
          console.error('【调试】加载密码列表 - 失败:', r) // 调试日志（中文注释）
          uni.showToast({ title: r.message || '加载失败', icon: 'none' })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('【调试】加载密码列表 - 异常:', e) // 调试日志（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 上一页（中文注释）
    prevPage() {
      if (this.pageNo > 1) {
        this.pageNo--
        this.loadPasswordList()
      }
    },

    // 下一页（中文注释）
    nextPage() {
      if (this.pageNo < this.totalPages) {
        this.pageNo++
        this.loadPasswordList()
      }
    },

    // 打开获取随机密码弹窗（中文注释）
    openGetRandomDialog() {
      console.log('【调试-前端】打开获取随机密码弹窗 - 开始') // 调试日志（中文注释）
      console.log('【调试-前端】打开弹窗 - 传入参数:', {
        checkInTimeStr: this.checkInTimeStr,
        checkOutTimeStr: this.checkOutTimeStr,
        tenantName: this.tenantName,
        lockIdProp: this.lockIdProp,
        hotelId: this.hotelId,
      }) // 调试日志（中文注释）

      // 优先使用外部传入的订单起止时间与客户名称（中文注释）
      const now = Date.now()
      console.log('【调试-前端】打开弹窗 - 当前时间戳:', now) // 调试日志（中文注释）

      // 计算默认开始时间：如果传入的入住时间早于当前时间，则使用当前时间（中文注释）
      let defaultStart = this.checkInTimeStr
        ? Number(new Date(this.checkInTimeStr).getTime())
        : now

      // 确保开始时间不早于当前时间（TTLock API要求）（中文注释）
      if (defaultStart < now) {
        console.log(
          '【调试-前端】打开弹窗 - 入住时间早于当前时间，使用当前时间'
        ) // 调试日志（中文注释）
        defaultStart = now
      }

      // 计算默认结束时间：如果传入的离店时间早于开始时间，则使用开始时间+1天（中文注释）
      let defaultEnd = this.checkOutTimeStr
        ? Number(new Date(this.checkOutTimeStr).getTime())
        : now + 86400000

      // 确保结束时间晚于开始时间（中文注释）
      if (defaultEnd <= defaultStart) {
        console.log(
          '【调试-前端】打开弹窗 - 离店时间早于或等于开始时间，使用开始时间+1天'
        ) // 调试日志（中文注释）
        defaultEnd = defaultStart + 86400000
      }

      console.log('【调试-前端】打开弹窗 - 计算的时间:', {
        defaultStart,
        defaultEnd,
        defaultStartDate: new Date(defaultStart),
        defaultEndDate: new Date(defaultEnd),
      }) // 调试日志（中文注释）

      this.randomForm = {
        keyboardPwdTypeIndex: 2, // 默认限期密码（中文注释）
        keyboardPwdType: 3,
        keyboardPwdName: this.tenantName || '',
        startDate: String(defaultStart),
        endDate: String(defaultEnd),
        startDateStr: this.timestampToDateStr(defaultStart),
        endDateStr: this.timestampToDateStr(defaultEnd),
      }

      console.log(
        '【调试-前端】打开弹窗 - 设置的randomForm:',
        JSON.stringify(this.randomForm)
      ) // 调试日志（中文注释）
      console.log('【调试-前端】打开弹窗 - randomForm详细:', {
        keyboardPwdTypeIndex: this.randomForm.keyboardPwdTypeIndex,
        keyboardPwdType: this.randomForm.keyboardPwdType,
        keyboardPwdName: this.randomForm.keyboardPwdName,
        startDate: this.randomForm.startDate,
        endDate: this.randomForm.endDate,
        startDateStr: this.randomForm.startDateStr,
        endDateStr: this.randomForm.endDateStr,
      }) // 调试日志（中文注释）

      try {
        this.$refs.randomPwdPopup && this.$refs.randomPwdPopup.open()
        console.log('【调试-前端】打开弹窗 - 弹窗已打开') // 调试日志（中文注释）
      } catch (e) {
        console.error('【调试-前端】打开弹窗 - 错误:', e) // 调试日志（中文注释）
      }
    },

    // 关闭获取随机密码弹窗（中文注释）
    closeRandomDialog() {
      try {
        this.$refs.randomPwdPopup && this.$refs.randomPwdPopup.close()
      } catch (e) {}
    },

    // 随机密码类型变化（中文注释）
    onRandomTypeChange(e) {
      console.log('【调试】随机密码类型变化 - 事件触发:', e)
      console.log('【调试】随机密码类型变化 - e.detail.value:', e.detail.value)
      const index = parseInt(e.detail.value)
      console.log('【调试】随机密码类型变化 - 解析后的index:', index)
      this.randomForm.keyboardPwdTypeIndex = index
      this.randomForm.keyboardPwdType = this.randomTypeOptions[index].value
      console.log('【调试】随机密码类型变化 - 更新后的表单:', this.randomForm)
      // 强制更新视图
      this.$forceUpdate()
    },

    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onRandomTypeChangeNative(e) {
      console.log('【调试-H5】随机密码类型变化 - 原生事件:', e)
      console.log(
        '【调试-H5】随机密码类型变化 - 当前索引:',
        this.randomForm.keyboardPwdTypeIndex
      )
      // v-model 已经自动更新了 keyboardPwdTypeIndex
      const index = this.randomForm.keyboardPwdTypeIndex
      this.randomForm.keyboardPwdType = this.randomTypeOptions[index].value
      console.log(
        '【调试-H5】随机密码类型变化 - 更新后的表单:',
        this.randomForm
      )
    },
    // #endif

    // 随机密码开始时间变化（中文注释）
    onRandomStartDateChange(e) {
      console.log('【调试】随机密码开始时间变化 - 原始值:', e)
      console.log('【调试】随机密码开始时间变化 - 类型:', typeof e)
      this.randomForm.startDateStr = e
      this.randomForm.startDate = this.dateStrToTimestamp(e)
      console.log(
        '【调试】随机密码开始时间变化 - 转换后时间戳:',
        this.randomForm.startDate
      )
    },

    // 随机密码结束时间变化（中文注释）
    onRandomEndDateChange(e) {
      console.log('【调试】随机密码结束时间变化 - 原始值:', e)
      console.log('【调试】随机密码结束时间变化 - 类型:', typeof e)
      this.randomForm.endDateStr = e
      this.randomForm.endDate = this.dateStrToTimestamp(e)
      console.log(
        '【调试】随机密码结束时间变化 - 转换后时间戳:',
        this.randomForm.endDate
      )
    },

    // 获取随机密码（中文注释）
    async handleGetRandom() {
      console.log('【调试-前端】获取随机密码 - 开始') // 调试日志（中文注释）
      console.log('【调试-前端】获取随机密码 - lockIdProp:', this.lockIdProp) // 调试日志（中文注释）
      console.log('【调试-前端】获取随机密码 - hotelId:', this.hotelId) // 调试日志（中文注释）

      if (!this.lockIdProp) {
        console.error('【调试-前端】获取随机密码 - 缺少lockId') // 调试日志（中文注释）
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }

      const { keyboardPwdType, keyboardPwdName, startDate, endDate } =
        this.randomForm
      console.log(
        '【调试-前端】获取随机密码 - 表单原始数据:',
        JSON.stringify(this.randomForm)
      ) // 调试日志（中文注释）
      console.log('【调试-前端】获取随机密码 - 解构后数据:', {
        keyboardPwdType,
        keyboardPwdName,
        startDate,
        endDate,
      }) // 调试日志（中文注释）
      console.log('【调试-前端】获取随机密码 - 数据类型:', {
        keyboardPwdType: typeof keyboardPwdType,
        startDate: typeof startDate,
        endDate: typeof endDate,
      }) // 调试日志（中文注释）

      // 限期密码(3)需要验证日期，单次密码(1)和永久密码(2)不需要（中文注释）
      if (keyboardPwdType === 3) {
        if (!startDate) {
          console.error('【调试-前端】获取随机密码 - 限期密码缺少开始时间') // 调试日志（中文注释）
          uni.showToast({ title: '请填写开始时间', icon: 'none' })
          return
        }
        if (!endDate) {
          console.error('【调试-前端】获取随机密码 - 限期密码缺少结束时间') // 调试日志（中文注释）
          uni.showToast({ title: '请填写结束时间', icon: 'none' })
          return
        }
      }

      const requestData = {
        lockId: this.lockIdProp,
        keyboardPwdType,
        keyboardPwdName: keyboardPwdName || undefined,
        startDate: startDate ? Number(startDate) : undefined,
        endDate: endDate ? Number(endDate) : undefined,
        hotel_id: this.hotelId, // 附带hotel_id（中文注释）
      }
      console.log(
        '【调试-前端】获取随机密码 - 最终请求参数:',
        JSON.stringify(requestData)
      ) // 调试日志（中文注释）
      console.log('【调试-前端】获取随机密码 - 参数详细检查:') // 调试日志（中文注释）
      console.log(
        '  - lockId:',
        requestData.lockId,
        '类型:',
        typeof requestData.lockId
      ) // 调试日志（中文注释）
      console.log(
        '  - keyboardPwdType:',
        requestData.keyboardPwdType,
        '类型:',
        typeof requestData.keyboardPwdType
      ) // 调试日志（中文注释）
      console.log(
        '  - startDate:',
        requestData.startDate,
        '类型:',
        typeof requestData.startDate
      ) // 调试日志（中文注释）
      console.log(
        '  - endDate:',
        requestData.endDate,
        '类型:',
        typeof requestData.endDate
      ) // 调试日志（中文注释）
      console.log(
        '  - hotel_id:',
        requestData.hotel_id,
        '类型:',
        typeof requestData.hotel_id
      ) // 调试日志（中文注释）

      try {
        uni.showLoading({ title: '获取中...' })
        console.log('【调试-前端】获取随机密码 - 准备调用云函数') // 调试日志（中文注释）

        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'password_get',
            data: requestData,
          },
        })
        uni.hideLoading()

        console.log(
          '【调试-前端】获取随机密码 - 云函数返回完整结果:',
          JSON.stringify(res)
        ) // 调试日志（中文注释）
        console.log('【调试-前端】获取随机密码 - res.result:', res.result) // 调试日志（中文注释）

        const r = res.result || {}
        console.log('【调试-前端】获取随机密码 - 解析后的结果:', {
          code: r.code,
          message: r.message,
          data: r.data,
        }) // 调试日志（中文注释）

        if (r.code === 0) {
          console.log('【调试-前端】获取随机密码 - 成功，密码数据:', r.data) // 调试日志（中文注释）
          uni.showToast({ title: '获取成功', icon: 'success' })
          this.closeRandomDialog()
          this.loadPasswordList()
        } else {
          console.error('【调试-前端】获取随机密码 - 失败，错误码:', r.code) // 调试日志（中文注释）
          console.error(
            '【调试-前端】获取随机密码 - 失败，错误信息:',
            r.message
          ) // 调试日志（中文注释）
          console.error('【调试-前端】获取随机密码 - 失败，完整错误:', r) // 调试日志（中文注释）

          // 显示详细错误信息（中文注释）
          let errorMsg = r.message || '获取失败'
          if (r.ttlockError) {
            errorMsg += ` (TTLock错误: ${
              r.ttlockError.errmsg || r.ttlockError.errcode
            })`
          }
          uni.showToast({ title: errorMsg, icon: 'none', duration: 5000 })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('【调试】获取随机密码 - 异常:', e) // 调试日志（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 打开添加自定义密码弹窗（中文注释）
    openAddCustomDialog() {
      // 优先使用外部传入的订单起止时间与客户名称（中文注释）
      const now = Date.now()
      const defaultStart = this.checkInTimeStr
        ? Number(new Date(this.checkInTimeStr).getTime())
        : now
      const defaultEnd = this.checkOutTimeStr
        ? Number(new Date(this.checkOutTimeStr).getTime())
        : now + 86400000
      this.addForm = {
        keyboardPwd: '',
        keyboardPwdTypeIndex: 1, // 默认限期密码（中文注释）
        keyboardPwdType: 3,
        addMethodIndex: 0, // 默认APP蓝牙添加（中文注释）
        addType: 1, // 默认值1对应蓝牙（中文注释）
        startDate: String(defaultStart),
        endDate: String(defaultEnd),
        keyboardPwdName: this.tenantName || '',
        startDateStr: this.timestampToDateStr(defaultStart),
        endDateStr: this.timestampToDateStr(defaultEnd),
      }
      console.log('打开添加自定义密码弹窗:', this.addForm) // 调试日志（中文注释）
      try {
        this.$refs.addCustomPwdPopup && this.$refs.addCustomPwdPopup.open()
      } catch (e) {
        console.error('openAddCustomDialog error:', e)
      }
    },

    // 关闭添加自定义密码弹窗（中文注释）
    closeAddCustomDialog() {
      try {
        this.$refs.addCustomPwdPopup && this.$refs.addCustomPwdPopup.close()
      } catch (e) {}
    },

    // 添加密码类型变化（中文注释）
    onAddTypeChange(e) {
      console.log('【调试】添加密码类型变化 - 事件触发:', e)
      console.log('【调试】添加密码类型变化 - e.detail.value:', e.detail.value)
      const index = parseInt(e.detail.value)
      console.log('【调试】添加密码类型变化 - 解析后的index:', index)
      this.addForm.keyboardPwdTypeIndex = index
      this.addForm.keyboardPwdType = this.addTypeOptions[index].value
      console.log('【调试】添加密码类型变化 - 更新后的表单:', this.addForm)
      // 强制更新视图
      this.$forceUpdate()
    },

    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onAddTypeChangeNative(e) {
      console.log('【调试-H5】添加密码类型变化 - 原生事件:', e)
      console.log(
        '【调试-H5】添加密码类型变化 - 当前索引:',
        this.addForm.keyboardPwdTypeIndex
      )
      // v-model 已经自动更新了 keyboardPwdTypeIndex
      const index = this.addForm.keyboardPwdTypeIndex
      this.addForm.keyboardPwdType = this.addTypeOptions[index].value
      console.log('【调试-H5】添加密码类型变化 - 更新后的表单:', this.addForm)
    },
    // #endif

    // 添加方式变化（中文注释）
    onAddMethodChange(e) {
      console.log('【调试】添加方式变化 - 事件触发:', e)
      console.log('【调试】添加方式变化 - e.detail.value:', e.detail.value)
      const index = parseInt(e.detail.value)
      console.log('【调试】添加方式变化 - 解析后的index:', index)
      this.addForm.addMethodIndex = index
      this.addForm.addType = this.addMethodOptions[index].value
      console.log('【调试】添加方式变化 - 更新后的表单:', this.addForm)
      // 强制更新视图
      this.$forceUpdate()
    },

    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onAddMethodChangeNative(e) {
      console.log('【调试-H5】添加方式变化 - 原生事件:', e)
      console.log(
        '【调试-H5】添加方式变化 - 当前索引:',
        this.addForm.addMethodIndex
      )
      // v-model 已经自动更新了 addMethodIndex
      const index = this.addForm.addMethodIndex
      this.addForm.addType = this.addMethodOptions[index].value
      console.log('【调试-H5】添加方式变化 - 更新后的表单:', this.addForm)
    },
    // #endif

    // 添加密码开始时间变化（中文注释）
    onAddStartDateChange(e) {
      console.log('添加密码开始时间变化:', e) // 调试日志（中文注释）
      this.addForm.startDateStr = e
      this.addForm.startDate = this.dateStrToTimestamp(e)
    },

    // 添加密码结束时间变化（中文注释）
    onAddEndDateChange(e) {
      console.log('添加密码结束时间变化:', e) // 调试日志（中文注释）
      this.addForm.endDateStr = e
      this.addForm.endDate = this.dateStrToTimestamp(e)
    },

    // 添加自定义密码（中文注释）
    async handleAddCustom() {
      console.log('【调试】添加自定义密码 - 开始') // 调试日志（中文注释）
      if (!this.lockIdProp) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }

      const {
        keyboardPwd,
        keyboardPwdType,
        addType,
        startDate,
        endDate,
        keyboardPwdName,
      } = this.addForm
      console.log('【调试】添加自定义密码 - 表单数据:', {
        keyboardPwd,
        keyboardPwdType,
        addType,
        startDate,
        endDate,
        keyboardPwdName,
      }) // 调试日志（中文注释）

      if (!keyboardPwd || keyboardPwd.length < 4 || keyboardPwd.length > 9) {
        uni.showToast({ title: '密码必须是4-9位数字', icon: 'none' })
        return
      }

      if (!/^\d+$/.test(keyboardPwd)) {
        uni.showToast({ title: '密码只能包含数字', icon: 'none' })
        return
      }

      // 限期密码(3)需要验证日期，永久密码(2)不需要（中文注释）
      if (keyboardPwdType === 3) {
        if (!startDate) {
          uni.showToast({ title: '限期密码必须填写开始时间', icon: 'none' })
          return
        }
        if (!endDate) {
          uni.showToast({ title: '限期密码必须填写结束时间', icon: 'none' })
          return
        }
      }

      const requestData = {
        lockId: this.lockIdProp,
        keyboardPwd,
        keyboardPwdType,
        addType,
        keyboardPwdName: keyboardPwdName || undefined,
        startDate: startDate ? Number(startDate) : undefined,
        endDate: endDate ? Number(endDate) : undefined,
        hotel_id: this.hotelId, // 附带hotel_id（中文注释）
      }
      console.log('【调试】添加自定义密码 - 请求参数:', requestData) // 调试日志（中文注释）

      try {
        uni.showLoading({ title: '添加中...' })
        // 添加操作员ID（中文注释）
        requestData.operater_id = this.operaterId // 添加操作员ID到请求数据（中文注释）

        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'password_add',
            data: requestData,
          },
        })
        uni.hideLoading()

        console.log('【调试】添加自定义密码 - 返回结果:', res.result) // 调试日志（中文注释）
        const r = res.result || {}
        if (r.code === 0) {
          console.log('【调试】添加自定义密码 - 成功，密码ID:', r.data) // 调试日志（中文注释）
          uni.showToast({ title: '添加成功', icon: 'success' })
          this.closeAddCustomDialog()
          setTimeout(() => {
            this.loadPasswordList() // 延迟刷新列表，等待API同步（中文注释）
          }, 500)
        } else {
          console.error('【调试】添加自定义密码 - 失败:', r) // 调试日志（中文注释）
          uni.showToast({
            title: r.message || '添加失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('【调试】添加自定义密码 - 异常:', e) // 调试日志（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 打开修改密码弹窗（中文注释）
    openEditDialog(item) {
      const startDate = item.startDate || Date.now()
      const endDate = item.endDate || Date.now() + 86400000
      const pwdType = item.keyboardPwdType || 3 // 获取密码类型，默认限期（中文注释）
      this.editForm = {
        keyboardPwdId: item.keyboardPwdId,
        newKeyboardPwd: '',
        keyboardPwdType: pwdType, // 保存原密码类型（中文注释）
        changeMethodIndex: 0, // 默认APP蓝牙修改
        changeType: 1, // 默认值1对应蓝牙
        startDate: String(startDate),
        endDate: String(endDate),
        keyboardPwdName: item.keyboardPwdName || '',
        startDateStr: this.timestampToDateStr(startDate),
        endDateStr: this.timestampToDateStr(endDate),
      }
      console.log('打开修改密码弹窗，密码类型:', pwdType, this.editForm) // 调试日志（中文注释）
      try {
        this.$refs.editPwdPopup && this.$refs.editPwdPopup.open()
      } catch (e) {
        console.error('openEditDialog error:', e)
      }
    },

    // 关闭修改密码弹窗（中文注释）
    closeEditDialog() {
      try {
        this.$refs.editPwdPopup && this.$refs.editPwdPopup.close()
      } catch (e) {}
    },

    // 修改方式变化（中文注释）
    onChangeMethodChange(e) {
      console.log('【调试】修改方式变化 - 事件触发:', e)
      console.log('【调试】修改方式变化 - e.detail.value:', e.detail.value)
      const index = parseInt(e.detail.value)
      console.log('【调试】修改方式变化 - 解析后的index:', index)
      this.editForm.changeMethodIndex = index
      this.editForm.changeType = this.changeMethodOptions[index].value
      console.log('【调试】修改方式变化 - 更新后的表单:', this.editForm)
      // 强制更新视图
      this.$forceUpdate()
    },

    // #ifdef H5
    // H5 平台使用原生 select 的事件处理（中文注释）
    onChangeMethodChangeNative(e) {
      console.log('【调试-H5】修改方式变化 - 原生事件:', e)
      console.log(
        '【调试-H5】修改方式变化 - 当前索引:',
        this.editForm.changeMethodIndex
      )
      // v-model 已经自动更新了 changeMethodIndex
      const index = this.editForm.changeMethodIndex
      this.editForm.changeType = this.changeMethodOptions[index].value
      console.log('【调试-H5】修改方式变化 - 更新后的表单:', this.editForm)
    },
    // #endif

    // 修改密码开始时间变化（中文注释）
    onEditStartDateChange(e) {
      console.log('修改密码开始时间变化:', e) // 调试日志（中文注释）
      this.editForm.startDateStr = e
      this.editForm.startDate = this.dateStrToTimestamp(e)
    },

    // 修改密码结束时间变化（中文注释）
    onEditEndDateChange(e) {
      console.log('修改密码结束时间变化:', e) // 调试日志（中文注释）
      this.editForm.endDateStr = e
      this.editForm.endDate = this.dateStrToTimestamp(e)
    },

    // 修改密码（中文注释）
    async handleEdit() {
      console.log('【调试】修改密码 - 开始') // 调试日志（中文注释）
      if (!this.lockIdProp) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }

      const {
        keyboardPwdId,
        keyboardPwdType,
        newKeyboardPwd,
        changeType,
        startDate,
        endDate,
        keyboardPwdName,
      } = this.editForm
      console.log('【调试】修改密码 - 表单数据:', {
        keyboardPwdId,
        keyboardPwdType,
        newKeyboardPwd,
        changeType,
        startDate,
        endDate,
        keyboardPwdName,
      }) // 调试日志（中文注释）

      if (!keyboardPwdId) {
        uni.showToast({ title: '缺少密码ID', icon: 'none' })
        return
      }

      // 如果填写了新密码，需要验证（中文注释）
      if (newKeyboardPwd) {
        if (newKeyboardPwd.length < 4 || newKeyboardPwd.length > 9) {
          uni.showToast({ title: '新密码必须是4-9位数字', icon: 'none' })
          return
        }
        if (!/^\d+$/.test(newKeyboardPwd)) {
          uni.showToast({ title: '新密码只能包含数字', icon: 'none' })
          return
        }
      }

      // 限期密码(3)需要验证日期（中文注释）
      if (keyboardPwdType === 3) {
        if (!startDate) {
          uni.showToast({ title: '限期密码必须填写开始时间', icon: 'none' })
          return
        }
        if (!endDate) {
          uni.showToast({ title: '限期密码必须填写结束时间', icon: 'none' })
          return
        }
      }

      const requestData = {
        lockId: this.lockIdProp,
        keyboardPwdId,
        newKeyboardPwd: newKeyboardPwd || undefined,
        changeType: changeType || undefined,
        keyboardPwdName: keyboardPwdName || undefined,
        hotel_id: this.hotelId, // 附带hotel_id（中文注释）
      }
      // 只有限期密码才提交时间参数（中文注释）
      if (keyboardPwdType === 3) {
        requestData.startDate = startDate ? Number(startDate) : undefined
        requestData.endDate = endDate ? Number(endDate) : undefined
      }
      console.log('【调试】修改密码 - 请求参数:', requestData) // 调试日志（中文注释）

      try {
        uni.showLoading({ title: '修改中...' })
        // 添加操作员ID（中文注释）
        requestData.operater_id = this.operaterId // 添加操作员ID到请求数据（中文注释）

        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'password_update',
            data: requestData,
          },
        })
        uni.hideLoading()

        console.log('【调试】修改密码 - 返回结果:', res.result) // 调试日志（中文注释）
        const r = res.result || {}
        if (r.code === 0) {
          console.log('【调试】修改密码 - 成功') // 调试日志（中文注释）
          uni.showToast({ title: '修改成功', icon: 'success' })
          this.closeEditDialog()
          setTimeout(() => {
            this.loadPasswordList() // 延迟刷新列表，等待API同步（中文注释）
          }, 500)
        } else {
          console.error('【调试】修改密码 - 失败:', r) // 调试日志（中文注释）
          uni.showToast({
            title: r.message || '修改失败',
            icon: 'none',
            duration: 3000,
          })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('【调试】修改密码 - 异常:', e) // 调试日志（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 删除密码（中文注释）
    async handleDelete(item) {
      const confirmed = await new Promise((resolve) => {
        uni.showModal({
          title: '确认删除',
          content: `确定要删除密码 ${
            item.keyboardPwd || item.keyboardPwdId
          } 吗？`,
          success: (res) => resolve(res.confirm),
        })
      })

      if (!confirmed) return

      if (!this.lockIdProp) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }

      try {
        uni.showLoading({ title: '删除中...' })
        const res = await uniCloud.callFunction({
          name: 'ttlock-manager',
          data: {
            action: 'password_delete',
            data: {
              lockId: this.lockIdProp,
              keyboardPwdId: item.keyboardPwdId,
              deleteType: 1, // 默认通过APP蓝牙删除
              hotel_id: this.hotelId, // 附带hotel_id（中文注释）
              operater_id: this.operaterId, // 附带operater_id（中文注释）
            },
          },
        })
        uni.hideLoading()

        const r = res.result || {}
        if (r.code === 0) {
          uni.showToast({ title: '删除成功', icon: 'success' })
          this.loadPasswordList()
        } else {
          uni.showToast({ title: r.message || '删除失败', icon: 'none' })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('handleDelete error:', e)
        uni.showToast({ title: '网络错误', icon: 'none' })
      }
    },

    // 删除所有密码（中文注释）
    async handleDeleteAll() {
      console.log('【调试】删除所有密码 - 开始') // 调试日志（中文注释）

      if (!this.lockIdProp) {
        uni.showToast({ title: '缺少lockId', icon: 'none' })
        return
      }

      if (!this.passwordList || this.passwordList.length === 0) {
        uni.showToast({ title: '当前没有密码可删除', icon: 'none' })
        return
      }

      // 二次确认，防止误操作（中文注释）
      const confirmed = await new Promise((resolve) => {
        uni.showModal({
          title: '危险操作',
          content: `确定要删除当前锁的所有 ${this.passwordList.length} 个密码吗？\n\n此操作不可恢复！`,
          confirmText: '确定删除',
          confirmColor: '#e74c3c',
          success: (res) => resolve(res.confirm),
        })
      })

      if (!confirmed) {
        console.log('【调试】删除所有密码 - 用户取消') // 调试日志（中文注释）
        return
      }

      try {
        uni.showLoading({ title: '正在删除，请稍候...' })

        let successCount = 0 // 成功删除的数量（中文注释）
        let failCount = 0 // 失败的数量（中文注释）
        const total = this.passwordList.length // 总数量（中文注释）

        console.log('【调试】删除所有密码 - 开始批量删除，总数:', total) // 调试日志（中文注释）

        // 逐个删除密码（中文注释）
        for (let i = 0; i < this.passwordList.length; i++) {
          const item = this.passwordList[i]
          console.log(
            `【调试】删除所有密码 - 删除第${i + 1}/${total}个密码:`,
            item.keyboardPwdId
          ) // 调试日志（中文注释）

          try {
            const res = await uniCloud.callFunction({
              name: 'ttlock-manager',
              data: {
                action: 'password_delete',
                data: {
                  lockId: this.lockIdProp,
                  keyboardPwdId: item.keyboardPwdId,
                  deleteType: 1, // 默认通过APP蓝牙删除
                  hotel_id: this.hotelId, // 附带hotel_id（中文注释）
                  operater_id: this.operaterId, // 附带operater_id（中文注释）
                },
              },
            })

            const r = res.result || {}
            if (r.code === 0) {
              successCount++
              console.log(`【调试】删除所有密码 - 第${i + 1}个成功`) // 调试日志（中文注释）
            } else {
              failCount++
              console.error(
                `【调试】删除所有密码 - 第${i + 1}个失败:`,
                r.message
              ) // 调试日志（中文注释）
            }
          } catch (e) {
            failCount++
            console.error(`【调试】删除所有密码 - 第${i + 1}个异常:`, e) // 调试日志（中文注释）
          }

          // 更新进度提示（中文注释）
          uni.showLoading({ title: `正在删除 ${i + 1}/${total}...` })
        }

        uni.hideLoading()

        console.log(
          '【调试】删除所有密码 - 完成，成功:',
          successCount,
          '失败:',
          failCount
        ) // 调试日志（中文注释）

        // 显示结果（中文注释）
        if (failCount === 0) {
          uni.showToast({
            title: `成功删除所有密码（${successCount}个）`,
            icon: 'success',
            duration: 2000,
          })
        } else if (successCount === 0) {
          uni.showToast({
            title: `删除失败，所有密码都未删除`,
            icon: 'none',
            duration: 2000,
          })
        } else {
          uni.showToast({
            title: `部分删除成功（${successCount}/${total}）`,
            icon: 'none',
            duration: 2000,
          })
        }

        // 延迟刷新列表，等待删除同步（中文注释）
        setTimeout(() => {
          this.loadPasswordList()
        }, 500)
      } catch (e) {
        uni.hideLoading()
        console.error('【调试】删除所有密码 - 整体异常:', e) // 调试日志（中文注释）
        uni.showToast({ title: '删除过程出现异常', icon: 'none' })
      }
    },
  },
}
</script>

<style scoped>
/* 容器样式（中文注释） */
.pwd-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 95vw;
  max-width: 1400px;
  background: #f5f7fa;
}

/* 标题栏样式（中文注释） */
.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #e8ecef;
}
.title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}
.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.btn-close {
  height: 34px;
  line-height: 34px;
  padding: 0 16px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  background: #fff;
  color: #34495e;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* 按钮样式（中文注释） */
.btn {
  height: 34px;
  line-height: 34px;
  padding: 0 16px;
  border: 1px solid #d5dbdb;
  border-radius: 6px;
  background: #fff;
  color: #34495e;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 14px;
}
.btn.primary {
  border-color: #3498db;
  background: #3498db;
  color: #fff;
}
.btn.danger {
  border-color: #e74c3c;
  background: #e74c3c;
  color: #fff;
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 表格包装器（中文注释） */
.table-wrapper {
  flex: 1;
  padding: 16px;
  overflow: auto;
}

/* 表格样式（中文注释） */
.table {
  width: 100%;
  background: #fff;
  border: 1px solid #e8ecef;
  border-radius: 8px;
  min-width: 1300px;
}
.thead,
.tr {
  display: grid;
  grid-template-columns: 100px 120px 100px 160px 160px 120px 160px 160px 140px;
  align-items: center;
}
.thead {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
  padding: 12px 10px;
  border-bottom: 1px solid #e8ecef;
  font-size: 13px;
  position: sticky;
  top: 0;
  z-index: 10;
}
.tr {
  padding: 12px 10px;
  border-bottom: 1px solid #f0f2f4;
  font-size: 13px;
  color: #2c3e50;
}
.tr:hover {
  background: #f8f9fa;
}
.th,
.td {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 4px;
}

/* 宽度类（中文注释） */
.w100 {
  width: 100px;
}
.w120 {
  width: 120px;
}
.w160 {
  width: 160px;
}
.w180 {
  width: 140px;
}
.w200 {
  width: 160px;
}

/* 操作列（中文注释） */
.actions {
  display: flex;
  gap: 6px;
  overflow: visible;
  justify-content: flex-start;
}
.td.actions {
  overflow: visible;
  white-space: normal;
}
.btn-mini {
  height: 28px;
  padding: 0 10px;
  border-radius: 4px;
  font-size: 12px;
}
.btn-mini.edit {
  border: 1px solid #27ae60;
  background: #27ae60;
  color: #fff;
}
.btn-mini.delete {
  border: 1px solid #e74c3c;
  background: #e74c3c;
  color: #fff;
}

/* 空状态（中文注释） */
.empty {
  padding: 24px;
  color: #909399;
  text-align: center;
  font-size: 14px;
}

/* 分页样式（中文注释） */
.pager {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  background: #fff;
  border-top: 1px solid #e8ecef;
}
.page-info {
  color: #2c3e50;
  font-size: 13px;
}

/* 弹窗样式（中文注释） */
.dialog {
  width: 500px;
  max-width: 90vw;
  background: #fff;
  border-radius: 8px;
  overflow: visible; /* 改为 visible 让日期选择器可以溢出 */
  position: relative;
  z-index: 1000;
}
.dialog-title {
  padding: 16px;
  background: #f8f9fa;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 1px solid #e8ecef;
}
.dialog-body {
  padding: 20px;
  max-height: 60vh;
  overflow-y: auto;
  overflow-x: visible;
  position: relative;
  z-index: 1;
}
.form-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  position: relative;
  z-index: auto; /* 移除固定 z-index，让日期选择器自然层叠 */
}
.form-row .label {
  width: 90px;
  color: #2c3e50;
  font-size: 14px;
  flex-shrink: 0;
}
.form-row .input {
  flex: 1;
  height: 36px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 10px;
  font-size: 14px;
}
.form-row .picker {
  flex: 1;
  height: 36px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  display: flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  z-index: 10;
  background: #fff;
}
.picker-value {
  padding: 0 10px;
  font-size: 14px;
  color: #2c3e50;
  width: 100%;
  cursor: pointer;
  user-select: none;
  pointer-events: none;
}
/* #ifdef H5 */
.picker-select {
  flex: 1;
  height: 36px;
  border: 1px solid #d5dbdb;
  border-radius: 4px;
  padding: 0 10px;
  font-size: 14px;
  color: #2c3e50;
  background: #fff;
  cursor: pointer;
  outline: none;
}
.picker-select:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
}
/* #endif */
.form-tip {
  margin: -8px 0 12px 90px;
  padding: 8px 12px;
  background: #e7f3ff;
  border-left: 3px solid #3498db;
  border-radius: 4px;
}
.tip-text {
  font-size: 12px;
  color: #2c3e50;
  line-height: 1.5;
}
.flex1 {
  flex: 1;
  position: relative;
  z-index: 100; /* 提高日期选择器的层级 */
}

/* 当其他选择器打开时，隐藏当前选择器的输入框 */
.picker-hidden {
  visibility: hidden !important;
  pointer-events: none !important;
}

/* 日期选择器样式优化 - 确保完全显示 */
.flex1 ::v-deep .uni-date {
  z-index: 99999 !important;
}

.flex1 ::v-deep .uni-date-editor {
  z-index: 99999 !important;
}

.flex1 ::v-deep .uni-date-picker__container {
  z-index: 99999 !important;
  position: fixed !important;
}

.flex1 ::v-deep .uni-date-picker-view {
  z-index: 99999 !important;
}

.flex1 ::v-deep .uni-date-mask {
  z-index: 99998 !important;
  position: fixed !important;
}

.flex1 ::v-deep .uni-popper {
  z-index: 99999 !important;
}

/* 确保日历弹出层在最上方 */
::v-deep .uni-date-picker__container {
  z-index: 99999 !important;
}

::v-deep .uni-date-mask {
  z-index: 99998 !important;
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px;
  background: #f8f9fa;
  border-top: 1px solid #e8ecef;
}
</style>

<!-- 全局样式：确保日期选择器在最上层 -->
<style>
/* uni-datetime-picker 全局样式覆盖 */
.uni-date-picker__container {
  z-index: 999999 !important;
  position: fixed !important;
}

.uni-date-mask {
  z-index: 999998 !important;
  position: fixed !important;
}

.uni-date {
  z-index: 999999 !important;
}

.uni-popper {
  z-index: 999999 !important;
}

/* 确保弹出的日历面板完整显示 */
.uni-date-picker-view {
  z-index: 999999 !important;
}

/* 确保时间选择器可见 - 关键样式 */
.uni-date-changed {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
}

.popup-x-header {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
}

.popup-x-footer {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
}

/* 确保时间输入框可见 */
.uni-date__input {
  display: block !important;
  visibility: visible !important;
}

/* 关键修复：提升 uni-popup 的 z-index，确保不会限制日期选择器 */
.uni-popup {
  z-index: 999 !important;
}
</style>
