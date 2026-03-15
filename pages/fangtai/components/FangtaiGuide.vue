<template>
  <view v-if="visible" class="guide-overlay" @click="handleOverlayClick">
    <!-- 遮罩层 -->
    <view class="guide-mask"></view>
    
    <!-- 向导内容 -->
    <view class="guide-container" @click.stop>
      <!-- 头部 -->
      <view class="guide-header">
        <text class="guide-title">使用向导</text>
        <view class="guide-close" @click="closeGuide">×</view>
      </view>
      
      <!-- 步骤指示器 -->
      <view class="guide-steps">
        <view
          v-for="(step, index) in steps"
          :key="index"
          class="step-indicator"
          :class="{ active: currentStep === index, completed: currentStep > index }"
          @click="goToStep(index)"
        >
          <text class="step-number">{{ index + 1 }}</text>
        </view>
      </view>
      
      <!-- 步骤内容 -->
      <view class="guide-content">
        <view class="step-title">{{ currentStepData.title }}</view>
        <view class="step-description">{{ currentStepData.description }}</view>
        
        <!-- 业务流程步骤 -->
        <view v-if="currentStepData.steps && currentStepData.steps.length > 0" class="step-process">
          <view class="process-title">操作步骤：</view>
          <view
            v-for="(processStep, pIndex) in currentStepData.steps"
            :key="pIndex"
            class="process-item"
          >
            <text class="process-number">{{ pIndex + 1 }}</text>
            <text class="process-text">{{ processStep }}</text>
          </view>
        </view>
        
        <!-- 提示信息 -->
        <view v-if="currentStepData.tips && currentStepData.tips.length > 0" class="step-tips">
          <view class="tips-title">💡 提示：</view>
          <view
            v-for="(tip, tIndex) in currentStepData.tips"
            :key="tIndex"
            class="tip-item"
          >
            {{ tip }}
          </view>
        </view>
      </view>
      
      <!-- 底部按钮 -->
      <view class="guide-footer">
        <button
          v-if="currentStep > 0"
          class="guide-btn prev-btn"
          @click="prevStep"
        >
          上一步
        </button>
        <button
          v-if="currentStep < steps.length - 1"
          class="guide-btn next-btn"
          @click="nextStep"
        >
          下一步
        </button>
        <button
          v-else
          class="guide-btn finish-btn"
          @click="finishGuide"
        >
          完成
        </button>
        <button class="guide-btn skip-btn" @click="skipGuide">
          跳过向导
        </button>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'FangtaiGuide',
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      currentStep: 0, // 当前步骤索引
      steps: [
        {
          title: '房态日历 - 新增预订',
          description: '在房态日历中创建新的预订订单，支持选择多个房间和日期范围。',
          steps: [
            '在日历网格中，点击空白单元格（没有订单的房间日期格子）',
            '可以连续点击多个单元格，选择多个房间和日期',
            '右键点击选中的单元格，选择"新增预定"',
            '在弹出的新增订单窗口中填写客人信息、日期、房价、支付方式等',
            '保存后，订单会自动显示在日历对应的单元格中',
          ],
          tips: [
            '支持同时选择多个房间和日期范围，批量创建订单',
            '订单创建后会自动刷新房态数据',
          ],
        },
        {
          title: '房态日历 - 查看订单',
          description: '查看订单的详细信息，包括客人信息、房间、价格、支付状态等。',
          steps: [
            '在日历网格中，找到有订单的单元格（显示客人姓名和来源）',
            '直接点击该单元格，会弹出订单详情窗口',
            '或者右键点击订单单元格，选择"查看订单"',
            '在订单详情窗口中可以查看完整的订单信息',
            '包括：客人姓名、联系方式、房间信息、价格、支付方式、订单状态等',
          ],
          tips: [
            '鼠标悬停在订单单元格上，会显示订单的简要信息',
            '维修房订单不能点击查看详情',
          ],
        },
        {
          title: '房态日历 - 编辑订单',
          description: '修改已存在的订单信息，如客人信息、日期、房价等。',
          steps: [
            '在日历网格中，找到要修改的订单单元格',
            '右键点击该订单单元格',
            '选择"修改订单"菜单项',
            '在弹出的编辑订单窗口中修改需要更改的信息',
            '修改完成后点击保存，订单信息会立即更新',
          ],
          tips: [
            '修改订单后，房态数据会自动刷新',
            '已入住或已退房的订单部分信息可能无法修改',
          ],
        },
        {
          title: '房态日历 - 办理入住',
          description: '为已预订的订单办理入住手续，更新订单状态为"已入住"。',
          steps: [
            '在日历网格中，找到状态为"已预订"的订单单元格',
            '右键点击该订单单元格',
            '选择"办理入住"菜单项',
            '在弹出的办理入住窗口中确认入住信息',
            '填写实际入住时间、押金等信息（如需要）',
            '点击确认后，订单状态更新为"已入住"',
          ],
          tips: [
            '只有状态为"已预订"或"已入住"的订单才能办理入住',
            '办理入住后，房间状态会相应更新',
          ],
        },
        {
          title: '房态日历 - 办理退房',
          description: '为已入住的订单办理退房手续，更新订单状态为"已退房"。',
          steps: [
            '在日历网格中，找到状态为"已入住"的订单单元格',
            '右键点击该订单单元格',
            '选择"办理退房"菜单项',
            '在弹出的办理退房窗口中确认退房信息',
            '填写实际退房时间、结算金额等信息',
            '点击确认后，订单状态更新为"已退房"',
          ],
          tips: [
            '只有状态为"已入住"或"已退房"的订单才能办理退房',
            '退房后，房间会变为可预订状态',
          ],
        },
        {
          title: '房态日历 - 取消订单与取消分房',
          description: '取消整个订单或仅取消订单的房间分配，释放房间。',
          steps: [
            '取消订单：右键点击订单单元格 → 选择"取消订单" → 确认后整个订单被取消',
            '取消分房：右键点击订单单元格 → 选择"取消分房" → 确认后仅释放房间，订单仍存在',
            '取消分房后，房间可以重新分配给其他订单',
            '取消分房的订单会在单元格右上角显示未分房数量标记',
          ],
          tips: [
            '取消订单会删除整个订单记录',
            '取消分房不会删除订单，只是释放房间资源',
            '已入住的订单不能直接取消分房',
          ],
        },
        {
          title: '维修房与安排清扫',
          description: '创建维修房订单，标记房间为维修状态；为订单安排清扫任务。',
          steps: [
            '创建维修房：选择多个房间日期单元格 → 右键选择"维修房" → 确认创建',
            '维修房订单特点：客人姓名显示为"维修房"，金额为0，房间状态为"维修"',
            '取消维修房：右键点击维修房单元格 → 选择"取消维修房" → 确认后房间恢复可用',
            '安排清扫：右键点击订单单元格 → 选择"安排清扫" → 选择清扫员和时间 → 确认',
          ],
          tips: [
            '维修房订单不能查看详情，不能办理入住',
            '安排清扫后，清扫任务会出现在清扫管理页面',
          ],
        },
        {
          title: '房间清洁状态管理',
          description: '切换房间的清洁状态，标记房间为"干净"或"脏房"。',
          steps: [
            '在左侧房间列表中，找到要切换状态的房间',
            '直接点击房间号或状态标签',
            '房间状态会在"干净"和"脏房"之间切换',
            '干净房间显示绿色背景，脏房显示红色背景',
          ],
          tips: [
            '房间状态切换会立即保存到系统',
            '房间状态影响房间的可预订性',
          ],
        },
        {
          title: '日期选择与导航',
          description: '使用日期选择器和导航按钮，查看不同日期范围的房态。',
          steps: [
            '点击顶部日期选择器，打开日历弹窗',
            '在日历中选择起始日期，系统会自动显示该日期范围的房态',
            '使用左右箭头按钮（< 和 >）可以快速切换日期范围',
            '每次切换会向前或向后移动5天的日期范围',
            '日历网格顶部显示当前日期范围的每一天',
          ],
          tips: [
            '日期范围默认显示5天',
            '鼠标悬停在日期列上，会显示该日期的订单总额',
          ],
        },
        {
          title: '订单拖拽与订单悬浮提示',
          description: '通过拖拽调整订单的房间分配；查看订单的详细信息。',
          steps: [
            '拖拽订单：点击并按住订单单元格，拖动到目标房间和日期',
            '释放鼠标后，订单会移动到新的位置',
            '订单悬浮提示：将鼠标悬停在订单单元格上',
            '会显示一个信息卡片，包含订单的关键信息',
            '包括：客人姓名、来源、支付方式、实付/应付金额等',
          ],
          tips: [
            '拖拽功能可以快速调整订单的房间分配',
            '悬浮提示可以帮助快速了解订单信息，无需打开详情',
          ],
        },
        {
          title: 'OTA截图识别新增订单',
          description: '通过上传OTA平台的订单截图，自动识别并创建订单。',
          steps: [
            '点击顶部导航栏右侧的"OTA截图添加预约"按钮（📷图标）',
            '在弹出的OCR识别窗口中，上传或拍摄订单截图',
            '系统会自动识别截图中的订单信息',
            '识别成功后，会自动打开新增订单窗口，并填入识别到的信息',
            '检查并完善订单信息后，点击保存即可创建订单',
          ],
          tips: [
            '支持识别携程、去哪儿、美团等主流OTA平台的订单截图',
            '识别后需要人工核对和补充信息',
            'OCR识别功能可以提高录入效率',
          ],
        },
      ],
    }
  },
  computed: {
    // 当前步骤的数据
    currentStepData() {
      return this.steps[this.currentStep] || {}
    },
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        // 显示向导时，重置到第一步
        this.currentStep = 0
      }
    },
  },
  methods: {
    // 下一步
    nextStep() {
      if (this.currentStep < this.steps.length - 1) {
        this.currentStep++
      }
    },
    // 上一步
    prevStep() {
      if (this.currentStep > 0) {
        this.currentStep--
      }
    },
    // 跳转到指定步骤
    goToStep(index) {
      if (index >= 0 && index < this.steps.length) {
        this.currentStep = index
      }
    },
    // 完成向导
    finishGuide() {
      this.closeGuide()
      // 保存用户已完成向导的状态
      this.saveGuideStatus(true)
    },
    // 跳过向导
    skipGuide() {
      this.closeGuide()
      // 保存用户跳过向导的状态
      this.saveGuideStatus(false)
    },
    // 关闭向导
    closeGuide() {
      this.$emit('close')
    },
    // 点击遮罩层
    handleOverlayClick() {
      // 点击遮罩不关闭，需要点击关闭按钮或完成/跳过
    },
    // 保存向导状态到本地存储
    saveGuideStatus(completed) {
      try {
        const guideStatus = {
          completed: completed,
          skipped: !completed,
          completedAt: Date.now(),
        }
        uni.setStorageSync('fangtai_guide_status', guideStatus)
      } catch (e) {
        console.error('保存向导状态失败:', e)
      }
    },
  },
}
</script>

