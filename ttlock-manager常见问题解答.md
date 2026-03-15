# TTLock-Manager 常见问题解答（FAQ）

## Q11: 密码列表的"发送状态"字段

### 问题

文档中没有提到"发送状态"字段，这个状态是指什么？

- 密码是否已发送给客人？
- 密码是否已同步到门锁？
- 数据来源是哪里？需要额外查询吗？

### 答案

**TTLock API 原生不提供"发送状态"字段。**

#### 1. TTLock API 返回的密码对象字段

```javascript
{
  keyboardPwdId: 789,           // 密码ID
  keyboardPwd: '123456',        // 密码值
  keyboardPwdName: '客人密码',   // 密码名称
  keyboardPwdType: 2,           // 密码类型
  startDate: 1703001234567,     // 开始时间
  endDate: 1703087634567,       // 结束时间
  // ❌ 没有 sendState 或类似字段
}
```

#### 2. "发送状态"的可能含义

根据业务场景，"发送状态"可能指：

**场景 A：密码是否已同步到门锁**

- TTLock 的密码添加是**实时同步**的
- 调用 `password_add` 成功后，密码已经在门锁中生效
- 不需要额外的同步步骤
- **结论**：添加成功 = 已同步到门锁

**场景 B：密码是否已发送给客人（短信/微信）**

- 这是**业务层面**的功能，不是 TTLock 提供的
- 需要你自己实现短信/微信发送功能
- 需要在**本地数据库**记录发送状态

#### 3. 实现建议

如果需要"发送状态"功能，建议：

##### 方案 1：本地数据库扩展（推荐）

创建本地密码记录表：

```javascript
// 数据库表：password_records
{
  password_id: String,          // 关联TTLock的keyboardPwdId
  hotel_id: String,             // 酒店ID
  lock_id: String,              // 门锁ID
  password: String,             // 密码值
  password_name: String,        // 密码名称
  guest_name: String,           // 客人姓名
  guest_phone: String,          // 客人手机号

  // 发送状态相关
  send_status: String,          // 发送状态：未发送/已发送/发送失败
  send_time: Date,              // 发送时间
  send_method: String,          // 发送方式：短信/微信/手动告知
  send_result: String,          // 发送结果描述

  // 同步状态（可选）
  sync_status: String,          // 同步状态：已同步/同步中/同步失败
  sync_time: Date,              // 同步时间

  create_time: Date,            // 创建时间
  operater_id: String           // 操作员ID
}
```

##### 方案 2：简化方案

如果只需要简单的发送记录：

```javascript
// 在添加密码后，记录到本地
const passwordRecord = {
  password_id: result.data.keyboardPwdId,
  send_status: '未发送', // 初始状态
  create_time: new Date(),
}
await db.collection('password_records').add(passwordRecord)

// 发送短信后更新状态
await db
  .collection('password_records')
  .where({ password_id: passwordId })
  .update({
    send_status: '已发送',
    send_time: new Date(),
    send_method: '短信',
  })
```

#### 4. 显示逻辑

```javascript
// 获取密码列表时
const passwords = await uniCloud.callFunction({
  name: 'ttlock-manager',
  data: { action: 'password_list', lockId: 123456 },
})

// 查询本地发送状态
const localRecords = await db
  .collection('password_records')
  .where({ lock_id: String(lockId) })
  .get()

// 合并数据
const passwordsWithStatus = passwords.result.data.list.map((pwd) => {
  const record = localRecords.data.find(
    (r) => r.password_id === String(pwd.keyboardPwdId)
  )
  return {
    ...pwd,
    send_status: record ? record.send_status : '未发送',
    send_time: record ? record.send_time : null,
  }
})
```

### 总结

- ❌ TTLock API **不提供**"发送状态"字段
- ✅ 密码添加成功 = **已同步到门锁**（无需额外查询）
- ✅ 如需"发送给客人"状态，需要**自己实现**（本地数据库 + 短信/微信接口）
- 📝 建议创建本地表记录发送状态

