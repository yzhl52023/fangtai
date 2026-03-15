# 自动分配清洁人员业务逻辑文档

## 1. 概述

自动分配清洁人员功能是清扫管理系统中的智能分配模块，用于根据清洁员的优先级、工作负载、工作类型等因素，自动将订单中的房间分配给合适的清洁员。该功能大幅提升了任务分配效率，减少人工操作成本。

---

## 2. 核心数据结构

### 2.1 hotel_order_room 表（订单房间明细）

```javascript
{
  _id: ObjectId,              // MongoDB 文档ID
  room_detail_id: String,     // 房间明细唯一标识
  order_id: String,           // 订单ID
  hotel_room_id: String,      // 酒店房间ID
  cleaner_id: String,         // 分配的清洁员ID
  price: Number,              // 清扫价格
  labor_price: Number,        // 工时价
  price_from: String,         // 价格来源：calendar/default/custom
  status: String,             // 状态：待接单/待打扫/已打扫
  create_time: Number         // 创建时间戳
}
```

### 2.2 cleaner 表（清洁员）

```javascript
{
  _id: ObjectId,              // MongoDB 文档ID
  cleaner_id: String,         // 清洁员唯一标识
  hotel_id: String,           // 所属酒店ID
  person_id: String,          // 关联人员ID
  account: String,            // 账号
  status: String,             // 状态：可接单/休息中/已离职
  type: String,               // 类型：全职/兼职
  area_id: String|Array,      // 负责区域ID（可能是单个或数组）
  daily_room_limit: Number,   // 每日接单上限
  priority: Number,           // 全局优先级（数值越大越优先）
  balance: Number             // 余额（兼职清洁员）
}
```

### 2.3 cleaner_area_priority 表（清洁员区域优先级）

```javascript
{
  _id: ObjectId,              // MongoDB 文档ID
  cleaner_id: String,         // 清洁员ID
  area_id: String,            // 区域ID
  priority: Number            // 区域优先级（数值越大越优先）
}
```

### 2.4 person 表（人员信息）

```javascript
{
  person_id: String,          // 人员唯一标识
  name: String,               // 姓名
  phone: String,              // 联系电话
  // ... 其他字段
}
```

---

## 3. 业务流程

### 3.1 整体流程图

```
用户打开任务分配页面
         ↓
   加载订单与房间信息
         ↓
   加载清洁员当日统计
         ↓
   用户点击"自动分配"按钮
         ↓
   ┌─────────────────────┐
   │  自动分配算法执行   │
   └─────────────────────┘
         ↓
   前端更新房间分配结果
         ↓
   用户点击"保存"按钮
         ↓
   后端保存分配结果
         ↓
   更新订单状态（如全部完成）
         ↓
   记录操作日志
```

---

## 4. 前端自动分配算法

### 4.1 入口函数（handleAutoAssign）

**位置**：`pages/fangtai/cleaner-assign-detail.vue`

**触发条件**：
- 用户点击"自动分配"按钮
- 订单状态不为"已完成"

**前置校验**：

```javascript
handleAutoAssign() {
  try {
    // 1. 校验订单状态
    if (this.orderInfo && this.orderInfo.status === '已完成') {
      uni.showToast({ title: '订单已完成，不能自动分配', icon: 'none' });
      return;
    }
    
    // 2. 校验房间列表
    if (!Array.isArray(this.roomDetailsList) || this.roomDetailsList.length === 0) {
      uni.showToast({ title: '没有可分配的房间', icon: 'none' });
      return;
    }
    
    // 3. 校验清洁员列表
    if (!Array.isArray(this.cleanerDaily) || this.cleanerDaily.length === 0) {
      uni.showToast({ title: '没有可用的清洁人员', icon: 'none' });
      return;
    }
    
    // 4. 执行自动分配
    this.autoAssignRooms();
    
  } catch(e) {
    uni.showToast({ title: '自动分配异常', icon: 'none' });
  }
}
```

---

### 4.2 核心分配算法（autoAssignRooms）

#### 4.2.1 算法步骤概览

```
步骤1: 筛选可用清洁员（状态=可接单 且 未达上限）
步骤2: 计算每个清洁员的剩余容量
步骤3: 按类型拆分（全职 / 兼职）
步骤4: 按优先级排序（区域优先级 > 全局优先级 > 剩余容量）
步骤5: 筛选待分配房间（排除"已打扫"状态）
步骤6: 构建清洁员ID映射表
步骤7: 优先分配给全职清洁员
步骤8: 剩余房间分配给兼职清洁员
步骤9: 应用分配结果到前端数据
步骤10: 显示分配结果提示
```

