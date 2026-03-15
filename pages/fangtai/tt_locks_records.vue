<template>
  <!-- 步骤5: 完整功能版本，集成真实数据加载与字段解析（中文注释） -->
  <div class="page"><!-- 页面容器（中文注释） -->
    <div class="header"><!-- 顶部信息与操作（中文注释） -->
      <div class="header-left"><!-- 左侧标题与统计（中文注释） -->
        <span class="title-mark">记录</span><!-- 标题标识（中文注释） -->
        <span class="title-text">锁操作记录</span><!-- 标题文本（中文注释） -->
        <div class="info-group"><!-- 统计信息组（中文注释） -->
          <span class="info-pill">锁ID：{{ lockId || '-' }}</span><!-- 锁ID展示（中文注释） -->
          <span class="info-pill">总记录：{{ total }}</span><!-- 总记录展示（中文注释） -->
          <span class="info-pill">最近刷新：{{ lastRefreshed || '-' }}</span><!-- 最近刷新展示（中文注释） -->
          <span class="info-pill error" v-if="lastError">错误：{{ lastError }}</span><!-- 错误展示（中文注释） -->
        </div>
      </div>
      <div class="header-actions"><!-- 顶部按钮区域（中文注释） -->
        <button class="btn minor small" @click="reload" :disabled="loading">刷新</button><!-- 刷新按钮（中文注释） -->
        <button class="btn primary small" @click="$emit('close')">关闭</button><!-- 关闭按钮（中文注释） -->
      </div>
    </div>
    <div class="toolbar"><!-- 筛选工具栏（中文注释） -->
      <div class="field"><!-- 开始日期字段（中文注释） -->
        <uni-datetime-picker class="date-picker" type="date" :clear-icon="true" placeholder="选择开始日期" v-model="query.start" /><!-- 开始日期选择器（中文注释） -->
      </div>
      <div class="field"><!-- 结束日期字段（中文注释） -->
        <uni-datetime-picker class="date-picker" type="date" :clear-icon="true" placeholder="选择结束日期" v-model="query.end" /><!-- 结束日期选择器（中文注释） -->
      </div>
      <div class="field-group"><!-- 条数和筛选按钮组（中文注释） -->
        <div class="field narrow"><!-- 条数字段（中文注释） -->
          <span class="field-label">条数</span><!-- 条数标签（中文注释） -->
          <input class="input" type="number" min="10" max="200" v-model.number="query.pageSize" /><!-- 条数输入框（中文注释） -->
        </div>
        <button class="btn primary small" @click="applyFilter" :disabled="loading">筛选</button><!-- 筛选按钮（中文注释） -->
      </div>
    </div>
    <div class="scroll-area"><!-- 横向滚动容器（中文注释） -->
      <div class="table-wrapper"><!-- 表格外层容器（中文注释） -->
        <div class="table-row table-header"><!-- 表头行（中文注释） -->
          <div class="cell" :title="'时间/Time'">时间/Time</div><!-- 时间列标题（中文注释） -->
          <div class="cell" :title="'锁ID/lockId'">锁ID/lockId</div><!-- 锁ID列标题（中文注释） -->
          <div class="cell" :title="'类型/Type'">类型/Type</div><!-- 类型列标题（中文注释） -->
          <div class="cell" :title="'方式/Method'">方式/Method</div><!-- 方式列标题（中文注释） -->
          <div class="cell" :title="'操作者/Operator'">操作者/Operator</div><!-- 操作者列标题（中文注释） -->
          <div class="cell" :title="'电量/Batt'">电量/Batt</div><!-- 电量列标题（中文注释） -->
          <div class="cell" :title="'设备时间/DeviceTime'">设备时间/DeviceTime</div><!-- 设备时间列标题（中文注释） -->
          <div class="cell" :title="'服务器时间/ServerTime'">服务器时间/ServerTime</div><!-- 服务器时间列标题（中文注释） -->
          <div class="cell" :title="'凭证ID/Credential'">凭证ID/Credential</div><!-- 凭证列标题（中文注释） -->
          <div class="cell" :title="'备注/Remark'">备注/Remark</div><!-- 备注列标题（中文注释） -->
          <div class="cell" :title="'详情/Detail'">详情/Detail</div><!-- 详情列标题（中文注释） -->
        </div>
        <div class="table-body"><!-- 表格主体容器（中文注释） -->
          <div class="loading" v-if="loading"><span>正在加载，请稍候...</span></div><!-- 加载提示（中文注释） -->
          <div class="empty" v-else-if="list.length === 0"><span>暂无记录，请调整筛选条件后重试</span></div><!-- 空状态提示（中文注释） -->
          <template v-else><!-- 列表数据模板占位（中文注释） -->
            <div class="table-row" v-for="(row, idx) in list" :key="idx"><!-- 数据行（中文注释） -->
              <div class="cell" :title="row.time">{{ row.time }}</div><!-- 显示时间（中文注释） -->
              <div class="cell" :title="row.lockId">{{ row.lockId }}</div><!-- 显示锁ID（中文注释） -->
              <div class="cell" :title="row.typeText">{{ row.typeText }}</div><!-- 显示类型说明（中文注释） -->
              <div class="cell" :title="row.methodText">{{ row.methodText }}</div><!-- 显示方式说明（中文注释） -->
              <div class="cell" :title="row.operator">{{ row.operator }}</div><!-- 显示操作者（中文注释） -->
              <div class="cell" :title="row.battery">{{ row.battery }}</div><!-- 显示电量（中文注释） -->
              <div class="cell" :title="row.deviceTime">{{ row.deviceTime }}</div><!-- 显示设备时间（中文注释） -->
              <div class="cell" :title="row.serverTime">{{ row.serverTime }}</div><!-- 显示服务器时间（中文注释） -->
              <div class="cell" :title="row.credential">{{ row.credential }}</div><!-- 显示凭证ID（中文注释） -->
              <div class="cell" :title="row.remark">{{ row.remark }}</div><!-- 显示备注信息（中文注释） -->
              <div class="cell detail-cell" :title="row.detailText">{{ row.detailText }}</div><!-- 显示详情JSON（中文注释） -->
            </div>
          </template>
        </div>
      </div>
    </div>
    <div class="footer"><!-- 底部统计区域（中文注释） -->
      <span>共 {{ total }} 条记录，当前展示 {{ list.length }} 条</span><!-- 底部统计文本（中文注释） -->
    </div>
  </div>