---

## Q13: "修改"按钮的交互

### 问题

- 弹窗表单与"添加自定义密码"相同吗？
- 是否可以修改密码类型？
- 调用 password_update 接口？

### 答案

#### 1. 表单字段对比

**添加密码表单**：

```javascript
{
  keyboardPwd: '',        // 密码值（必填）
  keyboardPwdType: 2,     // 密码类型（必填）
  keyboardPwdName: '',    // 密码名称（必填）
  startDate: null,        // 开始时间（必填）
  endDate: null,          // 结束时间（必填）
  addType: 2              // 添加类型（可选）
}
```

**修改密码表单**：

```javascript
{
  keyboardPwdId: 789,     // 密码ID（必填，修改时需要）
  newKeyboardPwd: '',     // 新密码值（必填）
  keyboardPwdName: '',    // 新密码名称（必填）
  startDate: null,        // 新开始时间（必填）
  endDate: null,          // 新结束时间（必填）
  changeType: 2           // 修改类型（可选）
  // ❌ 不能修改 keyboardPwdType（密码类型）
}
```

#### 2. 关键区别

| 项目     | 添加密码           | 修改密码               |
| -------- | ------------------ | ---------------------- |
| 接口     | `password_add`     | `password_update`      |
| 密码字段 | `keyboardPwd`      | `newKeyboardPwd`       |
| 密码类型 | ✅ 可以选择        | ❌ **不能修改**        |
| 密码 ID  | ❌ 不需要          | ✅ 必须传入            |
| 表单复用 | 可以复用大部分字段 | 需要隐藏"密码类型"选择 |

#### 3. 实现建议

##### 方案 1：两个独立表单（推荐）

```vue
<!-- 添加密码弹窗 -->
<uni-popup ref="addPopup">
  <view class="form">
    <input v-model="form.keyboardPwd" placeholder="请输入密码" />
    <picker v-model="form.keyboardPwdType" :range="passwordTypes">
      密码类型
    </picker>
    <input v-model="form.keyboardPwdName" placeholder="密码名称" />
    <datetime-picker v-model="form.startDate" />
    <datetime-picker v-model="form.endDate" />
    <button @click="addPassword">确定</button>
  </view>
</uni-popup>

<!-- 修改密码弹窗 -->
<uni-popup ref="editPopup">
  <view class="form">
    <input v-model="editForm.newKeyboardPwd" placeholder="请输入新密码" />
    <!-- ❌ 不显示密码类型选择器 -->
    <view class="type-display">
      密码类型：{{ getPasswordTypeName(currentPassword.keyboardPwdType) }}
    </view>
    <input v-model="editForm.keyboardPwdName" placeholder="密码名称" />
    <datetime-picker v-model="editForm.startDate" />
    <datetime-picker v-model="editForm.endDate" />
    <button @click="updatePassword">确定</button>
  </view>
</uni-popup>
```

##### 方案 2：共用表单（需要判断模式）

```vue
<uni-popup ref="passwordPopup">
  <view class="form">
    <input v-model="form.password" :placeholder="isEdit ? '请输入新密码' : '请输入密码'" />
    
    <!-- 只在添加模式显示密码类型选择 -->
    <picker v-if="!isEdit" v-model="form.keyboardPwdType" :range="passwordTypes">
      密码类型
    </picker>
    <view v-else class="type-display">
      密码类型：{{ getPasswordTypeName(form.keyboardPwdType) }}
    </view>
    
    <input v-model="form.keyboardPwdName" placeholder="密码名称" />
    <datetime-picker v-model="form.startDate" />
    <datetime-picker v-model="form.endDate" />
    
    <button @click="isEdit ? updatePassword() : addPassword()">
      {{ isEdit ? '修改' : '添加' }}
    </button>
  </view>
</uni-popup>
```

#### 4. 调用示例

