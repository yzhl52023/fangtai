# OCR 功能完整改进计划

## 📋 问题清单

根据你的反馈，需要解决以下问题：

### 问题 1: 识别结果应该显示候选项

**现状**: 只显示单个值  
**需求**: 显示所有候选项，让用户选择  
**优先级**: 高

### 问题 2: 客房名称没有绑定到 hotel_room

**现状**: 只显示房型名称  
**需求**: 根据房型匹配酒店房间，让用户选择具体房间号  
**优先级**: 高

### 问题 3: 客人姓名识别不准确

**现状**: 识别成"系统"  
**实际**: 图片中是"张乐杭"  
**优先级**: 高

### 问题 4: 间夜价格识别不准确

**现状**: 价格不对  
**实际**:

- 2025-12-07: ¥122.46
- 2025-12-08: ¥118.07
- 2025-12-09: ¥118.07
- 2025-12-10: ¥179.47 (计算: 538 - 122.46 - 118.07 - 118.07)
- 总价: ¥538.00

**优先级**: 高

### 问题 5: 付款方式应该是下拉框

**现状**: 文本输入框  
**需求**:

- 下拉框，枚举值：["到店现付", "已担保", "全额预付", "会员卡预付"]
- OTA 平台订单默认选择"全额预付"

**优先级**: 中

---

## 🚀 实施计划

### 阶段 1: 紧急修复（今天完成）

#### 任务 1.1: 添加 OCR 账号

**目标**: 让系统能够正常识别图片  
**步骤**:

1. 打开 `快速测试OCR.html` 文件
2. 在浏览器中打开
3. 填写百度 OCR 的 API Key 和 Secret Key
4. 点击"添加账号"
5. 点击"查询账号"验证
6. 点击"测试识别"验证功能

**预计时间**: 10 分钟

#### 任务 1.2: 优化姓名识别逻辑

