(global["webpackJsonp"] = global["webpackJsonp"] || []).push([["pages/fangtai/room_manage"],{

/***/ 428:
/*!**********************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/main.js?{"page":"pages%2Ffangtai%2Froom_manage"} ***!
  \**********************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(wx, createPage) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
__webpack_require__(/*! uni-pages */ 26);
__webpack_require__(/*! @dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27);
var _vue = _interopRequireDefault(__webpack_require__(/*! vue */ 25));
var _room_manage = _interopRequireDefault(__webpack_require__(/*! ./pages/fangtai/room_manage.vue */ 429));
// @ts-ignore
wx.__webpack_require_UNI_MP_PLUGIN__ = __webpack_require__;
createPage(_room_manage.default);
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/wx.js */ 1)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["createPage"]))

/***/ }),

/***/ 429:
/*!***************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue ***!
  \***************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./room_manage.vue?vue&type=template&id=61b50939&scoped=true& */ 430);
/* harmony import */ var _room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./room_manage.vue?vue&type=script&lang=js& */ 432);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./room_manage.vue?vue&type=style&index=0&id=61b50939&scoped=true&lang=css& */ 434);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"],
  _room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  "61b50939",
  null,
  false,
  _room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/fangtai/room_manage.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 430:
/*!**********************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue?vue&type=template&id=61b50939&scoped=true& ***!
  \**********************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./room_manage.vue?vue&type=template&id=61b50939&scoped=true& */ 431);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_template_id_61b50939_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 431:
/*!**********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue?vue&type=template&id=61b50939&scoped=true& ***!
  \**********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "render", function() { return render; });
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return staticRenderFns; });
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return recyclableRender; });
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "components", function() { return components; });
var components
try {
  components = {
    uniPopup: function () {
      return __webpack_require__.e(/*! import() | uni_modules/uni-popup/components/uni-popup/uni-popup */ "uni_modules/uni-popup/components/uni-popup/uni-popup").then(__webpack_require__.bind(null, /*! @/uni_modules/uni-popup/components/uni-popup/uni-popup.vue */ 485))
    },
  }
} catch (e) {
  if (
    e.message.indexOf("Cannot find module") !== -1 &&
    e.message.indexOf(".vue") !== -1
  ) {
    console.error(e.message)
    console.error("1. 排查组件名称拼写是否正确")
    console.error(
      "2. 排查组件是否符合 easycom 规范，文档：https://uniapp.dcloud.net.cn/collocation/pages?id=easycom"
    )
    console.error(
      "3. 若组件不符合 easycom 规范，需手动引入，并在 components 中注册该组件"
    )
  } else {
    throw e
  }
}
var render = function () {
  var _vm = this
  var _h = _vm.$createElement
  var _c = _vm._self._c || _h
  var l0 = _vm.embedded
    ? _vm.__map(_vm.groups, function (group, idx) {
        var $orig = _vm.__get_orig(group)
        var g0 = !group.rooms || group.rooms.length === 0
        return {
          $orig: $orig,
          g0: g0,
        }
      })
    : null
  var l1 = !_vm.embedded
    ? _vm.__map(_vm.groups, function (group, idx) {
        var $orig = _vm.__get_orig(group)
        var g1 = !group.rooms || group.rooms.length === 0
        return {
          $orig: $orig,
          g1: g1,
        }
      })
    : null
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        l0: l0,
        l1: l1,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 432:
/*!****************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue?vue&type=script&lang=js& ***!
  \****************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./room_manage.vue?vue&type=script&lang=js& */ 433);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 433:
