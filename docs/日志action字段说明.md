# 日志表 `action` 字段枚举说明

本文档总结当前项目中和房态/清扫业务相关的日志表中，`action` 字段实际出现的取值及含义，供其他 AI 或开发者统一参考。

涉及的主要集合：

- `hotel_operater_logs`：酒店操作员操作日志  
- `fangtai_ord_logs`：房态订单操作日志（PMS 订单）  
- `hotel_order_logs`：清扫任务订单操作日志  

---

## 一、`hotel_operater_logs.action` 动作枚举

### 1. 在云函数中统一枚举的动作

来源：`uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js`  
函数：`normalizeOperaterLogDetail(action, detail)` + `addOperaterLogStrict`

这些动作是系统级的“标准动作枚举”，会写入 `hotel_operater_logs.action`：

1. **`新增订单`**
   - 场景：新增订单（多为 PMS 房态订单或类似业务的“新增”动作）。
   - 语义：对订单实体执行 `create` 操作。

2. **`创建订单`**
   - 场景：创建订单（与“新增订单”类似，文案差异）。
   - 语义：对订单实体执行 `create` 操作。

3. **`删除订单`**
   - 场景：删除房态订单/其它订单。
   - 语义：对订单实体执行 `delete` 操作。

4. **`取消订单`**
   - 场景：将订单从“已确认/未完成”等状态改为“已取消”。
   - 语义：对订单实体执行 `cancel` 操作。

5. **`办理入住`**
   - 场景：PMS 房态订单办理入住或部分入住。
   - 语义：对订单实体执行 `checkin` 操作。

6. **`办理退房`**
   - 场景：PMS 房态订单办理退房或部分退房。
   - 语义：对订单实体执行 `checkout` 操作。

7. **`房间管理`**
   - 场景：房间维度的管理操作（调整房间状态、调房等）。
   - 语义：
     - `object_type = room`
     - `operation = detail.operation_type || 'update'`

8. **`房型维护`**
   - 场景：房型规格维护（`hotel_room_spec` 的增删改等）。
   - 语义：
     - `object_type = spec`
     - `operation = detail.operation_type || 'update'`

9. **`新增记账`**
   - 场景：财务记账（账本记录）新增。
   - 语义：
     - `object_type = acc`
     - `operation = create`

10. **`系统设置`**
    - 场景：酒店级系统设置修改（例如自动审核清洁任务开关等）。
    - 语义：
      - `object_type = hotel`
      - `operation = detail.operation_type || 'update'`

11. **`安排清扫`**
    - 场景：从房态订单批量生成清洁任务（云函数 `arrangeCleaning`）。
    - 语义：
      - `object_type = clean_task_batch`
      - `operation = assign`

12. **`unassignRoom`**
    - 场景：将某房态明细从“已分配”改为“未分配”（拖拽/分房调整时）。
    - 语义：
      - `object_type = order_room`
      - `operation = unassign`

> 说明：上述动作的 `detail` 会被规范化为 `before/after/remark` 等结构化字段，便于前端展示和审计。

---

### 2. 前端页面显式调用 `addOperaterLog` 的动作

这些是直接在 H5/小程序前端写入 `hotel_operater_logs` 的动作，主要出现在 `booking-order.vue` / `op-order.vue` / `fangtai-order-index.vue` / `fangtai-finance-order.vue` / `fangtai-report-index.vue` 等编译后的 JS 中。

统一调用形式类似：

```js
this.addOperaterLog('<动作字符串>', { operation_type: '...', ord_id: ..., ... })
```

目前前端固定传入的 `action` 主要有：

1. **`办理入住`**
   - 场景：
     - 房态操作页 / 订单列表 / 财务订单页等，办理入住成功后。
   - 典型 `detail` 结构：
     - `operation_type: 'check_in'`
     - `ord_id: 当前房态订单ID`
     - `tenant_name: 客人姓名`
     - `selected_ord_room_ids: 本次办理的明细ID数组`
     - `payment_orders: 本次收款记录快照`

