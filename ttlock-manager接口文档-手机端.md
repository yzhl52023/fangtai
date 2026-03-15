# TTLock 门锁管理云函数接口文档（手机端）

## 📱 概述

**云函数名称**: `ttlock-manager`  
**用途**: 统一管理通通锁（TTLock）的所有操作，包括门锁管理、密码管理、房间绑定等  
**适用平台**: 手机端（uni-app）

---

## 🔧 调用方式

```javascript
// 基础调用格式
const result = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: '操作名称',  // 必填：要执行的操作
    hotel_id: 'HOTEL_xxx',  // 推荐：酒店ID（用于读取酒店专属配置）
    operater_id: 'OPERATER_xxx',  // 推荐：操作员ID（用于记录日志）
    // ... 其他参数
  }
});

// 返回格式
{
  code: 0,  // 0=成功，其他=失败
  message: '提示信息',
  data: { /* 返回数据 */ }
}
```

---

## 📋 接口列表

### 一、认证相关

#### 1.1 获取访问令牌

**action**: `getToken`

**说明**: 获取 TTLock API 的访问令牌（自动缓存，有效期内复用）

**请求参数**:

```javascript
{
  action: 'getToken',
  hotel_id: 'HOTEL_xxx',  // 可选：酒店ID
  username: '账号',  // 可选：对接账号（未配置时需要）
  password: '密码'  // 可选：对接密码（明文或MD5）
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    access_token: 'xxx',
    expire_ts: 1703001234567  // 过期时间戳
  }
}
```

#### 1.2 清除令牌缓存

**action**: `clearToken`

**说明**: 清除指定酒店的令牌缓存（强制重新获取）

**请求参数**:

```javascript
{
  action: 'clearToken',
  hotel_id: 'HOTEL_xxx'  // 可选：酒店ID
}
```

---

### 二、门锁管理

#### 2.1 初始化门锁

**action**: `initialize`

**说明**: 初始化新门锁到系统

**请求参数**:

```javascript
{
  action: 'initialize',
  hotel_id: 'HOTEL_xxx',
  lockData: '门锁数据字符串',  // 必填
  lockAlias: '门锁别名'  // 可选
}
```

#### 2.2 获取门锁列表

**action**: `list`

**说明**: 获取门锁列表（支持分页和筛选）

**请求参数**:

```javascript
{
  action: 'list',
  hotel_id: 'HOTEL_xxx',
  pageNo: 1,  // 页码，默认1
  pageSize: 50,  // 每页数量，默认50，最大1000
  groupId: '分组ID',  // 可选：按分组筛选
  lockAlias: '门锁别名'  // 可选：按别名筛选
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    list: [
      {
        lockId: 123456,
        lockAlias: '101房间',
        lockMac: 'AA:BB:CC:DD:EE:FF',
        electricQuantity: 80,  // 电量百分比
        // ... 其他门锁信息
      }
    ],
    pageNo: 1,
    pageSize: 50,
    total: 100
  }
}
```

#### 2.3 获取门锁详情

**action**: `detail`

**说明**: 获取指定门锁的详细信息

**请求参数**:

```javascript
{
  action: 'detail',
  hotel_id: 'HOTEL_xxx',
  lockId: 123456  // 必填：门锁ID
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    lockId: 123456,
    lockAlias: '101房间',
    lockMac: 'AA:BB:CC:DD:EE:FF',
    electricQuantity: 80,
    autoLockTime: 5,  // 自动上锁时间（秒）
    // ... 完整门锁信息
  }
}
```

#### 2.4 重命名门锁

**action**: `renameLock`

**说明**: 修改门锁别名

**请求参数**:

```javascript
{
  action: 'renameLock',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',  // 推荐：用于记录日志
  lockId: 123456,  // 必填
  lockAlias: '新别名',  // 必填
  old_lock_alias: '旧别名'  // 可选：用于日志记录
}
```

#### 2.5 修改门锁管理密码

**action**: `updateAdminPasscode`

**说明**: 修改门锁的管理员密码

**请求参数**:

```javascript
{
  action: 'updateAdminPasscode',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  adminPasscode: '123456',  // 必填：新管理密码（6-9位数字）
  changeType: 2  // 可选：修改类型，默认2
}
```

---

### 三、门锁设置

#### 3.1 修改门锁设置（通用）

