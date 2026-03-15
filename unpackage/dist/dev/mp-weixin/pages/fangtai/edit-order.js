(global["webpackJsonp"] = global["webpackJsonp"] || []).push([["pages/fangtai/edit-order"],{

/***/ 472:
/*!**************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue ***!
  \**************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./edit-order.vue?vue&type=template&id=548bee0b& */ 473);
/* harmony import */ var _edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./edit-order.vue?vue&type=script&lang=js& */ 475);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__[key]; }) }(__WEBPACK_IMPORT_KEY__));
/* harmony import */ var _edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./edit-order.vue?vue&type=style&index=0&lang=scss& */ 478);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/runtime/componentNormalizer.js */ 44);

var renderjs





/* normalize component */

var component = Object(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_1__["default"],
  _edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["render"],
  _edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"],
  false,
  null,
  null,
  null,
  false,
  _edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["components"],
  renderjs
)

component.options.__file = "pages/fangtai/edit-order.vue"
/* harmony default export */ __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ 473:
/*!*********************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue?vue&type=template&id=548bee0b& ***!
  \*********************************************************************************************/
/*! exports provided: render, staticRenderFns, recyclableRender, components */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./edit-order.vue?vue&type=template&id=548bee0b& */ 474);
/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "render", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["render"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "staticRenderFns", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["staticRenderFns"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "recyclableRender", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["recyclableRender"]; });

/* harmony reexport (safe) */ __webpack_require__.d(__webpack_exports__, "components", function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_17_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_template_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_uni_app_loader_page_meta_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_template_id_548bee0b___WEBPACK_IMPORTED_MODULE_0__["components"]; });



/***/ }),

/***/ 474:
/*!*********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--17-0!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/template.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-uni-app-loader/page-meta.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue?vue&type=template&id=548bee0b& ***!
  \*********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
  var m0 = _vm.getTodayStart()
  var m2 = _vm.getTodayStart()
  var g2 = _vm.roomOrders.length
  var l1 = _vm.__map(_vm.roomOrders, function (room, index) {
    var $orig = _vm.__get_orig(room)
    var m1 = _vm.formatDateTime(room.check_in_time)
    var m3 = _vm.formatDateTime(room.check_out_time)
    var m4 = _vm.getRoomPriceDisplay(room)
    var m5 = _vm.hasDifferentPrices(index)
    var l0 =
      _vm.currentRoomIndex === index && _vm.showPriceDropdown
        ? _vm.__map(_vm.getSortedDailyPrices(), function (price, date) {
            var $orig = _vm.__get_orig(price)
            var m6 = _vm.formatDateWithWeekday(date)
            return {
              $orig: $orig,
              m6: m6,
            }
          })
        : null
    var g0 =
      _vm.currentRoomIndex === index && _vm.showPriceDropdown
        ? _vm.currentRoom &&
          _vm.currentRoom.daily_prices &&
          Object.keys(_vm.currentRoom.daily_prices).length > 0
        : null
    var g1 =
      _vm.currentRoomIndex === index && _vm.showPriceDropdown && g0
        ? Object.keys(_vm.currentRoom.daily_prices).length
        : null
    var m7 =
      _vm.currentRoomIndex === index && _vm.showPriceDropdown && g0
        ? _vm.calculateRoomTotalPrice(_vm.currentRoom)
        : null
    return {
      $orig: $orig,
      m1: m1,
      m3: m3,
      m4: m4,
      m5: m5,
      l0: l0,
      g0: g0,
      g1: g1,
      m7: m7,
    }
  })
  var g3 = _vm.roomOrders.length
  var m8 = _vm.calculateTotalDays()
  var m9 = _vm.calculateTotalPrice()
  var m10 = _vm.calculatePaymentTotal()
  var g4 = _vm.calculatePaymentTotal().toFixed(2)
  var m11 = _vm.calculateBalance()
  var g5 = _vm.calculateBalance().toFixed(2)
  if (!_vm._isMounted) {
    _vm.e0 = function ($event) {
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        _vm.orderForm,
        "tenant_type",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
    _vm.e1 = function ($event) {
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        _vm.orderForm,
        "card_type",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
    _vm.e2 = function ($event) {
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        _vm.orderForm,
        "ord_from",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
    _vm.e3 = function ($event) {
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        _vm.orderForm,
        "ord_pay_type",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
    _vm.e4 = function ($event, room) {
      var _temp = arguments[arguments.length - 1].currentTarget.dataset,
        _temp2 = _temp.eventParams || _temp["event-params"],
        room = _temp2.room
      var _temp, _temp2
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        room,
        "room_id",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
    _vm.e5 = function (e, index) {
      var args = [],
        len = arguments.length - 2
      while (len-- > 0) args[len] = arguments[len + 2]

      var _temp3 = args[args.length - 1].currentTarget.dataset,
        _temp4 = _temp3.eventParams || _temp3["event-params"],
        index = _temp4.index
      var _temp3, _temp4
      return _vm.handleCheckInDateChange(e, index)
    }
    _vm.e6 = function (e, index) {
      var args = [],
        len = arguments.length - 2
      while (len-- > 0) args[len] = arguments[len + 2]

      var _temp5 = args[args.length - 1].currentTarget.dataset,
        _temp6 = _temp5.eventParams || _temp5["event-params"],
        index = _temp6.index
      var _temp5, _temp6
      return _vm.handleCheckInDateChange(e, index)
    }
    _vm.e7 = function (e, index) {
      var args = [],
        len = arguments.length - 2
      while (len-- > 0) args[len] = arguments[len + 2]

      var _temp7 = args[args.length - 1].currentTarget.dataset,
        _temp8 = _temp7.eventParams || _temp7["event-params"],
        index = _temp8.index
      var _temp7, _temp8
      return _vm.handleCheckInDateChange(e, index)
    }
    _vm.e8 = function (e, index) {
      var args = [],
        len = arguments.length - 2
      while (len-- > 0) args[len] = arguments[len + 2]

      var _temp9 = args[args.length - 1].currentTarget.dataset,
        _temp10 = _temp9.eventParams || _temp9["event-params"],
        index = _temp10.index
      var _temp9, _temp10
      return _vm.handleCheckOutDateChange(e, index)
    }
    _vm.e9 = function (e, index) {
      var args = [],
        len = arguments.length - 2
      while (len-- > 0) args[len] = arguments[len + 2]

      var _temp11 = args[args.length - 1].currentTarget.dataset,
        _temp12 = _temp11.eventParams || _temp11["event-params"],
        index = _temp12.index
      var _temp11, _temp12
      return _vm.handleCheckOutDateChange(e, index)
    }
    _vm.e10 = function (e, index) {
      var args = [],
        len = arguments.length - 2
      while (len-- > 0) args[len] = arguments[len + 2]

      var _temp13 = args[args.length - 1].currentTarget.dataset,
        _temp14 = _temp13.eventParams || _temp13["event-params"],
        index = _temp14.index
      var _temp13, _temp14
      return _vm.handleCheckOutDateChange(e, index)
    }
    _vm.e11 = function ($event, date) {
      var _temp15 = arguments[arguments.length - 1].currentTarget.dataset,
        _temp16 = _temp15.eventParams || _temp15["event-params"],
        date = _temp16.date
      var _temp15, _temp16
      $event = $event.target.value
      return _vm.__set_model(_vm.currentRoom.daily_prices, date, $event, [])
    }
    _vm.e12 = function ($event, payment) {
      var _temp17 = arguments[arguments.length - 1].currentTarget.dataset,
        _temp18 = _temp17.eventParams || _temp17["event-params"],
        payment = _temp18.payment
      var _temp17, _temp18
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        payment,
        "pay_action",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
    _vm.e13 = function ($event, payment) {
      var _temp19 = arguments[arguments.length - 1].currentTarget.dataset,
        _temp20 = _temp19.eventParams || _temp19["event-params"],
        payment = _temp20.payment
      var _temp19, _temp20
      var $$selectedVal = Array.prototype.filter
        .call($event.target.options, function (o) {
          return o.selected
        })
        .map(function (o) {
          var val = "_value" in o ? o._value : o.value
          return val
        })
      _vm.$set(
        payment,
        "pay_type",
        $event.target.multiple ? $$selectedVal : $$selectedVal[0]
      )
    }
  }
  _vm.$mp.data = Object.assign(
    {},
    {
      $root: {
        m0: m0,
        m2: m2,
        g2: g2,
        l1: l1,
        g3: g3,
        m8: m8,
        m9: m9,
        m10: m10,
        g4: g4,
        m11: m11,
        g5: g5,
      },
    }
  )
}
var recyclableRender = false
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ 475:
/*!***************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue?vue&type=script&lang=js& ***!
  \***************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./edit-order.vue?vue&type=script&lang=js& */ 476);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_babel_loader_lib_index_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_13_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_script_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_script_lang_js___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 476:
