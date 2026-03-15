(global["webpackJsonp"] = global["webpackJsonp"] || []).push([["pages/old/order/assign-cleaner"],{

/***/ 404:
/*!*****************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/main.js?{"page":"pages%2Fold%2Forder%2Fassign-cleaner"} ***!
  \*****************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(wx, createPage) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
__webpack_require__(/*! uni-pages */ 26);
__webpack_require__(/*! @dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27);
var _vue = _interopRequireDefault(__webpack_require__(/*! vue */ 25));
var _assignCleaner = _interopRequireDefault(__webpack_require__(/*! ./pages/old/order/assign-cleaner.vue */ 405));
// @ts-ignore
wx.__webpack_require_UNI_MP_PLUGIN__ = __webpack_require__;
createPage(_assignCleaner.default);
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/wx.js */ 1)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["createPage"]))

/***/ }),

/***/ 405:
/*!********************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue ***!
  \********************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./assign-cleaner.vue?vue&type=template&id=0e37749a& */ 406);
/* harmony import */ var _assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./assign-cleaner.vue?vue&type=script&lang=js& */ 408);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./assign-cleaner.vue?vue&type=style&index=0&lang=css& */ 410);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["render"],
  _assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  null,
  null,
  false,
  _assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/old/order/assign-cleaner.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 406:
/*!***************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue?vue&type=template&id=0e37749a& ***!
  \***************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./assign-cleaner.vue?vue&type=template&id=0e37749a& */ 407);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_template_id_0e37749a___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 407:
/*!***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue?vue&type=template&id=0e37749a& ***!
  \***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "render", function() { return render; });
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return staticRenderFns; });
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return recyclableRender; });
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "components", function() { return components; });
var components
var render = function () {
  var _vm = this
  var _h = _vm.$createElement
  var _c = _vm._self._c || _h
  var m0 = _vm.formatDate(_vm.orderInfo.order_date) || ""
  var g0 = !_vm.dailyCleanerStats || _vm.dailyCleanerStats.length === 0
  var l0 = _vm.__map(_vm.roomDetailsList, function (item, index) {
    var $orig = _vm.__get_orig(item)
    var m1 =
      _vm.isEditable && item.status !== "已打扫"
        ? _vm.getCleanerIndex(item.cleaner_id)
        : null
    var m2 =
      _vm.isEditable && item.status !== "已打扫"
        ? _vm.getCleanerName(item.cleaner_id) || "请选择清扫人员"
        : null
    var m3 = !(_vm.isEditable && item.status !== "已打扫")
      ? _vm.getCleanerName(item.cleaner_id) || "未分配"
      : null
    var m4 =
      _vm.isEditable && item.status !== "已打扫"
        ? _vm.getStatusIndex(item.status)
        : null
    return {
      $orig: $orig,
      m1: m1,
      m2: m2,
      m3: m3,
      m4: m4,
    }
  })
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        m0: m0,
        g0: g0,
        l0: l0,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 408:
/*!*********************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue?vue&type=script&lang=js& ***!
  \*********************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./assign-cleaner.vue?vue&type=script&lang=js& */ 409);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 409:
/*!****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue?vue&type=script&lang=js& ***!
  \****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(uni, uniCloud) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _regenerator = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/regenerator */ 28));
