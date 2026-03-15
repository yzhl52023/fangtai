# OCR 功能添加指南

## 已完成的页面（3个）
✅ pages/fangtai/index.vue - 房态首页
✅ pages/fangtai/fangtai-order-index.vue - 订单列表
✅ pages/fangtai/fangtai-report-index.vue - 运营报表
✅ pages/fangtai/fangtai-report-room.vue - 报表-房型

## 待添加的页面（10个）
- pages/fangtai/fangtai-report-chuzulv.vue - 报表-出租率
- pages/fangtai/fangtai-report-cfrom.vue - 报表-来源
- pages/fangtai/clean-order-report.vue - 清扫任务统计
- pages/fangtai/clean-staff-performance.vue - 人员清扫绩效
- pages/fangtai/fangtai-finance-order.vue - 财务收支记录
- pages/fangtai/fangtai-finance-accbook.vue - 记账管理
- pages/fangtai/fangtai-clean-index.vue - 清扫首页
- pages/fangtai/fangtai-cleaner-lst.vue - 清扫人员列表
- pages/fangtai/cleaner-task-room-price.vue - 房型定价
- pages/fangtai/tt_locks_index.vue - 通通锁

## 添加步骤（每个页面需要修改 5 处）

### 1. 修改模板：添加事件监听
```vue
<!-- 修改前 -->
<FangtaiNavHeader active="reports" />

<!-- 修改后 -->
<FangtaiNavHeader active="reports" @open-ocr-preview="openOcrPreviewFromHeader" />
```

### 2. 添加 OCR 弹窗模板（在 </template> 前）
```vue
    <!-- OCR 预览弹窗（中文注释） -->
    <uni-popup
      ref="ocrPreviewPopup"
      type="center"
      :mask-click="false"
      v-if="showOcrPreviewModal"
      class="ocr-preview-popup"
    >
      <view
        style="
          width: 1167px;
          max-width: 98vw;
          height: 92vh;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 9999;
        "
      >
        <view
          style="
            flex: 1;
            overflow: hidden;
            height: 100%;
            position: relative;
            z-index: 9999;
          "
        >
          <OcrPreview
            :isModal="true"
            @close="closeOcrPreviewModal"
            @success="handleOcrPreviewSuccess"
          />
        </view>
      </view>
    </uni-popup>
  </view>
</template>
```

### 3. 添加组件导入
```javascript
// 在 <script> 标签内，其他 import 语句后添加
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
import OcrPreview from '@/pages/fangtai/ocr-preview.vue'
```

### 4. 注册组件
```javascript
export default {
  components: {
    uniPopup,
    OcrPreview,
    // ... 其他组件
  },
```

### 5. 添加 data 属性
```javascript
data() {
  return {
    // ... 其他属性
    // OCR 预览弹窗控制（中文注释）
    showOcrPreviewModal: false,
  }
},
```

### 6. 添加方法（在 methods 对象开头）
```javascript
methods: {
  // 打开 OCR 预览弹窗（从导航栏触发）（中文注释）
  openOcrPreviewFromHeader() {
    console.log('🔍 收到导航栏 OCR 按钮点击事件')
    this.showOcrPreviewModal = true
    this.$nextTick(() => {
      try {
        this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.open()
      } catch (e) {
        console.warn('打开 OCR 弹窗失败:', e)
      }
    })
  },

  // 关闭 OCR 预览弹窗（中文注释）
  closeOcrPreviewModal() {
    this.showOcrPreviewModal = false
    try {
      this.$refs.ocrPreviewPopup && this.$refs.ocrPreviewPopup.close()
    } catch (e) {}
  },

  // 处理 OCR 识别成功（中文注释）
  handleOcrPreviewSuccess(data) {
    console.log('✅ OCR 识别成功:', data)
    this.closeOcrPreviewModal()
    // 如果需要刷新数据，在这里添加刷新逻辑
  },

  // ... 其他方法
}
```

## 注意事项
1. 确保 `@open-ocr-preview` 事件监听器添加到 `FangtaiNavHeader` 组件上
2. OCR 弹窗模板要放在页面根 `</view>` 标签之前，`</template>` 标签之前
3. 组件导入顺序：先 `uniPopup`，再 `OcrPreview`
4. 组件注册顺序：先 `uniPopup`，再 `OcrPreview`，然后是其他组件
5. 方法添加在 `methods` 对象的开头位置，便于查找

## 测试清单
完成所有页面修改后，需要测试：
- [ ] 点击导航栏"OTA截图添加预约"按钮能打开弹窗
- [ ] OCR 弹窗能正常显示
- [ ] OCR 识别功能正常工作
- [ ] 关闭弹窗功能正常
- [ ] 识别成功后能正确处理数据
