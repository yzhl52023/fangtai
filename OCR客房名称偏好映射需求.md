# OCR 客房名称偏好映射需求

## 📋 概述

本文档描述了 OCR 识别系统中，如何将识别到的客房名称自动映射到酒店房间规格（`hotel_room_spec`）的功能需求。通过记录用户的历史选择偏好，实现智能推荐和自动匹配。

---

## 🎯 业务背景

### 问题场景

OTA 平台订单中的客房名称与酒店内部房间规格名称往往不一致：

| OTA 平台 | 客房名称（OCR 识别） | 酒店内部规格名称 |
| -------- | -------------------- | ---------------- |
| 携程     | 年禧云端高层大床房   | 豪华大床房       |
| 美团     | 华享悦景大床房       | 豪华大床房       |
| 飞猪     | 舒适双床房           | 标准双床房       |

**用户痛点：**

- 每次 OCR 识别后，需要手动选择对应的房间规格
- 相同的客房名称，每次都要重复选择
- 无法记住历史选择，效率低下

### 解决方案

通过在 `hotel_room_spec` 表中增加偏好字段，记录每个规格对应的客房名称列表，实现：

✅ **自动匹配**：识别到客房名称后，自动选中对应的房间规格
✅ **智能学习**：用户每次选择后，自动更新偏好列表
✅ **优先级排序**：最近选择的客房名称优先级最高
✅ **多平台支持**：不同 OTA 平台使用独立的偏好字段

---

## 📊 数据结构

### hotel_room_spec 表结构

```json
{
  "_id": "ObjectId",
  "hotel_spec_id": "spec_001",
  "hotel_spec_name": "豪华大床房",
  "beds_num": "1",
  "area": "35",
  "retail_price": 588,

  // 新增字段：通用偏好（携程、飞猪等）
  "pianhao_str": "年禧云端高层大床房,豪华大床房,舒适大床房",

  // 新增字段：美团专用偏好
  "pianhao_str_meituan": "华享悦景大床房,美团豪华大床房"
}
```

### 字段说明

#### pianhao_str（通用偏好字符串）

- **类型**: String
- **默认值**: ""（空字符串）
- **格式**: 逗号分隔的客房名称列表
- **排序规则**: 最新选择的在最前面（左侧）
- **适用平台**: 携程、飞猪、去哪儿网、艺龙等
- **示例**: `"年禧云端高层大床房,豪华大床房,舒适大床房"`

#### pianhao_str_meituan（美团专用偏好字符串）

- **类型**: String
- **默认值**: ""（空字符串）
- **格式**: 逗号分隔的客房名称列表
- **排序规则**: 最新选择的在最前面（左侧）
- **适用平台**: 美团、美团酒店
- **示例**: `"华享悦景大床房,美团豪华大床房"`

---

## 🔄 工作流程

### 流程 1：首次识别某客房名称

```
OCR识别到客房名称: "年禧云端高层大床房"
    ↓
查询所有房间规格的 pianhao_str 字段
    ↓
未找到匹配（所有规格的 pianhao_str 都不包含该名称）
    ↓
显示所有规格供用户选择（不预选）
    ↓
用户手动选择: "豪华大床房"（spec_001）
    ↓
更新 spec_001 的 pianhao_str
    ↓
pianhao_str: "年禧云端高层大床房"
```

---

### 流程 2：再次识别相同客房名称

```
OCR识别到客房名称: "年禧云端高层大床房"
    ↓
查询所有房间规格的 pianhao_str 字段
    ↓
找到匹配: spec_001 的 pianhao_str 包含该名称
    ↓
自动选中 spec_001 ✅
    ↓
用户确认（无需手动选择）
```

---

### 流程 3：同一客房名称，用户改选其他规格

```
OCR识别到客房名称: "年禧云端高层大床房"
    ↓
自动选中: spec_001（豪华大床房）
    ↓
用户手动改选: spec_002（行政大床房）
    ↓
更新两个规格的 pianhao_str
    ↓
spec_001: "豪华大床房,舒适大床房"（移除"年禧云端高层大床房"）
spec_002: "年禧云端高层大床房,行政套房"（添加到最前面）
```

**注意**：当前实现中，旧规格的偏好不会自动移除，需要手动清理或后续优化。

---

### 流程 4：美团平台的独立偏好

