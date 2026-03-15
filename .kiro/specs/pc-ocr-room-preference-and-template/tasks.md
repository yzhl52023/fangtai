# PC 端 OCR 客房偏好映射 & 模板系统 - 任务清单

## 📋 任务概览

本文档列出了实现 PC 端 OCR 客房偏好映射和模板系统的所有任务。

**总任务数**: 15
**预计工时**: 3-4 天

---

## 🎯 阶段 1：客房名称偏好映射（优先级：高）

### ✅ 任务 1.1：更新数据库 Schema

**文件**: `uniCloud-aliyun/database/hotel_room_spec.schema.json`

**描述**: 为 `hotel_room_spec` 表增加偏好字段

**具体内容**:

1. 增加 `pianhao_str` 字段（通用平台）
2. 增加 `pianhao_str_meituan` 字段（美团专用）
3. 设置默认值为空字符串
4. 添加字段描述

**验收标准**:

- [ ] Schema 文件已更新
- [ ] 字段类型正确（string）
- [ ] 默认值正确（""）
- [ ] 字段描述清晰

**预计工时**: 0.5 小时

---

### ✅ 任务 1.2：加载房间规格列表

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 在页面创建时加载酒店的房间规格列表

**具体内容**:

1. 在 `data()` 中添加 `hotelRoomSpecs` 数组
2. 在 `created()` 钩子中调用 `loadHotelRoomSpecs()`
3. 实现 `loadHotelRoomSpecs()` 方法
4. 查询 `hotel_room_spec` 表
5. 添加错误处理和日志

**代码位置**:

```javascript
// data() 中
hotelRoomSpecs: [],

// created() 中
created() {
  this.checkLoginStatus()
  this.loadHotelRoomSpecs()  // 新增
}

// methods 中
async loadHotelRoomSpecs() {
  // 实现查询逻辑
}
```

**验收标准**:

- [ ] 页面加载时自动查询规格列表
- [ ] 查询成功后保存到 `hotelRoomSpecs`
- [ ] 查询失败时显示错误提示
- [ ] 控制台输出日志

**预计工时**: 1 小时

---

### ✅ 任务 1.3：实现自动匹配逻辑

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 实现根据客房名称自动匹配房间规格的逻辑

**具体内容**:

1. 实现 `getPreferredSpecId(roomName)` 方法
2. 遍历所有规格的 `pianhao_str` 字段
3. 查找包含客房名称的规格
4. 选择位置最靠前的规格
5. 在识别完成后调用此方法
6. 支持美团平台（使用 `pianhao_str_meituan`）

**代码位置**:

```javascript
// methods 中
getPreferredSpecId(roomName) {
  // 实现匹配逻辑
}

// 在 startRecognize() 中调用
if (this.formData.room_name) {
  const specId = this.getPreferredSpecId(this.formData.room_name)
  if (specId) {
    this.selectedSpecId = specId
    // 更新显示
  }
}
```

**验收标准**:

- [ ] 能正确匹配客房名称
- [ ] 选择优先级最高的规格
- [ ] 支持携程等通用平台
- [ ] 支持美团平台（独立字段）
- [ ] 未找到匹配时返回空字符串

**预计工时**: 2 小时

---

### ✅ 任务 1.4：添加房型规格选择器 UI

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 在识别结果页面添加房型规格选择器组件

**具体内容**:

1. 在"客房名称"字段下方添加选择器
2. 实现下拉选择器样式
3. 显示规格名称、床数、面积
4. 实现选择器展开/收起逻辑
5. 实现选择器交互

**HTML 位置**:

```vue
<!-- 在 room_name 字段后添加 -->
<view class="field-section select-wrapper">
  <text class="field-label">匹配规格</text>
  <view class="field-content">
    <view class="custom-select" @click.stop="toggleSpecSelect">
      <text class="select-text">
        {{ selectedSpecName || '请选择房间规格' }}
      </text>
      <text class="select-arrow">▼</text>
    </view>
    <view v-if="showSpecSelect" class="select-dropdown">
      <!-- 选项列表 -->
    </view>
  </view>
</view>
```

**验收标准**:

- [ ] 选择器 UI 正确显示
- [ ] 下拉列表正确展开/收起
- [ ] 显示所有房间规格
- [ ] 选中状态正确高亮
- [ ] 样式与现有 UI 一致

**预计工时**: 2 小时

---

### ✅ 任务 1.5：实现偏好保存逻辑

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 实现用户选择房型后自动保存偏好的逻辑

**具体内容**:

1. 实现 `saveRoomPreference(roomName, specId)` 方法
2. 实现 `updatePreferenceString(currentStr, newRoomName)` 方法
3. 查询选中的规格
4. 更新偏好字符串（去重、添加到最前面）
5. 更新数据库
6. 静默失败处理
7. 在用户选择规格时调用

**代码位置**:

```javascript
// methods 中
async saveRoomPreference(roomName, specId) {
  // 实现保存逻辑
}

updatePreferenceString(currentStr, newRoomName) {
  // 实现字符串更新逻辑
}

// 在 selectSpec() 中调用
selectSpec(spec) {
  this.selectedSpecId = spec.hotel_spec_id
  this.selectedSpecName = spec.hotel_spec_name
  this.showSpecSelect = false

  // 保存偏好
  if (this.formData.room_name) {
    this.saveRoomPreference(this.formData.room_name, spec.hotel_spec_id)
  }
}
```

**验收标准**:

- [ ] 用户选择规格后自动保存偏好
- [ ] 偏好字符串正确更新（去重、排序）
- [ ] 数据库更新成功
- [ ] 保存失败不影响用户流程
- [ ] 控制台输出日志

**预计工时**: 2 小时

---

## 🎯 阶段 2：OCR 模板系统（优先级：中）

### ✅ 任务 2.1：扩展云函数返回数据

**文件**: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`

**描述**: 在识别结果中增加模板相关字段

**具体内容**:

1. 在 `recognizeImage()` 函数中查询模板
2. 根据 `hotel_id` 和 `ord_from` 查询
3. 增加 `platform: 'pc'` 过滤条件
4. 返回 `needAutoSaveTemplate` 字段
5. 返回 `autoTemplateSource` 字段
6. 返回 `usedTemplate` 对象

**代码位置**:

```javascript
async function recognizeImage(data, db, dbCmd) {
  // ... 现有识别逻辑 ...

  // 查询模板
  const ordFrom = extractedFields.ord_from?.[0]?.value || ''
  let usedTemplate = null
  let needAutoSaveTemplate = false

  if (ordFrom && hotel_id) {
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
    } else {
      needAutoSaveTemplate = true
    }
  }

  return {
    code: 0,
    data: {
      // ... 现有字段 ...
      needAutoSaveTemplate: needAutoSaveTemplate,
      autoTemplateSource: ordFrom,
      usedTemplate: usedTemplate,
    },
  }
}
```

**验收标准**:

- [ ] 返回数据包含 `needAutoSaveTemplate`
- [ ] 返回数据包含 `autoTemplateSource`
- [ ] 返回数据包含 `usedTemplate`
- [ ] 模板查询逻辑正确
- [ ] 控制台输出日志

**预计工时**: 1.5 小时

---

### ✅ 任务 2.2：保存原始数据

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 在识别完成后保存原始数据用于模板生成

**具体内容**:

1. 在 `data()` 中添加相关字段
2. 在 `startRecognize()` 中保存原始数据
3. 保存 `ocrRawResults`（原始 OCR 结果）
4. 保存 `priceCandidates`（价格候选）
5. 保存 `originalOrderFields`（原始字段值）
6. 保存 `originalRooms`（原始房间数据）
7. 保存模板相关信息

**代码位置**:

```javascript
// data() 中
ocrRawResults: [],
priceCandidates: [],
originalOrderFields: {},
originalRooms: [],
needAutoSaveTemplate: false,
autoTemplateSource: '',
usedTemplateId: '',

// startRecognize() 中
if (result.code === 0) {
  this.ocrRawResults = result.data.ocrResults || []
  this.priceCandidates = result.data.extractedFields.price_candidates || []
  this.originalOrderFields = JSON.parse(JSON.stringify(this.formData))
  this.originalRooms = JSON.parse(JSON.stringify([{
    room_name: this.formData.room_name,
    // ...
  }]))

  this.needAutoSaveTemplate = result.data.needAutoSaveTemplate || false
  this.autoTemplateSource = result.data.autoTemplateSource || ''
  this.usedTemplateId = result.data.usedTemplate?.template_id || ''
}
```

**验收标准**:

- [ ] 原始 OCR 结果正确保存
- [ ] 价格候选列表正确保存
- [ ] 原始字段值正确保存
- [ ] 模板信息正确保存
- [ ] 数据深拷贝（避免引用）

**预计工时**: 1 小时

---

### ✅ 任务 2.3：实现模板规则生成

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 实现根据用户选择生成模板规则的逻辑

**具体内容**:

1. 实现 `generateTemplateRules()` 方法
2. 实现 `generateFieldRule()` 方法
3. 实现 `detectTextPattern()` 方法
4. 实现 `isKeyword()` 方法
5. 从原始 OCR 结果构建文字块列表
6. 为每个字段生成规则
7. 提取位置索引、关键词、文本特征

**代码位置**:

```javascript
// methods 中
generateTemplateRules() {
  // 构建文字块列表
  // 为每个字段生成规则
  // 返回规则对象
}

