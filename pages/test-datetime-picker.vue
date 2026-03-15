<template>
  <view class="container">
    <view class="title">测试 uni-datetime-picker</view>

    <view class="test-item">
      <text class="label">type="datetime" 测试:</text>
      <uni-datetime-picker
        type="datetime"
        v-model="datetimeValue"
        @change="onDatetimeChange"
        :clear-icon="false"
      />
      <text class="value">值: {{ datetimeValue }}</text>
    </view>

    <view class="test-item">
      <text class="label">type="date" 测试:</text>
      <uni-datetime-picker
        type="date"
        v-model="dateValue"
        @change="onDateChange"
        :clear-icon="false"
      />
      <text class="value">值: {{ dateValue }}</text>
    </view>

    <view class="test-item">
      <text class="label">带初始值的 datetime:</text>
      <uni-datetime-picker
        type="datetime"
        v-model="datetimeWithInit"
        @change="onDatetimeWithInitChange"
        :clear-icon="false"
      />
      <text class="value">值: {{ datetimeWithInit }}</text>
    </view>

    <button @click="setCurrentTime">设置当前时间</button>
    <button @click="clearAll">清空所有</button>
  </view>
</template>

<script>
export default {
  data() {
    return {
      datetimeValue: '',
      dateValue: '',
      datetimeWithInit: '2025-12-22 08:55:12',
    }
  },
  methods: {
    onDatetimeChange(e) {
      console.log('datetime change:', e)
      this.datetimeValue = e
    },
    onDateChange(e) {
      console.log('date change:', e)
      this.dateValue = e
    },
    onDatetimeWithInitChange(e) {
      console.log('datetime with init change:', e)
      this.datetimeWithInit = e
    },
    setCurrentTime() {
      const now = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      this.datetimeValue = `${now.getFullYear()}-${pad(
        now.getMonth() + 1
      )}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(
        now.getMinutes()
      )}:${pad(now.getSeconds())}`
      console.log('设置时间:', this.datetimeValue)
    },
    clearAll() {
      this.datetimeValue = ''
      this.dateValue = ''
      this.datetimeWithInit = ''
    },
  },
}
</script>

<style scoped>
.container {
  padding: 20px;
}
.title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 20px;
}
.test-item {
  margin-bottom: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}
.label {
  display: block;
  margin-bottom: 10px;
  font-weight: 600;
}
.value {
  display: block;
  margin-top: 10px;
  color: #666;
  font-size: 14px;
}
button {
  margin: 10px 5px;
  padding: 10px 20px;
  background: #007aff;
  color: white;
  border: none;
  border-radius: 4px;
}
</style>
