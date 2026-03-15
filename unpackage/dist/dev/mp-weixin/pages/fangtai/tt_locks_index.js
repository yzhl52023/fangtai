(global["webpackJsonp"] = global["webpackJsonp"] || []).push([["pages/fangtai/tt_locks_index"],{

/***/ 538:
/*!*************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/main.js?{"page":"pages%2Ffangtai%2Ftt_locks_index"} ***!
  \*************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(wx, createPage) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
__webpack_require__(/*! uni-pages */ 26);
__webpack_require__(/*! @dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27);
var _vue = _interopRequireDefault(__webpack_require__(/*! vue */ 25));
var _tt_locks_index = _interopRequireDefault(__webpack_require__(/*! ./pages/fangtai/tt_locks_index.vue */ 539));
// @ts-ignore
wx.__webpack_require_UNI_MP_PLUGIN__ = __webpack_require__;
createPage(_tt_locks_index.default);
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/wx.js */ 1)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["createPage"]))

/***/ }),

/***/ 539:
/*!******************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue ***!
  \******************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./tt_locks_index.vue?vue&type=template&id=2effca08&scoped=true& */ 540);
/* harmony import */ var _tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./tt_locks_index.vue?vue&type=script&lang=js& */ 542);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./tt_locks_index.vue?vue&type=style&index=0&id=2effca08&scoped=true&lang=css& */ 551);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"],
  _tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  "2effca08",
  null,
  false,
  _tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/fangtai/tt_locks_index.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 540:
/*!*************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue?vue&type=template&id=2effca08&scoped=true& ***!
  \*************************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./tt_locks_index.vue?vue&type=template&id=2effca08&scoped=true& */ 541);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_template_id_2effca08_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 541:
/*!*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue?vue&type=template&id=2effca08&scoped=true& ***!
  \*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
  var l2 = _vm.__map(_vm.list, function (item, __i0__) {
    var $orig = _vm.__get_orig(item)
    var m0 = _vm.shortName(item.lockName)
    var m1 = _vm.getLockRoomId(item.lockId)
    var l1 = _vm.__map(_vm.roomGroups, function (group, __i1__) {
      var $orig = _vm.__get_orig(group)
      var l0 = _vm.__map(group.rooms, function (room, __i2__) {
        var $orig = _vm.__get_orig(room)
        var m2 =
          room.disabled && room.room_id !== _vm.getLockRoomId(item.lockId)
        var m3 = _vm.getRoomDisplayName(room)
        return {
          $orig: $orig,
          m2: m2,
          m3: m3,
        }
      })
      return {
        $orig: $orig,
        l0: l0,
      }
    })
    var m4 = _vm.shortMac(item.lockMac)
    var m5 = _vm.featureText(item)
    var m6 = _vm.featureText(item)
    var m7 = _vm.featureText(item)
    var m8 = _vm.short(item.lockData)
    var m9 = _vm.fmt(item.bindDate || item.date)
    var m10 = _vm.fmt(item.bindDate || item.date)
    return {
      $orig: $orig,
      m0: m0,
      m1: m1,
      l1: l1,
      m4: m4,
      m5: m5,
      m6: m6,
      m7: m7,
      m8: m8,
      m9: m9,
      m10: m10,
    }
  })
  var g0 = !_vm.list || _vm.list.length === 0
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        l2: l2,
        g0: g0,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 542:
/*!*******************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue?vue&type=script&lang=js& ***!
  \*******************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./tt_locks_index.vue?vue&type=script&lang=js& */ 543);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 543:
/*!**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue?vue&type=script&lang=js& ***!
  \**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(uniCloud, uni) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _regenerator = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/regenerator */ 28));
