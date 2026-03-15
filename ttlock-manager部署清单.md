# TTLock-Manager 云函数部署清单

## 📦 需要复制的文件

### ✅ 必须复制（3 个文件）

```
源路径: uniCloud-aliyun/cloudfunctions/ttlock-manager/
目标路径: 手机端项目/uniCloud-aliyun/cloudfunctions/ttlock-manager/

文件清单:
├── index.js                    # 主云函数文件（1079行）
├── ttlock-config.js            # 配置读取模块
└── config/
    └── config.json             # TTLock配置文件
```

---

## 📄 文件详细说明

### 1. index.js ⭐ 核心文件

**大小**: 1079 行代码  
**作用**: 云函数主入口，包含所有业务逻辑  
**包含功能**:

- Token 管理（获取、缓存、清除）
- 门锁管理（初始化、列表、详情、重命名、修改管理密码）
- 门锁设置（自动上锁、常开模式、通用设置）
- 密码管理（列表、获取随机密码、增删改）
- 操作记录（查询门锁操作记录）
- 房间绑定（获取房间列表、查询绑定、绑定/解绑）
- 操作日志（自动记录所有重要操作）

**依赖**:

- Node.js 内置模块：`crypto`、`path`
- 无需额外安装 npm 包

---

### 2. ttlock-config.js 📝 配置模块

**作用**: 读取 TTLock 配置，支持多种配置来源  
**配置优先级**（从高到低）:

1. `config/config.json`（本地配置）
2. `uni-config-center`（配置中心）
3. 环境变量
4. 默认值

**完整代码**:

```javascript
'use strict'

let cfgFromUcc = null
try {
  const { init } = require('uni-config-center')
  const center = init({ pluginId: 'ttlock' })
  cfgFromUcc =
    center && typeof center.config === 'function' ? center.config() : null
} catch (e) {}

const env = process.env || {}

module.exports = function getTtlockConfig() {
  const clientId =
    cfgFromUcc &&
    (cfgFromUcc.clientId || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientId))
  const clientSecret =
    cfgFromUcc &&
    (cfgFromUcc.clientSecret ||
      (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientSecret))
  let authBaseUrl =
    (cfgFromUcc &&
      (cfgFromUcc.authBaseUrl ||
        (cfgFromUcc.ttlock && cfgFromUcc.ttlock.authBaseUrl))) ||
    env.TTLOCK_AUTH_BASE_URL ||
    ''
  let apiBaseUrl =
    (cfgFromUcc &&
      (cfgFromUcc.apiBaseUrl ||
        (cfgFromUcc.ttlock && cfgFromUcc.ttlock.apiBaseUrl))) ||
    env.TTLOCK_API_BASE_URL ||
    ''
  let baseUrl =
    (cfgFromUcc &&
      (cfgFromUcc.baseUrl ||
        (cfgFromUcc.ttlock && cfgFromUcc.ttlock.baseUrl))) ||
    env.TTLOCK_BASE_URL ||
    ''

  let finalClientId = clientId || ''
  let finalClientSecret = clientSecret || ''

  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path')
      const localMgr = path.resolve(__dirname, 'config/config.json')
      const m = require(localMgr)
      finalClientId = finalClientId || m.clientId
      finalClientSecret = finalClientSecret || m.clientSecret
      authBaseUrl = authBaseUrl || m.authBaseUrl || m.baseUrl
      apiBaseUrl = apiBaseUrl || m.apiBaseUrl || m.baseUrl
    } catch (_) {}
  }

  // 兜底配置（省略部分代码）...

  return {
    clientId: finalClientId,
    clientSecret: finalClientSecret,
    authBaseUrl,
    apiBaseUrl,
  }
}
```

---

### 3. config/config.json ⚠️ 敏感配置

**作用**: 存储 TTLock 的 API 密钥  
**内容**:

```json
{
  "clientId": "87926cc277b14891ae756303ed329e8a",
  "clientSecret": "74bd3a1df46378e300576a414ba6c968",
  "authBaseUrl": "https://cnopen.ttlock.com",
  "apiBaseUrl": "https://cnapi.sciener.com"
}
```

**字段说明**:

- `clientId`: TTLock 开放平台的客户端 ID
- `clientSecret`: TTLock 开放平台的客户端密钥
- `authBaseUrl`: 授权域名（用于获取 access_token）
- `apiBaseUrl`: 业务域名（用于调用门锁 API）

**⚠️ 安全提醒**:

- 这是敏感配置文件，包含 API 密钥
- 建议添加到 `.gitignore`
- 生产环境建议使用数据库配置（见下方说明）

---

## 🗄️ 数据库表依赖

云函数需要以下数据库表（需要在手机端项目中创建）:

### 1. ttlock_setting（可选，用于多酒店）

存储每个酒店的 TTLock 配置

**字段**:

