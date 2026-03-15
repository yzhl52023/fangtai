# OCR 模板系统设计需求

## 📋 概述

本文档描述了 OCR 订单识别系统中的模板自动化设计理念和实现需求。该系统旨在通过自动学习和优化，提高不同 OTA 平台订单的识别准确率。

---

## 🎯 核心设计理念

### 1. 完全自动化

- **零配置启动**：首次识别某个 OTA 平台时，系统自动创建该平台的识别模板
- **静默学习**：用户每次修正识别结果后，系统自动更新模板规则
- **无感知优化**：整个过程对用户透明，无需手动管理模板

### 2. 平台区分

- **按订单来源分类**：每个 OTA 平台（携程、美团、飞猪等）维护独立的模板
- **自动匹配**：识别时根据订单来源字段自动选择对应模板
- **独立优化**：不同平台的模板独立学习，互不干扰

### 3. 持续优化

- **准确率追踪**：记录每次识别的准确率（用户修改字段的比例）
- **规则更新**：用户修正后自动更新模板规则，提高下次识别准确率
- **智能降级**：模板匹配失败时自动降级到通用识别

---

## 🔄 工作流程

### 阶段 1：图片识别（云函数）

```
用户上传图片
    ↓
调用 ocr-manage 云函数 (action: 'recognize')
    ↓
云函数执行OCR识别
    ↓
提取订单来源字段 (ord_from)
    ↓
根据 hotel_id + ord_from 查询是否存在模板
    ↓
├─ 存在模板 → 应用模板规则优化识别结果
└─ 不存在模板 → 使用通用识别规则
    ↓
返回识别结果 + 模板信息
```

**关键数据：**

- `extractedFields`: 所有识别到的字段及候选值
- `usedTemplate`: 使用的模板信息（如果有）
- `needAutoSaveTemplate`: 是否需要自动创建模板
- `autoTemplateSource`: 订单来源（用于模板命名）

---

### 阶段 2：用户确认（前端页面）

```
展示识别结果
    ↓
用户核对并修正（如需要）
    ↓
用户点击"确认并创建订单"
    ↓
检查是否需要保存/更新模板
```

**页面逻辑：**

```javascript
// 保存原始识别结果（用于后续对比）
this.originalOrderFields = JSON.parse(JSON.stringify(this.orderFields))
this.originalRooms = JSON.parse(JSON.stringify(this.rooms))

// 用户可以修改任何字段
// ...

// 提交时对比原始值和最终值
const hasModifications =
  JSON.stringify(this.originalOrderFields) !==
    JSON.stringify(this.orderFields) ||
  JSON.stringify(this.originalRooms) !== JSON.stringify(this.rooms)
```

---

### 阶段 3：模板保存/更新（自动触发）

```
用户点击确认
    ↓
判断模板状态
    ↓
├─ 首次识别该平台 (needAutoSaveTemplate = true)
│   └─ 自动创建模板
│       - 模板名称: autoTemplateSource (如"携程")
│       - 模板规则: 基于用户最终确认的值生成
│       - 初始准确率: 100%
│
└─ 已有模板 (usedTemplateId 存在)
    └─ 检查是否有修改
        ├─ 有修改 → 自动更新模板规则
        └─ 无修改 → 不更新（说明模板已经很准确）
    ↓
跳转到订单创建页面
```

---

## 📊 数据结构

### 模板表 (ocr_templates)

```javascript
{
    template_id: String,        // 模板ID（自动生成）
    hotel_id: String,           // 酒店ID
    template_name: String,      // 模板名称（如"携程"、"美团"）
    template_rules: Object,     // 模板规则（详见下方）
    usage_count: Number,        // 使用次数
    accuracy_rate: Number,      // 平均准确率
    last_used_time: Date,       // 最后使用时间
    created_time: Date,         // 创建时间
    remark: String              // 备注
}
```

### 模板规则结构 (template_rules)

```javascript
{
    // 订单级字段规则
    tenant_name: {
        position_index: 5,              // 在OCR结果中的位置索引
        prev_keywords: ["客人姓名"],    // 前置关键词
        next_keywords: [],              // 后置关键词
        text_pattern: "chinese_2_4",    // 文本特征（2-4个中文字符）
        confidence_weight: 1.0          // 置信度权重
    },

    phone_no: {
        position_index: 8,
        prev_keywords: ["联系号码", "手机号"],
        next_keywords: [],
        text_pattern: "phone_11",       // 11位手机号
        confidence_weight: 1.0
    },

    ord_from: {
        position_index: 2,
        prev_keywords: [],
        next_keywords: [],
        text_pattern: "",
        confidence_weight: 1.0
    },

    // 房间级字段规则
    room_name: {
        position_index: 12,
        prev_keywords: ["预订客房", "房型"],
        next_keywords: [],
        text_pattern: "room_name",
        confidence_weight: 1.0
    },

    check_in_date: {
        position_index: 15,
        prev_keywords: ["入住日期"],
        next_keywords: [],
        text_pattern: "date_yyyy_mm_dd",
        confidence_weight: 1.0
    },

    check_out_date: {
        position_index: 18,
        prev_keywords: ["离店日期"],
        next_keywords: [],
        text_pattern: "date_yyyy_mm_dd",
        confidence_weight: 1.0
    },

    // 每日价格规则（新增）
    daily_prices: {
        price_preference: {
            text_pattern: "折后底价 XXX",      // 价格文本模式
            price_type: "折后底价",            // 价格类型
            selection_rule: "first_after_date", // 选择规则：日期后第一个匹配
            max_distance: 10,                   // 最大距离（文本块数量）
            confidence_weight: 0.9              // 置信度权重
        }
    }
}
```

