# 美团 OCR 函数优化说明

## ⚠️ 发现的问题

在修改美团 OCR 函数时，发现文件末尾出现了：

1. 重复的 `allocateDailyPricesMeituan` 函数定义
2. 编码乱码问题
3. 缺少 `extractDailyPricesFromTableMeituan` 函数

## ✅ 已完成的优化

### 1. 手机号提取 (`extractPhoneNoMeituan`)

- 优先查找"联系客人"、"联系人"标签
- 如果截取不到，返回空数组
- 前端会自动留空位置

### 2. 付款方式 (`extractPayTypeMeituan`)

- 统一返回"全额预付"
- 所有 OTA 平台一致

### 3. 日期提取 (`extractDatesMeituan`)

- 采用标签定位：查找"入离日期"标签
- 解析格式：12-18 至 12-19 或 01-09 至 01-12
- 自动补全年份

### 4. 房型名称 (`extractRoomNameMeituan`)

- 采用标签定位：查找"房型名称"标签
- 取标签后面的值

### 5. 房间数量 (`extractRoomCountMeituan`)

- 采用标签定位：查找"间数"标签
- 解析格式：1 间 或 纯数字

### 6. 总价提取 (`extractTotalPriceMeituan`)

- 优先查找"底价总额"标签
- 备选：查找"预计结算金额"、"实付"、"应付"

## 🔧 需要添加的函数

### extractDailyPricesFromTableMeituan

这个函数需要从"底价构成"中提取每日价格。

**美团订单的底价构成格式：**

```
底价构成    ¥114.91 ¥287.30  2026-01-09（周五）不含早
            ¥125.12 ¥312.80  2026-01-10（周六）不含早
            ¥101.31 ¥253.30  2026-01-11（周日）不含早
```

**提取逻辑：**

1. 查找"底价构成"标签
2. 从标签后面的行中提取：
   - 第一个价格（实付价格，如 ¥114.91）
   - 日期（如 2026-01-09）
3. 返回日期-价格对数组

**函数实现：**

```javascript
/**
 * 从美团订单"底价构成"中提取每日价格
 * 格式：¥114.91 ¥287.30  2026-01-09（周五）不含早
 */
function extractDailyPricesFromTableMeituan(words) {
  const dailyPrices = []

  console.log('[美团] 开始从底价构成提取每日价格...')

  // 1. 查找"底价构成"标签的位置
  let tableStartIndex = -1
  for (let i = 0; i < words.length; i++) {
    const text = words[i].words.trim()
    if (text.includes('底价构成')) {
      tableStartIndex = i
      console.log('[美团] 找到底价构成标签:', text, '位置:', i)
      break
    }
  }

  // 如果没找到标签，返回空
  if (tableStartIndex === -1) {
    console.log('[美团] 未找到底价构成标签')
    return dailyPrices
  }

  // 2. 从标签后开始查找每日价格
  // 格式：¥114.91 ¥287.30  2026-01-09（周五）不含早
  // 或：¥94.51 ¥236.30  2025-12-18（周四）不含早

  for (let i = tableStartIndex + 1; i < words.length; i++) {
    const text = words[i].words.trim()

    // 匹配格式：¥价格1 ¥价格2  日期
    // 我们取第一个价格（实付价格）
    const priceAndDateMatch = text.match(
      /¥\s*(\d+(?:\.\d{1,2})?)\s+¥\s*\d+(?:\.\d{1,2})?\s+(\d{4})-(\d{1,2})-(\d{1,2})/
    )

    if (priceAndDateMatch) {
      const price = parseFloat(priceAndDateMatch[1])
      const year = priceAndDateMatch[2]
      const month = priceAndDateMatch[3]
      const day = priceAndDateMatch[4]

      if (price >= 50 && price <= 5000) {
        dailyPrices.push({
          year: year,
          month: month,
          day: day,
          price: price,
          confidence: 0.95,
          sourceText: text,
        })
        console.log(`[美团] 提取到每日价格: ${year}-${month}-${day} = ${price}`)
      }
    }

    // 如果遇到其他标签，停止查找
    if (
      text.includes('商家促销总额') ||
      text.includes('预计结算金额') ||
      text.includes('结算批次') ||
      text.includes('发票要求')
    ) {
      break
    }
  }

  console.log('[美团] 提取到每日价格数量:', dailyPrices.length)

  return dailyPrices
}
```

## 📋 修复步骤

1. **清理文件末尾的重复和乱码**

   - 删除重复的 `allocateDailyPricesMeituan` 函数
   - 删除乱码内容

2. **添加 `extractDailyPricesFromTableMeituan` 函数**

   - 在文件末尾添加上面的函数实现

3. **验证代码**
   - 运行语法检查
   - 确保没有重复定义

## 🎯 预期效果

修复后，美团 OCR 将能够：

1. 从"底价构成"中准确提取每日价格
2. 自动匹配日期和价格
3. 如果部分日期缺失，使用总价计算填充
4. 标记估算的价格，提醒用户核对

## 📝 测试建议

使用提供的两张美团订单截图测试：

1. 第一张：12-18 至 12-19 共 1 晚
2. 第二张：01-09 至 01-12 共 3 晚

验证：

- 日期提取是否正确
- 每日价格是否准确
- 总价是否匹配
- 房型名称是否正确
- 入住人姓名是否正确

---

**文档日期**：2025-12-18
**状态**：待修复
