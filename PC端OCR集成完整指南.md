# PC 端 OCR 集成完整指南

## 概述

本文档详细说明如何在 PC 端调用阿里云 OCR 和百度 OCR 服务。移动端使用 uniCloud 云函数统一管理 OCR 账号和调用，PC 端可以参考相同的架构和调用方式。

---

## 一、系统架构

### 1.1 账号池管理

系统使用**账号池**机制，支持多个 OCR 账号自动轮换：

- 支持百度 OCR 和阿里云 OCR
- 自动选择可用账号（根据优先级和配额）
- 自动统计使用量，防止超限
- 支持每日限额和每月限额

### 1.2 数据库表结构

需要两个数据库表：

#### `ocr_accounts` - OCR 账号表

```json
{
  "_id": "账号ID",
  "provider": "baidu 或 aliyun",
  "account_name": "账号名称",
  "api_key": "API Key",
  "secret_key": "Secret Key",
  "region": "cn-hangzhou (仅阿里云)",
  "daily_limit": 500,
  "monthly_limit": 0,
  "status": "active 或 disabled",
  "priority": 1,
  "hotel_id": "酒店ID（可选）",
  "notes": "备注",
  "create_date": 1234567890
}
```

#### `ocr_usage_stats` - 使用统计表

```json
{
  "_id": "统计ID",
  "account_id": "账号ID",
  "provider": "baidu 或 aliyun",
  "date": "2024-12-15",
  "month": "2024-12",
  "daily_count": 10,
  "monthly_count": 100,
  "success_count": 9,
  "fail_count": 1,
  "last_call_time": 1234567890,
  "create_date": 1234567890
}
```

---

## 二、百度 OCR 调用方式

### 2.1 获取 Access Token

```javascript
async function getBaiduAccessToken(apiKey, secretKey) {
  const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`

  const response = await fetch(url, {
    method: 'POST',
  })

  const data = await response.json()

  if (!data.access_token) {
    throw new Error('获取百度OCR access_token失败')
  }

  return data.access_token
}
```

### 2.2 调用 OCR 识别

```javascript
async function recognizeBaiduImage(accessToken, imageBase64) {
  // 移除base64前缀
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '')

  // 使用高精度版本（返回位置信息）
  const url = `https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic?access_token=${accessToken}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      image: base64Data,
      detect_direction: 'true',
      paragraph: 'true',
    }),
  })

  const data = await response.json()

  if (data.error_code) {
    throw new Error(data.error_msg || '百度OCR识别失败')
  }

  return data
}
```

### 2.3 处理返回结果

```javascript
function processBaiduResult(result) {
  const words = []

  if (result.words_result && Array.isArray(result.words_result)) {
    result.words_result.forEach((item) => {
      if (item.words && item.words.trim()) {
        words.push({
          words: item.words.trim(),
          location: item.location || null, // 位置信息：{ top, left, width, height }
        })
      }
    })
  }

  return words
}
```

### 2.4 QPS 限制

**重要：百度 OCR 有 QPS 限制**

- 免费版：2 次/秒
- 建议：每次调用后延迟 3 秒

```javascript
async function callBaiduOCRWithDelay(account, images) {
  const results = []

  for (let i = 0; i < images.length; i++) {
    if (i > 0) {
      await sleep(3000) // 延迟3秒
    }

    const accessToken = await getBaiduAccessToken(
      account.api_key,
      account.secret_key
    )
    const result = await recognizeBaiduImage(accessToken, images[i])
    const words = processBaiduResult(result)

    results.push({
      imageIndex: i,
      words: words,
      success: true,
    })
  }

  return results
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
```

---

## 三、阿里云 OCR 调用方式

### 3.1 生成签名

阿里云使用 RPC 签名方式：

```javascript
const crypto = require('crypto')

function generateRPCSignature(params, secretKey) {
  // 1. 按参数名排序
  const sortedKeys = Object.keys(params).sort()

  // 2. 构建规范化查询字符串
  const canonicalizedQueryString = sortedKeys
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
    )
    .join('&')

  // 3. 构建待签名字符串
  const stringToSign = `POST&${encodeURIComponent('/')}&${encodeURIComponent(
    canonicalizedQueryString
  )}`

  // 4. 计算HMAC-SHA1签名
  const hmac = crypto.createHmac('sha1', secretKey + '&')
  hmac.update(stringToSign)

  return hmac.digest('base64')
}
```

