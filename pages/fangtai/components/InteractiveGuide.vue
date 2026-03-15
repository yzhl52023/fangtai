<template>
  <view v-if="visible" class="interactive-guide-overlay">
    <!-- 遮罩层 -->
    <view class="guide-mask" :style="maskStyle"></view>
    
    <!-- 高亮区域 -->
    <view
      v-if="highlightRect"
      class="highlight-box"
      :style="highlightStyle"
    >
      <view class="highlight-border"></view>
      <view class="highlight-glow"></view>
    </view>
    
    <!-- 引导提示框 -->
    <view
      v-if="highlightRect && currentStep"
      class="guide-tooltip"
      :style="tooltipStyle"
    >
      <view class="tooltip-header">
        <text class="step-title">{{ currentStep.title }}</text>
        <text class="tooltip-close" @click="closeGuide">×</text>
      </view>
      <view class="tooltip-content">
        <text class="step-description">{{ currentStep.description }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'InteractiveGuide',
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    // 当前步骤（1: 点击单元格, 2: 右键点击, 3: 点击新建订单，中文注释）
    step: {
      type: Number,
      default: 0,
    },
    // 目标元素的选择器或ref（中文注释）
    target: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      highlightRect: null, // 高亮区域的位置信息（中文注释）
      steps: [
        {
          title: '第一步：选择空白单元格',
          description: '请点击鼠标左键，选中这个空白的单元格。',
        },
        {
          title: '第二步：打开操作菜单',
          description: '请在这个单元格上点击鼠标右键，打开操作菜单。',
        },
        {
          title: '第三步：点击新建订单',
          description: '请在右键菜单中点击"新增预定"选项。',
        },
      ],
    }
  },
  computed: {
    // 当前步骤数据（中文注释）
    currentStep() {
      if (this.step > 0 && this.step <= this.steps.length) {
        return this.steps[this.step - 1]
      }
      return null
    },
    // 遮罩层样式（中文注释）
    maskStyle() {
      if (!this.highlightRect) {
        return {}
      }
      return {
        clipPath: `polygon(
          0% 0%,
          0% 100%,
          ${this.highlightRect.left}px 100%,
          ${this.highlightRect.left}px ${this.highlightRect.top}px,
          ${this.highlightRect.right}px ${this.highlightRect.top}px,
          ${this.highlightRect.right}px ${this.highlightRect.bottom}px,
          ${this.highlightRect.left}px ${this.highlightRect.bottom}px,
          ${this.highlightRect.left}px 100%,
          100% 100%,
          100% 0%
        )`,
      }
    },
    // 高亮区域样式（中文注释）
    highlightStyle() {
      if (!this.highlightRect) {
        return { display: 'none' }
      }
      return {
        left: this.highlightRect.left + 'px',
        top: this.highlightRect.top + 'px',
        width: this.highlightRect.width + 'px',
        height: this.highlightRect.height + 'px',
      }
    },
    // 提示框样式（中文注释）
    tooltipStyle() {
      if (!this.highlightRect) {
        return {}
      }
      // 根据步骤决定提示框位置（中文注释）
      const padding = 20
      let left = 0
      let top = 0
      
      if (this.step === 1 || this.step === 2) {
        // 第一步和第二步：提示框在右侧（中文注释）
        left = this.highlightRect.right + padding
        top = this.highlightRect.top + this.highlightRect.height / 2
        return {
          left: left + 'px',
          top: top + 'px',
          transform: 'translateY(-50%)',
        }
      } else if (this.step === 3) {
        // 第三步：提示框在左侧（中文注释）
        left = this.highlightRect.left - padding
        top = this.highlightRect.top + this.highlightRect.height / 2
        return {
          left: left + 'px',
          top: top + 'px',
          transform: 'translate(-100%, -50%)',
        }
      }
      
      return {}
    },
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.updateHighlight()
        })
      } else {
        this.highlightRect = null
      }
    },
    step() {
      this.$nextTick(() => {
        this.updateHighlight()
      })
    },
    target() {
      this.$nextTick(() => {
        this.updateHighlight()
      })
    },
  },
  methods: {
    // 更新高亮区域位置（中文注释）
    updateHighlight() {
      if (!this.visible || !this.target) {
        this.highlightRect = null
        return
      }
      
      // 延迟执行，确保DOM已渲染（中文注释）
      setTimeout(() => {
        this._doUpdateHighlight()
      }, 100)
    },
    // 实际执行更新高亮区域（中文注释）
    _doUpdateHighlight() {
      // #ifdef H5
      if (typeof document === 'undefined') {
        return
      }
      
      let element = null
      
      // 通过选择器获取元素（中文注释）
      if (this.target.startsWith('.')) {
        element = document.querySelector(this.target)
        // 如果选择器匹配多个元素，选择第一个可见的（中文注释）
        if (!element) {
          const elements = document.querySelectorAll(this.target)
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i]
            const rect = el.getBoundingClientRect()
            if (rect.width > 0 && rect.height > 0) {
              element = el
              break
            }
          }
        }
      }
      
      if (!element) {
        // 如果找不到元素，延迟重试（中文注释）
        setTimeout(() => {
          this._doUpdateHighlight()
        }, 200)
        return
      }
      
      // 获取元素位置信息（中文注释）
      const rect = element.getBoundingClientRect()
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft || 0
      
      const padding = 8
      
      this.highlightRect = {
        left: rect.left + scrollLeft - padding,
        top: rect.top + scrollTop - padding,
        right: rect.right + scrollLeft + padding,
        bottom: rect.bottom + scrollTop + padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      }
      
      // 滚动到目标元素位置（中文注释）
      this.scrollToTarget(element)
      // #endif
    },
    // 滚动到目标元素（中文注释）
    scrollToTarget(element) {
      // #ifdef H5
      if (!element || typeof window === 'undefined') return
      
      const rect = element.getBoundingClientRect()
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft || 0
      
      const targetTop = rect.top + scrollTop - 100
      const targetLeft = rect.left + scrollLeft
      
      if (window.scrollTo) {
        window.scrollTo({
          top: targetTop,
          left: targetLeft,
          behavior: 'smooth',
        })
      }
      // #endif
    },
    // 关闭引导（中文注释）
    closeGuide() {
      this.$emit('close')
    },
  },
}
</script>

<style scoped>
.interactive-guide-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99999;
  pointer-events: none;
}

.guide-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(2px);
  pointer-events: auto;
}

.highlight-box {
  position: absolute;
  z-index: 100000;
  pointer-events: none;
}

.highlight-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 3px solid #667eea;
  border-radius: 8px;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2), 0 0 20px rgba(102, 126, 234, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

.highlight-glow {
  position: absolute;
  top: -10px;
  left: -10px;
  right: -10px;
  bottom: -10px;
  border-radius: 12px;
  background: radial-gradient(circle, rgba(102, 126, 234, 0.3) 0%, transparent 70%);
  animation: glow 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2), 0 0 20px rgba(102, 126, 234, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(102, 126, 234, 0.3), 0 0 30px rgba(102, 126, 234, 0.6);
  }
}

@keyframes glow {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.8;
  }
}

.guide-tooltip {
  position: absolute;
  z-index: 100001;
  min-width: 280px;
  max-width: 360px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  pointer-events: auto;
}

.tooltip-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #e1e5e9;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px 12px 0 0;
}

.step-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
}

.tooltip-close {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.2s;
}

.tooltip-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.tooltip-content {
  padding: 16px;
}

.step-description {
  font-size: 14px;
  color: #5a6c7d;
  line-height: 1.6;
}
</style>
