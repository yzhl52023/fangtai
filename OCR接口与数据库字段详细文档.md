# OCR 接口与数据库字段详细文档

> 本文档详细说明移动端 OCR 系统的接口调用方式、数据库表结构和字段定义，供 PC 端开发参考。

---

## 📋 目录

1. [系统概述](#系统概述)
2. [云函数接口](#云函数接口)
3. [数据库表结构](#数据库表结构)
4. [OCR 识别字段说明](#ocr-识别字段说明)
5. [模板系统说明](#模板系统说明)
6. [调用示例](#调用示例)

---

## 系统概述

### 架构说明

移动端 OCR 系统基于 uniCloud 云函数实现，主要包含以下组件：

- **云函数**: `uniCloud-aliyun/cloudfunctions/ocr-manage/index.js`
- **数据库表**:
  - `ocr_accounts` - OCR 账号管理
  - `ocr_usage_stats` - 使用统计
  - `ocr_templates` - 识别模板
  - `ocr_template_usage` - 模板使用记录

### 支持的 OCR 服务商

- **百度 OCR**: 高精度版本，QPS 限制 2 次/秒，免费额度 500 次/天
- **阿里云 OCR**: 通用文字识别，QPS 限制 5 次/秒，免费额度 500 次/月

---

## 云函数接口

### 接口地址

```javascript
uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'recognize',  // 操作类型
    data: { ... }         // 具体参数
  }
})
```

### 1. 图片识别接口 (recognize)

#### 请求参数

```javascript
{
  action: 'recognize',
  data: {
    images: [          // 必填，图片数组（Base64格式）
      'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
      'data:image/png;base64,iVBORw0KGgoAAAANS...'
    ],
```

    hotel_id: 'hotel_001',  // 可选，酒店ID
    template_id: 'tpl_001'  // 可选，指定使用的模板ID

}
}

````

#### 响应数据

```javascript
{
  code: 0,              // 0=成功，-1=失败
  message: '识别成功',
  data: {
    // OCR 原始结果
    ocrResults: [
      {
        imageIndex: 0,
        imageId: 'img_0_1702345678901',
        words: [
          { words: '张三', location: {...} },
          { words: '13812345678', location: {...} }
        ],
        wordsCount: 15,
        success: true
      }
    ],

    // 提取的订单字段
    extractedFields: {
      tenant_name: [{ value: '张三', confidence: 0.95, imageId: '...', imageIndex: 0 }],
      phone_no: [{ value: '13812345678', confidence: 0.95, imageId: '...', imageIndex: 0 }],
      ord_from: [{ value: '携程', confidence: 0.98, imageId: '...', imageIndex: 0 }],
      ord_pay_type: [{ value: '全额预付', confidence: 0.85, imageId: '...', imageIndex: 0 }],
      check_in_date: [{ value: '2024-12-15', confidence: 0.95, imageId: '...', imageIndex: 0 }],
      check_out_date: [{ value: '2024-12-17', confidence: 0.95, imageId: '...', imageIndex: 0 }],
      room_name: [{ value: '豪华大床房', confidence: 0.95, imageId: '...', imageIndex: 0 }],
      room_count: [{ value: 1, confidence: 0.95, imageId: '...', imageIndex: 0 }],
      daily_prices: [{
        value: {
          '2024-12-15': 299,
          '2024-12-16': 299
        },
        confidence: 0.95,
        imageId: '',
        imageIndex: 0
      }],
      price_candidates: [  // 所有价格候选项
        { price: 299, confidence: 0.95, imageIndex: 0, sourceText: '折后底价 299', priceType: '折后底价' },
        { price: 350, confidence: 0.3, imageIndex: 0, sourceText: '折前底价 350', priceType: '折前底价' }
      ],
      total_price: [{ value: 598, confidence: 0.9, imageId: '...', imageIndex: 0 }]
    },
````

    // 模板匹配结果（如果使用了模板）
    templateMatchedFields: {
      tenant_name: { value: '张三', confidence: 0.98 },
      phone_no: { value: '13812345678', confidence: 0.95 }
    },
    templateMatchScore: 0.85,  // 模板匹配度 (0-1)
    templateWarning: null,     // 模板警告信息

    // 自动选择的每日价格（基于模板偏好）
    dailyPricesAuto: {
      '2024-12-15': 299,
      '2024-12-16': 299
    },

    // 其他信息
    autoMatchedTemplate: true,  // 是否自动匹配的模板
    ordFrom: '携程',            // 订单来源
    timestamp: 1702345678901,
    stats: {
      total: 2,    // 总图片数
      success: 2,  // 成功数
      fail: 0      // 失败数
    },
    usedAccount: {
      provider: 'baidu',
      name: '百度主账号'
    },
    usedTemplate: {
      template_id: 'tpl_携程_001',
      template_name: '携程模板'
    }

}
}

````

---

### 2. 账号管理接口 (account)

#### 2.1 查询账号列表

```javascript
{
  action: 'account',
  method: 'list',
  data: {
    hotel_id: 'hotel_001'  // 可选
  }
}
````

#### 2.2 添加账号

```javascript
{
  action: 'account',
  method: 'add',
  data: {
    provider: 'baidu',           // 必填，'baidu' 或 'aliyun'
    account_name: '百度主账号',   // 必填
    api_key: 'YOUR_API_KEY',     // 必填
    secret_key: 'YOUR_SECRET',   // 必填
    region: 'cn-hangzhou',       // 阿里云专用，默认 'cn-hangzhou'
    daily_limit: 500,            // 每日限额，默认 500
    monthly_limit: 0,            // 每月限额（阿里云），默认 0
    priority: 1,                 // 优先级，数字越小越优先，默认 10
    hotel_id: '',                // 酒店ID，空=全局账号
    notes: '备注说明'
  }
}
```

#### 2.3 更新账号

```javascript
{
  action: 'account',
  method: 'update',
  data: {
    id: 'account_id',      // 必填，账号_id
    status: 'disabled',    // 可选，'active' | 'disabled' | 'expired'
    priority: 5,           // 可选
    daily_limit: 1000      // 可选
  }
}
```

#### 2.4 删除账号

```javascript
{
  action: 'account',
  method: 'delete',
  data: {
    id: 'account_id'  // 必填
  }
}
```

---

### 3. 统计查询接口 (stats)

```javascript
{
  action: 'stats',
  data: {
    account_id: 'account_id',  // 可选，指定账号
    start_date: '2024-12-01',  // 可选，开始日期
    end_date: '2024-12-31'     // 可选，结束日期
  }
}
```

#### 响应数据

```javascript
{
  code: 0,
  message: '查询成功',
  data: [
    {
      account_id: 'account_id',
      provider: 'baidu',
      date: '2024-12-15',
      month: '2024-12',
      daily_count: 50,
      monthly_count: 500,
      success_count: 48,
      fail_count: 2,
      last_call_time: 1702345678901
    }
  ]
}
```

---

### 4. 模板管理接口 (template)

#### 4.1 查询模板列表

```javascript
{
  action: 'template',
  method: 'list',
  data: {
    hotel_id: 'hotel_001'  // 必填
  }
}
```

#### 4.2 保存新模板

```javascript
{
  action: 'template',
  method: 'save',
  data: {
    hotel_id: 'hotel_001',
    template_name: '携程模板',
    template_rules: {
      tenant_name: {
        position_index: 2,
        prev_keywords: ['客人姓名'],
        next_keywords: ['联系号码'],
        text_pattern: 'chinese_2_4',
        confidence_weight: 1.0
      },
      // ... 其他字段规则
    },
    initial_accuracy: 1.0,
    remark: '备注'
  }
}
```

---

## 数据库表结构

### 1. ocr_accounts - OCR 账号表

存储 OCR 服务商账号信息，支持多账号自动切换。

| 字段名        | 类型      | 必填 | 说明                                            |
| ------------- | --------- | ---- | ----------------------------------------------- | ---------- | --------- |
| \_id          | string    | 是   | 系统自动生成的 ID                               |
| provider      | string    | 是   | 服务商：'baidu' 或 'aliyun'                     |
| account_name  | string    | 否   | 账号名称（便于识别）                            |
| api_key       | string    | 是   | 百度的 API_KEY 或 阿里云的 ACCESS_KEY_ID        |
| secret_key    | string    | 是   | 百度的 SECRET_KEY 或 阿里云的 ACCESS_KEY_SECRET |
| region        | string    | 否   | 阿里云区域，默认 'cn-hangzhou'                  |
| daily_limit   | int       | 否   | 每日限额，默认 500                              |
| monthly_limit | int       | 否   | 每月限额（阿里云），默认 0                      |
| status        | string    | 是   | 状态：'active'                                  | 'disabled' | 'expired' |
| priority      | int       | 否   | 优先级，数字越小越优先，默认 10                 |
| hotel_id      | string    | 否   | 酒店 ID，空=全局账号                            |
| notes         | string    | 否   | 备注说明                                        |
| create_date   | timestamp | 是   | 创建时间                                        |
| update_date   | timestamp | 否   | 更新时间                                        |

**索引建议**:

```javascript
db.collection('ocr_accounts').createIndex({ status: 1, priority: 1 })
```

---

### 2. ocr_usage_stats - 使用统计表

记录每个账号的每日使用情况。

| 字段名         | 类型      | 必填 | 说明                   |
| -------------- | --------- | ---- | ---------------------- |
| \_id           | string    | 是   | 系统自动生成的 ID      |
| account_id     | string    | 是   | 关联 ocr_accounts.\_id |
| provider       | string    | 否   | 服务商（冗余字段）     |
| date           | string    | 是   | 日期，格式：YYYY-MM-DD |
| month          | string    | 否   | 月份，格式：YYYY-MM    |
| daily_count    | int       | 否   | 当日调用次数，默认 0   |
| monthly_count  | int       | 否   | 当月调用次数，默认 0   |
| success_count  | int       | 否   | 成功次数，默认 0       |
| fail_count     | int       | 否   | 失败次数，默认 0       |
| last_call_time | timestamp | 否   | 最后调用时间           |
| create_date    | timestamp | 是   | 创建时间               |
| update_date    | timestamp | 否   | 更新时间               |

**索引建议**:

```javascript
db.collection('ocr_usage_stats').createIndex({ account_id: 1, date: 1 })
```

---

### 3. ocr_templates - OCR 识别模板表

存储不同订单来源的识别规则模板，用于提高识别准确率。

| 字段名          | 类型      | 必填 | 说明                               |
| --------------- | --------- | ---- | ---------------------------------- |
| \_id            | string    | 是   | 系统自动生成的 ID                  |
| template_id     | string    | 是   | 模板 ID                            |
| hotel_id        | string    | 是   | 酒店 ID                            |
| template_name   | string    | 是   | 模板名称（如：携程模板、美团模板） |
| template_rules  | object    | 否   | 模板规则 JSON 对象（详见下方）     |
| usage_count     | int       | 否   | 使用次数，默认 0                   |
| total_accuracy  | double    | 否   | 累计准确率 (0-1)，默认 0           |
| last_used_time  | timestamp | 否   | 最后使用时间                       |
| create_time     | timestamp | 是   | 创建时间                           |
| update_time     | timestamp | 否   | 更新时间                           |
| is_recommended  | bool      | 否   | 是否为推荐模板，默认 false         |
| source_hotel_id | string    | 否   | 源酒店 ID（推荐模板）              |
| remark          | string    | 否   | 备注说明                           |

#### template_rules 结构说明

```javascript
{
  tenant_name: {           // 客人姓名规则
    position_index: 2,     // 在OCR结果中的相对位置索引
    prev_keywords: ['客人姓名', '姓名'],  // 前置关键词列表
    next_keywords: ['联系号码'],          // 后置关键词列表
    text_pattern: 'chinese_2_4',         // 文本特征模式
    confidence_weight: 1.0               // 置信度权重 (0-1)
  },
  phone_no: {              // 手机号规则
    position_index: 3,
    prev_keywords: ['联系号码', '手机'],
    next_keywords: [],
    text_pattern: 'phone_11',
    confidence_weight: 1.0
  },
  ord_from: {              // 订单来源规则
    position_index: 5,
    prev_keywords: ['订单来源', '下单网站'],
    next_keywords: [],
    text_pattern: 'platform_name',
    confidence_weight: 1.0
  },
  ord_pay_type: {          // 付款方式规则
    position_index: 6,
    prev_keywords: ['付款方式'],
    next_keywords: [],
    text_pattern: 'payment_type',
    confidence_weight: 1.0
  },
  room_name: {             // 客房名称规则
    position_index: 1,
    prev_keywords: ['预订客房', '房型'],
    next_keywords: [],
    text_pattern: 'room_name',
    confidence_weight: 1.0
  },
  check_in_date: {         // 入住日期规则
    position_index: 7,
    prev_keywords: ['入住日期', '入住'],
    next_keywords: [],
    text_pattern: 'date_format',
    confidence_weight: 1.0
  },
  check_out_date: {        // 离店日期规则
    position_index: 8,
    prev_keywords: ['离店日期', '离店'],
    next_keywords: [],
    text_pattern: 'date_format',
    confidence_weight: 1.0
  },
  daily_prices: {          // 每日价格规则
    position_index: 10,
    prev_keywords: ['折后底价', '价格'],
    next_keywords: [],
    text_pattern: 'price_format',
    confidence_weight: 1.0,
    price_preference: {    // 价格偏好（日期锚定）
      anchor_keyword: '折后底价',
      prefer_after_keyword: true
    }
  }
}
```

**text_pattern 可选值**:

- `chinese_2_4`: 2-4 个中文字符
- `phone_11`: 11 位手机号
- `date_format`: 日期格式
- `price_format`: 价格格式
- `platform_name`: 平台名称
- `payment_type`: 付款方式
- `room_name`: 客房名称

---

### 4. ocr_template_usage - 模板使用记录表

记录每次使用模板的情况，用于统计模板准确率。

| 字段名             | 类型      | 必填 | 说明                                 |
| ------------------ | --------- | ---- | ------------------------------------ |
| \_id               | string    | 是   | 系统自动生成的 ID                    |
| usage_id           | string    | 是   | 使用记录 ID                          |
| template_id        | string    | 是   | 模板 ID                              |
| hotel_id           | string    | 是   | 酒店 ID                              |
| use_time           | timestamp | 是   | 使用时间                             |
| accuracy           | double    | 否   | 本次准确率 (未修改字段数 / 总字段数) |
| total_fields       | int       | 否   | 总字段数                             |
| unmodified_fields  | int       | 否   | 未修改的字段数                       |
| modified_fields    | array     | 否   | 被修改的字段名称列表                 |
| match_score        | double    | 否   | 模板匹配度评分 (0-1)                 |
| ocr_result_summary | object    | 否   | OCR 识别结果摘要                     |

#### ocr_result_summary 结构

```javascript
{
  total_words: 25,      // 识别到的总文字块数
  image_count: 2        // 图片数量
}
```

---

## OCR 识别字段说明

### 提取的字段列表

| 字段名           | 类型  | 说明                   | 示例                                                 |
| ---------------- | ----- | ---------------------- | ---------------------------------------------------- |
| tenant_name      | array | 客人姓名               | `[{ value: '张三', confidence: 0.95 }]`              |
| phone_no         | array | 联系号码（支持虚拟号） | `[{ value: '13812345678', confidence: 0.95 }]`       |
| ord_from         | array | 订单来源               | `[{ value: '携程', confidence: 0.98 }]`              |
| ord_pay_type     | array | 付款方式               | `[{ value: '全额预付', confidence: 0.85 }]`          |
| check_in_date    | array | 入住日期               | `[{ value: '2024-12-15', confidence: 0.95 }]`        |
| check_out_date   | array | 离店日期               | `[{ value: '2024-12-17', confidence: 0.95 }]`        |
| room_name        | array | 客房名称               | `[{ value: '豪华大床房', confidence: 0.95 }]`        |
| room_count       | array | 房间数量               | `[{ value: 1, confidence: 0.95 }]`                   |
| daily_prices     | array | 每日价格对象           | `[{ value: {'2024-12-15': 299}, confidence: 0.95 }]` |
| price_candidates | array | 价格候选列表           | 见下方详细说明                                       |
| total_price      | array | 总价                   | `[{ value: 598, confidence: 0.9 }]`                  |

### 字段值结构

每个字段的值都是数组，数组元素包含：

```javascript
{
  value: '具体值',           // 识别到的值
  confidence: 0.95,         // 置信度 (0-1)
  imageId: 'img_0_xxx',     // 来源图片ID
  imageIndex: 0             // 来源图片索引
}
```

### price_candidates 详细说明

价格候选列表包含所有识别到的价格，供用户选择：

```javascript
;[
  {
    price: 299, // 价格值
    confidence: 0.95, // 置信度
    imageIndex: 0, // 来源图片索引
    sourceText: '折后底价 299', // 原始文本
    priceType: '折后底价', // 价格类型
  },
  {
    price: 350,
    confidence: 0.3,
    imageIndex: 0,
    sourceText: '折前底价 350',
    priceType: '折前底价',
  },
]
```

**priceType 可选值**:

- `折后底价`: 最高置信度 (0.95)
- `折前底价`: 低置信度 (0.3)
- `带关键词`: 中等置信度 (0.8)
- `纯数字`: 较低置信度 (0.6)

---

## 模板系统说明

### 模板自动匹配机制

1. **首次识别**: 如果未指定 `template_id`，系统会根据识别到的 `ord_from`（订单来源）自动查找匹配的模板
2. **模板匹配**: 查找该酒店该订单来源的模板（如"携程模板"）
3. **智能应用**: 应用模板规则进行字段匹配，提高识别准确率
4. **匹配度评分**: 计算模板匹配度 (0-1)，低于 0.6 会提示用户检查

### 模板规则应用流程

```
1. 识别图片 → 获取 OCR 原始文字块
2. 提取订单来源 → 自动匹配模板
3. 应用模板规则 → 智能定位字段
4. 计算匹配度 → 返回结果
```

### 价格偏好（日期锚定）

模板可以记住用户对价格的选择偏好：

```javascript
{
  daily_prices: {
    price_preference: {
      anchor_keyword: '折后底价',      // 锚定关键词
      prefer_after_keyword: true       // 优先选择关键词后的价格
    }
  }
}
```

当模板包含价格偏好时，系统会：

1. 查找锚定关键词（如"折后底价"）
2. 根据偏好自动选择对应的价格
3. 生成 `dailyPricesAuto` 对象

---

## 调用示例

### 示例 1: 基本图片识别

```javascript
// 前端调用
const result = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'recognize',
    data: {
      images: ['data:image/jpeg;base64,/9j/4AAQSkZJRg...'],
      hotel_id: 'hotel_001',
    },
  },
})

if (result.result.code === 0) {
  const fields = result.result.data.extractedFields
  console.log('客人姓名:', fields.tenant_name[0]?.value)
  console.log('联系号码:', fields.phone_no[0]?.value)
  console.log('订单来源:', fields.ord_from[0]?.value)
  console.log('入住日期:', fields.check_in_date[0]?.value)
  console.log('离店日期:', fields.check_out_date[0]?.value)
  console.log('每日价格:', fields.daily_prices[0]?.value)
}
```

### 示例 2: 使用指定模板识别

```javascript
const result = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'recognize',
    data: {
      images: ['data:image/jpeg;base64,...'],
      hotel_id: 'hotel_001',
      template_id: 'tpl_携程_001', // 指定模板
    },
  },
})

if (result.result.code === 0) {
  const data = result.result.data

  // 模板匹配的字段（更准确）
  console.log('模板匹配字段:', data.templateMatchedFields)

  // 模板匹配度
  console.log('匹配度:', data.templateMatchScore)

  // 自动选择的价格
  console.log('自动价格:', data.dailyPricesAuto)
}
```

### 示例 3: 添加 OCR 账号

```javascript
const result = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'account',
    method: 'add',
    data: {
      provider: 'baidu',
      account_name: '百度主账号',
      api_key: 'YOUR_API_KEY',
      secret_key: 'YOUR_SECRET_KEY',
      daily_limit: 500,
      priority: 1,
      notes: '主要账号',
    },
  },
})

console.log('添加结果:', result.result)
```

### 示例 4: 查询使用统计

```javascript
const result = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'stats',
    data: {
      start_date: '2024-12-01',
      end_date: '2024-12-31',
    },
  },
})

if (result.result.code === 0) {
  const stats = result.result.data
  stats.forEach((stat) => {
    console.log(
      `${stat.date}: 成功${stat.success_count}次, 失败${stat.fail_count}次`
    )
  })
}
```

### 示例 5: 保存识别模板

```javascript
const result = await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'template',
    method: 'save',
    data: {
      hotel_id: 'hotel_001',
      template_name: '携程模板',
      template_rules: {
        tenant_name: {
          position_index: 2,
          prev_keywords: ['客人姓名'],
          next_keywords: ['联系号码'],
          text_pattern: 'chinese_2_4',
          confidence_weight: 1.0,
        },
        phone_no: {
          position_index: 3,
          prev_keywords: ['联系号码'],
          next_keywords: [],
          text_pattern: 'phone_11',
          confidence_weight: 1.0,
        },
        ord_from: {
          position_index: 5,
          prev_keywords: ['订单来源'],
          next_keywords: [],
          text_pattern: 'platform_name',
          confidence_weight: 1.0,
        },
        daily_prices: {
          position_index: 10,
          prev_keywords: ['折后底价'],
          next_keywords: [],
          text_pattern: 'price_format',
          confidence_weight: 1.0,
          price_preference: {
            anchor_keyword: '折后底价',
            prefer_after_keyword: true,
          },
        },
      },
      initial_accuracy: 1.0,
      remark: '携程订单识别模板',
    },
  },
})

console.log('保存结果:', result.result)
```

---

## 正则表达式规则

系统使用以下正则表达式进行字段识别：

### 姓名识别

```javascript
// 中文姓名（2-15个汉字，支持·分隔符）
const REGEX_CHINESE_NAME = /^[\u4e00-\u9fa5]{2,15}(·[\u4e00-\u9fa5]{2,})?$/

// 中英文混合姓名
const REGEX_MIXED_NAME = /^[\u4e00-\u9fa5a-zA-Z\s]{2,30}$/
```

### 手机号识别

```javascript
// 标准手机号（1开头11位）
const REGEX_PHONE = /^1[3-9]\d{9}$/

// 虚拟号码（0开头10-13位 + 分机号）
const virtualPhoneMatch = text.match(/0\d{10,13}[,，、]\s*\d+/)
```

### 日期识别

```javascript
// 单个日期
const REGEX_DATE = /^\d{4}[-\/年]\d{1,2}[-\/月]\d{1,2}[日]?$/

// 日期范围
const REGEX_DATE_RANGE =
  /(\d{4})[年\-\/](\d{1,2})[月\-\/](\d{1,2})[日]?\s*[至到\-~]\s*(\d{4})[年\-\/](\d{1,2})[月\-\/](\d{1,2})[日]?/
```

### 客房名称识别

```javascript
// 至少8个字符，包含房间关键词
const REGEX_ROOM_NAME =
  /^.*(房|床|套房|标准|豪华|经济|大床|双床|单人|双人|三人|家庭|亲子|蜜月|商务|行政|总统).{6,}$/
```

### 价格识别

```javascript
// 价格格式
const REGEX_PRICE = /[¥￥]\s*(\d+(?:\.\d{1,2})?)/

// 纯数字价格（50-5000元范围）
const pricePattern =
  /(?:底价|价格|[¥￥])\s*(\d+(?:\.\d{1,2})?)|^(\d+(?:\.\d{1,2})?)$/
```

---

## 订单来源关键词映射

系统支持以下订单来源的自动识别：

```javascript
const ORDER_SOURCE_KEYWORDS = {
  携程: '携程',
  ctrip: '携程',
  去哪儿: '去哪儿网',
  qunar: '去哪儿网',
  飞猪: '飞猪',
  fliggy: '飞猪',
  美团: '美团',
  meituan: '美团',
  艺龙: '艺龙',
  elong: '艺龙',
  同程: '同城',
  tongcheng: '同城',
  途家: '途家',
  tujia: '途家',
  大众点评: '大众点评',
  dianping: '大众点评',
  booking: 'booking',
  小猪: '小猪短租',
  智行: '智行',
}
```

## 付款方式关键词映射

```javascript
const PAYMENT_TYPE_KEYWORDS = {
  到店: '到店现付',
  现付: '到店现付',
  担保: '已担保',
  预付: '全额预付',
  全额: '全额预付',
  会员卡: '会员卡预付',
}
```

---

## 排除词列表

以下词语不会被识别为姓名：

```javascript
const NAME_EXCLUDE_WORDS = [
  '酒店',
  '房间',
  '订单',
  '客房',
  '预订',
  '入住',
  '离店',
  '预订客房',
  '已接单',
  '联系号码',
  '订单来源',
  '付款方式',
  '房间列表',
  '基本信息',
  '付款信息',
  '客人服务',
  '政策信息',
  '携程提示',
  '新订',
  '保留房',
  '酒店开票',
  '立即确认',
  '入住日期',
  '离店日期',
  '张大床',
  '价格包含',
  '成人',
  '智行',
  '取消',
  '取消订单',
  '确认并提交订单',
  '间夜明细',
  '折前底价',
  '节日错峰',
  '提前预订',
  '优惠会钻',
  '积分联盟',
  '积分发放',
  '国内部分',
  '酒店立减',
  '流量推广',
  '云梯',
  '折后底价',
  '餐食',
  '不含餐',
  '更多',
  '联系更多',
  '查看',
  '详情',
  '编辑',
  '删除',
  '修改',
  '确认',
  '提交',
  '保存',
  '返回',
  '关闭',
  '打开',
  '展开',
  '收起',
  '联系人',
  '客人姓名',
  '姓名',
]
```

---

## 智能合并策略

系统会自动合并相邻的文字块，提高识别准确率：

### 合并条件

1. **同一行**: Y 坐标差距小于高度的 50%
2. **间距小**: X 坐标间距小于平均宽度的 50%
3. **高度相近**: 高度差异小于 30%（模拟相同字体大小）
4. **类型匹配**: 相同类型的文字块优先合并

### 不合并的情况

- 独立类型字段（姓名、手机号、日期）
- 间距过大（超过平均宽度的 50%）
- 高度差异过大（超过 30%）

### 智能补全

系统会自动补全不完整的括号：

```
输入: "豪华大床房（中央空调" + "洗衣机）"
输出: "豪华大床房（中央空调洗衣机）"
```

---

## 日期自动选择策略

系统会自动从所有识别到的日期中选择入住和离店日期：

1. **合并所有日期**: 将 `check_in_date` 和 `check_out_date` 的所有候选合并
2. **排序**: 按日期从早到晚排序
3. **选择**: 最小值 = 入住日期，最大值 = 离店日期

```javascript
// 示例
识别到的日期: ['2024-12-15', '2024-12-17', '2024-12-16']
排序后: ['2024-12-15', '2024-12-16', '2024-12-17']
结果: (入住 = 2024 - 12 - 15), (离店 = 2024 - 12 - 17)
```

---

## 价格分配策略

系统根据入住和离店日期自动分配每日价格：

### 策略 1: 价格数量 >= 天数

取置信度最高的前 N 个价格，按顺序分配给每一天。

### 策略 2: 只有 1 个价格

假设每天价格相同，所有日期使用同一价格。

### 策略 3: 价格数量 < 天数

循环使用已识别的价格。

### 价格验证

系统会将每日价格总和与识别到的总价对比：

- 误差 < 1 元: 置信度 0.95
- 误差 < 5%: 置信度 0.85
- 误差 < 10%: 置信度 0.75
- 其他: 置信度 0.7

---

## 账号自动切换机制

系统支持多账号自动切换，避免超限：

### 选择逻辑

1. **查询可用账号**: 状态为 `active` 的账号
2. **按优先级排序**: `priority` 字段，数字越小越优先
3. **检查限额**:
   - 每日限额: `daily_count < daily_limit`
   - 每月限额: `monthly_count < monthly_limit`（阿里云）
4. **选择第一个未超限的账号**

### 使用统计更新

每次调用后自动更新：

- `daily_count`: 当日调用次数 +1
- `monthly_count`: 当月调用次数 +1
- `success_count`: 成功次数 +1（如果成功）
- `fail_count`: 失败次数 +1（如果失败）
- `last_call_time`: 最后调用时间

---

## QPS 限制处理

系统自动处理不同服务商的 QPS 限制：

### 百度 OCR

- **QPS 限制**: 2 次/秒
- **处理策略**: 每张图片间隔 3 秒（更安全）

```javascript
for (let i = 0; i < images.length; i++) {
  if (i > 0) {
    await sleep(3000) // 3秒间隔
  }
  // 识别图片...
}
```

### 阿里云 OCR

- **QPS 限制**: 5 次/秒
- **处理策略**: 每张图片间隔 1 秒

```javascript
for (let i = 0; i < images.length; i++) {
  if (i > 0) {
    await sleep(1000) // 1秒间隔
  }
  // 识别图片...
}
```

---

## 错误处理

### 常见错误码

| 错误码 | 说明     | 处理建议          |
| ------ | -------- | ----------------- |
| -1     | 通用错误 | 查看 message 字段 |
| 0      | 成功     | -                 |

### 错误响应格式

```javascript
{
  code: -1,
  message: '错误描述',
  error: '详细错误信息'
}
```

### 常见错误场景

1. **没有可用账号**

   ```javascript
   { code: -1, message: '暂无可用的OCR账号，请先添加账号' }
   ```

2. **图片数量超限**

   ```javascript
   { code: -1, message: '最多支持5张图片' }
   ```

3. **OCR 识别失败**

   ```javascript
   {
     code: -1,
     message: '百度OCR识别失败',
     error: 'error_msg from Baidu'
   }
   ```

4. **账号超限**
   - 系统会自动切换到下一个可用账号
   - 如果所有账号都超限，返回"暂无可用账号"

---

## 性能优化建议

### 1. 图片优化

- **格式**: 推荐 JPEG，压缩率更高
- **大小**: 建议 < 2MB，最大 4MB
- **分辨率**: 建议 1920x1080 以下
- **质量**: 清晰度足够即可，不需要过高

### 2. 批量识别

- **单次最多**: 5 张图片
- **建议**: 2-3 张为佳，识别更快
- **超过 5 张**: 分批调用

### 3. 模板使用

- **首次识别**: 可能较慢（需要提取规则）
- **使用模板**: 识别更快更准确
- **建议**: 为常用订单来源创建模板

### 4. 缓存策略

- **账号列表**: 可缓存 5 分钟
- **模板列表**: 可缓存 10 分钟
- **识别结果**: 不建议缓存（每次都不同）

---

## 数据库索引建议

```javascript
// ocr_accounts 表
db.collection('ocr_accounts').createIndex({
  status: 1,
  priority: 1,
})

// ocr_usage_stats 表
db.collection('ocr_usage_stats').createIndex({
  account_id: 1,
  date: 1,
})

// ocr_templates 表
db.collection('ocr_templates').createIndex({
  hotel_id: 1,
  template_name: 1,
})

db.collection('ocr_templates').createIndex({
  hotel_id: 1,
  usage_count: -1,
})

// ocr_template_usage 表
db.collection('ocr_template_usage').createIndex({
  template_id: 1,
  use_time: -1,
})
```

---

## 安全注意事项

### 1. API Key 安全

- **不要**: 将 API Key 提交到 Git
- **不要**: 在前端代码中暴露 API Key
- **建议**: 所有 OCR 调用通过云函数进行
- **建议**: 使用环境变量或配置中心管理密钥

### 2. 权限控制

- **账号管理**: 建议只允许管理员操作
- **模板管理**: 限制为酒店管理员
- **识别接口**: 需要用户登录

### 3. 数据隐私

- **敏感信息**: 客人姓名、手机号等
- **建议**: 识别结果不要长期存储
- **建议**: 使用完立即删除或加密存储

---

## 版本历史

### v1.0.1 (2024-12-10)

**新增功能**:

- ✅ 多账号自动切换
- ✅ 使用统计记录
- ✅ 模板学习系统
- ✅ 价格候选列表
- ✅ 智能文字块合并
- ✅ 日期自动选择
- ✅ 房间数量识别
- ✅ 虚拟号码支持

**优化**:

- ✅ 正则表达式优化
- ✅ 价格识别准确率提升
- ✅ 姓名识别准确率提升
- ✅ QPS 限制处理

### v1.0.0 (2024-12-01)

**初始版本**:

- ✅ 基础 OCR 识别
- ✅ 百度 OCR 支持
- ✅ 阿里云 OCR 支持
- ✅ 字段提取功能

---

## 常见问题 (FAQ)

### Q1: 为什么识别结果不准确？

**A**: 可能的原因：

1. 图片质量不好（模糊、倾斜）
2. 没有使用模板
3. 订单格式与训练数据差异大

**解决方案**:

1. 提高图片质量
2. 创建并使用模板
3. 手动修正后保存为模板

### Q2: 如何提高识别准确率？

**A**:

1. **使用模板**: 为常用订单来源创建模板
2. **图片质量**: 确保图片清晰、完整
3. **多次训练**: 多次使用并修正，模板会越来越准确

### Q3: 价格识别不对怎么办？

**A**:

1. 检查 `price_candidates` 列表，选择正确的价格
2. 使用模板的价格偏好功能
3. 手动修正后保存模板

### Q4: 支持哪些订单来源？

**A**:
目前支持：携程、去哪儿、飞猪、美团、艺龙、同程、途家、大众点评、booking、小猪短租、智行等。

可以通过修改 `ORDER_SOURCE_KEYWORDS` 添加更多平台。

### Q5: 如何添加新的 OCR 账号？

**A**:

```javascript
await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'account',
    method: 'add',
    data: {
      provider: 'baidu', // 或 'aliyun'
      account_name: '账号名称',
      api_key: 'YOUR_API_KEY',
      secret_key: 'YOUR_SECRET_KEY',
      daily_limit: 500,
      priority: 1,
    },
  },
})
```

### Q6: 账号超限了怎么办？

**A**:
系统会自动切换到下一个可用账号。建议：

1. 添加多个账号
2. 设置不同的优先级
3. 监控使用统计

### Q7: 模板如何工作？

**A**:

1. **首次识别**: 系统记录字段位置和上下文
2. **保存模板**: 将规则保存到数据库
3. **再次识别**: 自动应用规则，提高准确率
4. **持续优化**: 使用次数越多，准确率越高

### Q8: 可以识别多少张图片？

**A**:

- **单次最多**: 5 张
- **建议**: 2-3 张为佳
- **超过 5 张**: 分批调用

### Q9: 识别速度如何？

**A**:

- **百度 OCR**: 约 3 秒/张（含间隔）
- **阿里云 OCR**: 约 1 秒/张（含间隔）
- **3 张图片**: 约 3-9 秒

### Q10: 如何查看使用统计？

**A**:

```javascript
await uniCloud.callFunction({
  name: 'ocr-manage',
  data: {
    action: 'stats',
    data: {
      start_date: '2024-12-01',
      end_date: '2024-12-31',
    },
  },
})
```

---

## 联系支持

如有问题或建议，请联系技术支持团队。

---

**文档版本**: v1.0.1  
**最后更新**: 2024-12-14  
**维护者**: 移动端开发团队
