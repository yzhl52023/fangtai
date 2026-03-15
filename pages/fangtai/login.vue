<template>
  <view class="login-container">
    <!-- 播放按钮 - 定位在手机图案上方 -->
    <view class="play-btn-wrapper" @click="playVideo">
      <view class="play-btn">
        <text class="play-icon">▶</text>
      </view>
    </view>

    <!-- 全屏视频播放器 -->
    <view v-if="showVideo" class="video-overlay" @click="closeVideo">
      <video
        id="introVideo"
        class="fullscreen-video"
        :src="videoSrc"
        autoplay
        :controls="false"
        @ended="onVideoEnded"
        @click.stop
      ></video>
    </view>

    <!-- 登录表单定位到电脑屏幕区域 -->
    <view class="login-form">
      <view class="form-item">
        <view class="input-label"></view>
        <view class="input-box">
          <image
            class="input-icon"
            src="/static/images/zhanghao.png"
            mode="aspectFit"
          ></image>
          <input
            type="text"
            v-model="formData.account"
            placeholder="请输入账号"
            placeholder-class="input-placeholder"
          />
        </view>
      </view>
      <view class="form-item">
        <view class="input-label"></view>
        <view class="input-box">
          <image
            class="input-icon"
            src="/static/images/mima.png"
            mode="aspectFit"
          ></image>
          <input
            type="password"
            v-model="formData.password"
            placeholder="请输入密码"
            placeholder-class="input-placeholder"
          />
        </view>
      </view>
      <button class="login-btn" @click="handleLogin">登 录</button>
      <view class="login-footer">
        <text>© 2024 酒店房态管理系统</text>
        <view class="admin-contact">
          <text>系统管理员微信：13318972585</text>
        </view>
        <view class="beian-info">
          <view class="beian-item">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
            >
              粤ICP备2025416051号-2
            </a>
          </view>
          <view class="beian-item gongan-beian">
            <image
              class="beian-icon"
              src="/static/beian.png"
              mode="aspectFit"
            ></image>
            <a
              href="https://beian.mps.gov.cn/#/query/webSearch?code=44040202001827"
              target="_blank"
              rel="noopener noreferrer"
            >
              粤公网安备44040202001827号
            </a>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      formData: {
        account: '',
        password: '',
      },
      showVideo: false,
      videoSrc: '/static/beijing.mp4',
    }
  },
  onLoad() {
    // 清空账号密码（确保每次进入登录页都是空的）
    this.formData.account = ''
    this.formData.password = ''
    
    // 检查是否已登录
    const token = uni.getStorageSync('fangtai_token')
    const operaterInfo = uni.getStorageSync('fangtai_operater')
    const hotelInfo = uni.getStorageSync('fangtai_hotel')

    // 只有当所有信息都存在时才认为是已登录状态
    if (token && operaterInfo && hotelInfo) {
      // 验证 token 是否有效
      this.validateToken(token)
    }
  },
  methods: {
    // 播放视频
    playVideo() {
      this.showVideo = true
    },
    // 视频播放结束
    onVideoEnded() {
      this.showVideo = false
    },
    // 关闭视频
    closeVideo() {
      this.showVideo = false
    },
    // 验证 token 有效性
    async validateToken(token) {
      try {
        const res = await uniCloud.callFunction({
          name: 'fangtai-operater-login',
          data: {
            action: 'validateToken',
            token,
          },
        })

        if (res.result.code === 0) {
          // token 有效，跳转到主页
          uni.redirectTo({
            url: '/pages/fangtai/index',
          })
        } else {
          // token 无效，清除存储的信息
          uni.removeStorageSync('fangtai_token')
          uni.removeStorageSync('fangtai_operater')
          uni.removeStorageSync('fangtai_hotel')
        }
      } catch (e) {
        console.error(e)
        // 发生错误时也清除存储的信息
        uni.removeStorageSync('fangtai_token')
        uni.removeStorageSync('fangtai_operater')
        uni.removeStorageSync('fangtai_hotel')
      }
    },
    // 继续登录流程（用于期限提醒弹窗确认后调用，中文注释）
    async continueLoginProcess(result) {
      // 登录成功，保存用户信息
      uni.setStorageSync('fangtai_token', result.token)
      uni.setStorageSync('fangtai_operater', result.operater)
      uni.setStorageSync('fangtai_hotel', result.hotel)

      // 统一 pms 会话字段（用于日志等新逻辑）
      const role = result.role || result.accountType
      const accountType = role
      let accountId = result.accountId || ''

      // 严格验证：如果没有获取到accountType，说明登录数据异常，要求重新登录（中文注释）
      if (!accountType) {
        console.error('[login] 登录数据异常：缺少accountType', result)
        uni.showModal({
          title: '登录异常',
          content: '登录数据异常，请重新登录',
          showCancel: false,
          confirmText: '确定',
          success: () => {
            // 清除可能的异常缓存数据（中文注释）
            uni.removeStorageSync('fangtai_token')
            uni.removeStorageSync('fangtai_operater')
            uni.removeStorageSync('fangtai_hotel')
            uni.removeStorageSync('pms_role')
            uni.removeStorageSync('pms_accountType')
            uni.removeStorageSync('pms_accountId')
          },
        })
        return
      }

      // 根据accountType验证accountId（中文注释）
      if (!accountId) {
        if (accountType === 'hotel_operater' && result.operater) {
          accountId =
            result.operater.operater_id || result.operater.operator_id || ''
        }
        // 如果仍然没有accountId，说明数据异常（中文注释）
        if (!accountId) {
          console.error('[login] 登录数据异常：缺少accountId', result)
          uni.showModal({
            title: '登录异常',
            content: '登录数据异常，请重新登录',
            showCancel: false,
            confirmText: '确定',
            success: () => {
              // 清除可能的异常缓存数据（中文注释）
              uni.removeStorageSync('fangtai_token')
              uni.removeStorageSync('fangtai_operater')
              uni.removeStorageSync('fangtai_hotel')
              uni.removeStorageSync('pms_role')
              uni.removeStorageSync('pms_accountType')
              uni.removeStorageSync('pms_accountId')
            },
          })
          return
        }
      }

      // 调试：打印即将保存的会话信息（中文注释）
      console.log('[login] 即将保存的会话信息:', {
        role,
        accountType,
        accountId,
        'result.role': result.role,
        'result.accountType': result.accountType,
        'result.accountId': result.accountId,
      })

      uni.setStorageSync('pms_role', role)
      uni.setStorageSync('pms_accountType', accountType)
      uni.setStorageSync('pms_accountId', accountId)

      // 保存酒店列表（用于酒店切换）
      if (result.hotels && result.hotels.length > 0) {
        uni.setStorageSync('fangtai_hotels', result.hotels)
      }

      // 保存权限信息
      if (result.permissions) {
        uni.setStorageSync('fangtai_permissions', result.permissions)
      }

      // 保存集团信息（如果是集团管理员）
      if (result.group) {
        uni.setStorageSync('fangtai_group', result.group)
      }

      // 更新最后登录时间
      await uniCloud.callFunction({
        name: 'fangtai-operater-login',
        data: {
          action: 'updateLoginTime',
          operater_id: result.operater.operater_id,
        },
      })

      // 使用 redirectTo 替代 reLaunch
      uni.redirectTo({
        url: '/pages/fangtai/index',
      })
    },
    // 处理登录
    async handleLogin() {
      if (!this.formData.account || !this.formData.password) {
        uni.showToast({
          title: '请输入账号和密码',
          icon: 'none',
        })
        return
      }

      try {
        const res = await uniCloud.callFunction({
          name: 'fangtai-operater-login',
          data: {
            account: this.formData.account,
            password: this.formData.password,
          },
        })

        if (res.result.code === 0) {
          // 调试：打印登录云函数返回的完整数据（中文注释）
          console.log('[login] 登录云函数返回的完整数据:', res.result)

          // 检查酒店使用期限（即将过期时显示提示，中文注释）
          // 修复：使用阻塞式弹窗，等用户确认后再继续登录流程
          if (res.result.expire_status === 'expiring') {
            uni.showModal({
              title: '使用期限提醒',
              content: res.result.expire_message,
              showCancel: false,
              confirmText: '我知道了',
              success: () => {
                // 用户确认后继续登录流程（中文注释）
                this.continueLoginProcess(res.result)
              },
            })
            return // 阻止后续代码执行，等待用户确认
          }

          // 正常登录流程（无期限问题，中文注释）
          this.continueLoginProcess(res.result)
        } else {
          // 检查是否是期限问题（code === -2 表示期限问题，中文注释）
          if (res.result.code === -2) {
            uni.showModal({
              title: '账号使用期限问题',
              content: res.result.message,
              showCancel: false,
              confirmText: '我知道了',
              success: () => {
                // 如果是所有酒店都过期，清除缓存并停留在登录页（中文注释）
                if (res.result.expire_status === 'all_expired') {
                  uni.removeStorageSync('fangtai_token')
                  uni.removeStorageSync('fangtai_operater')
                  uni.removeStorageSync('fangtai_hotel')
                  uni.removeStorageSync('fangtai_hotels')
                  uni.removeStorageSync('fangtai_permissions')
                }
              },
            })
          } else {
            uni.showToast({
              title: res.result.message || '登录失败',
              icon: 'none',
            })
          }
        }
      } catch (e) {
        uni.showToast({
          title: '登录失败，请重试',
          icon: 'none',
        })
        console.error(e)
      }
    },
  },
}
</script>