generateFieldRule(fieldName, selectedValue, allWords) {
  // 查找位置
  // 提取关键词
  // 检测文本特征
  // 返回规则对象
}

detectTextPattern(value, fieldName) {
  // 检测文本特征
}

isKeyword(text, fieldName) {
  // 判断是否为关键词
}
```

**验收标准**:

- [ ] 能正确生成模板规则
- [ ] 位置索引正确
- [ ] 关键词提取正确
- [ ] 文本特征识别正确
- [ ] 规则结构符合设计

**预计工时**: 3 小时

---

### ✅ 任务 2.4：实现价格偏好提取

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 实现从用户选择的价格中提取偏好的逻辑

**具体内容**:

1. 实现 `extractPricePreference(dailyPrices)` 方法
2. 实现 `getMostCommon(countObj)` 方法
3. 遍历用户选择的每日价格
4. 在价格候选中查找匹配
5. 统计价格类型
6. 提取文本模式（数字替换为 XXX）
7. 选择出现次数最多的模式

**代码位置**:

```javascript
// methods 中
extractPricePreference(dailyPrices) {
  // 统计价格类型和文本模式
  // 返回偏好对象
}

getMostCommon(countObj) {
  // 返回出现次数最多的项
}
```

**验收标准**:

- [ ] 能正确提取价格偏好
- [ ] 价格类型统计正确
- [ ] 文本模式提取正确
- [ ] 选择最常见的模式
- [ ] 返回结构符合设计

**预计工时**: 2 小时

---

### ✅ 任务 2.5：实现模板保存/更新

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 实现模板的自动保存和更新逻辑

**具体内容**:

1. 实现 `saveAsTemplate(templateName, silent)` 方法
2. 实现 `updateTemplateRules()` 方法
3. 调用 `generateTemplateRules()` 生成规则
4. 调用云函数保存/更新模板
5. 静默操作（不显示弹窗）
6. 在 `confirmResult()` 中调用

**代码位置**:

```javascript
// methods 中
async saveAsTemplate(templateName, silent = false) {
  // 生成规则
  // 调用云函数保存
}

async updateTemplateRules() {
  // 生成规则
  // 调用云函数更新
}

// confirmResult() 中
async confirmResult() {
  // 检查是否有修改

  // 情况1：首次识别该平台
  if (this.needAutoSaveTemplate && this.autoTemplateSource) {
    await this.saveAsTemplate(this.autoTemplateSource, true)
  }

  // 情况2：已有模板且有修改
  if (this.usedTemplateId && hasModifications) {
    await this.updateTemplateRules()
  }

  // 继续订单创建流程
}
```

**验收标准**:

- [ ] 首次识别时自动创建模板
- [ ] 有修改时自动更新模板
- [ ] 操作静默进行（无弹窗）
- [ ] 失败不影响订单创建
- [ ] 控制台输出日志

**预计工时**: 2 小时

---

### ✅ 任务 2.6：扩展云函数模板管理

**文件**: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`

**描述**: 扩展云函数的模板管理功能

**具体内容**:

1. 修改 `saveTemplate()` 函数
2. 增加 `platform` 字段支持
3. 模板 ID 增加平台前缀（tpl*pc*）
4. 实现 `updateTemplate()` 函数
5. 更新模板规则和使用次数
6. 在 `manageTemplate()` 中添加 update 分支

**代码位置**:

```javascript
// saveTemplate() 修改
async function saveTemplate(data, db) {
  const { platform } = data
  const templateId = generateId('tpl_' + (platform || 'pc') + '_')

  const templateData = {
    // ...
    platform: platform || 'pc',
    // ...
  }
}

// updateTemplate() 新增
async function updateTemplate(data, db, dbCmd) {
  const { template_id, template_rules } = data

  await db.collection('ocr_templates')
    .where({ template_id: template_id })
    .update({
      template_rules: template_rules,
      usage_count: dbCmd.inc(1),
      // ...
    })
}

// manageTemplate() 修改
case 'update':
  return await updateTemplate(data, db, dbCmd)
```

**验收标准**:

- [ ] 模板保存支持 platform 字段
- [ ] 模板 ID 包含平台前缀
- [ ] 模板更新功能正常
- [ ] 使用次数正确递增
- [ ] 控制台输出日志

**预计工时**: 1.5 小时

---

## 🎯 阶段 3：美团平台支持（优先级：低）