**action**: `updateSetting`

**说明**: 修改门锁的各种设置（通用接口）

**请求参数**:

```javascript
{
  action: 'updateSetting',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  settingType: 9,  // 必填：设置类型（见下方说明）
  settingValue: '5'  // 必填：设置值（字符串）
}
```

**常用设置类型**:

- `9`: 自动上锁时间（秒）
- `10`: 音量设置
- `11`: 语言设置
- 其他类型请参考 TTLock 官方文档

#### 3.2 设置自动上锁时间

**action**: `setAutoLockTime`

**说明**: 设置门锁自动上锁时间（专用接口，推荐使用）

**请求参数**:

```javascript
{
  action: 'setAutoLockTime',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  time: 5,  // 必填：自动上锁时间（秒）
  old_auto_lock_time: 3  // 可选：旧值（用于日志）
}
```

#### 3.3 查询自动上锁时间

**action**: `queryAutoLockTime`

**说明**: 查询门锁当前的自动上锁时间

**请求参数**:

```javascript
{
  action: 'queryAutoLockTime',
  hotel_id: 'HOTEL_xxx',
  lockId: 123456  // 必填
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    autoLockTime: 5  // 秒
  }
}
```

#### 3.4 查询门锁设置（通用）

**action**: `querySetting`

**说明**: 查询门锁的各种设置值

**请求参数**:

```javascript
{
  action: 'querySetting',
  hotel_id: 'HOTEL_xxx',
  lockId: 123456,  // 必填
  type: 9  // 必填：设置类型
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    value: 5  // 设置值
  }
}
```

#### 3.5 配置常开模式

**action**: `configurePassageMode`

**说明**: 配置门锁的常开模式（通道模式）

**请求参数**:

```javascript
{
  action: 'configurePassageMode',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  passageMode: 1,  // 必填：1=开启常开，2=关闭常开
  type: 2,  // 可选：1=APP蓝牙设置，2=网关/WiFi直设（默认2）
  isAllDay: 1,  // 可选：1=全天，2=非全天（默认1）
  startTime: 480,  // 可选：开始时间（分钟，如480=8:00）
  endTime: 1080,  // 可选：结束时间（分钟，如1080=18:00）
  weekDays: [1,2,3,4,5],  // 可选：星期数组（1-7）
  autoUnlock: 1  // 可选：1=自动开门，2=不自动（默认1）
}
```

**使用示例**:

```javascript
// 开启全天常开
{
  action: 'configurePassageMode',
  lockId: 123456,
  passageMode: 1,
  isAllDay: 1
}

// 开启工作日8:00-18:00常开
{
  action: 'configurePassageMode',
  lockId: 123456,
  passageMode: 1,
  isAllDay: 2,
  startTime: 480,  // 8:00
  endTime: 1080,  // 18:00
  weekDays: [1,2,3,4,5]  // 周一到周五
}

// 关闭常开
{
  action: 'configurePassageMode',
  lockId: 123456,
  passageMode: 2
}
```

---

### 四、密码管理

#### 4.1 获取密码列表

**action**: `password_list`

**说明**: 获取门锁的所有密码列表

**请求参数**:

```javascript
{
  action: 'password_list',
  hotel_id: 'HOTEL_xxx',
  lockId: 123456,  // 必填
  pageNo: 1,  // 可选：页码，默认1
  pageSize: 50,  // 可选：每页数量，默认50
  searchStr: '搜索关键词',  // 可选
  orderBy: 1  // 可选：排序方式，默认1
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    list: [
      {
        keyboardPwdId: 789,
        keyboardPwd: '123456',
        keyboardPwdName: '客人密码',
        keyboardPwdType: 2,  // 1=永久，2=限时，3=一次性，4=循环，5=删除码，6=清空码
        startDate: 1703001234567,
        endDate: 1703087634567
      }
    ],
    pageNo: 1,
    pageSize: 50,
    total: 10
  }
}
```

#### 4.2 获取随机密码

**action**: `password_get`

**说明**: 获取一个随机密码（用于临时访问）

**请求参数**:

```javascript
{
  action: 'password_get',
  hotel_id: 'HOTEL_xxx',
  lockId: 123456,  // 必填
  keyboardPwdType: 2,  // 必填：密码类型（2=限时，3=一次性）
  startDate: 1703001234567,  // 必填：开始时间（毫秒时间戳）
  endDate: 1703087634567  // 必填：结束时间（毫秒时间戳）
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    keyboardPwd: '123456',  // 随机密码
    keyboardPwdId: 789
  }
}
```