var _defineProperty2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/defineProperty */ 11));
var _asyncToGenerator2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/asyncToGenerator */ 31));
var _menu = __webpack_require__(/*! @/config/menu.js */ 184);
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { (0, _defineProperty2.default)(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
var TopHeader = function TopHeader() {
  __webpack_require__.e(/*! require.ensure | components/TopHeader */ "components/TopHeader").then((function () {
    return resolve(__webpack_require__(/*! @/components/TopHeader.vue */ 765));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var LeftSidebar = function LeftSidebar() {
  __webpack_require__.e(/*! require.ensure | components/LeftSidebar */ "components/LeftSidebar").then((function () {
    return resolve(__webpack_require__(/*! @/components/LeftSidebar.vue */ 772));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var _default = {
  components: {
    TopHeader: TopHeader,
    LeftSidebar: LeftSidebar
  },
  data: function data() {
    return {
      adminInfo: {},
      activeMenu: 'order',
      menuList: _menu.menuList,
      order_id: '',
      orderInfo: {},
      hotelInfo: {},
      roomDetailsList: [],
      cleanerList: [],
      isEditable: false,
      dailyCleanerStats: [],
      cleanerMap: {}
    };
  },
  computed: {
    // 是否可以编辑（订单状态为"待确认"或"未完成"时可编辑）
    isAssignable: function isAssignable() {
      return this.orderInfo.status === '待确认' || this.orderInfo.status === '未完成';
    }
  },
  onLoad: function onLoad(options) {
    var _this = this;
    // 获取订单ID
    if (options.order_id) {
      this.order_id = options.order_id;
      console.log('接收到的订单ID:', this.order_id);
    } else {
      uni.showToast({
        title: '订单ID不能为空',
        icon: 'none'
      });
      setTimeout(function () {
        _this.handleBack();
      }, 1500);
      return;
    }

    // 获取管理员信息
    this.getAdminInfo();

    // 加载订单详情
    this.loadOrderRoomDetails();

    // 加载清洁人员当日接单情况
    this.loadCleanerDailyStats();
  },
  methods: {
    // 获取管理员信息
    getAdminInfo: function getAdminInfo() {
      try {
        var adminInfo = uni.getStorageSync('adminInfo');
        console.log('当前管理员信息:', adminInfo);
        if (adminInfo) {
          this.adminInfo = adminInfo;
        } else {
          this.redirectToLogin();
        }
      } catch (e) {
        console.error('获取管理员信息失败:', e);
        this.redirectToLogin();
      }
    },
    // 加载订单房间详情
    loadOrderRoomDetails: function loadOrderRoomDetails() {
      var _this2 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
        var _yield$uniCloud$callF, result;
        return _regenerator.default.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                _context.prev = 0;
                uni.showLoading({
                  title: '加载中...'
                });
                _context.next = 4;
                return uniCloud.callFunction({
                  name: 'old_hou_manage',
                  data: {
                    action: 'getOrderRoomDetails',
                    order_id: _this2.order_id
                  }
                });
              case 4:
                _yield$uniCloud$callF = _context.sent;
                result = _yield$uniCloud$callF.result;
                console.log('订单房间详情数据:', result);
                if (result.code === 0) {
                  _this2.orderInfo = result.data.orderInfo || {};
                  _this2.hotelInfo = result.data.hotelInfo || {};
                  _this2.roomDetailsList = result.data.roomDetails || [];
                  _this2.cleanerList = result.data.cleanerList || [];

                  // 设置是否可编辑 - 订单状态为"待确认"或"未完成"时可编辑
                  _this2.isEditable = _this2.orderInfo.status === '待确认' || _this2.orderInfo.status === '未完成';

                  // 处理价格和工时价
                  _this2.processRoomData();

                  // 记录每个cleaner的account和id映射关系，方便后续匹配
                  _this2.cleanerMap = {};
                  _this2.cleanerList.forEach(function (cleaner) {
                    if (cleaner.account) {
                      _this2.cleanerMap[cleaner.account] = cleaner.cleaner_id;
                    }
                    // 如果有name属性也一并加入映射
                    if (cleaner.name) {
                      _this2.cleanerMap[cleaner.name] = cleaner.cleaner_id;
                    }
                  });
                  console.log('清洁人员映射表:', _this2.cleanerMap);
                } else {
                  uni.showToast({
                    title: result.message || '获取数据失败',
                    icon: 'none'
                  });
                }
                _context.next = 14;
                break;
              case 10:
                _context.prev = 10;
                _context.t0 = _context["catch"](0);
                console.error('获取订单房间详情异常:', _context.t0);
                uni.showToast({
                  title: '获取数据异常',
                  icon: 'none'
                });
              case 14:
                _context.prev = 14;
                uni.hideLoading();
                return _context.finish(14);
              case 17:
              case "end":
                return _context.stop();
            }
          }
        }, _callee, null, [[0, 10, 14, 17]]);
      }))();
    },
    // 处理房间数据，设置价格和工时价
    processRoomData: function processRoomData() {
      if (!this.roomDetailsList || this.roomDetailsList.length === 0) return;
      this.roomDetailsList.forEach(function (item) {
        // 如果价格为空或0，则使用商品规格中的价格
        if (!item.price || parseFloat(item.price) === 0) {
          if (item.product_spec_info && item.product_spec_info.price) {
            item.price = item.product_spec_info.price;
          } else {
            item.price = 0;
          }
        }

        // 如果工时价为空或0，则使用商品规格中的工时价
        if (!item.labor_price || parseFloat(item.labor_price) === 0) {
          if (item.product_spec_info && item.product_spec_info.labor_price) {
            item.labor_price = item.product_spec_info.labor_price;
          } else {
            item.labor_price = 0;
          }
        }
      });
    },
    // 根据清扫人员ID获取名称
    getCleanerName: function getCleanerName(cleanerId) {
      if (!cleanerId) return '';

      // 直接从cleanerList中查找
      var cleaner = this.cleanerList.find(function (c) {
        return c.cleaner_id === cleanerId;
      });
      if (cleaner) {
        return cleaner.name;
      }

      // 如果在cleanerList中没找到，尝试从dailyCleanerStats中查找
      var dailyCleaner = this.dailyCleanerStats.find(function (c) {
        return c.cleaner_id === cleanerId;
      });
      if (dailyCleaner) {
        // 找到了，返回名称
        console.log("\u4ECEdailyCleanerStats\u4E2D\u627E\u5230\u6E05\u6D01\u4EBA\u5458: ".concat(dailyCleaner.name, "\uFF0CID: ").concat(cleanerId));
        return dailyCleaner.name;
      }
      console.log("\u672A\u627E\u5230ID\u4E3A".concat(cleanerId, "\u7684\u6E05\u6D01\u4EBA\u5458"));
      return '';
    },
    // 获取清扫人员下拉索引
    getCleanerIndex: function getCleanerIndex(cleanerId) {
      if (!cleanerId) return -1;

      // 直接在cleanerList中查找索引
      var index = this.cleanerList.findIndex(function (c) {
        return c.cleaner_id === cleanerId;
      });
      if (index !== -1) {
        return index;
      }

      // 如果没找到，看看是否需要通过ID映射查找
      // 查找dailyCleanerStats中对应的清洁人员
      var dailyCleaner = this.dailyCleanerStats.find(function (c) {
        return c.cleaner_id === cleanerId;
      });
      if (dailyCleaner && dailyCleaner.matched_id) {
        // 找到了匹配ID，使用它查找索引
        var matchedIndex = this.cleanerList.findIndex(function (c) {
          return c.cleaner_id === dailyCleaner.matched_id;
        });
        if (matchedIndex !== -1) {
          console.log("\u901A\u8FC7matched_id ".concat(dailyCleaner.matched_id, " \u627E\u5230\u6E05\u6D01\u4EBA\u5458\u7D22\u5F15 ").concat(matchedIndex));
          return matchedIndex;
        }
      }

      // 如果未匹配ID，尝试通过名称或账号匹配
      if (dailyCleaner) {
        // 通过名称查找
        if (dailyCleaner.name) {
          var nameIndex = this.cleanerList.findIndex(function (c) {
            return c.name === dailyCleaner.name;
          });
          if (nameIndex !== -1) {
            console.log("\u901A\u8FC7\u540D\u79F0 ".concat(dailyCleaner.name, " \u627E\u5230\u6E05\u6D01\u4EBA\u5458\u7D22\u5F15 ").concat(nameIndex));
            return nameIndex;
          }
        }

        // 通过account查找
        if (dailyCleaner.account) {
          var accountIndex = this.cleanerList.findIndex(function (c) {
            return c.account === dailyCleaner.account;
          });
          if (accountIndex !== -1) {
            console.log("\u901A\u8FC7\u8D26\u53F7 ".concat(dailyCleaner.account, " \u627E\u5230\u6E05\u6D01\u4EBA\u5458\u7D22\u5F15 ").concat(accountIndex));
            return accountIndex;
          }
        }
      }
      console.log("\u672A\u627E\u5230ID\u4E3A".concat(cleanerId, "\u7684\u6E05\u6D01\u4EBA\u5458\u5BF9\u5E94\u7684\u7D22\u5F15"));
      return -1;
    },
    // 选择清扫人员
    handleCleanerChange: function handleCleanerChange(e, index) {
      if (!this.isEditable) return;
      var cleanerIndex = e.detail.value;
      if (cleanerIndex >= 0 && cleanerIndex < this.cleanerList.length) {
        var cleanerId = this.cleanerList[cleanerIndex].cleaner_id;
        this.roomDetailsList[index].cleaner_id = cleanerId;
        console.log("\u5DF2\u9009\u62E9\u6E05\u626B\u4EBA\u5458\uFF1A".concat(this.cleanerList[cleanerIndex].name, "\uFF0CID: ").concat(cleanerId));
      }
    },
    // 保存分配
    handleSaveAssignments: function handleSaveAssignments() {
      var _this3 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        var allowedStatuses, unassignedRooms, invalidStatusRooms;
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                if (_this3.isEditable) {
                  _context2.next = 3;
                  break;
                }
                uni.showToast({
                  title: '当前状态不允许修改',
                  icon: 'none'
                });
                return _context2.abrupt("return");
              case 3:
                // 校验：清洁员与状态为必填（与schema枚举一致）
                allowedStatuses = ['待接单', '待打扫', '已打扫'];
                unassignedRooms = _this3.roomDetailsList.filter(function (room) {
                  return !room.cleaner_id;
                });
                invalidStatusRooms = _this3.roomDetailsList.filter(function (room) {
                  return !room.status || allowedStatuses.indexOf(room.status) === -1;
                });
                if (!(unassignedRooms.length > 0 || invalidStatusRooms.length > 0)) {
                  _context2.next = 9;
                  break;
                }
                // 如果有未分配清扫人员的房间，显示错误提示
                uni.showModal({
                  title: '提示',
                  content: "\u6709".concat(unassignedRooms.length, "\u4E2A\u623F\u95F4\u672A\u9009\u62E9\u6E05\u6D01\u5458\uFF1B\u6709").concat(invalidStatusRooms.length, "\u4E2A\u623F\u95F4\u72B6\u6001\u672A\u9009\u62E9\uFF0C\u8BF7\u8865\u5168\u540E\u518D\u4FDD\u5B58\u3002"),
                  showCancel: false
                });
                return _context2.abrupt("return");
              case 9:
                // 所有房间已分配清扫人员，执行保存操作
                _this3.saveRoomAssignments();
              case 10:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2);
      }))();
    },
    // 执行保存分配操作
    saveRoomAssignments: function saveRoomAssignments() {
      var _this4 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3() {
        var roomAssignments, adminInfo, admin_id, _yield$uniCloud$callF2, result;
        return _regenerator.default.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                // 准备提交的数据
                roomAssignments = _this4.roomDetailsList.map(function (item) {
                  console.log('处理房间分配数据:', item);
                  // 确保状态字段存在
                  var status = item.status; // 必填，前置已校验
                  console.log("\u623F\u95F4 ".concat(item.room_info.room_number, " \u7684\u5F53\u524D\u72B6\u6001:"), status);
                  return {
                    room_detail_id: item._id || item.room_detail_id,
                    cleaner_id: item.cleaner_id,
                    price: item.price,
                    labor_price: item.labor_price,
                    status: status // 必填项（已在前置校验）
                  };
                });
                _context3.prev = 1;
                uni.showLoading({
                  title: '保存中...'
                });

                // 获取管理员信息
                adminInfo = uni.getStorageSync('adminInfo');
                admin_id = (adminInfo === null || adminInfo === void 0 ? void 0 : adminInfo.admin_id) || 'system';
                console.log('提交的分配数据:', {
                  order_id: _this4.order_id,
                  roomAssignments: roomAssignments,
                  admin_id: admin_id
                });
                _context3.next = 8;
                return uniCloud.callFunction({
                  name: 'old_hou_manage',
                  data: {
                    action: 'saveRoomAssignments',
                    order_id: _this4.order_id,
                    roomAssignments: roomAssignments,
                    admin_id: admin_id
                  }
                });
              case 8:
                _yield$uniCloud$callF2 = _context3.sent;
                result = _yield$uniCloud$callF2.result;
                console.log('保存结果:', result);
                if (result.code === 0) {
                  uni.showToast({
                    title: '保存成功',
                    icon: 'success'
                  });

                  // 延迟半秒后返回，确保提示显示完成
                  setTimeout(function () {
                    // 返回上一页并通知上一页需要刷新数据
                    var pages = getCurrentPages();
                    // 获取上一页实例
                    var prevPage = pages[pages.length - 2];
                    if (prevPage) {
                      // 设置上一页的刷新标志
                      prevPage.$vm.needRefresh = true;
                    }

                    // 返回上一页
                    uni.navigateBack({
                      delta: 1,
                      success: function success() {
                        console.log('返回上一页成功');
                      }
                    });
                  }, 500);
                } else {
                  uni.showToast({
                    title: result.message || '保存失败',
                    icon: 'none'
                  });
                }
                _context3.next = 18;
                break;
              case 14:
                _context3.prev = 14;
                _context3.t0 = _context3["catch"](1);
                console.error('保存异常:', _context3.t0);
                uni.showToast({
                  title: '保存异常',
                  icon: 'none'
                });
              case 18:
                _context3.prev = 18;
                uni.hideLoading();
                return _context3.finish(18);
              case 21:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, null, [[1, 14, 18, 21]]);
      }))();
    },
    // 返回按钮
    handleBack: function handleBack() {
      uni.navigateBack();
    },
    // 自动分配功能
    handleAutoAssign: function handleAutoAssign() {
      var _this5 = this;
      if (!this.isEditable) {
        uni.showToast({
          title: '当前状态不允许修改',
          icon: 'none'
        });
        return;
      }

      // 检查是否有可用的清洁人员
      if (!this.dailyCleanerStats || this.dailyCleanerStats.length === 0) {
        uni.showToast({
          title: '没有可用的清洁人员',
          icon: 'none'
        });
        return;
      }

      // 检查是否有可分配的房间
      if (!this.roomDetailsList || this.roomDetailsList.length === 0) {
        uni.showToast({
          title: '没有可分配的房间',
          icon: 'none'
        });
        return;
      }

      // 确认是否执行自动分配
      uni.showModal({
        title: '确认操作',
        content: '自动分配将重新分配所有未打扫的房间，确定要继续吗？',
        success: function success(res) {
          if (res.confirm) {
            _this5.autoAssignRooms();
          }
        }
      });
    },
    // 执行自动分配算法
    autoAssignRooms: function autoAssignRooms() {
      var _this6 = this;
      try {
        // 准备可用的清洁人员（只考虑"可接单"状态的清洁人员）
        var availableCleaners = this.dailyCleanerStats.filter(function (cleaner) {
          return cleaner.status === '可接单' && cleaner.date_limit_num < cleaner.daily_room_limit;
        });
        if (availableCleaners.length === 0) {
          uni.showToast({
            title: '没有可接单的清洁人员',
            icon: 'none'
          });
          return;
        }

        // 深拷贝数组，以免修改原始数据
        var cleaners = JSON.parse(JSON.stringify(availableCleaners));
        // 只获取未打扫的房间
        var rooms = JSON.parse(JSON.stringify(this.roomDetailsList.filter(function (room) {
          return room.status !== '已打扫';
        })));

        // 计算每个清洁人员的剩余可接单数量
        cleaners.forEach(function (cleaner) {
          cleaner.remainingCapacity = cleaner.daily_room_limit - cleaner.date_limit_num;
        });

        // 将清洁人员分为全职和兼职两组
        var fulltimeCleaners = cleaners.filter(function (c) {
          return c.type === '全职';
        });
        var partTimeCleaners = cleaners.filter(function (c) {
          return c.type !== '全职';
        });
        console.log('全职清洁人员:', fulltimeCleaners.length);
        console.log('兼职清洁人员:', partTimeCleaners.length);

        // 按优先级和剩余容量对全职清洁人员排序
        // 首先按区域优先级排序（高到低），然后是全局优先级，最后是剩余容量（高到低）
        fulltimeCleaners.sort(function (a, b) {
          // 首先按区域优先级排序
          if (a.area_priority !== b.area_priority) {
            return b.area_priority - a.area_priority;
          }
          // 然后按全局优先级排序
          if (a.priority !== b.priority) {
            return b.priority - a.priority;
          }
          // 最后按剩余容量排序（剩余容量多的优先）
          return b.remainingCapacity - a.remainingCapacity;
        });

        // 同样对兼职清洁员进行排序
        partTimeCleaners.sort(function (a, b) {
          // 首先按区域优先级排序
          if (a.area_priority !== b.area_priority) {
            return b.area_priority - a.area_priority;
          }
          // 然后按全局优先级排序
          if (a.priority !== b.priority) {
            return b.priority - a.priority;
          }
          // 最后按剩余容量排序（剩余容量多的优先）
          return b.remainingCapacity - a.remainingCapacity;
        });

        // 创建房间分配变更数组，用于最后统一更新
        var roomAssignments = [];
        var assignedRoomCount = 0;

        // 1. 首先尝试使用全职清洁人员分配
        console.log('开始分配全职清洁人员...');
        var _loop = function _loop(i) {
          // 找出有剩余容量的全职清洁人员
          var eligibleCleaners = fulltimeCleaners.filter(function (c) {
            return c.remainingCapacity > 0;
          });
          if (eligibleCleaners.length === 0) {
            console.log('没有可用的全职清洁人员了，转向兼职清洁人员');
            return "break"; // 没有可用的全职清洁人员了，退出循环
          }

          // 选择第一个（最优先级）清洁人员分配任务
          var selectedCleaner = eligibleCleaners[0];

          // 优先使用matched_id（由cleanerMap生成的ID），如果没有则使用原始cleaner_id
          var cleanerId = selectedCleaner.matched_id || _this6.cleanerMap[selectedCleaner.account] || _this6.cleanerMap[selectedCleaner.name] || selectedCleaner.cleaner_id;
          console.log("\u4E3A\u623F\u95F4".concat(i + 1, "\u5206\u914D\u5168\u804C\u6E05\u6D01\u4EBA\u5458: ").concat(selectedCleaner.name, ", \u4F7F\u7528ID: ").concat(cleanerId));

          // 记录分配变更
          roomAssignments.push({
            index: i,
            cleaner_id: cleanerId
          });

          // 更新全职清洁人员的剩余容量
          var cleanerIndex = fulltimeCleaners.findIndex(function (c) {
            return c.cleaner_id === selectedCleaner.cleaner_id;
          });
          if (cleanerIndex !== -1) {
            fulltimeCleaners[cleanerIndex].remainingCapacity -= 1;
          }
          assignedRoomCount++;
        };
        for (var i = 0; i < rooms.length; i++) {
          var _ret = _loop(i);
          if (_ret === "break") break;
        }

        // 2. 如果还有未分配的房间，尝试使用兼职清洁人员分配
        console.log("\u5DF2\u5206\u914D".concat(assignedRoomCount, "\u4E2A\u623F\u95F4\uFF0C\u8FD8\u6709").concat(rooms.length - assignedRoomCount, "\u4E2A\u623F\u95F4\u672A\u5206\u914D"));
        if (assignedRoomCount < rooms.length && partTimeCleaners.length > 0) {
          console.log('开始分配兼职清洁人员...');
          var _loop2 = function _loop2(_i) {
            // 找出有剩余容量的兼职清洁人员
            var eligibleCleaners = partTimeCleaners.filter(function (c) {
              return c.remainingCapacity > 0;
            });
            if (eligibleCleaners.length === 0) {
              console.log('没有可用的兼职清洁人员了');
              return "break"; // 没有可用的兼职清洁人员了，退出循环
            }

            // 选择第一个（最优先级）清洁人员分配任务
            var selectedCleaner = eligibleCleaners[0];

            // 优先使用matched_id（由cleanerMap生成的ID），如果没有则使用原始cleaner_id
            var cleanerId = selectedCleaner.matched_id || _this6.cleanerMap[selectedCleaner.account] || _this6.cleanerMap[selectedCleaner.name] || selectedCleaner.cleaner_id;
            console.log("\u4E3A\u623F\u95F4".concat(_i + 1, "\u5206\u914D\u517C\u804C\u6E05\u6D01\u4EBA\u5458: ").concat(selectedCleaner.name, ", \u4F7F\u7528ID: ").concat(cleanerId));

            // 记录分配变更
            roomAssignments.push({
              index: _i,
              cleaner_id: cleanerId
            });

            // 更新兼职清洁人员的剩余容量
            var cleanerIndex = partTimeCleaners.findIndex(function (c) {
              return c.cleaner_id === selectedCleaner.cleaner_id;
            });
            if (cleanerIndex !== -1) {
              partTimeCleaners[cleanerIndex].remainingCapacity -= 1;
            }
          };
          for (var _i = assignedRoomCount; _i < rooms.length; _i++) {
            var _ret2 = _loop2(_i);
            if (_ret2 === "break") break;
          }
        }

        // 统一应用分配变更，触发视图更新
        roomAssignments.forEach(function (assignment) {
          // 使用Vue的响应式系统更新对象属性，确保视图更新
          _this6.$set(_this6.roomDetailsList[assignment.index], 'cleaner_id', assignment.cleaner_id);
        });

        // 检查是否所有房间都已分配
        var unassignedRooms = this.roomDetailsList.filter(function (room) {
          return !room.cleaner_id && room.status !== '已打扫';
        });
        if (unassignedRooms.length > 0) {
          uni.showToast({
            title: "\u8FD8\u6709".concat(unassignedRooms.length, "\u4E2A\u623F\u95F4\u672A\u5206\u914D\uFF0C\u8BF7\u624B\u52A8\u5206\u914D"),
            icon: 'none',
            duration: 2000
          });
        } else {
          uni.showToast({
            title: '自动分配完成',
            icon: 'success'
          });
        }
      } catch (e) {
        console.error('自动分配异常:', e);
        uni.showToast({
          title: '自动分配异常',
          icon: 'none'
        });
      }
    },
    // 菜单切换
    switchMenu: function switchMenu(menuId) {
      if (menuId === this.activeMenu) return;
      uni.redirectTo({
        url: "/pages/".concat(menuId, "/").concat(menuId)
      });
    },
    // 退出登录
    handleLogout: function handleLogout() {
      var _this7 = this;
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: function success(res) {
          if (res.confirm) {
            uni.removeStorageSync('adminInfo');
            _this7.redirectToLogin();
          }
        }
      });
    },
    // 跳转到登录页
    redirectToLogin: function redirectToLogin() {
      uni.reLaunch({
        url: '/pages/login/login'
      });
    },
    // 加载清洁人员当日接单情况
    loadCleanerDailyStats: function loadCleanerDailyStats() {
      var _this8 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var _yield$uniCloud$callF3, result;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                _context4.prev = 0;
                uni.showLoading({
                  title: '加载清洁人员数据...'
                });
                _context4.next = 4;
                return uniCloud.callFunction({
                  name: 'old_hou_manage',
                  data: {
                    action: 'getCleanerDailyStats2',
                    order_id: _this8.order_id
                  }
                });
              case 4:
                _yield$uniCloud$callF3 = _context4.sent;
                result = _yield$uniCloud$callF3.result;
                console.log('清洁人员当日接单情况数据:', result);
                if (result.code === 0) {
                  _this8.dailyCleanerStats = result.data.cleanerList || [];

                  // 更新每个清洁人员的ID为cleanerList中对应的ID
                  if (_this8.cleanerMap) {
                    _this8.dailyCleanerStats = _this8.dailyCleanerStats.map(function (cleaner) {
                      // 尝试通过account或name找到对应的cleaner_id
                      var mappedId = _this8.cleanerMap[cleaner.account] || _this8.cleanerMap[cleaner.name];
                      if (mappedId) {
                        console.log("\u627E\u5230\u6E05\u6D01\u4EBA\u5458".concat(cleaner.name, "(").concat(cleaner.account, ")\u7684\u6620\u5C04ID: ").concat(mappedId));
                        return _objectSpread(_objectSpread({}, cleaner), {}, {
                          matched_id: mappedId // 保留原ID但添加匹配的ID
                        });
                      }

                      return cleaner;
                    });
                  }
                } else {
                  uni.showToast({
                    title: result.message || '获取清洁人员数据失败',
                    icon: 'none'
                  });
                }
                _context4.next = 14;
                break;
              case 10:
                _context4.prev = 10;
                _context4.t0 = _context4["catch"](0);
                console.error('获取清洁人员当日接单情况异常:', _context4.t0);
                uni.showToast({
                  title: '获取清洁人员数据异常',
                  icon: 'none'
                });
              case 14:
                _context4.prev = 14;
                uni.hideLoading();
                return _context4.finish(14);
              case 17:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[0, 10, 14, 17]]);
      }))();
    },
    // 格式化日期
    formatDate: function formatDate(timestamp) {
      if (!timestamp) return '';
      var date = new Date(timestamp);
      var year = date.getFullYear();
      var month = String(date.getMonth() + 1).padStart(2, '0');
      var day = String(date.getDate()).padStart(2, '0');
      return "".concat(year, "-").concat(month, "-").concat(day);
    },
    // 添加获取状态索引的方法
    getStatusIndex: function getStatusIndex(status) {
      var statusMap = {
        待接单: 0,
        待打扫: 1,
        已打扫: 2
      };
      return statusMap[status] || 0;
    },
    // 添加状态更改方法
    handleStatusChange: function handleStatusChange(e, index) {
      var _this9 = this;
      if (!this.isEditable) return;
      var statusValue = e.detail.value;
      var statusList = ['待接单', '待打扫', '已打扫'];
      var newStatus = statusList[statusValue];

      // 如果选择了"已打扫"，需要确认
      if (newStatus === '已打扫') {
        uni.showModal({
          title: '确认操作',
          content: '设置为"已打扫"后将不能再修改，确定要继续吗？',
          success: function success(res) {
            if (res.confirm) {
              // 使用 Vue.set 或 this.$set 来确保响应式更新
              _this9.$set(_this9.roomDetailsList[index], 'status', newStatus);
              console.log('更新房间状态:', _this9.roomDetailsList[index].room_info.room_number, '新状态:', newStatus);

              // 如果状态变为已打扫，不允许再修改清洁人员
              if (!_this9.roomDetailsList[index].cleaner_id) {
                uni.showToast({
                  title: '请先分配清洁人员',
                  icon: 'none'
                });
                // 恢复之前的状态
                _this9.$set(_this9.roomDetailsList[index], 'status', '待打扫');
              }
            }
          }
        });
      } else {
        // 使用 Vue.set 或 this.$set 来确保响应式更新
        this.$set(this.roomDetailsList[index], 'status', newStatus);
        console.log('更新房间状态:', this.roomDetailsList[index].room_info.room_number, '新状态:', newStatus);
      }
    }
  }
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"]))

/***/ }),

/***/ 410:
/*!*****************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue?vue&type=style&index=0&lang=css& ***!
  \*****************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./assign-cleaner.vue?vue&type=style&index=0&lang=css& */ 411);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_assign_cleaner_vue_vue_type_style_index_0_lang_css___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 411:
/*!*********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/old/order/assign-cleaner.vue?vue&type=style&index=0&lang=css& ***!
  \*********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ })

},[[404,"common/runtime","common/vendor"]]]);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/old/order/assign-cleaner.js.map