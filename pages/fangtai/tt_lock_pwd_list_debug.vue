<template>
  <view class="test-container">
    <view class="test-section">
      <text class="test-title">Picker 测试页面</text>

      <!-- 测试1: 基础 picker -->
      <view class="test-item">
        <text class="label">测试1 - 基础Picker:</text>
        <picker
          mode="selector"
          :range="testOptions"
          range-key="label"
          :value="testIndex"
          @change="onTestChange"
        >
          <view class="picker-display">
            {{ testOptions[testIndex].label }}
          </view>
        </picker>
      </view>

      <!-- 测试2: 在弹窗中的 picker -->
      <button @click="openTestPopup">打开弹窗测试</button>

      <!-- 数据显示 -->
      <view class="debug-info">
        <text>当前选中索引: {{ testIndex }}</text>
        <text>当前选中值: {{ testOptions[testIndex].value }}</text>
        <text>选项数组长度: {{ testOptions.length }}</text>
      </view>
    </view>

    <!-- 测试弹窗 -->
    <uni-popup ref="testPopup" type="center" :mask-click="false">
      <view class="test-dialog">
        <view class="dialog-title">弹窗中的Picker测试</view>
        <view class="dialog-body">
          <view class="form-row">
            <text class="label">选择类型:</text>
            <picker
              mode="selector"
              :range="testOptions"
              range-key="label"
              :value="testIndex"
              @change="onTestChange"
              @click="handlePickerClick"
            >
              <view class="picker-value">
                {{ testOptions[testIndex].label }}
              </view>
            </picker>
          </view>
        </view>
        <view class="dialog-footer">
          <button @click="closeTestPopup">关闭</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'

export default {
  components: { uniPopup },
  data() {
    return {
      testIndex: 0,
      testOptions: [
        { label: '选项1', value: 1 },
        { label: '选项2', value: 2 },
        { label: '选项3', value: 3 },
      ],
    }
  },
  methods: {
    onTestChange(e) {
      console.log('【测试】Picker change 事件:', e)
      console.log('【测试】e.detail:', e.detail)
      console.log('【测试】e.detail.value:', e.detail.value)
      this.testIndex = parseInt(e.detail.value)
      console.log('【测试】更新后的 testIndex:', this.testIndex)
      this.$forceUpdate()
    },
    handlePickerClick(e) {
      console.log('【测试】Picker click 事件:', e)
    },
    openTestPopup() {
      console.log('【测试】打开弹窗')
      this.$refs.testPopup && this.$refs.testPopup.open()
    },
    closeTestPopup() {
      this.$refs.testPopup && this.$refs.testPopup.close()
    },
  },
}
</script>

<style scoped>
.test-container {
  padding: 20px;
}
.test-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
}
.test-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 20px;
  display: block;
}
.test-item {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.label {
  font-size: 14px;
  color: #333;
}
.picker-display {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 150px;
}
.debug-info {
  margin-top: 20px;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.debug-info text {
  font-size: 12px;
  color: #666;
}

/* 弹窗样式 */
.test-dialog {
  width: 400px;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}
.dialog-title {
  padding: 16px;
  background: #f8f9fa;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 1px solid #e8ecef;
}
.dialog-body {
  padding: 20px;
}
.form-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.form-row .label {
  width: 80px;
  flex-shrink: 0;
}
.picker-value {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}
.dialog-footer {
  padding: 16px;
  border-top: 1px solid #e8ecef;
  display: flex;
  justify-content: flex-end;
}
</style>
