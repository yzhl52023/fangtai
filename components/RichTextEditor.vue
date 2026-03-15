<template>
  <view class="rich-editor-container">
    <!-- 工具栏 -->
    <view class="editor-toolbar">
      <!-- 加粗 / 斜体 / 下划线 / 删除线 -->
      <view class="toolbar-item" @click="format('bold')"          title="粗体"><text class="toolbar-icon">B</text></view>
      <view class="toolbar-item" @click="format('italic')"        title="斜体"><text class="toolbar-icon font-italic">I</text></view>
      <view class="toolbar-item" @click="format('underline')"     title="下划线"><text class="toolbar-icon underline">U</text></view>
      <view class="toolbar-item" @click="format('strikeThrough')" title="删除线"><text class="toolbar-icon line-through">S</text></view>

      <view class="toolbar-divider"></view>

      <!-- 对齐 -->
      <view class="toolbar-item" @click="format('align','left')"   title="左对齐"><text class="toolbar-icon">左</text></view>
      <view class="toolbar-item" @click="format('align','center')" title="居中"><text class="toolbar-icon">中</text></view>
      <view class="toolbar-item" @click="format('align','right')"  title="右对齐"><text class="toolbar-icon">右</text></view>

      <view class="toolbar-divider"></view>

      <!-- 列表 -->
      <view class="toolbar-item" @click="format('list','ordered')" title="有序列表"><text class="toolbar-icon">1.</text></view>
      <view class="toolbar-item" @click="format('list','bullet')"  title="无序列表"><text class="toolbar-icon">•</text></view>

      <view class="toolbar-divider"></view>

      <!-- 插入 -->
      <view class="toolbar-item" @click="insertImage" title="插入图片"><text class="toolbar-icon">图</text></view>
      <view class="toolbar-item" @click="insertVideo" title="插入视频"><text class="toolbar-icon">视</text></view>
    </view>

    <!-- 编辑区 -->
    <editor
      id="rich-editor-inner"
      class="editor"
      :style="{ height: editorHeight + 'px' }"
      placeholder="请输入公告内容"
      @ready="handleEditorReady"
      @input="onInput"
    ></editor>

    <!-- 上传中蒙层 -->
    <view class="upload-mask" v-if="isUploading">
      <view class="upload-content">
        <view class="upload-icon">
          <u-loading size="32" mode="circle"></u-loading>
        </view>
        <text class="upload-text">{{ uploadStatus }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'RichTextEditor',
  /** 支持 v‑model **/
  model: { prop: 'value', event: 'input' },
  props: {
    value: { type: String, default: '' },   // 初始 HTML
    height: { type: Number, default: 300 }  // 编辑器高度
  },
  data () {
    return {
      editorCtx: null,        // 编辑器上下文
      html: this.value,       // 当前 html
      isUploading: false,
      uploadStatus: '',
      editorHeight: this.height || 300 // 默认高度300px
    }
  },
  watch: {
    /* 父级修改 v‑model 时同步到编辑器 */
    value (val) {
      if (val !== this.html) {
        this.html = val
        if (this.editorCtx) {
          this.editorCtx.setContents({ html: val })
        }
      }
    },
    /* 监听高度变化 */
    height(newVal) {
      this.editorHeight = newVal || 300
    }
  },
  methods: {
    /* 暴露给父组件：获取 html / 设定 html */
    getHtml () { return this.html },
    setHtml (html) {
      this.html = html
      if (this.editorCtx) {
        console.log('[RichTextEditor] setHtml called, editorCtx exists, html length =', html.length)
        this.editorCtx.setContents({ html })
      } else {
        console.log('[RichTextEditor] setHtml called but editorCtx NULL, will wait for ready')
      }
      this.$emit('input', html)
    },

    /* 编辑器就绪 */
    handleEditorReady () {
      console.log('[RichTextEditor] editor ready, obtain context')
      uni.createSelectorQuery()
        .select('#rich-editor-inner')
        .context(res => {
          this.editorCtx = res.context
          if (this.html) {
            console.log('[RichTextEditor] onReady setting initial html length =', this.html.length)
            this.editorCtx.setContents({ html: this.html })
          }
          /* 🆕 初始化完毕后通知父组件 */
          console.log('[RichTextEditor] emit ready')
          this.$emit('ready')
        })
        .exec()
    },

    /* 内容变化 */
    onInput (e) {
      this.html = e.detail.html || ''
      this.$emit('input', this.html)   // v‑model 双向绑定
    },

    /* 文本格式化 */
    format (name, value) {
      if (!this.editorCtx) return
      value === undefined
        ? this.editorCtx.format(name)
        : this.editorCtx.format(name, value)
    },

    /* 选择图片并上传 */
    insertImage () {
      if (!this.editorCtx) return
      uni.chooseImage({
        count: 1,
        success: res => {
          this.uploadFile(res.tempFilePaths[0], 'image', src => {
            this.editorCtx.insertImage({ src, alt: '图片', width: '100%' })
          })
        }
      })
    },

    /* 选择视频并上传 */
    insertVideo () {
      if (!this.editorCtx) return
      uni.chooseVideo({
        sourceType: ['album', 'camera'],
        maxDuration: 60,
        camera: 'back',
        success: res => {
          this.uploadFile(res.tempFilePath, 'video', src => {
            this.editorCtx.insertVideo({ src, width: '100%' })
          })
        }
      })
    },

    /* 通用上传函数 */
    uploadFile (filePath, type, cb) {
      const cloudPath = `${type === 'image' ? 'announcement/images' : 'announcement/videos'}/${Date.now()}-${Math.random().toString(36).slice(-6)}${type === 'image' ? '.jpg' : '.mp4'}`
      this.isUploading  = true
      this.uploadStatus = `${type === 'image' ? '图片' : '视频'}上传中…`

      uniCloud.uploadFile({
        filePath,
        cloudPath,
        onUploadProgress: p => {
          const percent = Math.round((p.loaded / p.total) * 100)
          this.uploadStatus = `${type === 'image' ? '图片' : '视频'}上传中… ${percent}%`
        },
        success: res => {
          this.isUploading = false
          cb(res.fileID)
        },
        fail: () => {
          this.isUploading = false
          uni.showToast({ title: '上传失败', icon: 'none' })
        }
      })
    }
  }
}
</script>

<style scoped>
.rich-editor-container { width: 100%; }
/* ↓ 以下样式取自原 create.vue，可按需再调 */
.editor-toolbar{display:flex;align-items:center;flex-wrap:wrap;background:#f8f8f8;border:1px solid #dcdfe6;border-bottom:none;border-radius:4px 4px 0 0;padding:4px}
.toolbar-divider{width:1px;height:22px;background:#dcdfe6;margin:0 5px}
.toolbar-item{display:flex;justify-content:center;align-items:center;width:32px;height:32px;border-radius:4px;margin:0 2px}
.toolbar-item:hover{background:#e6f7ff}
.toolbar-icon{font-weight:bold;font-size:14px}
.font-italic{font-style:italic}.underline{text-decoration:underline}.line-through{text-decoration:line-through}
.editor{width:100%;border:1px solid #dcdfe6;border-radius:0 0 4px 4px;padding:10px;box-sizing:border-box;background:#fff}
/* 上传蒙层（复制自原样式） */
.upload-mask{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.6);display:flex;justify-content:center;align-items:center;z-index:9999}
.upload-content{background:#fff;border-radius:8px;padding:20px;display:flex;flex-direction:column;align-items:center;width:60%;max-width:300px}
.upload-icon{margin-bottom:15px}.upload-text{font-size:14px;color:#333}
</style> 