```
OCR识别到客房名称: "华享悦景大床房"
平台: 美团
    ↓
查询所有房间规格的 pianhao_str_meituan 字段
    ↓
找到匹配: spec_001 的 pianhao_str_meituan 包含该名称
    ↓
自动选中 spec_001 ✅
```

**关键点**：美团使用独立字段，不影响其他平台的偏好。

---

## 💻 核心代码实现

### 1. 自动匹配规格（前端）

**位置**: `pages/index/ocr-preview.uvue`

```javascript
// 获取偏好的房间规格（根据客房名称）
getPreferredSpecId(roomName) {
    if (!roomName || this.hotelRoomSpecs.length === 0) {
        return ''
    }

    let bestSpec = null
    let bestPosition = -1

    // 遍历所有规格，找到包含该客房名称且位置最靠前的
    this.hotelRoomSpecs.forEach((spec) => {
        const pianhaoStr = spec.pianhao_str || ''

        if (!pianhaoStr) return

        // 解析偏好列表
        const preferences = pianhaoStr.split(',').map(s => s.trim())
        const position = preferences.indexOf(roomName)

        // 找到匹配且位置更靠前的
        if (position !== -1 && (bestPosition === -1 || position < bestPosition)) {
            bestPosition = position
            bestSpec = spec
        }
    })

    return bestSpec ? bestSpec.hotel_spec_id : ''
}
```

**匹配规则**：

1. 遍历所有房间规格
2. 解析每个规格的 `pianhao_str` 字段为数组
3. 查找客房名称在数组中的位置
4. 选择位置最靠前（优先级最高）的规格

---

### 2. 保存偏好（前端）

**位置**: `pages/index/ocr-preview.uvue`

```javascript
// 保存房间偏好到数据库
async saveRoomPreference(roomName, specId) {
    if (!roomName || !specId) return

    try {
        // 查找选中的规格
        const spec = this.hotelRoomSpecs.find(s => s.hotel_spec_id === specId)
        if (!spec) return

        // 更新偏好字符串
        const currentPianhaoStr = spec.pianhao_str || ''
        const newPianhaoStr = this.updatePreferenceString(currentPianhaoStr, roomName)

        // 更新数据库
        const db = uniCloud.database()
        await db.collection('hotel_room_spec')
            .where({ hotel_spec_id: specId })
            .update({ pianhao_str: newPianhaoStr })

    } catch (e) {
        console.error('保存偏好失败', e)
        // 静默失败，不影响用户流程
    }
}
```

**触发时机**：

- 用户通过 picker 选择房间规格时
- 自动调用 `saveRoomPreference()`

---

### 3. 更新偏好字符串

**位置**: `pages/index/ocr-preview.uvue`

```javascript
// 更新偏好字符串
updatePreferenceString(currentStr, newRoomName) {
    // 解析现有字符串为数组
    let preferences = currentStr
        ? currentStr.split(',').map(s => s.trim()).filter(s => s)
        : []

    // 移除已存在的相同客房名称（去重）
    preferences = preferences.filter(name => name !== newRoomName)

    // 将新选择添加到最前面（最高优先级）
    preferences.unshift(newRoomName)

    // 重新组合为字符串
    return preferences.join(',')
}
```

**逻辑说明**：

1. 解析现有偏好字符串为数组
2. 移除重复的客房名称（如果存在）
3. 将新客房名称添加到数组最前面
4. 重新组合为逗号分隔的字符串

**示例**：

```javascript
// 第1次选择
currentStr: ""
newRoomName: "年禧云端高层大床房"
结果: "年禧云端高层大床房"

// 第2次选择（不同客房名称）
currentStr: "年禧云端高层大床房"
newRoomName: "豪华大床房"
结果: "豪华大床房,年禧云端高层大床房"

// 第3次选择（重复客房名称）
currentStr: "豪华大床房,年禧云端高层大床房"
newRoomName: "年禧云端高层大床房"
结果: "年禧云端高层大床房,豪华大床房"（移到最前面）
```

---

### 4. 美团平台的特殊处理

**位置**: `pages/index/ocr-preview-meituan.uvue`

```javascript
// 美团专用：保存房间偏好
async saveRoomPreference(roomName, specId) {
    // ...

    // 使用美团专用字段
    const currentPianhaoStr = spec.pianhao_str_meituan || ''
    const newPianhaoStr = this.updatePreferenceString(currentPianhaoStr, roomName)

    await db.collection('hotel_room_spec')
        .where({ hotel_spec_id: specId })
        .update({ pianhao_str_meituan: newPianhaoStr })
}

// 美团专用：获取偏好规格
getPreferredSpecId(roomName) {
    // ...

    // 从 pianhao_str_meituan 字段查找
    const pianhaoStr = spec.pianhao_str_meituan || ''

    // ...
}
```

