# PC 端 OCR 客房偏好映射 & 模板系统 - 需求文档

## 📋 项目概述

本项目为 PC 端 OCR 订单识别系统增加两个核心功能：

1. **客房名称偏好映射**：自动记录和匹配用户的房型选择偏好
2. **OCR 模板系统**：完全自动化的识别模板学习和优化系统

## 🎯 业务目标

### 目标 1：提升房型匹配效率

- 减少用户手动选择房型的次数
- 通过历史偏好实现智能推荐
- 支持多平台独立偏好管理

### 目标 2：提高识别准确率

- 自动学习不同 OTA 平台的订单格式
- 持续优化识别规则
- 无需用户手动配置模板

## 📊 功能需求

### 需求 1：客房名称偏好映射

#### 1.1 数据库字段扩展

**表名**: `hotel_room_spec`

**新增字段**:

```json
{
  "pianhao_str": {
    "bsonType": "string",
    "description": "通用平台（携程、飞猪等）的客房名称偏好列表，逗号分隔，最新的在前",
    "title": "偏好字符串",
    "default": ""
  },
  "pianhao_str_meituan": {
    "bsonType": "string",
    "description": "美团平台专用的客房名称偏好列表，逗号分隔，最新的在前",
    "title": "美团偏好字符串",
    "default": ""
  }
}
```

#### 1.2 自动匹配逻辑

**触发时机**: OCR 识别完成后，立即执行

**匹配规则**:

1. 遍历所有房间规格的 `pianhao_str` 字段
2. 解析为数组，查找客房名称的位置
3. 选择位置最靠前（优先级最高）的规格
4. 自动选中该规格

**实现方法**: `getPreferredSpecId(roomName)`

```javascript
getPreferredSpecId(roomName) {
  if (!roomName || this.hotelRoomSpecs.length === 0) {
    return ''
  }

  let bestSpec = null
  let bestPosition = -1

  this.hotelRoomSpecs.forEach((spec) => {
    const pianhaoStr = spec.pianhao_str || ''
    if (!pianhaoStr) return

    const preferences = pianhaoStr.split(',').map(s => s.trim())
    const position = preferences.indexOf(roomName)

    if (position !== -1 && (bestPosition === -1 || position < bestPosition)) {
      bestPosition = position
      bestSpec = spec
    }
  })

  return bestSpec ? bestSpec.hotel_spec_id : ''
}
```

#### 1.3 偏好保存逻辑

**触发时机**: 用户选择或修改房型规格时

**保存规则**:

1. 从现有偏好字符串中移除该客房名称（去重）
2. 将客房名称添加到最前面（最高优先级）
3. 更新数据库

**实现方法**: `saveRoomPreference(roomName, specId)`

```javascript
async saveRoomPreference(roomName, specId) {
  if (!roomName || !specId) return

  try {
    const spec = this.hotelRoomSpecs.find(s => s.hotel_spec_id === specId)
    if (!spec) return

    const currentPianhaoStr = spec.pianhao_str || ''
    const newPianhaoStr = this.updatePreferenceString(currentPianhaoStr, roomName)

    const db = uniCloud.database()
    await db.collection('hotel_room_spec')
      .where({ hotel_spec_id: specId })
      .update({ pianhao_str: newPianhaoStr })

    console.log('✅ [OCR] 偏好已保存:', roomName, '->', specId)
  } catch (e) {
    console.error('❌ [OCR] 保存偏好失败:', e)
    // 静默失败，不影响用户流程
  }
}

updatePreferenceString(currentStr, newRoomName) {
  let preferences = currentStr
    ? currentStr.split(',').map(s => s.trim()).filter(s => s)
    : []

  preferences = preferences.filter(name => name !== newRoomName)
  preferences.unshift(newRoomName)

  return preferences.join(',')
}
```

#### 1.4 UI 组件

**房型规格选择器**:

```vue
<view class="field-section">
  <text class="field-label">匹配规格</text>
  <view class="field-content">
    <view class="custom-select" @click="toggleSpecSelect">
      <text class="select-text">
        {{ selectedSpecName || '请选择房间规格' }}
      </text>
      <text class="select-arrow">▼</text>
    </view>
    <view v-if="showSpecSelect" class="select-dropdown">
      <view
        v-for="spec in hotelRoomSpecs"
        :key="spec.hotel_spec_id"
        class="select-option"
        :class="{ active: formData.spec_id === spec.hotel_spec_id }"
        @click="selectSpec(spec)"
      >
        {{ spec.hotel_spec_name }} | {{ spec.beds_num }}张床 | {{ spec.area }}㎡
      </view>
    </view>
  </view>
</view>
```