#### 4.2.2 详细实现代码

```javascript
autoAssignRooms() {
  try {
    // ========== 步骤1: 筛选可用清洁员 ==========
    const availableCleanersRaw = (this.cleanerDaily || []).filter(c => 
      (c && c.status === '可接单') && 
      Number(c.date_limit_num || 0) < Number(c.daily_room_limit || 0)
    );
    
    if (availableCleanersRaw.length === 0) {
      uni.showToast({ title: '没有可接单的清洁人员', icon: 'none' });
      return;
    }
    
    // ========== 步骤2: 计算剩余容量 ==========
    const cleaners = availableCleanersRaw.map(c => ({
      ...c,
      remainingCapacity: Math.max(0, 
        Number(c.daily_room_limit || 0) - Number(c.date_limit_num || 0)
      )
    }));
    
    // ========== 步骤3: 按类型拆分 ==========
    const fulltime = cleaners.filter(c => c.type === '全职');
    const parttime = cleaners.filter(c => c.type !== '全职');
    
    // ========== 步骤4: 排序函数 ==========
    const sorter = (a, b) => {
      // 4.1 优先比较区域优先级（高优先）
      const ap = Number(a.area_priority || 0);
      const bp = Number(b.area_priority || 0);
      if (ap !== bp) return bp - ap;
      
      // 4.2 其次比较全局优先级（高优先）
      const ag = Number(a.priority || 0);
      const bg = Number(b.priority || 0);
      if (ag !== bg) return bg - ag;
      
      // 4.3 最后比较剩余容量（容量大优先）
      return Number(b.remainingCapacity || 0) - Number(a.remainingCapacity || 0);
    };
    
    fulltime.sort(sorter);
    parttime.sort(sorter);
    
    // ========== 步骤5: 筛选待分配房间 ==========
    const rooms = (this.roomDetailsList || [])
      .map((r, i) => ({ idx: i, item: r }))
      .filter(x => (x && x.item && x.item.status !== '已打扫'));
    
    if (rooms.length === 0) {
      uni.showToast({ title: '没有需要分配的房间', icon: 'none' });
      return;
    }
    
    // ========== 步骤6: 构建清洁员ID映射表 ==========
    const localCleanerMap = {};
    (this.cleanerList || []).forEach(c => {
      if (!c) return;
      if (c.account) localCleanerMap[c.account] = c.cleaner_id;
      if (c.name) localCleanerMap[c.name] = c.cleaner_id;
    });
    
    // ========== 分配函数（通用） ==========
    const assignLoop = (targets, pool) => {
      const changes = [];
      for (let i = 0; i < targets.length; i++) {
        const r = targets[i];
        
        // 找到第一个有剩余容量的清洁员
        const candidate = pool.find(c => Number(c.remainingCapacity || 0) > 0);
        if (!candidate) break; // 无可用清洁员，停止分配
        
        // 映射到有效的 cleaner_id
        const mappedId = candidate.cleaner_id || 
                        localCleanerMap[candidate.account] || 
                        localCleanerMap[candidate.name] || '';
        
        if (!mappedId) continue; // 未映射到ID，跳过
        
        // 记录分配
        changes.push({ index: r.idx, cleaner_id: mappedId });
        
        // 消耗清洁员容量
        candidate.remainingCapacity = Number(candidate.remainingCapacity || 0) - 1;
      }
      return changes;
    };
    
    // ========== 步骤7: 优先分配全职 ==========
    const firstBatch = assignLoop(rooms, fulltime);
    
    // ========== 步骤8: 剩余分配兼职 ==========
    let remainingRooms = rooms.filter(r => 
      !firstBatch.some(ch => ch.index === r.idx)
    );
    const secondBatch = remainingRooms.length > 0 ? 
      assignLoop(remainingRooms, parttime) : [];
    
    // ========== 步骤9: 应用分配结果 ==========
    const allChanges = firstBatch.concat(secondBatch);
    allChanges.forEach(ch => {
      this.$set(this.roomDetailsList[ch.index], 'cleaner_id', ch.cleaner_id);
    });
    
    // ========== 步骤10: 结果提示 ==========
    const unassigned = (this.roomDetailsList || [])
      .filter(r => !r.cleaner_id && r.status !== '已打扫')
      .length;
    
    if (unassigned > 0) {
      uni.showToast({ title: `还有${unassigned}个未分配`, icon: 'none' });
    } else {
      uni.showToast({ title: '自动分配完成', icon: 'success' });
    }
    
  } catch(e) {
    uni.showToast({ title: '自动分配失败', icon: 'none' });
  }
}
```