var _defineProperty2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/defineProperty */ 11));
var _asyncToGenerator2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/asyncToGenerator */ 31));
var _tt_lock_detail = _interopRequireDefault(__webpack_require__(/*! @/pages/fangtai/tt_lock_detail.vue */ 544));
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { (0, _defineProperty2.default)(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it.return != null) it.return(); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) { arr2[i] = arr[i]; } return arr2; }
var uniPopup = function uniPopup() {
  __webpack_require__.e(/*! require.ensure | uni_modules/uni-popup/components/uni-popup/uni-popup */ "uni_modules/uni-popup/components/uni-popup/uni-popup").then((function () {
    return resolve(__webpack_require__(/*! @/uni_modules/uni-popup/components/uni-popup/uni-popup.vue */ 485));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var FangtaiNavHeader = function FangtaiNavHeader() {
  Promise.all(/*! require.ensure | pages/fangtai/components/FangtaiNavHeader */[__webpack_require__.e("common/vendor"), __webpack_require__.e("pages/fangtai/components/FangtaiNavHeader")]).then((function () {
    return resolve(__webpack_require__(/*! ./components/FangtaiNavHeader.vue */ 862));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var TtLocksRecords = function TtLocksRecords() {
  __webpack_require__.e(/*! require.ensure | pages/fangtai/tt_locks_records */ "pages/fangtai/tt_locks_records").then((function () {
    return resolve(__webpack_require__(/*! @/pages/fangtai/tt_locks_records.vue */ 889));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var TtLockPwdList = function TtLockPwdList() {
  __webpack_require__.e(/*! require.ensure | pages/fangtai/tt_lock_pwd_list */ "pages/fangtai/tt_lock_pwd_list").then((function () {
    return resolve(__webpack_require__(/*! @/pages/fangtai/tt_lock_pwd_list.vue */ 492));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
// 引入通通锁密码管理页作为子组件（中文注释）
var _default = {
  components: {
    FangtaiNavHeader: FangtaiNavHeader,
    uniPopup: uniPopup,
    TtLockDetail: _tt_lock_detail.default,
    TtLocksRecords: TtLocksRecords,
    TtLockPwdList: TtLockPwdList
  },
  // 注册组件（中文注释）
  data: function data() {
    return {
      list: [],
      // 锁列表数据（中文注释）
      pageNo: 1,
      // 当前页码（中文注释）
      pageSize: 50,
      // 每页数量（中文注释）
      pages: 1,
      // 总页数（中文注释）
      total: 0,
      // 总条数（中文注释）
      query: {
        lockAlias: '',
        groupId: ''
      },
      // 查询条件（中文注释）
      // 弹窗控制（中文注释）
      showLockDetailModal: false,
      // 是否显示锁详情弹窗（中文注释）
      lockDetailParams: {
        lockId: null
      },
      // 锁详情参数（中文注释）
      showLockRecordsModal: false,
      // 是否显示操作记录弹窗（中文注释）
      lockRecordsParams: {
        lockId: null
      },
      // 操作记录参数（中文注释）
      showLockPasswordsModal: false,
      // 是否显示密码管理弹窗（中文注释）
      lockPasswordsParams: {
        lockId: null,
        lockData: ''
      },
      // 密码管理参数（中文注释）
      // 房间绑定相关（中文注释）
      hotelId: '',
      // 当前酒店ID（中文注释）
      roomGroups: [],
      // 房间分组列表（中文注释）
      lockBindings: {},
      // 锁绑定映射 lockId -> room_id（中文注释）
      LOCK_BRAND: '通通锁',
      // 锁品牌常量（中文注释）

      // 权限相关（中文注释）
      canViewLocks: false,
      // 是否可查看门锁页面（中文注释）
      canBind: false,
      // 是否可绑定房间（中文注释）
      canUnbind: false,
      // 是否可解绑房间（中文注释）
      canViewRecords: false,
      // 是否可查看操作记录（中文注释）
      canManagePassword: false,
      // 是否可管理密码（中文注释）
      canConfig: false,
      // 是否可配置门锁（中文注释）

      // 页面加载指示（中文注释）
      loading: false // 是否处于加载中（中文注释）
    };
  },
  onLoad: function onLoad() {
    var _this = this;
    return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
      var _require, guardPage, _ok, ok;
      return _regenerator.default.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.prev = 0;
              _require = __webpack_require__(/*! @/utils/permission.js */ 442), guardPage = _require.guardPage;
              _context.next = 4;
              return guardPage('room_manage');
            case 4:
              _ok = _context.sent;
              if (_ok) {
                _context.next = 7;
                break;
              }
              return _context.abrupt("return");
            case 7:
              _context.next = 12;
              break;
            case 9:
              _context.prev = 9;
              _context.t0 = _context["catch"](0);
              console.warn('[page-guard] room_manage failed or not loaded:', _context.t0);
            case 12:
              _context.next = 14;
              return _this.checkPermissions();
            case 14:
              // 继续设置细粒度功能权限（中文注释）
              _this.initHotelId(); // 初始化酒店ID（中文注释）
              // 在加载列表前，先校验是否已配置通通锁接口（中文注释）
              _context.next = 17;
              return _this.ensureTtlockConfigured();
            case 17:
              ok = _context.sent;
              if (ok) {
                _context.next = 20;
                break;
              }
              return _context.abrupt("return");
            case 20:
              // 未配置则中止后续加载（中文注释）
              _this.loadList(); // 页面加载即查询（中文注释）
            case 21:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[0, 9]]);
    }))();
  },
  methods: {
    // 校验当前酒店是否已在数据库配置通通锁接口（中文注释）
    ensureTtlockConfigured: function ensureTtlockConfigured() {
      var _this2 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        var res, r, msg;
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                _context2.prev = 0;
                if (_this2.hotelId) {
                  _context2.next = 3;
                  break;
                }
                return _context2.abrupt("return", true);
              case 3:
                _context2.next = 5;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'getToken',
                    data: {
                      hotel_id: _this2.hotelId
                    }
                  }
                });
              case 5:
                res = _context2.sent;
                r = res && res.result;
                if (!(r && r.code === 0)) {
                  _context2.next = 9;
                  break;
                }
                return _context2.abrupt("return", true);
              case 9:
                // 已配置且token可用（中文注释）
                msg = r && r.message ? String(r.message) : ''; // 命中未配置/未绑定类错误，提示管理员联系方式（中文注释）
                if (!(/clientId\/clientSecret not configured/i.test(msg) || /username\/password required/i.test(msg))) {
                  _context2.next = 13;
                  break;
                }
                uni.showModal({
                  title: '系统未配置',
                  content: '暂未绑定通通锁相关接口，请联系系统管理员，13318972585（微信同号）。',
                  showCancel: false
                });
                return _context2.abrupt("return", false);
              case 13:
                return _context2.abrupt("return", true);
              case 16:
                _context2.prev = 16;
                _context2.t0 = _context2["catch"](0);
                return _context2.abrupt("return", true);
              case 19:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, null, [[0, 16]]);
      }))();
    },
    // 检查并设置权限标志（中文注释）
    checkPermissions: function checkPermissions() {
      var _this3 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var operaterInfo, hotelInfo, permissions, localIds, hasLocal, resp, ensure, full, resource_ids, normalized;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                _context4.prev = 0;
                operaterInfo = uni.getStorageSync('fangtai_operater') || {}; // 操作员信息（中文注释）
                hotelInfo = uni.getStorageSync('fangtai_hotel') || {}; // 酒店信息（中文注释）
                permissions = uni.getStorageSync('fangtai_permissions'); // 权限信息（中文注释）
                // 集团管理员拥有全部权限（中文注释）
                if (!(permissions === 'all' || operaterInfo.is_group_admin)) {
                  _context4.next = 12;
                  break;
                }
                _this3.canViewLocks = true;
                _this3.canBind = true;
                _this3.canUnbind = true;
                _this3.canViewRecords = true;
                _this3.canManagePassword = true;
                _this3.canConfig = true;
                return _context4.abrupt("return");
              case 12:
                // 普通操作员：兼容 resource_ids 或 resources（中文注释）
                localIds = (permissions && (permissions.resource_ids || permissions.resources) || []).map(function (x) {
                  return String(x);
                });
                hasLocal = function hasLocal(id) {
                  return localIds.includes(String(id));
                }; // 判断包含（中文注释）
                // 先用本地快速判定（中文注释）
                // 页面进入权限(P006)由页面守卫负责；列表查看权限仅由 L001 控制（中文注释）
                _this3.canViewLocks = hasLocal('L001');
                _this3.canBind = hasLocal('L002');
                _this3.canUnbind = hasLocal('L003');
                _this3.canViewRecords = hasLocal('L004');
                _this3.canManagePassword = hasLocal('L005');
                _this3.canConfig = hasLocal('L006');

                // 输出权限标志调试（中文注释）
                try {
                  console.log('[locks][flags-local]', {
                    canViewLocks: _this3.canViewLocks,
                    canBind: _this3.canBind,
                    canUnbind: _this3.canUnbind,
                    canViewRecords: _this3.canViewRecords,
                    canManagePassword: _this3.canManagePassword,
                    canConfig: _this3.canConfig
                  });
                } catch (e) {}
                // 若本地无权限但用户实际已被赋权，做一次云端校验兜底（避免本地缓存过期，中文注释）
                if (!(!_this3.canViewLocks && operaterInfo.operater_id)) {
                  _context4.next = 31;
                  break;
                }
                _context4.prev = 22;
                _context4.next = 25;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  // 统一云函数（中文注释）
                  data: {
                    action: 'checkPermission',
                    data: {
                      operater_id: operaterInfo.operater_id,
                      resource_code: 'locks_page',
                      hotel_id: hotelInfo.hotel_id
                    }
                  } // 校验页面权限（中文注释）
                });
              case 25:
                resp = _context4.sent;
                if (resp && resp.result && resp.result.code === 0 && resp.result.data && resp.result.data.has_permission) {
                  _this3.canViewLocks = true; // 纠正本地判断（中文注释）
                }
                _context4.next = 31;
                break;
              case 29:
                _context4.prev = 29;
                _context4.t0 = _context4["catch"](22);
              case 31:
                if (!operaterInfo.operater_id) {
                  _context4.next = 36;
                  break;
                }
                ensure = /*#__PURE__*/function () {
                  var _ref = (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3(flagKey, code) {
                    var r;
                    return _regenerator.default.wrap(function _callee3$(_context3) {
                      while (1) {
                        switch (_context3.prev = _context3.next) {
                          case 0:
                            if (!_this3[flagKey]) {
                              _context3.next = 2;
                              break;
                            }
                            return _context3.abrupt("return");
                          case 2:
                            _context3.prev = 2;
                            _context3.next = 5;
                            return uniCloud.callFunction({
                              name: 'operater-manage',
                              data: {
                                action: 'checkPermission',
                                data: {
                                  operater_id: operaterInfo.operater_id,
                                  resource_code: code,
                                  hotel_id: hotelInfo.hotel_id
                                }
                              }
                            });
                          case 5:
                            r = _context3.sent;
                            if (r && r.result && r.result.code === 0 && r.result.data && r.result.data.has_permission) {
                              _this3[flagKey] = true;
                            }
                            _context3.next = 11;
                            break;
                          case 9:
                            _context3.prev = 9;
                            _context3.t0 = _context3["catch"](2);
                          case 11:
                          case "end":
                            return _context3.stop();
                        }
                      }
                    }, _callee3, null, [[2, 9]]);
                  }));
                  return function ensure(_x, _x2) {
                    return _ref.apply(this, arguments);
                  };
                }(); // 按需兜底拉齐（中文注释）
                _context4.next = 35;
                return Promise.all([ensure('canViewLocks', 'locks_view'), ensure('canBind', 'locks_bind_room'), ensure('canUnbind', 'locks_unbind_room'), ensure('canViewRecords', 'locks_view_records'), ensure('canManagePassword', 'locks_manage_password'), ensure('canConfig', 'locks_config')]);
              case 35:
                try {
                  console.log('[locks][flags-server-after]', {
                    canViewLocks: _this3.canViewLocks,
                    canBind: _this3.canBind,
                    canUnbind: _this3.canUnbind,
                    canViewRecords: _this3.canViewRecords,
                    canManagePassword: _this3.canManagePassword,
                    canConfig: _this3.canConfig
                  });
                } catch (e) {}
              case 36:
                _context4.prev = 36;
                if (!operaterInfo.operater_id) {
                  _context4.next = 42;
                  break;
                }
                _context4.next = 40;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: 'getOperaterPermissions',
                    data: {
                      operater_id: operaterInfo.operater_id
                    }
                  }
                });
              case 40:
                full = _context4.sent;
                if (full && full.result && full.result.code === 0) {
                  resource_ids = full.result.data && full.result.data.resources || []; // 统一为 resource_ids（中文注释）
                  normalized = {
                    resource_ids: resource_ids
                  };
                  uni.setStorageSync('fangtai_permissions', normalized); // 刷新本地（中文注释）
                }
              case 42:
                _context4.next = 46;
                break;
              case 44:
                _context4.prev = 44;
                _context4.t1 = _context4["catch"](36);
              case 46:
                _context4.next = 52;
                break;
              case 48:
                _context4.prev = 48;
                _context4.t2 = _context4["catch"](0);
                console.error('checkPermissions error:', _context4.t2); // 错误日志（中文注释）
                _this3.canViewLocks = false;
              case 52:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[0, 48], [22, 29], [36, 44]]);
      }))();
    },
    // 简短显示字符串（中文注释）
    short: function short(s) {
      return (s || '').length > 12 ? s.substr(0, 12) + '…' : s || '';
    },
    // 缩短显示锁名称（中文注释）
    shortName: function shortName(name) {
      var n = name || '';
      return n.length > 8 ? n.substr(0, 8) + '…' : n;
    },
    // 缩短显示MAC地址（中文注释）
    shortMac: function shortMac(mac) {
      var m = mac || '';
      return m.length > 12 ? m.substr(0, 12) + '…' : m;
    },
    // 将 featureValue 解析为能力标签文本（根据官方位定义映射，预留可扩展，中文注释）
    featureText: function featureText(item) {
      try {
        var fv = String(item && item.featureValue || '').trim(); // 取特征值（中文注释）
        if (!fv) return '-'; // 无值（中文注释）
        // 位定义映射（需按官方文档补充完整；当前为常见能力占位，中文注释）
        var FEATURE_MAP = {
          0: '键盘密码',
          // Keypad（示例，中文注释）
          1: 'IC卡',
          // IC Card（示例，中文注释）
          2: '指纹/人脸',
          // Fingerprint/Face（示例，中文注释）
          3: '遥控器',
          // Remote（示例，中文注释）
          4: '门磁',
          // Door Sensor（示例，中文注释）
          5: '门铃',
          // Doorbell（示例，中文注释）
          6: '网关',
          // Gateway（示例，中文注释）
          7: 'NB-IoT',
          // NB-IoT（示例，中文注释）
          8: 'WiFi',
          // WiFi（示例，中文注释）
          9: '常开模式',
          // Passage Mode（示例，中文注释）
          10: '自动上锁' // Auto Lock（示例，中文注释）
        };
        // 将十六进制转为二进制字符串（中文注释）
        var bin = BigInt('0x' + fv).toString(2); // 二进制（中文注释）
        var bits = bin.split('').reverse(); // 低位在前（中文注释）
        var tags = [];
        for (var i = 0; i < bits.length; i++) {
          if (bits[i] === '1' && FEATURE_MAP[i]) tags.push(FEATURE_MAP[i]); // 命中位（中文注释）
        }
        // 结合其他字段进行补充与兜底（中文注释）
        if (item && item.keyboardPwdVersion > 0 && !tags.includes('键盘密码')) tags.push('键盘密码');
        if (item && item.wirelessKeypadFeatureValue && item.wirelessKeypadFeatureValue !== '0' && !tags.includes('键盘密码')) tags.push('键盘密码');
        if (item && item.hasGateway === 1 && !tags.includes('网关')) tags.push('网关');
        return tags.length ? tags.join(',') : '-';
      } catch (e) {
        return '-';
      }
    },
    // 打开操作记录弹窗（中文注释）
    openRecords: function openRecords(item) {
      var _this4 = this;
      if (!this.canViewRecords) {
        uni.showToast({
          title: '无权查看操作记录',
          icon: 'none'
        });
        return;
      } // 权限校验（中文注释）
      var id = item && item.lockId;
      if (!id) {
        uni.showToast({
          title: '缺少lockId',
          icon: 'none'
        });
        return;
      }
      this.lockRecordsParams = {
        lockId: id
      };
      this.showLockRecordsModal = true;
      this.$nextTick(function () {
        try {
          _this4.$refs.lockRecordsPopup && _this4.$refs.lockRecordsPopup.open();
        } catch (e) {}
      });
    },
    // 关闭操作记录弹窗（中文注释）
    closeLockRecordsModal: function closeLockRecordsModal() {
      this.showLockRecordsModal = false;
      try {
        this.$refs.lockRecordsPopup && this.$refs.lockRecordsPopup.close();
      } catch (e) {}
    },
    // 打开密码管理弹窗（中文注释）
    openPasswords: function openPasswords(item) {
      var _this5 = this;
      if (!this.canManagePassword) {
        uni.showToast({
          title: '无权管理密码',
          icon: 'none'
        });
        return;
      } // 权限校验（中文注释）
      var id = item && item.lockId;
      if (!id) {
        uni.showToast({
          title: '缺少lockId',
          icon: 'none'
        });
        return;
      }
      this.lockPasswordsParams = {
        lockId: id,
        lockData: item.lockData || ''
      };
      this.showLockPasswordsModal = true;
      this.$nextTick(function () {
        try {
          _this5.$refs.lockPasswordsPopup && _this5.$refs.lockPasswordsPopup.open();
        } catch (e) {}
      });
    },
    // 关闭密码管理弹窗（中文注释）
    closeLockPasswordsModal: function closeLockPasswordsModal() {
      this.showLockPasswordsModal = false;
      try {
        this.$refs.lockPasswordsPopup && this.$refs.lockPasswordsPopup.close();
      } catch (e) {}
    },
    // 时间格式化（中文注释）
    fmt: function fmt(ts) {
      if (!ts) return '';
      var d = new Date(ts);
      var p = function p(n) {
        return ('' + n).padStart(2, '0');
      };
      return "".concat(d.getFullYear(), "-").concat(p(d.getMonth() + 1), "-").concat(p(d.getDate()), " ").concat(p(d.getHours()), ":").concat(p(d.getMinutes()), ":").concat(p(d.getSeconds()));
    },
    // 加载锁列表（中文注释）
    loadList: function loadList() {
      var _this6 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee5() {
        var res, r, msg;
        return _regenerator.default.wrap(function _callee5$(_context5) {
          while (1) {
            switch (_context5.prev = _context5.next) {
              case 0:
                try {
                  console.log('[locks][loadList] enter, canViewLocks=', _this6.canViewLocks);
                } catch (e) {}
                // 开始加载：显示转圈并标记状态（中文注释）
                _this6.loading = true;
                try {
                  uni.showLoading({
                    title: '读取中...',
                    mask: true
                  });
                } catch (e) {}
                if (_this6.canViewLocks) {
                  _context5.next = 9;
                  break;
                }
                // 无查看权限：清空并弹窗确认（中文注释）
                _this6.list = [];
                try {
                  uni.showModal({
                    title: '无访问权限',
                    // 标题（中文注释）
                    content: '无权查看门锁列表',
                    // 描述（中文注释）
                    showCancel: false,
                    // 不显示取消按钮（中文注释）
                    confirmText: '知道了' // 确认按钮文案（中文注释）
                  });
                } catch (_) {}
                // 结束加载：隐藏转圈（中文注释）
                _this6.loading = false;
                try {
                  uni.hideLoading();
                } catch (e) {}
                return _context5.abrupt("return");
              case 9:
                _context5.prev = 9;
                _context5.next = 12;
                return uniCloud.callFunction({
                  // 调用云函数（中文注释）
                  name: 'ttlock-manager',
                  // 云函数名（中文注释）
                  data: {
                    action: 'list',
                    data: {
                      // 动作与参数（中文注释）
                      pageNo: _this6.pageNo,
                      // 当前页码（中文注释）
                      pageSize: _this6.pageSize,
                      // 每页数量（中文注释）
                      groupId: _this6.query.groupId,
                      // 分组ID（中文注释）
                      lockAlias: _this6.query.lockAlias,
                      // 锁别名（中文注释）
                      hotel_id: _this6.hotelId // 新增：按酒店读取配置与token（中文注释）
                    }
                  }
                });
              case 12:
                res = _context5.sent;
                r = res.result || {}; // 读取返回（中文注释）
                if (!(r.code === 0 && r.data)) {
                  _context5.next = 35;
                  break;
                }
                // 成功判断（中文注释）
                _this6.list = r.data.list || []; // 填充列表（中文注释）
                _this6.pageNo = r.data.pageNo || 1; // 更新页码（中文注释）
                _this6.pageSize = r.data.pageSize || _this6.pageSize; // 更新每页数量（中文注释）
                _this6.pages = r.data.pages || 1; // 更新总页数（中文注释）
                _this6.total = r.data.total || 0; // 更新总条数（中文注释）

                // 加载房间列表和绑定关系（中文注释）
                if (!_this6.hotelId) {
                  _context5.next = 25;
                  break;
                }
                _context5.next = 23;
                return _this6.loadRoomList();
              case 23:
                _context5.next = 25;
                return _this6.loadLockBindings();
              case 25:
                _context5.prev = 25;
                _context5.next = 28;
                return _this6.$nextTick();
              case 28:
                _context5.next = 32;
                break;
              case 30:
                _context5.prev = 30;
                _context5.t0 = _context5["catch"](25);
              case 32:
                try {
                  uni.hideLoading();
                } catch (e) {}
                _context5.next = 37;
                break;
              case 35:
                // 若因未配置导致失败，给出明确提示（中文注释）
                msg = r && r.message ? String(r.message) : '';
                if (/clientId\/clientSecret not configured/i.test(msg) || /username\/password required/i.test(msg)) {
                  uni.showModal({
                    title: '系统未配置',
                    content: '暂未绑定通通锁相关接口，请联系系统管理员，13318972585（微信同号）。',
                    showCancel: false
                  });
                } else {
                  uni.showToast({
                    title: r.message || '加载失败',
                    icon: 'none'
                  }); // 失败提示（中文注释）
                }
              case 37:
                _context5.next = 43;
                break;
              case 39:
                _context5.prev = 39;
                _context5.t1 = _context5["catch"](9);
                console.error('loadList error:', _context5.t1); // 控制台错误（中文注释）
                uni.showToast({
                  title: '网络错误',
                  icon: 'none'
                }); // 网络错误提示（中文注释）
              case 43:
                _context5.prev = 43;
                // 结束加载：关闭转圈并复位标志（中文注释）
                _this6.loading = false;
                try {
                  uni.hideLoading();
                } catch (e) {}
                return _context5.finish(43);
              case 47:
              case "end":
                return _context5.stop();
            }
          }
        }, _callee5, null, [[9, 39, 43, 47], [25, 30]]);
      }))();
    },
    // 上一页（中文注释）
    prev: function prev() {
      if (this.pageNo > 1) {
        this.pageNo--;
        this.loadList();
      }
    },
    // 下一页（中文注释）
    next: function next() {
      if (this.pageNo < this.pages) {
        this.pageNo++;
        this.loadList();
      }
    },
    // 打开配置弹窗（中文注释）
    goConfig: function goConfig(item) {
      var _this7 = this;
      if (!this.canConfig) {
        uni.showToast({
          title: '无权配置门锁',
          icon: 'none'
        });
        return;
      } // 权限校验（中文注释）
      this.lockDetailParams = {
        lockId: item.lockId
      }; // 赋值锁ID（中文注释）
      this.showLockDetailModal = true; // 显示弹窗（中文注释）
      this.$nextTick(function () {
        try {
          _this7.$refs.lockDetailPopup && _this7.$refs.lockDetailPopup.open();
        } catch (e) {}
      }); // 打开弹窗（中文注释）
    },
    // 关闭配置弹窗（中文注释）
    closeLockDetailModal: function closeLockDetailModal() {
      this.showLockDetailModal = false;
      try {
        this.$refs.lockDetailPopup && this.$refs.lockDetailPopup.close();
      } catch (e) {}
    },
    // 保存成功回调：关闭弹窗并刷新锁列表（中文注释）
    onLockSaved: function onLockSaved() {
      var _this8 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee6() {
        return _regenerator.default.wrap(function _callee6$(_context6) {
          while (1) {
            switch (_context6.prev = _context6.next) {
              case 0:
                _this8.closeLockDetailModal();
                _context6.prev = 1;
                _context6.next = 4;
                return _this8.loadList();
              case 4:
                _context6.next = 8;
                break;
              case 6:
                _context6.prev = 6;
                _context6.t0 = _context6["catch"](1);
              case 8:
                uni.showToast({
                  title: '已保存并刷新',
                  icon: 'success'
                });
              case 9:
              case "end":
                return _context6.stop();
            }
          }
        }, _callee6, null, [[1, 6]]);
      }))();
    },
    // ========== 房间绑定相关方法 ==========（中文注释）
    // 初始化酒店ID（从本地存储获取）（中文注释）
    initHotelId: function initHotelId() {
      try {
        // 从 fangtai_hotel 获取酒店信息（中文注释）
        var hotelData = uni.getStorageSync('fangtai_hotel');
        if (hotelData) {
          // 数据可能是字符串或对象（中文注释）
          var hotel = typeof hotelData === 'string' ? JSON.parse(hotelData) : hotelData;
          if (hotel && hotel.hotel_id) {
            this.hotelId = hotel.hotel_id;
          } else {
            console.error('❌ 酒店数据格式错误，缺少 hotel_id');
            this.showNoHotelError();
          }
        } else {
          console.error('❌ 未找到 fangtai_hotel，请先登录');
          this.showNoHotelError();
        }
      } catch (e) {
        console.error('❌ 获取酒店ID异常:', e);
        this.showNoHotelError();
      }
    },
    // 显示无酒店信息错误（中文注释）
    showNoHotelError: function showNoHotelError() {
      uni.showToast({
        title: '未找到酒店信息，请先登录',
        icon: 'none',
        duration: 3000
      });
    },
    // 加载房间列表（按房型分组）（中文注释）
    loadRoomList: function loadRoomList() {
      var _this9 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee7() {
        var res, r;
        return _regenerator.default.wrap(function _callee7$(_context7) {
          while (1) {
            switch (_context7.prev = _context7.next) {
              case 0:
                if (_this9.hotelId) {
                  _context7.next = 3;
                  break;
                }
                uni.showToast({
                  title: '未获取到酒店ID',
                  icon: 'none'
                });
                return _context7.abrupt("return");
              case 3:
                _context7.prev = 3;
                _context7.next = 6;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'get_room_list',
                    data: {
                      hotel_id: _this9.hotelId
                    }
                  }
                });
              case 6:
                res = _context7.sent;
                r = res.result || {};
                if (r.code === 0 && r.data) {
                  _this9.roomGroups = r.data.groups || [];
                } else {
                  console.error('❌ 加载房间列表失败');
                  console.error('错误码:', r.code);
                  console.error('错误信息:', r.message);
                  uni.showToast({
                    title: r.message || '加载房间列表失败',
                    icon: 'none',
                    duration: 3000
                  });
                }
                _context7.next = 15;
                break;
              case 11:
                _context7.prev = 11;
                _context7.t0 = _context7["catch"](3);
                console.error('❌ loadRoomList 异常:', _context7.t0);
                uni.showToast({
                  title: '加载房间列表异常:' + _context7.t0.message,
                  icon: 'none',
                  duration: 3000
                });
              case 15:
              case "end":
                return _context7.stop();
            }
          }
        }, _callee7, null, [[3, 11]]);
      }))();
    },
    // 加载所有锁的绑定关系（中文注释）
    loadLockBindings: function loadLockBindings() {
      var _this10 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee8() {
        var bindingsMap, _iterator, _step, lock, res, r;
        return _regenerator.default.wrap(function _callee8$(_context8) {
          while (1) {
            switch (_context8.prev = _context8.next) {
              case 0:
                if (!(!_this10.hotelId || !_this10.list || _this10.list.length === 0)) {
                  _context8.next = 2;
                  break;
                }
                return _context8.abrupt("return");
              case 2:
                bindingsMap = {};
                _iterator = _createForOfIteratorHelper(_this10.list);
                _context8.prev = 4;
                _iterator.s();
              case 6:
                if ((_step = _iterator.n()).done) {
                  _context8.next = 21;
                  break;
                }
                lock = _step.value;
                _context8.prev = 8;
                _context8.next = 11;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'get_lock_binding',
                    data: {
                      lock_id: lock.lockId,
                      hotel_id: _this10.hotelId,
                      lock_brand: _this10.LOCK_BRAND
                    }
                  }
                });
              case 11:
                res = _context8.sent;
                r = res.result || {};
                if (r.code === 0 && r.data && r.data.binding) {
                  bindingsMap[lock.lockId] = r.data.binding.room_id;
                }
                _context8.next = 19;
                break;
              case 16:
                _context8.prev = 16;
                _context8.t0 = _context8["catch"](8);
                console.error('查询锁绑定失败:', lock.lockId, _context8.t0);
              case 19:
                _context8.next = 6;
                break;
              case 21:
                _context8.next = 26;
                break;
              case 23:
                _context8.prev = 23;
                _context8.t1 = _context8["catch"](4);
                _iterator.e(_context8.t1);
              case 26:
                _context8.prev = 26;
                _iterator.f();
                return _context8.finish(26);
              case 29:
                _this10.lockBindings = bindingsMap;
              case 30:
              case "end":
                return _context8.stop();
            }
          }
        }, _callee8, null, [[4, 23, 26, 29], [8, 16]]);
      }))();
    },
    // 获取锁当前绑定的房间ID（中文注释）
    getLockRoomId: function getLockRoomId(lockId) {
      return this.lockBindings[lockId] || '';
    },
    // 获取房间显示名称（中文注释）
    getRoomDisplayName: function getRoomDisplayName(room) {
      if (!room) return '';
      if (room.is_bound) {
        return "".concat(room.room_number, "(").concat(room.lock_brand, ")");
      }
      return room.room_number;
    },
    // 处理下拉框变化事件（中文注释）
    handleRoomSelectChange: function handleRoomSelectChange(e, lockItem) {
      // 尝试多种方式获取值（中文注释）
      var newRoomId = '';

      // 方式1: 从事件对象获取（中文注释）
      if (e.target && e.target.value !== undefined && e.target.value !== '') {
        newRoomId = e.target.value;
      } else if (e.detail && e.detail.value !== undefined && e.detail.value !== '') {
        newRoomId = e.detail.value;
      } else if (e.currentTarget && e.currentTarget.value !== undefined && e.currentTarget.value !== '') {
        newRoomId = e.currentTarget.value;
      } else if (e.mp && e.mp.detail && e.mp.detail.value !== undefined && e.mp.detail.value !== '') {
        newRoomId = e.mp.detail.value;
      } else {
        // 方式2: 直接从 DOM 元素获取（兜底方案）（中文注释）
        if (e.target) {
          var selectEl = e.target;
          if (selectEl.tagName === 'SELECT') {
            newRoomId = selectEl.value || '';
          } else if (selectEl.selectedIndex !== undefined) {
            var options = selectEl.options || [];
            var selected = options[selectEl.selectedIndex];
            newRoomId = selected ? selected.value : '';
          }
        }

        // 方式3: 通过 lockId 查找对应的 select 元素（最后的兜底）（中文注释）
        if (!newRoomId && lockItem && lockItem.lockId) {
          var selector = "select[data-lock-id=\"".concat(lockItem.lockId, "\"]");
          var _selectEl = document.querySelector(selector);
          if (_selectEl) {
            newRoomId = _selectEl.value || '';
          }
        }
      }
      // 调用处理方法（中文注释）
      this.onRoomChange(lockItem, newRoomId);
    },
    // 处理房间选择变化（中文注释）
    onRoomChange: function onRoomChange(lockItem, newRoomId) {
      var _this11 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee9() {
        var lockId, lockAlias, currentRoomId, confirmed, selectedRoom, selectedRoomGroup, _iterator2, _step2, _group, currentRoom, currentRoomGroup, _iterator3, _step3, group, _confirmed, _confirmed2;
        return _regenerator.default.wrap(function _callee9$(_context9) {
          while (1) {
            switch (_context9.prev = _context9.next) {
              case 0:
                lockId = lockItem.lockId;
                lockAlias = lockItem.lockAlias || "\u9501".concat(lockId);
                currentRoomId = _this11.getLockRoomId(lockId); // 如果选择的是"未绑定"（中文注释）
                if (!(newRoomId === '' || newRoomId === null || newRoomId === undefined)) {
                  _context9.next = 20;
                  break;
                }
                if (_this11.canUnbind) {
                  _context9.next = 8;
                  break;
                }
                uni.showToast({
                  title: '无权解绑房间',
                  icon: 'none'
                });
                _this11.$forceUpdate();
                return _context9.abrupt("return");
              case 8:
                if (currentRoomId) {
                  _context9.next = 11;
                  break;
                }
                uni.showToast({
                  title: '该锁未绑定房间',
                  icon: 'none'
                });
                return _context9.abrupt("return");
              case 11:
                _context9.next = 13;
                return new Promise(function (resolve) {
                  uni.showModal({
                    title: '确认解绑',
                    content: "\u786E\u5B9A\u8981\u89E3\u9664\u9501\"".concat(lockAlias, "\"\u7684\u623F\u95F4\u7ED1\u5B9A\u5417\uFF1F"),
                    success: function success(res) {
                      resolve(res.confirm);
                    }
                  });
                });
              case 13:
                confirmed = _context9.sent;
                if (confirmed) {
                  _context9.next = 17;
                  break;
                }
                // 用户取消，恢复原值（中文注释）
                _this11.$forceUpdate();
                return _context9.abrupt("return");
              case 17:
                _context9.next = 19;
                return _this11.unbindLock(lockId, lockAlias);
              case 19:
                return _context9.abrupt("return");
              case 20:
                if (!(currentRoomId === newRoomId)) {
                  _context9.next = 23;
                  break;
                }
                uni.showToast({
                  title: '已绑定到该房间',
                  icon: 'none'
                });
                return _context9.abrupt("return");
              case 23:
                // 查找新房间信息（中文注释）
                selectedRoom = null;
                selectedRoomGroup = null;
                _iterator2 = _createForOfIteratorHelper(_this11.roomGroups);
                _context9.prev = 26;
                _iterator2.s();
              case 28:
                if ((_step2 = _iterator2.n()).done) {
                  _context9.next = 36;
                  break;
                }
                _group = _step2.value;
                selectedRoom = _group.rooms.find(function (r) {
                  return r.room_id === newRoomId;
                });
                if (!selectedRoom) {
                  _context9.next = 34;
                  break;
                }
                selectedRoomGroup = _group;
                return _context9.abrupt("break", 36);
              case 34:
                _context9.next = 28;
                break;
              case 36:
                _context9.next = 41;
                break;
              case 38:
                _context9.prev = 38;
                _context9.t0 = _context9["catch"](26);
                _iterator2.e(_context9.t0);
              case 41:
                _context9.prev = 41;
                _iterator2.f();
                return _context9.finish(41);
              case 44:
                if (!(!selectedRoom || !selectedRoomGroup)) {
                  _context9.next = 48;
                  break;
                }
                console.error('新房间信息未找到，newRoomId:', newRoomId);
                uni.showToast({
                  title: '房间信息未找到',
                  icon: 'none',
                  duration: 3000
                });
                return _context9.abrupt("return");
              case 48:
                if (!currentRoomId) {
                  _context9.next = 90;
                  break;
                }
                if (!(!_this11.canUnbind || !_this11.canBind)) {
                  _context9.next = 53;
                  break;
                }
                uni.showToast({
                  title: '无权切换绑定',
                  icon: 'none'
                });
                _this11.$forceUpdate();
                return _context9.abrupt("return");
              case 53:
                // 同时需要解绑与绑定权限（中文注释）
                // 查找原房间信息（中文注释）
                currentRoom = null;
                currentRoomGroup = null;
                _iterator3 = _createForOfIteratorHelper(_this11.roomGroups);
                _context9.prev = 56;
                _iterator3.s();
              case 58:
                if ((_step3 = _iterator3.n()).done) {
                  _context9.next = 66;
                  break;
                }
                group = _step3.value;
                currentRoom = group.rooms.find(function (r) {
                  return r.room_id === currentRoomId;
                });
                if (!currentRoom) {
                  _context9.next = 64;
                  break;
                }
                currentRoomGroup = group;
                return _context9.abrupt("break", 66);
              case 64:
                _context9.next = 58;
                break;
              case 66:
                _context9.next = 71;
                break;
              case 68:
                _context9.prev = 68;
                _context9.t1 = _context9["catch"](56);
                _iterator3.e(_context9.t1);
              case 71:
                _context9.prev = 71;
                _iterator3.f();
                return _context9.finish(71);
              case 74:
                if (!(!currentRoom || !currentRoomGroup)) {
                  _context9.next = 78;
                  break;
                }
                console.error('原房间信息未找到，currentRoomId:', currentRoomId);
                uni.showToast({
                  title: '原房间信息未找到',
                  icon: 'none',
                  duration: 3000
                });
                return _context9.abrupt("return");
              case 78:
                _context9.next = 80;
                return new Promise(function (resolve) {
                  uni.showModal({
                    title: '确认切换绑定',
                    content: "\u786E\u5B9A\u8981\u5C06\u9501\"".concat(lockAlias, "\"\u4ECE\"").concat(currentRoom.room_number, "\u3010").concat(currentRoomGroup.spec_name, "\u3011\"\u5207\u6362\u5230\"").concat(selectedRoom.room_number, "\u3010").concat(selectedRoomGroup.spec_name, "\u3011\"\u5417\uFF1F"),
                    success: function success(res) {
                      resolve(res.confirm);
                    }
                  });
                });
              case 80:
                _confirmed = _context9.sent;
                if (_confirmed) {
                  _context9.next = 84;
                  break;
                }
                // 用户取消，恢复原值（中文注释）
                _this11.$forceUpdate();
                return _context9.abrupt("return");
              case 84:
                _context9.next = 86;
                return _this11.unbindLock(lockId, lockAlias);
              case 86:
                _context9.next = 88;
                return _this11.bindLock(lockId, lockAlias, newRoomId, selectedRoom.room_number);
              case 88:
                _context9.next = 102;
                break;
              case 90:
                if (_this11.canBind) {
                  _context9.next = 94;
                  break;
                }
                uni.showToast({
                  title: '无权绑定房间',
                  icon: 'none'
                });
                _this11.$forceUpdate();
                return _context9.abrupt("return");
              case 94:
                _context9.next = 96;
                return new Promise(function (resolve) {
                  uni.showModal({
                    title: '确认绑定',
                    content: "\u786E\u5B9A\u8981\u5C06\u9501\"".concat(lockAlias, "\"\u7ED1\u5B9A\u5230\u623F\u95F4\"").concat(selectedRoom.room_number, "\u3010").concat(selectedRoomGroup.spec_name, "\u3011\"\u5417\uFF1F"),
                    success: function success(res) {
                      resolve(res.confirm);
                    }
                  });
                });
              case 96:
                _confirmed2 = _context9.sent;
                if (_confirmed2) {
                  _context9.next = 100;
                  break;
                }
                // 用户取消，恢复原值（中文注释）
                _this11.$forceUpdate();
                return _context9.abrupt("return");
              case 100:
                _context9.next = 102;
                return _this11.bindLock(lockId, lockAlias, newRoomId, selectedRoom.room_number);
              case 102:
              case "end":
                return _context9.stop();
            }
          }
        }, _callee9, null, [[26, 38, 41, 44], [56, 68, 71, 74]]);
      }))();
    },
    // 绑定锁到房间（中文注释）
    bindLock: function bindLock(lockId, lockAlias, roomId, roomNumber) {
      var _this12 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee10() {
        var operaterInfo, operaterId, res, r;
        return _regenerator.default.wrap(function _callee10$(_context10) {
          while (1) {
            switch (_context10.prev = _context10.next) {
              case 0:
                _context10.prev = 0;
                // 获取操作员信息（中文注释）
                operaterInfo = uni.getStorageSync('fangtai_operater') || {}; // 从本地存储读取操作员信息（中文注释）
                operaterId = operaterInfo.operater_id || ''; // 获取操作员ID（中文注释）
                uni.showLoading({
                  title: '绑定中...'
                });
                _context10.next = 6;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'bind_room',
                    data: {
                      lock_id: lockId,
                      lock_name: lockAlias,
                      hotel_id: _this12.hotelId,
                      room_id: roomId,
                      lock_brand: _this12.LOCK_BRAND,
                      operater_id: operaterId // 传递操作员ID（中文注释）
                    }
                  }
                });
              case 6:
                res = _context10.sent;
                uni.hideLoading();
                r = res.result || {};
                if (!(r.code === 0)) {
                  _context10.next = 16;
                  break;
                }
                // 更新本地绑定映射（中文注释）
                _this12.lockBindings = _objectSpread(_objectSpread({}, _this12.lockBindings), {}, (0, _defineProperty2.default)({}, lockId, roomId));
                uni.showToast({
                  title: "\u6210\u529F\u7ED1\u5B9A\u5230\u623F\u95F4".concat(roomNumber),
                  icon: 'success',
                  duration: 2000
                });

                // 重新加载房间列表（更新可用状态）（中文注释）
                _context10.next = 14;
                return _this12.loadRoomList();
              case 14:
                _context10.next = 21;
                break;
              case 16:
                console.error('❌ 绑定失败');
                console.error('错误码:', r.code);
                console.error('错误信息:', r.message);
                console.error('详细数据:', r.data);
                uni.showToast({
                  title: r.message || '绑定失败',
                  icon: 'none',
                  duration: 3000
                });
              case 21:
                _context10.next = 29;
                break;
              case 23:
                _context10.prev = 23;
                _context10.t0 = _context10["catch"](0);
                uni.hideLoading();
                console.error('❌ bindLock 异常:', _context10.t0);
                console.error('异常详情:', _context10.t0.message, _context10.t0.stack);
                uni.showToast({
                  title: '绑定失败: ' + _context10.t0.message,
                  icon: 'none',
                  duration: 3000
                });
              case 29:
              case "end":
                return _context10.stop();
            }
          }
        }, _callee10, null, [[0, 23]]);
      }))();
    },
    // 解绑锁（中文注释）
    unbindLock: function unbindLock(lockId, lockAlias) {
      var _this13 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee11() {
        var operaterInfo, operaterId, res, r, newBindings;
        return _regenerator.default.wrap(function _callee11$(_context11) {
          while (1) {
            switch (_context11.prev = _context11.next) {
              case 0:
                _context11.prev = 0;
                // 获取操作员信息（中文注释）
                operaterInfo = uni.getStorageSync('fangtai_operater') || {}; // 从本地存储读取操作员信息（中文注释）
                operaterId = operaterInfo.operater_id || ''; // 获取操作员ID（中文注释）
                uni.showLoading({
                  title: '解绑中...'
                });
                _context11.next = 6;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'unbind_room',
                    data: {
                      lock_id: lockId,
                      hotel_id: _this13.hotelId,
                      lock_brand: _this13.LOCK_BRAND,
                      operater_id: operaterId // 传递操作员ID（中文注释）
                    }
                  }
                });
              case 6:
                res = _context11.sent;
                uni.hideLoading();
                r = res.result || {};
                if (!(r.code === 0)) {
                  _context11.next = 18;
                  break;
                }
                // 更新本地绑定映射（中文注释）
                newBindings = _objectSpread({}, _this13.lockBindings);
                delete newBindings[lockId];
                _this13.lockBindings = newBindings;
                uni.showToast({
                  title: "\u5DF2\u89E3\u9664\u9501\"".concat(lockAlias, "\"\u7684\u7ED1\u5B9A"),
                  icon: 'success',
                  duration: 2000
                });

                // 重新加载房间列表（更新可用状态）（中文注释）
                _context11.next = 16;
                return _this13.loadRoomList();
              case 16:
                _context11.next = 22;
                break;
              case 18:
                console.error('❌ 解绑失败');
                console.error('错误码:', r.code);
                console.error('错误信息:', r.message);
                uni.showToast({
                  title: r.message || '解绑失败',
                  icon: 'none',
                  duration: 3000
                });
              case 22:
                _context11.next = 30;
                break;
              case 24:
                _context11.prev = 24;
                _context11.t0 = _context11["catch"](0);
                uni.hideLoading();
                console.error('❌ unbindLock 异常:', _context11.t0);
                console.error('异常详情:', _context11.t0.message, _context11.t0.stack);
                uni.showToast({
                  title: '解绑失败: ' + _context11.t0.message,
                  icon: 'none',
                  duration: 3000
                });
              case 30:
              case "end":
                return _context11.stop();
            }
          }
        }, _callee11, null, [[0, 24]]);
      }))();
    },
    // ========== 左侧菜单导航方法 ==========（中文注释）
    // 导航到通通锁页面（当前页面，刷新）（中文注释）
    goTtLocks: function goTtLocks() {
      // 当前已经在通通锁页面，可以选择刷新（中文注释）
      this.pageNo = 1;
      this.loadList();
    },
    // ========== 复制功能 ==========（中文注释）
    // 复制文本到剪贴板（中文注释）
    copyText: function copyText(text) {
      if (!text || text === '-' || text === '') {
        uni.showToast({
          title: '无内容可复制',
          icon: 'none',
          duration: 1500
        });
        return;
      }

      // H5环境使用 Clipboard API（中文注释）

      // 小程序和APP环境使用uni API（中文注释）

      uni.setClipboardData({
        data: String(text),
        success: function success() {
          uni.showToast({
            title: '复制成功',
            icon: 'success',
            duration: 1500
          });
        },
        fail: function fail() {
          uni.showToast({
            title: '复制失败',
            icon: 'none',
            duration: 1500
          });
        }
      });
    },
    // 降级复制方案（中文注释）
    copyTextFallback: function copyTextFallback(text) {
      try {
        var textarea = document.createElement('textarea');
        textarea.value = String(text);
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        var success = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (success) {
          uni.showToast({
            title: '复制成功',
            icon: 'success',
            duration: 1500
          });
        } else {
          uni.showToast({
            title: '复制失败',
            icon: 'none',
            duration: 1500
          });
        }
      } catch (e) {
        uni.showToast({
          title: '复制失败',
          icon: 'none',
          duration: 1500
        });
      }
    }
  }
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"]))

