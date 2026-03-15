# OCR 账号问题排查指南

## 问题：提示"暂无可用的 OCR 账号，请先添加账号"

### 原因分析

这个错误说明系统在数据库中没有找到可用的 OCR 账号。可能的原因：

1. ❌ 数据库中没有添加任何 OCR 账号
2. ❌ 所有账号的状态不是 `active`
3. ❌ 云函数查询逻辑有问题
4. ❌ 数据库表不存在

---

## 解决方案

### 第一步：检查数据库表是否存在

1. 打开 uniCloud 控制台
2. 进入"云数据库"
3. 检查是否有以下表：
   - `ocr_accounts` - OCR 账号表
   - `ocr_usage_stats` - 使用统计表

**如果表不存在**，需要手动创建：

#### 创建 `ocr_accounts` 表

在 uniCloud 控制台的数据库管理中，点击"新建集合"，输入集合名称 `ocr_accounts`。

#### 创建 `ocr_usage_stats` 表

同样方式创建 `ocr_usage_stats` 表。

---

### 第二步：添加 OCR 账号

#### 方法 1: 使用浏览器控制台（推荐）

1. **打开浏览器控制台**

   - 按 F12 打开开发者工具
   - 切换到 Console 标签

2. **复制并执行以下代码**

```javascript
// 添加百度 OCR 账号
await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'account',
      method: 'add',
      data: {
        provider: 'baidu',
        account_name: '百度OCR主账号',
        api_key: '你的API_KEY', // 替换为你的 API Key
        secret_key: '你的SECRET_KEY', // 替换为你的 Secret Key
        daily_limit: 500,
        monthly_limit: 0,
        priority: 1,
        hotel_id: '', // 空字符串表示全局账号
        notes: '百度OCR免费版，每日500次',
      },
    },
  })
  .then((result) => {
    console.log('✅ 添加成功:', result)
  })
  .catch((e) => {
    console.error('❌ 添加失败:', e)
  })
```

3. **查看结果**
   - 如果成功，会显示 "✅ 添加成功"
   - 如果失败，会显示错误信息

#### 方法 2: 使用脚本文件

1. 打开 `添加OCR账号脚本.js` 文件
2. 复制全部内容到浏览器控制台
3. 执行 `addBaiduAccount()` 命令
4. 按提示输入 API Key 和 Secret Key

#### 方法 3: 直接在数据库中添加

1. 打开 uniCloud 控制台
2. 进入"云数据库"
3. 选择 `ocr_accounts` 表
4. 点击"新增记录"
5. 填入以下数据：

```json
{
  "provider": "baidu",
  "account_name": "百度OCR主账号",
  "api_key": "你的API_KEY",
  "secret_key": "你的SECRET_KEY",
  "region": "",
  "daily_limit": 500,
  "monthly_limit": 0,
  "status": "active",
  "priority": 1,
  "hotel_id": "",
  "notes": "百度OCR免费版",
  "create_date": 1702345678901,
  "update_date": 1702345678901
}
```

**重要**：`status` 必须是 `"active"`，`hotel_id` 必须是空字符串 `""`。

---

### 第三步：验证账号是否添加成功

在浏览器控制台执行：

```javascript
// 查询账号列表
await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'account',
      method: 'list',
      data: {},
    },
  })
  .then((result) => {
    console.log('📋 账号列表:', result.result.data)
    if (result.result.data && result.result.data.length > 0) {
      console.table(result.result.data)
    } else {
      console.log('⚠️ 暂无账号')
    }
  })
  .catch((e) => {
    console.error('❌ 查询失败:', e)
  })
```

**预期结果**：应该能看到刚才添加的账号。

---

### 第四步：重新部署云函数

如果修改了云函数代码，需要重新部署：

1. 打开 HBuilderX
2. 右键 `uniCloud-aliyun/cloudfunctions/ocr-manage-pc`
3. 选择"上传部署"
4. 等待部署完成

---

### 第五步：测试 OCR 识别

在浏览器控制台执行：

```javascript
// 测试识别（使用一个测试图片）
const testImage =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'recognize',
      data: {
        images: [testImage],
        hotel_id: '',
      },
    },
  })
  .then((result) => {
    console.log('✅ 测试成功:', result)
  })
  .catch((e) => {
    console.error('❌ 测试失败:', e)
  })
```

---

## 常见问题

### Q1: 添加账号时提示"请提供完整的账号信息"

**原因**：`api_key` 或 `secret_key` 为空