#### 1.5 工作流程

**首次识别某客房名称**:

```
OCR识别 → 查询偏好 → 未找到匹配 → 显示所有规格 → 用户选择 → 保存偏好
```

**再次识别相同客房名称**:

```
OCR识别 → 查询偏好 → 找到匹配 → 自动选中规格 → 用户确认
```

**用户改选其他规格**:

```
自动选中规格A → 用户改选规格B → 更新规格B的偏好
```

---

### 需求 2：OCR 模板系统（完全自动化）

#### 2.1 数据保存时机

**页面加载时（识别完成后）**:

```javascript
async startRecognize() {
  const { result } = await uniCloud.callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'recognize',
      data: {
        images: this.uploadedImages,
        hotel_id: this.hotelInfo.hotel_id,
      },
    },
  })

  if (result.code === 0) {
    // 保存原始数据（用于后续对比和模板生成）
    this.ocrRawResults = result.data.ocrResults || []
    this.priceCandidates = result.data.extractedFields.price_candidates || []
    this.originalOrderFields = JSON.parse(JSON.stringify(this.orderFields))
    this.originalRooms = JSON.parse(JSON.stringify(this.rooms))

    // 保存模板相关信息
    this.needAutoSaveTemplate = result.data.needAutoSaveTemplate || false
    this.autoTemplateSource = result.data.autoTemplateSource || ''
    this.usedTemplateId = result.data.usedTemplate?.template_id || ''

    // ... 其他处理
  }
}
```

#### 2.2 模板自动保存/更新

**提交表单时（确认并创建订单）**:

```javascript
async confirmResult() {
  // 检查是否有修改
  const hasModifications =
    JSON.stringify(this.originalOrderFields) !== JSON.stringify(this.orderFields) ||
    JSON.stringify(this.originalRooms) !== JSON.stringify(this.rooms)

  // 情况1：首次识别该平台 → 自动创建模板
  if (this.needAutoSaveTemplate && this.autoTemplateSource) {
    await this.saveAsTemplate(this.autoTemplateSource, true)  // 静默保存
  }

  // 情况2：已有模板且用户有修改 → 自动更新模板
  if (this.usedTemplateId && hasModifications) {
    await this.updateTemplateRules()  // 静默更新
  }

  // 构造订单数据
  const orderData = {
    tenant_name: this.formData.tenant_name || '',
    phone_no: this.formData.phone_no || '',
    ord_from: this.formData.ord_from || '',
    ord_pay_type: this.formData.ord_pay_type || '',
    rooms: [{
      room_name: this.formData.room_name || '',
      check_in_date: this.formData.check_in_date || '',
      check_out_date: this.formData.check_out_date || '',
      daily_prices: this.formData.daily_prices || {},
      estimated_dates: this.estimatedDates || [],
    }],
  }

  // 发送数据给父组件
  this.$emit('success', orderData)
}
```

#### 2.3 模板规则生成

**核心方法**: `generateTemplateRules()`

```javascript
generateTemplateRules() {
  const rules = {}

  // 从原始OCR结果构建文字块列表（保持原始顺序）
  const allWords = []
  this.ocrRawResults.forEach(result => {
    result.words.forEach((word, wordIndex) => {
      allWords.push({
        text: word.words,
        imageIndex: result.imageIndex,
        wordIndex: wordIndex,
        confidence: word.probability?.average || 0.9
      })
    })
  })

  // 为每个已选择的字段生成规则
  const orderFieldKeys = ['tenant_name', 'phone_no', 'ord_from', 'ord_pay_type']
  orderFieldKeys.forEach(key => {
    const selectedValue = this.orderFields[key]
    if (selectedValue) {
      rules[key] = this.generateFieldRule(key, selectedValue, allWords)
    }
  })

  // 为房间字段生成规则
  if (this.rooms.length > 0) {
    const firstRoom = this.rooms[0]
    const roomFieldKeys = ['room_name', 'check_in_date', 'check_out_date']
    roomFieldKeys.forEach(key => {
      const selectedValue = firstRoom[key]
      if (selectedValue) {
        rules[key] = this.generateFieldRule(key, selectedValue, allWords)
      }
    })

    // 提取每日价格偏好
    if (firstRoom.daily_prices) {
      const pricePreference = this.extractPricePreference(firstRoom.daily_prices)
      if (pricePreference) {
        rules.daily_prices = { price_preference: pricePreference }
      }
    }
  }

  return rules
}
```

