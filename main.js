import App from './App'
// 移除 store 导入，因为项目中没有这个模块
// import store from './store'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
import uView from '@/uni_modules/uview-ui'
import globalMixin from './common/mixins/index.js'

// 引入 uni-popup 组件
import uniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue'
Vue.component('uni-popup', uniPopup)

Vue.config.productionTip = false
App.mpType = 'app'

// 使用 uView UI
Vue.use(uView)

// 注册全局 mixin
Vue.mixin(globalMixin)

const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
import uviewPlus from 'uview-plus'
import globalMixin from './common/mixins/index.js'

export function createApp() {
  const app = createSSRApp(App)
  app.use(uviewPlus)
  
  // 注册全局 mixin
  app.mixin(globalMixin)
  
  return {
    app
  }
}
// #endif