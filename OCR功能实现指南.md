# OCR 功能实现指南

## 📊 当前状态

### ✅ 已完成

1. **前端界面** - 完整实现

   - Tab 切换（携程/美团）
   - 图片上传（3 种方式）
   - 图片预览和删除
   - 识别结果展示
   - 表单编辑

2. **图片上传功能** - 完整实现

   - ✅ Ctrl + V 粘贴
   - ✅ 读取剪贴板
   - ✅ 手动上传文件

3. **云函数代理** - 已创建
   - ✅ `ocr-manage-pc` 云函数（代理层）

### ❌ 待实现

1. **OCR 识别后端** - 未实现

   - ❌ `ocr-manage` 云函数（核心识别逻辑）
   - ❌ OCR 服务集成
   - ❌ 字段提取和解析

2. **订单创建** - 未实现
   - ❌ OCR 数据传递给 new-order
   - ❌ 自动填充订单表单

---

## 🎯 需要实现的功能

### 1. 创建 ocr-manage 云函数

**位置**: `uniCloud-aliyun/cloudfunctions/ocr-manage/`

**功能**:

- 接收图片 base64 数据
- 调用 OCR 服务识别文字
- 解析识别结果
- 提取订单字段
- 返回结构化数据

---

### 2. 集成 OCR 服务

#### 选项 A：百度 OCR（推荐）

**优点**:

- ✅ 免费额度充足（每天 500 次）
- ✅ 识别准确率高
- ✅ 支持多种场景
- ✅ 文档完善

**申请步骤**:

1. 注册百度智能云账号
2. 创建应用获取 API Key 和 Secret Key
3. 开通"通用文字识别"服务

**API 文档**: https://cloud.baidu.com/doc/OCR/index.html

---

#### 选项 B：阿里云 OCR

**优点**:

- ✅ 与 uniCloud 同一平台
- ✅ 识别准确率高
- ✅ 支持多种场景

**缺点**:

- ⚠️ 免费额度较少
- ⚠️ 价格较高

---

#### 选项 C：腾讯云 OCR

**优点**:

- ✅ 免费额度充足
- ✅ 识别准确率高

**缺点**:

- ⚠️ 需要额外配置

---

### 3. 实现识别逻辑

#### 3.1 云函数结构

```javascript
// uniCloud-aliyun/cloudfunctions/ocr-manage/index.js

'use strict'

const axios = require('axios')

exports.main = async (event, context) => {
  const { action, data } = event

  switch (action) {
    case 'recognize':
      return await recognizeImage(data)
    default:
      return { code: -1, message: '未知操作' }
  }
}

async function recognizeImage(data) {
  const { images, hotel_id } = data

  // 1. 调用 OCR 服务识别图片
  const ocrResults = await callBaiduOCR(images)

  // 2. 解析识别结果
  const extractedFields = parseOCRResults(ocrResults)

  // 3. 返回结构化数据
  return {
    code: 0,
    message: '识别成功',
    data: {
      extractedFields,
      rawResults: ocrResults,
    },
  }
}

// 调用百度 OCR API
async function callBaiduOCR(images) {
  const API_KEY = 'your_api_key'
  const SECRET_KEY = 'your_secret_key'

  // 获取 access_token
  const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${API_KEY}&client_secret=${SECRET_KEY}`
  const tokenRes = await axios.get(tokenUrl)
  const accessToken = tokenRes.data.access_token

  // 识别图片
  const results = []
  for (const image of images) {
    const ocrUrl = `https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${accessToken}`
    const res = await axios.post(
      ocrUrl,
      {
        image: image.replace(/^data:image\/\w+;base64,/, ''),
      },
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    )
    results.push(res.data)
  }

  return results
}

// 解析 OCR 结果
function parseOCRResults(ocrResults) {
  const fields = {
    tenant_name: [],
    phone_no: [],
    ord_from: [],
    ord_pay_type: [],
    room_name: [],
    check_in_date: [],
    check_out_date: [],
    daily_prices: [],
  }

  // 遍历识别结果，提取字段
  for (const result of ocrResults) {
    if (!result.words_result) continue

    const text = result.words_result.map((w) => w.words).join('\n')

    // 提取客人姓名（示例规则）
    const nameMatch = text.match(/姓名[：:]\s*([^\n]+)/)
    if (nameMatch) {
      fields.tenant_name.push({ value: nameMatch[1].trim() })
    }

    // 提取手机号
    const phoneMatch = text.match(/1[3-9]\d{9}/)
    if (phoneMatch) {
      fields.phone_no.push({ value: phoneMatch[0] })
    }

    // 提取订单来源
    if (text.includes('携程')) {
      fields.ord_from.push({ value: '携程' })
    }

    // ... 更多字段提取逻辑
  }

  return fields
}
```

---

#### 3.2 字段提取规则

**携程订单识别规则**:

| 字段     | 识别规则              | 示例        |
| -------- | --------------------- | ----------- |
| 客人姓名 | `姓名：xxx`           | 张三        |
| 联系电话 | `1[3-9]\d{9}`         | 13800138000 |
| 订单来源 | 包含"携程"            | 携程        |
| 付款方式 | `到店付款`/`在线支付` | 到店现付    |
| 房型名称 | `房型：xxx`           | 豪华大床房  |
| 入住日期 | `入住：yyyy-MM-dd`    | 2024-01-15  |
| 离店日期 | `离店：yyyy-MM-dd`    | 2024-01-16  |
| 每日价格 | `¥\d+`                | ¥299        |

---

### 4. 前端调用（已实现，待启用）

```javascript
// pages/fangtai/ocr-preview.vue

