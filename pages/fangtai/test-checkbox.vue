<template>
  <view class="test-page">
    <view class="title">Checkbox 测试页面</view>

    <view class="section">
      <text class="section-title">方法1：label 包裹 + @click.stop</text>
      <checkbox-group>
        <label
          v-for="item in items"
          :key="item.id"
          class="item"
          @click.stop="toggle1(item.id)"
        >
          <checkbox :value="item.id" :checked="selected1.includes(item.id)" />
          <text>{{ item.name }}</text>
        </label>
      </checkbox-group>
      <text class="result">已选: {{ selected1.join(', ') }}</text>
    </view>

    <view class="section">
      <text class="section-title">方法2：view 包裹 + @tap</text>
      <view
        v-for="item in items"
        :key="item.id"
        class="item"
        @tap="toggle2(item.id)"
      >
        <checkbox
          :value="item.id"
          :checked="selected2.includes(item.id)"
          disabled
        />
        <text>{{ item.name }}</text>
      </view>
      <text class="result">已选: {{ selected2.join(', ') }}</text>
    </view>

    <view class="section">
      <text class="section-title">方法3：自定义UI + @touchstart</text>
      <view
        v-for="item in items"
        :key="item.id"
        class="item"
        @touchstart="toggle3(item.id)"
      >
        <view :class="['box', selected3.includes(item.id) ? 'checked' : '']">
          <text v-if="selected3.includes(item.id)">✓</text>
        </view>
        <text>{{ item.name }}</text>
      </view>
      <text class="result">已选: {{ selected3.join(', ') }}</text>
    </view>

    <view class="section">
      <text class="section-title">方法4：纯 view + pointer-events</text>
      <view
        v-for="item in items"
        :key="item.id"
        class="item clickable"
        @click="toggle4(item.id)"
      >
        <view :class="['box', selected4.includes(item.id) ? 'checked' : '']">
          <text v-if="selected4.includes(item.id)">✓</text>
        </view>
        <text>{{ item.name }}</text>
      </view>
      <text class="result">已选: {{ selected4.join(', ') }}</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      items: [
        { id: '1', name: '选项1' },
        { id: '2', name: '选项2' },
        { id: '3', name: '选项3' },
      ],
      selected1: [],
      selected2: [],
      selected3: [],
      selected4: [],
    }
  },
  methods: {
    toggle1(id) {
      console.log('[方法1] toggle1 被调用，id:', id)
      const index = this.selected1.indexOf(id)
      if (index > -1) {
        this.selected1.splice(index, 1)
      } else {
        this.selected1.push(id)
      }
      console.log('[方法1] selected1:', this.selected1)
    },

    toggle2(id) {
      console.log('[方法2] toggle2 被调用，id:', id)
      const index = this.selected2.indexOf(id)
      if (index > -1) {
        this.selected2.splice(index, 1)
      } else {
        this.selected2.push(id)
      }
      console.log('[方法2] selected2:', this.selected2)
    },

    toggle3(id) {
      console.log('[方法3] toggle3 被调用，id:', id)
      const index = this.selected3.indexOf(id)
      if (index > -1) {
        this.selected3.splice(index, 1)
      } else {
        this.selected3.push(id)
      }
      console.log('[方法3] selected3:', this.selected3)
    },

    toggle4(id) {
      console.log('[方法4] toggle4 被调用，id:', id)
      const index = this.selected4.indexOf(id)
      if (index > -1) {
        this.selected4.splice(index, 1)
      } else {
        this.selected4.push(id)
      }
      console.log('[方法4] selected4:', this.selected4)
    },
  },
}
</script>

<style scoped>
.test-page {
  padding: 20px;
}

.title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
}

.section {
  margin-bottom: 30px;
  padding: 15px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #333;
}

.item {
  display: flex;
  align-items: center;
  padding: 10px;
  margin-bottom: 8px;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
}

.item.clickable {
  pointer-events: auto;
}

.item text {
  margin-left: 10px;
  pointer-events: none;
}

.box {
  width: 20px;
  height: 20px;
  border: 2px solid #999;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.box.checked {
  background: #3498db;
  border-color: #3498db;
  color: #fff;
}

.result {
  display: block;
  margin-top: 15px;
  padding: 10px;
  background: #e8f5e9;
  border-radius: 4px;
  color: #2e7d32;
  font-weight: 600;
}
</style>
