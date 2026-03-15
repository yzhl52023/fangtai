# 美团 OCR 每日价格提取优化说明

## 修改时间

2024-12-18

## 修改内容

### 1. 函数名称

`extractDailyPricesFromTableMeituan()` - 从美团订单"应价构成"中提取每日价格

### 2. 核心改进

#### 原来的实现

- 只提取第一个价格(实际价格)
- 忽略第二个价格(原价)

#### 现在的实现

- **提取两个价格**:
  - 实际价格(小的) → 作为**默认选择**
  - 原价(大的) → 作为**备选项**
- 前端可以显示两个选项供用户选择

### 3. 数据结构

#### 美团订单格式

```
应价构成:
¥114.91 ¥287.30  2026-01-09 (周五) 不含早
¥125.12 ¥312.80  2026-01-10 (周六) 不含早
¥101.31 ¥253.30  2026-01-11 (周日) 不含早
```

#### 提取逻辑

```javascript
const price1 = 114.91
const price2 = 287.3

const actualPrice = Math.min(price1, price2) // 114.91 (实际价格)
const originalPrice = Math.max(price1, price2) // 287.30 (原价)
```

#### 返回数据结构

```javascript
dailyPrices.push({
  year: '2026',
  month: '01',
  day: '09',
  actualPrice: 114.91, // 实际价格(默认选择)
  originalPrice: 287.3, // 原价(备选项)
  confidence: 0.95,
  sourceText: '¥114.91 ¥287.30  2026-01-09 (周五) 不含早',
})
```

#### 分配到每日价格对象

```javascript
dailyPricesObj['2026-01-09'] = 114.91 // 默认使用实际价格

dailyPricesWithOptions['2026-01-09'] = {
  default: 114.91, // 默认:实际价格
  alternative: 287.3, // 备选:原价
}
```

### 4. 年份补充策略

从"应价构成"中提取的完整日期(如 2026-01-09)来补充年份:

```javascript
const checkInYear = new Date(checkInDate).getFullYear() // 从入住日期获取年份
const fullDate = `${checkInYear}-${month.padStart(2, '0')}-${day.padStart(
  2,
  '0'
)}`
```

### 5. 价格识别失败处理

如果某些日期的价格识别失败:

1. 优先使用总价计算填充
2. 如果没有总价,使用平均价格填充
3. 标记为"估算价格",提醒用户核对

### 6. 前端显示建议

```vue
<!-- 每日价格显示 -->
<view class="daily-prices-display">
  <view v-for="(price, date) in formData.daily_prices" :key="date" class="price-item">
    <text class="date">{{ date }}</text>

    <!-- 默认价格(实际价格) -->
    <view class="content-blocks">
      <view class="content-block selected">
        <text class="block-value">¥{{ price }}</text>
        <text class="block-confidence">实际价格(默认)</text>
      </view>

      <!-- 备选价格(原价) -->
      <view class="content-block" v-if="priceOptions[date]">
        <text class="block-value">¥{{ priceOptions[date].alternative }}</text>
        <text class="block-confidence">原价(备选)</text>
      </view>
    </view>
  </view>
</view>
```

## 测试建议

使用提供的美团订单截图测试:

### 测试用例 1: 01-09 至 01-12 共 3 晚

```
应价构成:
¥114.91 ¥287.30  2026-01-09 (周五)
¥125.12 ¥312.80  2026-01-10 (周六)
¥101.31 ¥253.30  2026-01-11 (周日)
```

**预期结果**:

- 2026-01-09: 默认 ¥114.91, 备选 ¥287.30
- 2026-01-10: 默认 ¥125.12, 备选 ¥312.80
- 2026-01-11: 默认 ¥101.31, 备选 ¥253.30

### 测试用例 2: 12-18 至 12-19 共 1 晚

```
应价构成:
¥94.51 ¥236.30  2025-12-18 (周四)
```

**预期结果**:

- 2025-12-18: 默认 ¥94.51, 备选 ¥236.30

## 关键改进点

1. ✅ **价格大的是原价,价格小的是实际价格** - 通过 Math.min/Math.max 自动判断
2. ✅ **实际价格为默认选择** - confidence 更高
3. ✅ **原价作为备选项** - 用户可以手动选择
4. ✅ **年份从完整日期补充** - 从"应价构成"中的完整日期(2026-01-09)获取年份
5. ✅ **价格识别失败时用总价填充** - 提高识别成功率

## 文件位置

`uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js`

## 相关函数

1. `extractDailyPricesFromTableMeituan(words)` - 提取每日价格
2. `allocateDailyPricesMeituan(checkInDate, checkOutDate, priceCandidates, words, totalPrice)` - 分配每日价格

## 下一步

前端需要修改 `ocr-preview.vue`,支持显示两个价格选项供用户选择。
