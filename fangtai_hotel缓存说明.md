# fangtai_hotel 缓存说明

## 📦 什么是 fangtai_hotel？

`fangtai_hotel` 是存储在**浏览器本地缓存（localStorage）**中的酒店信息，**不是数据库表**。

## 🔄 数据流程

### 1. 登录时设置

```
用户登录
    ↓
调用云函数验证
    ↓
服务器返回：{ token, operater, hotel }
    ↓
存储到本地缓存：
  - uni.setStorageSync('fangtai_token', token)
  - uni.setStorageSync('fangtai_operater', operater)
  - uni.setStorageSync('fangtai_hotel', hotel)  ← 这里设置
```

**代码位置**：`pages/fangtai/login.vue` 第 122 行

```javascript
uni.setStorageSync('fangtai_hotel', res.result.hotel)
```

### 2. 使用时读取

```javascript
const hotelInfo = uni.getStorageSync('fangtai_hotel')
console.log('酒店ID:', hotelInfo.hotel_id)
console.log('酒店名称:', hotelInfo.name)
```

**代码位置**：`pages/fangtai/ocr-preview.vue` 第 576 行

```javascript
const hotelInfo = uni.getStorageSync('fangtai_hotel')
```

## 📊 数据结构

`fangtai_hotel` 缓存的数据结构（示例）：

```javascript
{
  hotel_id: "hotel_123456",           // 酒店ID
  name: "XX大酒店",                   // 酒店名称
  account: "hotel_account",           // 登录账号
  address: "XX市XX区XX路XX号",        // 酒店地址
  contact: "张经理",                  // 联系人
  phone: "13800138000",               // 联系电话
  area_id: "area_001",                // 区域ID
  area_name: "市中心区域",            // 区域名称
  balance: 10000,                     // 余额
  status: "在用",                     // 状态
  // ... 其他字段
}
```

## 🔍 如何查看缓存数据

### 方法 1：浏览器控制台

```javascript
// 在浏览器控制台（F12）执行
const hotelInfo = uni.getStorageSync('fangtai_hotel')
console.log('酒店信息:', hotelInfo)
console.log('酒店ID:', hotelInfo.hotel_id)
console.log('酒店名称:', hotelInfo.name)
```

### 方法 2：浏览器开发者工具

1. 按 F12 打开开发者工具
2. 切换到 **Application** 标签（Chrome）或 **Storage** 标签（Firefox）
3. 展开 **Local Storage**
4. 选择你的网站域名
5. 查找 `fangtai_hotel` 键

## 🔧 常见问题

### Q1: 为什么 hotelInfo 为空？

**原因**：

1. 未登录
2. 登录信息已过期
3. 缓存被清除

**解决**：

```javascript
// 检查是否登录
const hotelInfo = uni.getStorageSync('fangtai_hotel')
if (!hotelInfo || !hotelInfo.hotel_id) {
  console.log('未登录，需要重新登录')
  // 跳转到登录页
  uni.redirectTo({ url: '/pages/fangtai/login' })
}
```

### Q2: 如何更新缓存？

**场景 1：切换酒店**

代码位置：`pages/fangtai/components/FangtaiNavHeader.vue` 第 346 行

```javascript
// 切换酒店时更新缓存
uni.setStorageSync('fangtai_hotel', newHotel)
```

**场景 2：重新登录**

```javascript
// 登录成功后更新缓存
uni.setStorageSync('fangtai_hotel', res.result.hotel)
```

### Q3: 如何清除缓存？

```javascript
// 清除单个缓存
uni.removeStorageSync('fangtai_hotel')

// 清除所有缓存
uni.clearStorageSync()
```

## 🎯 在 OCR 页面中的使用

### 1. 检查登录状态

```javascript
checkLoginStatus() {
  const token = uni.getStorageSync('fangtai_token')
  const operaterInfo = uni.getStorageSync('fangtai_operater')
  const hotelInfo = uni.getStorageSync('fangtai_hotel')  // ← 读取缓存

  if (!token || !operaterInfo || !hotelInfo) {
    uni.redirectTo({ url: '/pages/fangtai/login' })
    return false
  }

  this.operaterInfo = operaterInfo
  this.hotelInfo = hotelInfo  // ← 保存到组件数据
  return true
}
```

### 2. 加载房间规格

```javascript
async loadHotelRoomSpecs() {
  // 使用缓存中的 hotel_id 查询数据库
  const db = uniCloud.database()
  const res = await db
    .collection('hotel_room_spec')
    .where({ hotel_id: this.hotelInfo.hotel_id })  // ← 使用缓存的 hotel_id
    .get()

  this.hotelRoomSpecs = res.data || []
}
```

## 📋 数据库表 vs 本地缓存

| 项目                 | 数据库表    | 本地缓存    |
| -------------------- | ----------- | ----------- |
| **hotel**            | ✅ 数据库表 | ❌          |
| **hotel_room_spec**  | ✅ 数据库表 | ❌          |
| **fangtai_hotel**    | ❌          | ✅ 本地缓存 |
| **fangtai_token**    | ❌          | ✅ 本地缓存 |
| **fangtai_operater** | ❌          | ✅ 本地缓存 |

### 关系说明

```
数据库表 hotel
    ↓ 登录时查询
服务器返回 hotel 数据
    ↓ 存储到本地
本地缓存 fangtai_hotel
    ↓ 读取 hotel_id
查询数据库 hotel_room_spec
```

## 🔗 相关代码位置

| 功能           | 文件                                            | 行号    |
| -------------- | ----------------------------------------------- | ------- |
| 登录时设置     | `pages/fangtai/login.vue`                       | 122     |
| 切换酒店时更新 | `pages/fangtai/components/FangtaiNavHeader.vue` | 346     |
| OCR 页面读取   | `pages/fangtai/ocr-preview.vue`                 | 576     |
| 检查登录状态   | `pages/fangtai/ocr-preview.vue`                 | 572-587 |

## 💡 调试技巧

### 快速检查缓存

```javascript
// 在浏览器控制台执行
console.log('Token:', uni.getStorageSync('fangtai_token'))
console.log('操作员:', uni.getStorageSync('fangtai_operater'))
console.log('酒店:', uni.getStorageSync('fangtai_hotel'))
```

### 模拟登录状态

```javascript
// 仅用于测试，不要在生产环境使用
uni.setStorageSync('fangtai_hotel', {
  hotel_id: 'hotel_test_001',
  name: '测试酒店',
  // ... 其他字段
})
```

---

**创建时间**：2024-12-16
**文档类型**：技术说明