---

### 4.3 分配优先级规则

#### 4.3.1 清洁员筛选条件

| 条件 | 说明 | 判断逻辑 |
|-----|------|---------|
| 状态 | 必须为"可接单" | `c.status === '可接单'` |
| 容量 | 当日接单数 < 每日上限 | `c.date_limit_num < c.daily_room_limit` |

#### 4.3.2 排序优先级（从高到低）

```
1. 区域优先级（area_priority）
   ↓ 数值越大越优先
   
2. 全局优先级（priority）
   ↓ 数值越大越优先
   
3. 剩余容量（remainingCapacity）
   ↓ 容量越大越优先
```

#### 4.3.3 类型优先级

```
1. 全职清洁员（type === '全职'）
   ↓ 优先分配
   
2. 兼职清洁员（type !== '全职'）
   ↓ 全职分配完后再分配
```

**设计理由**：
- **全职优先**：全职员工稳定性高，优先保证其工作量
- **区域优先级**：熟悉特定区域的清洁员效率更高
- **全局优先级**：综合能力强的清洁员优先分配
- **容量均衡**：剩余容量大的优先，实现负载均衡

---

### 4.4 房间筛选规则

**排除条件**：
- 状态为"已打扫"的房间（已完成，不再分配）

**包含条件**：
- 状态为"待接单"的房间
- 状态为"待打扫"的房间

```javascript
const rooms = (this.roomDetailsList || [])
  .map((r, i) => ({ idx: i, item: r }))
  .filter(x => (x && x.item && x.item.status !== '已打扫'));
```

---

## 5. 后端保存分配逻辑

### 5.1 保存入口（saveAssignments）

**位置**：`pages/fangtai/cleaner-assign-detail.vue`

```javascript
async saveAssignments() {
  if (!this.orderIdProp) {
    uni.showToast({ title: '缺少订单ID', icon: 'none' });
    return;
  }
  
  try {
    // 1. 校验订单状态
    if (this.orderInfo && this.orderInfo.status === '已完成') {
      uni.showToast({ title: '订单已完成，不能保存', icon: 'none' });
      return;
    }
    
    this.saving = true;
    const admin = uni.getStorageSync('adminInfo') || {};
    
    // 2. 前置校验：清洁员与状态必填
    const allowedStatuses = ['待接单', '待打扫', '已打扫'];
    const missingCleaner = (this.roomDetailsList || [])
      .filter(r => !r.cleaner_id).length;
    const missingStatus = (this.roomDetailsList || [])
      .filter(r => !r.status || allowedStatuses.indexOf(r.status) === -1).length;
    
    if (missingCleaner > 0 || missingStatus > 0) {
      uni.showToast({
        title: `有${missingCleaner}个房间未选清洁员，${missingStatus}个房间未选状态`,
        icon: 'none'
      });
      this.saving = false;
      return;
    }
    
    // 3. 组装请求数据
    const payloadRooms = (this.roomDetailsList || []).map(r => ({
      room_detail_id: r._id || r.room_detail_id,
      cleaner_id: r.cleaner_id,
      price: r.price,
      labor_price: r.labor_price,
      status: r.status
    }));
    
    const hotel = uni.getStorageSync('fangtai_hotel') || {};
    
    // 4. 调用云函数保存
    const { result } = await uniCloud.callFunction({
      name: 'fangtai_cleaner_manage',
      data: {
        action: 'assign_save_room_assignments',
        hotel_id: hotel.hotel_id || '',
        order_id: this.orderIdProp,
        roomAssignments: payloadRooms,
        admin_id: admin.admin_id || 'system'
      }
    });
    
    if (result && result.code === 0) {
      uni.showToast({ title: '保存成功', icon: 'success' });
      
      // 5. 刷新父页面并关闭弹窗
      const emitRefreshAndClose = () => {
        try {
          this.$emit('needRefresh', {
            action: 'assign_saved',
            orderId: this.orderIdProp
          });
        } catch(e) {}
        
        if (this.isModal) {
          this.$emit('close');
        } else {
          uni.navigateBack({ delta: 1 });
        }
      };
      
      setTimeout(emitRefreshAndClose, 300);
    } else {
      throw new Error((result && result.message) || '保存失败');
    }
    
  } catch(e) {
    uni.showToast({ title: e.message || '保存失败', icon: 'none' });
  } finally {
    this.saving = false;
  }
}
```

---

