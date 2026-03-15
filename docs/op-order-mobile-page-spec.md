# 移动端订单详情页（op-order.vue）重构需求说明

## 一、云函数接口说明

- **接口名称**：`fangtai-manage`
- **action**：`getOrderDetail`
- **入参**：
  ```json
  {
    "action": "getOrderDetail",
    "ord_id": "订单ID"
  }
  ```
- **返回结构**：
  ```json
  {
    "orderInfo": { ... },      // fangtai_ord 订单主表
    "roomOrders": [ ... ],     // fangtai_ord_room 房间明细
    "paymentOrders": [ ... ],  // fangtai_ord_payments 收款明细
    "orderLogs": [ ... ]       // fangtai_ord_logs 订单日志
  }
  ```
- **所有字段含义、类型及约束以** `@schema.json` **为唯一依据！**

---

## 二、页面结构及字段映射（Tab划分及字段表）

### 1. 订单信息（Tab1）

| 展示名称     | 字段        | schema表           | UI特殊说明                         |
|--------------|------------|--------------------|-----------------------------------|
| 酒店名称     | hotel_name | 业务聚合           | 顶部大字                          |
| 订单号       | ord_id     | fangtai_ord        | 可复制，适当加间距/边框            |
| 房型         | spec_name  | fangtai_ord_room   | 多房间拼接或主房型突出              |
| 客人姓名     | tenant_name| fangtai_ord        |                                   |
| 手机号       | phone_no   | fangtai_ord        | 尾号加亮或脱敏                     |
| 订单标签     | ord_label  | fangtai_ord        | 彩色小badge，映射标签可自定义      |
| 入住类型     | tenant_type| fangtai_ord        |                                   |
| 证件类型     | card_type  | fangtai_ord        |                                   |
| 证件号码     | card_no    | fangtai_ord        | 支持部分隐藏                       |
| 来源         | ord_from   | fangtai_ord        |                                   |
| 支付方式     | ord_pay_type| fangtai_ord       |                                   |
| 订单状态     | ord_status | fangtai_ord        | 彩色badge区分不同状态               |
| 备注         | remark     | fangtai_ord        | 独立块, 灰底                       |
| 总价         | total_price| fangtai_ord        | 金额加粗加大，¥符号                |
| 已收         | net_paid   | 计算或字段         | 金额加粗加大                       |
| 余额/欠款    | arrears_amount | 计算或字段      | 正负分颜色                         |
| 取消原因     | cancel_reason| fangtai_ord      | 状态为"已取消"时显示，淡色块        |
| 取消时间     | cancel_time_str| fangtai_ord    | 状态为"已取消"时显示，灰色时间条    |

---

### 2. 房间信息（Tab2）

| 展示名称         | 字段                   | schema表          | UI特殊说明                        |
|------------------|-----------------------|-------------------|-----------------------------------|
| 房号             | room_number           | fangtai_ord_room  | 加粗                               |
| 房型             | spec_name             | fangtai_ord_room  | 小号灰色                           |
| 房间状态         | room_status/actual_*  | fangtai_ord_room  | badge分色，如已入住、已退房等       |
| 入住时间         | check_in_time_str     | fangtai_ord_room  | 标准日期格式                        |
| 离店时间         | check_out_time_str    | fangtai_ord_room  | 标准日期格式                        |
| 实际入住         | actual_check_in_time_str | fangtai_ord_room| 若有显示                           |
| 实际退房         | actual_check_out_time_str| fangtai_ord_room| 若有显示                           |
| 房间价格         | room_night_price      | fangtai_ord_room  | 加粗金额                            |
| 每日价格明细     | daily_prices          | fangtai_ord_room  | 可点展开为按天明细                  |
| 取消分房标记     | is_assigned false     | fangtai_ord_room  | 橙色小badge                        |
| 房间备注         | room_remark           | fangtai_ord_room  | 如有显示                           |

---

### 3. 收款信息（Tab3）

| 展示名称     | 字段         | schema表            | UI特殊说明                          |
|--------------|-------------|---------------------|-------------------------------------|
| 项目类别     | pay_action  | fangtai_ord_payments| badge分色（如收款/退押金）          |
| 金额         | pay_amount  | fangtai_ord_payments| 正负色区分，金额加粗                 |
| 支付方式     | pay_type    | fangtai_ord_payments| 小字灰色                            |
| 收款时间     | pay_time_str| fangtai_ord_payments| 小字灰色                            |
| 备注         | pay_remark  | fangtai_ord_payments| 次要信息灰色块显示                   |

---

### 4. 订单日志（Tab4）

| 展示名称     | 字段         | schema表          | UI特殊说明                         |
|--------------|-------------|-------------------|------------------------------------|
| 动作         | action      | fangtai_ord_logs  | badge分色（如取消/收款/入住等）    |
| 详情         | desc        | fangtai_ord_logs  | 主文本                             |
| 操作人       | operater_name| logs聚合/字段    | “操作人: XX”，小号灰色              |
| 时间         | action_time_str| fangtai_ord_logs| 小号灰色                           |
| 明细/备注    | detail      | fangtai_ord_logs  | 如有 before/after/remark 附加显示   |

---

## 三、通用UI/UX和开发要求

1. **所有字段如有缺失必须有“--”等占位。**
2. **金额、状态、标签badge等需按业务关键字段醒目展示。**
3. **订单状态/房间状态/收款类别等采用颜色区分。**
4. **Tab切换需流畅无卡顿，UI响应手机屏幕宽度（适配小屏幕）。**
5. **字段、参数、类型一切以 `@schema.json` 标准为准，不能随意拼写或改名字。**
6. **如遇需合成展示（如多房型、明细），前端处理但需注明来源字段。**
7. **操作按钮采用悬浮菜单设计（见前述文档），业务暂不实现。**
8. **各Tab如无数据时有友好“暂无记录”提示。**

---

## 四、附录：字段/Tab开发注意事项

- **部分状态可能需前端计算，如“部分入住”/“部分退房”，需结合明细数组逻辑判断。**
- **每日价格明细为对象/JSON字符串，供按日期拆解展示。**
- **日志、支付、房间为列表数据，需遍历渲染。**
- **建议采用卡片/分块式UI，避免纯表格展现压缩内容。**
- **所有数字（如价格、余额）在移动端建议适当增加字号和间距。**

---

如需图示或JSON样例，可追加说明！  
如仍有不明或遗漏的展示字段，请补充指正。