**重要提示**:

- `startDate` 和 `endDate` 必须是毫秒时间戳
- 时间范围必须在合理区间内（不能是过去时间）
- 一次性密码（type=3）的有效期通常较短

#### 4.3 添加自定义密码

**action**: `password_add`

**说明**: 添加自定义密码

**请求参数**:

```javascript
{
  action: 'password_add',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  keyboardPwd: '123456',  // 必填：密码（6-9位数字）
  keyboardPwdType: 2,  // 必填：密码类型
  keyboardPwdName: '客人密码',  // 必填：密码名称
  startDate: 1703001234567,  // 必填：开始时间
  endDate: 1703087634567,  // 必填：结束时间
  addType: 2  // 可选：添加类型，默认2
}
```

**密码类型说明**:

- `1`: 永久密码
- `2`: 限时密码（最常用）
- `3`: 一次性密码
- `4`: 循环密码
- `5`: 删除码
- `6`: 清空码

#### 4.4 修改密码

**action**: `password_update`

**说明**: 修改已存在的密码

**请求参数**:

```javascript
{
  action: 'password_update',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  keyboardPwdId: 789,  // 必填：密码ID
  newKeyboardPwd: '654321',  // 必填：新密码
  keyboardPwdName: '新名称',  // 必填：新名称
  startDate: 1703001234567,  // 必填：新开始时间
  endDate: 1703087634567,  // 必填：新结束时间
  changeType: 2,  // 可选：修改类型，默认2
  // 以下参数可选，用于日志记录
  old_password_name: '旧名称',
  old_start_date: 1703001234567,
  old_end_date: 1703087634567
}
```

#### 4.5 删除密码

**action**: `password_delete`

**说明**: 删除指定密码

**请求参数**:

```javascript
{
  action: 'password_delete',
  hotel_id: 'HOTEL_xxx',
  operater_id: 'OPERATER_xxx',
  lockId: 123456,  // 必填
  keyboardPwdId: 789,  // 必填：密码ID
  deleteType: 2,  // 可选：删除类型，默认2
  password_name: '密码名称'  // 可选：用于日志记录
}
```

---

### 五、操作记录

#### 5.1 获取门锁操作记录

**action**: `lockRecordList`

**说明**: 获取门锁的操作记录列表

**请求参数**:

```javascript
{
  action: 'lockRecordList',
  hotel_id: 'HOTEL_xxx',
  lockId: 123456,  // 必填
  pageNo: 1,  // 可选：页码，默认1
  pageSize: 50,  // 可选：每页数量，默认50
  startDate: 1703001234567,  // 可选：开始时间
  endDate: 1703087634567  // 可选：结束时间
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    list: [
      {
        recordId: 12345,
        lockId: 123456,
        recordType: 1,  // 操作类型
        recordTypeStr: '密码开锁',
        success: 1,  // 1=成功，0=失败
        lockDate: 1703001234567,
        username: '张三'
      }
    ],
    pageNo: 1,
    pageSize: 50,
    total: 100
  }
}
```

---

### 六、房间绑定管理

#### 6.1 获取可用房间列表

**action**: `get_room_list`

**说明**: 获取酒店的可用房间列表（按房型分组）

**请求参数**:

```javascript
{
  action: 'get_room_list',
  hotel_id: 'HOTEL_xxx'  // 必填
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    room_types: [
      {
        room_type_id: 'RT_001',
        room_type_name: '标准间',
        rooms: [
          {
            room_id: 'ROOM_101',
            room_number: '101',
            room_status: '空闲',
            has_lock: false  // 是否已绑定门锁
          },
          {
            room_id: 'ROOM_102',
            room_number: '102',
            room_status: '空闲',
            has_lock: true,
            lock_info: {
              lock_id: '123456',
              lock_name: '102房间锁',
              lock_brand: 'ttlock'
            }
          }
        ]
      }
    ]
  }
}
```

#### 6.2 查询门锁绑定的房间

**action**: `get_lock_binding`

**说明**: 查询指定门锁当前绑定的房间信息

**请求参数**:

```javascript
{
  action: 'get_lock_binding',
  hotel_id: 'HOTEL_xxx',  // 必填
  lock_id: '123456',  // 必填：门锁ID
  lock_brand: 'ttlock'  // 必填：门锁品牌
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    is_bound: true,  // 是否已绑定
    room_info: {
      room_id: 'ROOM_101',
      room_number: '101',
      room_type_name: '标准间',
      bind_time: '2024-12-20 10:30:00'
    }
  }
}
```

#### 6.3 根据房间查询绑定的门锁

**action**: `get_room_binding_by_room`

**说明**: 查询指定房间绑定的门锁信息

**请求参数**:

```javascript
{
  action: 'get_room_binding_by_room',
  hotel_id: 'HOTEL_xxx',  // 必填
  room_id: 'ROOM_101',  // 必填：房间ID
  lock_brand: 'ttlock'  // 可选：门锁品牌
}
```

**返回示例**:

```javascript
{
  code: 0,
  data: {
    is_bound: true,
    lock_info: {
      lock_id: '123456',
      lock_name: '101房间锁',
      lock_brand: 'ttlock',
      bind_time: '2024-12-20 10:30:00'
    }
  }
}
```

#### 6.4 绑定门锁到房间

**action**: `bind_room`

**说明**: 将门锁绑定到指定房间

**请求参数**:

```javascript
{
  action: 'bind_room',
  hotel_id: 'HOTEL_xxx',  // 必填
  operater_id: 'OPERATER_xxx',  // 推荐：用于记录日志
  lock_id: '123456',  // 必填：门锁ID
  lock_name: '101房间锁',  // 必填：门锁名称
  room_id: 'ROOM_101',  // 必填：房间ID
  lock_brand: 'ttlock'  // 必填：门锁品牌
}
```

**返回示例**:

```javascript
{
  code: 0,
  message: '绑定成功',
  data: {
    binding_id: 'BIND_xxx',
    room_number: '101'
  }
}
```

**注意事项**:

- 一个门锁只能绑定一个房间
- 一个房间只能绑定一个门锁
- 如果门锁或房间已有绑定，会先自动解绑

#### 6.5 解绑门锁

**action**: `unbind_room`

**说明**: 解除门锁与房间的绑定关系

**请求参数**:

```javascript
{
  action: 'unbind_room',
  hotel_id: 'HOTEL_xxx',  // 必填
  operater_id: 'OPERATER_xxx',  // 推荐：用于记录日志
  lock_id: '123456',  // 必填：门锁ID
  lock_brand: 'ttlock'  // 必填：门锁品牌
}
```

**返回示例**:

```javascript
{
  code: 0,
  message: '解绑成功',
  data: {
    room_number: '101'  // 被解绑的房间号
  }
}
```

---

## 🔐 配置说明

### 云函数文件结构

```
ttlock-manager/
├── index.js                    # 主云函数文件（1079行）
├── ttlock-config.js            # 配置读取模块
└── config/
    └── config.json             # TTLock全局配置
```

### 配置文件完整内容

#### 1. config/config.json（全局配置）

**文件路径**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/config/config.json`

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
- 生产环境建议使用数据库配置

#### 2. ttlock-config.js（配置读取模块）

**文件路径**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/ttlock-config.js`

这个文件负责读取配置，支持多种配置来源。完整代码见本文档末尾附录。

### 酒店专属配置（推荐用于多酒店场景）

系统支持为每个酒店配置独立的 TTLock 账号，配置存储在 `ttlock_setting` 数据库表中：

**数据库表**: `ttlock_setting`

**配置字段**:

- `hotel_id`: 酒店 ID
- `client_id`: TTLock 客户端 ID
- `client_secret`: TTLock 客户端密钥
- `auth_base_url`: 授权域名（获取 token）
- `api_base_url`: 业务域名（API 调用）
- `duijie_account`: 对接账号
- `duijie_pwd`: 对接密码（MD5）
- `status`: 状态（enabled/disabled）

**示例数据**:

```javascript
{
  hotel_id: 'HOTEL_001',
  client_id: '87926cc277b14891ae756303ed329e8a',
  client_secret: '74bd3a1df46378e000576a414ba6c968',
  auth_base_url: 'https://cnopen.ttlock.com',
  api_base_url: 'https://cnapi.sciener.com',
  duijie_account: 'your_account',
  duijie_pwd: 'e10adc3949ba59abbe56e057f20f883e',  // MD5加密后的密码
  status: 'enabled'
}
```