**关键差异**：

- 使用 `pianhao_str_meituan` 字段
- 其他逻辑完全相同

---

## 🎨 用户体验

### 场景 1：首次使用

```
┌─────────────────────────────────────┐
│ 房间 1                               │
├─────────────────────────────────────┤
│ 客房名称: 年禧云端高层大床房          │
│                                      │
│ 匹配规格: [请选择房间规格 ▼]         │
│   - 豪华大床房 | 1张床 | 35㎡        │
│   - 标准大床房 | 1张床 | 28㎡        │
│   - 行政套房 | 2张床 | 50㎡          │
└─────────────────────────────────────┘

用户手动选择: 豪华大床房
系统自动保存偏好 ✅
```

---

### 场景 2：再次使用（自动匹配）

```
┌─────────────────────────────────────┐
│ 房间 1                               │
├─────────────────────────────────────┤
│ 客房名称: 年禧云端高层大床房          │
│                                      │
│ 匹配规格: 豪华大床房 | 1张床 | 35㎡  │
│           ✅ 已自动匹配               │
└─────────────────────────────────────┘

用户无需操作，直接确认 ✅
```

---

### 场景 3：改选其他规格

```
┌─────────────────────────────────────┐
│ 房间 1                               │
├─────────────────────────────────────┤
│ 客房名称: 年禧云端高层大床房          │
│                                      │
│ 匹配规格: [豪华大床房 ▼]             │
│   - 豪华大床房 | 1张床 | 35㎡ ✓      │
│   - 标准大床房 | 1张床 | 28㎡        │
│   - 行政套房 | 2张床 | 50㎡          │
└─────────────────────────────────────┘

用户改选: 行政套房
系统更新偏好 ✅
```

---

## 🔧 技术要点

### 1. 数据一致性

**问题**：多个规格可能包含相同的客房名称

**当前方案**：允许多个规格包含相同客房名称，按位置优先级匹配

**示例**：

```javascript
spec_001.pianhao_str: "年禧云端高层大床房,豪华大床房"  // 位置0
spec_002.pianhao_str: "行政套房,年禧云端高层大床房"    // 位置1

// 识别到"年禧云端高层大床房"时，选择 spec_001（位置更靠前）
```

**优化方案**（可选）：

- 用户改选时，自动从旧规格中移除该客房名称
- 需要额外的数据库查询和更新操作

---

### 2. 字符串解析

**注意事项**：

- 客房名称中可能包含特殊字符
- 需要正确处理空格、空字符串
- 避免重复添加相同名称

**处理方式**：

```javascript
// 解析时过滤空字符串
const preferences = currentStr
  .split(',')
  .map((s) => s.trim())
  .filter((s) => s) // 过滤空字符串

// 去重
preferences = preferences.filter((name) => name !== newRoomName)
```

---

### 3. 性能优化

**查询优化**：

- 加载房间规格时，一次性获取所有 `pianhao_str` 字段
- 避免每次匹配时重复查询数据库

**更新优化**：

- 使用数据库的原子更新操作
- 避免并发更新导致数据丢失

```javascript
// 原子更新
await db
  .collection('hotel_room_spec')
  .where({ hotel_spec_id: specId })
  .update({ pianhao_str: newPianhaoStr })
```

---

### 4. 错误处理

**静默失败**：

- 偏好保存失败不应影响订单创建流程
- 使用 try-catch 捕获错误，仅记录日志

```javascript
try {
  await saveRoomPreference(roomName, specId)
} catch (e) {
  console.error('保存偏好失败', e)
  // 不显示错误提示，不阻塞流程
}
```

---

## 📋 数据库 Schema

### hotel_room_spec.schema.json