async startRecognize() {
  this.isLoading = true
  this.loadingText = '正在识别中...'

  try {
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
      const fields = result.data.extractedFields

      // 构造识别结果
      this.ocrResult = {
        tenant_name: fields.tenant_name?.[0]?.value || '',
        phone_no: fields.phone_no?.[0]?.value || '',
        ord_from: fields.ord_from?.[0]?.value || '',
        ord_pay_type: fields.ord_pay_type?.[0]?.value || '',
        rooms: [
          {
            room_name: fields.room_name?.[0]?.value || '',
            check_in_date: fields.check_in_date?.[0]?.value || '',
            check_out_date: fields.check_out_date?.[0]?.value || '',
            daily_prices: fields.daily_prices?.[0]?.value || {},
          },
        ],
      }

      uni.showToast({
        title: '识别成功',
        icon: 'success',
      })
    }
  } catch (e) {
    console.error('OCR识别失败:', e)
    uni.showToast({
      title: '识别失败',
      icon: 'none',
    })
  } finally {
    this.isLoading = false
  }
}
```

---

## 📝 实现步骤

### 第一步：申请 OCR 服务

1. 访问百度智能云：https://cloud.baidu.com/
2. 注册/登录账号
3. 进入"产品服务" → "人工智能" → "文字识别 OCR"
4. 创建应用
5. 获取 API Key 和 Secret Key

---

### 第二步：创建云函数

1. 在 HBuilderX 中右键 `uniCloud-aliyun/cloudfunctions`
2. 选择"新建云函数"
3. 命名为 `ocr-manage`
4. 复制上面的代码到 `index.js`
5. 安装依赖：
   ```bash
   npm install axios
   ```
6. 上传并运行云函数

---

### 第三步：配置 API 密钥

**方式 A：环境变量（推荐）**

在云函数配置中添加环境变量：

```
BAIDU_OCR_API_KEY=your_api_key
BAIDU_OCR_SECRET_KEY=your_secret_key
```

**方式 B：配置文件**

创建 `config.js`:

```javascript
module.exports = {
  baidu: {
    apiKey: 'your_api_key',
    secretKey: 'your_secret_key',
  },
}
```

---

### 第四步：测试识别功能

1. 上传携程订单截图
2. 点击"开始识别"
3. 查看控制台输出
4. 检查识别结果

---

### 第五步：优化识别规则

根据实际识别效果，调整字段提取规则：

```javascript
// 优化姓名提取
const namePatterns = [
  /姓名[：:]\s*([^\n]+)/,
  /入住人[：:]\s*([^\n]+)/,
  /联系人[：:]\s*([^\n]+)/,
]

for (const pattern of namePatterns) {
  const match = text.match(pattern)
  if (match) {
    fields.tenant_name.push({ value: match[1].trim() })
    break
  }
}
```

---

### 第六步：启用前端代码

在 `ocr-preview.vue` 中：

1. 删除临时提示代码
2. 取消注释识别代码
3. 测试完整流程

---

## 🔧 调试技巧

### 1. 查看原始 OCR 结果

```javascript
console.log('OCR 原始结果:', JSON.stringify(ocrResults, null, 2))
```

### 2. 测试字段提取

```javascript
const testText = `
姓名：张三
手机：13800138000
入住：2024-01-15
离店：2024-01-16
房型：豪华大床房
价格：¥299
`

const fields = parseOCRResults([{ words_result: [{ words: testText }] }])
console.log('提取字段:', fields)
```

### 3. 模拟识别结果

在前端临时使用模拟数据：

```javascript
// 模拟识别成功
this.ocrResult = {
  tenant_name: '张三',
  phone_no: '13800138000',
  ord_from: '携程',
  ord_pay_type: '到店现付',
  rooms: [
    {
      room_name: '豪华大床房',
      check_in_date: '2024-01-15',
      check_out_date: '2024-01-16',
      daily_prices: {
        '2024-01-15': 299,
      },
    },
  ],
}
```

---

## 💰 成本估算

### 百度 OCR

**免费额度**:

- 通用文字识别：500 次/天
- 高精度识别：50 次/天

**付费价格**:

- 通用文字识别：0.003 元/次
- 高精度识别：0.015 元/次

**月成本估算**（假设每天识别 100 次）:

- 免费额度内：0 元
- 超出部分：(100 - 500) × 0.003 × 30 = 0 元（未超出）

---

## 📚 参考资料

1. **百度 OCR 文档**: https://cloud.baidu.com/doc/OCR/index.html
2. **uniCloud 云函数**: https://uniapp.dcloud.net.cn/uniCloud/cf-functions.html
3. **正则表达式测试**: https://regex101.com/

---

## ✅ 验收标准

### 功能验收

- [ ] 能够识别携程订单截图
- [ ] 正确提取客人姓名
- [ ] 正确提取联系电话
- [ ] 正确提取入住/离店日期
- [ ] 正确提取房型名称
- [ ] 正确提取每日价格
- [ ] 识别结果可编辑
- [ ] 能够创建订单

### 性能验收

- [ ] 单张图片识别时间 < 3 秒
- [ ] 支持批量识别（最多 5 张）
- [ ] 识别准确率 > 90%

### 用户体验验收

- [ ] 上传图片流畅
- [ ] 识别过程有加载提示
- [ ] 识别失败有错误提示
- [ ] 识别结果展示清晰

---

## 🎉 总结

**当前状态**:

- ✅ 前端界面完整
- ✅ 图片上传功能完整
- ❌ OCR 识别后端待实现

**下一步**:

1. 申请百度 OCR 服务
2. 创建 `ocr-manage` 云函数
3. 实现字段提取逻辑
4. 测试和优化

**预计工作量**: 2-3 天

需要我帮你创建 `ocr-manage` 云函数的完整代码吗？