```javascript
// 修改密码
async updatePassword() {
  const result = await uniCloud.callFunction({
    name: 'ttlock-manager',
    data: {
      action: 'password_update',
      hotel_id: this.hotelId,
      operater_id: this.operaterId,
      lockId: this.lockId,
      keyboardPwdId: this.currentPassword.keyboardPwdId,  // 必须
      newKeyboardPwd: this.editForm.newKeyboardPwd,
      keyboardPwdName: this.editForm.keyboardPwdName,
      startDate: this.editForm.startDate,
      endDate: this.editForm.endDate,
      // 用于日志记录
      old_password_name: this.currentPassword.keyboardPwdName,
      old_start_date: this.currentPassword.startDate,
      old_end_date: this.currentPassword.endDate
    }
  });

  if (result.result.code === 0) {
    uni.showToast({ title: '修改成功', icon: 'success' });
    this.refreshPasswordList();
  }
}
```

### 总结

- ✅ 调用 `password_update` 接口
- ⚠️ 表单**基本相同**，但有关键区别
- ❌ **不能修改密码类型**（TTLock API 限制）
- 📝 建议：添加时显示类型选择，修改时只显示类型（不可编辑）

---

## Q19: 操作员 ID（operater_id）

### 问题

- 所有修改操作都需要传 operater_id？
- 操作员 ID 从哪里获取？
- `uni.getStorageSync('operater_id')`？还是其他方式？

### 答案

#### 1. 是否必须传 operater_id？

**不是必须，但强烈推荐！**

| 操作类型   | 是否必须    | 说明                           |
| ---------- | ----------- | ------------------------------ |
| 查询操作   | ❌ 不需要   | list、detail、password_list 等 |
| 修改操作   | ⚠️ 推荐传   | 用于记录操作日志               |
| 不传的后果 | ⚠️ 功能正常 | 但无法追踪是谁操作的           |

**需要传 operater_id 的操作**：

- 绑定/解绑门锁
- 添加/修改/删除密码
- 重命名门锁
- 修改门锁设置
- 修改管理密码
- 配置常开模式

#### 2. 操作员 ID 的获取方式

##### 方案 1：登录时存储（推荐）

```javascript
// 登录成功后
uni.setStorageSync('operater_id', loginResult.operater_id)
uni.setStorageSync('operater_name', loginResult.operater_name)
uni.setStorageSync('hotel_id', loginResult.hotel_id)

// 使用时
const operaterId = uni.getStorageSync('operater_id')
```

##### 方案 2：Vuex/Pinia 状态管理

```javascript
// store/user.js
export default {
  state: {
    operaterId: '',
    operaterName: '',
    hotelId: ''
  },
  mutations: {
    setUserInfo(state, userInfo) {
      state.operaterId = userInfo.operater_id;
      state.operaterName = userInfo.operater_name;
      state.hotelId = userInfo.hotel_id;
    }
  }
}

// 使用时
import { mapState } from 'vuex';
computed: {
  ...mapState('user', ['operaterId', 'hotelId'])
}
```

##### 方案 3：全局混入（mixin）

```javascript
// mixins/user.js
export default {
  data() {
    return {
      operaterId: '',
      hotelId: ''
    }
  },
  onLoad() {
    this.operaterId = uni.getStorageSync('operater_id');
    this.hotelId = uni.getStorageSync('hotel_id');
  }
}

// 使用
import userMixin from '@/mixins/user.js';
export default {
  mixins: [userMixin],
  methods: {
    async addPassword() {
      // 直接使用 this.operaterId
    }
  }
}
```

#### 3. 完整示例

```javascript
// 封装云函数调用
// utils/ttlock.js
export default {
  async callTTLock(action, data = {}) {
    const operaterId = uni.getStorageSync('operater_id');
    const hotelId = uni.getStorageSync('hotel_id');

    const result = await uniCloud.callFunction({
      name: 'ttlock-manager',
      data: {
        action,
        hotel_id: hotelId,
        operater_id: operaterId,  // 自动添加
        ...data
      }
    });

    return result.result;
  }
}

// 使用
import ttlock from '@/utils/ttlock.js';

async addPassword() {
  const result = await ttlock.callTTLock('password_add', {
    lockId: this.lockId,
    keyboardPwd: '123456',
    keyboardPwdName: '客人密码',
    // ... 其他参数
    // operater_id 会自动添加
  });

  if (result.code === 0) {
    uni.showToast({ title: '添加成功' });
  }
}
```

