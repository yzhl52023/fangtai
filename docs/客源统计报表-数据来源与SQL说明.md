# 客源统计报表 - 数据来源与等价 SQL 说明

`pages/fangtai/fangtai-report-cfrom.vue` 本身**不直接读库**，而是调用云函数 `fangtai-manage`，传入 `action: 'cfromReport'`、`hotel_id`、`date_a`、`date_b`。实际读表与统计逻辑在云函数内完成。

---

## 一、涉及的表（集合）

| 表名（集合） | 说明 |
|-------------|------|
| **fangtai_ord** | 房态订单主表 |
| **fangtai_ord_room** | 订单房间明细表（一个订单可多间房） |

---

## 二、云函数中的查询（等价 SQL）

后端是 **uniCloud（MongoDB）**，以下用「等价 SQL」方便理解逻辑（实际为 NoSQL 查询）。

### 步骤 1：查订单主表 `fangtai_ord`

**条件：**

- `hotel_id = ?`（传入的酒店 ID）
- `ord_status != '已取消'`

**取出字段：** `ord_id`, `ord_from`, `ord_pay_type`, `total_price`, `ord_status`

**等价 SQL：**

```sql
SELECT ord_id, ord_from, ord_pay_type, total_price, ord_status
FROM fangtai_ord
WHERE hotel_id = :hotel_id
  AND ord_status <> '已取消';
```

---

### 步骤 2：查房间明细表 `fangtai_ord_room`

**条件：**

- `ord_id IN (步骤1 得到的全部 ord_id)`
- `room_status IN ('已预订', '已入住', '已退房')`

**取出字段：**  
`ord_room_id`, `ord_id`, `room_status`, `check_in_time`, `check_out_time`,  
`check_in_time_str`, `check_out_time_str`,  
`actual_check_in_time`, `actual_check_out_time`,  
`actual_check_in_time_str`, `actual_check_out_time_str`, `daily_prices`

**等价 SQL（含统计说明中的时间条件：预计入离时间与选定区间有重叠）：**

```sql
SELECT ord_room_id, ord_id, room_status,
       check_in_time, check_out_time,
       check_in_time_str, check_out_time_str,
       actual_check_in_time, actual_check_out_time,
       actual_check_in_time_str, actual_check_out_time_str,
       daily_prices
FROM fangtai_ord_room
WHERE ord_id IN ( :ord_ids_from_step1 )
  AND room_status IN ('已预订', '已入住', '已退房')
  AND check_in_time  <= :rangeEndTs   -- 预计入住不晚于区间结束（与选定区间有重叠）
  AND check_out_time >= :rangeStartTs; -- 预计离店不早于区间开始
```

其中 `rangeStartTs` = `date_a 00:00:00` 的时间戳，`rangeEndTs` = `date_b 23:59:59` 的时间戳。

---

### 步骤 3：在内存中的统计（日期已在步骤 2 的 SQL 中过滤）

1. **日期区间**  
   前端传入 `date_a`、`date_b`，云函数转为 `rangeStartTs`、`rangeEndTs`，并已在步骤 2 的 `fangtai_ord_room` 查询中作为条件使用（预计入离时间与选定区间有重叠）。

2. **每条房间记录**  
   - 用**预计入离时间** `check_in_time`、`check_out_time`（缺则用字符串解析）计算与查询区间的重叠段。
   - 根据重叠段计算该房间在查询区间内的**间夜数**（用于占比等）。

3. **汇总**  
   按订单的 `ord_from` + `ord_pay_type` 分组，汇总订单数、间夜数、总房费，生成表格和图表。

当前实现已在云函数中对 `fangtai_ord_room` 增加时间条件（`check_in_time <= rangeEndTs` 且 `check_out_time >= rangeStartTs`），与统计说明中的业务逻辑一致，日期过滤在 DB 层完成，不再在内存中做日期过滤。

---

## 三、汇总：页面用到的数据流

```
fangtai-report-cfrom.vue
  → uniCloud.callFunction('fangtai-manage', { action: 'cfromReport', hotel_id, date_a, date_b })
    → 读 fangtai_ord        (WHERE hotel_id=? AND ord_status<>'已取消')
    → 读 fangtai_ord_room   (WHERE ord_id IN (...) AND room_status IN ('已预订','已入住','已退房') AND check_in_time<=rangeEndTs AND check_out_time>=rangeStartTs)
    → 内存：按 ord_from + ord_pay_type 汇总
  ← 返回 tableData、chartOrderCount、chartNightCount、chartTotalRevenue
```

---

## 四、无数据时的排查点

1. **步骤 1 为空**  
   `fangtai_ord` 里该 `hotel_id` 是否没有订单，或全部是 `ord_status = '已取消'`。

2. **步骤 2 为空**  
   `fangtai_ord_room` 里这些订单的房间是否没有 `room_status IN ('已预订','已入住','已退房')`（例如全是「已取消」）。

3. **步骤 3 全部被跳过**  
   - 每条房间是否有有效的 `check_in_time` / `check_out_time`（或可解析的 `check_in_time_str` / `check_out_time_str`）。  
   - 预计入离时间段是否与选择的 `date_a`～`date_b` 有重叠（区间为 `date_a 00:00:00` ～ `date_b 23:59:59`）。

可在云函数日志中查看：  
`查询到订单 X 个`、`查询到订单房间 Y 条`、`统计: 处理房间 A 个，跳过 B 个`，以及 `[cfrom][DEBUG] 原始时间字段样本`，对照上述三点排查。