**字段规则生成**: `generateFieldRule(fieldName, selectedValue, allWords)`

```javascript
generateFieldRule(fieldName, selectedValue, allWords) {
  // 查找选中值在文字块列表中的位置
  const matchIndex = allWords.findIndex(word => word.text === selectedValue)

  if (matchIndex === -1) {
    return null
  }

  const rule = {
    position_index: matchIndex,
    prev_keywords: [],
    next_keywords: [],
    text_pattern: this.detectTextPattern(selectedValue, fieldName),
    confidence_weight: 1.0
  }

  // 提取前置关键词
  if (matchIndex > 0) {
    const prevText = allWords[matchIndex - 1].text
    if (this.isKeyword(prevText, fieldName)) {
      rule.prev_keywords.push(prevText)
    }
  }

  // 提取后置关键词
  if (matchIndex < allWords.length - 1) {
    const nextText = allWords[matchIndex + 1].text
    if (this.isKeyword(nextText, fieldName)) {
      rule.next_keywords.push(nextText)
    }
  }

  return rule
}
```

#### 2.4 价格偏好提取（重要）

**核心方法**: `extractPricePreference(dailyPrices)`

```javascript
extractPricePreference(dailyPrices) {
  const patternCount = {}
  const priceTypeCount = {}

  // 遍历用户选择的每日价格
  for (const [date, selectedPrice] of Object.entries(dailyPrices)) {
    // 在价格候选项中找到对应的价格
    const candidate = this.priceCandidates.find(
      c => Math.abs(c.price - selectedPrice) < 0.01
    )

    if (candidate) {
      // 统计价格类型
      if (candidate.priceType) {
        priceTypeCount[candidate.priceType] =
          (priceTypeCount[candidate.priceType] || 0) + 1
      }

      // 提取文本模式（数字替换为XXX）
      if (candidate.sourceText) {
        const pattern = candidate.sourceText.replace(/\d+(\.\d+)?/g, 'XXX')
        if (pattern !== 'XXX' && pattern.length > 3) {
          patternCount[pattern] = (patternCount[pattern] || 0) + 1
        }
      }
    }
  }

  // 选择出现次数最多的模式和类型
  const mostCommonPattern = this.getMostCommon(patternCount)
  const mostCommonPriceType = this.getMostCommon(priceTypeCount)

  if (!mostCommonPattern && !mostCommonPriceType) {
    return null
  }

  return {
    text_pattern: mostCommonPattern || '',
    price_type: mostCommonPriceType || '',
    selection_rule: 'first_after_date',
    max_distance: 10,
    confidence_weight: 0.9
  }
}

getMostCommon(countObj) {
  if (Object.keys(countObj).length === 0) return null

  return Object.entries(countObj)
    .sort((a, b) => b[1] - a[1])[0][0]
}
```

#### 2.5 云函数扩展