#### 4. 操作员数据库表结构（参考）

```javascript
// 数据库表：hotel_operater
{
  operater_id: String,      // 操作员ID（主键）
  operater_name: String,    // 操作员姓名
  operater_phone: String,   // 手机号
  hotel_id: String,         // 所属酒店
  role: String,             // 角色：admin/staff
  status: String,           // 状态：active/inactive
  create_time: Date         // 创建时间
}
```

### 总结

- ⚠️ **推荐传**，但不是必须
- ✅ 使用 `uni.getStorageSync('operater_id')` 获取
- 📝 建议在登录时存储，使用时读取
- 🔧 可以封装统一的调用方法自动添加

---

## Q20: 错误处理

### 问题

- 云函数调用失败时，统一使用 `uni.showToast` 提示错误信息？
- 还是需要更详细的错误处理（例如：token 过期自动重试）？

### 答案

#### 1. 推荐的错误处理策略

**分层处理：基础错误 + 业务错误**

##### 层级 1：基础错误处理（封装层）

```javascript
// utils/ttlock.js
export default {
  async callTTLock(action, data = {}, options = {}) {
    const {
      showLoading = true, // 是否显示加载中
      showError = true, // 是否自动显示错误
      autoRetry = true, // token过期是否自动重试
      maxRetry = 1, // 最大重试次数
    } = options

    if (showLoading) {
      uni.showLoading({ title: '处理中...' })
    }

    try {
      const operaterId = uni.getStorageSync('operater_id')
      const hotelId = uni.getStorageSync('hotel_id')

      const result = await uniCloud.callFunction({
        name: 'ttlock-manager',
        data: {
          action,
          hotel_id: hotelId,
          operater_id: operaterId,
          ...data,
        },
      })

      if (showLoading) {
        uni.hideLoading()
      }

      const res = result.result

      // 成功
      if (res.code === 0) {
        return { success: true, data: res.data }
      }

      // Token过期，自动重试
      if (autoRetry && res.code === 401 && maxRetry > 0) {
        console.log('[TTLock] Token过期，清除缓存并重试')
        await this.clearToken(hotelId)
        return await this.callTTLock(action, data, {
          ...options,
          maxRetry: maxRetry - 1,
        })
      }

      // 业务错误
      if (showError) {
        this.showError(res.code, res.message)
      }

      return {
        success: false,
        code: res.code,
        message: res.message,
        error: res,
      }
    } catch (error) {
      if (showLoading) {
        uni.hideLoading()
      }

      console.error('[TTLock] 调用失败:', error)

      if (showError) {
        uni.showToast({
          title: '网络错误，请重试',
          icon: 'none',
        })
      }

      return {
        success: false,
        code: -1,
        message: '网络错误',
        error,
      }
    }
  },

  // 错误提示
  showError(code, message) {
    const errorMap = {
      400: '配置错误，请联系管理员',
      401: 'Token已过期，请重新登录',
      422: '参数错误',
      500: '服务器错误，请稍后重试',
    }

    const errorMsg = errorMap[code] || message || '操作失败'

    uni.showToast({
      title: errorMsg,
      icon: 'none',
      duration: 2000,
    })
  },

  // 清除Token
  async clearToken(hotelId) {
    await uniCloud.callFunction({
      name: 'ttlock-manager',
      data: {
        action: 'clearToken',
        hotel_id: hotelId,
      },
    })
  },
}
```

##### 层级 2：业务层错误处理