/*!**********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--13-1!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/script.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue?vue&type=script&lang=js& ***!
  \**********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
var _slicedToArray2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/slicedToArray */ 5));
var _typeof2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/typeof */ 13));
var _toConsumableArray2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/toConsumableArray */ 18));
var _defineProperty2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/defineProperty */ 11));
var _asyncToGenerator2 = _interopRequireDefault(__webpack_require__(/*! @babel/runtime/helpers/asyncToGenerator */ 31));
function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); enumerableOnly && (symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; })), keys.push.apply(keys, symbols); } return keys; }
function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = null != arguments[i] ? arguments[i] : {}; i % 2 ? ownKeys(Object(source), !0).forEach(function (key) { (0, _defineProperty2.default)(target, key, source[key]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)) : ownKeys(Object(source)).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } return target; }
var uniDatetimePicker = function uniDatetimePicker() {
  Promise.all(/*! require.ensure | uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker */[__webpack_require__.e("common/vendor"), __webpack_require__.e("uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker")]).then((function () {
    return resolve(__webpack_require__(/*! @/uni_modules/uni-datetime-picker/components/uni-datetime-picker/uni-datetime-picker.vue */ 850));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var uniPopup = function uniPopup() {
  __webpack_require__.e(/*! require.ensure | uni_modules/uni-popup/components/uni-popup/uni-popup */ "uni_modules/uni-popup/components/uni-popup/uni-popup").then((function () {
    return resolve(__webpack_require__(/*! @/uni_modules/uni-popup/components/uni-popup/uni-popup.vue */ 485));
  }).bind(null, __webpack_require__)).catch(__webpack_require__.oe);
};
var _require = __webpack_require__(/*! ./pms-session-util.js */ 477),
  getOrderAccountIdentity = _require.getOrderAccountIdentity;
var _default = {
  props: {
    // 弹窗模式入参（中文注释）
    isModal: {
      type: Boolean,
      default: false
    },
    // 弹窗模式（中文注释）
    ordId: {
      type: String,
      default: ''
    },
    // 订单ID（中文注释）
    startDate: {
      type: String,
      default: ''
    },
    // 起始日期（中文注释）
    endDate: {
      type: String,
      default: ''
    },
    // 结束日期（中文注释）
    fromPage: {
      type: String,
      default: ''
    } // 来源页面标识：'index'=房态页，'order-list'=订单列表页（中文注释）
  },

  components: {
    uniDatetimePicker: uniDatetimePicker,
    uniPopup: uniPopup
  },
  created: function created() {
    // 弹窗模式初始化（中文注释）
    try {
      if (!this.isModal) return;
      if (!this.checkLoginStatus()) return;
      if (this.ordId) this.currentOrderId = this.ordId;
      var s = this.startDate;
      var e = this.endDate;
      if (s && e) {
        this.dateRangeParams = {
          startDate: s,
          endDate: e
        };
      }
      this.initPageData();
    } catch (e) {}
  },
  data: function data() {
    return {
      currentOrderId: '',
      // 当前订单ID（内部使用，避免与prop冲突）（中文注释）
      hotelInfo: {},
      operaterInfo: {},
      // 当前操作员信息
      operaterName: '',
      // 添加操作人姓名字段
      checkInTime: '14:00',
      checkOutTime: '12:00',
      isPageLoading: true,
      // 页面整体加载状态
      loadingText: '正在加载订单数据...',
      // 加载提示文本
      customModal: {
        show: false,
        title: '',
        content: '',
        showCancel: false,
        cancelText: '取消',
        confirmText: '确定',
        onConfirm: null
      },
      orderForm: {
        tenant_name: '',
        tenant_type: '内宾',
        card_type: '',
        card_no: '',
        phone: '',
        ord_from: '',
        ord_pay_type: '',
        ord_label: '',
        remark: '',
        total_price: 0
      },
      roomOrders: [],
      // 房间订单
      paymentOrders: [],
      // 收款记录
      availableRooms: [],
      // 可选择的房间列表
      // 证件类型选项
      cardTypeOptions: {
        内宾: ['身份证', '护照', '临时身份证', '户口本', '军官证'],
        外宾: ['港澳证', '台胞证', '外国人永久居留证', '其他']
      },
      // 客源选项
      ordFromOptions: ['携程', '去哪儿网', '飞猪', '美团', '艺龙', '同城', '途家', '大众点评', 'booking', '小猪短租', '美团酒店', '智行'],
      // 支付方式选项
      ordPayTypeOptions: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      // 标记图标选项
      labelIcons: ['🌟', '❤️', '🎯', '🎨', '🎭', '🎪', '🎢', '🎡', '🎠', '🎮'],
      currentRoom: null,
      // 当前正在编辑价格的房间
      currentRoomIndex: -1,
      // 当前正在编辑的房间索引
      showPriceDropdown: false,
      // 是否显示价格下拉菜单
      // 款项类别选项
      payActionOptions: ['收款', '收押金', '其他消费', '退款'],
      // 付款方式选项
      payTypeOptions: ['现金', '微信', '支付宝', 'POS支付', '携程代收', '去哪儿网代收', '艺龙代收', '美团代收', '飞猪代收', '途家代收', '智行', '其他'],
      // 添加日期范围参数存储
      dateRangeParams: {
        startDate: '',
        endDate: ''
      }
    };
  },
  onLoad: function onLoad(options) {
    console.log('编辑订单页面加载，接收到的参数:', options);

    // 检查登录状态
    if (!this.checkLoginStatus()) {
      return;
    }
    // 弹窗模式：优先使用 props，将值写入内部变量（中文注释）
    if (this.isModal && this.ordId) {
      this.currentOrderId = this.ordId;
    } else if (options.ord_id) {
      this.currentOrderId = options.ord_id;
      console.log('设置 ord_id:', this.currentOrderId);
    } else {
      console.error('未接收到 ord_id 参数');
      uni.showToast({
        title: '缺少订单ID参数',
        icon: 'none'
      });
      return;
    }
    // 保存日期范围参数（弹窗优先）（中文注释）
    var s = this.startDate || options.startDate;
    var e = this.endDate || options.endDate;
    if (s && e) {
      this.dateRangeParams = {
        startDate: s,
        endDate: e
      };
      console.log('保存传递的日期范围参数:', this.dateRangeParams);
    }

    // 初始化页面数据
    this.initPageData();
  },
  methods: {
    // 显示自定义弹窗
    showCustomModal: function showCustomModal(options) {
      this.customModal = {
        show: true,
        title: options.title || '提示',
        content: options.content || '',
        showCancel: options.showCancel !== false,
        cancelText: options.cancelText || '取消',
        confirmText: options.confirmText || '确定',
        onConfirm: options.onConfirm || null
      };
    },
    // 关闭自定义弹窗
    closeCustomModal: function closeCustomModal() {
      this.customModal.show = false;
    },
    // 确认自定义弹窗
    confirmCustomModal: function confirmCustomModal() {
      if (this.customModal.onConfirm) {
        this.customModal.onConfirm();
      }
      this.closeCustomModal();
    },
    // 检查登录状态
    checkLoginStatus: function checkLoginStatus() {
      var token = uni.getStorageSync('fangtai_token');
      var operaterInfo = uni.getStorageSync('fangtai_operater');
      var hotelInfo = uni.getStorageSync('fangtai_hotel');
      if (!token || !operaterInfo || !hotelInfo) {
        uni.redirectTo({
          url: '/pages/fangtai/login'
        });
        return false;
      }
      this.operaterInfo = operaterInfo;
      this.hotelInfo = hotelInfo;

      // 获取操作人姓名
      this.getOperaterName();
      return true;
    },
    // 获取操作人姓名
    getOperaterName: function getOperaterName() {
      var _this = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee() {
        var _yield$uniCloud$callF, result;
        return _regenerator.default.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                _context.prev = 0;
                _context.next = 3;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'getOperaterName',
                    operater_id: _this.operaterInfo.operater_id
                  }
                });
              case 3:
                _yield$uniCloud$callF = _context.sent;
                result = _yield$uniCloud$callF.result;
                if (result.code === 0 && result.data) {
                  _this.operaterName = result.data.name || '未知';
                }
                _context.next = 12;
                break;
              case 8:
                _context.prev = 8;
                _context.t0 = _context["catch"](0);
                console.error('获取操作人姓名失败:', _context.t0);
                _this.operaterName = '未知';
              case 12:
              case "end":
                return _context.stop();
            }
          }
        }, _callee, null, [[0, 8]]);
      }))();
    },
    // 初始化页面数据
    initPageData: function initPageData() {
      var _this2 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee2() {
        return _regenerator.default.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                _context2.prev = 0;
                _this2.isPageLoading = true;
                _this2.loadingText = '正在获取系统设置...';

                // 获取系统设置
                _context2.next = 5;
                return _this2.getSystemSettings();
              case 5:
                _this2.loadingText = '正在加载房间列表...';
                // 获取可用房间列表
                _context2.next = 8;
                return _this2.getHotelRooms();
              case 8:
                _this2.loadingText = '正在加载订单数据...';
                // 加载订单详情
                _context2.next = 11;
                return _this2.loadOrderDetail();
              case 11:
                _this2.loadingText = '页面初始化完成';

                // 延迟隐藏加载提示
                setTimeout(function () {
                  _this2.isPageLoading = false;
                }, 500);
                _context2.next = 20;
                break;
              case 15:
                _context2.prev = 15;
                _context2.t0 = _context2["catch"](0);
                console.error('初始化页面数据失败:', _context2.t0);
                _this2.isPageLoading = false;
                uni.showToast({
                  title: '数据加载失败',
                  icon: 'none'
                });
              case 20:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, null, [[0, 15]]);
      }))();
    },
    // 获取系统设置
    getSystemSettings: function getSystemSettings() {
      var _this3 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee3() {
        var _yield$uniCloud$callF2, result;
        return _regenerator.default.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                _context3.prev = 0;
                _context3.next = 3;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'getSystemSettings',
                    setting_keys: ['check_in_time', 'check_out_time']
                  }
                });
              case 3:
                _yield$uniCloud$callF2 = _context3.sent;
                result = _yield$uniCloud$callF2.result;
                if (result.code === 0 && result.data) {
                  _this3.checkInTime = result.data.check_in_time || '14:00';
                  _this3.checkOutTime = result.data.check_out_time || '12:00';
                  console.log('系统设置:', {
                    入住时间: _this3.checkInTime,
                    退房时间: _this3.checkOutTime
                  });
                }
                _context3.next = 11;
                break;
              case 8:
                _context3.prev = 8;
                _context3.t0 = _context3["catch"](0);
                console.error('获取系统设置失败:', _context3.t0);
              case 11:
              case "end":
                return _context3.stop();
            }
          }
        }, _callee3, null, [[0, 8]]);
      }))();
    },
    // 获取酒店房间列表
    getHotelRooms: function getHotelRooms() {
      var _this4 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee4() {
        var _yield$uniCloud$callF3, result;
        return _regenerator.default.wrap(function _callee4$(_context4) {
          while (1) {
            switch (_context4.prev = _context4.next) {
              case 0:
                _context4.prev = 0;
                _context4.next = 3;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'getRoomListWithSpec',
                    hotel_id: _this4.hotelInfo.hotel_id
                  }
                });
              case 3:
                _yield$uniCloud$callF3 = _context4.sent;
                result = _yield$uniCloud$callF3.result;
                if (result.code === 0) {
                  // 将房间列表转换为扁平结构
                  _this4.availableRooms = result.data.reduce(function (acc, type) {
                    var rooms = type.rooms.map(function (room) {
                      return _objectSpread(_objectSpread({}, room), {}, {
                        spec_name: type.name,
                        spec_desc: type.desc,
                        price: type.price
                      });
                    });
                    return [].concat((0, _toConsumableArray2.default)(acc), (0, _toConsumableArray2.default)(rooms));
                  }, []);
                  console.log('已加载可用房间列表:', _this4.availableRooms);
                } else {
                  uni.showToast({
                    title: result.message || '获取房间列表失败',
                    icon: 'none'
                  });
                }
                _context4.next = 12;
                break;
              case 8:
                _context4.prev = 8;
                _context4.t0 = _context4["catch"](0);
                console.error('获取房间列表失败:', _context4.t0);
                uni.showToast({
                  title: '获取房间列表失败',
                  icon: 'none'
                });
              case 12:
              case "end":
                return _context4.stop();
            }
          }
        }, _callee4, null, [[0, 8]]);
      }))();
    },
    // 加载订单详情
    loadOrderDetail: function loadOrderDetail() {
      var _this5 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee5() {
        var result, orderData, now, tomorrow, _this5$checkInTime$sp, _this5$checkInTime$sp2, checkInHours, checkInMinutes, _this5$checkOutTime$s, _this5$checkOutTime$s2, checkOutHours, checkOutMinutes;
        return _regenerator.default.wrap(function _callee5$(_context5) {
          while (1) {
            switch (_context5.prev = _context5.next) {
              case 0:
                _context5.prev = 0;
                console.log('开始加载订单详情，ord_id:', _this5.currentOrderId);
                _context5.next = 4;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'getOrderDetail',
                    ord_id: _this5.currentOrderId
                  }
                });
              case 4:
                result = _context5.sent;
                console.log('云函数调用完成，原始结果:', result);
                if (result.result && result.result.code === 0) {
                  console.log('云函数调用成功，开始处理数据');
                  orderData = result.result.data; // 输出房间订单的原始数据，检查 is_assigned 字段
                  console.log('房间订单原始数据:', orderData.roomOrders);

                  // 填充订单基本信息
                  _this5.orderForm = {
                    tenant_name: orderData.orderInfo.tenant_name || '',
                    tenant_type: orderData.orderInfo.tenant_type || '内宾',
                    card_type: orderData.orderInfo.card_type || '',
                    card_no: orderData.orderInfo.card_no || '',
                    phone: orderData.orderInfo.phone_no || '',
                    ord_from: orderData.orderInfo.ord_from || '',
                    ord_pay_type: orderData.orderInfo.ord_pay_type || '',
                    ord_label: orderData.orderInfo.ord_label || '',
                    remark: orderData.orderInfo.remark || '',
                    total_price: orderData.orderInfo.total_price || 0
                  };

                  // 填充房间订单信息
                  _this5.roomOrders = (orderData.roomOrders || []).map(function (room) {
                    var dailyPrices = {};

                    // 安全处理daily_prices的解析
                    if (room.daily_prices) {
                      if (typeof room.daily_prices === 'string') {
                        try {
                          dailyPrices = JSON.parse(room.daily_prices);
                        } catch (e) {
                          console.warn('解析daily_prices失败:', e, room.daily_prices);
                          dailyPrices = {};
                        }
                      } else if ((0, _typeof2.default)(room.daily_prices) === 'object') {
                        dailyPrices = room.daily_prices;
                      }
                    }

                    // 处理 is_assigned 字段，确保正确反映分房状态
                    // 严格判断：只有明确为 true 时才是已分房，其他情况（false/undefined/null）都是未分房
                    var isAssigned = room.is_assigned === true;
                    console.log("\u623F\u95F4 ".concat(room.room_number, " \u7684 is_assigned \u72B6\u6001:"), {
                      原始值: room.is_assigned,
                      原始值类型: (0, _typeof2.default)(room.is_assigned),
                      处理后: isAssigned,
                      显示文本: isAssigned ? '已分房' : '未分房'
                    });
                    return {
                      ord_room_id: room.ord_room_id,
                      // 房间明细ID（用于后台精确比对，中文注释）
                      room_id: room.room_id,
                      room_number: room.room_number,
                      spec_name: room.spec_name,
                      check_in_time: new Date(room.check_in_time_str).getTime(),
                      check_out_time: new Date(room.check_out_time_str).getTime(),
                      room_night_price: parseFloat(room.room_night_price) || 0,
                      daily_prices: dailyPrices,
                      is_assigned: isAssigned // 添加 is_assigned 字段，严格判断
                    };
                  });

                  // 填充收款记录信息
                  _this5.paymentOrders = (orderData.paymentOrders || []).map(function (payment) {
                    return {
                      ord_payments_id: payment.ord_payments_id,
                      pay_action: payment.pay_action || '',
                      pay_type: payment.pay_type || '',
                      pay_amount: payment.pay_amount || '',
                      pay_remark: payment.pay_remark || ''
                    };
                  });

                  // 如果没有收款记录，创建一个默认的
                  if (_this5.paymentOrders.length === 0) {
                    _this5.paymentOrders = [{
                      pay_action: '',
                      pay_type: '',
                      pay_amount: '',
                      pay_remark: ''
                    }];
                  }

                  // 如果没有房间订单，创建一个默认的
                  if (_this5.roomOrders.length === 0) {
                    now = new Date();
                    tomorrow = new Date(now);
                    tomorrow.setDate(tomorrow.getDate() + 1);

                    // 设置默认的入住和退房时间
                    _this5$checkInTime$sp = _this5.checkInTime.split(':'), _this5$checkInTime$sp2 = (0, _slicedToArray2.default)(_this5$checkInTime$sp, 2), checkInHours = _this5$checkInTime$sp2[0], checkInMinutes = _this5$checkInTime$sp2[1];
                    _this5$checkOutTime$s = _this5.checkOutTime.split(':'), _this5$checkOutTime$s2 = (0, _slicedToArray2.default)(_this5$checkOutTime$s, 2), checkOutHours = _this5$checkOutTime$s2[0], checkOutMinutes = _this5$checkOutTime$s2[1];
                    now.setHours(parseInt(checkInHours), parseInt(checkInMinutes), 0, 0);
                    tomorrow.setHours(parseInt(checkOutHours), parseInt(checkOutMinutes), 0, 0);
                    _this5.roomOrders = [{
                      room_id: '',
                      check_in_time: now.getTime(),
                      check_out_time: tomorrow.getTime(),
                      room_night_price: 0,
                      daily_prices: {}
                    }];
                  }
                  console.log('订单数据加载完成:', {
                    订单信息: _this5.orderForm,
                    房间订单: _this5.roomOrders,
                    收款记录: _this5.paymentOrders
                  });
                } else {
                  console.error('云函数返回错误:', result.result);
                  uni.showToast({
                    title: result.result.message || '加载订单详情失败',
                    icon: 'none'
                  });
                }
                _context5.next = 13;
                break;
              case 9:
                _context5.prev = 9;
                _context5.t0 = _context5["catch"](0);
                console.error('加载订单详情异常:', _context5.t0);
                uni.showToast({
                  title: '加载失败: ' + _context5.t0.message,
                  icon: 'none'
                });
              case 13:
              case "end":
                return _context5.stop();
            }
          }
        }, _callee5, null, [[0, 9]]);
      }))();
    },
    // 更新订单
    updateOrder: function updateOrder() {
      var _this6 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee6() {
        var _loop, i, _ret, validPayments, _i, payment, internalConflicts, groupByRoom, _i3, room, conflictResult, roomNumber, conflictMessage;
        return _regenerator.default.wrap(function _callee6$(_context6) {
          while (1) {
            switch (_context6.prev = _context6.next) {
              case 0:
                if (!(!_this6.orderForm.tenant_name || !_this6.orderForm.tenant_name.trim())) {
                  _context6.next = 3;
                  break;
                }
                uni.showToast({
                  title: '请输入客人姓名',
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 3:
                if (!(!_this6.orderForm.tenant_type || !_this6.orderForm.tenant_type.trim())) {
                  _context6.next = 6;
                  break;
                }
                uni.showToast({
                  title: '请选择住客类型',
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 6:
                if (!(!_this6.orderForm.ord_from || !_this6.orderForm.ord_from.trim())) {
                  _context6.next = 9;
                  break;
                }
                uni.showToast({
                  title: '请选择客户来源',
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 9:
                if (!(!_this6.orderForm.ord_pay_type || !_this6.orderForm.ord_pay_type.trim())) {
                  _context6.next = 12;
                  break;
                }
                uni.showToast({
                  title: '请选择支付方式',
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 12:
                if (!(!_this6.roomOrders || _this6.roomOrders.length === 0)) {
                  _context6.next = 15;
                  break;
                }
                uni.showToast({
                  title: '请至少添加一个房间',
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 15:
                _loop = function _loop(i) {
                  var room = _this6.roomOrders[i];
                  if (!room.room_id) {
                    uni.showToast({
                      title: "\u8BF7\u9009\u62E9\u7B2C".concat(i + 1, "\u4E2A\u623F\u95F4"),
                      icon: 'none',
                      duration: 2000
                    });
                    return {
                      v: void 0
                    };
                  }
                  if (!room.check_in_time) {
                    uni.showToast({
                      title: "\u8BF7\u8BBE\u7F6E\u7B2C".concat(i + 1, "\u4E2A\u623F\u95F4\u7684\u5165\u4F4F\u65F6\u95F4"),
                      icon: 'none',
                      duration: 2000
                    });
                    return {
                      v: void 0
                    };
                  }
                  if (!room.check_out_time) {
                    uni.showToast({
                      title: "\u8BF7\u8BBE\u7F6E\u7B2C".concat(i + 1, "\u4E2A\u623F\u95F4\u7684\u79BB\u5E97\u65F6\u95F4"),
                      icon: 'none',
                      duration: 2000
                    });
                    return {
                      v: void 0
                    };
                  }

                  // 验证入住时间和离店时间的合理性
                  if (room.check_out_time <= room.check_in_time) {
                    uni.showToast({
                      title: "\u7B2C".concat(i + 1, "\u4E2A\u623F\u95F4\u7684\u79BB\u5E97\u65F6\u95F4\u5FC5\u987B\u665A\u4E8E\u5165\u4F4F\u65F6\u95F4"),
                      icon: 'none',
                      duration: 2000
                    });
                    return {
                      v: void 0
                    };
                  }

                  // 验证间夜价格：要求该房间每个间夜都必须设置价格（中文注释）
                  var dailyPrices = room.daily_prices || {};
                  var priceDates = Object.keys(dailyPrices);
                  // 先检查是否至少有一晚价格（中文注释）
                  var totalPrice = priceDates.length > 0 ? priceDates.reduce(function (sum, d) {
                    return sum + (parseFloat(dailyPrices[d]) || 0);
                  }, 0) : 0;
                  if (totalPrice <= 0) {
                    uni.showToast({
                      title: "\u8BF7\u8BBE\u7F6E\u7B2C".concat(i + 1, "\u4E2A\u623F\u95F4\u7684\u95F4\u591C\u4EF7\u683C"),
                      icon: 'none',
                      duration: 2000
                    });
                    return {
                      v: void 0
                    };
                  }
                  // 再逐日检查：只要有任意一天未填写或金额<=0，则不允许提交（中文注释）
                  for (var dIndex = 0; dIndex < priceDates.length; dIndex++) {
                    var dateKey = priceDates[dIndex];
                    var priceVal = parseFloat(dailyPrices[dateKey]);
                    if (!priceVal || priceVal <= 0) {
                      uni.showToast({
                        title: "\u7B2C".concat(i + 1, "\u4E2A\u623F\u95F4 ").concat(dateKey, " \u672A\u8BBE\u7F6E\u4EF7\u683C"),
                        icon: 'none',
                        duration: 2000
                      });
                      return {
                        v: void 0
                      };
                    }
                  }
                };
                i = 0;
              case 17:
                if (!(i < _this6.roomOrders.length)) {
                  _context6.next = 24;
                  break;
                }
                _ret = _loop(i);
                if (!((0, _typeof2.default)(_ret) === "object")) {
                  _context6.next = 21;
                  break;
                }
                return _context6.abrupt("return", _ret.v);
              case 21:
                i++;
                _context6.next = 17;
                break;
              case 24:
                // 收款信息验证
                validPayments = _this6.paymentOrders.filter(function (payment) {
                  return payment.pay_action || payment.pay_type || payment.pay_amount;
                }); // 验证每个有内容的收款记录的必填项
                _i = 0;
              case 26:
                if (!(_i < validPayments.length)) {
                  _context6.next = 40;
                  break;
                }
                payment = validPayments[_i];
                if (payment.pay_action) {
                  _context6.next = 31;
                  break;
                }
                uni.showToast({
                  title: "\u8BF7\u9009\u62E9\u7B2C".concat(_i + 1, "\u6761\u6536\u6B3E\u8BB0\u5F55\u7684\u6B3E\u9879\u7C7B\u522B"),
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 31:
                if (payment.pay_type) {
                  _context6.next = 34;
                  break;
                }
                uni.showToast({
                  title: "\u8BF7\u9009\u62E9\u7B2C".concat(_i + 1, "\u6761\u6536\u6B3E\u8BB0\u5F55\u7684\u4ED8\u6B3E\u65B9\u5F0F"),
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 34:
                if (!(!payment.pay_amount || parseFloat(payment.pay_amount) <= 0)) {
                  _context6.next = 37;
                  break;
                }
                uni.showToast({
                  title: "\u8BF7\u8F93\u5165\u7B2C".concat(_i + 1, "\u6761\u6536\u6B3E\u8BB0\u5F55\u7684\u91D1\u989D"),
                  icon: 'none',
                  duration: 2000
                });
                return _context6.abrupt("return");
              case 37:
                _i++;
                _context6.next = 26;
                break;
              case 40:
                // 0. 先做本地"同一房间内部时间段重叠"检查，发现则阻止提交（中文注释）
                // 注意：只检查已分房（is_assigned=true）的房间，未分房的不参与验证
                console.log('========== 开始内部冲突检测 ==========');
                console.log('所有房间信息:', JSON.stringify(_this6.roomOrders.map(function (r) {
                  return {
                    room_id: r.room_id,
                    room_number: r.room_number,
                    is_assigned: r.is_assigned,
                    check_in: r.check_in_time,
                    check_out: r.check_out_time
                  };
                }), null, 2));
                internalConflicts = []; // 用于收集冲突信息（中文注释）
                groupByRoom = {}; // room_id -> 区间数组（中文注释）
                _this6.roomOrders.forEach(function (room, idx) {
                  // 遍历所有房间行（中文注释）
                  if (!room || !room.room_id || !room.check_in_time || !room.check_out_time) {
                    console.log("\u623F\u95F4 ".concat(idx, " \u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8DF3\u8FC7"));
                    return; // 跳过不完整数据（中文注释）
                  }

                  // 只对已分房（is_assigned=true）的房间进行内部冲突检测
                  console.log("\u623F\u95F4 ".concat(room.room_number || room.room_id, ": is_assigned=").concat(room.is_assigned, ", \u7C7B\u578B=").concat((0, _typeof2.default)(room.is_assigned), ", \u4E25\u683C\u76F8\u7B49true=").concat(room.is_assigned === true));
                  if (room.is_assigned !== true) {
                    console.log("\u2713 \u8DF3\u8FC7\u672A\u5206\u623F\u623F\u95F4 ".concat(room.room_number || room.room_id, " \u7684\u5185\u90E8\u51B2\u7A81\u68C0\u6D4B"));
                    return;
                  }
                  console.log("\u2713 \u5C06\u623F\u95F4 ".concat(room.room_number || room.room_id, " \u52A0\u5165\u5185\u90E8\u51B2\u7A81\u68C0\u6D4B"));
                  var start = new Date(room.check_in_time).getTime(); // 计算开始时间戳（中文注释）
                  var end = new Date(room.check_out_time).getTime(); // 计算结束时间戳（中文注释）
                  if (!groupByRoom[room.room_id]) groupByRoom[room.room_id] = []; // 初始化分组（中文注释）
                  groupByRoom[room.room_id].push({
                    start: start,
                    end: end,
                    room: room
                  }); // 推入该房间的时间段（中文注释）
                });

                Object.values(groupByRoom).forEach(function (list) {
                  // 对每个房间的时间段进行检查（中文注释）
                  list.sort(function (a, b) {
                    return a.start - b.start;
                  }); // 按开始时间排序（中文注释）
                  for (var _i2 = 1; _i2 < list.length; _i2++) {
                    // 线性检测相邻区间（中文注释）
                    var prev = list[_i2 - 1]; // 上一个区间（中文注释）
                    var curr = list[_i2]; // 当前区间（中文注释）
                    if (curr.start < prev.end) {
                      // 发生重叠（允许相等视为连续，不重叠）（中文注释）
                      var roomLabel = curr.room.room_number || curr.room.room_id; // 房间号展示（中文注释）
                      internalConflicts.push("".concat(roomLabel, " \u65F6\u95F4\u51B2\u7A81\uFF1A").concat(_this6.formatDateTime(prev.start), " - ").concat(_this6.formatDateTime(prev.end), " \u4E0E ").concat(_this6.formatDateTime(curr.start), " - ").concat(_this6.formatDateTime(curr.end))); // 记录冲突文案（中文注释）
                    }
                  }
                });
                if (!(internalConflicts.length > 0)) {
                  _context6.next = 49;
                  break;
                }
                // 如存在冲突（中文注释）
                uni.showModal({
                  // 弹出提示并阻止提交（中文注释）
                  title: '时间冲突',
                  // 标题（中文注释）
                  content: "\u68C0\u6D4B\u5230\u540C\u4E00\u623F\u95F4\u5185\u5B58\u5728\u91CD\u53E0\u65F6\u95F4\u6BB5\uFF0C\u65E0\u6CD5\u4FDD\u5B58\uFF1A\n\n".concat(internalConflicts.join('\n')),
                  // 内容（中文注释）
                  showCancel: false // 不提供取消（中文注释）
                });
                return _context6.abrupt("return");
              case 49:
                // 1. 检查房间与库中其它订单的时间冲突（排除自身），防止跨订单冲突（中文注释）
                console.log('========== 开始跨订单冲突检测 ==========');
                _i3 = 0;
              case 51:
                if (!(_i3 < _this6.roomOrders.length)) {
                  _context6.next = 84;
                  break;
                }
                room = _this6.roomOrders[_i3];
                console.log("\n\u623F\u95F4 ".concat(_i3 + 1, "/").concat(_this6.roomOrders.length, ":"));
                console.log("  - \u623F\u95F4\u53F7: ".concat(room.room_number || room.room_id));
                console.log("  - is_assigned: ".concat(room.is_assigned, " (\u7C7B\u578B: ").concat((0, _typeof2.default)(room.is_assigned), ")"));
                console.log("  - \u4E25\u683C\u76F8\u7B49true: ".concat(room.is_assigned === true));
                console.log("  - \u5165\u4F4F\u65F6\u95F4: ".concat(room.check_in_time));
                console.log("  - \u9000\u623F\u65F6\u95F4: ".concat(room.check_out_time));

                // 只对已分房（is_assigned = true）的房间进行时间冲突检测
                if (!(room.is_assigned === true)) {
                  _context6.next = 80;
                  break;
                }
                console.log("  \u2713 \u5F00\u59CB\u68C0\u67E5\u5DF2\u5206\u623F\u623F\u95F4\u7684\u65F6\u95F4\u51B2\u7A81");
                _context6.next = 63;
                return _this6.checkRoomTimeConflictWithDetails(room.room_id, room.check_in_time, room.check_out_time, _this6.currentOrderId // 传递当前订单ID，排除自己（中文注释）
                );
              case 63:
                conflictResult = _context6.sent;
                console.log("  - \u51B2\u7A81\u68C0\u6D4B\u7ED3\u679C:", conflictResult);
                if (!conflictResult.hasConflict) {
                  _context6.next = 77;
                  break;
                }
                console.log("  \u2717 \u53D1\u73B0\u65F6\u95F4\u51B2\u7A81\uFF01");
                console.log("  - \u51B2\u7A81\u8BA2\u5355\u6570\u91CF: ".concat(conflictResult.conflictOrders.length));
                console.log("  - \u51B2\u7A81\u8BA2\u5355\u8BE6\u60C5:", conflictResult.conflictOrders);

                // 构建详细的冲突提示信息
                roomNumber = room.room_number || "\u623F\u95F4ID: ".concat(room.room_id);
                conflictMessage = "\u623F\u95F4\"".concat(roomNumber, "\"\u5728\u6240\u9009\u65F6\u95F4\u6BB5\u5185\u5DF2\u88AB\u5360\u7528\uFF0C\u65E0\u6CD5\u4FDD\u5B58\uFF1A\n\n");
                conflictResult.conflictOrders.forEach(function (order, index) {
                  var tenantName = order.tenant_name || '未知客人';
                  var ordId = order.ord_id || '未知订单';
                  conflictMessage += "".concat(index + 1, ". \u8BA2\u5355\u53F7: ").concat(ordId, "\n");
                  conflictMessage += "   \u5BA2\u4EBA\u59D3\u540D: ".concat(tenantName, "\n");
                  conflictMessage += "   \u65F6\u95F4: ".concat(_this6.formatDateTime(order.check_in_time), " \u81F3 ").concat(_this6.formatDateTime(order.check_out_time), "\n\n");
                });

                // 关闭加载状态，确保弹窗不被遮罩层遮挡
                _this6.isPageLoading = false;

                // 使用自定义高层级弹窗
                _this6.showCustomModal({
                  title: '时间冲突',
                  content: conflictMessage,
                  showCancel: false,
                  confirmText: '确定'
                });
                return _context6.abrupt("return");
              case 77:
                console.log("  \u2713 \u65E0\u65F6\u95F4\u51B2\u7A81");
              case 78:
                _context6.next = 81;
                break;
              case 80:
                // 未分房的房间跳过时间冲突检测
                console.log("  \u23ED\uFE0F \u8DF3\u8FC7\u672A\u5206\u623F\u623F\u95F4\u7684\u8DE8\u8BA2\u5355\u51B2\u7A81\u68C0\u6D4B");
              case 81:
                _i3++;
                _context6.next = 51;
                break;
              case 84:
                console.log('房间时间冲突检查通过');

                // 2. 直接按"一单多房"更新，不再弹出分割提示（中文注释）
                _context6.prev = 85;
                _context6.next = 88;
                return _this6.updateSingleOrder({
                  rooms: _this6.roomOrders
                });
              case 88:
                return _context6.abrupt("return");
              case 91:
                _context6.prev = 91;
                _context6.t0 = _context6["catch"](85);
                console.error('保存订单失败:', _context6.t0); // 打印错误（中文注释）
                uni.showToast({
                  title: '保存失败: ' + _context6.t0.message,
                  icon: 'none'
                }); // 显示失败提示（中文注释）
                return _context6.abrupt("return");
              case 96:
              case "end":
                return _context6.stop();
            }
          }
        }, _callee6, null, [[85, 91]]);
      }))();
    },
    // 检查房间时间冲突（返回详细信息）
    checkRoomTimeConflictWithDetails: function checkRoomTimeConflictWithDetails(roomId, checkInTime, checkOutTime, currentOrderId) {
      var _this7 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee7() {
        var result, hasConflict, conflictOrders;
        return _regenerator.default.wrap(function _callee7$(_context7) {
          while (1) {
            switch (_context7.prev = _context7.next) {
              case 0:
                _context7.prev = 0;
                console.log("\u68C0\u67E5\u623F\u95F4".concat(roomId, "\u7684\u65F6\u95F4\u51B2\u7A81:"), {
                  checkInTime: new Date(checkInTime).toISOString(),
                  checkOutTime: new Date(checkOutTime).toISOString(),
                  currentOrderId: currentOrderId
                });
                _context7.next = 4;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'checkRoomTimeConflictWithDetails',
                    data: {
                      room_id: roomId,
                      hotel_id: _this7.hotelInfo.hotel_id,
                      check_in_time: checkInTime,
                      check_out_time: checkOutTime,
                      current_order_id: currentOrderId // 排除当前订单
                    }
                  }
                });
              case 4:
                result = _context7.sent;
                if (!(result.result && result.result.code === 0)) {
                  _context7.next = 12;
                  break;
                }
                hasConflict = result.result.data.hasConflict;
                conflictOrders = result.result.data.conflictOrders || [];
                console.log("\u623F\u95F4".concat(roomId, "\u65F6\u95F4\u51B2\u7A81\u68C0\u67E5\u7ED3\u679C:"), {
                  hasConflict: hasConflict,
                  conflictCount: conflictOrders.length
                });
                return _context7.abrupt("return", {
                  hasConflict: hasConflict,
                  conflictOrders: conflictOrders
                });
              case 12:
                console.error('检查房间时间冲突失败:', result.result);
                return _context7.abrupt("return", {
                  hasConflict: false,
                  conflictOrders: []
                });
              case 14:
                _context7.next = 20;
                break;
              case 16:
                _context7.prev = 16;
                _context7.t0 = _context7["catch"](0);
                console.error('检查房间时间冲突异常:', _context7.t0);
                return _context7.abrupt("return", {
                  hasConflict: false,
                  conflictOrders: []
                });
              case 20:
              case "end":
                return _context7.stop();
            }
          }
        }, _callee7, null, [[0, 16]]);
      }))();
    },
    // 检查房间时间冲突（旧方法，保留兼容性）
    checkRoomTimeConflict: function checkRoomTimeConflict(roomId, checkInTime, checkOutTime, currentOrderId) {
      var _this8 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee8() {
        var result;
        return _regenerator.default.wrap(function _callee8$(_context8) {
          while (1) {
            switch (_context8.prev = _context8.next) {
              case 0:
                _context8.next = 2;
                return _this8.checkRoomTimeConflictWithDetails(roomId, checkInTime, checkOutTime, currentOrderId);
              case 2:
                result = _context8.sent;
                return _context8.abrupt("return", result.hasConflict);
              case 4:
              case "end":
                return _context8.stop();
            }
          }
        }, _callee8);
      }))();
    },
    // 显示分割订单确认对话框
    showSplitOrderConfirmation: function showSplitOrderConfirmation(groupedOrders) {
      return new Promise(function (resolve) {
        // 构建确认信息
        var confirmContent = "\u68C0\u6D4B\u5230".concat(groupedOrders.length, "\u4E2A\u4E0D\u8FDE\u8D2F\u7684\u65E5\u671F\u6BB5\uFF0C\u9700\u8981\u5206\u5272\u4E3A").concat(groupedOrders.length, "\u4E2A\u72EC\u7ACB\u8BA2\u5355\uFF1A\n\n");
        groupedOrders.forEach(function (group, index) {
          var roomInfo = group.rooms.map(function (room) {
            var checkInDate = new Date(room.check_in_time).toLocaleDateString('zh-CN');
            var checkOutDate = new Date(room.check_out_time).toLocaleDateString('zh-CN');
            return "".concat(room.room_id, "(").concat(checkInDate, "-").concat(checkOutDate, ")");
          }).join('、');
          confirmContent += "\u8BA2\u5355".concat(index + 1, ": ").concat(roomInfo, "\n");
        });
        confirmContent += '\n是否确认分割订单？';
        uni.showModal({
          title: '确认分割订单',
          content: confirmContent,
          confirmText: '确认分割',
          cancelText: '取消',
          success: function success(res) {
            resolve(res.confirm);
          }
        });
      });
    },
    // 更新单个订单（原有逻辑）
    updateSingleOrder: function updateSingleOrder(group) {
      var _this9 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee9() {
        var roomOrders, validPayments, paymentOrders, orderData, account_type, account_id, accountIdentity, result;
        return _regenerator.default.wrap(function _callee9$(_context9) {
          while (1) {
            switch (_context9.prev = _context9.next) {
              case 0:
                console.log('========== 开始准备保存数据 ==========');
                console.log('原始房间数据 group.rooms:', group.rooms);

                // 准备房间订单数据（保留原有 ord_room_id/房号/房型，便于后台精确比对与日志展示，中文注释）
                roomOrders = group.rooms.map(function (room, index) {
                  var isAssignedValue = room.is_assigned === true;
                  console.log("\u623F\u95F4 ".concat(index + 1, " (").concat(room.room_number, ") \u7684 is_assigned \u5904\u7406:"), {
                    原始值: room.is_assigned,
                    原始值类型: (0, _typeof2.default)(room.is_assigned),
                    处理后: isAssignedValue,
                    将要保存: isAssignedValue
                  });
                  return {
                    ord_room_id: room.ord_room_id,
                    // 旧房间明细ID（如有，则视为更新而非新增，中文注释）
                    room_id: room.room_id,
                    room_number: room.room_number,
                    spec_name: room.spec_name,
                    check_in_time: room.check_in_time,
                    check_in_time_str: _this9.formatDateTime(room.check_in_time),
                    check_out_time: room.check_out_time,
                    check_out_time_str: _this9.formatDateTime(room.check_out_time),
                    room_night_price: parseFloat(room.room_night_price) || 0,
                    daily_prices: room.daily_prices || {},
                    room_status: '已预订',
                    is_assigned: isAssignedValue // 保存 is_assigned 字段，严格判断
                  };
                });

                console.log('准备发送到云函数的 roomOrders 数据:', JSON.stringify(roomOrders, null, 2));

                // 准备收款记录数据（只保存有效的收款记录）
                validPayments = _this9.paymentOrders.filter(function (payment) {
                  return payment.pay_action || payment.pay_type || payment.pay_amount;
                });
                paymentOrders = validPayments.map(function (payment) {
                  return {
                    ord_payments_id: payment.ord_payments_id,
                    // 旧收款明细ID（如有，则视为更新，中文注释）
                    pay_action: payment.pay_action,
                    pay_type: payment.pay_type,
                    pay_amount: parseFloat(payment.pay_amount),
                    pay_remark: payment.pay_remark || '',
                    operator_id: _this9.operaterInfo.operater_id // 创建/修改收款记录的操作员ID（中文注释）
                  };
                }); // 计算总价

                _this9.orderForm.total_price = parseFloat(_this9.calculateTotalPrice());

                // 准备订单数据
                orderData = {
                  ord_id: _this9.currentOrderId,
                  // 添加订单ID用于更新（中文注释）
                  tenant_name: _this9.orderForm.tenant_name,
                  tenant_type: _this9.orderForm.tenant_type,
                  card_type: _this9.orderForm.card_type || '',
                  card_no: _this9.orderForm.card_no || '',
                  phone_no: _this9.orderForm.phone,
                  // 数据库字段是phone_no
                  ord_from: _this9.orderForm.ord_from,
                  ord_pay_type: _this9.orderForm.ord_pay_type,
                  ord_label: _this9.orderForm.ord_label || '',
                  remark: _this9.orderForm.remark || '',
                  total_price: _this9.orderForm.total_price,
                  hotel_id: _this9.hotelInfo.hotel_id
                };
                _context9.prev = 8;
                _this9.isPageLoading = true;
                _this9.loadingText = '正在保存订单...';

                // 统一带上当前会话的账户身份，用于 fangtai_ord_logs（中文注释）
                _context9.prev = 11;
                accountIdentity = getOrderAccountIdentity(_this9.operaterInfo && _this9.operaterInfo.operater_id);
                account_type = accountIdentity.account_type;
                account_id = accountIdentity.account_id;
                _context9.next = 23;
                break;
              case 17:
                _context9.prev = 17;
                _context9.t0 = _context9["catch"](11);
                console.error('[edit-order] 获取账号身份失败:', _context9.t0.message);
                _this9.isPageLoading = false;
                uni.showModal({
                  title: '会话异常',
                  content: _context9.t0.message || '会话异常，请重新登录',
                  showCancel: false,
                  confirmText: '重新登录',
                  success: function success() {
                    uni.redirectTo({
                      url: '/pages/fangtai/login'
                    });
                  }
                });
                return _context9.abrupt("return");
              case 23:
                console.log('========== 调用云函数 updateOrder ==========');
                console.log('发送的数据:', {
                  action: 'updateOrder',
                  orderData: orderData,
                  roomOrders: roomOrders,
                  paymentOrders: paymentOrders,
                  operater_id: _this9.operaterInfo.operater_id
                });
                _context9.next = 27;
                return uniCloud.callFunction({
                  name: 'fangtai-manage',
                  data: {
                    action: 'updateOrder',
                    orderData: orderData,
                    roomOrders: roomOrders,
                    paymentOrders: paymentOrders,
                    operater_id: _this9.operaterInfo.operater_id,
                    // 添加操作员ID参数
                    account_type: account_type,
                    account_id: account_id
                  }
                });
              case 27:
                result = _context9.sent;
                console.log('========== 云函数返回结果 ==========');
                console.log('完整返回:', result);
                console.log('result.result:', result.result);
                if (result.result && result.result.code === 0) {
                  console.log('✅ 保存成功！');
                  // 更新成功后的处理（根据模式不同有不同逻辑，中文注释）
                  console.log('[DEBUG-EditOrder] ===== 编辑订单成功 =====');
                  console.log('[DEBUG-EditOrder] 当前模式:', _this9.isModal ? '弹窗模式' : '页面模式');
                  console.log('[DEBUG-EditOrder] fromPage:', _this9.fromPage);
                  setTimeout(function () {
                    uni.showToast({
                      title: '保存成功',
                      icon: 'success',
                      duration: 1500,
                      success: function success() {
                        // 弹窗模式：只通知父组件刷新，不跳转页面（中文注释）
                        if (_this9.isModal) {
                          console.log('[DEBUG-EditOrder] 弹窗模式：emit success 事件，携带 fromPage:', _this9.fromPage);
                          _this9.$emit('success', {
                            action: 'edit_order',
                            ordId: _this9.currentOrderId,
                            fromPage: _this9.fromPage
                          });
                          // 延迟关闭弹窗，让用户看到成功提示（中文注释）
                          setTimeout(function () {
                            console.log('[DEBUG-EditOrder] 弹窗模式：emit close 事件');
                            _this9.$emit('close');
                          }, 1500);
                        } else {
                          // 页面模式：跳转回上一页并携带日期范围参数（中文注释）
                          console.log('[DEBUG-EditOrder] 页面模式：跳转到上一页');
                          setTimeout(function () {
                            _this9.navigateBackWithDateRange();
                          }, 1500);
                        }
                      }
                    });
                  }, 100);
                } else {
                  _this9.isPageLoading = false;
                  uni.showToast({
                    title: result.result && result.result.message || '保存失败',
                    icon: 'none',
                    duration: 2000
                  });
                }
                _context9.next = 39;
                break;
              case 34:
                _context9.prev = 34;
                _context9.t1 = _context9["catch"](8);
                _this9.isPageLoading = false;
                console.error('更新订单失败:', _context9.t1);
                uni.showToast({
                  title: '保存失败',
                  icon: 'none',
                  duration: 2000
                });
              case 39:
              case "end":
                return _context9.stop();
            }
          }
        }, _callee9, null, [[8, 34], [11, 17]]);
      }))();
    },
    // 返回上一页
    goBack: function goBack() {
      if (this.isModal) {
        this.$emit('close');
      } else {
        this.navigateBackWithDateRange();
      }
    },
    // 携带日期范围参数返回上一页
    navigateBackWithDateRange: function navigateBackWithDateRange() {
      if (this.dateRangeParams.startDate && this.dateRangeParams.endDate) {
        console.log('返回上一页并携带日期范围参数:', this.dateRangeParams);
        uni.redirectTo({
          url: "/pages/fangtai/index?startDate=".concat(this.dateRangeParams.startDate, "&endDate=").concat(this.dateRangeParams.endDate)
        });
      } else {
        console.log('没有日期范围参数，直接返回上一页');
        uni.navigateBack({
          delta: 1
        });
      }
    },
    // 处理住客类型变更
    handleTenantTypeChange: function handleTenantTypeChange() {
      // 重置证件类型
      this.orderForm.card_type = '';
    },
    // 选择标记
    selectLabel: function selectLabel(icon) {
      this.orderForm.ord_label = icon;
    },
    // 修改房间选择处理方法
    handleRoomChange: function handleRoomChange(index, event) {
      var _this10 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee10() {
        var roomId, selectedRoom;
        return _regenerator.default.wrap(function _callee10$(_context10) {
          while (1) {
            switch (_context10.prev = _context10.next) {
              case 0:
                roomId = event.target.value;
                selectedRoom = _this10.availableRooms.find(function (room) {
                  return room.room_id === roomId;
                });
                if (selectedRoom && _this10.roomOrders[index]) {
                  _this10.roomOrders[index].room_night_price = selectedRoom.price || 0;
                }
              case 3:
              case "end":
                return _context10.stop();
            }
          }
        }, _callee10);
      }))();
    },
    // 添加房间
    addRoom: function addRoom() {
      var lastRoom = this.roomOrders[this.roomOrders.length - 1];
      var now = new Date();
      var tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // 使用最后一个房间的时间，如果没有则使用当前时间
      var checkInTime = lastRoom ? new Date(lastRoom.check_in_time) : now;
      var checkOutTime = lastRoom ? new Date(lastRoom.check_out_time) : tomorrow;
      this.roomOrders.push({
        room_id: '',
        check_in_time: checkInTime,
        check_out_time: checkOutTime,
        room_night_price: 0,
        daily_prices: {} // 添加每日价格对象
      });

      // 初始化每日价格
      this.initDailyPrices(this.roomOrders[this.roomOrders.length - 1]);
    },
    // 移除房间
    removeRoom: function removeRoom(index) {
      if (this.roomOrders.length > 1) {
        this.roomOrders.splice(index, 1);
      }
    },
    // 添加收款记录
    addPayment: function addPayment() {
      this.paymentOrders.push({
        pay_action: '',
        pay_type: '',
        pay_amount: '',
        pay_remark: ''
      });
    },
    // 移除收款记录
    removePayment: function removePayment(index) {
      this.paymentOrders.splice(index, 1);
      // 如果删除后没有付款记录了，添加一个空的默认记录
      if (this.paymentOrders.length === 0) {
        this.paymentOrders.push({
          pay_action: '',
          pay_type: '',
          pay_amount: '',
          pay_remark: ''
        });
      }
    },
    // 计算总天数
    calculateTotalDays: function calculateTotalDays() {
      var totalDays = 0;
      this.roomOrders.forEach(function (room) {
        if (room.check_in_time && room.check_out_time) {
          var checkInDate = new Date(room.check_in_time);
          var checkOutDate = new Date(room.check_out_time);

          // 清除时间部分以准确计算天数
          var checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());
          var checkOutDay = new Date(checkOutDate.getFullYear(), checkOutDate.getMonth(), checkOutDate.getDate());

          // 计算间夜数 (离店日期 - 入住日期)
          var days = Math.round((checkOutDay - checkInDay) / (1000 * 60 * 60 * 24));
          totalDays += days;
        }
      });
      return totalDays;
    },
    // 计算总价格
    calculateTotalPrice: function calculateTotalPrice() {
      var totalPrice = 0;
      this.roomOrders.forEach(function (room) {
        if (room.daily_prices) {
          totalPrice += Object.values(room.daily_prices).reduce(function (sum, price) {
            return sum + (parseFloat(price) || 0);
          }, 0);
        }
      });
      return totalPrice.toFixed(2);
    },
    // 计算收款总计
    calculatePaymentTotal: function calculatePaymentTotal() {
      var paymentTotal = 0;
      this.paymentOrders.forEach(function (payment) {
        if (payment.pay_action && payment.pay_amount) {
          var amount = parseFloat(payment.pay_amount) || 0;

          // 根据款项类别判断是收入还是支出
          // 退款类型的金额为负数
          if (payment.pay_action === '退款' || payment.pay_action === '退押金') {
            paymentTotal -= amount; // 退款和退押金减少收款总计
          } else {
            paymentTotal += amount; // 收款、收押金、其他消费增加收款总计
          }
        }
      });

      return paymentTotal;
    },
    // 计算应收余额（房间总价 - 收款总计）
    calculateBalance: function calculateBalance() {
      var totalPrice = parseFloat(this.calculateTotalPrice()) || 0;
      var paymentTotal = this.calculatePaymentTotal();
      return totalPrice - paymentTotal;
    },
    // 格式化日期时间
    formatDateTime: function formatDateTime(date) {
      if (!date) return '';
      var d = new Date(date);
      if (isNaN(d.getTime())) return '';
      var year = d.getFullYear();
      var month = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      var hour = String(d.getHours()).padStart(2, '0');
      var minute = String(d.getMinutes()).padStart(2, '0');
      return "".concat(year, "-").concat(month, "-").concat(day, " ").concat(hour, ":").concat(minute);
    },
    // 格式化日期显示
    formatDateWithWeekday: function formatDateWithWeekday(dateStr) {
      var date = new Date(dateStr);
      var weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      var weekday = weekdays[date.getDay()];
      var month = date.getMonth() + 1;
      var day = date.getDate();
      return "".concat(month, "\u6708").concat(day, "\u65E5\u665A ").concat(weekday);
    },
    // 初始化每日价格
    initDailyPrices: function initDailyPrices(room) {
      if (!room || !room.check_in_time || !room.check_out_time) {
        console.warn('初始化价格失败：缺少入住时间或离店时间');
        return;
      }

      // 获取入住日期和离店日期
      var checkInDate = new Date(room.check_in_time);
      var checkOutDate = new Date(room.check_out_time);

      // 清除时间部分，只保留日期
      var checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());
      var checkOutDay = new Date(checkOutDate.getFullYear(), checkOutDate.getMonth(), checkOutDate.getDate());

      // 计算间夜数：从入住日期当晚开始，到离店日期前一晚结束
      var nightCount = Math.round((checkOutDay - checkInDay) / (1000 * 60 * 60 * 24));
      if (nightCount <= 0) {
        console.warn('间夜数无效:', nightCount);
        room.daily_prices = {};
        return;
      }

      // 保存已有的价格设置
      var existingPrices = room.daily_prices || {};

      // 为每个间夜创建价格项（修正版，彻底消除提前一天bug）
      room.daily_prices = {};
      for (var i = 0; i < nightCount; i++) {
        var currentNight = new Date(checkInDay);
        currentNight.setDate(checkInDay.getDate() + i);
        // 生成 'YYYY-MM-DD' 本地日期字符串（不走toISOString，彻底消除提前一天bug）
        var y = currentNight.getFullYear();
        var m = String(currentNight.getMonth() + 1).padStart(2, '0');
        var d = String(currentNight.getDate()).padStart(2, '0');
        var dateKey = "".concat(y, "-").concat(m, "-").concat(d);
        room.daily_prices[dateKey] = existingPrices[dateKey] || '';
      }
      // 输出日志（方便debug）
      console.log('每日价格key实际情况:', {
        checkInTime: checkInDate,
        checkInKey: Object.keys(room.daily_prices)[0],
        allKeys: Object.keys(room.daily_prices)
      });
    },
    // 切换是否分房状态（新方法，直接切换）
    toggleIsAssigned: function toggleIsAssigned(index) {
      if (!this.roomOrders[index]) {
        return;
      }

      // 获取当前状态
      var currentValue = this.roomOrders[index].is_assigned;

      // 切换状态：true → false, false → true, undefined/null → true
      var newValue = currentValue === true ? false : true;

      // 使用 Vue.set 确保响应式更新
      this.$set(this.roomOrders[index], 'is_assigned', newValue);
      console.log("\u623F\u95F4".concat(index + 1, "\u7684\u5206\u623F\u72B6\u6001\u5DF2\u5207\u6362:"), {
        旧值: currentValue,
        新值: newValue,
        显示文本: newValue ? '已分房' : '未分房'
      });

      // 强制更新视图
      this.$forceUpdate();
    },
    // 处理是否分房状态变更（保留旧方法以防其他地方调用）
    handleIsAssignedChange: function handleIsAssignedChange(index, event) {
      if (!this.roomOrders[index]) {
        return;
      }

      // 获取 checkbox 的选中状态
      var checked = event.detail.value && event.detail.value.length > 0;

      // 使用 Vue.set 确保响应式更新
      this.$set(this.roomOrders[index], 'is_assigned', checked);
      console.log("\u623F\u95F4".concat(index + 1, "\u7684\u5206\u623F\u72B6\u6001\u5DF2\u66F4\u65B0\u4E3A:"), {
        checked: checked,
        is_assigned: this.roomOrders[index].is_assigned,
        显示文本: checked ? '已分房' : '未分房'
      });

      // 强制更新视图
      this.$forceUpdate();
    },
    // 处理入住时间变更
    handleCheckInDateChange: function handleCheckInDateChange(timestamp, index) {
      var _this11 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee11() {
        var timeValue, selectedDate, _this11$checkInTime$s, _this11$checkInTime$s2, hours, minutes, newCheckInTime, currentCheckOutTime, newCheckOutTime, _this11$checkOutTime$, _this11$checkOutTime$2, outHours, outMinutes;
        return _regenerator.default.wrap(function _callee11$(_context11) {
          while (1) {
            switch (_context11.prev = _context11.next) {
              case 0:
                if (_this11.roomOrders[index]) {
                  _context11.next = 2;
                  break;
                }
                return _context11.abrupt("return");
              case 2:
                if (typeof timestamp === 'string') {
                  timeValue = parseInt(timestamp);
                } else if (typeof timestamp === 'number') {
                  timeValue = timestamp;
                } else if (timestamp && (0, _typeof2.default)(timestamp) === 'object') {
                  if (timestamp.detail && timestamp.detail.value !== undefined) {
                    timeValue = typeof timestamp.detail.value === 'string' ? parseInt(timestamp.detail.value) : timestamp.detail.value;
                  } else if (timestamp.value !== undefined) {
                    timeValue = typeof timestamp.value === 'string' ? parseInt(timestamp.value) : timestamp.value;
                  }
                }
                if (!(isNaN(timeValue) || timeValue <= 0)) {
                  _context11.next = 5;
                  break;
                }
                return _context11.abrupt("return");
              case 5:
                selectedDate = new Date(timeValue);
                if (!isNaN(selectedDate.getTime())) {
                  _context11.next = 8;
                  break;
                }
                return _context11.abrupt("return");
              case 8:
                // 设置入住时间的时间部分
                _this11$checkInTime$s = _this11.checkInTime.split(':'), _this11$checkInTime$s2 = (0, _slicedToArray2.default)(_this11$checkInTime$s, 2), hours = _this11$checkInTime$s2[0], minutes = _this11$checkInTime$s2[1];
                selectedDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                newCheckInTime = selectedDate.getTime();
                _this11.roomOrders[index].check_in_time = newCheckInTime;

                // 如果退房时间早于入住时间，自动调整
                currentCheckOutTime = _this11.roomOrders[index].check_out_time;
                if (!currentCheckOutTime || currentCheckOutTime <= newCheckInTime) {
                  newCheckOutTime = new Date(selectedDate);
                  newCheckOutTime.setDate(newCheckOutTime.getDate() + 1);
                  _this11$checkOutTime$ = _this11.checkOutTime.split(':'), _this11$checkOutTime$2 = (0, _slicedToArray2.default)(_this11$checkOutTime$, 2), outHours = _this11$checkOutTime$2[0], outMinutes = _this11$checkOutTime$2[1];
                  newCheckOutTime.setHours(parseInt(outHours), parseInt(outMinutes), 0, 0);
                  _this11.roomOrders[index].check_out_time = newCheckOutTime.getTime();
                }

                // 重新初始化每日价格
                _this11.initDailyPrices(_this11.roomOrders[index]);
              case 15:
              case "end":
                return _context11.stop();
            }
          }
        }, _callee11);
      }))();
    },
    // 处理退房时间变更
    handleCheckOutDateChange: function handleCheckOutDateChange(timestamp, index) {
      var _this12 = this;
      return (0, _asyncToGenerator2.default)( /*#__PURE__*/_regenerator.default.mark(function _callee12() {
        var timeValue, selectedDate, _this12$checkOutTime$, _this12$checkOutTime$2, hours, minutes, checkInDate, checkInDay, selectedDay, newCheckOutTime;
        return _regenerator.default.wrap(function _callee12$(_context12) {
          while (1) {
            switch (_context12.prev = _context12.next) {
              case 0:
                if (_this12.roomOrders[index]) {
                  _context12.next = 2;
                  break;
                }
                return _context12.abrupt("return");
              case 2:
                if (typeof timestamp === 'string') {
                  timeValue = parseInt(timestamp);
                } else if (typeof timestamp === 'number') {
                  timeValue = timestamp;
                } else if (timestamp && (0, _typeof2.default)(timestamp) === 'object') {
                  if (timestamp.detail && timestamp.detail.value !== undefined) {
                    timeValue = typeof timestamp.detail.value === 'string' ? parseInt(timestamp.detail.value) : timestamp.detail.value;
                  } else if (timestamp.value !== undefined) {
                    timeValue = typeof timestamp.value === 'string' ? parseInt(timestamp.value) : timestamp.value;
                  }
                }
                if (!(isNaN(timeValue) || timeValue <= 0)) {
                  _context12.next = 5;
                  break;
                }
                return _context12.abrupt("return");
              case 5:
                selectedDate = new Date(timeValue);
                if (!isNaN(selectedDate.getTime())) {
                  _context12.next = 8;
                  break;
                }
                return _context12.abrupt("return");
              case 8:
                // 设置退房时间的时间部分
                _this12$checkOutTime$ = _this12.checkOutTime.split(':'), _this12$checkOutTime$2 = (0, _slicedToArray2.default)(_this12$checkOutTime$, 2), hours = _this12$checkOutTime$2[0], minutes = _this12$checkOutTime$2[1];
                selectedDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

                // 确保退房日期在入住日期之后
                checkInDate = new Date(_this12.roomOrders[index].check_in_time);
                checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());
                selectedDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                if (!(selectedDay <= checkInDay)) {
                  _context12.next = 16;
                  break;
                }
                uni.showToast({
                  title: '退房日期必须晚于入住日期',
                  icon: 'none'
                });
                return _context12.abrupt("return");
              case 16:
                newCheckOutTime = selectedDate.getTime();
                _this12.roomOrders[index].check_out_time = newCheckOutTime;

                // 重新初始化每日价格
                _this12.initDailyPrices(_this12.roomOrders[index]);
              case 19:
              case "end":
                return _context12.stop();
            }
          }
        }, _callee12);
      }))();
    },
    // 切换价格下拉菜单
    togglePriceDropdown: function togglePriceDropdown(index) {
      if (this.currentRoomIndex === index && this.showPriceDropdown) {
        this.hidePriceDropdown();
      } else {
        var room = this.roomOrders[index];
        if (!room.check_in_time || !room.check_out_time) {
          uni.showToast({
            title: '请先设置入住时间和离店时间',
            icon: 'none'
          });
          return;
        }
        this.showPriceDropdown = true;
        this.currentRoomIndex = index;
        this.currentRoom = JSON.parse(JSON.stringify(this.roomOrders[index]));
        this.initDailyPrices(this.currentRoom);
      }
    },
    // 隐藏价格下拉菜单
    hidePriceDropdown: function hidePriceDropdown() {
      var _this13 = this;
      this.showPriceDropdown = false;
      setTimeout(function () {
        _this13.currentRoom = null;
        _this13.currentRoomIndex = -1;
      }, 100);
    },
    // 确认价格设置
    confirmPrice: function confirmPrice() {
      if (this.currentRoomIndex < 0 || !this.currentRoom) return;
      this.roomOrders[this.currentRoomIndex].daily_prices = JSON.parse(JSON.stringify(this.currentRoom.daily_prices));
      var totalPrice = Object.values(this.currentRoom.daily_prices).reduce(function (sum, price) {
        return sum + (parseFloat(price) || 0);
      }, 0);
      this.roomOrders[this.currentRoomIndex].room_night_price = totalPrice;
      this.hidePriceDropdown();
    },
    // 获取排序后的每日价格
    getSortedDailyPrices: function getSortedDailyPrices() {
      if (!this.currentRoom || !this.currentRoom.daily_prices) return {};
      var sortedEntries = Object.entries(this.currentRoom.daily_prices).sort(function (_ref, _ref2) {
        var _ref3 = (0, _slicedToArray2.default)(_ref, 1),
          dateA = _ref3[0];
        var _ref4 = (0, _slicedToArray2.default)(_ref2, 1),
          dateB = _ref4[0];
        return new Date(dateA) - new Date(dateB);
      });
      var sortedPrices = {};
      sortedEntries.forEach(function (_ref5) {
        var _ref6 = (0, _slicedToArray2.default)(_ref5, 2),
          date = _ref6[0],
          price = _ref6[1];
        sortedPrices[date] = price;
      });
      return sortedPrices;
    },
    // 检查房间是否有不同的每日价格
    hasDifferentPrices: function hasDifferentPrices(index) {
      var room = this.roomOrders[index];
      if (!room || !room.daily_prices) return false;
      var prices = Object.values(room.daily_prices);
      if (prices.length <= 1) return false;
      var firstPrice = parseFloat(prices[0]);
      return prices.some(function (price) {
        return parseFloat(price) !== firstPrice;
      });
    },
    // 计算单个房间的总价
    calculateRoomTotalPrice: function calculateRoomTotalPrice(room) {
      if (!room || !room.daily_prices) return '0.00';
      var total = Object.values(room.daily_prices).reduce(function (sum, price) {
        return sum + (parseFloat(price) || 0);
      }, 0);
      return total.toFixed(2);
    },
    // 更新总价格
    updateTotalPrice: function updateTotalPrice() {
      if (!this.currentRoom || !this.currentRoom.daily_prices) {
        return;
      }
      this.$forceUpdate();
    },
    // 获取房间价格显示
    getRoomPriceDisplay: function getRoomPriceDisplay(room) {
      if (!room) {
        return '请输入价格';
      }
      if (room.daily_prices && Object.keys(room.daily_prices).length > 0) {
        var totalPrice = Object.values(room.daily_prices).reduce(function (sum, price) {
          return sum + (parseFloat(price) || 0);
        }, 0);
        return totalPrice > 0 ? "\xA5".concat(totalPrice.toFixed(2)) : '请输入价格';
      }
      if (room.room_night_price && room.room_night_price > 0) {
        return "\xA5".concat(parseFloat(room.room_night_price).toFixed(2));
      }
      return '请输入价格';
    },
    getTodayStart: function getTodayStart() {
      var today = new Date();
      today.setHours(0, 0, 0, 0); // 设置为今天的00:00:00
      return today.toISOString();
    }
  }
};
exports.default = _default;
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27)["uniCloud"]))