**配置优先级**（从高到低）:

1. 酒店专属配置（`ttlock_setting`表）- 最高优先级
2. 全局配置文件（`config/config.json`）
3. uni-config-center 配置中心
4. 环境变量
5. 默认值

---

## 📝 操作日志

所有重要操作都会自动记录到 `hotel_operater_logs` 表，包括：

**记录的操作**:

- 绑定/解绑门锁
- 新增/修改/删除密码
- 重命名门锁
- 修改门锁管理密码
- 配置常开模式
- 设置自动上锁时间
- 修改门锁设置

**日志字段**:

- `logs_id`: 日志 ID
- `logs_time`: 操作时间
- `operater_id`: 操作员 ID
- `hotel_id`: 酒店 ID
- `action`: 操作类型
- `detail`: 详细信息（包含 before/after 对比）

**使用建议**:

- 调用接口时务必传入 `operater_id` 参数
- 修改操作时传入 `old_xxx` 参数以记录变更前的值

---

## ⚠️ 错误码说明

| 错误码 | 说明                                     |
| ------ | ---------------------------------------- |
| 0      | 成功                                     |
| 400    | 配置错误（clientId/clientSecret 未配置） |
| 422    | 参数错误（缺少必填参数）                 |
| 500    | 服务器错误或 TTLock API 错误             |

**错误返回示例**:

```javascript
{
  code: 422,
  message: 'lockId required'
}

{
  code: 500,
  message: 'TTLock API error',
  ttlockError: {
    errcode: 10003,
    errmsg: 'Invalid lockId'
  }
}
```

---

## 💡 使用建议

### 1. 时间参数处理

```javascript
// ✅ 正确：使用毫秒时间戳
const startDate = new Date('2024-12-20 10:00:00').getTime()
const endDate = new Date('2024-12-21 10:00:00').getTime()

// ❌ 错误：使用秒时间戳
const startDate = Math.floor(Date.now() / 1000)
```

### 2. 密码类型选择

```javascript
// 客人入住：使用限时密码
{
  keyboardPwdType: 2,
  startDate: checkInTime,
  endDate: checkOutTime
}

// 临时访问：使用一次性密码
{
  keyboardPwdType: 3,
  startDate: now,
  endDate: now + 3600000  // 1小时后
}

// 员工密码：使用永久密码
{
  keyboardPwdType: 1
}
```

### 3. 错误处理

```javascript
try {
  const result = await uniCloud.callFunction({
    name: 'ttlock-manager',
    data: { action: 'list', hotel_id: hotelId },
  })

  if (result.result.code === 0) {
    // 成功处理
    const locks = result.result.data.list
  } else {
    // 错误处理
    uni.showToast({
      title: result.result.message,
      icon: 'none',
    })
  }
} catch (error) {
  console.error('调用失败:', error)
  uni.showToast({
    title: '网络错误',
    icon: 'none',
  })
}
```

### 4. 操作日志记录

```javascript
// 推荐：传入操作员ID和旧值
await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: {
    action: 'password_update',
    hotel_id: hotelId,
    operater_id: operaterId, // ✅ 记录操作人
    lockId: lockId,
    keyboardPwdId: pwdId,
    newKeyboardPwd: newPwd,
    keyboardPwdName: newName,
    startDate: newStart,
    endDate: newEnd,
    // ✅ 记录变更前的值
    old_password_name: oldName,
    old_start_date: oldStart,
    old_end_date: oldEnd,
  },
})
```

---

## 📞 技术支持

如有问题，请查看：

1. 云函数日志（uniCloud 控制台）
2. 操作员日志表（`hotel_operater_logs`）
3. TTLock 官方文档

---

**文档版本**: v1.0  
**更新日期**: 2024-12-20  
**适用云函数版本**: ttlock-manager (最新版)

---

## 📎 附录：配置文件完整代码

### ttlock-config.js 完整代码

**文件路径**: `uniCloud-aliyun/cloudfunctions/ttlock-manager/ttlock-config.js`