/***/ }),

/***/ 544:
/*!******************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue ***!
  \******************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./tt_lock_detail.vue?vue&type=template&id=dc837d34&scoped=true& */ 545);
/* harmony import */ var _tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./tt_lock_detail.vue?vue&type=script&lang=js& */ 547);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./tt_lock_detail.vue?vue&type=style&index=0&id=dc837d34&scoped=true&lang=css& */ 549);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"],
  _tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  "dc837d34",
  null,
  false,
  _tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/fangtai/tt_lock_detail.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 545:
/*!*************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue?vue&type=template&id=dc837d34&scoped=true& ***!
  \*************************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./tt_lock_detail.vue?vue&type=template&id=dc837d34&scoped=true& */ 546);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_template_id_dc837d34_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 546:
/*!*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue?vue&type=template&id=dc837d34&scoped=true& ***!
  \*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
  var m0 = _vm.fmt(_vm.detail.bindDate || _vm.detail.date)
  if (!_vm._isMounted) {
    _vm.e0 = function (e) {
      return _vm.onToggle(2, e)
    }
    _vm.e1 = function (e) {
      return _vm.onToggle(3, e)
    }
    _vm.e2 = function (e) {
      return _vm.onToggle(4, e)
    }
    _vm.e3 = function (e) {
      return _vm.onToggle(6, e)
    }
    _vm.e4 = function (e) {
      return _vm.onToggle(12, e)
    }
    _vm.e5 = function (e) {
      return _vm.onToggle(5, e)
    }
    _vm.e6 = function (e) {
      return _vm.onToggle(10, e)
    }
  }
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        m0: m0,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 547:
/*!*******************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue?vue&type=script&lang=js& ***!
  \*******************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./tt_lock_detail.vue?vue&type=script&lang=js& */ 548);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 548:
/*!**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue?vue&type=script&lang=js& ***!
  \**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
var _asyncToGenerator2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/asyncToGenerator */ 31));
var _defineProperty2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/defineProperty */ 11));
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { (0, _defineProperty2.default)(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
var FangtaiNavHeader = function FangtaiNavHeader() {
  Promise.all(/*! require.ensure | pages/fangtai/components/FangtaiNavHeader */[__webpack_require__.e("common/vendor"), __webpack_require__.e("pages/fangtai/components/FangtaiNavHeader")]).then((function () {
    return resolve(__webpack_require__(/*! ./components/FangtaiNavHeader.vue */ 862));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var _default = {
  components: {
    FangtaiNavHeader: FangtaiNavHeader
  },
  data: function data() {
    return (0, _defineProperty2.default)({
      lockId: '',
      // 当前锁ID（中文注释）
      hotelId: '',
      // 酒店ID（中文注释）
      operaterId: '',
      // 操作员ID（中文注释）
      detail: {},
      // 锁详情（中文注释）
      original: {},
      // 原始配置（中文注释）
      settings: {
        2: 0,
        3: 0,
        4: 0,
        5: 0,
        6: 0,
        7: 1,
        8: 3,
        9: 0,
        10: 0,
        11: 0,
        12: 0
      },
      // 可编辑值（中文注释）
      doorOptions: ['1-左开门', '2-右开门'],
      doorIndex: 0,
      volumeOptions: ['0', '1', '2', '3', '4', '5'],
      volumeIndex: 3,
      saving: false,
      hasGateway: false,
      // 是否有网关（中文注释）
      lockAliasEdit: '',
      // 可编辑锁名称（中文注释）
      originalAlias: '',
      // 原始锁名称（中文注释）
      adminPasscodeEdit: '',
      // 待设置的管理员开锁密码（中文注释）
      autoLockTouched: false
    }, "hotelId", '');
  },
  props: {
    isModal: {
      type: Boolean,
      default: false
    },
    lockIdProp: {
      type: [Number, String],
      default: ''
    }
  },
  created: function created() {
    // 获取操作员ID（中文注释）
    try {
      var operaterInfo = uni.getStorageSync('fangtai_operater') || {}; // 从本地存储读取操作员信息（中文注释）
      this.operaterId = operaterInfo.operater_id || ''; // 保存操作员ID（中文注释）
    } catch (e) {
      console.error('读取操作员信息失败:', e); // 错误日志（中文注释）
    }

    // 弹窗子组件初次挂载：若父级已传入 lockIdProp，则立即加载详情（中文注释）
    if (this.lockIdProp) {
      this.lockId = Number(this.lockIdProp);
      this.initHotelId(); // 初始化酒店ID（中文注释）
      this.loadDetail();
    }
  },
  onLoad: function onLoad(query) {
    var _this = this;
    return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
      var _require, guardAction, ok, qid;
      return _regenerator.default.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.prev = 0;
              _require = __webpack_require__(/*! @/utils/permission.js */ 442), guardAction = _require.guardAction;
              console.log('[tt_lock_detail] onLoad guardAction locks_config');
              _context.next = 5;
              return guardAction('locks_config');
            case 5:
              ok = _context.sent;
              if (ok) {
                _context.next = 8;
                break;
              }
              return _context.abrupt("return");
            case 8:
              _context.next = 13;
              break;
            case 10:
              _context.prev = 10;
              _context.t0 = _context["catch"](0);
              console.warn('[tt_lock_detail] guardAction error:', _context.t0);
            case 13:
              qid = query && query.lockId ? Number(query.lockId) : '';
              _this.lockId = qid || _this.lockIdProp || '';
              _this.initHotelId(); // 初始化酒店ID（中文注释）
              _this.loadDetail();
            case 17:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, null, [[0, 10]]);
    }))();
  },
  watch: {
    // 作为弹窗子组件时，依赖父组件传入的 lockIdProp（中文注释）
    lockIdProp: function lockIdProp(newVal) {
      if (newVal && String(newVal) !== String(this.lockId)) {
        this.lockId = Number(newVal);
        this.loadDetail();
      }
    }
  },
  methods: {
    // 初始化酒店ID：从本地缓存 fangtai_hotel 获取（中文注释）
    initHotelId: function initHotelId() {
      try {
        // 开始异常捕获（中文注释）
        var hotelData = uni.getStorageSync('fangtai_hotel'); // 读取缓存（中文注释）
        var hotel = typeof hotelData === 'string' ? JSON.parse(hotelData) : hotelData; // 兼容字符串（中文注释）
        this.hotelId = hotel && hotel.hotel_id ? hotel.hotel_id : ''; // 赋值酒店ID（中文注释）
      } catch (e) {
        // 捕获异常（中文注释）
        this.hotelId = ''; // 兜底为空（中文注释）
      }
    },
    // 调试输出（仅在 debugMode 开启时打印）（中文注释）
    logDebug: function logDebug(label, payload) {
      try {
        var enable = true; // 本地开发默认开启；上线可改为 false 或基于环境变量（中文注释）
        if (!enable) return;
        // 将对象安全序列化（中文注释）
        var safe = function safe(v) {
          try {
            return typeof v === 'string' ? v : JSON.stringify(v);
          } catch (_) {
            return String(v);
          }
        };
        console.log("[tt_lock_detail][debug] ".concat(label, ":"), payload && payload.result ? {
          result: payload.result,
          raw: safe(payload)
        } : payload);
      } catch (_) {}
    },
    fmt: function fmt(ts) {
      if (!ts) return '';
      var d = new Date(ts);
      var p = function p(n) {
        return ('' + n).padStart(2, '0');
      };
      return "".concat(d.getFullYear(), "-").concat(p(d.getMonth() + 1), "-").concat(p(d.getDate()), " ").concat(p(d.getHours()), ":").concat(p(d.getMinutes()), ":").concat(p(d.getSeconds()));
    },
    onBack: function onBack() {
      this.isModal ? this.$emit('close') : uni.navigateBack({
        delta: 1
      });
    },
    loadDetail: function loadDetail() {
      var _this2 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        var res, d, ps, val, num;
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                if (_this2.lockId) {
                  _context2.next = 2;
                  break;
                }
                return _context2.abrupt("return");
              case 2:
                _context2.prev = 2;
                _context2.next = 5;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'detail',
                    data: {
                      lockId: _this2.lockId,
                      hotel_id: _this2.hotelId
                    }
                  }
                });
              case 5:
                res = _context2.sent;
                // 附带hotel_id（中文注释）
                _this2.logDebug('detail resp', res); // 打印详情返回（中文注释）
                d = res.result && res.result.data || {};
                _this2.detail = _objectSpread({}, d);
                // 检查是否有网关（中文注释）
                _this2.hasGateway = d.hasGateway === 1;
                // 初始化可编辑锁名称（中文注释）
                _this2.lockAliasEdit = d.lockAlias || '';
                _this2.originalAlias = d.lockAlias || '';
                // 初始化可配置项（根据API实际返回字段映射，中文注释）
                // 2-反锁开关：privacyLock (1=开启, 2=关闭)（中文注释）
                _this2.settings[2] = d.privacyLock === 1 ? 1 : 0;
                // 3-防撬通知开关：tamperAlert (1=开启, 2=关闭)（中文注释）
                _this2.settings[3] = d.tamperAlert === 1 ? 1 : 0;
                // 4-重置键开关：resetButton (1=开启, 2=关闭)（中文注释）
                _this2.settings[4] = d.resetButton === 1 ? 1 : 0;
                // 5-常开模式：passageMode (1=开启, 2=关闭)（中文注释）
                _this2.settings[5] = d.passageMode === 1 ? 1 : 0;
                // 6-锁声音开关：lockSound (1=开启, 2=关闭)（中文注释）
                _this2.settings[6] = d.lockSound === 1 ? 1 : 0;
                // 7-开门方向：openDirection (0=左开门, 1=右开门, 2=右开门)（中文注释）
                // 页面：1=左开门, 2=右开门；API：0=左开门, 1=右开门, 2=右开门（中文注释）
                _this2.settings[7] = d.openDirection === 0 ? 1 : 2;
                // 8-音量：soundVolume (0-5)（中文注释）
                _this2.settings[8] = typeof d.soundVolume === 'number' ? d.soundVolume : 3;
                // 9-自动上锁时间：autoLockTime（秒）（中文注释）
                _this2.settings[9] = d.autoLockTime || 0;
                // 10-WiFi省电模式：优先查询设置项 type=10（1=开 2=关），未取到则默认0显示为关闭（中文注释）
                _context2.prev = 20;
                _context2.next = 23;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'querySetting',
                    data: {
                      lockId: _this2.lockId,
                      type: 10,
                      hotel_id: _this2.hotelId
                    }
                  }
                });
              case 23:
                ps = _context2.sent;
                // 附带hotel_id（中文注释）
                val = ps && ps.result && ps.result.data && ps.result.data.value;
                if (val !== undefined && val !== null) {
                  num = Number(val);
                  _this2.settings[10] = num === 1 ? 1 : 0; // 1=开启 其他按关闭处理（中文注释）
                } else {
                  _this2.settings[10] = 0;
                }
                _context2.next = 31;
                break;
              case 28:
                _context2.prev = 28;
                _context2.t0 = _context2["catch"](20);
                _this2.settings[10] = 0;
              case 31:
                // 11-门未关报警时间：暂无对应字段，默认0（中文注释）
                _this2.settings[11] = 0;
                // 12-双重验证：doubleVerification (1=开启, 2=关闭)（中文注释）
                _this2.settings[12] = d.doubleVerification === 1 ? 1 : 0;
                _this2.doorIndex = _this2.settings[7] === 2 ? 1 : 0;
                _this2.volumeIndex = Math.min(5, Math.max(0, Number(_this2.settings[8] || 3)));
                _this2.original = JSON.parse(JSON.stringify(_this2.settings));
                _context2.next = 42;
                break;
              case 38:
                _context2.prev = 38;
                _context2.t1 = _context2["catch"](2);
                console.error('[tt_lock_detail] loadDetail异常:', _context2.t1);
                uni.showToast({
                  title: '读取详情失败',
                  icon: 'none'
                });
              case 42:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, null, [[2, 38], [20, 28]]);
      }))();
    },
    onToggle: function onToggle(key, e) {
      this.settings[key] = e.detail.value ? 1 : 0;
    },
    onDoorChange: function onDoorChange(e) {
      this.doorIndex = e.detail.value;
      this.settings[7] = this.doorIndex === 1 ? 2 : 1;
    },
    onVolumeChange: function onVolumeChange(e) {
      this.volumeIndex = e.detail.value;
      this.settings[8] = Number(this.volumeOptions[this.volumeIndex]);
    },
    onAutoLockInput: function onAutoLockInput(e) {
      // 监听自动上锁时间输入，标记为手动改动（中文注释）
      try {
        var val = e && e.detail && e.detail.value || e && e.target && e.target.value || this.settings[9];
        var num = Math.max(0, Number(val || 0));
        this.settings[9] = num;
        this.autoLockTouched = true;
        this.logDebug('onAutoLockInput', {
          raw: val,
          num: num
        });
      } catch (_) {}
    },
    onAutoLockBlur: function onAutoLockBlur(e) {
      // 失焦再兜底一次（中文注释）
      try {
        var val = e && e.detail && e.detail.value || e && e.target && e.target.value || this.settings[9];
        var num = Math.max(0, Number(val || 0));
        this.settings[9] = num;
        this.autoLockTouched = true;
        this.logDebug('onAutoLockBlur', {
          raw: val,
          num: num
        });
      } catch (_) {}
    },
    saveAll: function saveAll() {
      var _this3 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3() {
        var changes, aliasChanged, adminPwdChanged, successList, failList, params, r, pwd, changeType, _params, _r, _i, _changes, c, wantOn, tryTypes, ok, lastErr, _i2, _tryTypes, t, _params3, _r3, apiValue, switchTypes, raw, seconds, _params4, _r4, _params2, _r2;
        return _regenerator.default.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                changes = [];
                Object.keys(_this3.settings).forEach(function (k) {
                  var key = Number(k);
                  if (String(_this3.settings[key]) !== String(_this3.original[key])) {
                    changes.push({
                      key: key,
                      val: _this3.settings[key]
                    });
                  }
                });
                // 若自动上锁时间被手动改动过，即使与原值相同也强制提交（中文注释）
                if (_this3.autoLockTouched && !changes.find(function (it) {
                  return it.key === 9;
                })) {
                  changes.push({
                    key: 9,
                    val: _this3.settings[9]
                  });
                  _this3.logDebug('force include key=9 by touched', {
                    value: _this3.settings[9],
                    original: _this3.original[9]
                  });
                }
                // 判断是否修改了锁名称（中文注释）
                aliasChanged = String(_this3.lockAliasEdit || '') !== String(_this3.originalAlias || ''); // 判断是否需要更新管理员密码：有填写即视为需要更新（中文注释）
                adminPwdChanged = !!(_this3.adminPasscodeEdit && String(_this3.adminPasscodeEdit).trim());
                if (!(!changes.length && !aliasChanged && !adminPwdChanged)) {
                  _context3.next = 8;
                  break;
                }
                uni.showToast({
                  title: '无改动',
                  icon: 'none'
                });
                return _context3.abrupt("return");
              case 8:
                _this3.saving = true;
                successList = [];
                failList = [];
                _context3.prev = 11;
                if (!aliasChanged) {
                  _context3.next = 20;
                  break;
                }
                params = {
                  lockId: _this3.lockId,
                  lockAlias: String(_this3.lockAliasEdit || ''),
                  old_lock_alias: _this3.originalAlias || ''
                };
                _this3.logDebug('renameLock req', params); // 打印请求参数（中文注释）
                _context3.next = 17;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'renameLock',
                    data: _objectSpread(_objectSpread({}, params), {}, {
                      hotel_id: _this3.hotelId,
                      operater_id: _this3.operaterId
                    })
                  }
                });
              case 17:
                r = _context3.sent;
                // 附带hotel_id和operater_id（中文注释）
                _this3.logDebug('renameLock resp', r); // 打印响应（中文注释）
                if (r.result && r.result.code === 0) {
                  successList.push('rename');
                } else {
                  console.error('[tt_lock_detail] 锁名称修改失败，result=', JSON.stringify(r.result));
                  failList.push({
                    key: 'rename',
                    error: r.result
                  });
                }
              case 20:
                if (!adminPwdChanged) {
                  _context3.next = 33;
                  break;
                }
                // 校验管理员密码为6~9位数字（中文注释）
                pwd = String(_this3.adminPasscodeEdit).trim();
                if (/^\d{6,9}$/.test(pwd)) {
                  _context3.next = 25;
                  break;
                }
                uni.showToast({
                  title: '管理员密码需为6~9位数字',
                  icon: 'none'
                });
                throw new Error('invalid admin passcode format');
              case 25:
                // 根据网关状态选择changeType：有网关=2，无网关=1（中文注释）
                changeType = _this3.hasGateway ? 2 : 1;
                _params = {
                  lockId: _this3.lockId,
                  adminPasscode: pwd,
                  changeType: changeType
                };
                _this3.logDebug('updateAdminPasscode req', _params); // 打印请求参数（中文注释）
                _context3.next = 30;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'updateAdminPasscode',
                    data: _objectSpread(_objectSpread({}, _params), {}, {
                      hotel_id: _this3.hotelId,
                      operater_id: _this3.operaterId
                    })
                  }
                });
              case 30:
                _r = _context3.sent;
                // 附带hotel_id和operater_id（中文注释）
                _this3.logDebug('updateAdminPasscode resp', _r); // 打印响应（中文注释）
                if (_r.result && _r.result.code === 0) {
                  successList.push('adminPasscode');
                } else {
                  console.error('[tt_lock_detail] 管理员开锁密码修改失败，result=', JSON.stringify(_r.result));
                  failList.push({
                    key: 'adminPasscode',
                    error: _r.result
                  });
                }
              case 33:
                // 保存前打印本次变更项与网关状态（中文注释）
                _this3.logDebug('saveAll changes', {
                  hasGateway: _this3.hasGateway,
                  changes: changes
                });
                _i = 0, _changes = changes;
              case 35:
                if (!(_i < _changes.length)) {
                  _context3.next = 104;
                  break;
                }
                c = _changes[_i];
                if (!(c.key === 5)) {
                  _context3.next = 60;
                  break;
                }
                // 5-常开模式：优先尝试 type=2（网关/WiFi 直设），失败则回退至 type=1；关闭用 type=3（中文注释）
                wantOn = c.val === 1 || c.val === '1';
                tryTypes = wantOn ? [2, 1] : [3];
                ok = false;
                lastErr = null;
                _i2 = 0, _tryTypes = tryTypes;
              case 43:
                if (!(_i2 < _tryTypes.length)) {
                  _context3.next = 58;
                  break;
                }
                t = _tryTypes[_i2];
                _params3 = {
                  lockId: _this3.lockId,
                  // 锁ID（中文注释）
                  passageMode: wantOn ? 1 : 2,
                  // 1开启常开 2关闭常开（中文注释）
                  type: t,
                  // 设置方式：优先 2（网关/WiFi直设），失败回退 1（中文注释）
                  isAllDay: 1,
                  // 按接口要求：全天（中文注释）
                  autoUnlock: 1 // 常开开始自动开门（中文注释）
                };

                _this3.logDebug('configurePassageMode try', _params3); // 调试（中文注释）
                _context3.next = 49;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'configurePassageMode',
                    data: _objectSpread(_objectSpread({}, _params3), {}, {
                      hotel_id: _this3.hotelId,
                      operater_id: _this3.operaterId
                    })
                  }
                });
              case 49:
                _r3 = _context3.sent;
                // 附带hotel_id和operater_id（中文注释）
                _this3.logDebug('configurePassageMode resp', _r3); // 打印响应（中文注释）
                if (!(_r3.result && _r3.result.code === 0)) {
                  _context3.next = 54;
                  break;
                }
                ok = true;
                return _context3.abrupt("break", 58);
              case 54:
                lastErr = _r3 && _r3.result;
              case 55:
                _i2++;
                _context3.next = 43;
                break;
              case 58:
                if (ok) {
                  successList.push(c.key);
                } else {
                  console.error('[tt_lock_detail] 常开模式保存失败，lastErr=', JSON.stringify(lastErr));
                  failList.push({
                    key: c.key,
                    error: lastErr
                  });
                }
                return _context3.abrupt("continue", 101);
              case 60:
                // 通用处理：其他配置使用 updateSetting（中文注释）
                apiValue = c.val;
                switchTypes = [2, 3, 4, 6, 10, 12]; // 开关类型（不含5-常开模式）（中文注释）
                if (!switchTypes.includes(c.key)) {
                  _context3.next = 66;
                  break;
                }
                // 开关类型：页面0=关闭转为API的2，页面1=开启对应API的1（中文注释）
                apiValue = c.val === 1 || c.val === '1' ? 1 : 2;
                _context3.next = 94;
                break;
              case 66:
                if (!(c.key === 7)) {
                  _context3.next = 70;
                  break;
                }
                // 7-开门方向：页面1=左开门转为API的0，页面2=右开门转为API的1或2（中文注释）
                apiValue = c.val === 1 || c.val === '1' ? 0 : 1;
                _context3.next = 94;
                break;
              case 70:
                if (!(c.key === 8)) {
                  _context3.next = 74;
                  break;
                }
                // 8-音量：直接使用数值（中文注释）
                apiValue = Number(c.val);
                _context3.next = 94;
                break;
              case 74:
                if (!(c.key === 9)) {
                  _context3.next = 93;
                  break;
                }
                // 9-自动上锁时间：使用专用API setAutoLockTime（中文注释）
                // 校验数值：取整、限制范围5~300、四舍五入到5的倍数（中文注释）
                raw = Number(c.val);
                seconds = isNaN(raw) ? 0 : Math.round(raw); // 取整（中文注释）
                seconds = Math.max(5, Math.min(300, seconds)); // 限制范围（中文注释）
                seconds = Math.round(seconds / 5) * 5; // 转为5的倍数（中文注释）
                // 若网关离线则直接判定失败并提示（中文注释）
                if (_this3.hasGateway) {
                  _context3.next = 83;
                  break;
                }
                uni.showToast({
                  title: '网关离线，无法设置自动上锁',
                  icon: 'none'
                });
                failList.push({
                  key: c.key,
                  error: {
                    code: 503,
                    message: 'gateway offline'
                  }
                });
                return _context3.abrupt("continue", 101);
              case 83:
                _params4 = {
                  lockId: _this3.lockId,
                  time: seconds
                };
                _this3.logDebug('setAutoLockTime req', _params4); // 打印请求参数（中文注释）
                _context3.next = 87;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'setAutoLockTime',
                    data: _objectSpread(_objectSpread({}, _params4), {}, {
                      hotel_id: _this3.hotelId,
                      operater_id: _this3.operaterId
                    })
                  }
                });
              case 87:
                _r4 = _context3.sent;
                // 附带hotel_id和operater_id（中文注释）
                _this3.logDebug('setAutoLockTime resp', _r4); // 打印响应（中文注释）
                if (_r4.result && _r4.result.code === 0) {
                  successList.push(c.key);
                } else {
                  console.error('[tt_lock_detail] 自动上锁时间保存失败，result=', JSON.stringify(_r4.result));
                  failList.push({
                    key: c.key,
                    error: _r4.result
                  });
                }
                return _context3.abrupt("continue", 101);
              case 93:
                if (c.key === 11) {
                  // 11-门未关报警：仍使用通用 updateSetting（中文注释）
                  apiValue = Number(c.val);
                }
              case 94:
                _params2 = {
                  lockId: _this3.lockId,
                  settingType: c.key,
                  settingValue: apiValue
                };
                _this3.logDebug('updateSetting req', _params2); // 打印请求参数（中文注释）
                _context3.next = 98;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'updateSetting',
                    data: _objectSpread(_objectSpread({}, _params2), {}, {
                      hotel_id: _this3.hotelId,
                      operater_id: _this3.operaterId
                    })
                  }
                });
              case 98:
                _r2 = _context3.sent;
                // 附带hotel_id和operater_id（中文注释）
                _this3.logDebug('updateSetting resp', _r2); // 打印响应（中文注释）
                if (_r2.result && _r2.result.code === 0) {
                  successList.push(c.key);
                } else {
                  console.error('[tt_lock_detail] settingType', c.key, '保存失败，result=', JSON.stringify(_r2.result));
                  failList.push({
                    key: c.key,
                    error: _r2.result
                  });
                }
              case 101:
                _i++;
                _context3.next = 35;
                break;
              case 104:
                // 统一结果处理：支持“全部成功 / 部分成功 / 全部失败”（中文注释）
                if (failList.length === 0) {
                  // 全部成功（中文注释）
                  _this3.original = JSON.parse(JSON.stringify(_this3.settings));
                  _this3.originalAlias = _this3.lockAliasEdit;
                  _this3.adminPasscodeEdit = '';
                  _this3.autoLockTouched = false;
                  uni.showToast({
                    title: '保存成功',
                    icon: 'success'
                  });
                  setTimeout(function () {
                    _this3.loadDetail();
                  }, 3000); // 成功后刷新（中文注释）
                } else if (successList.length > 0) {
                  // 部分成功（中文注释）
                  uni.showToast({
                    title: '部分设置保存失败: ' + failList.map(function (f) {
                      return 'type' + f.key;
                    }).join(', '),
                    icon: 'none'
                  });
                  setTimeout(function () {
                    _this3.loadDetail();
                  }, 3000); // 刷新同步实际状态（中文注释）
                } else {
                  // 全部失败（中文注释）
                  uni.showToast({
                    title: '保存失败: ' + failList.map(function (f) {
                      return 'type' + f.key;
                    }).join(', '),
                    icon: 'none'
                  });
                }
                // 弹窗模式下：通知父级并交由父级关闭弹窗与刷新列表（中文注释）
                if (_this3.isModal) {
                  _this3.$emit('saved', {
                    lockId: _this3.lockId
                  });
                }
                _context3.next = 112;
                break;
              case 108:
                _context3.prev = 108;
                _context3.t0 = _context3["catch"](11);
                console.error('[tt_lock_detail] saveAll异常:', _context3.t0);
                uni.showToast({
                  title: '保存失败: ' + (_context3.t0.message || _context3.t0),
                  icon: 'none'
                });
              case 112:
                _context3.prev = 112;
                _this3.saving = false;
                return _context3.finish(112);
              case 115:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, null, [[11, 108, 112, 115]]);
      }))();
    },
    onSaveAutoLock: function onSaveAutoLock() {
      var _this4 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var raw, seconds, params, r, once, onceVal;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                _context4.prev = 0;
                if (_this4.lockId) {
                  _context4.next = 4;
                  break;
                }
                uni.showToast({
                  title: '无效的锁ID',
                  icon: 'none'
                });
                return _context4.abrupt("return");
              case 4:
                if (_this4.hasGateway) {
                  _context4.next = 7;
                  break;
                }
                uni.showToast({
                  title: '网关离线，无法设置自动上锁',
                  icon: 'none'
                });
                return _context4.abrupt("return");
              case 7:
                raw = Number(_this4.settings[9]);
                seconds = isNaN(raw) ? 0 : Math.round(raw);
                seconds = Math.max(5, Math.min(300, seconds));
                seconds = Math.round(seconds / 5) * 5;
                params = {
                  lockId: _this4.lockId,
                  time: seconds
                };
                _this4.logDebug('onSaveAutoLock req', params);
                _context4.next = 15;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'setAutoLockTime',
                    data: _objectSpread(_objectSpread({}, params), {}, {
                      hotel_id: _this4.hotelId
                    })
                  }
                });
              case 15:
                r = _context4.sent;
                // 附带hotel_id（中文注释）
                _this4.logDebug('onSaveAutoLock resp', r);
                if (!(r.result && r.result.code === 0)) {
                  _context4.next = 38;
                  break;
                }
                uni.showToast({
                  title: '设置成功',
                  icon: 'success'
                });
                // 立即发起一次确认查询（中文注释）
                _context4.prev = 19;
                _context4.next = 22;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'queryAutoLockTime',
                    data: {
                      lockId: _this4.lockId,
                      hotel_id: _this4.hotelId
                    }
                  }
                });
              case 22:
                once = _context4.sent;
                // 附带hotel_id（中文注释）
                onceVal = once && once.result && once.result.data && Number(once.result.data.autoLockTime);
                _this4.logDebug('verify after set (once)', {
                  parsed: onceVal,
                  raw: once
                });
                if (isNaN(onceVal)) {
                  _context4.next = 31;
                  break;
                }
                if (!(onceVal === seconds)) {
                  _context4.next = 31;
                  break;
                }
                _this4.settings[9] = seconds;
                uni.showToast({
                  title: "\u5DF2\u751F\u6548: ".concat(seconds, "s"),
                  icon: 'success'
                });
                setTimeout(function () {
                  _this4.loadDetail();
                }, 1000);
                return _context4.abrupt("return");
              case 31:
                _context4.next = 35;
                break;
              case 33:
                _context4.prev = 33;
                _context4.t0 = _context4["catch"](19);
              case 35:
                // 若一次性确认未命中，则启动轮询确认，避免 detail 接口缓存导致的显示滞后（中文注释）
                _this4.pollVerifyAutoLock(seconds, 6, 2000);
                _context4.next = 39;
                break;
              case 38:
                uni.showToast({
                  title: '设置失败',
                  icon: 'none'
                });
              case 39:
                _context4.next = 45;
                break;
              case 41:
                _context4.prev = 41;
                _context4.t1 = _context4["catch"](0);
                console.error('[tt_lock_detail] onSaveAutoLock异常:', _context4.t1);
                uni.showToast({
                  title: '设置失败',
                  icon: 'none'
                });
              case 45:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[0, 41], [19, 33]]);
      }))();
    },
    pollVerifyAutoLock: function pollVerifyAutoLock(expectedSeconds) {
      var _arguments = arguments,
        _this5 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee6() {
        var maxAttempts, intervalMs, attempt, timer;
        return _regenerator.default.wrap(function _callee6$(_context6) {
          while (1) {
            switch (_context6.prev = _context6.next) {
              case 0:
                maxAttempts = _arguments.length > 1 && _arguments[1] !== undefined ? _arguments[1] : 5;
                intervalMs = _arguments.length > 2 && _arguments[2] !== undefined ? _arguments[2] : 2000;
                // 轮询查询自动上锁时间直至匹配或超时（中文注释）
                try {
                  attempt = 0; // 当前尝试次数（中文注释）
                  timer = setInterval( /*#__PURE__*/(0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee5() {
                    var r, val, d, dv;
                    return _regenerator.default.wrap(function _callee5$(_context5) {
                      while (1) {
                        switch (_context5.prev = _context5.next) {
                          case 0:
                            // 定时器轮询（中文注释）
                            attempt++; // 递增尝试次数（中文注释）
                            _context5.prev = 1;
                            _context5.next = 4;
                            return uniCloud.callFunction({
                              name: 'ttlock-manager',
                              data: {
                                action: 'queryAutoLockTime',
                                data: {
                                  lockId: _this5.lockId,
                                  hotel_id: _this5.hotelId
                                }
                              }
                            });
                          case 4:
                            r = _context5.sent;
                            // 云函数查询（附带hotel_id，中文注释）
                            val = r && r.result && r.result.data && Number(r.result.data.autoLockTime);
                            _this5.logDebug('pollVerifyAutoLock resp', {
                              attempt: attempt,
                              parsed: val,
                              raw: r
                            }); // 打印调试（中文注释）
                            if (!(val === expectedSeconds)) {
                              _context5.next = 14;
                              break;
                            }
                            // 命中目标（中文注释）
                            clearInterval(timer); // 清除轮询（中文注释）
                            _this5.settings[9] = expectedSeconds; // 同步本地显示（中文注释）
                            uni.showToast({
                              title: "\u5DF2\u751F\u6548: ".concat(expectedSeconds, "s"),
                              icon: 'success'
                            }); // 提示成功（中文注释）
                            // 命中后再刷新一次详情用于其他字段同步（中文注释）
                            setTimeout(function () {
                              _this5.loadDetail();
                            }, 1000);
                            _context5.next = 28;
                            break;
                          case 14:
                            if (!(attempt >= maxAttempts)) {
                              _context5.next = 28;
                              break;
                            }
                            // 超过次数（中文注释）
                            clearInterval(timer); // 清除轮询（中文注释）
                            // 兜底：再调用一次 detail 查询显示（中文注释）
                            _context5.prev = 16;
                            _context5.next = 19;
                            return uniCloud.callFunction({
                              name: 'ttlock-manager',
                              data: {
                                action: 'detail',
                                data: {
                                  lockId: _this5.lockId,
                                  hotel_id: _this5.hotelId
                                }
                              }
                            });
                          case 19:
                            d = _context5.sent;
                            // 附带hotel_id（中文注释）
                            dv = d && d.result && d.result.data && (d.result.data.autoLockTime || d.result.data.data && d.result.data.data.autoLockTime);
                            _this5.logDebug('pollVerifyAutoLock detail', {
                              attempt: attempt,
                              parsed: Number(dv),
                              raw: d
                            });
                            if (Number(dv) === expectedSeconds) {
                              _this5.settings[9] = expectedSeconds;
                              uni.showToast({
                                title: "\u5DF2\u751F\u6548: ".concat(expectedSeconds, "s"),
                                icon: 'success'
                              });
                              setTimeout(function () {
                                _this5.loadDetail();
                              }, 1000);
                            } else {
                              uni.showToast({
                                title: '已提交，稍后再查或点“查询确认”',
                                icon: 'none'
                              });
                            }
                            _context5.next = 28;
                            break;
                          case 25:
                            _context5.prev = 25;
                            _context5.t0 = _context5["catch"](16);
                            uni.showToast({
                              title: '已提交，稍后再查或点“查询确认”',
                              icon: 'none'
                            });
                          case 28:
                            _context5.next = 34;
                            break;
                          case 30:
                            _context5.prev = 30;
                            _context5.t1 = _context5["catch"](1);
                            _this5.logDebug('pollVerifyAutoLock error', {
                              attempt: attempt,
                              error: String(_context5.t1 && _context5.t1.message || _context5.t1)
                            }); // 打印异常（中文注释）
                            if (attempt >= maxAttempts) {
                              clearInterval(timer);
                              uni.showToast({
                                title: '查询失败',
                                icon: 'none'
                              });
                            }
                          case 34:
                          case "end":
                            return _context5.stop();
                        }
                      }
                    }, _callee5, null, [[1, 30], [16, 25]]);
                  })), Math.max(800, Number(intervalMs || 2000)));
                } catch (e) {
                  console.error('[tt_lock_detail] pollVerifyAutoLock异常:', e); // 控制台输出异常（中文注释）
                }
              case 3:
              case "end":
                return _context6.stop();
            }
          }
        }, _callee6);
      }))();
    },
    onVerifyAutoLock: function onVerifyAutoLock() {
      var _this6 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee7() {
        var r, val;
        return _regenerator.default.wrap(function _callee7$(_context7) {
          while (1) {
            switch (_context7.prev = _context7.next) {
              case 0:
                _context7.prev = 0;
                if (_this6.lockId) {
                  _context7.next = 4;
                  break;
                }
                uni.showToast({
                  title: '无效的锁ID',
                  icon: 'none'
                });
                return _context7.abrupt("return");
              case 4:
                _context7.next = 6;
                return uniCloud.callFunction({
                  name: 'ttlock-manager',
                  data: {
                    action: 'queryAutoLockTime',
                    data: {
                      lockId: _this6.lockId,
                      hotel_id: _this6.hotelId
                    }
                  }
                });
              case 6:
                r = _context7.sent;
                // 附带hotel_id（中文注释）
                _this6.logDebug('onVerifyAutoLock resp', r);
                val = r && r.result && r.result.data && (r.result.data.autoLockTime || r.result.data.value);
                if (r.result && r.result.code === 0) {
                  if (val !== undefined) {
                    uni.showToast({
                      title: "\u5F53\u524D: ".concat(val, "s"),
                      icon: 'none'
                    });
                  } else {
                    uni.showToast({
                      title: '查询成功',
                      icon: 'success'
                    });
                  }
                } else {
                  uni.showToast({
                    title: '查询失败',
                    icon: 'none'
                  });
                }
                _context7.next = 16;
                break;
              case 12:
                _context7.prev = 12;
                _context7.t0 = _context7["catch"](0);
                console.error('[tt_lock_detail] onVerifyAutoLock异常:', _context7.t0);
                uni.showToast({
                  title: '查询失败',
                  icon: 'none'
                });
              case 16:
              case "end":
                return _context7.stop();
            }
          }
        }, _callee7, null, [[0, 12]]);
      }))();
    }
  }
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"]))

/***/ }),

/***/ 549:
/*!***************************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue?vue&type=style&index=0&id=dc837d34&scoped=true&lang=css& ***!
  \***************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./tt_lock_detail.vue?vue&type=style&index=0&id=dc837d34&scoped=true&lang=css& */ 550);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_lock_detail_vue_vue_type_style_index_0_id_dc837d34_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 550:
/*!*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_lock_detail.vue?vue&type=style&index=0&id=dc837d34&scoped=true&lang=css& ***!
  \*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ }),

/***/ 551:
/*!***************************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue?vue&type=style&index=0&id=2effca08&scoped=true&lang=css& ***!
  \***************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./tt_locks_index.vue?vue&type=style&index=0&id=2effca08&scoped=true&lang=css& */ 552);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_6_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_6_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_6_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_6_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_tt_locks_index_vue_vue_type_style_index_0_id_2effca08_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 552:
/*!*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--6-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--6-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--6-oneOf-1-2!./node_modules/postcss-loader/src??ref--6-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/tt_locks_index.vue?vue&type=style&index=0&id=2effca08&scoped=true&lang=css& ***!
  \*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ })

},[[538,"common/runtime","common/vendor"]]]);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/fangtai/tt_locks_index.js.map