/*!***********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue?vue&type=script&lang=js& ***!
  \***********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { (0, _defineProperty2.default)(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
var SettingLayout = function SettingLayout() {
  Promise.all(/*! require.ensure | pages/fangtai/components/SettingLayout */[__webpack_require__.e("common/vendor"), __webpack_require__.e("pages/fangtai/components/SettingLayout")]).then((function () {
    return resolve(__webpack_require__(/*! ./components/SettingLayout.vue */ 836));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var uniPopup = function uniPopup() {
  __webpack_require__.e(/*! require.ensure | uni_modules/uni-popup/components/uni-popup/uni-popup */ "uni_modules/uni-popup/components/uni-popup/uni-popup").then((function () {
    return resolve(__webpack_require__(/*! @/uni_modules/uni-popup/components/uni-popup/uni-popup.vue */ 485));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
// 弹窗组件（中文注释）
var _default = {
  components: {
    SettingLayout: SettingLayout,
    uniPopup: uniPopup
  },
  // 注册布局与弹窗（中文注释）
  props: {
    // 嵌入模式：隐藏自身导航，适配父容器（中文注释）
    embedded: {
      type: Boolean,
      default: false
    }
  },
  data: function data() {
    return {
      groups: [],
      // 分组数据（中文注释）
      // 新建房型表单数据（中文注释）
      createForm: {
        name: '',
        area: '',
        beds: '',
        sort_order: 0
      },
      // 提交中状态（中文注释）
      creating: false,
      // 是否编辑模式（中文注释）
      editMode: false,
      // 当前编辑房型ID（中文注释）
      editingSpecId: '',
      // 拖拽高亮状态：组与组头（中文注释）
      dragOverSpecId: '',
      dragOverHeaderId: '',
      // 拖拽数据兜底（当 dataTransfer 不可用时，使用此变量传递，中文注释）
      dragPayload: null,
      // 正在拖拽的房间ID（中文注释）
      draggingRoomId: '',
      // 房型排序拖拽状态（中文注释）
      draggingSortSpecId: '',
      dragOverSortIdx: -1
    };
  },
  onLoad: function onLoad() {
    var _this = this;
    return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
      return _regenerator.default.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.next = 2;
              return _this.fetchData();
            case 2:
            case "end":
              return _context.stop();
          }
        }
      }, _callee);
    }))();
  },
  methods: {
    // 读取 hotel_id（中文注释）
    getHotelId: function getHotelId() {
      var hotel = uni.getStorageSync('fangtai_hotel') || {};
      return hotel.hotel_id || hotel._id || hotel.id || '';
    },
    // 兼容获取 dataTransfer（中文注释）
    getDT: function getDT(e) {
      return e && (e.dataTransfer || e.originalEvent && e.originalEvent.dataTransfer) || typeof window !== 'undefined' && window.event && window.event.dataTransfer || null;
    },
    // 拖拽开始：记录当前拖拽的房间与来源分组（中文注释）
    onRoomDragStart: function onRoomDragStart(e, room, fromGroup) {
      var payload = {
        type: 'room',
        room_id: room.room_id,
        from_spec_id: fromGroup.id
      };
      var dt = this.getDT(e);
      if (dt && dt.setData) {
        try {
          dt.setData('text/plain', JSON.stringify(payload));
        } catch (err) {
          this.dragPayload = payload;
        }
      } else {
        this.dragPayload = payload;
      }
      this.draggingRoomId = room.room_id;
    },
    // 房间拖拽结束：无行为（中文注释）
    onRoomDragEnd: function onRoomDragEnd() {
      this.draggingRoomId = '';
    },
    // 组容器允许放置（中文注释）
    onGroupDragOver: function onGroupDragOver(e, group) {
      e.preventDefault();
    },
    onGroupDragEnter: function onGroupDragEnter(e, group) {
      this.dragOverSpecId = group.id;
    },
    onGroupDragLeave: function onGroupDragLeave(e, group) {
      if (this.dragOverSpecId === group.id) this.dragOverSpecId = '';
    },
    // 放下房间到分组（中文注释）
    onGroupDrop: function onGroupDrop(e, targetGroup) {
      var _this2 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        var loadingShown, dt, txt, data, operater, _yield$uniCloud$callF, result;
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                e.preventDefault();
                _this2.dragOverSpecId = '';
                loadingShown = false;
                _context2.prev = 3;
                dt = _this2.getDT(e);
                txt = dt && dt.getData ? dt.getData('text/plain') : '';
                data = txt ? JSON.parse(txt) : _this2.dragPayload || {};
                if (!(data.type !== 'room')) {
                  _context2.next = 9;
                  break;
                }
                return _context2.abrupt("return");
              case 9:
                // 显示加载提示（中文注释）
                uni.showLoading({
                  title: '正在移动房间...',
                  mask: true
                });
                loadingShown = true;
                operater = uni.getStorageSync('fangtai_operater') || {};
                _context2.next = 14;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomMoveToSpec',
                    room_id: data.room_id,
                    target_hotel_spec_id: targetGroup.id,
                    operater_id: operater.operater_id || ''
                  }
                });
              case 14:
                _yield$uniCloud$callF = _context2.sent;
                result = _yield$uniCloud$callF.result;
                if (loadingShown) {
                  uni.hideLoading();
                  loadingShown = false;
                }
                if (result && result.code === 0) {
                  uni.showToast({
                    title: '房间已移动',
                    icon: 'success',
                    duration: 1500
                  });
                  _this2.fetchData();
                } else {
                  uni.showToast({
                    title: result && result.message || '移动失败',
                    icon: 'none'
                  });
                }
                _context2.next = 24;
                break;
              case 20:
                _context2.prev = 20;
                _context2.t0 = _context2["catch"](3);
                if (loadingShown) {
                  uni.hideLoading();
                  loadingShown = false;
                }
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                });
              case 24:
                _context2.prev = 24;
                _this2.dragOverSpecId = '';
                _this2.dragPayload = null;
                return _context2.finish(24);
              case 28:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, null, [[3, 20, 24, 28]]);
      }))();
    },
    // 房型排序区拖拽（中文注释）
    onSpecSortDragStart: function onSpecSortDragStart(e, group) {
      var payload = {
        type: 'spec_sort',
        spec_id: group.id
      };
      var dt = this.getDT(e);
      if (dt && dt.setData) {
        try {
          dt.setData('text/plain', JSON.stringify(payload));
        } catch (err) {
          this.dragPayload = payload;
        }
      } else {
        this.dragPayload = payload;
      }
      this.draggingSortSpecId = group.id;
    },
    onSpecSortDragEnd: function onSpecSortDragEnd() {
      this.draggingSortSpecId = '';
      this.dragOverSortIdx = -1;
    },
    onSpecSortInsertOver: function onSpecSortInsertOver(e, insertIdx) {
      e.preventDefault();
      this.dragOverSortIdx = insertIdx;
    },
    onSpecSortInsertLeave: function onSpecSortInsertLeave(e, insertIdx) {
      if (this.dragOverSortIdx === insertIdx) this.dragOverSortIdx = -1;
    },
    onSpecSortInsertDrop: function onSpecSortInsertDrop(e, insertIdx) {
      var _this3 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3() {
        var loadingShown, dt, txt, data, current, fromIdx, safeIdx, operater, hotel, hotel_id, _yield$uniCloud$callF2, result;
        return _regenerator.default.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                e.preventDefault();
                _this3.dragOverSortIdx = -1;
                loadingShown = false;
                _context3.prev = 3;
                dt = _this3.getDT(e);
                txt = dt && dt.getData ? dt.getData('text/plain') : '';
                data = txt ? JSON.parse(txt) : _this3.dragPayload || {};
                if (!(data.type !== 'spec_sort')) {
                  _context3.next = 9;
                  break;
                }
                return _context3.abrupt("return");
              case 9:
                current = _this3.groups.map(function (g) {
                  return g.id;
                });
                fromIdx = current.indexOf(data.spec_id);
                if (!(fromIdx === -1)) {
                  _context3.next = 13;
                  break;
                }
                return _context3.abrupt("return");
              case 13:
                current.splice(fromIdx, 1);
                safeIdx = Math.max(0, Math.min(insertIdx, current.length));
                current.splice(safeIdx, 0, data.spec_id);

                // 显示加载提示（中文注释）
                uni.showLoading({
                  title: '正在更新排序...',
                  mask: true
                });
                loadingShown = true;
                operater = uni.getStorageSync('fangtai_operater') || {};
                hotel = uni.getStorageSync('fangtai_hotel') || {};
                hotel_id = hotel.hotel_id || hotel._id || hotel.id || '';
                _context3.next = 23;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomSpecReorder',
                    hotel_id: hotel_id,
                    ordered_spec_ids: current,
                    operater_id: operater.operater_id || ''
                  }
                });
              case 23:
                _yield$uniCloud$callF2 = _context3.sent;
                result = _yield$uniCloud$callF2.result;
                if (loadingShown) {
                  uni.hideLoading();
                  loadingShown = false;
                }
                if (!(result && result.code === 0)) {
                  _context3.next = 32;
                  break;
                }
                uni.showToast({
                  title: '排序已更新',
                  icon: 'success',
                  duration: 1500
                });
                _context3.next = 30;
                return _this3.fetchData();
              case 30:
                _context3.next = 33;
                break;
              case 32:
                uni.showToast({
                  title: result && result.message || '排序保存失败',
                  icon: 'none'
                });
              case 33:
                _context3.next = 39;
                break;
              case 35:
                _context3.prev = 35;
                _context3.t0 = _context3["catch"](3);
                if (loadingShown) {
                  uni.hideLoading();
                  loadingShown = false;
                }
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                });
              case 39:
                _context3.prev = 39;
                _this3.dragOverSortIdx = -1;
                _this3.dragPayload = null;
                return _context3.finish(39);
              case 43:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, null, [[3, 35, 39, 43]]);
      }))();
    },
    // 拉取分组数据（中文注释）
    fetchData: function fetchData() {
      var _this4 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var hotel_id, _yield$uniCloud$callF3, result, arr;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                hotel_id = _this4.getHotelId(); // 获取酒店ID（中文注释）
                if (hotel_id) {
                  _context4.next = 4;
                  break;
                }
                uni.showToast({
                  title: '缺少hotel_id',
                  icon: 'none'
                });
                return _context4.abrupt("return");
              case 4:
                _context4.prev = 4;
                _context4.next = 7;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomManageList',
                    hotel_id: hotel_id
                  }
                });
              case 7:
                _yield$uniCloud$callF3 = _context4.sent;
                result = _yield$uniCloud$callF3.result;
                if (result && result.code === 0) {
                  // 排序规则：按添加时间倒序，然后房型名升序（中文注释）
                  arr = (result.data || []).map(function (it) {
                    return _objectSpread(_objectSpread({}, it), {}, {
                      roomsSorted: (it.rooms || []).slice().sort(function (a, b) {
                        return String(a.room_number || '').localeCompare(String(b.room_number || ''));
                      }),
                      expanded: true
                    });
                  }); // 后端已排序，这里直接赋值（中文注释）
                  _this4.groups = arr;
                } else {
                  uni.showToast({
                    title: result && result.message || '加载失败',
                    icon: 'none'
                  });
                }
                _context4.next = 15;
                break;
              case 12:
                _context4.prev = 12;
                _context4.t0 = _context4["catch"](4);
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                });
              case 15:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[4, 12]]);
      }))();
    },
    // 折叠/展开（中文注释）
    toggle: function toggle(index) {
      this.$set(this.groups[index], 'expanded', !this.groups[index].expanded);
    },
    // 打开新增房型弹窗（中文注释）
    onCreateSpec: function onCreateSpec() {
      // 重置表单（中文注释）
      this.createForm = {
        name: '',
        area: '',
        beds: '',
        sort_order: 0
      };
      this.editMode = false; // 设置为新增模式（中文注释）
      this.editingSpecId = ''; // 清空编辑ID（中文注释）
      // 打开弹窗（中文注释）
      this.$refs.createSpecPopup && this.$refs.createSpecPopup.open();
    },
    // 打开编辑房型弹窗（中文注释）
    onEditSpec: function onEditSpec(group) {
      var _this5 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee5() {
        return _regenerator.default.wrap(function _callee5$(_context5) {
          while (1) {
            switch (_context5.prev = _context5.next) {
              case 0:
                // 预填充表单（中文注释）
                _this5.createForm = {
                  name: group.name || '',
                  area: group.area || '',
                  beds: group.beds_num || '',
                  sort_order: Number(group.sort_order || 0)
                };
                _this5.editMode = true; // 设置为编辑模式（中文注释）
                _this5.editingSpecId = group.id; // 记录被编辑ID（中文注释）
                // 先从后端拉取最新详情，确保排序等值为数据库最新（中文注释）
                _context5.next = 5;
                return _this5.loadSpecDetail(group.id);
              case 5:
                // 拉取完成后再打开弹窗（中文注释）
                _this5.$refs.createSpecPopup && _this5.$refs.createSpecPopup.open();
              case 6:
              case "end":
                return _context5.stop();
            }
          }
        }, _callee5);
      }))();
    },
    // 拉取房型详情用于编辑（中文注释）
    loadSpecDetail: function loadSpecDetail(specId) {
      var _this6 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee6() {
        var hotel_id, _yield$uniCloud$callF4, result, d;
        return _regenerator.default.wrap(function _callee6$(_context6) {
          while (1) {
            switch (_context6.prev = _context6.next) {
              case 0:
                _context6.prev = 0;
                // 读取当前 hotel_id，并随请求一并传入，避免跨酒店误匹配（中文注释）
                hotel_id = _this6.getHotelId();
                _context6.next = 4;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomSpecGet',
                    hotel_spec_id: specId,
                    hotel_id: hotel_id
                  }
                });
              case 4:
                _yield$uniCloud$callF4 = _context6.sent;
                result = _yield$uniCloud$callF4.result;
                if (result && result.code === 0 && result.data) {
                  d = result.data; // 使用后端返回填充表单（中文注释）
                  _this6.createForm = {
                    name: d.hotel_spec_name || '',
                    area: d.area || '',
                    beds: d.beds_num || '',
                    sort_order: typeof d.sort_order === 'number' ? d.sort_order : Number(d.sort_order || 0)
                  };
                }
                _context6.next = 11;
                break;
              case 9:
                _context6.prev = 9;
                _context6.t0 = _context6["catch"](0);
              case 11:
              case "end":
                return _context6.stop();
            }
          }
        }, _callee6, null, [[0, 9]]);
      }))();
    },
    // 取消创建（中文注释）
    onCancelCreate: function onCancelCreate() {
      // 关闭弹窗（中文注释）
      this.$refs.createSpecPopup && this.$refs.createSpecPopup.close();
    },
    // 提交创建（中文注释）
    onSubmitCreate: function onSubmitCreate() {
      var _this7 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee7() {
        var hotel_id, name, area, beds, sort_order, payload, _yield$uniCloud$callF5, result;
        return _regenerator.default.wrap(function _callee7$(_context7) {
          while (1) {
            switch (_context7.prev = _context7.next) {
              case 0:
                hotel_id = _this7.getHotelId(); // 获取酒店ID（中文注释）
                if (hotel_id) {
                  _context7.next = 4;
                  break;
                }
                uni.showToast({
                  title: '缺少hotel_id',
                  icon: 'none'
                });
                return _context7.abrupt("return");
              case 4:
                name = String(_this7.createForm.name || '').trim(); // 校验名称（中文注释）
                if (name) {
                  _context7.next = 8;
                  break;
                }
                uni.showToast({
                  title: '请填写房型名称',
                  icon: 'none'
                });
                return _context7.abrupt("return");
              case 8:
                area = String(_this7.createForm.area || '').trim(); // 校验面积（中文注释）
                if (area) {
                  _context7.next = 12;
                  break;
                }
                uni.showToast({
                  title: '请填写面积',
                  icon: 'none'
                });
                return _context7.abrupt("return");
              case 12:
                beds = String(_this7.createForm.beds || '').trim(); // 校验床量（中文注释）
                if (beds) {
                  _context7.next = 16;
                  break;
                }
                uni.showToast({
                  title: '请填写床量',
                  icon: 'none'
                });
                return _context7.abrupt("return");
              case 16:
                sort_order = Number(_this7.createForm.sort_order || 0); // 读取排序（中文注释）
                if (!_this7.creating) {
                  _context7.next = 19;
                  break;
                }
                return _context7.abrupt("return");
              case 19:
                // 防重入（中文注释）
                _this7.creating = true; // 标记提交中（中文注释）
                _context7.prev = 20;
                // 根据模式选择创建或更新（中文注释）
                payload = _this7.editMode ? {
                  action: 'roomSpecUpdate',
                  hotel_spec_id: _this7.editingSpecId,
                  hotel_spec_name: name,
                  area: area,
                  beds_num: beds,
                  sort_order: sort_order
                } : {
                  action: 'roomSpecCreate',
                  hotel_id: hotel_id,
                  hotel_spec_name: name,
                  area: area,
                  beds_num: beds,
                  sort_order: sort_order
                };
                _context7.next = 24;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: payload
                });
              case 24:
                _yield$uniCloud$callF5 = _context7.sent;
                result = _yield$uniCloud$callF5.result;
                if (result && result.code === 0) {
                  uni.showToast({
                    title: _this7.editMode ? '已保存' : '已新增',
                    icon: 'success'
                  }); // 成功提示（中文注释）
                  _this7.$refs.createSpecPopup && _this7.$refs.createSpecPopup.close(); // 提交成功后关闭弹窗（中文注释）
                  _this7.fetchData(); // 刷新列表（中文注释）
                } else {
                  uni.showToast({
                    title: result && result.message || '提交失败',
                    icon: 'none'
                  }); // 失败提示（中文注释）
                }
                _context7.next = 32;
                break;
              case 29:
                _context7.prev = 29;
                _context7.t0 = _context7["catch"](20);
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                }); // 网络错误提示（中文注释）
              case 32:
                _context7.prev = 32;
                _this7.creating = false; // 恢复状态（中文注释）
                return _context7.finish(32);
              case 35:
              case "end":
                return _context7.stop();
            }
          }
        }, _callee7, null, [[20, 29, 32, 35]]);
      }))();
    },
    // 删除房型（中文注释）
    onDeleteSpec: function onDeleteSpec(group) {
      var _this8 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee8() {
        var ok, _yield$uniCloud$callF6, result;
        return _regenerator.default.wrap(function _callee8$(_context8) {
          while (1) {
            switch (_context8.prev = _context8.next) {
              case 0:
                _context8.next = 2;
                return _this8.confirm("\u5220\u9664\u623F\u578B\u201C".concat(group.name, "\u201D\uFF1F\uFF08\u82E5\u5B58\u5728\u623F\u95F4\u5C06\u88AB\u62D2\u7EDD\uFF09"));
              case 2:
                ok = _context8.sent;
                if (ok) {
                  _context8.next = 5;
                  break;
                }
                return _context8.abrupt("return");
              case 5:
                _context8.prev = 5;
                _context8.next = 8;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomSpecDelete',
                    hotel_spec_id: group.id
                  }
                });
              case 8:
                _yield$uniCloud$callF6 = _context8.sent;
                result = _yield$uniCloud$callF6.result;
                if (result.code === 0) {
                  uni.showToast({
                    title: '已删除',
                    icon: 'success'
                  });
                  _this8.fetchData();
                } else {
                  uni.showToast({
                    title: result.message,
                    icon: 'none'
                  });
                }
                _context8.next = 16;
                break;
              case 13:
                _context8.prev = 13;
                _context8.t0 = _context8["catch"](5);
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                });
              case 16:
              case "end":
                return _context8.stop();
            }
          }
        }, _callee8, null, [[5, 13]]);
      }))();
    },
    // 新增房间（中文注释）
    onCreateRoom: function onCreateRoom(group) {
      var _this9 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee9() {
        var hotel_id, roomNo, _yield$uniCloud$callF7, result;
        return _regenerator.default.wrap(function _callee9$(_context9) {
          while (1) {
            switch (_context9.prev = _context9.next) {
              case 0:
                hotel_id = _this9.getHotelId();
                _context9.next = 3;
                return _this9.prompt('请输入房号');
              case 3:
                roomNo = _context9.sent;
                if (roomNo) {
                  _context9.next = 6;
                  break;
                }
                return _context9.abrupt("return");
              case 6:
                _context9.prev = 6;
                _context9.next = 9;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomCreate',
                    hotel_id: hotel_id,
                    hotel_room_spec_id: group.id,
                    room_number: roomNo
                  }
                });
              case 9:
                _yield$uniCloud$callF7 = _context9.sent;
                result = _yield$uniCloud$callF7.result;
                if (result.code === 0) {
                  uni.showToast({
                    title: '已新增',
                    icon: 'success'
                  });
                  _this9.fetchData();
                } else {
                  uni.showToast({
                    title: result.message,
                    icon: 'none'
                  });
                }
                _context9.next = 17;
                break;
              case 14:
                _context9.prev = 14;
                _context9.t0 = _context9["catch"](6);
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                });
              case 17:
              case "end":
                return _context9.stop();
            }
          }
        }, _callee9, null, [[6, 14]]);
      }))();
    },
    // 删除房间（中文注释）
    onDeleteRoom: function onDeleteRoom(room) {
      var _this10 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee10() {
        var ok, _yield$uniCloud$callF8, result;
        return _regenerator.default.wrap(function _callee10$(_context10) {
          while (1) {
            switch (_context10.prev = _context10.next) {
              case 0:
                _context10.next = 2;
                return _this10.confirm("\u5220\u9664\u623F\u95F4 ".concat(room.room_number, "\uFF1F"));
              case 2:
                ok = _context10.sent;
                if (ok) {
                  _context10.next = 5;
                  break;
                }
                return _context10.abrupt("return");
              case 5:
                _context10.prev = 5;
                _context10.next = 8;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'roomDelete',
                    room_id: room.room_id
                  }
                });
              case 8:
                _yield$uniCloud$callF8 = _context10.sent;
                result = _yield$uniCloud$callF8.result;
                if (result.code === 0) {
                  uni.showToast({
                    title: '已删除',
                    icon: 'success'
                  });
                  _this10.fetchData();
                } else {
                  uni.showToast({
                    title: result.message,
                    icon: 'none'
                  });
                }
                _context10.next = 16;
                break;
              case 13:
                _context10.prev = 13;
                _context10.t0 = _context10["catch"](5);
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                });
              case 16:
              case "end":
                return _context10.stop();
            }
          }
        }, _callee10, null, [[5, 13]]);
      }))();
    },
    // 轻量 confirm（中文注释）
    confirm: function confirm(msg) {
      return new Promise(function (resolve) {
        uni.showModal({
          title: '确认',
          content: String(msg || ''),
          success: function success(res) {
            return resolve(!!res.confirm);
          },
          fail: function fail() {
            return resolve(false);
          }
        });
      });
    },
    // 轻量 prompt：使用 showModal 获取输入（中文注释）
    prompt: function prompt(title) {
      var defaultValue = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : '';
      return new Promise(function (resolve) {
        // H5 下可使用 prompt；此处统一模拟（中文注释）
        var modal = function modal() {
          return uni.showModal({
            title: String(title || ''),
            editable: true,
            placeholderText: String(defaultValue || ''),
            success: function success(res) {
              return resolve(res.content);
            },
            fail: function fail() {
              return resolve(null);
            }
          });
        };
        // 兼容不支持 editable 的平台（中文注释）
        try {
          modal();
        } catch (e) {
          var v = window && window.prompt ? window.prompt(String(title || ''), String(defaultValue || '')) : null;
          resolve(v);
        }
      });
    }
  }
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"]))

/***/ }),

/***/ 434:
/*!************************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue?vue&type=style&index=0&id=61b50939&scoped=true&lang=css& ***!
  \************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./room_manage.vue?vue&type=style&index=0&id=61b50939&scoped=true&lang=css& */ 435);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_room_manage_vue_vue_type_style_index_0_id_61b50939_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 435:
/*!****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/room_manage.vue?vue&type=style&index=0&id=61b50939&scoped=true&lang=css& ***!
  \****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ })

},[[428,"common/runtime","common/vendor"]]]);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/fangtai/room_manage.js.map