**目标**: 正确识别"张乐杭"  
**修改文件**: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`  
**改进点**:

1. 检查上下文（"客人姓名"关键词）
2. 提高上下文匹配的置信度
3. 返回所有候选项

**预计时间**: 30 分钟

#### 任务 1.3: 优化价格识别逻辑

**目标**: 正确识别间夜明细表格中的价格  
**修改文件**: `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`  
**改进点**:

1. 识别"间夜明细"表格
2. 提取每日价格
3. 计算缺失的价格
4. 验证总价

**预计时间**: 1 小时

---

### 阶段 2: 界面改进（明天完成）

#### 任务 2.1: 实现候选项选择界面

**目标**: 所有字段都显示候选项，让用户选择  
**修改文件**: `pages/fangtai/ocr-preview.vue`  
**改进点**:

1. 修改数据结构，支持候选项
2. 实现候选项选择组件
3. 实现手动输入功能

**预计时间**: 2-3 小时

#### 任务 2.2: 实现房间选择功能

**目标**: 根据房型匹配房间，让用户选择房间号  
**修改文件**:

- `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js` (添加 get_rooms action)
- `pages/fangtai/ocr-preview.vue` (添加房间选择器)

**改进点**:

1. 云函数添加房间查询功能
2. 前端实现房间选择下拉框
3. 支持模糊匹配房型

**预计时间**: 1-2 小时

#### 任务 2.3: 实现付款方式下拉框

**目标**: 付款方式改为下拉框，OTA 订单默认"全额预付"  
**修改文件**: `pages/fangtai/ocr-preview.vue`  
**改进点**:

1. 改为 picker 组件
2. 枚举值：["到店现付", "已担保", "全额预付", "会员卡预付"]
3. 根据订单来源智能推荐

**预计时间**: 30 分钟

---

### 阶段 3: 订单创建集成（后天完成）

#### 任务 3.1: 将识别结果传递给 new-order

**目标**: 点击"确认并创建订单"后，自动填充订单表单  
**修改文件**:

- `pages/fangtai/ocr-preview.vue`
- `pages/fangtai/index.vue`
- `pages/fangtai/new-order.vue`

**改进点**:

1. 在 ocr-preview 中触发事件，传递识别结果
2. 在 index 中监听事件，打开 new-order 弹窗
3. 在 new-order 中接收数据，自动填充表单

**预计时间**: 2-3 小时

---

## 📝 详细实施方案

### 方案 1: 优化姓名识别

#### 当前问题

图片中明确显示"张乐杭"，但识别成了"系统"。

#### 原因分析

1. OCR 可能识别错误
2. 排除词过滤掉了正确的姓名
3. 没有利用上下文信息（"客人姓名"关键词）

#### 改进代码

```javascript
function extractTenantName(words) {
  const results = []

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    const text = word.words.trim()

    // 检查前后文是否有"客人姓名"、"姓名"等关键词
    const prevText = i > 0 ? words[i - 1].words.trim() : ''
    const nextText = i < words.length - 1 ? words[i + 1].words.trim() : ''

    let contextBonus = 0
    let source = 'OCR识别'

    if (
      prevText.includes('客人姓名') ||
      prevText.includes('姓名') ||
      prevText.includes('客人')
    ) {
      contextBonus = 0.2 // 提高置信度
      source = '根据"客人姓名"关键词识别'
    }

    // 检查是否为中文姓名
    if (REGEX_CHINESE_NAME.test(text)) {
      // 如果在排除词中，但有上下文提示，仍然保留
      if (NAME_EXCLUDE_WORDS.includes(text) && contextBonus === 0) {
        continue
      }

      results.push({
        value: text,
        confidence: Math.min(
          (word.probability?.average || 0.9) + contextBonus,
          1.0
        ),
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || '',
        source: source,
      })
    }
    // 检查是否为中英文混合姓名
    else if (
      REGEX_MIXED_NAME.test(text) &&
      text.length >= 2 &&
      text.length <= 30
    ) {
      // 如果在排除词中，但有上下文提示，仍然保留
      if (NAME_EXCLUDE_WORDS.includes(text) && contextBonus === 0) {
        continue
      }

      results.push({
        value: text,
        confidence: Math.min(
          ((word.probability?.average || 0.9) + contextBonus) * 0.8,
          1.0
        ),
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || '',
        source: source,
      })
    }
  }

  // 按置信度排序
  results.sort((a, b) => b.confidence - a.confidence)

  return results
}
```

---

### 方案 2: 优化价格识别

#### 当前问题

没有正确识别"间夜明细"表格中的每日价格。

#### 改进代码

```javascript
/**
 * 从间夜明细表格中提取每日价格
 */