### 5.2 后端保存函数（assignSaveRoomAssignments）

**位置**：`uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js`

#### 5.2.1 函数签名

```javascript
async function assignSaveRoomAssignments(event, db, $, dbCmd)
```

**参数说明**：
- `event.order_id`：订单ID（必填）
- `event.roomAssignments`：房间分配数组（必填）
  - `room_detail_id`：房间明细ID
  - `cleaner_id`：清洁员ID
  - `price`：清扫价格
  - `labor_price`：工时价
  - `status`：状态（待接单/待打扫/已打扫）
- `event.admin_id`：操作员ID（可选）

#### 5.2.2 业务逻辑

```javascript
async function assignSaveRoomAssignments(event, db, $, dbCmd) {
  try {
    const { order_id, roomAssignments, admin_id } = event;
    
    // ========== 1. 参数校验 ==========
    if (!order_id || !Array.isArray(roomAssignments)) {
      return { code: -1, message: '参数不正确' };
    }
    
    // ========== 2. 预校验订单存在 ==========
    const orderRes = await db.collection('hotel_order')
      .where({ order_id })
      .get();
    const orderInfo = (orderRes.data || [])[0];
    
    if (!orderInfo) {
      return { code: -1, message: '未找到订单信息' };
    }
    
    // ========== 3. 校验清洁员与状态 ==========
    const allowedStatuses = ['待接单', '待打扫', '已打扫'];
    for (let i = 0; i < roomAssignments.length; i++) {
      const r = roomAssignments[i] || {};
      
      if (!r.cleaner_id) {
        return { code: -1, message: `第${i + 1}行清洁员不能为空` };
      }
      
      if (!r.status || allowedStatuses.indexOf(r.status) === -1) {
        return { code: -1, message: `第${i + 1}行状态不合法或为空` };
      }
    }
    
    // ========== 4. 事务外预读房间数据 ==========
    const allRoomsPreRes = await db.collection('hotel_order_room')
      .where({ order_id })
      .get();
    const allRoomsPre = allRoomsPreRes && allRoomsPreRes.data ? 
      allRoomsPreRes.data : [];
    
    // 构建旧数据索引
    const prevById = {};
    const cleanerIdSet = new Set();
    (allRoomsPre || []).forEach(r => {
      if (r && r._id) prevById[r._id] = r;
      if (r && r.cleaner_id) cleanerIdSet.add(r.cleaner_id);
    });
    
    // ========== 5. 预读清洁员信息 ==========
    let cleanerDocsMap = {};
    if (cleanerIdSet.size > 0) {
      const cleanersRes = await db.collection('cleaner')
        .where({ cleaner_id: dbCmd.in(Array.from(cleanerIdSet)) })
        .get();
      (cleanersRes.data || []).forEach(c => {
        if (c && c.cleaner_id) cleanerDocsMap[c.cleaner_id] = c;
      });
    }
    
    // ========== 6. 开启事务 ==========
    const t = await db.startTransaction();
    
    try {
      // ========== 7. 批量更新房间分配 ==========
      for (const r of roomAssignments) {
        if (!r.room_detail_id) continue;
        
        const updateData = {};
        if (r.cleaner_id) updateData.cleaner_id = r.cleaner_id;
        if (r.price != null) updateData.price = Number(r.price);
        if (r.labor_price != null) updateData.labor_price = Number(r.labor_price);
        if (r.status) {
          updateData.status = allowedStatuses.indexOf(r.status) !== -1 ? 
            r.status : '待接单';
        }
        
        // ========== 8. 处理状态回滚（已打扫 -> 其他状态） ==========
        try {
          const prev = prevById[r.room_detail_id];
          
          // 如果旧状态为"已打扫"，新状态不为"已打扫"
          if (prev && prev.status === '已打扫' && 
              updateData.status && updateData.status !== '已打扫') {
            
            const cleanerId = prev.cleaner_id || '';
            const laborAmt = Number(prev.labor_price || 0);
            const cleanerDoc = cleanerId ? cleanerDocsMap[cleanerId] : null;
            
            // 仅对兼职清洁员扣除余额
            if (cleanerDoc && cleanerDoc.type === '兼职' && laborAmt > 0) {
              // 扣除清洁员余额
              await t.collection('cleaner')
                .doc(cleanerDoc._id)
                .update({ balance: dbCmd.inc(-laborAmt) });
              
              // 记录余额流水
              await t.collection('cleaner_balance_record').add({
                record_id: genId('CBR'),
                hotel_id: orderInfo.hotel_id || '',
                cleaner_id: cleanerId,
                admin_id: admin_id || 'system',
                operater_id: admin_id || '',
                group_id: orderInfo.group_id || '',
                amount: laborAmt,
                type: '扣除',
                remark: `回滚房间状态 订单 ${order_id} 房间 ${prev.room_detail_id || prev._id}`,
                create_time: new Date()
              });
              
              // 记录订单日志
              await t.collection('hotel_order_logs').add({
                order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
                order_id,
                action: '回滚余额',
                desc: `房间(${prev.room_detail_id || prev._id}) 状态由 已打扫 回滚为 ${updateData.status}，扣除清洁员(${cleanerId}) 工时价 ¥${laborAmt}`,
                account_id: admin_id || 'system',
                account_type: 'admin',
                action_time: Date.now()
              });
            }
          }
        } catch (e) {
          // 忽略单条回滚失败
        }
        
        // 更新房间明细
        await t.collection('hotel_order_room')
          .doc(r.room_detail_id)
          .update(updateData);
      }
      
      // ========== 9. 判断订单是否全部完成 ==========
      let statusTo = '未完成';
      const updatesMap = {};
      
      for (const r of roomAssignments) {
        if (r && r.room_detail_id && r.status) {
          updatesMap[r.room_detail_id] = r.status;
        }
      }
      
      // 合并旧数据和新更新的状态
      const mergedStatuses = allRoomsPre.map(r => ({
        id: r._id,
        status: updatesMap[r._id] || r.status
      }));
      
      const totalRooms = mergedStatuses.length;
      const cleanedRooms = mergedStatuses.filter(x => x.status === '已打扫').length;
      
      // 如果全部房间都已打扫，订单状态改为"已完成"
      if (totalRooms > 0 && cleanedRooms === totalRooms) {
        statusTo = '已完成';
      }
      
      await t.collection('hotel_order')
        .doc(orderInfo._id)
        .update({ status: statusTo });
      
      // ========== 10. 写入操作员日志 ==========
      try {
        const operaterId = resolveOperaterId(event) || admin_id || '';
        const now = new Date();
        
        await t.collection('hotel_operater_logs').add({
          logs_id: genId('HLOG'),
          logs_time: now,
          logs_time_str: fmtTimeStr(now),
          operater_id: operaterId,
          hotel_id: orderInfo.hotel_id || '',
          action: '分配清扫任务',
          detail: {
            order_id: order_id,
            total_rooms: totalRooms,
            cleaned_rooms: cleanedRooms,
            order_status: statusTo,
            assignments: roomAssignments.map(r => ({
              room_detail_id: r.room_detail_id,
              cleaner_id: r.cleaner_id,
              status: r.status
            })),
            remark: `分配清扫任务：${roomAssignments.length}个房间`
          }
        });
      } catch (logErr) {
        console.warn('[assign_save_room_assignments] 记录操作员日志失败(不影响主流程):', logErr);
      }
      
      // ========== 11. 提交事务 ==========
      await t.commit();
      
      return {
        code: 0,
        message: '保存成功',
        data: {
          totalRooms,
          cleanedRooms,
          isAllCleaned: cleanedRooms === totalRooms
        }
      };
      
    } catch (err) {
      // 事务回滚
      try { await t.rollback(); } catch (e2) { }
      throw err;
    }
    
  } catch (e) {
    console.error('[Assign][save_room_assignments] error:', e && e.message, e && e.stack);
    return { code: -1, message: '保存失败：' + e.message };
  }
}
```

