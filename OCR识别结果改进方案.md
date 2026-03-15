# OCR 识别结果改进方案

## 问题总结

根据你提供的截图和反馈，当前 OCR 识别存在以下问题：

### 1. 识别结果展示问题

**现状**: 直接显示单个识别值
**问题**: 无法让用户选择多个候选项
**改进**: 显示所有候选项，让用户选择最准确的

### 2. 客房名称绑定问题

**现状**: 识别出"车格云端高层大床房"，但没有绑定到 hotel_room
**问题**: 没有实现房间选择功能
**改进**: 根据识别的房型名称，匹配酒店的房间列表，让用户选择具体房间号

### 3. 客人姓名识别不准确

**现状**: 识别成"系统"
**问题**: 图片中明确显示"张乐杭"，但没有正确识别
**原因**: 可能是 OCR 识别错误，或者排除词过滤掉了
**改进**: 优化姓名识别逻辑，显示所有候选项

### 4. 间夜价格识别不准确

**现状**: 识别的价格不对
**问题**:

- 图片中明确显示：
  - 12-07: ¥122.46
  - 12-08: ¥118.07
  - 12-09: ¥118.07
  - 总价: ¥538.00
- 但识别结果不准确

**原因**:

1. 价格识别逻辑有问题
2. 没有正确解析"间夜明细"表格
3. 价格分配策略不对

**改进**:

1. 优化价格识别，识别"间夜明细"表格
2. 显示所有价格候选项，让用户选择
3. 支持手动编辑每日价格

### 5. 付款方式应该是下拉框

**现状**: 文本输入框
**问题**: 应该根据 schema.json 中的枚举值创建下拉框
**枚举值**:

```
["到店现付", "已担保", "全额预付", "会员卡预付"]
```

**改进**:

1. 改为下拉框
2. 如果识别到 OTA 平台（携程、美团等），默认选择"全额预付"

---

## 改进方案

### 方案 1: 候选项选择界面

#### 1.1 数据结构

```javascript
ocrResult: {
  // 基本信息 - 每个字段都有多个候选项
  tenant_name_candidates: [
    { value: '张乐杭', confidence: 0.95, source: 'OCR识别' },
    { value: '张乐', confidence: 0.80, source: 'OCR识别' }
  ],
  selected_tenant_name: '张乐杭',  // 用户选择的值

  phone_no_candidates: [
    { value: '13812345678', confidence: 0.95, source: 'OCR识别' }
  ],
  selected_phone_no: '13812345678',

  ord_from_candidates: [
    { value: '携程', confidence: 0.98, source: 'OCR识别' }
  ],
  selected_ord_from: '携程',

  ord_pay_type_candidates: [
    { value: '全额预付', confidence: 0.85, source: '根据OTA平台推断' },
    { value: '到店现付', confidence: 0.50, source: '备选' }
  ],
  selected_ord_pay_type: '全额预付',

  // 房间信息
  room_name_candidates: [
    { value: '车格云端高层大床房', confidence: 0.95, source: 'OCR识别' }
  ],
  selected_room_name: '车格云端高层大床房',

  // 匹配的酒店房间列表
  matched_rooms: [
    { room_id: 'room_001', room_number: '101', spec_name: '大床房' },
    { room_id: 'room_002', room_number: '102', spec_name: '大床房' }
  ],
  selected_room_id: null,  // 用户选择的房间ID

  // 日期
  check_in_date_candidates: [
    { value: '2025-12-07', confidence: 0.95, source: 'OCR识别' }
  ],
  selected_check_in_date: '2025-12-07',

  check_out_date_candidates: [
    { value: '2025-12-11', confidence: 0.95, source: 'OCR识别' }
  ],
  selected_check_out_date: '2025-12-11',

  // 每日价格 - 显示所有候选项
  daily_prices_candidates: [
    {
      value: {
        '2025-12-07': 122.46,
        '2025-12-08': 118.07,
        '2025-12-09': 118.07,
        '2025-12-10': 179.47  // 计算得出：538 - 122.46 - 118.07 - 118.07
      },
      confidence: 0.95,
      source: '从间夜明细识别'
    },
    {
      value: {
        '2025-12-07': 134.5,
        '2025-12-08': 134.5,
        '2025-12-09': 134.5,
        '2025-12-10': 134.5
      },
      confidence: 0.60,
      source: '平均分配（备选）'
    }
  ],
  selected_daily_prices: {
    '2025-12-07': 122.46,
    '2025-12-08': 118.07,
    '2025-12-09': 118.07,
    '2025-12-10': 179.47
  },

  // 总价
  total_price_candidates: [
    { value: 538.00, confidence: 0.95, source: 'OCR识别' }
  ],
  selected_total_price: 538.00
}
```