function extractDailyPricesFromTable(
  words,
  checkInDate,
  checkOutDate,
  totalPrice
) {
  const candidates = []

  // 方案1: 从间夜明细表格识别
  const tablePrices = {}
  let tableStartIndex = -1

  // 1. 查找"间夜明细"或"日期"关键词
  for (let i = 0; i < words.length; i++) {
    const text = words[i].words.trim()
    if (
      text.includes('间夜明细') ||
      text.includes('日期') ||
      text.includes('预计收入')
    ) {
      tableStartIndex = i
      break
    }
  }

  if (tableStartIndex !== -1) {
    // 2. 从表格开始位置往后查找日期和价格
    for (
      let i = tableStartIndex;
      i < words.length && i < tableStartIndex + 30;
      i++
    ) {
      const text = words[i].words.trim()

      // 匹配日期格式：12-07、2025-12-07、12/07 等
      const dateMatch = text.match(/(\d{2,4}[-\/])?(\d{1,2})[-\/](\d{1,2})/)
      if (dateMatch) {
        // 查找这个日期后面的价格（在接下来的5个文字块中）
        for (let j = i + 1; j < i + 5 && j < words.length; j++) {
          const priceText = words[j].words.trim()

          // 匹配价格：122.46、¥122.46 等
          const priceMatch = priceText.match(/[¥￥]?\s*(\d+\.?\d*)/)

          if (priceMatch) {
            const price = parseFloat(priceMatch[1])
            if (price >= 50 && price <= 5000) {
              // 构造完整日期
              let year = new Date().getFullYear()
              if (dateMatch[1]) {
                year = dateMatch[1].replace(/[-\/]/, '')
                if (year.length === 2) {
                  year = '20' + year
                }
              }
              const month = dateMatch[2].padStart(2, '0')
              const day = dateMatch[3].padStart(2, '0')
              const fullDate = `${year}-${month}-${day}`

              tablePrices[fullDate] = price
              break
            }
          }
        }
      }
    }

    // 如果从表格中识别到了价格
    if (Object.keys(tablePrices).length > 0) {
      // 计算缺失的价格
      if (checkInDate && checkOutDate && totalPrice) {
        const dates = getDateRange(checkInDate, checkOutDate)
        let knownSum = 0
        let missingDate = null

        for (const date of dates) {
          if (tablePrices[date]) {
            knownSum += tablePrices[date]
          } else {
            missingDate = date
          }
        }

        // 如果只缺一天的价格，可以计算出来
        if (missingDate && Math.abs(totalPrice - knownSum) > 1) {
          const missingPrice = totalPrice - knownSum
          if (missingPrice > 0 && missingPrice < 5000) {
            tablePrices[missingDate] = Math.round(missingPrice * 100) / 100
          }
        }
      }

      candidates.push({
        value: tablePrices,
        confidence: 0.95,
        source: '从间夜明细识别',
        imageIndex: 0,
        imageId: '',
      })
    }
  }

  // 方案2: 平均分配（备选）
  if (checkInDate && checkOutDate && totalPrice) {
    const dates = getDateRange(checkInDate, checkOutDate)
    const avgPrice = Math.round((totalPrice / dates.length) * 100) / 100
    const avgPrices = {}

    dates.forEach((date) => {
      avgPrices[date] = avgPrice
    })

    candidates.push({
      value: avgPrices,
      confidence: 0.6,
      source: '平均分配（备选）',
      imageIndex: 0,
      imageId: '',
    })
  }

  return candidates
}
```

---

### 方案 3: 候选项选择界面

#### 3.1 数据结构

```javascript
data() {
  return {
    // OCR 原始结果
    ocrRawData: null,

    // 识别结果（包含所有候选项）
    ocrResult: {
      // 客人姓名
      tenant_name_candidates: [],
      selected_tenant_name: '',

      // 联系号码
      phone_no_candidates: [],
      selected_phone_no: '',

      // 订单来源
      ord_from_candidates: [],
      selected_ord_from: '',

      // 付款方式（下拉框）
      ord_pay_type_options: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      selected_ord_pay_type: '全额预付',

      // 客房名称
      room_name_candidates: [],
      selected_room_name: '',

      // 房间选择
      available_rooms: [],
      selected_room: null,

      // 入住日期
      check_in_date_candidates: [],
      selected_check_in_date: '',

      // 离店日期
      check_out_date_candidates: [],
      selected_check_out_date: '',

      // 每日价格
      daily_prices_candidates: [],
      selected_daily_prices_index: 0,
      manual_daily_prices: {},

      // 总价
      total_price_candidates: [],
      selected_total_price: 0
    }
  }
}
```

#### 3.2 界面组件

```vue
<template>
  <!-- 客人姓名 - 候选项选择 -->
  <view class="field-group">
    <text class="label">客人姓名 *</text>
    <view class="candidates-list">
      <view
        v-for="(candidate, index) in ocrResult.tenant_name_candidates"
        :key="index"
        class="candidate-item"
        :class="{
          selected: ocrResult.selected_tenant_name === candidate.value,
        }"
        @click="selectCandidate('tenant_name', candidate.value)"
      >
        <text class="value">{{ candidate.value }}</text>
        <text class="confidence"
          >{{ Math.round(candidate.confidence * 100) }}%</text
        >
        <text class="source">{{ candidate.source }}</text>
      </view>
      <view
        class="candidate-item manual"
        @click="showManualInput('tenant_name')"
      >
        <text class="value">+ 手动输入</text>
      </view>
    </view>
  </view>

  <!-- 付款方式 - 下拉框 -->
  <view class="field-group">
    <text class="label">付款方式 *</text>
    <picker
      mode="selector"
      :range="ocrResult.ord_pay_type_options"
      :value="getPayTypeIndex()"
      @change="onPayTypeChange"
    >
      <view class="picker">
        {{ ocrResult.selected_ord_pay_type }}
        <text v-if="isOTAPlatform()" class="recommended">(推荐)</text>
      </view>
    </picker>
  </view>

  <!-- 房间选择 - 下拉框 -->
  <view class="field-group">
    <text class="label">选择房间 *</text>
    <picker
      mode="selector"
      :range="ocrResult.available_rooms"
      range-key="display_name"
      @change="onRoomChange"
    >
      <view class="picker">
        {{
          ocrResult.selected_room
            ? ocrResult.selected_room.display_name
            : '请选择房间'
        }}
      </view>
    </picker>
  </view>

  <!-- 每日价格 - 方案选择 -->
  <view class="field-group">
    <text class="label">每日价格 *</text>
    <radio-group @change="onDailyPricesChange">
      <view
        v-for="(candidate, index) in ocrResult.daily_prices_candidates"
        :key="index"
        class="price-plan"
      >
        <radio
          :value="index"
          :checked="ocrResult.selected_daily_prices_index === index"
        />
        <view class="plan-content">
          <text class="plan-title">{{ candidate.source }}</text>
          <view class="daily-prices-list">
            <view
              v-for="(price, date) in candidate.value"
              :key="date"
              class="price-item"
            >
              <text class="date">{{ date }}</text>
              <text class="price">¥{{ price }}</text>
            </view>
          </view>
          <text class="plan-total"
            >总计: ¥{{ calculateTotal(candidate.value) }}</text
          >
        </view>
      </view>
      <view class="price-plan">
        <radio
          value="manual"
          :checked="ocrResult.selected_daily_prices_index === 'manual'"
        />
        <text class="plan-title">手动编辑</text>
      </view>
    </radio-group>
  </view>
