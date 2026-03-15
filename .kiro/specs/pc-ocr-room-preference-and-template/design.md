# PC 端 OCR 客房偏好映射 & 模板系统 - 设计文档

## 📐 系统架构

### 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                     PC端 OCR 识别页面                        │
│                  (pages/fangtai/ocr-preview.vue)            │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ 上传图片
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   OCR 云函数 (ocr-manage-pc)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  图片识别    │  │  模板查询    │  │  字段提取    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ 返回识别结果
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     前端处理逻辑                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  房型匹配    │  │  数据展示    │  │  用户确认    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ 提交订单
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     自动化处理                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  保存偏好    │  │  保存模板    │  │  创建订单    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

## 🗄️ 数据库设计

### 1. hotel_room_spec 表扩展

**用途**: 存储房间规格和客房名称偏好

**Schema 更新**:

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
    "_id": { "description": "Document ID" },
    "hotel_spec_id": { "bsonType": "string" },
    "hotel_spec_name": { "bsonType": "string" },
    "beds_num": { "bsonType": "string" },
    "area": { "bsonType": "string" },
    "retail_price": { "bsonType": "number" },
    "pianhao_str": {
      "bsonType": "string",
      "description": "通用平台客房名称偏好，逗号分隔",
      "default": ""
    },
    "pianhao_str_meituan": {
      "bsonType": "string",
      "description": "美团平台客房名称偏好，逗号分隔",
      "default": ""
    }
  }
}
```

**索引设计**:

```javascript
// 按 hotel_spec_id 查询
db.collection('hotel_room_spec').createIndex({ hotel_spec_id: 1 })
```

**数据示例**:

```json
{
  "_id": "60a1b2c3d4e5f6g7h8i9j0k1",
  "hotel_spec_id": "spec_001",
  "hotel_spec_name": "豪华大床房",
  "beds_num": "1",
  "area": "35",
  "retail_price": 588,
  "pianhao_str": "年禧云端高层大床房,豪华大床房,舒适大床房",
  "pianhao_str_meituan": "华享悦景大床房,美团豪华大床房"
}
```

### 2. ocr_templates 表扩展

**用途**: 存储 OCR 识别模板

**Schema 设计**:

```json
{
  "bsonType": "object",
  "required": ["template_id", "hotel_id", "template_name", "platform"],
  "properties": {
    "_id": { "description": "Document ID" },
    "template_id": {
      "bsonType": "string",
      "description": "模板ID，格式：tpl_pc_平台名_序号"
    },
    "hotel_id": {
      "bsonType": "string",
      "description": "酒店ID"
    },
    "template_name": {
      "bsonType": "string",
      "description": "模板名称（如：携程、美团）"
    },
    "platform": {
      "bsonType": "string",
      "enum": ["pc", "mobile"],
      "description": "平台类型"
    },
    "template_rules": {
      "bsonType": "object",
      "description": "模板规则"
    },
    "usage_count": {
      "bsonType": "int",
      "description": "使用次数"
    },
    "accuracy_rate": {
      "bsonType": "double",
      "description": "平均准确率"
    },
    "last_used_time": {
      "bsonType": "timestamp",
      "description": "最后使用时间"
    },
    "create_time": {
      "bsonType": "timestamp",
      "description": "创建时间"
    },
    "update_time": {
      "bsonType": "timestamp",
      "description": "更新时间"
    },
    "remark": {
      "bsonType": "string",
      "description": "备注"
    }
  }
}
```

**索引设计**:

```javascript
// 按酒店ID和平台查询
db.collection('ocr_templates').createIndex({
  hotel_id: 1,
  platform: 1,
  template_name: 1,
})