```json
{
  "bsonType": "object",
  "required": [
    "hotel_spec_id",
    "hotel_spec_name",
    "beds_num",
    "area",
    "retail_price"
  ],
  "properties": {
    "hotel_spec_id": {
      "bsonType": "string",
      "description": "hotel custom room spec id"
    },
    "hotel_spec_name": {
      "bsonType": "string",
      "description": "hotel custom room spec name"
    },
    "pianhao_str": {
      "bsonType": "string",
      "description": "用户偏好的客房名称列表，逗号分隔，最新的在前",
      "title": "偏好字符串",
      "default": ""
    },
    "pianhao_str_meituan": {
      "bsonType": "string",
      "description": "美团房型偏好字符串，逗号分隔的OCR识别客房名称列表，越靠前优先级越高",
      "title": "美团偏好字符串",
      "default": ""
    }
  }
}
```

---

## 🧪 测试用例

### 测试 1：首次匹配

```javascript
// 初始状态
spec_001.pianhao_str = ''

// 操作
OCR识别: '年禧云端高层大床房'
用户选择: spec_001

// 预期结果
spec_001.pianhao_str = '年禧云端高层大床房'
```

---

### 测试 2：重复选择（幂等性）

```javascript
// 初始状态
spec_001.pianhao_str = "年禧云端高层大床房"

// 操作
OCR识别: "年禧云端高层大床房"
用户选择: spec_001（再次选择）

// 预期结果
spec_001.pianhao_str = "年禧云端高层大床房"（不变）
```

---

### 测试 3：多次选择（优先级更新）

```javascript
// 初始状态
spec_001.pianhao_str = '豪华大床房,年禧云端高层大床房'

// 操作
OCR识别: '年禧云端高层大床房'
用户选择: spec_001

// 预期结果
spec_001.pianhao_str = '年禧云端高层大床房,豪华大床房'
// "年禧云端高层大床房" 移到最前面
```

---

### 测试 4：改选其他规格

```javascript
// 初始状态
spec_001.pianhao_str = "年禧云端高层大床房"
spec_002.pianhao_str = ""

// 操作
OCR识别: "年禧云端高层大床房"
自动匹配: spec_001
用户改选: spec_002

// 预期结果
spec_001.pianhao_str = "年禧云端高层大床房"（不变，需要手动清理）
spec_002.pianhao_str = "年禧云端高层大床房"
```

**注意**：当前实现不会自动清理旧规格的偏好。

---

### 测试 5：美团独立偏好

```javascript
// 初始状态
spec_001.pianhao_str = "年禧云端高层大床房"
spec_001.pianhao_str_meituan = ""

// 操作（美团平台）
OCR识别: "华享悦景大床房"
用户选择: spec_001

// 预期结果
spec_001.pianhao_str = "年禧云端高层大床房"（不变）
spec_001.pianhao_str_meituan = "华享悦景大床房"
```

---

## 🚀 部署清单

### 1. 数据库更新

```javascript
// 为现有记录添加新字段（如果不存在）
db.collection('hotel_room_spec').update(
  {},
  {
    $set: {
      pianhao_str: '',
      pianhao_str_meituan: '',
    },
  },
  { multi: true }
)
```

---

### 2. 前端页面更新

**需要更新的文件**：

- `pages/index/ocr-preview.uvue`（携程等通用平台）
- `pages/index/ocr-preview-meituan.uvue`（美团专用）

**关键方法**：

- `getPreferredSpecId()` - 自动匹配规格
- `saveRoomPreference()` - 保存偏好
- `updatePreferenceString()` - 更新偏好字符串
- `onRoomSpecChange()` - 规格选择变化时触发保存

---

### 3. 验证步骤

1. **数据库验证**：

   ```javascript
   db.collection('hotel_room_spec').findOne()
   // 检查是否有 pianhao_str 和 pianhao_str_meituan 字段
   ```

2. **功能验证**：

   - 首次识别某客房名称，手动选择规格
   - 再次识别相同客房名称，检查是否自动匹配
   - 改选其他规格，检查偏好是否更新

3. **平台隔离验证**：
   - 携程订单选择规格，检查 `pianhao_str`
   - 美团订单选择规格，检查 `pianhao_str_meituan`
   - 确认两个字段互不影响

---

## 📈 优化方向

### 1. 自动清理旧偏好

**问题**：用户改选其他规格时，旧规格的偏好不会自动移除

**方案**：