#### 1.2 界面设计

```
┌─────────────────────────────────────────────────────────┐
│ ✅ 识别结果                                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 基本信息                                                 │
│                                                         │
│ 客人姓名 *                                               │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 张乐杭 ✓ (置信度: 95%)                           │   │
│ │ 张乐   (置信度: 80%)                             │   │
│ │ + 手动输入                                        │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 联系号码                                                 │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 13812345678 ✓ (置信度: 95%)                      │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 订单来源                                                 │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 携程 ✓                                            │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 付款方式 *                                               │
│ ┌─────────────────────────────────────────────────┐   │
│ │ ▼ 全额预付 (推荐)                                 │   │
│ │   到店现付                                        │   │
│ │   已担保                                          │   │
│ │   会员卡预付                                      │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│                                                         │
│ 房间信息                                                 │
│                                                         │
│ 客房名称                                                 │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 车格云端高层大床房 ✓                              │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 选择房间 *                                               │
│ ┌─────────────────────────────────────────────────┐   │
│ │ ▼ 请选择房间                                      │   │
│ │   101 - 大床房                                    │   │
│ │   102 - 大床房                                    │   │
│ │   103 - 大床房                                    │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 入住日期                                                 │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 2025-12-07 ✓                                      │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 离店日期                                                 │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 2025-12-11 ✓                                      │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 每日价格 *                                               │
│ ┌─────────────────────────────────────────────────┐   │
│ │ ○ 方案1: 从间夜明细识别 (推荐)                    │   │
│ │   2025-12-07: ¥122.46                             │   │
│ │   2025-12-08: ¥118.07                             │   │
│ │   2025-12-09: ¥118.07                             │   │
│ │   2025-12-10: ¥179.47 (计算得出)                  │   │
│ │   总计: ¥538.00 ✓                                 │   │
│ │                                                   │   │
│ │ ○ 方案2: 平均分配                                 │   │
│ │   每日: ¥134.50                                   │   │
│ │   总计: ¥538.00                                   │   │
│ │                                                   │   │
│ │ ○ 手动编辑                                        │   │
│ │   [展开编辑每日价格]                              │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ 总价                                                     │
│ ┌─────────────────────────────────────────────────┐   │
│ │ ¥538.00 ✓                                         │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│                                                         │
│ [重新识别]  [确认并创建订单]                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

### 方案 2: 优化云函数识别逻辑

#### 2.1 改进姓名识别

**问题**: 图片中"张乐杭"被识别成"系统"

**原因分析**:

1. OCR 识别错误
2. 排除词过滤掉了正确的姓名

**改进方案**:

```javascript
// 1. 不要过度依赖排除词
// 2. 如果识别到的文字在"客人姓名"附近，优先级更高
// 3. 返回所有候选项，让用户选择

