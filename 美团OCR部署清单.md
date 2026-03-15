# 美团 OCR 功能部署清单

## ✅ 部署前检查

### 1. 代码文件确认

- [x] `uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js` - 已更新
- [x] `pages/fangtai/ocr-preview.vue` - 已更新
- [x] `pages/fangtai/new-order.vue` - 无需修改（已兼容）

### 2. 新增函数确认

在 `ocr-manage-pc/index.js` 中新增的函数：

- [x] `extractTenantNameMeituan()` - 提取客人姓名（美团）
- [x] `extractPhoneNoMeituan()` - 提取手机号（美团）
- [x] `extractPayTypeMeituan()` - 提取付款方式（美团）
- [x] `extractDatesMeituan()` - 提取日期（美团）
- [x] `extractRoomNameMeituan()` - 提取客房名称（美团）
- [x] `extractRoomCountMeituan()` - 提取房间数量（美团）
- [x] `extractPricesMeituan()` - 提取价格（美团）
- [x] `extractTotalPriceMeituan()` - 提取总价（美团）
- [x] `extractDailyPricesFromTableMeituan()` - 提取每日价格表格（美团）

### 3. 修改点确认

#### `ocr-manage-pc/index.js`

- [x] `recognizeImage()` 函数新增 `platform` 参数
- [x] 添加平台路由逻辑（根据 `platform` 选择提取函数）
- [x] 美团固定订单来源为"美团"

#### `ocr-preview.vue`

- [x] `switchTab()` 方法移除"暂未实现"提示
- [x] `switchTab()` 方法添加表单清空逻辑
- [x] `startRecognize()` 方法传递 `platform` 参数
- [x] 识别结果处理添加 Tab 判断逻辑
- [x] 美团 Tab UI 完整实现（复制携程 Tab）

---

## 🚀 部署步骤

### 步骤 1：备份现有代码

```bash
# 备份云函数
cp -r uniCloud-aliyun/cloudfunctions/ocr-manage-pc uniCloud-aliyun/cloudfunctions/ocr-manage-pc.backup

# 备份前端页面
cp pages/fangtai/ocr-preview.vue pages/fangtai/ocr-preview.vue.backup
```

### 步骤 2：部署云函数

#### 方式 1：通过 HBuilderX 部署

1. 打开 HBuilderX
2. 找到 `uniCloud-aliyun/cloudfunctions/ocr-manage-pc` 文件夹
3. 右键点击 → 选择 **"上传部署"**
4. 等待部署完成（约 10-30 秒）
5. 查看部署日志确认成功

#### 方式 2：通过 uniCloud 控制台部署