```javascript
// 读取 TTLock 配置（中文注释）
// 优先顺序：manager/config/config.json > uni-config-center > 环境变量 > 默认值（中文注释）

'use strict'

// 尝试加载 uni-config-center（中文注释）
let cfgFromUcc = null // 从配置中心读取的配置对象（中文注释）
try {
  // 延迟引入以避免在本地缺少模块时报错（中文注释）
  const { init } = require('uni-config-center') // 引入 uni-config-center 初始化方法（中文注释）
  const center = init({ pluginId: 'ttlock' }) // 使用插件ID 'ttlock' 读取同名配置（中文注释）
  cfgFromUcc =
    center && typeof center.config === 'function' ? center.config() : null // 获取配置（中文注释）
} catch (e) {
  // 忽略加载失败，走环境变量（中文注释）
}

// 从环境变量读取（中文注释）
const env = process.env || {} // 当前进程环境变量（中文注释）

// 导出标准化配置获取函数（中文注释）
module.exports = function getTtlockConfig() {
  // 从配置中心取值（中文注释）
  const clientId =
    cfgFromUcc &&
    (cfgFromUcc.clientId || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientId)) // 客户端ID（中文注释）
  const clientSecret =
    cfgFromUcc &&
    (cfgFromUcc.clientSecret ||
      (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientSecret)) // 客户端密钥（中文注释）
  // 读取基础地址（文档分为授权域与业务域，均做兼容）（中文注释）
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
    '' // 兼容单一 baseUrl（中文注释）

  // 优先：manager 本地配置（中文注释）
  let finalClientId = clientId || ''
  let finalClientSecret = clientSecret || ''
  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path') // 引入路径模块（中文注释）
      const localMgr = path.resolve(__dirname, 'config/config.json') // manager 专属配置（中文注释）
      const m = require(localMgr) // 加载配置（中文注释）
      finalClientId = finalClientId || m.clientId // 读取clientId（中文注释）
      finalClientSecret = finalClientSecret || m.clientSecret // 读取clientSecret（中文注释）
      authBaseUrl = authBaseUrl || m.authBaseUrl || m.baseUrl // 授权域（中文注释）
      apiBaseUrl = apiBaseUrl || m.apiBaseUrl || m.baseUrl // 业务域（中文注释）
    } catch (_) {}
  }

  // 兜底一：common/uni-config-center（中文注释）
  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path')
      const localA = path.resolve(
        __dirname,
        '../common/uni-config-center/ttlock/config.json'
      )
      const a = require(localA)
      finalClientId = finalClientId || a.clientId
      finalClientSecret = finalClientSecret || a.clientSecret
      authBaseUrl = authBaseUrl || a.authBaseUrl || a.baseUrl
      apiBaseUrl = apiBaseUrl || a.apiBaseUrl || a.baseUrl
    } catch (_) {}
  }

  // 兜底二：uni_modules/uni-config-center（中文注释）
  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      const path = require('path')
      const localB = path.resolve(
        __dirname,
        '../../uni_modules/uni-config-center/uniCloud/cloudfunctions/common/uni-config-center/ttlock/config.json'
      )
      const b = require(localB)
      finalClientId = finalClientId || b.clientId
      finalClientSecret = finalClientSecret || b.clientSecret
      authBaseUrl = authBaseUrl || b.authBaseUrl || b.baseUrl
      apiBaseUrl = apiBaseUrl || b.apiBaseUrl || b.baseUrl
    } catch (_) {}
  }

  // 回退到环境变量与默认值（中文注释）
  finalClientId = finalClientId || env.TTLOCK_CLIENT_ID || ''
  finalClientSecret = finalClientSecret || env.TTLOCK_CLIENT_SECRET || ''
  if (!authBaseUrl && baseUrl) authBaseUrl = baseUrl
  if (!apiBaseUrl && baseUrl) apiBaseUrl = baseUrl
  if (!authBaseUrl) authBaseUrl = 'https://cnopen.ttlock.com'
  if (!apiBaseUrl) apiBaseUrl = 'https://cnapi.sciener.com'

  // 返回统一配置对象（中文注释）
  return {
    clientId: finalClientId, // 客户端ID（中文注释）
    clientSecret: finalClientSecret, // 客户端密钥（中文注释）
    authBaseUrl, // 授权域（获取accessToken）（中文注释）
    apiBaseUrl, // 业务域（锁相关接口）（中文注释）
  }
}
```

---

**文档更新**: v1.1  
**更新内容**: 添加配置文件完整内容和代码
