<template>
  <view class="container"> <!-- 容器：弹窗主体（中文注释） -->
    <view class="header"> <!-- 头部标题（中文注释） -->
      <text class="title">取消订单</text>
    </view>

    <view class="content"> <!-- 内容区域（中文注释） -->
      <view class="tip"> <!-- 顶部提示语（中文注释） -->
        <text class="tip-text">该订单已收款 ¥{{paidAmount.toFixed(2)}}，是否确认取消订单？</text>
      </view>

      <view class="section"> <!-- 财务处理选择区域（中文注释） -->
        <text class="section-title">财务是否需要处理</text>
        <view class="radio-group">
          <label class="radio-item" @click="setFinance(false)">
            <view class="radio" :class="{'checked': !financeNeeded}"></view>
            <text class="label">不需要</text>
          </label>
          <label class="radio-item" @click="setFinance(true)">
            <view class="radio" :class="{'checked': financeNeeded}"></view>
            <text class="label">需要</text>
          </label>
        </view>
        <text class="helper">说明：选择“需要”，系统会将本次取消标记为需财务处理，便于后续对账。</text>
      </view>

      <view class="section"> <!-- 取消原因区域（中文注释） -->
        <text class="section-title required">请选择取消订单的原因</text>
        <view class="reason-grid">
          <label v-for="(r, idx) in reasons" :key="idx" class="reason-item" @click="selectedReason=r">
            <view class="radio" :class="{'checked': selectedReason===r}"></view>
            <text class="label">{{r}}</text>
          </label>
        </view>
        <text class="helper">请根据实际情况选择一个最贴近的原因，便于统计。</text>
      </view>
    </view>

    <view class="footer"> <!-- 底部操作区（中文注释） -->
      <button class="btn cancel" @click="$emit('close')">取消</button>
      <button class="btn confirm" :disabled="!selectedReason" @click="submitCancel">确认</button>
    </view>
  </view>
</template>

<script>
const { getOrderAccountIdentity } = require('./pms-session-util.js')