function extractTenantName(words) {
  const results = []

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    const text = word.words.trim()

    // 检查前后文是否有"客人姓名"、"姓名"等关键词
    const prevText = i > 0 ? words[i - 1].words.trim() : ''
    const nextText = i < words.length - 1 ? words[i + 1].words.trim() : ''

    let contextBonus = 0
    if (prevText.includes('客人姓名') || prevText.includes('姓名')) {
      contextBonus = 0.2 // 提高置信度
    }

    // 检查是否为中文姓名
    if (REGEX_CHINESE_NAME.test(text)) {
      // 如果在排除词中，但有上下文提示，仍然保留
      if (NAME_EXCLUDE_WORDS.includes(text) && contextBonus === 0) {
        continue
      }

      results.push({
        value: text,
        confidence: (word.probability?.average || 0.9) + contextBonus,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || '',
        source: contextBonus > 0 ? '根据上下文识别' : 'OCR识别',
      })
    }
  }

  // 按置信度排序
  results.sort((a, b) => b.confidence - a.confidence)

  return results
}
```

#### 2.2 改进价格识别

**问题**: 没有正确识别"间夜明细"表格

**改进方案**:

```javascript
function extractDailyPricesFromTable(words) {
  const dailyPrices = {}

  // 1. 查找"间夜明细"或"日期"关键词
  let tableStartIndex = -1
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

  if (tableStartIndex === -1) {
    return null
  }

  // 2. 从表格开始位置往后查找日期和价格
  for (
    let i = tableStartIndex;
    i < words.length && i < tableStartIndex + 20;
    i++
  ) {
    const text = words[i].words.trim()

    // 匹配日期格式：12-07、2025-12-07 等
    const dateMatch = text.match(/(\d{2,4}[-\/])?(\d{1,2})[-\/](\d{1,2})/)
    if (dateMatch) {
      // 查找这个日期后面的价格
      for (let j = i + 1; j < i + 5 && j < words.length; j++) {
        const priceText = words[j].words.trim()
        const priceMatch = priceText.match(/(\d+\.?\d*)/)

        if (priceMatch) {
          const price = parseFloat(priceMatch[1])
          if (price >= 50 && price <= 5000) {
            // 构造完整日期
            const year = dateMatch[1]
              ? dateMatch[1].replace(/[-\/]/, '')
              : new Date().getFullYear()
            const month = dateMatch[2].padStart(2, '0')
            const day = dateMatch[3].padStart(2, '0')
            const fullDate = `${year}-${month}-${day}`

            dailyPrices[fullDate] = price
            break
          }
        }
      }
    }
  }

  return Object.keys(dailyPrices).length > 0 ? dailyPrices : null
}
```

#### 2.3 智能价格计算

```javascript
function calculateMissingPrice(
  checkInDate,
  checkOutDate,
  dailyPrices,
  totalPrice
) {
  const dates = getDateRange(checkInDate, checkOutDate)

  // 计算已知价格的总和
  let knownSum = 0
  let missingDate = null

  for (const date of dates) {
    if (dailyPrices[date]) {
      knownSum += dailyPrices[date]
    } else {
      missingDate = date
    }
  }

  // 如果只缺一天的价格，可以计算出来
  if (missingDate && totalPrice) {
    const missingPrice = totalPrice - knownSum
    if (missingPrice > 0 && missingPrice < 5000) {
      dailyPrices[missingDate] = missingPrice
    }
  }

  return dailyPrices
}
```

---

### 方案 3: 房间选择功能

#### 3.1 查询酒店房间列表

```javascript
async function getHotelRooms(hotelId, roomSpecName) {
  const db = uniCloud.database()

  // 1. 根据房型名称模糊匹配房间规格
  const specRes = await db
    .collection('hotel_room_spec')
    .where({
      hotel_id: hotelId,
      hotel_spec_name: new RegExp(roomSpecName, 'i'), // 模糊匹配
    })
    .get()

  if (!specRes.data || specRes.data.length === 0) {
    // 如果没有匹配，返回所有房间
    const roomsRes = await db
      .collection('hotel_room')
      .where({ hotel_id: hotelId })
      .get()

    return roomsRes.data
  }

  // 2. 根据规格ID查询房间
  const specIds = specRes.data.map((s) => s.hotel_spec_id)

  const roomsRes = await db
    .collection('hotel_room')
    .where({
      hotel_id: hotelId,
      hotel_room_spec_id: db.command.in(specIds),
    })
    .get()

  return roomsRes.data
}
```

#### 3.2 前端房间选择

```vue
<template>
  <view class="room-selector">
    <text class="label">选择房间 *</text>
    <picker
      mode="selector"
      :range="availableRooms"
      range-key="display_name"
      @change="onRoomChange"
    >
      <view class="picker">
        {{ selectedRoom ? selectedRoom.display_name : '请选择房间' }}
      </view>
    </picker>
  </view>
</template>

<script>
export default {
  data() {
    return {
      availableRooms: [],
      selectedRoom: null,
    }
  },
  methods: {
    async loadRooms() {
      const result = await uniCloud.callFunction({
        name: 'ocr-manage-pc',
        data: {
          action: 'get_rooms',
          data: {
            hotel_id: this.hotelInfo.hotel_id,
            room_spec_name: this.ocrResult.selected_room_name,
          },
        },
      })

      this.availableRooms = result.result.data.map((room) => ({
        ...room,
        display_name: `${room.room_number} - ${room.spec_name}`,
      }))
    },

    onRoomChange(e) {
      const index = e.detail.value
      this.selectedRoom = this.availableRooms[index]
    },
  },
}
</script>
```

---

### 方案 4: 付款方式下拉框

#### 4.1 从 schema.json 读取枚举值

```javascript
// 付款方式枚举（从 schema.json 中提取）
const PAY_TYPE_ENUM = ['到店现付', '已担保', '全额预付', '会员卡预付']