### 3.2 调用 OCR 识别

```javascript
async function recognizeAliyunImage(account, imageBase64) {
  // 移除base64前缀
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '')

  // 构建请求参数
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  const nonce = Math.random().toString(36).substring(2, 15)

  const urlParams = {
    Format: 'JSON',
    Version: '2021-07-07',
    AccessKeyId: account.api_key,
    SignatureMethod: 'HMAC-SHA1',
    Timestamp: timestamp,
    SignatureVersion: '1.0',
    SignatureNonce: nonce,
    Action: 'RecognizeGeneral',
  }

  // 生成签名
  const signature = generateRPCSignature(urlParams, account.secret_key)
  urlParams.Signature = signature

  // 构建URL
  const queryString = Object.keys(urlParams)
    .map(
      (key) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(urlParams[key])}`
    )
    .join('&')

  const endpoint = `ocr-api.${account.region}.aliyuncs.com`
  const url = `https://${endpoint}/?${queryString}`

  // 将base64转为Buffer
  const imageBuffer = Buffer.from(base64Data, 'base64')

  // 发送请求
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
    },
    body: imageBuffer,
  })

  const data = await response.json()

  if (data.Code) {
    throw new Error(data.Message || '阿里云OCR识别失败')
  }

  return data
}
```

### 3.3 处理返回结果

```javascript
function processAliyunResult(result) {
  const words = []

  // 解析Data字段（可能是字符串）
  let ocrData =
    typeof result.Data === 'string' ? JSON.parse(result.Data) : result.Data

  if (ocrData.prism_wordsInfo && Array.isArray(ocrData.prism_wordsInfo)) {
    ocrData.prism_wordsInfo.forEach((item) => {
      if (item.word && item.word.trim()) {
        words.push({
          words: item.word.trim(),
          location: item.pos || null, // 位置信息：[{x, y}, {x, y}, {x, y}, {x, y}]
        })
      }
    })
  }

  return words
}
```

### 3.4 QPS 限制

**阿里云 OCR QPS 限制**

- 免费版：5 次/秒
- 建议：每次调用后延迟 1 秒

```javascript
async function callAliyunOCRWithDelay(account, images) {
  const results = []

  for (let i = 0; i < images.length; i++) {
    if (i > 0) {
      await sleep(1000) // 延迟1秒
    }

    const result = await recognizeAliyunImage(account, images[i])
    const words = processAliyunResult(result)

    results.push({
      imageIndex: i,
      words: words,
      success: true,
    })
  }

  return results
}
```

---

## 四、完整调用流程

### 4.1 选择最优账号

```javascript
async function selectBestAccount(hotelId) {
  const today = new Date().toISOString().split('T')[0]

  // 1. 查询可用账号（按优先级排序）
  const accounts = await db
    .collection('ocr_accounts')
    .where({ status: 'active' })
    .orderBy('priority', 'asc')
    .get()

  if (!accounts.data || accounts.data.length === 0) {
    throw new Error('暂无可用的OCR账号')
  }

  // 2. 查询今日使用统计
  const stats = await db
    .collection('ocr_usage_stats')
    .where({ date: today })
    .get()

  const statsMap = {}
  stats.data.forEach((stat) => {
    statsMap[stat.account_id] = stat
  })

  // 3. 选择第一个未超限的账号
  for (const account of accounts.data) {
    const stat = statsMap[account._id]
    const dailyUsed = stat ? stat.daily_count : 0
    const monthlyUsed = stat ? stat.monthly_count : 0

    // 检查每日限额
    if (account.daily_limit > 0 && dailyUsed >= account.daily_limit) {
      console.log(`账号 ${account.account_name} 每日限额已用完`)
      continue
    }

    // 检查每月限额
    if (account.monthly_limit > 0 && monthlyUsed >= account.monthly_limit) {
      console.log(`账号 ${account.account_name} 每月限额已用完`)
      continue
    }

    return account
  }

  throw new Error('所有账号均已超限')
}
```

### 4.2 更新使用统计

```javascript
async function updateUsageStats(accountId, provider, successCount, failCount) {
  const today = new Date().toISOString().split('T')[0]
  const thisMonth = today.substring(0, 7)

  // 查询今日统计
  const stat = await db
    .collection('ocr_usage_stats')
    .where({ account_id: accountId, date: today })
    .get()

  if (stat.data.length > 0) {
    // 更新
    await db
      .collection('ocr_usage_stats')
      .doc(stat.data[0]._id)
      .update({
        daily_count: db.command.inc(successCount + failCount),
        monthly_count: db.command.inc(successCount + failCount),
        success_count: db.command.inc(successCount),
        fail_count: db.command.inc(failCount),
        last_call_time: Date.now(),
      })
  } else {
    // 新增
    await db.collection('ocr_usage_stats').add({
      account_id: accountId,
      provider: provider,
      date: today,
      month: thisMonth,
      daily_count: successCount + failCount,
      monthly_count: successCount + failCount,
      success_count: successCount,
      fail_count: failCount,
      last_call_time: Date.now(),
      create_date: Date.now(),
    })
  }
}
```

### 4.3 完整识别流程

```javascript
async function recognizeImages(images, hotelId) {
  // 1. 选择最优账号
  const account = await selectBestAccount(hotelId)
  console.log(`选择账号: ${account.account_name} (${account.provider})`)

  // 2. 调用OCR服务
  let ocrResults = []
  let successCount = 0
  let failCount = 0

  try {
    if (account.provider === 'baidu') {
      const result = await callBaiduOCRWithDelay(account, images)
      ocrResults = result
      successCount = result.filter((r) => r.success).length
      failCount = result.filter((r) => !r.success).length
    } else if (account.provider === 'aliyun') {
      const result = await callAliyunOCRWithDelay(account, images)
      ocrResults = result
      successCount = result.filter((r) => r.success).length
      failCount = result.filter((r) => !r.success).length
    }
  } catch (error) {
    // 记录失败统计
    await updateUsageStats(account._id, account.provider, 0, images.length)
    throw error
  }

  // 3. 更新使用统计
  await updateUsageStats(account._id, account.provider, successCount, failCount)

  // 4. 返回结果
  return {
    ocrResults,
    usedAccount: {
      provider: account.provider,
      name: account.account_name,
    },
    stats: {
      total: images.length,
      success: successCount,
      fail: failCount,
    },
  }
}
```

---

## 五、错误处理

### 5.1 常见错误

#### 百度 OCR 错误码

| 错误码 | 说明              | 解决方案               |
| ------ | ----------------- | ---------------------- |
| 110    | Access Token 失效 | 重新获取 Token         |
| 216015 | 模块关闭          | 检查控制台是否开通服务 |
| 216100 | 非法参数          | 检查图片格式和大小     |
| 216201 | 图片中无文字      | 提示用户重新拍照       |
| 18     | QPS 超限          | 增加延迟时间           |

#### 阿里云 OCR 错误码

| 错误码                      | 说明             | 解决方案     |
| --------------------------- | ---------------- | ------------ |
| InvalidAccessKeyId.NotFound | AccessKey 不存在 | 检查配置     |
| SignatureDoesNotMatch       | 签名错误         | 检查签名算法 |
| Throttling.User             | 流控限制         | 增加延迟时间 |
| InvalidImage                | 图片格式错误     | 检查图片格式 |

### 5.2 错误处理示例

```javascript
async function recognizeWithRetry(images, hotelId, maxRetries = 2) {
  let lastError = null

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await recognizeImages(images, hotelId)
    } catch (error) {
      lastError = error
      console.error(`识别失败（第${i + 1}次尝试）:`, error.message)

      // 如果是QPS限制，等待更长时间
      if (
        error.message.includes('QPS') ||
        error.message.includes('Throttling')
      ) {
        await sleep(5000)
      } else {
        await sleep(1000)
      }
    }
  }

  throw lastError
}
```

---

## 六、PC 端集成建议

### 6.1 使用云函数（推荐）

**优点：**

- 统一管理账号和配额
- 自动选择最优账号
- 无需在 PC 端暴露密钥
- 便于维护和升级

**调用方式：**

```javascript
// PC端调用云函数
const result = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'recognize',
    data: {
      images: [base64Image1, base64Image2],
      hotel_id: 'xxx',
    },
  },
})
```

### 6.2 直接调用（备选）

如果 PC 端无法使用 uniCloud，可以参考本文档直接调用 OCR API。

**注意事项：**

1. 需要在 PC 端实现账号池管理
2. 需要安全存储 API 密钥
3. 需要实现使用统计和限额控制
4. 需要处理跨域问题（如果是 Web 应用）

---

## 七、测试方法

### 7.1 测试账号是否可用

```javascript
// 测试百度OCR
async function testBaiduAccount(apiKey, secretKey) {
  try {
    const accessToken = await getBaiduAccessToken(apiKey, secretKey)
    console.log(
      '✅ 百度OCR账号可用，Access Token:',
      accessToken.substring(0, 20) + '...'
    )
    return true
  } catch (error) {
    console.error('❌ 百度OCR账号不可用:', error.message)
    return false
  }
}

