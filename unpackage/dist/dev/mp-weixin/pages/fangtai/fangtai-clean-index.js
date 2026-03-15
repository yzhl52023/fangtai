(global["webpackJsonp"] = global["webpackJsonp"] || []).push([["pages/fangtai/fangtai-clean-index"],{

/***/ 660:
/*!******************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/main.js?{"page":"pages%2Ffangtai%2Ffangtai-clean-index"} ***!
  \******************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(wx, createPage) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
__webpack_require__(/*! uni-pages */ 26);
__webpack_require__(/*! @dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27);
var _vue = _interopRequireDefault(__webpack_require__(/*! vue */ 25));
var _fangtaiCleanIndex = _interopRequireDefault(__webpack_require__(/*! ./pages/fangtai/fangtai-clean-index.vue */ 661));
// @ts-ignore
wx.__webpack_require_UNI_MP_PLUGIN__ = __webpack_require__;
createPage(_fangtaiCleanIndex.default);
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/wx.js */ 1)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["createPage"]))

/***/ }),

/***/ 661:
/*!***********************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue ***!
  \***********************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./fangtai-clean-index.vue?vue&type=template&id=79aa0d59&scoped=true& */ 662);
/* harmony import */ var _fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./fangtai-clean-index.vue?vue&type=script&lang=js& */ 664);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./fangtai-clean-index.vue?vue&type=style&index=0&id=79aa0d59&scoped=true&lang=css& */ 666);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"],
  _fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  "79aa0d59",
  null,
  false,
  _fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/fangtai/fangtai-clean-index.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 662:
/*!******************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue?vue&type=template&id=79aa0d59&scoped=true& ***!
  \******************************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./fangtai-clean-index.vue?vue&type=template&id=79aa0d59&scoped=true& */ 663);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_template_id_79aa0d59_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 663:
/*!******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue?vue&type=template&id=79aa0d59&scoped=true& ***!
  \******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
    uniDatetimePicker: function () {
      return Promise.all(/*! import() | uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker */[__webpack_require__.e("common/vendor"), __webpack_require__.e("uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker")]).then(__webpack_require__.bind(null, /*! @/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue */ 850))
    },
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
  var l0 = _vm.__map(_vm.statusList, function (st, __i0__) {
    var $orig = _vm.__get_orig(st)
    var g0 = _vm.searchForm.s_order_status.includes(st.value)
    return {
      $orig: $orig,
      g0: g0,
    }
  })
  var g1 = !_vm.loading ? _vm.orderList.length : null
  var l1 =
    !_vm.loading && !!g1
      ? _vm.__map(_vm.orderList, function (item, index) {
          var $orig = _vm.__get_orig(item)
          var m0 = _vm.isSelected(item.order_id)
          var m1 = _vm.formatDate(item.order_date)
          var m2 = _vm.formatDate(item.create_time)
          return {
            $orig: $orig,
            m0: m0,
            m1: m1,
            m2: m2,
          }
        })
      : null
  if (!_vm._isMounted) {
    _vm.e0 = function (item) {
      var args = [],
        len = arguments.length - 1
      while (len-- > 0) args[len] = arguments[len + 1]

      var _temp = args[args.length - 1].currentTarget.dataset,
        _temp2 = _temp.eventParams || _temp["event-params"],
        item = _temp2.item
      var _temp, _temp2
      return _vm.toggleRow(item.order_id)
    }
  }
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        l0: l0,
        g1: g1,
        l1: l1,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 664:
/*!************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue?vue&type=script&lang=js& ***!
  \************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./fangtai-clean-index.vue?vue&type=script&lang=js& */ 665);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 665:
/*!*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue?vue&type=script&lang=js& ***!
  \*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
var FangtaiNavHeader = function FangtaiNavHeader() {
  Promise.all(/*! require.ensure | pages/fangtai/components/FangtaiNavHeader */[__webpack_require__.e("common/vendor"), __webpack_require__.e("pages/fangtai/components/FangtaiNavHeader")]).then((function () {
    return resolve(__webpack_require__(/*! ./components/FangtaiNavHeader.vue */ 862));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var CleanNavMenu = function CleanNavMenu() {
  __webpack_require__.e(/*! require.ensure | pages/fangtai/components/CleanNavMenu */ "pages/fangtai/components/CleanNavMenu").then((function () {
    return resolve(__webpack_require__(/*! ./components/CleanNavMenu.vue */ 910));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var uniPopup = function uniPopup() {
  __webpack_require__.e(/*! require.ensure | uni_modules/uni-popup/components/uni-popup/uni-popup */ "uni_modules/uni-popup/components/uni-popup/uni-popup").then((function () {
    return resolve(__webpack_require__(/*! @/uni_modules/uni-popup/components/uni-popup/uni-popup.vue */ 485));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var CleanerOrderDetail = function CleanerOrderDetail() {
  __webpack_require__.e(/*! require.ensure | pages/fangtai/cleaner_order_detail */ "pages/fangtai/cleaner_order_detail").then((function () {
    return resolve(__webpack_require__(/*! @/pages/fangtai/cleaner_order_detail.vue */ 917));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var CleanerAssignDetail = function CleanerAssignDetail() {
  __webpack_require__.e(/*! require.ensure | pages/fangtai/cleaner-assign-detail */ "pages/fangtai/cleaner-assign-detail").then((function () {
    return resolve(__webpack_require__(/*! @/pages/fangtai/cleaner-assign-detail.vue */ 924));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var uniDatetimePicker = function uniDatetimePicker() {
  Promise.all(/*! require.ensure | uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker */[__webpack_require__.e("common/vendor"), __webpack_require__.e("uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker")]).then((function () {
    return resolve(__webpack_require__(/*! @/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue */ 850));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
// 日期选择器（中文注释）
var _default = {
  // 导出页面
  components: {
    FangtaiNavHeader: FangtaiNavHeader,
    CleanNavMenu: CleanNavMenu,
    uniPopup: uniPopup,
    CleanerOrderDetail: CleanerOrderDetail,
    CleanerAssignDetail: CleanerAssignDetail,
    uniDatetimePicker: uniDatetimePicker
  },
  // 注册组件（中文注释）
  data: function data() {
    // 本地状态（中文注释）
    return {
      // 返回初始数据（中文注释）
      // 查询表单（中文注释）
      searchForm: {
        s_order_id: '',
        s_order_date: ['', ''],
        s_order_status: []
      },
      dateFormat: {
        startDate: '',
        endDate: ''
      },
      // 日期显示（中文注释）
      dateRangeType: '',
      // 快捷类型（中文注释）
      dateRangeOptions: [
      // 快捷选项（中文注释）
      {
        label: '今日订单',
        value: 'today'
      }, {
        label: '三天订单',
        value: 'threeDays'
      }, {
        label: '本周订单',
        value: 'week'
      }, {
        label: '本月订单',
        value: 'month'
      }],
      statusList: [
      // 状态选项（中文注释）
      {
        label: '待确认',
        value: '待确认',
        color: '#ff9900'
      }, {
        label: '未完成',
        value: '未完成',
        color: '#2d8cf0'
      }, {
        label: '已完成',
        value: '已完成',
        color: '#19be6b'
      }, {
        label: '已取消',
        value: '已取消',
        color: '#ed4014'
      }],
      orderList: [],
      // 列表数据（中文注释）
      currentPage: 1,
      // 页码（中文注释）
      pageSize: 20,
      // 页大小（中文注释）
      total: 0,
      // 总数（中文注释）
      loading: false,
      // 加载态（中文注释）
      // 弹窗（中文注释）
      showViewOrderModal: false,
      // 显示详情弹窗（中文注释）
      viewOrderModalParams: {
        orderId: ''
      },
      // 弹窗参数（中文注释）
      showAssignOrderModal: false,
      // 显示任务分配弹窗（中文注释）
      assignOrderModalParams: {
        orderId: ''
      },
      // 分配弹窗参数（中文注释）
      // 自动审核与选择（中文注释）
      autoShenheClean: false,
      // 自动审核开关（中文注释）
      selectedOrderIds: [],
      // 已选订单ID数组（中文注释）
      selectAll: false // 全选状态（中文注释）
    };
  },

  computed: {
    // 计算属性（中文注释）
    totalPages: function totalPages() {
      // 总页数（中文注释）
      return Math.max(1, Math.ceil(this.total / this.pageSize));
    }
  },
  created: function created() {
    // 创建时加载（中文注释）
    this.loadOrderList(); // 加载列表（中文注释）
    this.loadAutoAuditFlag(); // 加载自动审核开关（中文注释）
  },

  methods: {
    // 方法集合（中文注释）
    // 读取自动审核开关（中文注释）
    loadAutoAuditFlag: function loadAutoAuditFlag() {
      var _this = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
        var hotel, res;
        return _regenerator.default.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                _context.prev = 0;
                // 捕获（中文注释）
                hotel = uni.getStorageSync('fangtai_hotel') || {}; // 当前酒店（中文注释）
                _context.next = 4;
                return uniCloud.callFunction({
                  name: 'fangtai_cleaner_manage',
                  data: {
                    action: 'get_auto_shenhe_clean',
                    hotel_id: hotel.hotel_id
                  }
                });
              case 4:
                res = _context.sent;
                // 云函数（中文注释）
                if (res && res.result && res.result.code === 0) {
                  // 成功（中文注释）
                  _this.autoShenheClean = !!(res.result.data && res.result.data.auto_shenhe_clean); // 赋值（中文注释）
                  try {
                    console.log('[CleanIndex] loadAutoAuditFlag:', {
                      hotel_id: hotel.hotel_id,
                      autoShenheClean: _this.autoShenheClean
                    });
                  } catch (e) {}
                }
                _context.next = 10;
                break;
              case 8:
                _context.prev = 8;
                _context.t0 = _context["catch"](0);
              case 10:
              case "end":
                return _context.stop();
            }
          }
        }, _callee, null, [[0, 8]]);
      }))();
    },
    // 切换自动审核（中文注释）
    toggleAutoAudit: function toggleAutoAudit(e) {
      var _this2 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        var hotel, checked;
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                _context2.prev = 0;
                // 捕获（中文注释）
                hotel = uni.getStorageSync('fangtai_hotel') || {}; // 酒店（中文注释）
                checked = !!(e && e.detail && (e.detail.checked || (Array.isArray(e.detail.value) ? e.detail.value.length > 0 : e.detail.value))); // 提取勾选（中文注释）
                _this2.autoShenheClean = checked; // 本地更新（中文注释）
                try {
                  console.log('[CleanIndex] toggleAutoAudit change:', {
                    checked: checked
                  });
                } catch (e) {}
                _context2.next = 7;
                return uniCloud.callFunction({
                  name: 'fangtai_cleaner_manage',
                  data: {
                    action: 'update_auto_shenhe_clean',
                    hotel_id: hotel.hotel_id,
                    value: checked
                  }
                });
              case 7:
                // 保存（中文注释）
                try {
                  console.log('[CleanIndex] toggleAutoAudit saved');
                } catch (e) {}
                _context2.next = 12;
                break;
              case 10:
                _context2.prev = 10;
                _context2.t0 = _context2["catch"](0);
              case 12:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, null, [[0, 10]]);
      }))();
    },
    // 加载订单列表（中文注释）
    loadOrderList: function loadOrderList() {
      var _this3 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3() {
        var hotel, payload, _yield$uniCloud$callF, result;
        return _regenerator.default.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                _context3.prev = 0;
                // 捕获（中文注释）
                _this3.loading = true; // 标记加载（中文注释）
                hotel = uni.getStorageSync('fangtai_hotel') || {}; // 当前酒店（中文注释）
                payload = _objectSpread(_objectSpread({
                  // 组合参数（中文注释）
                  action: 'order_get_list',
                  // 动作（中文注释）
                  hotel_id: hotel.hotel_id
                }, _this3.searchForm), {}, {
                  // 查询条件（中文注释）
                  page: _this3.currentPage,
                  // 页码（中文注释）
                  pageSize: _this3.pageSize // 页大小（中文注释）
                }); // 日期字符串范围（中文注释）

                if (_this3.dateFormat.startDate && _this3.dateFormat.endDate) {
                  payload.s_order_date_str = [_this3.dateFormat.startDate, _this3.dateFormat.endDate];
                }
                _context3.next = 7;
                return uniCloud.callFunction({
                  name: 'fangtai_cleaner_manage',
                  data: payload
                });
              case 7:
                _yield$uniCloud$callF = _context3.sent;
                result = _yield$uniCloud$callF.result;
                console.log('[CleanIndex] 云函数返回结果:', result); // 调试：查看完整返回（中文注释）
                if (result && result.code === 0) {
                  // 成功（中文注释）
                  console.log('[CleanIndex] 原始数据示例:', result.data && result.data[0]); // 调试：查看第一条原始数据（中文注释）
                  _this3.orderList = (result.data || []).map(function (item) {
                    // 映射字段（中文注释）
                    console.log('[CleanIndex] 映射前 item.total_labor_price:', item.total_labor_price); // 调试：查看原始值（中文注释）
                    var mapped = {
                      order_id: item.order_id,
                      // 订单号（中文注释）
                      status: item.status,
                      // 状态（中文注释）
                      order_date: item.order_date,
                      // 订单日期（中文注释）
                      create_time: item.create_time,
                      // 下单时间（中文注释）
                      total_labor_price: item.total_labor_price !== undefined && item.total_labor_price !== null ? item.total_labor_price : 0,
                      // 用工总价，老数据默认0（中文注释）
                      hotel_name: item.hotel_info ? item.hotel_info.name || '' : '',
                      // 酒店名（中文注释）
                      product_name: item.product_info ? item.product_info.product_name || '未知商品' : '未知商品',
                      // 商品（中文注释）
                      contact: item.hotel_info ? item.hotel_info.contact || '' : '',
                      // 联系人（中文注释）
                      phone: item.hotel_info ? item.hotel_info.phone || '' : '',
                      // 电话（中文注释）
                      area_name: item.area_info ? item.area_info.name || '' : '' // 区域（中文注释）
                    };

                    console.log('[CleanIndex] 映射后 mapped.total_labor_price:', mapped.total_labor_price); // 调试：查看映射后的值（中文注释）
                    return mapped;
                  });
                  _this3.total = Number(result.total || 0); // 总数（中文注释）
                  // 列表刷新后重置选择（中文注释）
                  _this3.selectedOrderIds = []; // 清空选择（中文注释）
                  _this3.selectAll = false; // 关闭全选（中文注释）
                  try {
                    console.log('[CleanIndex] loadOrderList ok:', {
                      total: _this3.total
                    });
                  } catch (e) {}
                } else {
                  // 失败（中文注释）
                  _this3.orderList = []; // 清空（中文注释）
                  _this3.total = 0; // 清零（中文注释）
                  uni.showToast({
                    title: result && result.message || '获取失败',
                    icon: 'none'
                  }); // 提示（中文注释）
                }
                _context3.next = 18;
                break;
              case 13:
                _context3.prev = 13;
                _context3.t0 = _context3["catch"](0);
                // 异常（中文注释）
                _this3.orderList = []; // 清空（中文注释）
                _this3.total = 0; // 清零（中文注释）
                uni.showToast({
                  title: '获取失败',
                  icon: 'none'
                }); // 提示（中文注释）
              case 18:
                _context3.prev = 18;
                // 收尾（中文注释）
                _this3.loading = false; // 结束（中文注释）
                return _context3.finish(18);
              case 21:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, null, [[0, 13, 18, 21]]);
      }))();
    },
    // 是否选中（中文注释）
    isSelected: function isSelected(orderId) {
      // 查询选中状态（中文注释）
      return this.selectedOrderIds.indexOf(orderId) !== -1; // 包含判断（中文注释）
    },
    // 行选择切换（兼容H5与小程序，使用tap显式切换，中文注释）
    toggleRow: function toggleRow(orderId) {
      // 切换单行（中文注释）
      try {
        // 捕获（中文注释）
        if (!orderId) return; // 校验（中文注释）
        var idx = this.selectedOrderIds.indexOf(orderId); // 下标（中文注释）
        if (idx === -1) this.selectedOrderIds.push(orderId); // 添加（中文注释）
        else this.selectedOrderIds.splice(idx, 1); // 移除（中文注释）
        // 维护全选状态（中文注释）
        this.selectAll = this.orderList.length > 0 && this.selectedOrderIds.length === this.orderList.length; // 更新（中文注释）
        try {
          console.log('[CleanIndex] toggleRow:', {
            orderId: orderId,
            selectedCount: this.selectedOrderIds.length,
            selectAll: this.selectAll
          });
        } catch (e) {}
      } catch (err) {
        /* ignore */
      }
    },
    // 全选切换（使用tap显式切换，中文注释）
    toggleSelectAll: function toggleSelectAll() {
      // 全选（中文注释）
      try {
        // 捕获（中文注释）
        var target = !this.selectAll; // 目标状态（中文注释）
        this.selectAll = target; // 更新（中文注释）
        if (target) {
          // 勾选（中文注释）
          this.selectedOrderIds = (this.orderList || []).map(function (x) {
            return x.order_id;
          }); // 全部选中（中文注释）
        } else {
          // 取消（中文注释）
          this.selectedOrderIds = []; // 清空（中文注释）
        }

        try {
          console.log('[CleanIndex] toggleSelectAll:', {
            target: target,
            selectedCount: this.selectedOrderIds.length
          });
        } catch (e) {}
      } catch (err) {
        /* ignore */
      }
    },
    // 批量审核（中文注释）
    handleAuditSelected: function handleAuditSelected() {
      var _this4 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var ids, hotel, _yield$uniCloud$callF2, result;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                _context4.prev = 0;
                // 捕获（中文注释）
                ids = _this4.selectedOrderIds.slice(); // 拷贝（中文注释）
                if (ids.length) {
                  _context4.next = 5;
                  break;
                }
                uni.showToast({
                  title: '请先选择订单',
                  icon: 'none'
                });
                return _context4.abrupt("return");
              case 5:
                // 校验（中文注释）
                try {
                  console.log('[CleanIndex] handleAuditSelected submit:', {
                    ids: ids
                  });
                } catch (e) {}
                hotel = uni.getStorageSync('fangtai_hotel') || {}; // 上下文（中文注释）
                _context4.next = 9;
                return uniCloud.callFunction({
                  name: 'fangtai_cleaner_manage',
                  data: {
                    action: 'audit_orders',
                    hotel_id: hotel.hotel_id,
                    order_ids: ids
                  }
                });
              case 9:
                _yield$uniCloud$callF2 = _context4.sent;
                result = _yield$uniCloud$callF2.result;
                // 调用（中文注释）
                if (result && result.code === 0) {
                  // 成功（中文注释）
                  try {
                    console.log('[CleanIndex] handleAuditSelected result:', result && result.data);
                  } catch (e) {}
                  uni.showToast({
                    title: '已审核',
                    icon: 'success'
                  }); // 提示（中文注释）
                  _this4.loadOrderList(); // 刷新（中文注释）
                } else {
                  // 失败（中文注释）
                  uni.showToast({
                    title: result && result.message || '审核失败',
                    icon: 'none'
                  }); // 提示（中文注释）
                }
                _context4.next = 17;
                break;
              case 14:
                _context4.prev = 14;
                _context4.t0 = _context4["catch"](0);
                // 异常（中文注释）
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                }); // 提示（中文注释）
              case 17:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[0, 14]]);
      }))();
    },
    // 打开任务分配（中文注释）
    handleAssign: function handleAssign(item) {
      var _this5 = this;
      // 打开任务分配弹窗（中文注释）
      if (!item || !item.order_id) return;
      this.assignOrderModalParams = {
        orderId: item.order_id
      };
      this.showAssignOrderModal = true;
      this.$nextTick(function () {
        try {
          _this5.$refs.assignOrderPopup && _this5.$refs.assignOrderPopup.open();
        } catch (e) {}
      });
    },
    // 关闭任务分配（中文注释）
    closeAssignOrderModal: function closeAssignOrderModal() {
      // 关闭分配弹窗并刷新（中文注释）
      this.showAssignOrderModal = false;
      try {
        this.$refs.assignOrderPopup && this.$refs.assignOrderPopup.close();
      } catch (e) {}
      this.loadOrderList();
    },
    // 快捷日期（中文注释）
    handleDateRangeChange: function handleDateRangeChange(e) {
      // 处理快捷日期（中文注释）
      var type = e.detail.value; // 类型（中文注释）
      this.dateRangeType = type; // 记录（中文注释）
      var now = new Date(); // 当前（中文注释）
      var startDate, endDate; // 变量（中文注释）
      switch (type // 分支（中文注释）
      ) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
          break;
        case 'threeDays':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
          break;
        case 'week':
          {
            var day = now.getDay() || 7;
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1);
            endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - day), 23, 59, 59);
            break;
          }
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
          break;
      }
      this.dateFormat.startDate = this.formatDate(startDate); // 格式化（中文注释）
      this.dateFormat.endDate = this.formatDate(endDate); // 格式化（中文注释）
    },
    // 精确日期（中文注释）
    handleStartDateChange: function handleStartDateChange(e) {
      this.dateFormat.startDate = e.detail.value;
      this.dateRangeType = '';
    },
    // 开始（中文注释）
    handleEndDateChange: function handleEndDateChange(e) {
      this.dateFormat.endDate = e.detail.value;
      this.dateRangeType = '';
    },
    // 结束（中文注释）
    // 使用 uni-datetime-picker 的变更事件（中文注释）
    onDateAChangeFromUni: function onDateAChangeFromUni(e) {
      this.dateFormat.startDate = e || '';
      this.dateRangeType = '';
    },
    // 开始（中文注释）
    onDateBChangeFromUni: function onDateBChangeFromUni(e) {
      this.dateFormat.endDate = e || '';
      this.dateRangeType = '';
    },
    // 结束（中文注释）
    // 状态（中文注释）
    handleStatusChange: function handleStatusChange(e) {
      this.searchForm.s_order_status = e.detail.value;
    },
    // 多选（中文注释）
    // 查询（中文注释）
    handleSearch: function handleSearch() {
      // 执行查询（中文注释）
      if (this.dateFormat.startDate && this.dateFormat.endDate) {
        // 校验（中文注释）
        var s = new Date(this.dateFormat.startDate);
        var e = new Date(this.dateFormat.endDate);
        if (s > e) {
          uni.showToast({
            title: '开始日期不能大于结束日期',
            icon: 'none'
          });
          return;
        }
      }
      this.currentPage = 1;
      this.loadOrderList(); // 重置页码并查询（中文注释）
    },
    // 重置（中文注释）
    handleReset: function handleReset() {
      // 表单重置（中文注释）
      this.searchForm = {
        s_order_id: '',
        s_order_date: ['', ''],
        s_order_status: []
      };
      this.dateFormat = {
        startDate: '',
        endDate: ''
      };
      this.dateRangeType = '';
      this.handleSearch();
    },
    // 分页（中文注释）
    handlePageChange: function handlePageChange(p) {
      this.currentPage = p;
      this.loadOrderList();
    },
    // 改变页码（中文注释）
    // 日期格式化（中文注释）
    formatDate: function formatDate(timestamp) {
      // 将时间戳或日期对象转 yyyy-MM-dd（中文注释）
      if (!timestamp) return '';
      var t = timestamp;
      if (typeof t === 'string' && /^\d+$/.test(t)) t = parseInt(t);
      if (typeof t !== 'number') {
        if (t instanceof Date) t = t.getTime();else {
          try {
            t = new Date(t).getTime();
          } catch (e) {
            return '';
          }
        }
      }
      if (isNaN(t)) return '';
      var d = new Date(t);
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return "".concat(y, "-").concat(m, "-").concat(day);
    },
    // 详情（中文注释）
    handleDetail: function handleDetail(item) {
      var _this6 = this;
      // 打开订单详情弹窗（中文注释）
      if (!item || !item.order_id) return;
      this.viewOrderModalParams = {
        orderId: item.order_id
      };
      this.showViewOrderModal = true;
      this.$nextTick(function () {
        try {
          _this6.$refs.viewOrderPopup && _this6.$refs.viewOrderPopup.open();
        } catch (e) {}
      });
    },
    // 关闭详情（中文注释）
    closeViewOrderModal: function closeViewOrderModal() {
      // 关闭弹窗并刷新列表（中文注释）
      this.showViewOrderModal = false;
      try {
        this.$refs.viewOrderPopup && this.$refs.viewOrderPopup.close();
      } catch (e) {}
      this.loadOrderList();
    },
    // 接收子弹窗的刷新事件（中文注释）
    handleNeedRefresh: function handleNeedRefresh(data) {
      try {
        console.log('[CleanIndex] needRefresh from modal:', data);
      } catch (e) {}
      this.loadOrderList();
    }
  }
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"]))

/***/ }),

/***/ 666:
/*!********************************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue?vue&type=style&index=0&id=79aa0d59&scoped=true&lang=css& ***!
  \********************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./fangtai-clean-index.vue?vue&type=style&index=0&id=79aa0d59&scoped=true&lang=css& */ 667);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_fangtai_clean_index_vue_vue_type_style_index_0_id_79aa0d59_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 667:
/*!************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/fangtai-clean-index.vue?vue&type=style&index=0&id=79aa0d59&scoped=true&lang=css& ***!
  \************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ })

},[[660,"common/runtime","common/vendor"]]]);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/fangtai/fangtai-clean-index.js.map