// 根据订单来源推断付款方式
function inferPayType(ordFrom) {
  const OTA_PLATFORMS = [
    '携程',
    '去哪儿网',
    '飞猪',
    '美团',
    '艺龙',
    '同城',
    '途家',
    '大众点评',
    'booking',
    '小猪短租',
    '智行',
  ]

  if (OTA_PLATFORMS.includes(ordFrom)) {
    return '全额预付' // OTA 平台默认全额预付
  }

  return '到店现付' // 其他情况默认到店现付
}
```

#### 4.2 前端下拉框

```vue
<template>
  <view class="pay-type-selector">
    <text class="label">付款方式 *</text>
    <picker
      mode="selector"
      :range="payTypeOptions"
      @change="onPayTypeChange"
      :value="selectedPayTypeIndex"
    >
      <view class="picker">
        {{ selectedPayType }}
        <text v-if="isRecommended" class="recommended">(推荐)</text>
      </view>
    </picker>
  </view>
</template>

<script>
export default {
  data() {
    return {
      payTypeOptions: ['到店现付', '已担保', '全额预付', '会员卡预付'],
      selectedPayType: '全额预付',
      selectedPayTypeIndex: 2,
      isRecommended: true,
    }
  },
  methods: {
    onPayTypeChange(e) {
      const index = e.detail.value
      this.selectedPayType = this.payTypeOptions[index]
      this.selectedPayTypeIndex = index
      this.isRecommended = false
    },
  },
}
</script>
```

---

## 实施步骤

### 第一步：修改云函数返回格式

修改 `ocr-manage-pc/index.js`，返回所有候选项：

```javascript
// 返回结果格式
return {
  code: 0,
  message: '识别成功',
  data: {
    // OCR 原始结果
    ocrResults: ocrResults,

    // 提取的字段 - 所有候选项
    extractedFields: {
      tenant_name: extractTenantName(allWords), // 返回数组
      phone_no: extractPhoneNo(allWords),
      ord_from: extractOrdFrom(allWords),
      ord_pay_type: extractPayType(allWords),
      room_name: extractRoomName(allWords),
      check_in_date: checkInDates,
      check_out_date: checkOutDates,
      daily_prices: extractDailyPrices(
        allWords,
        finalCheckInDate,
        finalCheckOutDate,
        totalPrice
      ),
      total_price: extractTotalPrice(allWords),
    },

    // 推荐值
    recommended: {
      tenant_name: extractedFields.tenant_name[0]?.value,
      phone_no: extractedFields.phone_no[0]?.value,
      ord_from: extractedFields.ord_from[0]?.value,
      ord_pay_type: inferPayType(extractedFields.ord_from[0]?.value),
      room_name: extractedFields.room_name[0]?.value,
      check_in_date: finalCheckInDate,
      check_out_date: finalCheckOutDate,
      daily_prices: extractedFields.daily_prices[0]?.value,
      total_price: extractedFields.total_price[0]?.value,
    },

    // 统计
    stats: stats,
    usedAccount: usedAccount,
    timestamp: Date.now(),
  },
}
```

### 第二步：修改前端展示

修改 `ocr-preview.vue`，实现候选项选择界面。

### 第三步：添加房间查询功能

在云函数中添加 `get_rooms` action。

### 第四步：测试验证

1. 上传携程订单截图
2. 验证所有字段都有候选项
3. 验证价格识别准确
4. 验证房间选择功能
5. 验证付款方式下拉框

---

## 预期效果

1. ✅ 所有字段都显示候选项，用户可以选择
2. ✅ 客人姓名正确识别为"张乐杭"
3. ✅ 每日价格准确识别：
   - 2025-12-07: ¥122.46
   - 2025-12-08: ¥118.07
   - 2025-12-09: ¥118.07
   - 2025-12-10: ¥179.47 (计算得出)
   - 总计: ¥538.00
4. ✅ 房间选择功能正常工作
5. ✅ 付款方式为下拉框，OTA 订单默认"全额预付"

---

**文档版本**: v1.0.0  
**最后更新**: 2024-12-15  
**维护者**: PC 端开发团队