```javascript
{
  hotel_id: String,        // 酒店ID
  client_id: String,       // TTLock客户端ID
  client_secret: String,   // TTLock客户端密钥
  auth_base_url: String,   // 授权域名
  api_base_url: String,    // 业务域名
  duijie_account: String,  // 对接账号
  duijie_pwd: String,      // 对接密码（MD5）
  status: String           // 状态：enabled/disabled
}
```

### 2. ttlock_token_cache（必须）

缓存 access_token

**字段**:

```javascript
{
  _id: String,             // 文档ID（如：ttlock_token_HOTEL_xxx）
  access_token: String,    // 访问令牌
  expire_ts: Number        // 过期时间戳（毫秒）
}
```

### 3. hotel_operater_logs（必须）

记录操作日志

**字段**:

```javascript
{
  logs_id: String,         // 日志ID
  logs_time: Date,         // 操作时间
  logs_time_str: String,   // 操作时间字符串
  operater_id: String,     // 操作员ID
  hotel_id: String,        // 酒店ID
  action: String,          // 操作类型
  detail: Object           // 详细信息（包含before/after）
}
```

### 4. locks_relation（必须，用于房间绑定）

门锁与房间的绑定关系

**字段**:

```javascript
{
  hotel_id: String,        // 酒店ID
  lock_id: String,         // 门锁ID
  lock_name: String,       // 门锁名称
  lock_brand: String,      // 门锁品牌（ttlock）
  room_id: String,         // 房间ID
  status: String,          // 状态：绑定中/已解绑
  bind_time: Date,         // 绑定时间
  unbind_time: Date        // 解绑时间
}
```

### 5. hotel_room（必须）

房间信息

**字段**:

```javascript
{
  room_id: String,         // 房间ID
  room_number: String,     // 房间号
  room_type_id: String,    // 房型ID
  hotel_id: String,        // 酒店ID
  room_status: String      // 房间状态
}
```

---

## 🚀 部署步骤

### 方式 1：完整复制（推荐）

```bash
# 1. 复制整个文件夹
复制: uniCloud-aliyun/cloudfunctions/ttlock-manager/
到: 手机端项目/uniCloud-aliyun/cloudfunctions/

# 2. 上传到uniCloud
在HBuilderX中右键 ttlock-manager 文件夹
选择：上传部署 > 上传云函数

# 3. 配置数据库表
在uniCloud控制台创建上述5个数据库表
```

### 方式 2：使用数据库配置（多酒店场景）

```bash
# 1. 只复制代码文件
复制: index.js, ttlock-config.js
到: 手机端项目/uniCloud-aliyun/cloudfunctions/ttlock-manager/

# 2. 不复制 config/config.json

# 3. 在数据库 ttlock_setting 表中配置
{
  hotel_id: 'HOTEL_001',
  client_id: '87926cc277b14891ae756303ed329e8a',
  client_secret: '74bd3a1df46378e300576a414ba6c968',
  auth_base_url: 'https://cnopen.ttlock.com',
  api_base_url: 'https://cnapi.sciener.com',
  duijie_account: 'your_account',
  duijie_pwd: 'e10adc3949ba59abbe56e057f20f883e',
  status: 'enabled'
}

# 4. 上传云函数
```

---

## 📚 参考文档

已创建的文档文件（位于项目根目录）:

1. **ttlock-manager 接口文档-手机端.md**

   - 接口调用说明
   - 参数说明
   - 返回示例
   - 使用建议
   - 配置文件完整内容

2. **ttlock-manager 完整文档.md**

   - 工具函数实现
   - 配置管理实现
   - Token 管理实现
   - 门锁管理实现
   - 门锁设置实现

3. **ttlock-manager 完整文档-密码管理.md**

   - 密码管理完整实现

4. **ttlock-manager 核心代码实现.md**
   - 核心代码提取

---

## ✅ 部署检查清单

- [ ] 已复制 `index.js`
- [ ] 已复制 `ttlock-config.js`
- [ ] 已复制 `config/config.json`（或配置到数据库）
- [ ] 已创建数据库表 `ttlock_token_cache`
- [ ] 已创建数据库表 `hotel_operater_logs`
- [ ] 已创建数据库表 `locks_relation`
- [ ] 已创建数据库表 `hotel_room`
- [ ] 已创建数据库表 `ttlock_setting`（可选）
- [ ] 已上传云函数到 uniCloud
- [ ] 已测试基础接口（如 getToken）

---

## 🔧 测试建议

### 1. 测试 Token 获取

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'getToken',
    hotel_id: 'HOTEL_xxx',
  },
})
console.log('Token:', result.result)
```

### 2. 测试门锁列表

```javascript
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'list',
    hotel_id: 'HOTEL_xxx',
    pageNo: 1,
    pageSize: 10,
  },
})
console.log('门锁列表:', result.result)
```

---

**部署清单版本**: v1.0  
**创建日期**: 2024-12-20  
**适用项目**: 酒店清扫管理系统（手机端）