**解决方案**：检查是否正确填写了 API Key 和 Secret Key

---

### Q2: 查询账号列表返回空数组

**原因**：数据库中确实没有账号

**解决方案**：按照"第二步"添加账号

---

### Q3: 添加账号成功，但识别时还是提示"暂无可用账号"

**可能原因**：

1. 账号的 `status` 不是 `active`
2. 账号的 `hotel_id` 不匹配
3. 云函数没有重新部署

**解决方案**：

1. 检查账号状态：

```javascript
await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'account',
      method: 'list',
      data: {},
    },
  })
  .then((result) => {
    console.log('账号列表:', result.result.data)
    result.result.data.forEach((account) => {
      console.log(
        `账号: ${account.account_name}, 状态: ${account.status}, hotel_id: "${account.hotel_id}"`
      )
    })
  })
```

2. 如果 `status` 不是 `active`，更新账号：

```javascript
await uniCloud.callFunction({
  name: 'ocr-manage-pc',
  data: {
    action: 'account',
    method: 'update',
    data: {
      id: '账号的_id', // 替换为实际的账号 ID
      status: 'active',
    },
  },
})
```

3. 重新部署云函数

---

### Q4: 如何获取百度 OCR 的 API Key 和 Secret Key？

**步骤**：

1. 访问 [百度智能云](https://cloud.baidu.com/)
2. 注册并登录
3. 进入"产品服务" → "人工智能" → "文字识别 OCR"
4. 点击"立即使用"
5. 创建应用：
   - 应用名称：随意填写
   - 接口选择：勾选"通用文字识别（高精度版）"
6. 创建成功后，会显示 API Key 和 Secret Key
7. 复制这两个密钥

**免费额度**：500 次/天

---

### Q5: 云函数日志在哪里查看？

1. 打开 uniCloud 控制台
2. 选择"云函数"
3. 选择 `ocr-manage-pc`
4. 点击"日志"标签
5. 查看最近的调用日志

**日志中应该能看到**：

```
🔍 [OCR] 开始查询可用账号...
✅ [OCR] 查询到账号数量: 1
✅ [OCR] 过滤后账号数量: 1
🔍 [OCR] 检查账号: 百度OCR主账号 ( baidu )
✅ [OCR] 选择账号: 百度OCR主账号
```

如果看到 `❌ [OCR] 数据库中没有可用的OCR账号`，说明数据库中确实没有账号。

---

## 调试技巧

### 1. 查看云函数日志

在云函数中添加了详细的日志输出，可以帮助排查问题：

- `🔍` 表示正在执行某个操作
- `✅` 表示操作成功
- `❌` 表示操作失败
- `⚠️` 表示警告信息

### 2. 使用浏览器控制台

在浏览器控制台中可以直接调用云函数，方便测试：

```javascript
// 测试云函数是否正常
await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'account',
      method: 'list',
      data: {},
    },
  })
  .then((result) => {
    console.log('云函数返回:', result)
  })
  .catch((e) => {
    console.error('云函数错误:', e)
  })
```

### 3. 检查数据库

直接在 uniCloud 控制台查看数据库表的内容，确认数据是否正确。

---

## 完整的测试流程

### 1. 检查数据库

```javascript
// 在浏览器控制台执行
console.log('=== 开始检查 ===')

// 查询账号
await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'account',
      method: 'list',
      data: {},
    },
  })
  .then((result) => {
    console.log('✅ 账号数量:', result.result.data.length)
    console.table(result.result.data)
  })
  .catch((e) => {
    console.error('❌ 查询失败:', e)
  })
```

### 2. 添加账号（如果没有）

```javascript
await uniCloud
  .callFunction({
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
  .then((result) => {
    console.log('✅ 添加成功:', result)
  })
  .catch((e) => {
    console.error('❌ 添加失败:', e)
  })
```

### 3. 测试识别

```javascript
const testImage =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

await uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'recognize',
      data: {
        images: [testImage],
        hotel_id: '',
      },
    },
  })
  .then((result) => {
    console.log('✅ 识别成功:', result)
  })
  .catch((e) => {
    console.error('❌ 识别失败:', e)
  })
```

---

## 联系支持

如果按照以上步骤仍然无法解决问题，请提供以下信息：

1. 云函数日志截图
2. 浏览器控制台错误信息
3. 数据库 `ocr_accounts` 表的截图
4. 执行 `listAccounts()` 的返回结果

---

**文档版本**: v1.0.0  
**最后更新**: 2024-12-15  
**维护者**: PC 端开发团队