---

## 6. 清洁员当日统计

### 6.1 获取清洁员统计（assignGetCleanerDailyStats）

**功能**：获取指定订单区域的清洁员列表，并统计每个清洁员当日已接单数量

**位置**：`uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js`

```javascript
async function assignGetCleanerDailyStats(event, db, $, dbCmd) {
  try {
    const { hotel_id, order_id } = event;
    
    // 1. 获取订单信息
    const orderRes = await db.collection('hotel_order')
      .where({ order_id })
      .get();
    const orderInfo = (orderRes.data || [])[0];
    
    if (!orderInfo) {
      return { code: -1, message: '未找到订单' };
    }
    
    // 2. 获取订单关联的区域ID
    const area_id = orderInfo.area_id || '';
    
    // 3. 查询该区域的所有清洁员（关联 person 表）
    const allCleaners = await db.collection('cleaner')
      .aggregate()
      .match({ hotel_id, status: '可接单' })
      .lookup({
        from: 'person',
        localField: 'person_id',
        foreignField: 'person_id',
        as: 'person_info'
      })
      .project({
        cleaner_id: 1,
        account: 1,
        status: 1,
        type: 1,
        area_id: 1,
        daily_room_limit: 1,
        priority: 1,
        name: '$person_info.name',
        phone: '$person_info.phone'
      })
      .end();
    
    // 4. 过滤出负责该区域的清洁员
    const cleanersData = (allCleaners.data || []).filter(c => 
      Array.isArray(c.area_id) ? 
        c.area_id.includes(area_id) : 
        c.area_id === area_id
    );
    
    // 5. 追加区域优先级
    try {
      const cleanerIds = cleanersData.map(c => c.cleaner_id).filter(Boolean);
      
      if (cleanerIds.length > 0) {
        const priRes = await db.collection('cleaner_area_priority')
          .where({ area_id, cleaner_id: dbCmd.in(cleanerIds) })
          .field({ cleaner_id: true, priority: true })
          .get();
        
        const priMap = {};
        (priRes.data || []).forEach(p => {
          priMap[p.cleaner_id] = Number(p.priority) || 0;
        });
        
        cleanersData.forEach(c => {
          c.area_priority = typeof priMap[c.cleaner_id] === 'number' ? 
            priMap[c.cleaner_id] : 0;
        });
      } else {
        cleanersData.forEach(c => { c.area_priority = 0; });
      }
    } catch (e) {
      cleanersData.forEach(c => { c.area_priority = 0; });
    }
    
    // 6. 统计当日接单数量
    const sameDayOrders = await db.collection('hotel_order')
      .where({ order_date: orderInfo.order_date })
      .get();
    const dailyOrderIds = (sameDayOrders.data || []).map(o => o.order_id);
    
    const list = [];
    for (const c of cleanersData) {
      const rc = await db.collection('hotel_order_room')
        .where({
          cleaner_id: c.cleaner_id,
          order_id: dbCmd.in(dailyOrderIds)
        })
        .count();
      
      list.push({
        ...c,
        date_limit_num: rc.total || 0  // 当日已接单数量
      });
    }
    
    // 7. 排序（区域优先级 > 全局优先级 > 当日接单数）
    list.sort((a, b) => {
      if ((a.area_priority || 0) !== (b.area_priority || 0)) {
        return (b.area_priority || 0) - (a.area_priority || 0);
      }
      if ((a.priority || 0) !== (b.priority || 0)) {
        return (b.priority || 0) - (a.priority || 0);
      }
      return (a.date_limit_num || 0) - (b.date_limit_num || 0);
    });
    
    return {
      code: 0,
      data: {
        orderInfo,
        cleanerList: list
      }
    };
    
  } catch (e) {
    console.error('[Assign][get_cleaner_daily_stats] error:', e && e.message, e && e.stack);
    return { code: -1, message: '获取失败：' + e.message };
  }
}
```