<style scoped>
.guide-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guide-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

.guide-container {
  position: relative;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 100001;
}

.guide-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.guide-title {
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
}

.guide-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.2s;
}

.guide-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.guide-steps {
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e5e9;
  overflow-x: auto;
}

.step-indicator {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e1e5e9;
  color: #5a6c7d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  flex-shrink: 0;
}

.step-indicator.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  transform: scale(1.1);
}

.step-indicator.completed {
  background: #27ae60;
  color: #ffffff;
}

.step-number {
  font-size: 14px;
}

.guide-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.step-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
}

.step-description {
  font-size: 14px;
  color: #5a6c7d;
  line-height: 1.6;
  margin-bottom: 20px;
}

.step-process {
  margin-top: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.process-title {
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
}

.process-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;
  gap: 12px;
}

.process-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #667eea;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
  margin-top: 2px;
}

.process-text {
  flex: 1;
  font-size: 14px;
  color: #34495e;
  line-height: 1.6;
}

.step-tips {
  margin-top: 20px;
  padding: 16px;
  background: #fff9e6;
  border-radius: 8px;
  border-left: 4px solid #f39c12;
}

.tips-title {
  font-size: 15px;
  font-weight: 600;
  color: #d68910;
  margin-bottom: 10px;
}

.tip-item {
  font-size: 13px;
  color: #856404;
  line-height: 1.6;
  margin-bottom: 6px;
}

.tip-item:last-child {
  margin-bottom: 0;
}

.guide-footer {
  padding: 16px 24px;
  border-top: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  background: #f8f9fa;
}

.guide-btn {
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.prev-btn {
  background: #ecf0f1;
  color: #34495e;
}

.prev-btn:hover {
  background: #d5dbdb;
}

.next-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.next-btn:hover {
  opacity: 0.9;
}

.finish-btn {
  background: #27ae60;
  color: #ffffff;
}

.finish-btn:hover {
  background: #229954;
}

.skip-btn {
  background: transparent;
  color: #7f8c8d;
  border: 1px solid #bdc3c7;
}

.skip-btn:hover {
  color: #34495e;
  border-color: #95a5a6;
}
</style>