// 按使用次数排序
db.collection('ocr_templates').createIndex({ usage_count: -1 })
```

## 🔄 核心流程设计

### 流程 1：客房偏好匹配

```mermaid
sequenceDiagram
    participant User as 用户
    participant Page as OCR页面
    participant DB as 数据库

    User->>Page: 上传图片并识别
    Page->>Page: OCR识别完成
    Page->>DB: 查询房间规格列表
    DB-->>Page: 返回规格列表（含偏好）
    Page->>Page: 调用 getPreferredSpecId()
    Page->>Page: 遍历规格，查找匹配
    alt 找到匹配
        Page->>Page: 自动选中规格
        Page->>User: 显示匹配结果
    else 未找到匹配
        Page->>User: 显示所有规格供选择
    end
    User->>Page: 确认或修改规格
    Page->>Page: 调用 saveRoomPreference()
    Page->>DB: 更新规格的 pianhao_str
    DB-->>Page: 更新成功
    Page->>User: 继续订单创建流程
```

### 流程 2：模板自动保存

```mermaid
sequenceDiagram
    participant User as 用户
    participant Page as OCR页面
    participant Cloud as 云函数
    participant DB as 数据库

    User->>Page: 上传图片
    Page->>Cloud: 调用 ocr-manage-pc
    Cloud->>DB: 查询是否存在模板
    alt 存在模板
        DB-->>Cloud: 返回模板
        Cloud->>Cloud: 应用模板规则
    else 不存在模板
        DB-->>Cloud: 无模板
        Cloud->>Cloud: 使用通用规则
    end
    Cloud-->>Page: 返回识别结果 + 模板信息
    Page->>Page: 保存原始数据
    Page->>User: 显示识别结果
    User->>Page: 核对并修改（如需要）
    User->>Page: 点击确认
    alt 首次识别该平台
        Page->>Page: 生成模板规则
        Page->>Cloud: 保存新模板
        Cloud->>DB: 创建模板记录
    else 已有模板且有修改
        Page->>Page: 生成更新规则
        Page->>Cloud: 更新模板
        Cloud->>DB: 更新模板记录
    end
    Page->>User: 跳转订单创建页面