</template>

<script>
import uniDatetimePicker from '@/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue' // 引入日期时间选择器（中文注释）

// 类型映射常量（中文注释）
const RECORD_TYPE_MAP = { 1: '开锁', 2: '关锁', 3: '常开开启', 4: '常开关闭', 5: '远程开锁', 6: '门未关报警', 7: '强拆报警', 8: '指纹开锁', 9: 'IC卡开锁', 10: '密码开锁', 11: '机械钥匙', 12: '管理员开锁', 13: '蓝牙开锁', 14: '网关开锁' };
// 方式映射常量（中文注释）
const METHOD_MAP = { 1: 'APP开锁', 2: '网关指令', 3: '键盘密码', 4: '指纹识别', 5: 'IC卡识别', 6: '机械钥匙', 7: '人脸识别', 8: '无线门铃', 9: '云端授权', 10: '其他方式' };

// 时间戳归一化函数（中文注释）
function normalizeTimestamp(value) {
  const num = Number(value); // 转换为数字（中文注释）
  if (!num || Number.isNaN(num)) return 0; // 非法值返回0（中文注释）
  return num < 1e11 ? num * 1000 : num; // 秒级转换为毫秒（中文注释）
}

export default {
  components: { uniDatetimePicker }, // 注册组件（中文注释）
  props: { isModal: { type: Boolean, default: false }, lockIdProp: { type: [Number, String], default: '' } }, // 组件属性定义（中文注释）
  data() {
    return {
      lockId: '', // 当前锁ID（中文注释）
      list: [], // 记录列表（中文注释）
      loading: false, // 加载状态（中文注释）
      total: 0, // 总记录数（中文注释）
      lastRefreshed: '', // 最近刷新时间（中文注释）
      lastError: '', // 最近错误信息（中文注释）
      query: { pageNo: 1, pageSize: 50, start: '', end: '' }, // 查询参数（中文注释）
      hotelId: '' // 当前酒店ID（用于读取ttlock_setting与token，中文注释）
    };
  },
  watch: {
    lockIdProp(newVal) {
      this.lockId = newVal || ''; // 同步锁ID属性（中文注释）
      if (this.lockId) { this.reload(); } // 锁ID变更后刷新数据（中文注释）
    }
  },
  created() {
    this.lockId = this.lockIdProp || ''; // 初始化锁ID（中文注释）
    try { // 初始化酒店ID（中文注释）
      const hotelData = uni.getStorageSync('fangtai_hotel'); // 读取缓存（中文注释）
      const hotel = typeof hotelData === 'string' ? JSON.parse(hotelData) : hotelData; // 兼容字符串（中文注释）
      this.hotelId = (hotel && hotel.hotel_id) ? hotel.hotel_id : '';} catch(_) { this.hotelId = ''; } // 赋值hotelId（中文注释）
    if (this.lockId) { this.reload(); } // 存在锁ID时立即加载（中文注释）
  },
  methods: {
    async reload() {
      if (!this.lockId) { uni.showToast({ title: '缺少lockId', icon: 'none' }); return; } // 校验锁ID（中文注释）
      if (this.loading) return; // 避免重复加载（中文注释）
      this.loading = true; // 标记加载开始（中文注释）
      this.lastError = ''; // 清空错误（中文注释）
      try {
        const params = this.buildParams(); // 构建请求参数（中文注释）
        const res = await uniCloud.callFunction({ name: 'ttlock-manager', data: { action: 'lockRecordList', data: params } }); // 调用云函数（中文注释）
        const result = res.result || {}; // 读取结果（中文注释）
        if (result.code === 0 && result.data) {
          const rawList = Array.isArray(result.data.list) ? result.data.list : []; // 获取列表数据（中文注释）
          this.list = rawList.map(item => this.normalizeRecord(item)); // 转换数据（中文注释）
          const total = Number(result.data.total ?? rawList.length); // 读取总数（中文注释）
          this.total = Number.isNaN(total) ? rawList.length : total; // 保存总数（中文注释）
          this.lastRefreshed = this.fmtTime(Date.now()); // 更新刷新时间（中文注释）
        } else {
          this.list = []; // 清空列表（中文注释）
          const msg = result.message || '加载失败'; // 错误信息（中文注释）
          this.lastError = msg; // 保存错误（中文注释）
          uni.showToast({ title: msg, icon: 'none' }); // 弹出提示（中文注释）
        }
      } catch (error) {
        console.error('ttlock records load error:', error); // 控制台输出错误（中文注释）
        this.list = []; // 清空列表（中文注释）
        this.lastError = error && error.message ? error.message : '网络错误'; // 保存错误描述（中文注释）
        uni.showToast({ title: '网络错误', icon: 'none' }); // 提示网络错误（中文注释）
      } finally {
        this.loading = false; // 结束加载状态（中文注释）
      }
    },
    applyFilter() {
      if (!this.lockId) { uni.showToast({ title: '缺少lockId', icon: 'none' }); return; } // 校验锁ID（中文注释）
      const start = this.query.start ? new Date(this.query.start).getTime() : 0; // 获取开始时间戳（中文注释）
      const end = this.query.end ? new Date(this.query.end).getTime() : 0; // 获取结束时间戳（中文注释）
      if (start && end && start > end) { uni.showToast({ title: '开始时间不能大于结束时间', icon: 'none' }); return; } // 校验时间范围（中文注释）
      this.query.pageNo = 1; // 重置页码（中文注释）
      this.reload(); // 重新加载（中文注释）
    },
    buildParams() {
      const params = { lockId: this.lockId, pageNo: this.query.pageNo, pageSize: this.query.pageSize, hotel_id: this.hotelId }; // 基本参数（附带hotel_id，中文注释）
      if (this.query.start) { params.startDate = normalizeTimestamp(new Date(this.query.start).getTime()); } // 添加开始时间（中文注释）
      if (this.query.end) { params.endDate = normalizeTimestamp(new Date(this.query.end).getTime()); } // 添加结束时间（中文注释）
      return params; // 返回参数对象（中文注释）
    },
    normalizeRecord(raw) {
      const deviceTs = normalizeTimestamp(raw.lockDate || raw.passiveDate || raw.deviceDate); // 设备时间戳（中文注释）
      const serverTs = normalizeTimestamp(raw.serverDate || raw.recordDate || raw.createDate); // 服务器时间戳（中文注释）
      const typeCode = Number(raw.recordType); // 类型编码（中文注释）
      const methodCode = Number(raw.recordTypeFromLock || raw.recordTypeFromCloud); // 方式编码（中文注释）
      const operator = raw.username || raw.operator || raw.userName || '-'; // 操作者（中文注释）
      const battery = raw.electricQuantity !== undefined ? `${raw.electricQuantity}%` : '-'; // 电量显示（中文注释）
      const credential = raw.keyId || raw.keyboardPwdId || raw.cardId || raw.fingerprintId || '-'; // 凭证ID（中文注释）
      return {
        time: serverTs ? this.fmtTime(serverTs) : (deviceTs ? this.fmtTime(deviceTs) : '-'), // 显示时间（中文注释）
        lockId: raw.lockId || this.lockId, // 锁ID（中文注释）
        typeText: this.translateType(typeCode), // 类型文本（中文注释）
        methodText: this.translateMethod(methodCode), // 方式文本（中文注释）
        operator, // 操作者文本（中文注释）
        battery, // 电量文本（中文注释）
        deviceTime: deviceTs ? this.fmtTime(deviceTs) : '-', // 设备时间文本（中文注释）
        serverTime: serverTs ? this.fmtTime(serverTs) : '-', // 服务器时间文本（中文注释）
        credential, // 凭证ID文本（中文注释）
        remark: raw.remark || raw.description || '-', // 备注文本（中文注释）
        detailText: this.safeStringify(raw) // 详情JSON文本（中文注释）
      };
    },
    translateType(code) {
      if (!code && code !== 0) return '未知'; // 空值处理（中文注释）
      return RECORD_TYPE_MAP[code] || `未知(${code})`; // 映射或回退（中文注释）
    },
    translateMethod(code) {
      if (!code && code !== 0) return '未知'; // 空值处理（中文注释）
      return METHOD_MAP[code] || `未知(${code})`; // 映射或回退（中文注释）
    },
    fmtTime(ts) {
      const date = new Date(normalizeTimestamp(ts)); // 构造日期对象（中文注释）
      if (Number.isNaN(date.getTime())) return '-'; // 非法时间处理（中文注释）
      const pad = value => String(value).padStart(2, '0'); // 补零函数（中文注释）
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`; // 格式化输出（中文注释）
    },
    safeStringify(obj) {
      try { return JSON.stringify(obj); } catch (e) { return '[无法序列化]'; } // JSON序列化安全处理（中文注释）
    }
  }
};
</script>

<style scoped>
.page { display: flex; flex-direction: column; height: 100vh; background: #f5f5f5; }
.header { display: flex; justify-content: space-between; align-items: center; padding: 8px 16px; background: #fff; border-bottom: 1px solid #e5e9ef; margin-bottom: 16px; }
.header-left { display: flex; align-items: center; gap: 10px; }
.title-mark { font-size: 16px; font-weight: 600; color: #2c3e50; }
.title-text { font-size: 14px; color: #5a6c7d; }
.info-group { display: flex; gap: 8px; flex-wrap: wrap; margin-left: 16px; }
.info-pill { font-size: 12px; color: #5a6c7d; background: #f1f4f8; border-radius: 12px; padding: 2px 10px; }
.info-pill.error { color: #e74c3c; background: #fdecea; }
.header-actions { display: flex; gap: 8px; }
.btn { padding: 6px 12px; border-radius: 4px; font-size: 12px; height: 28px; line-height: 28px; cursor: pointer; border: none; display: inline-flex; align-items: center; justify-content: center; }
.btn.primary { background: #3498db; color: #fff; }
.btn.minor { background: #fff; color: #34495e; border: 1px solid #d5dbdb; }
.content { padding: 10px 16px; display: flex; flex-direction: column; gap: 10px; background: #f5f7fa; }
.top-info { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: #2c3e50; }
.info-item { display: flex; align-items: center; gap: 4px; }
.info-label { color: #8a9aa9; }
.info-value { color: #2c3e50; font-weight: 600; }
.info-actions { display: flex; gap: 8px; margin-left: auto; }
.toolbar { display: flex; align-items: center; gap: 12px; padding: 8px 16px; background: #fff; border: 1px solid #e5e9ef; border-radius: 8px; margin: 0 16px 8px; }
.field { display: flex; align-items: center; gap: 8px; }
.field-group { display: flex; align-items: center; gap: 6px; }
.field-label { font-size: 12px; color: #8a9aa9; white-space: nowrap; }
.input { height: 28px; border: 1px solid #d5dbdb; border-radius: 4px; padding: 0 8px; font-size: 12px; }
.field.narrow .input { width: 80px; }
.date-picker { min-width: 160px; }
.scroll-area { flex: 1; margin: 0 16px 12px; border: 1px solid #d9dde5; background: #fff; overflow-x: scroll !important; overflow-y: hidden; scrollbar-width: auto; scrollbar-color: #6c757d #f8f9fa; max-height: calc(100vh - 240px); }
.scroll-area::-webkit-scrollbar { height: 10px; background-color: rgba(0, 0, 0, 0.03); }
.scroll-area::-webkit-scrollbar-track { background: #f8f9fa; }
.scroll-area::-webkit-scrollbar-thumb { background: #c1c7d0; border-radius: 5px; }
.table-wrapper { min-width: 1440px; background: #fff; display: flex; flex-direction: column; }
.table-row { display: grid; grid-template-columns: 160px 100px 120px 120px 120px 80px 160px 160px 120px 100px 200px; align-items: center; }
.table-header { background: #f7f8fb; border-bottom: 1px solid #e5e9ef; height: 40px; font-size: 12px; color: #2c3e50; font-weight: 600; }
.table-body .table-row { height: 44px; border-bottom: 1px solid #eef1f5; font-size: 12px; color: #2c3e50; transition: background 0.2s; }
.table-body .table-row:hover { background: #f3f7fd; }
.cell { padding: 0 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.detail-cell { font-family: 'Courier New', monospace; font-size: 11px; max-width: 200px; cursor: help; }
.loading, .empty { padding: 40px 20px; text-align: center; color: #409eff; font-size: 13px; }
.empty { color: #99a6b1; }
.footer { padding: 10px 16px; background: #fff; border-top: 1px solid #e5e9ef; text-align: right; font-size: 12px; color: #5a6c7d; }
</style>