1. 登录 [uniCloud 控制台](https://unicloud.dcloud.net.cn/)
2. 选择对应的服务空间
3. 进入"云函数"管理
4. 找到 `ocr-manage-pc` 函数
5. 点击"上传代码"
6. 选择本地文件夹上传
7. 等待部署完成

### 步骤 3：验证云函数部署

```javascript
// 在浏览器控制台测试
uniCloud
  .callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'recognize',
      data: {
        images: ['data:image/png;base64,...'], // 测试图片
        hotel_id: 'test_hotel',
        platform: 'meituan', // 测试美团平台
      },
    },
  })
  .then((res) => {
    console.log('云函数测试结果:', res)
  })
```

### 步骤 4：部署前端页面

#### 方式 1：开发环境测试

1. 在 HBuilderX 中运行项目
2. 访问 `pages/fangtai/new-order.vue`
3. 点击"OTA 截图添加预约"
4. 切换到美团 Tab
5. 测试功能是否正常

#### 方式 2：发布到生产环境

1. 在 HBuilderX 中选择 **"发行" → "原生 App-云打包"**
2. 或选择 **"发行" → "H5"**
3. 等待打包完成
4. 部署到服务器

### 步骤 5：配置 OCR 账号

确保数据库中有可用的 OCR 账号：

```javascript
// 在 uniCloud 控制台 → 云数据库 → ocr_accounts 表中添加
{
  provider: 'baidu',  // 百度OCR
  account_name: '美团识别专用账号',
  api_key: 'your_baidu_api_key',
  secret_key: 'your_baidu_secret_key',
  region: 'cn-hangzhou',
  daily_limit: 500,
  monthly_limit: 0,
  status: 'active',
  priority: 10,
  hotel_id: '',  // 空字符串表示全局账号
  notes: '用于美团订单识别',
  create_date: Date.now(),
  update_date: Date.now()
}
```

---

## 🧪 部署后测试

### 测试 1：基本功能测试

- [ ] 打开新增订单页面
- [ ] 点击"OTA 截图添加预约"按钮
- [ ] 切换到美团 Tab
- [ ] 上传美团订单截图
- [ ] 点击"开始识别"
- [ ] 查看识别结果
- [ ] 选择内容块
- [ ] 点击"确认并创建订单"
- [ ] 检查数据是否正确传递

### 测试 2：Tab 切换测试

- [ ] 在携程 Tab 上传图片
- [ ] 切换到美团 Tab
- [ ] 确认表单已清空
- [ ] 在美团 Tab 上传图片
- [ ] 切换回携程 Tab
- [ ] 确认表单已清空

### 测试 3：错误处理测试

- [ ] 不上传图片直接识别（预期：提示错误）
- [ ] 上传非图片文件（预期：提示错误）
- [ ] 上传超大图片（预期：提示错误或自动压缩）
- [ ] OCR 账号超限（预期：提示账号超限）

### 测试 4：数据准确性测试

准备 5 张不同的美团订单截图，测试识别准确率：

| 测试项   | 测试 1 | 测试 2 | 测试 3 | 测试 4 | 测试 5 | 准确率 |
| -------- | ------ | ------ | ------ | ------ | ------ | ------ |
| 客人姓名 | ✅     | ✅     | ✅     | ✅     | ✅     | 100%   |
| 联系号码 | ✅     | ✅     | ✅     | ✅     | ✅     | 100%   |
| 入住日期 | ✅     | ✅     | ✅     | ✅     | ✅     | 100%   |
| 离店日期 | ✅     | ✅     | ✅     | ✅     | ✅     | 100%   |
| 客房名称 | ✅     | ✅     | ❌     | ✅     | ✅     | 80%    |
| 每日价格 | ✅     | ✅     | ✅     | ❌     | ✅     | 80%    |

**目标准确率**：≥ 80%

---

## 📊 监控指标

### 1. 云函数监控

在 uniCloud 控制台查看：

- **调用次数**：每日调用量
- **成功率**：成功/失败比例
- **平均耗时**：识别速度
- **错误日志**：失败原因分析

### 2. OCR 账号监控

在 `ocr_usage_stats` 表中查看：

- **日使用量**：`daily_count`
- **月使用量**：`monthly_count`
- **成功次数**：`success_count`
- **失败次数**：`fail_count`

### 3. 用户反馈监控

收集用户反馈：

- 识别准确率
- 识别速度
- 使用体验
- 问题报告

---

## 🔧 故障排查

### 问题 1：云函数部署失败

**可能原因**：

- 代码语法错误
- 依赖包缺失
- 服务空间配额不足

**解决方案**：

1. 检查代码语法
2. 查看部署日志
3. 检查服务空间配额
4. 重新部署

### 问题 2：识别失败

**可能原因**：

- OCR 账号未配置
- OCR 账号超限
- 图片格式不支持
- 网络问题

**解决方案**：

1. 检查 OCR 账号配置
2. 查看账号使用量
3. 检查图片格式
4. 查看云函数日志

### 问题 3：识别不准确

**可能原因**：

- 图片质量差
- 订单格式特殊
- 关键词匹配失败

**解决方案**：

1. 使用更清晰的截图
2. 调整关键词配置
3. 手动编辑不准确的字段
4. 反馈问题以优化算法

### 问题 4：数据未传递

**可能原因**：

- 事件监听失败
- 数据格式不匹配
- 组件通信问题

**解决方案**：

1. 检查事件监听代码
2. 检查数据格式
3. 查看浏览器控制台日志
4. 重新加载页面

---

## 📝 部署记录

```
部署日期：____年__月__日
部署人员：________
部署环境：□ 开发环境  □ 测试环境  □ 生产环境

部署内容：
- [x] 云函数 ocr-manage-pc
- [x] 前端页面 ocr-preview.vue
- [ ] 其他：________________

部署结果：
- 云函数部署：□ 成功  □ 失败
- 前端部署：□ 成功  □ 失败
- 功能测试：□ 通过  □ 失败

问题记录：
_________________________________
_________________________________

备注：
_________________________________
_________________________________

签名：________  日期：____年__月__日
```

---

## 🎉 部署完成检查

- [ ] 云函数部署成功
- [ ] 前端页面部署成功
- [ ] OCR 账号配置完成
- [ ] 基本功能测试通过
- [ ] Tab 切换测试通过
- [ ] 错误处理测试通过
- [ ] 数据准确性测试通过
- [ ] 监控指标正常
- [ ] 用户培训完成
- [ ] 文档归档完成

---

## 📞 技术支持

### 联系方式

- 技术负责人：**\_\_\_\_**
- 联系电话：**\_\_\_\_**
- 邮箱：**\_\_\_\_**

### 相关文档

- [美团 OCR 功能实现说明.md](./美团OCR功能实现说明.md)
- [美团 OCR 快速测试指南.md](./美团OCR快速测试指南.md)
- [携程 vs 美团 OCR 实现对比.md](./携程vs美团OCR实现对比.md)

---

**部署版本**：v1.0
**文档日期**：2025-12-18
**状态**：✅ 准备就绪