</template>
```

---

## 🎯 立即行动

### 第一步：添加 OCR 账号（最紧急）

**方法 1：使用测试页面**

1. 打开 `快速测试OCR.html`
2. 在浏览器中打开
3. 填写 API Key 和 Secret Key
4. 点击"添加账号"

**方法 2：使用控制台**

```javascript
// 在浏览器控制台执行
await uniCloud.callFunction({
  name: 'ocr-manage-pc',
  data: {
    action: 'account',
    method: 'add',
    data: {
      provider: 'baidu',
      account_name: '百度OCR主账号',
      api_key: '你的API_KEY',
      secret_key: '你的SECRET_KEY',
      daily_limit: 500,
      priority: 1,
      hotel_id: '',
      notes: '测试账号',
    },
  },
})
```

### 第二步：重新部署云函数

1. 打开 HBuilderX
2. 右键 `ocr-manage-pc` 云函数
3. 选择"上传部署"
4. 等待部署完成

### 第三步：测试识别

1. 上传携程订单截图
2. 点击"开始识别"
3. 查看识别结果
4. 反馈问题

---

## 📊 预期效果

### 改进前

- ❌ 客人姓名: "系统"
- ❌ 每日价格: 不准确
- ❌ 付款方式: 文本框
- ❌ 无法选择房间

### 改进后

- ✅ 客人姓名: "张乐杭" (置信度 95%)
- ✅ 每日价格:
  - 2025-12-07: ¥122.46
  - 2025-12-08: ¥118.07
  - 2025-12-09: ¥118.07
  - 2025-12-10: ¥179.47
  - 总计: ¥538.00 ✓
- ✅ 付款方式: 下拉框，默认"全额预付"
- ✅ 房间选择: 下拉框，显示所有匹配的房间

---

## 📞 需要你的配合

1. **提供百度 OCR 账号**

   - API Key
   - Secret Key
   - 我可以帮你添加到系统中

2. **提供更多测试样本**

   - 携程订单截图（2-3 张）
   - 美团订单截图（如果有）
   - 帮助优化识别准确率

3. **反馈测试结果**
   - 哪些字段识别准确
   - 哪些字段识别不准确
   - 有什么改进建议

---

**文档版本**: v1.0.0  
**最后更新**: 2024-12-15  
**维护者**: PC 端开发团队
