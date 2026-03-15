(global["webpackJsonp"] = global["webpackJsonp"] || []).push([["pages/fangtai/operater-manage"],{

/***/ 436:
/*!**************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/main.js?{"page":"pages%2Ffangtai%2Foperater-manage"} ***!
  \**************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(wx, createPage) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
__webpack_require__(/*! uni-pages */ 26);
__webpack_require__(/*! @dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27);
var _vue = _interopRequireDefault(__webpack_require__(/*! vue */ 25));
var _operaterManage = _interopRequireDefault(__webpack_require__(/*! ./pages/fangtai/operater-manage.vue */ 437));
// @ts-ignore
wx.__webpack_require_UNI_MP_PLUGIN__ = __webpack_require__;
createPage(_operaterManage.default);
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/wx.js */ 1)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["createPage"]))

/***/ }),

/***/ 437:
/*!*******************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue ***!
  \*******************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./operater-manage.vue?vue&type=template&id=0b5d0314&scoped=true& */ 438);
/* harmony import */ var _operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./operater-manage.vue?vue&type=script&lang=js& */ 440);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./operater-manage.vue?vue&type=style&index=0&id=0b5d0314&lang=scss&scoped=true& */ 443);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"],
  _operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  "0b5d0314",
  null,
  false,
  _operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/fangtai/operater-manage.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 438:
/*!**************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue?vue&type=template&id=0b5d0314&scoped=true& ***!
  \**************************************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./operater-manage.vue?vue&type=template&id=0b5d0314&scoped=true& */ 439);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_template_id_0b5d0314_scoped_true___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 439:
/*!**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue?vue&type=template&id=0b5d0314&scoped=true& ***!
  \**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
    uniDataCheckbox: function () {
      return __webpack_require__.e(/*! import() | uni_modules/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox */ "uni_modules/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox").then(__webpack_require__.bind(null, /*! @/uni_modules/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox.vue */ 843))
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
  var l0 = _vm.__map(_vm.operaterList, function (item, __i0__) {
    var $orig = _vm.__get_orig(item)
    var m0 = _vm.fullHotels(item)
    var m1 = _vm.shortHotels(item)
    var m2 = item.last_login_time ? _vm.formatTime(item.last_login_time) : null
    return {
      $orig: $orig,
      m0: m0,
      m1: m1,
      m2: m2,
    }
  })
  var g0 = _vm.operaterList.length
  var l1 = _vm.__map(_vm.hotelOptions, function (hotel, __i1__) {
    var $orig = _vm.__get_orig(hotel)
    var g1 = _vm.selectedHotels.includes(String(hotel.hotel_id))
    var m3 = String(hotel.hotel_id)
    return {
      $orig: $orig,
      g1: g1,
      m3: m3,
    }
  })
  var l3 = _vm.__map(_vm.pageResources, function (resource, __i2__) {
    var $orig = _vm.__get_orig(resource)
    var m4 =
      _vm.isGroupResource(resource) &&
      _vm.areSomeChildrenSelected(resource) &&
      !_vm.areAllChildrenSelected(resource)
    var m5 = _vm.isGroupResource(resource)
    var m6 = m5 ? _vm.areAllChildrenSelected(resource) : null
    var g2 = !m5
      ? _vm.selectedResources.includes(String(resource.resource_id))
      : null
    var l2 = _vm.__map(
      _vm.getChildResources(resource.resource_id),
      function (child, __i3__) {
        var $orig = _vm.__get_orig(child)
        var g3 = _vm.selectedResources.includes(String(child.resource_id))
        return {
          $orig: $orig,
          g3: g3,
        }
      }
    )
    return {
      $orig: $orig,
      m4: m4,
      m5: m5,
      m6: m6,
      g2: g2,
      l2: l2,
    }
  })
  if (!_vm._isMounted) {
    _vm.e0 = function ($event, resource) {
      var _temp = arguments[arguments.length - 1].currentTarget.dataset,
        _temp2 = _temp.eventParams || _temp["event-params"],
        resource = _temp2.resource
      var _temp, _temp2
      $event.stopPropagation()
      _vm.isGroupResource(resource)
        ? _vm.toggleParentResource(resource)
        : _vm.toggleResource(String(resource.resource_id))
    }
    _vm.e1 = function ($event, resource, child) {
      var _temp3 = arguments[arguments.length - 1].currentTarget.dataset,
        _temp4 = _temp3.eventParams || _temp3["event-params"],
        resource = _temp4.resource,
        child = _temp4.child
      var _temp3, _temp4
      $event.stopPropagation()
      _vm.toggleChildResource(resource, String(child.resource_id))
    }
  }
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        l0: l0,
        g0: g0,
        l1: l1,
        l3: l3,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 440:
/*!********************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue?vue&type=script&lang=js& ***!
  \********************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./operater-manage.vue?vue&type=script&lang=js& */ 441);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 441:
/*!***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue?vue&type=script&lang=js& ***!
  \***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
var _typeof2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/typeof */ 13));
var _defineProperty2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/defineProperty */ 11));
var _toConsumableArray2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/toConsumableArray */ 18));
var _asyncToGenerator2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/asyncToGenerator */ 31));
var _methods;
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
var _default = {
  components: {
    SettingLayout: SettingLayout,
    uniPopup: uniPopup
  },
  data: function data() {
    return {
      operaterInfo: {},
      hotelInfo: {},
      groupInfo: {},
      operaterList: [],
      hotelOptions: [],
      hotelSelectData: [],
      // 用于多选组件的数据格式（中文注释）
      statusOptions: ['在用', '禁用'],
      // 分页相关（中文注释）
      currentPage: 1,
      pageSize: 15,
      total: 0,
      // 表单数据
      isEdit: false,
      formData: {
        operater_id: '',
        account: '',
        password: '',
        name: '',
        hotel_id: '',
        status: '在用'
      },
      selectedHotelIndex: 0,
      selectedStatusIndex: 0,
      // 表单中酒店多选相关（中文注释）
      formSelectedHotelIds: [],
      // 表单当前选中的酒店ID数组
      tempFormHotelIds: [],
      // 临时选择的酒店ID数组
      showFormHotelPanel: false,
      // 是否显示酒店选择面板

      // 权限相关
      currentOperater: {},
      allResources: [],
      selectedHotels: [],
      selectedResources: [],
      // 资源映射（中文注释）
      resourceIdToCode: {},
      // 根据 resource_id 获取 resource_code（中文注释）
      resourceIdToName: {},
      // 根据 resource_id 获取 resource_name（中文注释）
      // 校验相关（中文注释）
      validating: false,
      // 是否正在校验（中文注释）
      lastValidateResult: null,
      // 上次校验结果摘要（中文注释）

      // 权限控制
      canManageOperater: false,
      canAssignPermission: false
    };
  },
  computed: {
    selectedHotelName: function selectedHotelName() {
      var _this = this;
      if (this.formData.hotel_id && this.hotelOptions.length > 0) {
        var hotel = this.hotelOptions.find(function (h) {
          return h.hotel_id === _this.formData.hotel_id;
        });
        return hotel ? hotel.name : '';
      }
      return '';
    },
    // 表单中已选酒店的显示文本（中文注释）
    formSelectedHotelsText: function formSelectedHotelsText() {
      if (!this.formSelectedHotelIds || this.formSelectedHotelIds.length === 0) {
        return '请选择酒店';
      }
      var hotelMap = {};
      this.hotelOptions.forEach(function (h) {
        hotelMap[h.hotel_id] = h.name;
      });
      var names = this.formSelectedHotelIds.map(function (id) {
        return hotelMap[id] || id;
      });
      return names.length <= 2 ? names.join('、') : "\u5DF2\u9009".concat(names.length, "\u4E2A\u9152\u5E97");
    },
    // 总页数（中文注释）
    totalPages: function totalPages() {
      return Math.ceil(this.total / this.pageSize) || 1;
    },
    // 页面级权限资源（父级）
    pageResources: function pageResources() {
      return this.allResources.filter(function (r) {
        return r.resource_type === 'page' && !r.parent_id;
      });
    }
  },
  onLoad: function onLoad() {
    this.checkLoginStatus();
    this.loadData();
    // 页面权限守卫：操作员管理 A004（resource_code: operater_manage 或 resource_id: A004）（中文注释）
    try {
      var _require = __webpack_require__(/*! @/utils/permission.js */ 442),
        guardPage = _require.guardPage; // 动态引入（中文注释）
      guardPage('A004'); // 校验页面权限（使用 resource_id A004）（中文注释）
    } catch (e) {
      console.warn('[page-guard] A004 failed or not loaded:', e);
    }
  },
  methods: (_methods = {
    // 是否为分组资源（存在子节点）（中文注释）
    isGroupResource: function isGroupResource(resource) {
      return this.getChildResources(resource.resource_id).length > 0;
    },
    // 子节点是否全部选中（中文注释）
    areAllChildrenSelected: function areAllChildrenSelected(resource) {
      var _this2 = this;
      var children = this.getChildResources(resource.resource_id);
      if (!children || children.length === 0) return false;
      return children.every(function (c) {
        return _this2.selectedResources.includes(String(c.resource_id));
      });
    },
    // 子节点是否部分选中（中文注释）
    areSomeChildrenSelected: function areSomeChildrenSelected(resource) {
      var _this3 = this;
      var children = this.getChildResources(resource.resource_id);
      if (!children || children.length === 0) return false;
      return children.some(function (c) {
        return _this3.selectedResources.includes(String(c.resource_id));
      });
    },
    // 切换父级资源（有子节点：全选/全不选；无子节点：当作功能权限本身）（中文注释）
    toggleParentResource: function toggleParentResource(resource) {
      var _this4 = this;
      console.log('[权限分配] toggleParentResource 被调用，resource:', resource.resource_id, resource.resource_name);
      var children = this.getChildResources(resource.resource_id);
      console.log('[权限分配] 子资源数量:', children.length);
      if (children && children.length > 0) {
        var allSelected = children.every(function (c) {
          return _this4.selectedResources.includes(String(c.resource_id));
        });
        var childIds = children.map(function (c) {
          return String(c.resource_id);
        });
        console.log('[权限分配] 是否全选:', allSelected);
        if (allSelected) {
          // 全部选中则取消全部（中文注释）
          console.log('[权限分配] 执行全部取消');
          this.selectedResources = this.selectedResources.filter(function (id) {
            return !childIds.includes(String(id));
          });
        } else {
          // 存在未选中的则补齐为全部选中（中文注释）
          console.log('[权限分配] 执行全部选中');
          var set = new Set(this.selectedResources.map(function (id) {
            return String(id);
          }));
          childIds.forEach(function (id) {
            return set.add(String(id));
          });
          this.selectedResources = Array.from(set);
        }
        console.log('[权限分配] 操作后已选数量:', this.selectedResources.length);
      } else {
        // 无子节点，视为普通功能权限（中文注释）
        console.log('[权限分配] 无子节点，作为普通权限处理');
        this.toggleResource(String(resource.resource_id));
      }
    },
    // 子节点切换后，父级勾选态由 areAllChildrenSelected/areSomeChildrenSelected 计算得出（中文注释）
    toggleChildResource: function toggleChildResource(parent, childId) {
      console.log('[权限分配] toggleChildResource 被调用，parent:', parent.resource_id, 'child:', childId);
      this.toggleResource(String(childId));
    },
    // 拼接完整酒店名（中文注释）
    fullHotels: function fullHotels(row) {
      var name = row.hotel_name || '';
      return String(name);
    },
    // 显示截断酒店名，超过3个用省略（中文注释）
    shortHotels: function shortHotels(row) {
      var name = String(row.hotel_name || '');
      if (!name) return '';
      var arr = name.split('、');
      if (arr.length <= 3) return name;
      return arr.slice(0, 3).join('、') + '…';
    },
    // 检查登录状态
    checkLoginStatus: function checkLoginStatus() {
      var operaterInfo = uni.getStorageSync('fangtai_operater');
      var hotelInfo = uni.getStorageSync('fangtai_hotel');
      if (!operaterInfo || !hotelInfo) {
        uni.redirectTo({
          url: '/pages/fangtai/login'
        });
        return false;
      }
      this.operaterInfo = operaterInfo;
      this.hotelInfo = hotelInfo;

      // 简化权限：只要能进入页面（P008）就能进行所有操作（中文注释）
      // 集团管理员或有页面权限就能操作（中文注释）
      this.canManageOperater = true; // 能进页面就能增删改操作员（中文注释）
      this.canAssignPermission = true; // 能进页面就能分配权限（中文注释）

      return true;
    },
    // 加载数据
    loadData: function loadData() {
      var _this5 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
        return _regenerator.default.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                _context.next = 2;
                return _this5.loadHotels();
              case 2:
                _context.next = 4;
                return _this5.loadOperaterList();
              case 4:
                _context.next = 6;
                return _this5.loadAllResources();
              case 6:
              case "end":
                return _context.stop();
            }
          }
        }, _callee);
      }))();
    },
    // 加载酒店列表（中文注释）
    loadHotels: function loadHotels() {
      var _this6 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        var hotels;
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                try {
                  hotels = uni.getStorageSync('fangtai_hotels');
                  if (hotels && hotels.length > 0) {
                    _this6.hotelOptions = hotels;
                    // 同时构建用于多选组件的数据格式（中文注释）
                    _this6.hotelSelectData = hotels.map(function (h) {
                      return {
                        value: h.hotel_id,
                        text: h.name
                      };
                    });
                    console.log('[操作员管理] 加载酒店列表:', _this6.hotelSelectData);
                  }
                } catch (e) {
                  console.error('加载酒店列表失败:', e);
                }
              case 1:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2);
      }))();
    },
    // 加载操作员列表（支持分页，中文注释）
    loadOperaterList: function loadOperaterList() {
      var _this7 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3() {
        var res;
        return _regenerator.default.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                _context3.prev = 0;
                uni.showLoading({
                  title: '加载中...'
                });
                _context3.next = 4;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: 'getOperaterList',
                    data: {
                      group_id: _this7.operaterInfo.group_id,
                      page: _this7.currentPage,
                      pageSize: _this7.pageSize
                    }
                  }
                });
              case 4:
                res = _context3.sent;
                uni.hideLoading();
                if (res.result.code === 0) {
                  _this7.operaterList = res.result.data.list || [];
                  _this7.total = res.result.data.total || _this7.operaterList.length;
                } else {
                  uni.showToast({
                    title: res.result.message || '加载失败',
                    icon: 'none'
                  });
                }
                _context3.next = 14;
                break;
              case 9:
                _context3.prev = 9;
                _context3.t0 = _context3["catch"](0);
                uni.hideLoading();
                console.error('加载操作员列表失败:', _context3.t0);
                uni.showToast({
                  title: '加载失败',
                  icon: 'none'
                });
              case 14:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, null, [[0, 9]]);
      }))();
    },
    // 加载所有权限资源
    loadAllResources: function loadAllResources() {
      var _this8 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var res, id2code, id2name;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                _context4.prev = 0;
                _context4.prev = 1;
                _context4.next = 4;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  // 统一到 operater-manage（中文注释）
                  data: {
                    action: 'ensureLockResources'
                  } // 初始化门锁权限资源（中文注释）
                });
              case 4:
                _context4.next = 9;
                break;
              case 6:
                _context4.prev = 6;
                _context4.t0 = _context4["catch"](1);
                console.warn('ensureLockResources 初始化失败或无变更:', _context4.t0);
              case 9:
                _context4.prev = 9;
                _context4.next = 12;
                return uniCloud.callFunction({
                  name: 'clean-permission-init',
                  // 清扫权限初始化云函数（中文注释）
                  data: {} // 无需参数（中文注释）
                });
              case 12:
                _context4.next = 17;
                break;
              case 14:
                _context4.prev = 14;
                _context4.t1 = _context4["catch"](9);
                console.warn('clean-permission-init 初始化失败或无变更:', _context4.t1); // 仅告警不阻断（中文注释）
              case 17:
                _context4.next = 19;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  // 统一到 operater-manage（中文注释）
                  data: {
                    action: 'getAllResources'
                  }
                });
              case 19:
                res = _context4.sent;
                if (res.result.code === 0) {
                  _this8.allResources = res.result.data;
                  // 构建资源ID到编码/名称的映射，便于后续校验（中文注释）
                  id2code = {}; // 临时映射（中文注释）
                  id2name = {}; // 临时映射（中文注释）
                  (_this8.allResources || []).forEach(function (r) {
                    // 遍历资源（中文注释）
                    id2code[String(r.resource_id)] = r.resource_code || '';
                    id2name[String(r.resource_id)] = r.resource_name || '';
                  });
                  _this8.resourceIdToCode = id2code; // 赋值（中文注释）
                  _this8.resourceIdToName = id2name; // 赋值（中文注释）
                }
                _context4.next = 26;
                break;
              case 23:
                _context4.prev = 23;
                _context4.t2 = _context4["catch"](0);
                console.error('加载权限资源失败:', _context4.t2);
              case 26:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[0, 23], [1, 6], [9, 14]]);
      }))();
    },
    // 获取子权限资源
    getChildResources: function getChildResources(parent_id) {
      return this.allResources.filter(function (r) {
        return r.parent_id === parent_id;
      });
    },
    // 显示新增弹窗（中文注释）
    showAddModal: function showAddModal() {
      this.isEdit = false;
      this.formData = {
        operater_id: '',
        account: '',
        password: '',
        name: '',
        hotel_id: '',
        status: '在用'
      };
      this.selectedHotelIndex = 0;
      this.selectedStatusIndex = 0;
      // 初始化酒店多选（中文注释）
      this.formSelectedHotelIds = [];
      this.tempFormHotelIds = [];
      this.showFormHotelPanel = false;
      this.$refs.formPopup.open();
    },
    // 显示编辑弹窗（中文注释）
    showEditModal: function showEditModal(item) {
      this.isEdit = true;
      this.formData = {
        operater_id: item.operater_id,
        account: item.account,
        password: '',
        name: item.name || item.person_name || '',
        hotel_id: item.hotel_id,
        status: item.status
      };

      // 设置选择器索引
      this.selectedHotelIndex = this.hotelOptions.findIndex(function (h) {
        return h.hotel_id === item.hotel_id;
      });
      this.selectedStatusIndex = this.statusOptions.indexOf(item.status);

      // 初始化酒店多选：解析逗号分隔的酒店ID（中文注释）
      if (item.hotel_id) {
        this.formSelectedHotelIds = item.hotel_id.includes(',') ? item.hotel_id.split(',').map(function (id) {
          return id.trim();
        }).filter(Boolean) : [item.hotel_id];
      } else {
        this.formSelectedHotelIds = [];
      }
      this.tempFormHotelIds = [];
      this.showFormHotelPanel = false;
      this.$refs.formPopup.open();
    },
    // 关闭表单弹窗
    closeFormModal: function closeFormModal() {
      this.$refs.formPopup.close();
    },
    // 表单中酒店多选面板交互方法（中文注释）
    toggleFormHotelPanel: function toggleFormHotelPanel() {
      this.showFormHotelPanel = !this.showFormHotelPanel;
      if (this.showFormHotelPanel) {
        this.tempFormHotelIds = (0, _toConsumableArray2.default)(this.formSelectedHotelIds);
      }
    },
    cancelFormHotelPanel: function cancelFormHotelPanel() {
      this.showFormHotelPanel = false;
    },
    clearFormHotelPanel: function clearFormHotelPanel() {
      this.tempFormHotelIds = [];
    },
    selectAllFormHotelPanel: function selectAllFormHotelPanel() {
      this.tempFormHotelIds = this.hotelSelectData.map(function (h) {
        return h.value;
      });
    },
    confirmFormHotelPanel: function confirmFormHotelPanel() {
      this.formSelectedHotelIds = (0, _toConsumableArray2.default)(this.tempFormHotelIds);
      this.showFormHotelPanel = false;
    },
    // 酒店选择change（旧版单选，保留以防万一）
    onHotelChange: function onHotelChange(e) {
      var index = e.detail.value;
      this.selectedHotelIndex = index;
      this.formData.hotel_id = this.hotelOptions[index].hotel_id;
    },
    // 状态选择change
    onStatusChange: function onStatusChange(e) {
      var index = e.detail.value;
      this.selectedStatusIndex = index;
      this.formData.status = this.statusOptions[index];
    },
    // 保存操作员（中文注释）
    saveOperater: function saveOperater() {
      var _this9 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee5() {
        var hotelIdString, action, data, res;
        return _regenerator.default.wrap(function _callee5$(_context5) {
          while (1) {
            switch (_context5.prev = _context5.next) {
              case 0:
                if (_this9.formData.account) {
                  _context5.next = 3;
                  break;
                }
                uni.showToast({
                  title: '请输入账号',
                  icon: 'none'
                });
                return _context5.abrupt("return");
              case 3:
                if (!(!_this9.isEdit && !_this9.formData.password)) {
                  _context5.next = 6;
                  break;
                }
                uni.showToast({
                  title: '请输入密码',
                  icon: 'none'
                });
                return _context5.abrupt("return");
              case 6:
                if (!(!_this9.formSelectedHotelIds || _this9.formSelectedHotelIds.length === 0)) {
                  _context5.next = 9;
                  break;
                }
                uni.showToast({
                  title: '请选择所属酒店',
                  icon: 'none'
                });
                return _context5.abrupt("return");
              case 9:
                _context5.prev = 9;
                uni.showLoading({
                  title: '保存中...'
                });

                // 将选中的酒店ID数组转换为逗号分隔的字符串（中文注释）
                hotelIdString = _this9.formSelectedHotelIds.join(',');
                action = _this9.isEdit ? 'updateOperater' : 'addOperater';
                data = _objectSpread(_objectSpread({}, _this9.formData), {}, {
                  hotel_id: hotelIdString,
                  // 使用逗号分隔的酒店ID字符串
                  group_id: _this9.operaterInfo.group_id,
                  admin_id: _this9.operaterInfo.operater_id
                }); // 如果是编辑且密码为空，则不传密码字段
                if (_this9.isEdit && !data.password) {
                  delete data.password;
                }
                _context5.next = 17;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: action,
                    data: data
                  }
                });
              case 17:
                res = _context5.sent;
                if (!(res.result.code === 0 && _this9.isEdit)) {
                  _context5.next = 21;
                  break;
                }
                _context5.next = 21;
                return _this9.syncHotelPermissions(_this9.formData.operater_id, _this9.formSelectedHotelIds);
              case 21:
                uni.hideLoading();
                if (res.result.code === 0) {
                  uni.showToast({
                    title: _this9.isEdit ? '修改成功' : '添加成功',
                    icon: 'success'
                  });
                  _this9.closeFormModal();
                  _this9.loadOperaterList();
                } else {
                  uni.showToast({
                    title: res.result.message || '保存失败',
                    icon: 'none'
                  });
                }
                _context5.next = 30;
                break;
              case 25:
                _context5.prev = 25;
                _context5.t0 = _context5["catch"](9);
                uni.hideLoading();
                console.error('保存操作员失败:', _context5.t0);
                uni.showToast({
                  title: '保存失败',
                  icon: 'none'
                });
              case 30:
              case "end":
                return _context5.stop();
            }
          }
        }, _callee5, null, [[9, 25]]);
      }))();
    },
    // 同步酒店权限（编辑操作员时调用，中文注释）
    syncHotelPermissions: function syncHotelPermissions(operater_id, hotelIds) {
      var _this10 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee6() {
        return _regenerator.default.wrap(function _callee6$(_context6) {
          while (1) {
            switch (_context6.prev = _context6.next) {
              case 0:
                _context6.prev = 0;
                _context6.next = 3;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  // 统一到 operater-manage（中文注释）
                  data: {
                    action: 'setHotelPermission',
                    data: {
                      operater_id: operater_id,
                      hotel_ids: hotelIds,
                      admin_id: _this10.operaterInfo.operater_id
                    }
                  }
                });
              case 3:
                _context6.next = 8;
                break;
              case 5:
                _context6.prev = 5;
                _context6.t0 = _context6["catch"](0);
                console.error('同步酒店权限失败:', _context6.t0);
              case 8:
              case "end":
                return _context6.stop();
            }
          }
        }, _callee6, null, [[0, 5]]);
      }))();
    },
    // 删除操作员
    deleteOperater: function deleteOperater(item) {
      var _this11 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee7() {
        var confirmed, res;
        return _regenerator.default.wrap(function _callee7$(_context7) {
          while (1) {
            switch (_context7.prev = _context7.next) {
              case 0:
                _context7.next = 2;
                return new Promise(function (resolve) {
                  uni.showModal({
                    title: '确认删除',
                    content: "\u786E\u5B9A\u8981\u5220\u9664\u64CD\u4F5C\u5458\"".concat(item.account, "\"\u5417\uFF1F\u5220\u9664\u540E\u5C06\u65E0\u6CD5\u6062\u590D\u3002"),
                    success: function success(res) {
                      return resolve(res.confirm);
                    }
                  });
                });
              case 2:
                confirmed = _context7.sent;
                if (confirmed) {
                  _context7.next = 5;
                  break;
                }
                return _context7.abrupt("return");
              case 5:
                _context7.prev = 5;
                uni.showLoading({
                  title: '删除中...'
                });
                _context7.next = 9;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: 'deleteOperater',
                    data: {
                      operater_id: item.operater_id,
                      admin_id: _this11.operaterInfo.operater_id
                    }
                  }
                });
              case 9:
                res = _context7.sent;
                uni.hideLoading();
                if (res.result.code === 0) {
                  uni.showToast({
                    title: '删除成功',
                    icon: 'success'
                  });
                  _this11.loadOperaterList();
                } else {
                  uni.showToast({
                    title: res.result.message || '删除失败',
                    icon: 'none'
                  });
                }
                _context7.next = 19;
                break;
              case 14:
                _context7.prev = 14;
                _context7.t0 = _context7["catch"](5);
                uni.hideLoading();
                console.error('删除操作员失败:', _context7.t0);
                uni.showToast({
                  title: '删除失败',
                  icon: 'none'
                });
              case 19:
              case "end":
                return _context7.stop();
            }
          }
        }, _callee7, null, [[5, 14]]);
      }))();
    },
    // 显示权限分配弹窗（中文注释）
    showPermissionModal: function showPermissionModal(item) {
      var _this12 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee8() {
        var res;
        return _regenerator.default.wrap(function _callee8$(_context8) {
          while (1) {
            switch (_context8.prev = _context8.next) {
              case 0:
                _this12.currentOperater = item;
                console.log('[权限分配] 打开权限弹窗，操作员:', item);

                // 加载该操作员的权限
                _context8.prev = 2;
                uni.showLoading({
                  title: '加载权限中...'
                });
                _context8.next = 6;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  // 统一到 operater-manage（中文注释）
                  data: {
                    action: 'getOperaterPermissions',
                    data: {
                      operater_id: item.operater_id
                    }
                  }
                });
              case 6:
                res = _context8.sent;
                console.log('[权限分配] 云函数返回结果:', res.result);
                uni.hideLoading();
                if (res.result.code === 0) {
                  // 统一为字符串数组，避免类型不一致（中文注释）
                  _this12.selectedHotels = res.result.data.hotels === 'all' ? _this12.hotelOptions.map(function (h) {
                    return String(h.hotel_id);
                  }) : (res.result.data.hotels || []).map(function (id) {
                    return String(id);
                  });
                  _this12.selectedResources = res.result.data.resources === 'all' ? _this12.allResources.map(function (r) {
                    return String(r.resource_id);
                  }) : (res.result.data.resources || []).map(function (id) {
                    return String(id);
                  });
                  console.log('[权限分配] 已选酒店(标准化为字符串):', _this12.selectedHotels);
                  console.log('[权限分配] 已选功能权限:', _this12.selectedResources);
                  console.log('[权限分配] 所有可用酒店:', _this12.hotelOptions);
                  console.log('[权限分配] 所有可用功能:', _this12.allResources);

                  // 等待视图更新后再打开弹窗，确保勾选态已渲染（中文注释）
                  _this12.$nextTick(function () {
                    return _this12.$refs.permissionPopup.open();
                  });
                } else {
                  uni.showToast({
                    title: res.result.message || '加载权限失败',
                    icon: 'none'
                  });
                }
                _context8.next = 17;
                break;
              case 12:
                _context8.prev = 12;
                _context8.t0 = _context8["catch"](2);
                uni.hideLoading();
                console.error('[权限分配] 加载权限失败:', _context8.t0);
                uni.showToast({
                  title: '加载权限失败',
                  icon: 'none'
                });
              case 17:
              case "end":
                return _context8.stop();
            }
          }
        }, _callee8, null, [[2, 12]]);
      }))();
    },
    // 关闭权限弹窗
    closePermissionModal: function closePermissionModal() {
      this.$refs.permissionPopup.close();
    },
    // 切换酒店权限（中文注释）
    toggleHotel: function toggleHotel(hotel_id) {
      // 保留旧方法备用（中文注释）
      var index = this.selectedHotels.indexOf(hotel_id);
      if (index > -1) this.selectedHotels.splice(index, 1);else this.selectedHotels.push(hotel_id);
      console.log('[权限分配] toggleHotel 手动切换:', hotel_id, '=>', this.selectedHotels);
    },
    // 采用 checkbox-group 的变更回调，数据源以 v-model 为准（中文注释）
    onHotelsChange: function onHotelsChange(e) {
      var values = e && e.detail && e.detail.value || this.selectedHotels || [];
      // 强制转字符串，去重（中文注释）
      var normalized = Array.isArray(values) ? values.map(function (v) {
        return String(v);
      }) : [];
      this.selectedHotels = Array.from(new Set(normalized));
      console.log('[权限分配] onHotelsChange 当前选中的酒店:', this.selectedHotels);
    },
    // 切换功能权限（中文注释）
    toggleResource: function toggleResource(resource_id) {
      console.log('[权限分配] toggleResource 被调用，resource_id:', resource_id);
      console.log('[权限分配] 当前 selectedResources:', this.selectedResources);
      var index = this.selectedResources.indexOf(resource_id);
      console.log('[权限分配] indexOf 结果:', index);
      if (index > -1) {
        this.selectedResources.splice(index, 1);
        console.log('[权限分配] ✅ 取消选择功能:', resource_id);
        console.log('[权限分配] 当前已选数量:', this.selectedResources.length);
      } else {
        this.selectedResources.push(resource_id);
        console.log('[权限分配] ✅ 选择功能:', resource_id);
        console.log('[权限分配] 当前已选数量:', this.selectedResources.length);
      }
    },
    // 保存权限（中文注释）
    savePermissions: function savePermissions() {
      var _this13 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee9() {
        var cachedHotel, currentHotelId, hotelRes, errMsg, allById, selectedSet, toAddParents, finalResourceIds, funcRes, _errMsg, verifyRes, allResourceIds, actualHotelsArr, actualResourcesArr, actualHotels, actualResources, expectedHotels, expectedResources, missingHotels, missingResources, resourcesObjs, normalized;
        return _regenerator.default.wrap(function _callee9$(_context9) {
          while (1) {
            switch (_context9.prev = _context9.next) {
              case 0:
                console.log('[权限分配] ========== 开始保存权限 ==========');
                console.log('[权限分配] 操作员ID:', _this13.currentOperater.operater_id);
                console.log('[权限分配] 当前选中的酒店:', _this13.selectedHotels);
                console.log('[权限分配] 当前选中的功能权限:', _this13.selectedResources);
                _context9.prev = 4;
                uni.showLoading({
                  title: '正在保存权限...'
                });

                // === 第1步：保存酒店权限 ===（中文注释）
                console.log('[权限分配] 准备保存酒店权限，参数:', {
                  operater_id: _this13.currentOperater.operater_id,
                  hotel_ids: _this13.selectedHotels,
                  admin_id: _this13.operaterInfo.operater_id,
                  hotel_id: _this13.hotelInfo && (_this13.hotelInfo.hotel_id || _this13.hotelInfo._id || _this13.hotelInfo.id) || '' // 当前酒店ID（用于日志，中文注释）
                });

                // 校验必填项（中文注释）
                if (!(!_this13.selectedHotels || _this13.selectedHotels.length === 0)) {
                  _context9.next = 12;
                  break;
                }
                console.warn('[权限分配] 警告：未选择任何酒店，中断保存。');
                uni.hideLoading();
                uni.showToast({
                  title: '请至少选择一个酒店',
                  icon: 'none',
                  duration: 2000
                });
                return _context9.abrupt("return");
              case 12:
                if (!(!_this13.selectedResources || _this13.selectedResources.length === 0)) {
                  _context9.next = 17;
                  break;
                }
                console.warn('[权限分配] 警告：未选择任何功能权限，中断保存。');
                uni.hideLoading();
                uni.showToast({
                  title: '请至少选择一个功能权限',
                  icon: 'none',
                  duration: 2000
                });
                return _context9.abrupt("return");
              case 17:
                // 调用酒店权限保存（中文注释）
                // 读取当前酒店ID：优先取缓存，避免本页数据未刷新导致旧值（中文注释）
                cachedHotel = uni.getStorageSync('fangtai_hotel') || _this13.hotelInfo || {};
                currentHotelId = cachedHotel.hotel_id || cachedHotel._id || cachedHotel.id || '';
                _context9.next = 21;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: 'setHotelPermission',
                    data: {
                      operater_id: _this13.currentOperater.operater_id,
                      hotel_ids: _this13.selectedHotels,
                      admin_id: _this13.operaterInfo.operater_id,
                      hotel_id: currentHotelId // 传入当前酒店ID，便于后端记录日志所属酒店（中文注释）
                    }
                  }
                });
              case 21:
                hotelRes = _context9.sent;
                console.log('[权限分配] 酒店权限保存结果:', hotelRes.result);

                // 检查酒店权限保存结果（中文注释）
                if (!(hotelRes.result.code !== 0)) {
                  _context9.next = 29;
                  break;
                }
                uni.hideLoading();
                errMsg = hotelRes.result.message || '保存酒店权限失败';
                console.error('[权限分配] 酒店权限保存失败:', errMsg);
                uni.showModal({
                  title: '保存失败',
                  content: errMsg,
                  showCancel: false
                });
                return _context9.abrupt("return");
              case 29:
                // === 第2步：保存功能权限（自动补全父级）===（中文注释）
                // 构建资源映射（中文注释）
                allById = {};
                (_this13.allResources || []).forEach(function (r) {
                  allById[String(r.resource_id)] = r;
                });

                // 补全父级资源（中文注释）
                selectedSet = new Set((_this13.selectedResources || []).map(function (x) {
                  return String(x);
                }));
                toAddParents = [];
                selectedSet.forEach(function (id) {
                  var r = allById[String(id)];
                  var pid = r && r.parent_id ? String(r.parent_id) : '';
                  if (pid && !selectedSet.has(pid)) {
                    toAddParents.push(pid);
                  }
                });
                finalResourceIds = Array.from(new Set([].concat((0, _toConsumableArray2.default)(selectedSet), toAddParents)));
                console.log('[权限分配] 功能权限补全前:', _this13.selectedResources);
                console.log('[权限分配] 自动补充的父级资源:', toAddParents);
                console.log('[权限分配] 功能权限补全后:', finalResourceIds);

                // 调用功能权限保存（中文注释）
                _context9.next = 40;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: 'setFunctionPermission',
                    data: {
                      operater_id: _this13.currentOperater.operater_id,
                      resource_ids: finalResourceIds,
                      admin_id: _this13.operaterInfo.operater_id,
                      hotel_id: currentHotelId // 传入当前酒店ID，便于后端记录日志所属酒店（中文注释）
                    }
                  }
                });
              case 40:
                funcRes = _context9.sent;
                console.log('[权限分配] 功能权限保存结果:', funcRes.result);

                // 检查功能权限保存结果（中文注释）
                if (!(funcRes.result.code !== 0)) {
                  _context9.next = 48;
                  break;
                }
                uni.hideLoading();
                _errMsg = funcRes.result.message || '保存功能权限失败';
                console.error('[权限分配] 功能权限保存失败:', _errMsg);
                uni.showModal({
                  title: '保存失败',
                  content: _errMsg,
                  showCancel: false
                });
                return _context9.abrupt("return");
              case 48:
                // === 第3步：验证保存结果 ===（中文注释）
                console.log('[权限分配-验证] 保存成功，开始读取验证...');
                _context9.next = 51;
                return new Promise(function (resolve) {
                  return setTimeout(resolve, 300);
                });
              case 51:
                _context9.next = 53;
                return uniCloud.callFunction({
                  name: 'operater-manage',
                  data: {
                    action: 'getOperaterPermissions',
                    data: {
                      operater_id: _this13.currentOperater.operater_id
                    }
                  }
                });
              case 53:
                verifyRes = _context9.sent;
                console.log('[权限分配-验证] 读取结果:', verifyRes.result);
                if (verifyRes.result && verifyRes.result.code === 0) {
                  allResourceIds = _this13.allResources.map(function (r) {
                    return String(r.resource_id);
                  });
                  actualHotelsArr = verifyRes.result.data.hotels === 'all' ? _this13.hotelOptions.map(function (h) {
                    return String(h.hotel_id);
                  }) : (verifyRes.result.data.hotels || []).map(function (id) {
                    return String(id);
                  });
                  actualResourcesArr = verifyRes.result.data.resources === 'all' ? allResourceIds : (verifyRes.result.data.resources || []).map(function (id) {
                    return String(id);
                  });
                  actualHotels = new Set(actualHotelsArr);
                  actualResources = new Set(actualResourcesArr);
                  expectedHotels = new Set((_this13.selectedHotels || []).map(function (id) {
                    return String(id);
                  }));
                  expectedResources = new Set(finalResourceIds); // 使用补全后的资源进行对比（中文注释）
                  missingHotels = (0, _toConsumableArray2.default)(expectedHotels).filter(function (id) {
                    return !actualHotels.has(id);
                  });
                  missingResources = (0, _toConsumableArray2.default)(expectedResources).filter(function (id) {
                    return !actualResources.has(id);
                  });
                  console.log('[权限分配-验证] 期望酒店:', (0, _toConsumableArray2.default)(expectedHotels));
                  console.log('[权限分配-验证] 实际酒店:', (0, _toConsumableArray2.default)(actualHotels));
                  console.log('[权限分配-验证] 缺失酒店:', missingHotels);
                  console.log('[权限分配-验证] 期望功能权限:', (0, _toConsumableArray2.default)(expectedResources));
                  console.log('[权限分配-验证] 实际功能权限:', (0, _toConsumableArray2.default)(actualResources));
                  console.log('[权限分配-验证] 缺失功能权限:', missingResources);
                  if (missingHotels.length > 0 || missingResources.length > 0) {
                    console.error('[权限分配-验证] 警告：保存后数据不完整！');
                    console.error('[权限分配-验证] 缺失酒店数:', missingHotels.length);
                    console.error('[权限分配-验证] 缺失功能数:', missingResources.length);
                  } else {
                    console.log('[权限分配-验证] ✅ 验证通过：所有权限已正确保存');
                  }
                }

                // === 第4步：刷新本地缓存（如果是当前操作员） ===（中文注释）
                if (_this13.currentOperater && _this13.operaterInfo && _this13.currentOperater.operater_id === _this13.operaterInfo.operater_id) {
                  try {
                    resourcesObjs = finalResourceIds.map(function (id) {
                      var r = allById[id] || {
                        resource_id: id
                      };
                      return {
                        resource_id: String(id),
                        resource_code: r.resource_code || '',
                        resource_name: r.resource_name || ''
                      };
                    });
                    normalized = {
                      resource_ids: finalResourceIds,
                      resources: resourcesObjs
                    };
                    uni.setStorageSync('fangtai_permissions', normalized);
                    console.log('[权限分配] ✅ 已刷新本地权限缓存:', normalized);
                  } catch (e) {
                    console.warn('[权限分配] 刷新本地权限缓存失败:', e);
                  }
                }

                // === 第5步：显示成功提示并关闭弹窗 ===（中文注释）
                uni.hideLoading();

                // 使用模态框显示成功，更明显（中文注释）
                uni.showModal({
                  title: '保存成功',
                  content: "\u5DF2\u4E3A\u64CD\u4F5C\u5458\"".concat(_this13.currentOperater.name || _this13.currentOperater.account, "\"\u5206\u914D\u6743\u9650\uFF1A\n\u9152\u5E97\uFF1A").concat(_this13.selectedHotels.length, "\u4E2A\n\u529F\u80FD\uFF1A").concat(finalResourceIds.length, "\u4E2A"),
                  showCancel: false,
                  confirmText: '知道了',
                  success: function success() {
                    console.log('[权限分配] ========== 权限保存流程完成 ==========');
                    _this13.closePermissionModal();
                    _this13.loadOperaterList(); // 刷新列表（中文注释）
                  }
                });
                _context9.next = 66;
                break;
              case 61:
                _context9.prev = 61;
                _context9.t0 = _context9["catch"](4);
                uni.hideLoading();
                console.error('[权限分配] 保存权限异常:', _context9.t0);
                uni.showModal({
                  title: '保存失败',
                  content: _context9.t0.message || '网络异常，请重试',
                  showCancel: false
                });
              case 66:
              case "end":
                return _context9.stop();
            }
          }
        }, _callee9, null, [[4, 61]]);
      }))();
    },
    // 一键校验权限（逐项对后端进行 checkPermission 验证，中文注释）
    validatePermissions: function validatePermissions() {
      var _this14 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee10() {
        var hotels, resources, pairs, failed, i, item, res, ok, summary;
        return _regenerator.default.wrap(function _callee10$(_context10) {
          while (1) {
            switch (_context10.prev = _context10.next) {
              case 0:
                // 打印调试信息（中文注释）
                console.log('[权限分配] 开始校验权限: operater=', _this14.currentOperater && _this14.currentOperater.operater_id);
                // 基础校验：必须选择至少一个酒店和一个功能（中文注释）
                if (!(!_this14.selectedHotels || _this14.selectedHotels.length === 0)) {
                  _context10.next = 4;
                  break;
                }
                uni.showToast({
                  title: '请至少选择一个酒店',
                  icon: 'none'
                });
                return _context10.abrupt("return");
              case 4:
                if (!(!_this14.selectedResources || _this14.selectedResources.length === 0)) {
                  _context10.next = 7;
                  break;
                }
                uni.showToast({
                  title: '请至少选择一个功能/页面',
                  icon: 'none'
                });
                return _context10.abrupt("return");
              case 7:
                if (!(!_this14.currentOperater || !_this14.currentOperater.operater_id)) {
                  _context10.next = 10;
                  break;
                }
                uni.showToast({
                  title: '缺少操作员信息',
                  icon: 'none'
                });
                return _context10.abrupt("return");
              case 10:
                // 进入忙碌态（中文注释）
                _this14.validating = true;
                uni.showLoading({
                  title: '校验中...'
                });
                _context10.prev = 12;
                // 组合待校验的条目：按酒店×资源展开（中文注释）
                hotels = Array.from(new Set((_this14.selectedHotels || []).map(function (h) {
                  return String(h);
                }))); // 去重酒店（中文注释）
                resources = Array.from(new Set((_this14.selectedResources || []).map(function (r) {
                  return String(r);
                }))); // 去重资源（中文注释）
                // 将 resource_id 映射到 resource_code，若不存在则跳过（中文注释）
                pairs = []; // 待请求的 (hotel_id, resource_code, resource_id) 三元组（中文注释）
                resources.forEach(function (rid) {
                  var code = _this14.resourceIdToCode[String(rid)] || '';
                  if (!code) return; // 没有编码则跳过该项（中文注释）
                  hotels.forEach(function (hid) {
                    pairs.push({
                      hotel_id: String(hid),
                      resource_id: String(rid),
                      resource_code: String(code)
                    });
                  });
                });
                // 顺序执行以避免后端并发过高（中文注释）
                failed = []; // 失败项集合（中文注释）
                i = 0;
              case 19:
                if (!(i < pairs.length)) {
                  _context10.next = 35;
                  break;
                }
                // 遍历请求（中文注释）
                item = pairs[i]; // 当前条目（中文注释）
                _context10.prev = 21;
                _context10.next = 24;
                return uniCloud.callFunction({
                  // 调用云函数（中文注释）
                  name: 'operater-manage',
                  // 云函数名（中文注释）
                  data: {
                    action: 'checkPermission',
                    data: {
                      operater_id: _this14.currentOperater.operater_id,
                      resource_code: item.resource_code,
                      hotel_id: item.hotel_id
                    }
                  }
                });
              case 24:
                res = _context10.sent;
                ok = res && res.result && res.result.code === 0 && res.result.data && res.result.data.has_permission === true; // 判定通过（中文注释）
                if (!ok) {
                  // 若失败（中文注释）
                  failed.push({
                    hotel_id: item.hotel_id,
                    resource_id: item.resource_id,
                    resource_code: item.resource_code,
                    resource_name: _this14.resourceIdToName[item.resource_id] || item.resource_id,
                    res: res && res.result
                  });
                }
                _context10.next = 32;
                break;
              case 29:
                _context10.prev = 29;
                _context10.t0 = _context10["catch"](21);
                failed.push({
                  hotel_id: item.hotel_id,
                  resource_id: item.resource_id,
                  resource_code: item.resource_code,
                  resource_name: _this14.resourceIdToName[item.resource_id] || item.resource_id,
                  error: String(_context10.t0 && _context10.t0.message || _context10.t0)
                });
              case 32:
                i++;
                _context10.next = 19;
                break;
              case 35:
                // 汇总结果（中文注释）
                summary = {
                  // 摘要对象（中文注释）
                  total_checks: pairs.length,
                  failed_count: failed.length,
                  failed_items: failed
                };
                _this14.lastValidateResult = summary; // 记录（中文注释）
                console.log('[权限分配] 校验结果摘要:', summary);
                uni.hideLoading();
                if (failed.length === 0) {
                  // 全部通过（中文注释）
                  uni.showToast({
                    title: '校验通过',
                    icon: 'success'
                  });
                } else {
                  // 存在失败（中文注释）
                  // 仅提示失败条数，详细见控制台（中文注释）
                  uni.showToast({
                    title: "\u6709".concat(failed.length, "\u9879\u672A\u751F\u6548"),
                    icon: 'none'
                  });
                }
                _context10.next = 47;
                break;
              case 42:
                _context10.prev = 42;
                _context10.t1 = _context10["catch"](12);
                uni.hideLoading();
                console.error('[权限分配] 校验异常:', _context10.t1);
                uni.showToast({
                  title: '校验失败',
                  icon: 'none'
                });
              case 47:
                _context10.prev = 47;
                _this14.validating = false; // 退出忙碌态（中文注释）
                return _context10.finish(47);
              case 50:
              case "end":
                return _context10.stop();
            }
          }
        }, _callee10, null, [[12, 42, 47, 50], [21, 29]]);
      }))();
    }
  }, (0, _defineProperty2.default)(_methods, "showPermissionModal", function showPermissionModal(item) {
    var _this15 = this;
    return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee11() {
      var res, rawResources, parentIds;
      return _regenerator.default.wrap(function _callee11$(_context11) {
        while (1) {
          switch (_context11.prev = _context11.next) {
            case 0:
              _this15.currentOperater = item;
              console.log('[权限分配] 打开权限弹窗，操作员:', item);
              _context11.prev = 2;
              uni.showLoading({
                title: '加载权限中...'
              });
              _context11.next = 6;
              return uniCloud.callFunction({
                name: 'operater-manage',
                // 统一到 operater-manage（中文注释）
                data: {
                  action: 'getOperaterPermissions',
                  data: {
                    operater_id: item.operater_id
                  }
                }
              });
            case 6:
              res = _context11.sent;
              console.log('[权限分配] 云函数返回结果:', res.result);
              uni.hideLoading();
              if (res.result.code === 0) {
                _this15.selectedHotels = res.result.data.hotels === 'all' ? _this15.hotelOptions.map(function (h) {
                  return String(h.hotel_id);
                }) : (res.result.data.hotels || []).map(function (id) {
                  return String(id);
                });
                rawResources = res.result.data.resources === 'all' ? _this15.allResources.map(function (r) {
                  return String(r.resource_id);
                }) : (res.result.data.resources || []).map(function (id) {
                  return String(id);
                });
                console.log('[权限分配-调试] 从数据库读取的原始资源:', rawResources);

                // 过滤掉父级资源ID，仅保留子节点作为有效功能权限（中文注释）
                parentIds = _this15.allResources.filter(function (r) {
                  return _this15.getChildResources(r.resource_id).length > 0;
                }).map(function (r) {
                  return String(r.resource_id);
                });
                console.log('[权限分配-调试] 识别的父级资源ID:', parentIds);
                _this15.selectedResources = rawResources.filter(function (id) {
                  return !parentIds.includes(String(id));
                });
                console.log('[权限分配-调试] 过滤后的子资源:', _this15.selectedResources);
                console.log('[权限分配-调试] 被过滤掉的父级资源:', rawResources.filter(function (id) {
                  return parentIds.includes(String(id));
                }));

                // 详细调试信息：打印类型与样例值（中文注释）
                console.log('[权限分配-调试] selectedHotels 类型示例:', _this15.selectedHotels.slice(0, 3).map(function (v) {
                  return (0, _typeof2.default)(v);
                }));
                console.log('[权限分配-调试] selectedResources 类型示例:', _this15.selectedResources.slice(0, 3).map(function (v) {
                  return (0, _typeof2.default)(v);
                }));
                console.log('[权限分配-调试] allResources 总数:', _this15.allResources.length);
                console.log('[权限分配-调试] hotelOptions 总数:', _this15.hotelOptions.length);
                _this15.$nextTick(function () {
                  return _this15.$refs.permissionPopup.open();
                });
              } else {
                uni.showToast({
                  title: res.result.message || '加载权限失败',
                  icon: 'none'
                });
              }
              _context11.next = 17;
              break;
            case 12:
              _context11.prev = 12;
              _context11.t0 = _context11["catch"](2);
              uni.hideLoading();
              console.error('[权限分配] 加载权限失败:', _context11.t0);
              uni.showToast({
                title: '加载权限失败',
                icon: 'none'
              });
            case 17:
            case "end":
              return _context11.stop();
          }
        }
      }, _callee11, null, [[2, 12]]);
    }))();
  }), (0, _defineProperty2.default)(_methods, "formatTime", function formatTime(timestamp) {
    var date = new Date(timestamp);
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    var h = String(date.getHours()).padStart(2, '0');
    var min = String(date.getMinutes()).padStart(2, '0');
    return "".concat(y, "-").concat(m, "-").concat(d, " ").concat(h, ":").concat(min);
  }), (0, _defineProperty2.default)(_methods, "prevPage", function prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadOperaterList();
    }
  }), (0, _defineProperty2.default)(_methods, "nextPage", function nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadOperaterList();
    }
  }), _methods)
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"]))

/***/ }),

/***/ 443:
/*!*****************************************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue?vue&type=style&index=0&id=0b5d0314&lang=scss&scoped=true& ***!
  \*****************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--8-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--8-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-2!./node_modules/postcss-loader/src??ref--8-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/sass-loader/dist/cjs.js??ref--8-oneOf-1-4!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-5!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./operater-manage.vue?vue&type=style&index=0&id=0b5d0314&lang=scss&scoped=true& */ 444);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_operater_manage_vue_vue_type_style_index_0_id_0b5d0314_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 444:
/*!*********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--8-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--8-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-2!./node_modules/postcss-loader/src??ref--8-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/sass-loader/dist/cjs.js??ref--8-oneOf-1-4!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-5!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/operater-manage.vue?vue&type=style&index=0&id=0b5d0314&lang=scss&scoped=true& ***!
  \*********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ })

},[[436,"common/runtime","common/vendor"]]]);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/fangtai/operater-manage.js.map