---

## 7. 订单状态自动更新

### 7.1 状态判定规则

| 条件 | 订单状态 |
|-----|---------|
| 所有房间状态都为"已打扫" | 已完成 |
| 存在未完成的房间 | 未完成 |

### 7.2 实现逻辑

```javascript
// 合并旧数据和新更新的状态
const mergedStatuses = allRoomsPre.map(r => ({
  id: r._id,
  status: updatesMap[r._id] || r.status
}));

const totalRooms = mergedStatuses.length;
const cleanedRooms = mergedStatuses.filter(x => x.status === '已打扫').length;

// 判断是否全部完成
let statusTo = '未完成';
if (totalRooms > 0 && cleanedRooms === totalRooms) {
  statusTo = '已完成';
}

// 更新订单状态
await t.collection('hotel_order')
  .doc(orderInfo._id)
  .update({ status: statusTo });
```

---

## 8. 余额回滚机制

### 8.1 触发条件

当房间状态从"已打扫"回滚到其他状态时，需要扣除已结算的工时价。

### 8.2 回滚规则

| 条件 | 操作 |
|-----|------|
| 清洁员类型 = 兼职 | 扣除余额，记录流水 |
| 清洁员类型 = 全职 | 不扣除余额（全职按月结算） |
| 工时价 = 0 | 不扣除余额 |

### 8.3 实现逻辑

