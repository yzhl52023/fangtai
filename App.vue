<script>
export default {
  onLaunch: function () {
    console.log('App Launch')
    // 初始化 uniCloud
    try {
      if (uniCloud.initSecureNetworkByPlatform) {
        uniCloud.initSecureNetworkByPlatform()
      }
      // 全局错误处理
      const db = uniCloud.database()
      db.on('error', (err) => {
        console.error('数据库操作错误:', err)
        uni.showToast({
          title: '系统错误，请稍后重试',
          icon: 'none',
        })
      })
    } catch (e) {
      console.error('初始化 uniCloud 失败:', e)
    }
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  },
}
</script>

<style lang="scss">
/* 引入公共样式 */
@import './static/css/common.scss';

/* 其他全局样式 */
@import '@/uni_modules/uview-ui/index.scss';

/* 全局弹窗层级样式 - 确保 uni.showModal 在最上层 */
uni-modal,
.uni-modal,
.uni-modal__bd,
.uni-modal__ft,
.uni-modal-box,
[class*='uni-modal'],
[class*='modal'] {
  z-index: 999999 !important;
}

/* 确保弹窗遮罩层也在最上层 */
.uni-mask,
.uni-mask-show,
[class*='uni-mask'] {
  z-index: 999998 !important;
}

/* H5端的弹窗样式 */
page-meta,
.uni-page-head,
.uni-page-wrapper,
.uni-page-body {
  position: relative;
  z-index: auto;
}

/* 确保所有弹窗相关元素都在最上层 */
::v-deep uni-modal,
::v-deep .uni-modal {
  z-index: 999999 !important;
  position: fixed !important;
}
</style>
