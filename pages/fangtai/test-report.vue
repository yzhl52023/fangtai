<template>
  <view style="padding: 20px;">
    <text style="font-size: 24px; color: red;">🔴 测试页面</text>
    
    <view style="margin-top: 20px; padding: 20px; background: yellow;">
      <text>如果你能看到这段黄色文字，说明页面可以正常渲染</text>
    </view>
    
    <view style="margin-top: 20px; padding: 20px; background: lightblue;">
      <text style="font-size: 18px; font-weight: bold;">清扫报表</text>
      <view style="margin-top: 10px;">
        <text>- 清扫统计</text>
      </view>
      <view>
        <text>- 人员绩效</text>
      </view>
      <view>
        <text>- 定价分析</text>
      </view>
    </view>
    
    <view style="margin-top: 20px;">
      <text>现在尝试引入 ReportLeftNav 组件：</text>
    </view>
    
    <view style="margin-top: 10px; border: 2px solid red; min-height: 200px;">
      <ReportLeftNav active="clean_statistics" />
    </view>
  </view>
</template>

<script>
import ReportLeftNav from '@/components/ReportLeftNav.vue'

export default {
  components: {
    ReportLeftNav
  }
}
</script>