// 测试阿里云OCR
async function testAliyunAccount(apiKey, secretKey, region) {
  try {
    // 使用一个测试图片
    const testImage =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

    const account = { api_key: apiKey, secret_key: secretKey, region: region }
    const result = await recognizeAliyunImage(account, testImage)

    console.log('✅ 阿里云OCR账号可用')
    return true
  } catch (error) {
    console.error('❌ 阿里云OCR账号不可用:', error.message)
    return false
  }
}
```

### 7.2 测试完整流程

```javascript
async function testOCRFlow() {
  // 1. 准备测试图片
  const testImages = [
    'data:image/png;base64,...', // 替换为实际的base64图片
  ]

  // 2. 调用识别
  try {
    const result = await recognizeImages(testImages, 'test_hotel_id')
    console.log('✅ 识别成功:', result)
  } catch (error) {
    console.error('❌ 识别失败:', error.message)
  }
}
```

---

## 八、常见问题

### Q1: 为什么提示"暂无可用的 OCR 账号"？

**原因：**

- 数据库中没有添加 OCR 账号
- 所有账号状态为 disabled
- 所有账号已超限

**解决方案：**

1. 检查数据库 `ocr_accounts` 表是否有数据
2. 检查账号状态是否为 `active`
3. 检查今日使用量是否超限

### Q2: 百度 OCR 报错"QPS 超限"？

**原因：**

- 调用频率过快（超过 2 次/秒）

**解决方案：**

- 增加延迟时间（建议 3 秒）
- 添加更多百度账号

### Q3: 阿里云 OCR 报错"签名错误"？

**原因：**

- AccessKey 或 SecretKey 错误
- 签名算法实现有误
- 时间戳格式不正确

**解决方案：**

- 检查密钥是否正确
- 参考本文档的签名算法
- 确保时间戳格式为 ISO 8601

### Q4: 如何添加新的 OCR 账号？

**方法 1：通过云函数**

```javascript
await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'account',
    method: 'add',
    data: {
      provider: 'baidu', // 或 'aliyun'
      account_name: '百度账号1',
      api_key: 'your_api_key',
      secret_key: 'your_secret_key',
      daily_limit: 500,
      priority: 1,
    },
  },
})
```

**方法 2：直接插入数据库**
在 uniCloud 控制台的数据库管理中，向 `ocr_accounts` 表添加记录。

---

## 九、性能优化建议

1. **批量处理**：一次识别多张图片，减少网络开销
2. **缓存 Token**：百度 Access Token 有效期 30 天，可以缓存
3. **并发控制**：注意 QPS 限制，避免并发调用
4. **错误重试**：网络错误时自动重试
5. **账号轮换**：配置多个账号，自动轮换使用

---

## 十、联系支持

如有问题，请联系技术支持或查看：

- 百度 OCR 文档：https://ai.baidu.com/ai-doc/OCR/
- 阿里云 OCR 文档：https://help.aliyun.com/document_detail/442275.html