### ✅ 任务 3.1：实现美团 Tab 功能

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 移除"暂未实现"提示，复用携程 Tab 逻辑

**具体内容**:

1. 移除美团 Tab 的空状态提示
2. 复用携程 Tab 的 HTML 结构
3. 根据 `currentTab` 选择偏好字段
4. 在 `getPreferredSpecId()` 中判断 Tab
5. 在 `saveRoomPreference()` 中判断 Tab

**代码位置**:

```vue
<!-- 美团 Tab 内容 -->
<view v-if="currentTab === 'meituan'" class="tab-content">
  <!-- 复用携程Tab的结构 -->
</view>
```

```javascript
// 根据Tab选择字段
const fieldName =
  this.currentTab === 'meituan' ? 'pianhao_str_meituan' : 'pianhao_str'
```

**验收标准**:

- [ ] 美团 Tab 显示完整功能
- [ ] 使用独立偏好字段
- [ ] 其他逻辑与携程 Tab 一致
- [ ] Tab 切换正常

**预计工时**: 1 小时

---

### ✅ 任务 3.2：测试美团平台功能

**文件**: `pages/fangtai/ocr-preview.vue`

**描述**: 测试美团平台的完整功能

**具体内容**:

1. 上传美团订单图片
2. 测试识别功能
3. 测试房型匹配
4. 测试偏好保存
5. 测试模板创建
6. 验证数据隔离

**验收标准**:

- [ ] 美团订单识别正常
- [ ] 房型匹配使用 pianhao_str_meituan
- [ ] 偏好保存到正确字段
- [ ] 模板名称为"美团"
- [ ] 与携程平台数据隔离

**预计工时**: 1 小时

---

## 📊 任务统计

### 按阶段统计

| 阶段                 | 任务数 | 预计工时      | 优先级 |
| -------------------- | ------ | ------------- | ------ |
| 阶段 1：客房偏好映射 | 5      | 7.5 小时      | 高     |
| 阶段 2：OCR 模板系统 | 6      | 11 小时       | 中     |
| 阶段 3：美团平台支持 | 2      | 2 小时        | 低     |
| **总计**             | **13** | **20.5 小时** | -      |

### 按文件统计

| 文件                          | 任务数 | 预计工时      |
| ----------------------------- | ------ | ------------- |
| hotel_room_spec.schema.json   | 1      | 0.5 小时      |
| pages/fangtai/ocr-preview.vue | 9      | 15 小时       |
| ocr-manage-pc/index.js        | 2      | 3 小时        |
| 测试                          | 1      | 1 小时        |
| **总计**                      | **13** | **19.5 小时** |

---

## ✅ 验收清单

### 功能验收

#### 客房偏好映射

- [ ] 首次识别客房名称，显示所有规格供选择
- [ ] 用户选择规格后，自动保存偏好
- [ ] 再次识别相同客房名称，自动匹配规格
- [ ] 用户改选其他规格，偏好正确更新
- [ ] 美团平台使用独立偏好字段
- [ ] 偏好字符串正确去重
- [ ] 最新选择的客房名称在最前面

#### OCR 模板系统

- [ ] 首次识别某平台时，自动创建模板
- [ ] 再次识别同平台时，自动应用模板
- [ ] 用户修正后，自动更新模板规则
- [ ] 价格偏好正确提取和应用
- [ ] 整个过程对用户透明（无弹窗）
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
- [ ] 数据库更新成功

---

## 📝 开发建议

### 1. 开发顺序

建议按以下顺序开发：

1. 先完成阶段 1（客房偏好映射）
2. 测试阶段 1 功能
3. 再完成阶段 2（OCR 模板系统）
4. 测试阶段 2 功能
5. 最后完成阶段 3（美团平台）

### 2. 测试策略

每完成一个任务后：

1. 进行单元测试
2. 进行集成测试
3. 记录测试结果
4. 修复发现的问题

### 3. 代码规范

- 使用统一的日志前缀：`[OCR]`
- 使用 emoji 标识日志类型：✅ 成功、❌ 错误、⚠️ 警告、🔍 查询
- 所有异步操作使用 try-catch
- 静默失败不影响主流程

### 4. 提交规范

每完成一个任务后提交代码：

- 提交信息格式：`feat(ocr): 任务名称`
- 例如：`feat(ocr): 实现房型自动匹配逻辑`

---

## 🔗 相关文档

- [需求文档](./requirements.md)
- [设计文档](./design.md)
- [移动端参考：客房偏好映射](../../OCR客房名称偏好映射需求.md)
- [移动端参考：模板系统](../../OCR模板系统设计需求.md)