<style lang="scss">
/* 输入框图标样式 */
.input-icon {
  width: 24px;
  height: 24px;
  margin-right: 12px;
}

.login-container {
  min-height: 100vh;
  background-image: url('/static/images/beijing.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;

  .login-form {
    /* 定位到电脑屏幕区域 - 根据背景图调整 */
    position: absolute;
    top: 45%;
    left: 50%;
    transform: translate(-55%, -50%);
    width: 320px;

    .form-item {
      margin-bottom: 20px;

      .input-label {
        font-size: 16px;
        color: #666;
        margin-bottom: 8px;
      }

      .input-box {
        display: flex;
        align-items: center;
        background-color: #fff;
        border: 1px solid #e4e7ed;
        border-radius: 8px;
        padding: 0 14px;
        transition: all 0.3s ease;

        &:focus-within {
          border-color: #409eff;
          box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
        }

        input {
          flex: 1;
          height: 46px;
          border: none;
          background: none;
          font-size: 16px;
          color: #333;

          &:focus {
            outline: none;
          }
        }
      }
    }

    .login-btn {
      width: 100%;
      height: 46px;
      background: linear-gradient(to right, #409eff, #1e9fff);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
      margin-top: 16px;
      transition: all 0.3s ease;

      &:active {
        transform: translateY(1px);
        background: linear-gradient(to right, #3a8ee6, #1b90e6);
      }
    }

    .login-footer {
      text-align: center;
      margin-top: 20px;
      font-size: 12px;
      color: #999;

      .admin-contact {
        margin-top: 8px;
        color: #666;
      }

      .beian-info {
        margin-top: 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;

        .beian-item {
          display: flex;
          align-items: center;
          justify-content: center;

          a {
            color: #999;
            text-decoration: none;
            transition: color 0.3s ease;

            &:hover {
              color: #409eff;
            }
          }

          &.gongan-beian {
            .beian-icon {
              width: 16px;
              height: 16px;
              margin-right: 4px;
            }
          }
        }
      }
    }
  }
}

.input-placeholder {
  color: #c0c4cc;
}

/* 播放按钮样式 */
.play-btn-wrapper {
  position: absolute;
  left: 12%;
  top: 28%;
  z-index: 10;
  cursor: pointer;
}

.play-btn {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  border: 3px solid rgba(255, 255, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.play-btn:hover {
  background: rgba(255, 255, 255, 0.45);
  border-color: rgba(255, 255, 255, 0.7);
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
}

.play-icon {
  font-size: 80px;
  color: rgba(64, 158, 255, 0.7);
  margin-left: 10px;
  transition: all 0.3s ease;
}

.play-btn:hover .play-icon {
  color: rgba(64, 158, 255, 1);
}

/* 全屏视频遮罩 */
.video-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #000;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fullscreen-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