/***/ }),

/***/ 478:
/*!************************************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue?vue&type=style&index=0&lang=scss& ***!
  \************************************************************************************************/
/*! no static exports found */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!./node_modules/mini-css-extract-plugin/dist/loader.js??ref--8-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--8-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-2!./node_modules/postcss-loader/src??ref--8-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/sass-loader/dist/cjs.js??ref--8-oneOf-1-4!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-5!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!./edit-order.vue?vue&type=style&index=0&lang=scss& */ 479);
/* harmony import */ var _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_0__);
/* harmony reexport (unknown) */ for(var __WEBPACK_IMPORT_KEY__ in _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_0__) if(["default"].indexOf(__WEBPACK_IMPORT_KEY__) < 0) (function(key) { __webpack_require__.d(__webpack_exports__, key, function() { return _C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_0__[key]; }) }(__WEBPACK_IMPORT_KEY__));
 /* harmony default export */ __webpack_exports__["default"] = (_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_mini_css_extract_plugin_dist_loader_js_ref_8_oneOf_1_0_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_css_loader_dist_cjs_js_ref_8_oneOf_1_1_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_loaders_stylePostLoader_js_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_2_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_postcss_loader_src_index_js_ref_8_oneOf_1_3_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_sass_loader_dist_cjs_js_ref_8_oneOf_1_4_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_webpack_preprocess_loader_index_js_ref_8_oneOf_1_5_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_vue_cli_plugin_uni_packages_vue_loader_lib_index_js_vue_loader_options_C_Users_Administrator_Downloads_HBuilderX_plugins_uniapp_cli_node_modules_dcloudio_webpack_uni_mp_loader_lib_style_js_edit_order_vue_vue_type_style_index_0_lang_scss___WEBPACK_IMPORTED_MODULE_0___default.a); 