```javascript
const prev = prevById[r.room_detail_id];

// 判断是否需要回滚
if (prev && prev.status === '已打扫' && 
    updateData.status && updateData.status !== '已打扫') {
  
  const cleanerId = prev.cleaner_id || '';
  const laborAmt = Number(prev.labor_price || 0);
  const cleanerDoc = cleanerId ? cleanerDocsMap[cleanerId] : null;
  
  // 仅对兼职清洁员扣除余额
  if (cleanerDoc && cleanerDoc.type === '兼职' && laborAmt > 0) {
    // 1. 扣除余额
    await t.collection('cleaner')
      .doc(cleanerDoc._id)
      .update({ balance: dbCmd.inc(-laborAmt) });
    
    // 2. 记录余额流水
    await t.collection('cleaner_balance_record').add({
      record_id: genId('CBR'),
      hotel_id: orderInfo.hotel_id || '',
      cleaner_id: cleanerId,
      amount: laborAmt,
      type: '扣除',
      remark: `回滚房间状态 订单 ${order_id} 房间 ${prev.room_detail_id}`,
      create_time: new Date()
    });
    
    // 3. 记录订单日志
    await t.collection('hotel_order_logs').add({
      order_logs_id: `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      order_id,
      action: '回滚余额',
      desc: `房间(${prev.room_detail_id}) 状态由 已打扫 回滚为 ${updateData.status}，扣除清洁员(${cleanerId}) 工时价 ¥${laborAmt}`,
      account_id: admin_id || 'system',
      account_type: 'admin',
      action_time: Date.now()
    });
  }
}
```

---

## 9. 日志记录

### 9.1 操作员日志（hotel_operater_logs）

**记录时机**：每次保存分配时

**日志内容**：
```javascript
{
  logs_id: "HLOG_1701234567890_1234",
  logs_time: Date("2023-11-29T10:30:00.000Z"),
  logs_time_str: "2023-11-29 18:30:00",
  operater_id: "OPERATOR_001",
  hotel_id: "HOTEL_001",
  action: "分配清扫任务",
  detail: {
    order_id: "ORD_001",
    total_rooms: 10,
    cleaned_rooms: 3,
    order_status: "未完成",
    assignments: [
      {
        room_detail_id: "RD_001",
        cleaner_id: "CLEANER_001",
        status: "待打扫"
      },
      // ... 更多房间
    ],
    remark: "分配清扫任务：10个房间"
  }
}
```

### 9.2 订单日志（hotel_order_logs）

**记录时机**：余额回滚时

**日志内容**：
```javascript
{
  order_logs_id: "1701234567890_abc123",
  order_id: "ORD_001",
  action: "回滚余额",
  desc: "房间(RD_001) 状态由 已打扫 回滚为 待打扫，扣除清洁员(CLEANER_001) 工时价 ¥50",
  account_id: "ADMIN_001",
  account_type: "admin",
  action_time: 1701234567890
}
```

---

## 10. 错误处理

### 10.1 前端错误处理

| 错误场景 | 错误提示 | 处理方式 |
|---------|---------|---------|
| 订单已完成 | "订单已完成，不能自动分配" | 禁用自动分配按钮 |
| 无可分配房间 | "没有可分配的房间" | 提示用户 |
| 无可用清洁员 | "没有可用的清洁人员" | 提示用户 |
| 无可接单清洁员 | "没有可接单的清洁人员" | 提示用户 |
| 部分未分配 | "还有X个未分配" | 提示用户手动分配 |
| 清洁员未选 | "有X个房间未选清洁员" | 阻止保存 |
| 状态未选 | "有X个房间未选状态" | 阻止保存 |

### 10.2 后端错误处理

| 错误码 | 错误信息 | 原因 | 解决方案 |
|-------|---------|------|---------|
| -1 | 参数不正确 | 缺少必填参数 | 检查前端传参 |
| -1 | 未找到订单信息 | 订单不存在 | 检查订单ID |
| -1 | 第X行清洁员不能为空 | 清洁员未分配 | 前端必须选择清洁员 |
| -1 | 第X行状态不合法或为空 | 状态值错误 | 检查状态枚举值 |
| -1 | 保存失败：[具体错误] | 数据库操作失败 | 查看后端日志 |

---

## 11. 性能优化

### 11.1 前端优化

- **批量操作**：一次性处理所有房间分配，减少循环次数
- **索引映射**：使用 `localCleanerMap` 快速查找清洁员ID
- **容量计算**：预先计算剩余容量，避免重复计算
- **排序优化**：一次排序，多次使用

### 11.2 后端优化

- **预读数据**：事务外预读房间和清洁员数据，减少事务时长
- **批量查询**：使用 `dbCmd.in()` 批量查询
- **聚合查询**：使用 `aggregate` 和 `lookup` 减少查询次数
- **事务范围**：仅在必要时使用事务，缩短事务持续时间

---

## 12. 测试用例

### 12.1 正常流程测试

| 测试场景 | 前置条件 | 操作步骤 | 预期结果 |
|---------|---------|---------|---------|
| 自动分配全职 | 有5个房间，3个全职清洁员 | 点击"自动分配" | 房间优先分配给全职清洁员 |
| 自动分配兼职 | 有10个房间，2个全职（上限5），3个兼职 | 点击"自动分配" | 前10个分配给全职，剩余分配给兼职 |
| 优先级分配 | 清洁员A优先级10，B优先级5 | 点击"自动分配" | A优先获得分配 |
| 容量均衡 | 清洁员A已接2单，B已接0单 | 点击"自动分配" | B优先获得分配 |
| 保存分配 | 所有房间已分配清洁员 | 点击"保存" | 保存成功，订单状态更新 |

### 12.2 异常流程测试

| 测试场景 | 前置条件 | 操作步骤 | 预期结果 |
|---------|---------|---------|---------|
| 清洁员全部达上限 | 所有清洁员已达每日上限 | 点击"自动分配" | 提示"没有可接单的清洁人员" |
| 部分未分配 | 房间数 > 清洁员总容量 | 点击"自动分配" | 提示"还有X个未分配" |
| 未选清洁员保存 | 有房间未分配清洁员 | 点击"保存" | 提示错误，阻止保存 |
| 订单已完成 | 订单状态为"已完成" | 点击"自动分配" | 提示"订单已完成，不能自动分配" |
| 状态回滚 | 房间状态从"已打扫"改为"待打扫" | 点击"保存" | 扣除兼职清洁员余额 |

### 12.3 边界条件测试

| 测试场景 | 前置条件 | 操作步骤 | 预期结果 |
|---------|---------|---------|---------|
| 无房间 | 订单无房间明细 | 点击"自动分配" | 提示"没有可分配的房间" |
| 无清洁员 | 区域无清洁员 | 点击"自动分配" | 提示"没有可用的清洁人员" |
| 全部已打扫 | 所有房间状态为"已打扫" | 点击"自动分配" | 提示"没有需要分配的房间" |
| 大批量分配 | 100+个房间 | 点击"自动分配" | 成功分配，性能可接受 |

---

## 13. 相关文件清单

### 13.1 前端文件

- `pages/fangtai/cleaner-assign-detail.vue`：任务分配页面
- `pages/fangtai/fangtai-clean-index.vue`：清扫订单列表页面

### 13.2 后端文件

- `uniCloud-aliyun/cloudfunctions/fangtai_cleaner_manage/index.js`：清扫管理云函数

### 13.3 数据库集合

- `hotel_order`：清扫订单主表
- `hotel_order_room`：订单房间明细表
- `cleaner`：清洁员表
- `cleaner_area_priority`：清洁员区域优先级表
- `person`：人员信息表
- `cleaner_balance_record`：清洁员余额流水表
- `hotel_order_logs`：订单日志表
- `hotel_operater_logs`：操作员日志表

---

## 14. 算法复杂度分析

### 14.1 时间复杂度

| 操作 | 复杂度 | 说明 |
|-----|-------|------|
| 筛选清洁员 | O(n) | n = 清洁员总数 |
| 排序清洁员 | O(n log n) | 两次排序（全职+兼职） |
| 分配房间 | O(m × n) | m = 房间数，n = 清洁员数 |
| 总体 | O(n log n + m × n) | 当 m << n 时接近 O(n log n) |

### 14.2 空间复杂度

| 数据结构 | 复杂度 | 说明 |
|---------|-------|------|
| cleaners 数组 | O(n) | 清洁员列表 |
| rooms 数组 | O(m) | 房间列表 |
| localCleanerMap | O(n) | 清洁员ID映射 |
| 总体 | O(n + m) | 线性空间 |

---

## 15. 总结

自动分配清洁人员功能的核心特点：

1. **智能分配**：基于优先级、类型、负载的多维度智能分配算法
2. **灵活配置**：支持全局优先级和区域优先级的灵活配置
3. **负载均衡**：优先分配给剩余容量大的清洁员，实现负载均衡
4. **类型优先**：全职清洁员优先分配，保证稳定性
5. **状态管理**：自动判断订单完成状态，简化管理流程
6. **余额保护**：状态回滚时自动扣除余额，保证财务准确
7. **完整日志**：记录所有操作，支持审计和追溯
8. **事务保证**：使用数据库事务确保数据一致性

通过合理的算法设计和完善的错误处理，该功能大幅提升了任务分配效率，减少了人工操作成本。