**文件**: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`

**需要增加的返回字段**:

```javascript
async function recognizeImage(data, db, dbCmd) {
  // ... 现有识别逻辑 ...

  // 查询是否存在该平台的模板
  const ordFrom = extractedFields.ord_from?.[0]?.value || ''
  let usedTemplate = null
  let needAutoSaveTemplate = false

  if (ordFrom && hotel_id) {
    const templateRes = await db
      .collection('ocr_templates')
      .where({
        hotel_id: hotel_id,
        template_name: ordFrom,
        platform: 'pc', // PC端标识
      })
      .limit(1)
      .get()

    if (templateRes.data.length > 0) {
      usedTemplate = templateRes.data[0]
      // TODO: 应用模板规则优化识别结果
    } else {
      needAutoSaveTemplate = true
    }
  }

  return {
    code: 0,
    message: '识别成功',
    data: {
      ocrResults: ocrResults, // 原始OCR结果（保持顺序）
      extractedFields: extractedFields,
      stats: stats,
      usedAccount: {
        provider: account.provider,
        name: account.account_name,
      },
      // 新增字段
      needAutoSaveTemplate: needAutoSaveTemplate,
      autoTemplateSource: ordFrom,
      usedTemplate: usedTemplate,
      timestamp: Date.now(),
    },
  }
}
```

**模板保存方法扩展**:

```javascript
async function saveTemplate(data, db) {
  const {
    hotel_id,
    template_name,
    template_rules,
    initial_accuracy,
    platform, // 新增：平台标识
    remark,
  } = data

  if (!hotel_id || !template_name) {
    return {
      code: -1,
      message: '请提供酒店ID和模板名称',
    }
  }

  const now = Date.now()
  const templateId = generateId('tpl_pc_') // PC端前缀

  const templateData = {
    template_id: templateId,
    hotel_id: hotel_id,
    template_name: template_name,
    platform: platform || 'pc', // 新增字段
    template_rules: template_rules || {},
    usage_count: 0,
    accuracy_rate: initial_accuracy || 1.0,
    last_used_time: null,
    create_time: now,
    update_time: now,
    remark: remark || '',
  }

  const res = await db.collection('ocr_templates').add(templateData)

  return {
    code: 0,
    message: '保存成功',
    data: { id: res.id, template_id: templateId },
  }
}
```

#### 2.6 模板数据结构

**表名**: `ocr_templates`

**字段结构**:

```json
{
  "template_id": "tpl_pc_携程_001",
  "hotel_id": "hotel_123",
  "template_name": "携程",
  "platform": "pc",
  "template_rules": {
    "tenant_name": {
      "position_index": 5,
      "prev_keywords": ["客人姓名"],
      "next_keywords": [],
      "text_pattern": "chinese_2_4",
      "confidence_weight": 1.0
    },
    "phone_no": {
      "position_index": 8,
      "prev_keywords": ["联系号码", "手机号"],
      "next_keywords": [],
      "text_pattern": "phone_11",
      "confidence_weight": 1.0
    },
    "daily_prices": {
      "price_preference": {
        "text_pattern": "折后底价 XXX",
        "price_type": "折后底价",
        "selection_rule": "first_after_date",
        "max_distance": 10,
        "confidence_weight": 0.9
      }
    }
  },
  "usage_count": 10,
  "accuracy_rate": 0.95,
  "last_used_time": 1702800000000,
  "create_time": 1702700000000,
  "update_time": 1702800000000,
  "remark": "自动创建"
}
```

---

## ✅ 验收标准

### 功能验收

#### 客房偏好映射

- [ ] 首次识别客房名称，显示所有规格供选择
- [ ] 用户选择规格后，自动保存偏好
- [ ] 再次识别相同客房名称，自动匹配规格
- [ ] 用户改选其他规格，偏好正确更新
- [ ] 美团平台使用独立偏好字段（pianhao_str_meituan）
- [ ] 偏好字符串正确去重
- [ ] 最新选择的客房名称在最前面

#### OCR 模板系统

- [ ] 首次识别某平台时，自动创建模板
- [ ] 再次识别同平台时，自动应用模板
- [ ] 用户修正后，自动更新模板规则
- [ ] 价格偏好正确提取和应用
- [ ] 整个过程对用户透明（无弹窗、无等待）
- [ ] 模板规则完整保存
- [ ] 原始 OCR 结果正确保存

### 性能验收

- [ ] 房型匹配耗时 < 50ms
- [ ] 模板匹配耗时 < 100ms
- [ ] 偏好保存不阻塞用户流程
- [ ] 模板保存/更新不阻塞用户流程

### 数据验收

- [ ] 偏好字符串格式正确（逗号分隔）
- [ ] 无重复的客房名称
- [ ] 模板规则完整保存
- [ ] 准确率计算正确
- [ ] 数据库更新成功

---

## 📝 实施计划

### 阶段 1：客房名称偏好映射（优先级：高）

**任务 1.1**: 更新数据库 Schema

- 文件: `uniCloud-aliyun/database/hotel_room_spec.schema.json`
- 增加 `pianhao_str` 和 `pianhao_str_meituan` 字段

**任务 1.2**: 加载房间规格列表

- 文件: `pages/fangtai/ocr-preview.vue`
- 在 `created()` 钩子中加载房间规格

**任务 1.3**: 实现自动匹配逻辑

- 文件: `pages/fangtai/ocr-preview.vue`
- 实现 `getPreferredSpecId()` 方法
- 在识别完成后调用

**任务 1.4**: 添加房型规格选择器 UI

- 文件: `pages/fangtai/ocr-preview.vue`
- 添加选择器组件
- 实现选择器交互逻辑

**任务 1.5**: 实现偏好保存逻辑

- 文件: `pages/fangtai/ocr-preview.vue`
- 实现 `saveRoomPreference()` 方法
- 实现 `updatePreferenceString()` 方法
- 在用户选择时调用

### 阶段 2：OCR 模板系统（优先级：中）

**任务 2.1**: 扩展云函数返回数据

- 文件: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`
- 增加 `needAutoSaveTemplate`、`autoTemplateSource`、`usedTemplate` 字段
- 查询模板逻辑