/***/ }),

/***/ 479:
/*!****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/mini-css-extract-plugin/dist/loader.js??ref--8-oneOf-1-0!./node_modules/css-loader/dist/cjs.js??ref--8-oneOf-1-1!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-2!./node_modules/postcss-loader/src??ref--8-oneOf-1-3!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/sass-loader/dist/cjs.js??ref--8-oneOf-1-4!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/webpack-preprocess-loader??ref--8-oneOf-1-5!./node_modules/@dcloudio/vue-cli-plugin-uni/packages/vue-loader/lib??vue-loader-options!./node_modules/@dcloudio/webpack-uni-mp-loader/lib/style.js!D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/pages/fangtai/edit-order.vue?vue&type=style&index=0&lang=scss& ***!
  \****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin
    if(false) { var cssReload; }
  

/***/ }),

/***/ 610:
/*!*********************************************************************************!*\
  !*** D:/酒店清扫管理系统/酒店清扫后台/酒店清扫后台/main.js?{"page":"pages%2Ffangtai%2Fedit-order"} ***!
  \*********************************************************************************/
/*! no static exports found */
/***/ (function(module, exports, __webpack_require__) {

"use strict";
/* WEBPACK VAR INJECTION */(function(wx, createPage) {

var _interopRequireDefault = __webpack_require__(/*! @babel/runtime/helpers/interopRequireDefault */ 4);
__webpack_require__(/*! uni-pages */ 26);
__webpack_require__(/*! @dcloudio/vue-cli-plugin-uni/packages/uni-cloud/dist/index.js */ 27);
var _vue = _interopRequireDefault(__webpack_require__(/*! vue */ 25));
var _editOrder = _interopRequireDefault(__webpack_require__(/*! ./pages/fangtai/edit-order.vue */ 472));
// @ts-ignore
wx.__webpack_require_UNI_MP_PLUGIN__ = __webpack_require__;
createPage(_editOrder.default);
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/wx.js */ 1)["default"], __webpack_require__(/*! ./node_modules/@dcloudio/uni-mp-weixin/dist/index.js */ 2)["createPage"]))

/***/ })

},[[610,"common/runtime","common/vendor"]]]);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/fangtai/edit-order.js.map