2. **`办理退房`**
   - 场景：
     - 上述页面在办理退房成功后。
   - 典型 `detail`：
     - `operation_type: 'check_out'`
     - 其他字段同“办理入住”。

3. **`修改订单`**
   - 场景（前端约定）：
     - **取消入住**：`operation_type: 'cancel_check_in'`
     - **取消退房**：`operation_type: 'cancel_check_out'`
   - 注意：为了兼容 `fangtai_ord_logs` 及已有 schema，**动作统一写成 `修改订单`**，通过 `detail.operation_type` 细分真实业务语义。

---

### 3. 清扫管理云函数中写 `hotel_operater_logs` 的动作

来源：`uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js`

1. **`清洁员区域优先级设置`**
   - 场景：`saveAreaPriorities` 保存 `cleaner_area_priority` 时。
   - `detail` 结构（示例）：
     - `cleaner_id`
     - `changes: [{ area_id, before, after }, ...]`
     - `remark: 'save area priorities'`

2. **`清洁员余额操作`**
   - 场景：`operateBalance` 对清洁员余额“增加/扣除”时（事务内写）。
   - `detail` 结构（示例）：
     - `before: { balance: 原余额 }`
     - `after: { balance: 新余额 }`
     - `record: { record_id, amount, type, remark }`
     - `cleaner_id`

3. **`安排清扫`**（见上一节标准枚举）

4. **`切换酒店`**
   - 来源：`pages/fangtai/components/FangtaiNavHeader.vue`
   - 场景：在顶部导航切换当前酒店成功后。
   - `detail.remark` 形如：
     - `从"旧酒店名"切换到"新酒店名"`

---

## 二、`hotel_order_logs.action` 动作枚举（清扫任务订单）

此表是清扫任务订单（`hotel_order`）的操作日志。

### 1. 订单生命周期类动作

1. **`创建订单`**
   - 来源：`create-hotel-order` 云函数。
   - 场景：根据任务商品+房间列表创建清扫订单。
   - `desc` 示意：  
     `创建订单成功，订单总价：${totalPrice}元，包含${rooms.length}个房间`
   - `account_type = 'hotel'`

2. **`取消订单`**
   - 来源：`cancel-order` 云函数。
   - 场景：订单状态由 `待确认` / `未完成` → `已取消`，且所有 `hotel_order_room` 状态改为 `已取消`。
   - `desc` 示意：  
     `订单已取消，原订单状态：${order.status}`

3. **`确认订单`**
   - 来源：`auto_audit_order` 云函数 (`batchUpdateOrders`)。
   - 场景：定时任务/批量审核，将 `hotel_order.status` 由 `待确认` 改为 `未完成`。
   - `desc`：  
     `系统自动审核：订单状态从待确认更新为未完成`
   - `account_type = 'admin'`，`account_id = 'system'`

---

### 2. 清扫分配/完成相关动作

1. **`分配保洁`**
   - 来源一：`auto_audit_order` 的 `batchUpdateRooms`（自动分配）。
   - 来源二：`saveRoomAssignments` 云函数中“分配保洁”日志。
   - 场景：
     - 对房间分配清洁员，或通过后台界面手工调整分配。
   - 典型 `desc`：
     - 自动分配：  
       `系统自动分配清扫人员：房间${roomNumber}分配给清扫人员${cleanerName}(ID:${cleanerId})`
     - 手动批量分配：  
       `本次共操作${changes.length}个房间:\n${changes.join('\n')}`

2. **`订单完成`**
   - 来源：`saveRoomAssignments`。
   - 场景：所有房间清扫完成，订单状态更新为 `已完成`。
   - `desc`：  
     `所有房间清扫完成，订单状态更新为已完成`

3. **`回滚状态`**
   - 来源：`fangtai_cleaner_manage.orderRollbackStatus` 中写 `hotel_order_logs`。
   - 场景：对 `hotel_order.status` 进行状态回滚（例如从“已完成/已取消”回退到“未完成”等）。
   - `desc`：描述从哪个状态回滚到哪个状态及原因。