**任务 2.2**: 保存原始数据

- 文件: `pages/fangtai/ocr-preview.vue`
- 在识别完成后保存 `ocrRawResults`、`priceCandidates` 等

**任务 2.3**: 实现模板规则生成

- 文件: `pages/fangtai/ocr-preview.vue`
- 实现 `generateTemplateRules()` 方法
- 实现 `generateFieldRule()` 方法
- 实现 `detectTextPattern()` 方法

**任务 2.4**: 实现价格偏好提取

- 文件: `pages/fangtai/ocr-preview.vue`
- 实现 `extractPricePreference()` 方法
- 实现 `getMostCommon()` 方法

**任务 2.5**: 实现模板保存/更新

- 文件: `pages/fangtai/ocr-preview.vue`
- 实现 `saveAsTemplate()` 方法
- 实现 `updateTemplateRules()` 方法
- 在提交时调用

**任务 2.6**: 扩展云函数模板管理

- 文件: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`
- 增加 `platform` 字段支持
- 更新模板保存逻辑

### 阶段 3：美团平台支持（优先级：低）

**任务 3.1**: 实现美团 Tab 功能

- 文件: `pages/fangtai/ocr-preview.vue`
- 移除"暂未实现"提示
- 复用携程 Tab 的逻辑

**任务 3.2**: 美团偏好字段支持

- 使用 `pianhao_str_meituan` 字段
- 根据当前 Tab 选择字段

---

## 🔗 相关文件

### 前端文件

- `pages/fangtai/ocr-preview.vue` - 主要实现文件
- `pages/fangtai/op-order.vue` - 订单创建页面（接收数据）

### 后端文件

- `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js` - 云函数
- `uniCloud-aliyun/database/hotel_room_spec.schema.json` - 房间规格表
- `uniCloud-aliyun/database/ocr_templates.schema.json` - 模板表（可能需要创建）

### 参考文档

- `OCR客房名称偏好映射需求.md` - 移动端实现参考
- `OCR模板系统设计需求.md` - 移动端实现参考
- `OCR功能完整实现总结.md` - 整体功能说明

---

## 📞 技术要点

### 1. 数据一致性

- 偏好保存使用原子更新操作
- 避免并发更新导致数据丢失
- 静默失败，不影响主流程

### 2. 顺序保持

- 模板规则生成必须使用原始 OCR 结果
- 不能使用已排序的 `extractedFields`
- 位置索引是关键信息

### 3. 用户体验

- 所有模板操作静默进行
- 不显示弹窗或加载提示
- 不阻塞用户流程

### 4. 错误处理

- 所有异步操作使用 try-catch
- 失败时记录日志但不中断流程
- 提供降级方案

### 5. 性能优化

- 房间规格列表提前加载
- 避免重复查询数据库
- 使用索引优化查询

---

## 🎯 成功指标

### 用户体验指标

- 房型选择次数减少 70%
- 识别准确率提升 30%
- 订单创建时间减少 50%

### 技术指标

- 偏好匹配成功率 > 90%
- 模板应用成功率 > 85%
- 系统响应时间 < 200ms

### 业务指标

- 用户满意度提升
- 订单录入效率提升
- 错误率降低