---

## 🔧 核心功能实现

### 1. 模板规则生成

**触发时机：**

- 首次识别某平台时（用户确认后）
- 用户修正识别结果后（更新现有模板）

**生成逻辑：**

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
                wordIndex: wordIndex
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

**关键点：**

- 必须使用原始 OCR 结果（`ocrRawResults`），不能使用 `extractedFields`（顺序已被打乱）
- 记录每个字段在文字块列表中的位置索引
- 提取前后关键词（如"客人姓名"、"联系号码"）
- 识别文本特征模式（手机号、日期格式等）

---

### 2. 价格偏好提取（重要）

**问题背景：**
OTA 订单图片中通常包含多个价格（原价、折扣价、底价等），需要记录用户选择的是哪种价格。

**实现逻辑：**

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
    const mostCommonPattern = getMostCommon(patternCount)
    const mostCommonPriceType = getMostCommon(priceTypeCount)

    return {
        text_pattern: mostCommonPattern,        // 如 "折后底价 XXX"
        price_type: mostCommonPriceType,        // 如 "折后底价"
        selection_rule: 'first_after_date',     // 日期后第一个匹配
        max_distance: 10,                       // 最大搜索距离
        confidence_weight: 0.9
    }
}
```

**示例：**

- 用户选择的价格文本：`"折后底价 298"`
- 提取的模式：`"折后底价 XXX"`
- 下次识别时，系统会优先选择匹配该模式的价格

---

### 3. 模板应用（云函数）

**触发时机：**
识别图片时，如果找到匹配的模板

**应用逻辑：**

```javascript
// 在云函数中
if (template && template.template_rules) {
  const rules = template.template_rules

  // 应用订单字段规则
  for (const fieldName in rules) {
    if (fieldName === 'daily_prices') continue // 价格单独处理

    const rule = rules[fieldName]
    const matchedValue = findBestMatch(allWords, rule)

    if (matchedValue) {
      // 将匹配的值提升到候选列表第一位
      extractedFields[fieldName].unshift({
        value: matchedValue,
        confidence: 0.95,
        imageIndex: 0,
        source: 'template',
      })
    }
  }

  // 应用价格偏好规则
  if (rules.daily_prices && rules.daily_prices.price_preference) {
    const pricePreference = rules.daily_prices.price_preference
    const dailyPricesAuto = matchPricesByPreference(
      priceCandidates,
      datesList,
      pricePreference
    )

    result.dailyPricesAuto = dailyPricesAuto
  }
}
```

**匹配策略：**

1. **位置索引匹配**：优先查找相同位置的文字块
2. **关键词匹配**：检查前后关键词是否匹配
3. **文本特征匹配**：验证文本格式（手机号、日期等）
4. **综合评分**：根据置信度权重计算最终得分

---

## 🎨 用户体验

### 首次使用某平台

```
用户上传携程订单图片
    ↓
系统识别（无模板，使用通用规则）
    ↓
显示识别结果，用户核对修正
    ↓
用户点击确认
    ↓
系统静默创建"携程"模板 ✅
    ↓
跳转到订单创建页面
```

**用户感知：** 无特殊提示，流程顺畅

---

### 再次使用同平台

```
用户上传携程订单图片
    ↓
系统识别（应用"携程"模板）
    ↓
显示识别结果（准确率更高）
    ↓
用户发现某个字段识别错误，修正
    ↓
用户点击确认
    ↓
系统静默更新"携程"模板 ✅
    ↓