```javascript
// 页面中使用
import ttlock from '@/utils/ttlock.js'

export default {
  methods: {
    // 简单场景：自动处理错误
    async addPasswordSimple() {
      const result = await ttlock.callTTLock('password_add', {
        lockId: this.lockId,
        keyboardPwd: '123456',
        keyboardPwdName: '客人密码',
        keyboardPwdType: 2,
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
      })

      if (result.success) {
        uni.showToast({ title: '添加成功', icon: 'success' })
        this.refreshList()
      }
      // 错误已自动处理，无需额外代码
    },

    // 复杂场景：自定义错误处理
    async addPasswordCustom() {
      const result = await ttlock.callTTLock(
        'password_add',
        {
          lockId: this.lockId,
          // ... 参数
        },
        {
          showError: false, // 不自动显示错误
        }
      )

      if (result.success) {
        uni.showToast({ title: '添加成功', icon: 'success' })
        this.refreshList()
      } else {
        // 自定义错误处理
        if (result.code === 422) {
          uni.showModal({
            title: '参数错误',
            content: '请检查密码格式和时间范围',
            showCancel: false,
          })
        } else {
          uni.showToast({
            title: result.message,
            icon: 'none',
          })
        }
      }
    },

    // 批量操作：部分失败处理
    async batchAddPasswords(passwords) {
      const results = []

      for (const pwd of passwords) {
        const result = await ttlock.callTTLock('password_add', pwd, {
          showLoading: false,
          showError: false,
        })
        results.push({ password: pwd, result })
      }

      const successCount = results.filter((r) => r.result.success).length
      const failCount = results.length - successCount

      if (failCount === 0) {
        uni.showToast({
          title: `全部成功（${successCount}个）`,
          icon: 'success',
        })
      } else {
        uni.showModal({
          title: '批量添加完成',
          content: `成功：${successCount}个\n失败：${failCount}个`,
          showCancel: false,
        })
      }
    },
  },
}
```

#### 2. 特殊错误处理

##### Token 过期自动重试

```javascript
// 已在封装层实现
// autoRetry: true 时自动处理
```

##### 网络超时重试

```javascript
async callWithRetry(action, data, retryCount = 3) {
  for (let i = 0; i < retryCount; i++) {
    const result = await ttlock.callTTLock(action, data, {
      showError: i === retryCount - 1  // 最后一次才显示错误
    });

    if (result.success) {
      return result;
    }

    // 网络错误才重试
    if (result.code === -1 && i < retryCount - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      continue;
    }

    return result;
  }
}
```

##### 并发控制

```javascript
// 防止重复提交
let isSubmitting = false;

async addPassword() {
  if (isSubmitting) {
    uni.showToast({ title: '请勿重复提交', icon: 'none' });
    return;
  }

  isSubmitting = true;
  try {
    const result = await ttlock.callTTLock('password_add', {
      // ... 参数
    });

    if (result.success) {
      uni.showToast({ title: '添加成功', icon: 'success' });
    }
  } finally {
    isSubmitting = false;
  }
}
```

#### 3. 错误码对照表

```javascript
const ERROR_CODES = {
  0: '成功',
  400: '配置错误（clientId/clientSecret未配置）',
  401: 'Token已过期',
  422: '参数错误（缺少必填参数）',
  500: '服务器错误或TTLock API错误',
  -1: '网络错误'
};
```

### 总结

- ✅ **推荐分层处理**：封装层自动处理 + 业务层自定义
- ✅ **Token 过期自动重试**（封装层实现）
- ✅ **统一错误提示**（可配置是否显示）
- ✅ **支持自定义错误处理**（业务层）
- 📝 简单场景用自动处理，复杂场景用自定义

---

## 📚 相关文档

- [ttlock-manager 接口文档-手机端.md](./ttlock-manager接口文档-手机端.md)
- [ttlock-manager 部署清单.md](./ttlock-manager部署清单.md)

---

**文档版本**: v1.0  
**创建日期**: 2024-12-20  
**适用项目**: 酒店清扫管理系统（手机端）