```javascript
async saveRoomPreference(roomName, specId) {
    // 1. 查找所有包含该客房名称的规格
    const specsWithSameName = this.hotelRoomSpecs.filter(spec => {
        const pianhaoStr = spec.pianhao_str || ''
        return pianhaoStr.split(',').includes(roomName)
    })

    // 2. 从其他规格中移除该客房名称
    for (const spec of specsWithSameName) {
        if (spec.hotel_spec_id !== specId) {
            const newPianhaoStr = this.removeFromPreferenceString(
                spec.pianhao_str,
                roomName
            )
            await db.collection('hotel_room_spec')
                .where({ hotel_spec_id: spec.hotel_spec_id })
                .update({ pianhao_str: newPianhaoStr })
        }
    }

    // 3. 添加到新规格
    // ...
}
```

---

### 2. 偏好权重

**问题**：所有偏好的优先级仅由位置决定

**方案**：记录每个偏好的使用次数和最后使用时间

```json
{
  "pianhao_str": "年禧云端高层大床房,豪华大床房",
  "pianhao_weights": {
    "年禧云端高层大床房": {
      "count": 10,
      "last_used": "2024-01-15T10:30:00Z"
    },
    "豪华大床房": {
      "count": 5,
      "last_used": "2024-01-10T08:20:00Z"
    }
  }
}
```

---

### 3. 模糊匹配

**问题**：客房名称必须完全匹配才能自动选择

**方案**：支持模糊匹配（相似度计算）

```javascript
// 计算字符串相似度
function similarity(str1, str2) {
    // 使用编辑距离或其他算法
    // ...
}

// 模糊匹配
getPreferredSpecId(roomName) {
    let bestSpec = null
    let bestSimilarity = 0

    this.hotelRoomSpecs.forEach(spec => {
        const preferences = (spec.pianhao_str || '').split(',')

        preferences.forEach(pref => {
            const sim = similarity(roomName, pref)
            if (sim > 0.8 && sim > bestSimilarity) {
                bestSimilarity = sim
                bestSpec = spec
            }
        })
    })

    return bestSpec ? bestSpec.hotel_spec_id : ''
}
```

---

### 4. 批量导入偏好

**场景**：酒店初次使用系统，需要批量配置偏好

**方案**：提供 Excel 导入功能

```csv
规格名称,携程客房名称,美团客房名称
豪华大床房,年禧云端高层大床房,华享悦景大床房
标准双床房,舒适双床房,美团标准双床房
```

---

## ✅ 验收标准

### 功能验收

- [ ] 首次识别客房名称，显示所有规格供选择
- [ ] 用户选择规格后，自动保存偏好
- [ ] 再次识别相同客房名称，自动匹配规格
- [ ] 用户改选其他规格，偏好正确更新
- [ ] 美团平台使用独立偏好字段
- [ ] 偏好字符串正确去重
- [ ] 最新选择的客房名称在最前面

### 性能验收

- [ ] 规格匹配耗时 < 50ms
- [ ] 偏好保存不阻塞用户流程
- [ ] 支持至少 100 个偏好名称

### 数据验收

- [ ] 偏好字符串格式正确（逗号分隔）
- [ ] 无重复的客房名称
- [ ] 数据库更新成功
- [ ] 旧数据兼容（pianhao_str 为空时正常工作）

---

## 📝 注意事项

1. **向后兼容**：旧数据中没有 `pianhao_str` 字段时，系统应正常工作
2. **静默操作**：偏好保存失败不应影响订单创建流程
3. **数据清理**：定期清理过长的偏好字符串（建议保留最近 20 个）
4. **并发控制**：使用数据库原子操作，避免并发更新冲突
5. **平台隔离**：不同 OTA 平台的偏好完全独立，互不影响

---

## 🔗 相关文件

- **数据库 Schema**: `uniCloud-aliyun/database/hotel_room_spec.schema.json`
- **前端页面（通用）**: `pages/index/ocr-preview.uvue`
- **前端页面（美团）**: `pages/index/ocr-preview-meituan.uvue`
- **设计文档**: `.kiro/specs/ocr-phone-validation-and-room-preference/design.md`
- **任务清单**: `.kiro/specs/ocr-phone-validation-and-room-preference/tasks.md`

---

## 📞 总结

客房名称偏好映射功能通过在 `hotel_room_spec` 表中增加 `pianhao_str` 和 `pianhao_str_meituan` 字段，实现了：

✅ **智能匹配**：自动识别历史选择，减少手动操作
✅ **持续学习**：每次选择后自动更新偏好
✅ **平台隔离**：不同 OTA 平台独立管理偏好
✅ **用户友好**：整个过程对用户透明，无感知

这个功能显著提升了 OCR 订单录入的效率，特别是对于经常使用相同 OTA 平台的酒店。