跳转到订单创建页面
```

**用户感知：** 识别越来越准确，无需关心模板

---

### 模板信息展示

在识别结果页面顶部显示：

```
┌─────────────────────────────────────┐
│ 使用模板：携程                        │
│ 识别为：携程                          │
│ 将自动保存 🔖                         │
└─────────────────────────────────────┘
```

或

```
┌─────────────────────────────────────┐
│ 使用模板：携程                        │
│ ⚠️ 模板匹配度较低，请仔细核对          │
└─────────────────────────────────────┘
```

---

## 🔐 技术要点

### 1. 数据保存时机

**前端（ocr-preview.uvue）：**

```javascript
async proceedWithConfirm() {
    // 首次识别该平台
    if (this.needAutoSaveTemplate && this.autoTemplateSource) {
        await this.saveAsTemplate(this.autoTemplateSource, true)  // 静默保存
    }

    // 已有模板且有修改
    if (this.usedTemplateId && hasModifications) {
        await this.updateTemplateRules()  // 静默更新
    }

    this.proceedToCreateOrder()
}
```

**关键：** 所有模板操作都是静默的（`silent = true`），不打断用户流程

---

### 2. 原始数据保存

**必须保存的数据：**

```javascript
// 在 startRecognition() 中
this.ocrRawResults = res.result.data.ocrResults || [] // 原始OCR结果
this.priceCandidates = res.result.data.extractedFields.price_candidates || [] // 价格候选
this.originalOrderFields = JSON.parse(JSON.stringify(this.orderFields)) // 原始字段值
this.originalRooms = JSON.parse(JSON.stringify(this.rooms)) // 原始房间数据
```

**用途：**

- `ocrRawResults`: 生成模板规则时保持文字块原始顺序
- `priceCandidates`: 提取价格偏好时匹配用户选择
- `originalOrderFields/Rooms`: 计算准确率，判断是否需要更新模板

---

### 3. 云函数职责

**ocr-manage 云函数需要支持的操作：**

```javascript
// 识别图片
{
    action: 'recognize',
    data: {
        images: [...],
        hotel_id: 'xxx'
        // 不传 template_id，让云函数自动匹配
    }
}

// 保存模板
{
    action: 'template',
    method: 'save',
    data: {
        hotel_id: 'xxx',
        template_name: '携程',
        template_rules: {...},
        initial_accuracy: 1.0
    }
}

// 更新模板
{
    action: 'template',
    method: 'update',
    data: {
        template_id: 'xxx',
        template_rules: {...}
    }
}
```

---

## 📈 优化方向

### 1. 准确率追踪

记录每次使用模板的准确率：

```javascript
async recordTemplateUsage() {
    let totalFields = 0
    let unmodifiedFields = 0

    // 对比原始值和最终值
    orderFieldKeys.forEach(key => {
        if (this.originalOrderFields[key]) {
            totalFields++
            if (this.originalOrderFields[key] === this.orderFields[key]) {
                unmodifiedFields++
            }
        }
    })

    const accuracy = totalFields > 0 ? unmodifiedFields / totalFields : 1.0

    // 更新模板的平均准确率
    await updateTemplateAccuracy(this.usedTemplateId, accuracy)
}
```

---

### 2. 模板降级

如果模板准确率持续下降，自动降级：

```javascript
if (template.accuracy_rate < 0.6) {
  console.warn('模板准确率过低，使用通用识别')
  template = null // 不使用模板
}
```

---

### 3. 多版本模板

支持同一平台的多个模板版本：

```javascript
{
    template_name: '携程-v1',
    template_name: '携程-v2',  // 新版本
    is_active: true            // 当前激活版本
}
```

---

## ✅ 验收标准

### 功能验收

- [ ] 首次识别某平台时，自动创建模板
- [ ] 再次识别同平台时，自动应用模板
- [ ] 用户修正后，自动更新模板规则
- [ ] 价格偏好正确提取和应用
- [ ] 整个过程对用户透明（无弹窗、无等待）

### 性能验收

- [ ] 模板匹配耗时 < 100ms
- [ ] 模板保存/更新不阻塞用户流程
- [ ] 支持至少 10 个不同平台的模板

### 数据验收

- [ ] 模板规则完整保存
- [ ] 原始 OCR 结果正确保存
- [ ] 准确率计算正确
- [ ] 模板更新不丢失历史数据

---

## 📝 注意事项

1. **顺序很重要**：生成模板规则时必须使用原始 OCR 结果，不能使用已排序的 `extractedFields`
2. **静默操作**：所有模板操作都应该静默进行，不打断用户
3. **容错处理**：模板操作失败不应影响订单创建流程
4. **数据清理**：定期清理长期未使用的模板
5. **隐私保护**：模板中不应包含具体的客人信息

---

## 🔗 相关文件

- **前端页面**: `pages/index/ocr-preview.uvue`
- **云函数**: `uniCloud-aliyun/cloudfunctions/ocr-manage/index.js`
- **数据库表**: `ocr_templates`（需要创建）
- **测试文件**: `test-ocr-smart.js`

---

## 📞 联系方式

如有疑问，请参考：

- `OCR模板系统说明.md`
- `OCR模板完全自动化实现.md`
- `OCR每日价格模板系统验证完成.md`