export default { // 导出组件（中文注释）
  props: { // 组件入参（中文注释）
    isModal: { type: Boolean, default: false }, // 是否作为弹窗（中文注释）
    ordId: { type: String, default: '' } // 订单ID（中文注释）
  },
  data() { // 本地状态（中文注释）
    return {
      financeNeeded: false, // 是否需要财务处理（中文注释）
      selectedReason: '', // 选择的取消原因（中文注释）
      reasons: ['客人预定未到','客人预约取消','满房拒单','调整房态','重复订单','其他'], // 原因枚举（中文注释）
      paidAmount: 0, // 已收款金额（中文注释）
      loading: false, // 加载状态（中文注释）
      operaterInfo: {} // 操作人信息（中文注释）
    }
  },
  created() { // 初始化时加载操作人与收款信息（中文注释）
    try { // 读取操作人（中文注释）
      const oper = uni.getStorageSync('fangtai_operater') // 从缓存获取（中文注释）
      if (oper && oper.operater_id) this.operaterInfo = oper // 赋值（中文注释）
    } catch (e) {}
    this.fetchPaidAmount() // 拉取已收款金额（中文注释）
  },
  methods: { // 方法集合（中文注释）
    setFinance(v) { // 设置是否需要财务处理（中文注释）
      this.financeNeeded = !!v // 取布尔（中文注释）
    },
    async fetchPaidAmount() { // 查询收款合计（中文注释）
      try { // 异常保护（中文注释）
        if (!this.ordId) return // 无订单ID跳过（中文注释）
        this.loading = true // 标记加载（中文注释）
        const res = await uniCloud.callFunction({ // 调用云函数（中文注释）
          name: 'fangtai-manage', // 云函数名（中文注释）
          data: { action: 'getOrderDetail', ord_id: this.ordId } // 入参（中文注释）
        })
        const payments = res?.result?.data?.paymentOrders || [] // 获取支付记录（中文注释）
        let total = 0 // 合计初始化（中文注释）
        payments.forEach(p => { // 遍历记录（中文注释）
          const amount = parseFloat(p?.pay_amount) || 0 // 金额数值化（中文注释）
          if (p?.pay_action === '退款' || p?.pay_action === '退押金') { // 负向类型（中文注释）
            total -= amount // 扣减（中文注释）
          } else { // 正向类型（中文注释）
            total += amount // 累加（中文注释）
          }
        })
        this.paidAmount = total // 赋值显示（中文注释）
      } catch (e) { // 捕获异常（中文注释）
        this.paidAmount = 0 // 兜底（中文注释）
      } finally {
        this.loading = false // 结束加载（中文注释）
      }
    },
    async submitCancel() { // 提交取消（中文注释）
      try { // 异常保护（中文注释）
        if (!this.ordId) { // 校验订单（中文注释）
          uni.showToast({ title: '缺少订单ID', icon: 'none' }) // 提示（中文注释）
          return // 终止（中文注释）
        }
        if (!this.operaterInfo || !this.operaterInfo.operater_id) { // 校验操作人（中文注释）
          try { const cacheOper = uni.getStorageSync('fangtai_operater'); if (cacheOper?.operater_id) this.operaterInfo = cacheOper } catch(e) {}
        }
        if (!this.operaterInfo || !this.operaterInfo.operater_id) { // 再次判空（中文注释）
          uni.showToast({ title: '缺少操作人信息，请重新登录', icon: 'none' }) // 提示（中文注释）
          return // 终止（中文注释）
        }
        if (!this.selectedReason) { // 必选原因（中文注释）
          uni.showToast({ title: '请选择取消原因', icon: 'none' }) // 提示（中文注释）
          return // 终止（中文注释）
        }
        
        // 获取账号身份信息（中文注释）
        let account_type, account_id;
        try {
          const accountIdentity = getOrderAccountIdentity(this.operaterInfo && this.operaterInfo.operater_id);
          account_type = accountIdentity.account_type;
          account_id = accountIdentity.account_id;
        } catch (e) {
          console.error('[cancel-order] 获取账号身份失败:', e.message);
          uni.showModal({
            title: '会话异常',
            content: e.message || '会话异常，请重新登录',
            showCancel: false,
            confirmText: '重新登录',
            success: () => {
              uni.redirectTo({
                url: '/pages/fangtai/login'
              });
            }
          });
          return;
        }
        
        uni.showLoading({ title: '正在取消...' }) // 显示加载（中文注释）
        const result = await uniCloud.callFunction({ // 调用后端取消（中文注释）
          name: 'fangtai-manage', // 名称（中文注释）
          data: { // 传参（中文注释）
            action: 'cancelOrder', // 动作（中文注释）
            ord_id: this.ordId, // 订单ID（中文注释）
            operater_id: this.operaterInfo.operater_id, // 操作人ID（中文注释）
            cancel_bill_needed: this.financeNeeded, // 财务处理标记（中文注释）
            cancel_reason: this.selectedReason, // 取消原因（中文注释）
            account_type, // 账号类型（中文注释）
            account_id // 账号ID（中文注释）
          }
        })
        uni.hideLoading() // 隐藏加载（中文注释）
        if (result?.result?.code === 0) { // 成功判断（中文注释）
          uni.showToast({ title: '订单已取消', icon: 'success' }) // 成功提示（中文注释）
          this.$emit('success') // 通知父组件成功（中文注释）
          this.$emit('close') // 关闭弹窗（中文注释）
        } else { // 失败分支（中文注释）
          uni.showToast({ title: result?.result?.message || '取消失败', icon: 'none' }) // 失败提示（中文注释）
        }
      } catch (e) { // 捕获异常（中文注释）
        uni.hideLoading() // 兜底隐藏（中文注释）
        uni.showToast({ title: '取消失败: ' + (e.message || e), icon: 'none' }) // 提示（中文注释）
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container { /* 外层容器（中文注释） */
  width: 720px;
  max-width: 96vw;
  background: #fff;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}
.header { /* 头部（中文注释） */
  padding: 16px 20px;
  border-bottom: 1px solid #eef0f3;
}
.title { /* 标题文字（中文注释） */
  font-size: 18px;
  font-weight: 700;
  color: #2c3e50;
}
.content { /* 内容区（中文注释） */
  padding: 20px;
}
.tip { /* 顶部提示（中文注释） */
  background: #f8f9fa;
  border-left: 4px solid #17a2b8;
  border-radius: 6px;
  padding: 10px 12px;
  margin-bottom: 16px;
}
.tip-text { /* 提示文字（中文注释） */
  font-size: 14px;
  color: #2c3e50;
}
.section { /* 区块容器（中文注释） */
  margin-top: 12px;
}
.section-title { /* 区块标题（中文注释） */
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}
.section-title.required::before { /* 必填红星（中文注释） */
  content: '*';
  color: #e74c3c;
  margin-right: 6px;
}
.radio-group { /* 单选组（中文注释） */
  display: flex;
  gap: 20px;
  margin-top: 10px;
}
.radio-item { /* 单选项（中文注释） */
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.radio { /* 自定义单选圆点（中文注释） */
  width: 14px;
  height: 14px;
  border: 2px solid #999;
  border-radius: 50%;
  position: relative;
}
.radio.checked { /* 选中态（中文注释） */
  border-color: #2ecc71;
}
.radio.checked::after { /* 选中圆心（中文注释） */
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 6px;
  height: 6px;
  transform: translate(-50%, -50%);
  background: #2ecc71;
  border-radius: 50%;
}
.label { /* 标签文字（中文注释） */
  font-size: 14px;
  color: #2c3e50;
}
.helper { /* 辅助说明（中文注释） */
  display: block;
  font-size: 12px;
  color: #6c757d;
  margin-top: 6px;
}
.reason-grid { /* 原因列表（中文注释） */
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 24px;
  margin-top: 10px;
}
.reason-item { /* 原因项（中文注释） */
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.footer { /* 底部按钮条（中文注释） */
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 20px;
  border-top: 1px solid #eef0f3;
}
.btn { /* 通用按钮（中文注释） */
  min-width: 84px;
  height: 32px;
  line-height: 32px;
  padding: 0 14px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
}
.btn.cancel { /* 取消按钮（中文注释） */
  background: #e9ecef;
  color: #2c3e50;
}
.btn.confirm { /* 确认按钮（中文注释） */
  background: #28a745;
  color: #fff;
}
</style>