4. **`回滚余额`**
   - 来源：`fangtai_cleaner_manage` 多处与结算/余额回退有关的逻辑。
   - 场景：
     - 对关联到该清扫订单的结算记录进行余额回退时，附加一条订单日志说明。
   - `desc`：说明对清洁员余额/酒店结算的具体回退行为（包括金额、流水ID等）。

---

### 3. 动态动作（可扩展）

云函数 `update-room-status/index.js` 中定义了通用的：

```js
async function addOrderLog(transaction, { order_id, action, desc, account_type = 'cleaner', account_id = 'system', hotel_id = '' })
```

- 这里的 `action` 是**开放字符串**，由调用方传入。  
- 当前代码以“清扫状态变更、异常修复”等场景为主，但并没有再额外约束具体枚举，后续可扩展其他动作，如“房间状态调整”、“异常修复”等。

---

## 三、`fangtai_ord_logs.action` 动作枚举（房态订单）

`fangtai_ord_logs` 用于记录 PMS 房态订单（`fangtai_ord`）的操作日志。

### 1. 统一封装函数动作

来源：`uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js`  
函数：`addOrdLog(db, ordId, action, desc, accountId, accountType)`

- 该函数本身不限制 `action` 的具体取值，而是由调用点传入。
- 从业务文档和现有调用可以推断的典型动作包括：

1. **`创建订单`**
2. **`修改订单`**
3. **`取消订单`**
4. **`办理入住`**
5. **`办理退房`**
6. （取消入住 / 取消退房、分房 / 取消分房 等通常也归类到 `修改订单`，通过 `detail.operation_type` 进一步细分）

> 在 `docs/数据模型与业务规则.md` 中明确：  
> `fangtai_ord_logs`：订单操作日志（**创建、修改、取消、入住、退房、取消入住/分房、收款增改删**）  
> 所以前端和云函数应将所有这些动作归档为相应的 `action` 文案。

### 2. 具体硬编码示例（拖拽调整房态明细）

在 `fangtai-manage` 中有房态订单拖拽调整逻辑：

- 操作内容：通过拖拽修改 `fangtai_ord_room` 的房间、入住/离店时间等。
- 流程：
  1) 先写一条操作员日志到 `hotel_operater_logs`，`action = '修改订单'`，`detail.operation_type` 为类似 `room_drag_update` 之类。  
  2) 然后**同步写入 `fangtai_ord_logs`**：

```js
await db.collection('fangtai_ord_logs').add({
  ord_logs_id: ...,
  ord_id: roomOrder.ord_id,
  action: '修改订单',
  desc: '通过拖拽操作调整房间订单明细的房间与入住/离店时间',
  account_id: operaterId,
  account_type: 'operater',
  action_time: Date.now(),
  // 可能还包含 detail/before/after 等字段
})
```

- 因此可以确认：**在订单明细拖拽调整场景中，`fangtai_ord_logs.action = '修改订单'`**。

---

## 四、总结与建议

1. **三个日志表的角色区分：**
   - `hotel_operater_logs`：以“操作员”为主语，记录“谁在什么时候对哪一类对象做了什么操作”，动作范围最广。
   - `fangtai_ord_logs`：以“房态订单”为中心，记录 PMS 订单的业务流转（创建、修改、取消、入住/退房、收款变更等）。
   - `hotel_order_logs`：以“清扫任务订单”为中心，记录清扫任务的业务流转（创建、确认、分配保洁、完成、取消、回滚等）。

2. **对于新开发/小程序端实现建议：**
   - 优先复用上述 `action` 文案，不要随意引入新的中文字符串，以便报表和审计统一。
   - 如果需要扩展，可以在 `normalizeOperaterLogDetail` 中增加新的 `case`，保证结构化的 `before/after/remark` 信息也同步完善。