```

## 💻 前端实现设计

### 1. 数据结构

**页面 data 扩展**:

```javascript
data() {
  return {
    // ... 现有字段 ...

    // 房型偏好相关
    hotelRoomSpecs: [],           // 房间规格列表
    selectedSpecId: '',           // 选中的规格ID
    selectedSpecName: '',         // 选中的规格名称
    showSpecSelect: false,        // 是否显示规格选择器

    // 模板系统相关
    ocrRawResults: [],            // 原始OCR结果（保持顺序）
    priceCandidates: [],          // 价格候选列表
    originalOrderFields: {},      // 原始订单字段
    originalRooms: [],            // 原始房间数据
    needAutoSaveTemplate: false,  // 是否需要自动保存模板
    autoTemplateSource: '',       // 自动模板来源（平台名）
    usedTemplateId: '',           // 使用的模板ID
  }
}
```

### 2. 生命周期钩子

**created() - 初始化**:

```javascript
created() {
  this.checkLoginStatus()
  this.loadHotelRoomSpecs()  // 新增：加载房间规格
}
```

**mounted() - 挂载后**:

```javascript
mounted() {
  this.addPasteListener()
  console.log('📋 [OCR] 页面已加载，房间规格数量:', this.hotelRoomSpecs.length)
}
```

### 3. 核心方法实现

**加载房间规格**:

```javascript
async loadHotelRoomSpecs() {
  try {
    const db = uniCloud.database()
    const res = await db.collection('hotel_room_spec')
      .where({ hotel_id: this.hotelInfo.hotel_id })
      .get()

    this.hotelRoomSpecs = res.data || []
    console.log('✅ [OCR] 房间规格加载成功，数量:', this.hotelRoomSpecs.length)
  } catch (e) {
    console.error('❌ [OCR] 加载房间规格失败:', e)
    uni.showToast({
      title: '加载房间规格失败',
      icon: 'none'
    })
  }
}
```

**房型自动匹配**:

```javascript
getPreferredSpecId(roomName) {
  if (!roomName || this.hotelRoomSpecs.length === 0) {
    return ''
  }

  let bestSpec = null
  let bestPosition = -1

  // 根据当前Tab选择字段
  const fieldName = this.currentTab === 'meituan'
    ? 'pianhao_str_meituan'
    : 'pianhao_str'

  this.hotelRoomSpecs.forEach((spec) => {
    const pianhaoStr = spec[fieldName] || ''
    if (!pianhaoStr) return

    const preferences = pianhaoStr.split(',').map(s => s.trim())
    const position = preferences.indexOf(roomName)

    if (position !== -1 && (bestPosition === -1 || position < bestPosition)) {
      bestPosition = position
      bestSpec = spec
    }
  })

  if (bestSpec) {
    console.log('✅ [OCR] 自动匹配房型:', roomName, '->', bestSpec.hotel_spec_name)
  }

  return bestSpec ? bestSpec.hotel_spec_id : ''
}
```

**保存房型偏好**:

```javascript
async saveRoomPreference(roomName, specId) {
  if (!roomName || !specId) return

  try {
    const spec = this.hotelRoomSpecs.find(s => s.hotel_spec_id === specId)
    if (!spec) return

    // 根据当前Tab选择字段
    const fieldName = this.currentTab === 'meituan'
      ? 'pianhao_str_meituan'
      : 'pianhao_str'

    const currentPianhaoStr = spec[fieldName] || ''
    const newPianhaoStr = this.updatePreferenceString(currentPianhaoStr, roomName)

    const db = uniCloud.database()
    await db.collection('hotel_room_spec')
      .where({ hotel_spec_id: specId })
      .update({ [fieldName]: newPianhaoStr })

    // 更新本地数据
    spec[fieldName] = newPianhaoStr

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

**规格选择器交互**:

```javascript
toggleSpecSelect() {
  this.showSpecSelect = !this.showSpecSelect
  // 关闭其他下拉
  this.showOrdFromSelect = false
  this.showPayTypeSelect = false
}

selectSpec(spec) {
  this.selectedSpecId = spec.hotel_spec_id
  this.selectedSpecName = spec.hotel_spec_name
  this.formData.spec_id = spec.hotel_spec_id
  this.showSpecSelect = false

  // 保存偏好
  if (this.formData.room_name) {
    this.saveRoomPreference(this.formData.room_name, spec.hotel_spec_id)
  }

  console.log('✅ [OCR] 已选择规格:', spec.hotel_spec_name)
}
```

**模板规则生成**:

```javascript
generateTemplateRules() {
  const rules = {}

  // 构建文字块列表（保持原始顺序）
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

  // 为订单字段生成规则
  const orderFieldKeys = ['tenant_name', 'phone_no', 'ord_from', 'ord_pay_type']
  orderFieldKeys.forEach(key => {
    const selectedValue = this.formData[key]
    if (selectedValue) {
      const rule = this.generateFieldRule(key, selectedValue, allWords)
      if (rule) {
        rules[key] = rule
      }
    }
  })

  // 为房间字段生成规则
  const roomFieldKeys = ['room_name', 'check_in_date', 'check_out_date']
  roomFieldKeys.forEach(key => {
    const selectedValue = this.formData[key]
    if (selectedValue) {
      const rule = this.generateFieldRule(key, selectedValue, allWords)
      if (rule) {
        rules[key] = rule
      }
    }
  })

  // 提取价格偏好
  if (this.formData.daily_prices && Object.keys(this.formData.daily_prices).length > 0) {
    const pricePreference = this.extractPricePreference(this.formData.daily_prices)
    if (pricePreference) {
      rules.daily_prices = { price_preference: pricePreference }
    }
  }

  console.log('✅ [OCR] 模板规则已生成:', rules)
  return rules
}
```

**字段规则生成**:

```javascript
generateFieldRule(fieldName, selectedValue, allWords) {
  // 查找选中值在文字块列表中的位置
  const matchIndex = allWords.findIndex(word => word.text === selectedValue)

  if (matchIndex === -1) {
    console.warn('⚠️ [OCR] 未找到字段值:', fieldName, selectedValue)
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

detectTextPattern(value, fieldName) {
  // 检测文本特征
  if (fieldName === 'phone_no') {
    return 'phone_11'
  } else if (fieldName === 'tenant_name') {
    if (/^[\u4e00-\u9fa5]{2,4}$/.test(value)) {
      return 'chinese_2_4'
    }
  } else if (fieldName === 'check_in_date' || fieldName === 'check_out_date') {
    return 'date_yyyy_mm_dd'
  }
  return ''
}

isKeyword(text, fieldName) {
  const keywords = {
    tenant_name: ['客人姓名', '姓名', '入住人'],
    phone_no: ['联系号码', '手机号', '电话'],
    room_name: ['预订客房', '房型', '客房名称'],
    check_in_date: ['入住日期', '入住时间'],
    check_out_date: ['离店日期', '退房时间']
  }

  const fieldKeywords = keywords[fieldName] || []
  return fieldKeywords.some(kw => text.includes(kw))
}
```

**价格偏好提取**:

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

**模板保存**:

```javascript
async saveAsTemplate(templateName, silent = false) {
  try {
    const rules = this.generateTemplateRules()

    const { result } = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'template',
        method: 'save',
        data: {
          hotel_id: this.hotelInfo.hotel_id,
          template_name: templateName,
          platform: 'pc',
          template_rules: rules,
          initial_accuracy: 1.0,
          remark: '自动创建'
        }
      }
    })

    if (result.code === 0) {
      console.log('✅ [OCR] 模板已保存:', templateName)
      if (!silent) {
        uni.showToast({
          title: '模板已保存',
          icon: 'success'
        })
      }
    } else {
      throw new Error(result.message)
    }
  } catch (e) {
    console.error('❌ [OCR] 保存模板失败:', e)
    if (!silent) {
      uni.showToast({
        title: '保存模板失败',
        icon: 'none'
      })
    }
  }
}
```

**模板更新**:

```javascript
async updateTemplateRules() {
  try {
    const rules = this.generateTemplateRules()

    const { result } = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'template',
        method: 'update',
        data: {
          template_id: this.usedTemplateId,
          template_rules: rules
        }
      }
    })

    if (result.code === 0) {
      console.log('✅ [OCR] 模板已更新:', this.usedTemplateId)
    } else {
      throw new Error(result.message)
    }
  } catch (e) {
    console.error('❌ [OCR] 更新模板失败:', e)
    // 静默失败
  }
}
```

**确认结果（集成所有逻辑）**:

```javascript
async confirmResult() {
  // 检查是否有修改
  const hasModifications =
    JSON.stringify(this.originalOrderFields) !== JSON.stringify(this.formData) ||
    JSON.stringify(this.originalRooms) !== JSON.stringify([{
      room_name: this.formData.room_name,
      check_in_date: this.formData.check_in_date,
      check_out_date: this.formData.check_out_date,
      daily_prices: this.formData.daily_prices
    }])

  console.log('📋 [OCR] 是否有修改:', hasModifications)

  // 情况1：首次识别该平台 → 自动创建模板
  if (this.needAutoSaveTemplate && this.autoTemplateSource) {
    console.log('📋 [OCR] 首次识别该平台，自动创建模板:', this.autoTemplateSource)
    await this.saveAsTemplate(this.autoTemplateSource, true)
  }

  // 情况2：已有模板且用户有修改 → 自动更新模板
  if (this.usedTemplateId && hasModifications) {
    console.log('📋 [OCR] 已有模板且有修改，自动更新模板:', this.usedTemplateId)
    await this.updateTemplateRules()
  }

  // 保存房型偏好
  if (this.formData.room_name && this.selectedSpecId) {
    await this.saveRoomPreference(this.formData.room_name, this.selectedSpecId)
  }

  // 构造订单数据
  const orderData = {
    tenant_name: this.formData.tenant_name || '',
    phone_no: this.formData.phone_no || '',
    ord_from: this.formData.ord_from || '',
    ord_pay_type: this.formData.ord_pay_type || '',
    rooms: [{
      room_name: this.formData.room_name || '',
      spec_id: this.selectedSpecId || '',  // 新增：规格ID
      check_in_date: this.formData.check_in_date || '',
      check_out_date: this.formData.check_out_date || '',
      daily_prices: this.formData.daily_prices || {},
      estimated_dates: this.estimatedDates || [],
    }],
  }

  console.log('📋 [OCR] 提交订单数据:', orderData)

  // 发送数据给父组件
  this.$emit('success', orderData)
}
```

## 🔧 云函数实现设计

### 1. 识别函数扩展

**文件**: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`

**recognizeImage 函数修改**:

```javascript
async function recognizeImage(data, db, dbCmd) {
  const { images, hotel_id, template_id } = data

  // ... 现有识别逻辑 ...

  // 查询是否存在该平台的模板
  const ordFrom = extractedFields.ord_from?.[0]?.value || ''
  let usedTemplate = null
  let needAutoSaveTemplate = false

  if (ordFrom && hotel_id) {
    console.log('🔍 [OCR] 查询模板:', hotel_id, ordFrom)

    const templateRes = await db
      .collection('ocr_templates')
      .where({
        hotel_id: hotel_id,
        template_name: ordFrom,
        platform: 'pc',
      })
      .limit(1)
      .get()

    if (templateRes.data.length > 0) {
      usedTemplate = templateRes.data[0]
      console.log('✅ [OCR] 找到模板:', usedTemplate.template_id)

      // TODO: 应用模板规则优化识别结果
      // extractedFields = applyTemplateRules(extractedFields, usedTemplate.template_rules)
    } else {
      needAutoSaveTemplate = true
      console.log('⚠️ [OCR] 未找到模板，需要自动创建')
    }
  }

  // 返回结果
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

### 2. 模板管理函数扩展

**saveTemplate 函数修改**:

```javascript
async function saveTemplate(data, db) {
  const {
    hotel_id,
    template_name,
    platform,
    template_rules,
    initial_accuracy,
    remark,
  } = data

  if (!hotel_id || !template_name) {
    return {
      code: -1,
      message: '请提供酒店ID和模板名称',
    }
  }

  const now = Date.now()
  const templateId = generateId('tpl_' + (platform || 'pc') + '_')

  const templateData = {
    template_id: templateId,
    hotel_id: hotel_id,
    template_name: template_name,
    platform: platform || 'pc',
    template_rules: template_rules || {},
    usage_count: 0,
    accuracy_rate: initial_accuracy || 1.0,
    last_used_time: null,
    create_time: now,
    update_time: now,
    remark: remark || '',
  }

  const res = await db.collection('ocr_templates').add(templateData)

  console.log('✅ [OCR] 模板已保存:', templateId)

  return {
    code: 0,
    message: '保存成功',
    data: { id: res.id, template_id: templateId },
  }
}
```

**updateTemplate 函数新增**:

```javascript
async function updateTemplate(data, db, dbCmd) {
  const { template_id, template_rules } = data

  if (!template_id) {
    return {
      code: -1,
      message: '请提供模板ID',
    }
  }

  const now = Date.now()

  await db
    .collection('ocr_templates')
    .where({ template_id: template_id })
    .update({
      template_rules: template_rules,
      usage_count: dbCmd.inc(1),
      last_used_time: now,
      update_time: now,
    })

  console.log('✅ [OCR] 模板已更新:', template_id)

  return {
    code: 0,
    message: '更新成功',
  }
}
```

**manageTemplate 函数修改**:

```javascript
async function manageTemplate(data, db, dbCmd) {
  const { method } = data

  try {
    switch (method) {
      case 'list':
        return await listTemplates(data, db)

      case 'save':
        return await saveTemplate(data, db)

      case 'update':
        return await updateTemplate(data, db, dbCmd) // 新增

      case 'delete':
        return await deleteTemplate(data, db)

      default:
        return {
          code: -1,
          message: '未知的模板操作: ' + method,
        }
    }
  } catch (e) {
    console.error('模板管理失败:', e)
    return {
      code: -1,
      message: '模板管理失败',
      error: e.message,
    }
  }
}
```

## 🎨 UI 组件设计

### 1. 房型规格选择器

**位置**: 在"客房名称"字段下方

**HTML 结构**:

```vue
<!-- 客房名称 -->
<view class="field-section">
  <text class="field-label">客房名称</text>
  <view class="field-content">
    <view class="content-blocks">
      <view
        v-for="(item, idx) in ocrResult.extractedFields.room_name"
        :key="'room_' + idx"
        class="content-block"
        :class="{ selected: selectedBlocks.room_name === idx }"
        @click="selectBlock('room_name', idx, item.value)"
      >
        <text class="block-value">{{ item.value || '未识别' }}</text>
        <text class="block-confidence">{{ getConfidenceText(item.confidence) }}</text>
      </view>
    </view>
    <input
      class="input"
      v-model="formData.room_name"
      placeholder="点击上方内容块选择，或手动输入"
    />
  </view>
</view>

<!-- 匹配规格（新增） -->
<view class="field-section select-wrapper">
  <text class="field-label">匹配规格</text>
  <view class="field-content">
    <view class="custom-select" @click.stop="toggleSpecSelect">
      <text class="select-text">
        {{ selectedSpecName || '请选择房间规格' }}
      </text>
      <text class="select-arrow">▼</text>
    </view>
    <view v-if="showSpecSelect" class="select-dropdown" @click.stop>
      <view
        v-for="spec in hotelRoomSpecs"
        :key="spec.hotel_spec_id"
        class="select-option"
        :class="{ active: selectedSpecId === spec.hotel_spec_id }"
        @click.stop="selectSpec(spec)"
      >
        {{ spec.hotel_spec_name }} | {{ spec.beds_num }}张床 | {{ spec.area }}㎡
      </view>
    </view>
  </view>
</view>
```

**样式**:

```scss
.field-section.select-wrapper {
  position: relative;
  z-index: 1;

  .custom-select {
    width: 300px;
    height: 40px;
    border: 1px solid #e1e5e9;
    border-radius: 6px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      border-color: #667eea;
    }

    .select-text {
      flex: 1;
      font-size: 14px;
      color: #333;
    }

    .select-arrow {
      font-size: 12px;
      color: #999;
    }
  }

  .select-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    max-height: 300px;
    overflow-y: auto;
    background: white;
    border: 1px solid #e1e5e9;
    border-radius: 6px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    z-index: 99999;

    .select-option {
      padding: 10px 12px;
      font-size: 14px;
      color: #333;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #f5f7fa;
      }

      &.active {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        font-weight: 600;
      }

      &:not(:last-child) {
        border-bottom: 1px solid #f5f7fa;
      }
    }
  }
}
```

### 2. 模板状态提示（可选）

**位置**: 识别结果顶部

**HTML 结构**:

```vue
<view v-if="usedTemplateId" class="template-info">
  <text class="info-icon">🔖</text>
  <text class="info-text">使用模板：{{ autoTemplateSource }}</text>
</view>

<view v-if="needAutoSaveTemplate" class="template-info warning">
  <text class="info-icon">💾</text>
  <text class="info-text">首次识别该平台，将自动保存模板</text>
</view>
```

**样式**:

```scss
.template-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  margin-bottom: 15px;
  background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
  border-left: 4px solid #667eea;
  border-radius: 6px;

  &.warning {
    background: linear-gradient(135deg, #fff3cd 0%, #ffe5b4 100%);
    border-left-color: #ff9800;
  }

  .info-icon {
    font-size: 16px;
  }

  .info-text {
    font-size: 13px;
    color: #555;
  }
}
```

## 📊 性能优化

### 1. 数据加载优化

**房间规格预加载**:

- 在页面 `created()` 时加载
- 避免识别后等待
- 使用本地缓存（可选）

### 2. 数据库查询优化

**索引优化**:

```javascript
// hotel_room_spec 表
db.collection('hotel_room_spec').createIndex({ hotel_spec_id: 1 })

// ocr_templates 表
db.collection('ocr_templates').createIndex({
  hotel_id: 1,
  platform: 1,
  template_name: 1,
})
```

**查询优化**:

- 使用 `limit(1)` 限制结果数量
- 只查询必要的字段
- 避免重复查询

### 3. 前端性能优化

**防抖处理**:

```javascript
// 偏好保存防抖
saveRoomPreferenceDebounced: null,

created() {
  this.saveRoomPreferenceDebounced = this.debounce(this.saveRoomPreference, 500)
},

debounce(func, wait) {
  let timeout
  return function(...args) {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  }
}
```

## 🔒 安全性设计

### 1. 数据验证

**前端验证**:

```javascript
validateFormData() {
  if (!this.formData.tenant_name) {
    uni.showToast({ title: '请输入客人姓名', icon: 'none' })
    return false
  }

  if (!this.formData.phone_no || !/^1[3-9]\d{9}$/.test(this.formData.phone_no)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return false
  }

  return true
}
```

**云函数验证**:

```javascript
// 验证酒店ID
if (!hotel_id || typeof hotel_id !== 'string') {
  return { code: -1, message: '无效的酒店ID' }
}

// 验证模板名称
if (!template_name || template_name.length > 50) {
  return { code: -1, message: '无效的模板名称' }
}
```

### 2. 权限控制

**酒店隔离**:

- 只能查询和修改自己酒店的数据
- 模板按酒店 ID 隔离
- 房间规格按酒店 ID 隔离

### 3. 错误处理

**静默失败策略**:

- 偏好保存失败不影响订单创建
- 模板保存失败不影响订单创建
- 记录错误日志但不显示给用户

## 📈 监控与日志

### 1. 关键操作日志

```javascript
// 房型匹配日志
console.log('✅ [OCR] 自动匹配房型:', roomName, '->', specName)

// 偏好保存日志
console.log('✅ [OCR] 偏好已保存:', roomName, '->', specId)

// 模板创建日志
console.log('✅ [OCR] 模板已创建:', templateName, templateId)

// 模板更新日志
console.log('✅ [OCR] 模板已更新:', templateId)
```

### 2. 性能监控

```javascript
// 记录关键操作耗时
const startTime = Date.now()
await this.loadHotelRoomSpecs()
const endTime = Date.now()
console.log('⏱️ [OCR] 加载房间规格耗时:', endTime - startTime, 'ms')
```

### 3. 错误追踪

```javascript
try {
  await this.saveRoomPreference(roomName, specId)
} catch (e) {
  console.error('❌ [OCR] 保存偏好失败:', {
    error: e.message,
    stack: e.stack,
    roomName: roomName,
    specId: specId,
  })
}
```

## 🧪 测试策略

### 1. 单元测试

**房型匹配测试**:

- 测试首次匹配（无偏好）
- 测试再次匹配（有偏好）
- 测试多个规格匹配（选择优先级最高）
- 测试偏好字符串更新

**模板规则生成测试**:

- 测试字段规则生成
- 测试价格偏好提取
- 测试关键词识别

### 2. 集成测试

**完整流程测试**:

- 上传图片 → 识别 → 匹配房型 → 确认 → 保存偏好
- 上传图片 → 识别 → 修改字段 → 确认 → 更新模板

### 3. 性能测试

**负载测试**:

- 100 个房间规格的匹配性能
- 1000 次偏好保存的性能
- 并发识别的性能

## 📚 参考资料

- 移动端实现：`OCR客房名称偏好映射需求.md`
- 移动端实现：`OCR模板系统设计需求.md`
- 云函数文档：`uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`
- 数据库 Schema：`uniCloud-aliyun/database/hotel_room_spec.schema.json`
