# 云函数整合实施指南

## 📋 项目概述

将旧系统的 44 个独立云函数整合到一个统一的 `old_hou_manage` 云函数中，通过 `action` 参数路由到不同的功能模块。

## 🎯 整合目标

- **简化管理**：从 48 个云函数减少到 5 个（减少 90%）
- **统一调用**：使用统一的调用方式和错误处理
- **便于维护**：模块化设计，代码结构清晰
- **保持兼容**：保持原有业务逻辑和数据结构不变

## 📊 当前进度

### 已完成 ✅

- **基础架构**：主入口文件、模块化结构、路由机制
- **登录模块**：1/1 功能（100%）
- **酒店管理模块**：7/7 功能（100%）

### 待完成 ⏳

- **仪表盘模块**：0/3 功能
- **房间管理模块**：0/6 功能
- **财务管理模块**：0/4 功能
- **订单管理模块**：0/7 功能
- **人员管理模块**：0/5 功能
- **商品管理模块**：0/5 功能
- **房间规格模块**：0/5 功能
- **测试模块**：0/1 功能

**总进度：8/44（18%）**

## 🗂️ 文件结构

```
uniCloud-aliyun/cloudfunctions/old_hou_manage/
├── index.js              # 主入口文件（已完成）
├── package.json          # 依赖配置（已完成）
├── README.md            # 云函数说明文档（已完成）
└── modules/             # 功能模块目录
    ├── login.js         # ✅ 登录模块（已完成）
    ├── hotel.js         # ✅ 酒店管理模块（已完成）
    ├── dashboard.js     # ⏳ 仪表盘模块（待完成）
    ├── room.js          # ⏳ 房间管理模块（待完成）
    ├── finance.js       # ⏳ 财务管理模块（待完成）
    ├── order.js         # ⏳ 订单管理模块（待完成）
    ├── person.js        # ⏳ 人员管理模块（待完成）
    ├── product.js       # ⏳ 商品管理模块（待完成）
    ├── room-spec.js     # ⏳ 房间规格模块（待完成）
    └── test.js          # ⏳ 测试模块（待完成）
```

## 🔧 实施步骤

### 阶段一：完成云函数代码整合 ⏳

#### 1. 仪表盘模块（3 个功能）

**需要迁移的云函数：**

- `get-dashboard-statistics` - 获取仪表盘统计
- `get-system-settings` - 获取系统设置
- `update-system-setting` - 更新系统设置

**操作步骤：**

```bash
# 1. 读取原云函数代码
# 2. 提取核心逻辑到 modules/dashboard.js
# 3. 测试功能是否正常
```

#### 2. 房间管理模块（6 个功能）

**需要迁移的云函数：**

- `get-hotel-room-list` - 获取酒店房间列表
- `delete-hotel-room` - 删除酒店房间
- `get-room-specs` - 获取房间规格列表
- `get-room-detail` - 获取房间详情
- `update-hotel-room` - 更新酒店房间
- `add-hotel-room` - 添加酒店房间

#### 3. 财务管理模块（4 个功能）

**需要迁移的云函数：**

- `get-recharge-records` - 获取充值记录
- `update-hotel-balance` - 更新酒店余额
- `get-deposit-records` - 获取押金记录
- `update-hotel-deposit` - 更新酒店押金

#### 4. 订单管理模块（7 个功能）

**需要迁移的云函数：**

- `getOrderList` - 获取订单列表
- `getAreaList` - 获取区域列表（旧版）
- `auto_audit_order` - 自动审核订单
- `getOrderDetail` - 获取订单详情
- `getOrderRoomDetails` - 获取订单房间详情
- `saveRoomAssignments` - 保存房间分配
- `getCleanerDailyStats2` - 获取清洁工每日统计

#### 5. 人员管理模块（5 个功能）

**需要迁移的云函数：**

- `getPersonList` - 获取人员列表
- `deletePerson` - 删除人员
- `getPersonDetail` - 获取人员详情
- `updatePerson` - 更新人员
- `addPerson` - 添加人员

#### 6. 商品管理模块（5 个功能）

**需要迁移的云函数：**

- `get-task-product-list` - 获取任务商品列表
- `delete-task-product` - 删除任务商品
- `get-product-specs` - 获取商品规格
- `save-product-specs` - 保存商品规格
- `get-task-product-detail` - 获取任务商品详情

#### 7. 房间规格模块（5 个功能）

**需要迁移的云函数：**

- `getRoomSpecs` - 获取房间规格
- `deleteRoomSpec` - 删除房间规格
- `getRoomSpecDetail` - 获取房间规格详情
- `updateRoomSpec` - 更新房间规格
- `addRoomSpec` - 添加房间规格

#### 8. 测试模块（1 个功能）

**需要迁移的云函数：**

- `fix-duplicate-balance-records` - 修复重复余额记录

### 阶段二：更新前端代码 ⏳

#### 需要更新的页面目录

```
pages/old/
├── announcement/
├── area/
├── cleaner/
├── common/
├── gateway/
├── hotel/           # 酒店管理页面
├── index/           # 首页
├── login/           # 登录页面
├── order/           # 订单管理页面
├── person/          # 人员管理页面
├── product/         # 商品管理页面
├── room-spec/       # 房间规格页面
└── test/            # 测试页面
```

#### 更新方法

**查找所有云函数调用：**

```javascript
// 搜索模式
uniCloud.callFunction({
  name: '旧云函数名',
  data: { ... }
})
```

**替换为新的调用方式：**

```javascript
// 新的调用方式
uniCloud.callFunction({
  name: 'old_hou_manage',
  data: {
    action: '旧云函数名', // 添加 action 参数
    ...其他参数,
  },
})
```

#### 批量替换脚本

可以创建一个 PowerShell 脚本来辅助替换：

```powershell
# update-cloud-function-calls.ps1
# 批量更新云函数调用方式

$oldFunctions = @(
    'admin-login',
    'get-dashboard-statistics',
    'get-hotel-list',
    # ... 其他云函数名
)

foreach ($func in $oldFunctions) {
    Write-Host "正在更新 $func 的调用..."
    # 使用正则表达式查找和替换
}
```

### 阶段三：测试验证 ⏳

#### 1. 单元测试

**测试每个模块的功能：**

```javascript
// 在 uniCloud 控制台测试
{
  "action": "get-hotel-list",
  "hotel_name": "",
  "page": 1,
  "pageSize": 20
}
```

#### 2. 集成测试

**测试前端页面功能：**

- 登录功能
- 酒店管理（增删改查）
- 订单管理
- 人员管理
- 财务管理
- 其他功能

#### 3. 性能测试

- 响应时间对比
- 并发测试
- 数据准确性验证

### 阶段四：部署上线 ⏳

#### 1. 上传云函数

```bash
# 在 HBuilderX 中
# 右键 old_hou_manage 文件夹
# 选择"上传部署"
```

#### 2. 灰度发布

- 先在测试环境验证
- 小范围用户测试
- 收集反馈
- 修复问题

#### 3. 全量发布

- 更新所有前端代码
- 发布新版本
- 监控运行状态

### 阶段五：清理工作 ⏳

#### 1. 删除旧云函数

**按照 `CLOUD_FUNCTIONS_TO_DELETE.md` 清单删除：**

```
登录模块：
☐ admin-login

仪表盘模块：
☐ get-dashboard-statistics
☐ get-system-settings
☐ update-system-setting

酒店管理模块：
☐ get-hotel-list
☐ get-hotel-detail
☐ add-hotel
☐ update-hotel
☐ delete-hotel
☐ get-area-list
☐ get-marketer-list

... (其他模块)
```

#### 2. 更新文档

- 更新 README.md
- 更新 API 文档
- 更新部署文档

#### 3. 归档备份

- 备份旧云函数代码
- 保存迁移记录
- 更新版本历史

## 📝 代码迁移模板

### 从原云函数提取代码

```javascript
// 原云函数：uniCloud-aliyun/cloudfunctions/xxx/index.js
'use strict'
exports.main = async (event, context) => {
  const db = uniCloud.database()
  // ... 业务逻辑
  return { code: 0, message: '成功', data: result }
}
```

### 迁移到模块文件

```javascript
// modules/xxx.js
'use strict'

async function xxxFunction(event, db, dbCmd, $) {
  // 复制原云函数的业务逻辑
  // 注意：db, dbCmd, $ 已经作为参数传入

  try {
    // ... 业务逻辑
    return { code: 0, message: '成功', data: result }
  } catch (e) {
    console.error('[模块名] 操作失败:', e)
    return { code: -1, message: '操作失败: ' + e.message }
  }
}

module.exports = {
  xxxFunction,
}
```

## ⚠️ 注意事项

### 1. 不要删除的云函数

以下云函数被 `pages/fangtai/` 使用，**不要删除**：

- `fangtai-manage`
- `fangtai_cleaner_manage`
- `ttlock-manager`
- `operater-manage`

### 2. 保持业务逻辑不变

- 只是整合，不修改逻辑
- 保持数据库操作一致
- 保持返回格式一致
- 保持错误处理方式

### 3. 错误处理

```javascript
// 统一的错误返回格式
{
  code: -1,        // 错误码（0 表示成功，非 0 表示失败）
  message: '错误信息',
  data: null       // 可选的数据
}
```

### 4. 日志记录

```javascript
// 记录关键操作
console.log('[模块名] 操作描述:', 参数)
console.error('[模块名] 错误描述:', 错误对象)
```

## 🔍 测试清单

### 登录模块 ✅

- [x] admin-login - 管理员登录

### 酒店管理模块 ✅

- [x] get-hotel-list - 获取酒店列表
- [x] get-hotel-detail - 获取酒店详情
- [x] add-hotel - 添加酒店
- [x] update-hotel - 更新酒店
- [x] delete-hotel - 删除酒店
- [x] get-area-list - 获取区域列表
- [x] get-marketer-list - 获取市场负责人列表

### 仪表盘模块 ⏳

- [ ] get-dashboard-statistics - 获取仪表盘统计
- [ ] get-system-settings - 获取系统设置
- [ ] update-system-setting - 更新系统设置

### 房间管理模块 ⏳

- [ ] get-hotel-room-list - 获取酒店房间列表
- [ ] delete-hotel-room - 删除酒店房间
- [ ] get-room-specs - 获取房间规格列表
- [ ] get-room-detail - 获取房间详情
- [ ] update-hotel-room - 更新酒店房间
- [ ] add-hotel-room - 添加酒店房间

### 财务管理模块 ⏳

- [ ] get-recharge-records - 获取充值记录
- [ ] update-hotel-balance - 更新酒店余额
- [ ] get-deposit-records - 获取押金记录
- [ ] update-hotel-deposit - 更新酒店押金

### 订单管理模块 ⏳

- [ ] getOrderList - 获取订单列表
- [ ] getAreaList - 获取区域列表（旧版）
- [ ] auto_audit_order - 自动审核订单
- [ ] getOrderDetail - 获取订单详情
- [ ] getOrderRoomDetails - 获取订单房间详情
- [ ] saveRoomAssignments - 保存房间分配
- [ ] getCleanerDailyStats2 - 获取清洁工每日统计

### 人员管理模块 ⏳

- [ ] getPersonList - 获取人员列表
- [ ] deletePerson - 删除人员
- [ ] getPersonDetail - 获取人员详情
- [ ] updatePerson - 更新人员
- [ ] addPerson - 添加人员

### 商品管理模块 ⏳

- [ ] get-task-product-list - 获取任务商品列表
- [ ] delete-task-product - 删除任务商品
- [ ] get-product-specs - 获取商品规格
- [ ] save-product-specs - 保存商品规格
- [ ] get-task-product-detail - 获取任务商品详情

### 房间规格模块 ⏳

- [ ] getRoomSpecs - 获取房间规格
- [ ] deleteRoomSpec - 删除房间规格
- [ ] getRoomSpecDetail - 获取房间规格详情
- [ ] updateRoomSpec - 更新房间规格
- [ ] addRoomSpec - 添加房间规格

### 测试模块 ⏳

- [ ] fix-duplicate-balance-records - 修复重复余额记录

## 📞 问题反馈

如遇到问题，请记录以下信息：

1. 出错的 action 名称
2. 传入的参数
3. 错误信息
4. 复现步骤

## 📅 时间规划

- **第 1 周**：完成剩余模块代码迁移（36 个功能）
- **第 2 周**：更新前端代码，完成测试
- **第 3 周**：灰度发布，收集反馈
- **第 4 周**：全量发布，清理旧云函数

## 🎉 预期收益

1. **管理简化**：云函数数量从 48 个减少到 5 个
2. **代码清晰**：模块化设计，便于维护
3. **调用统一**：统一的调用方式和错误处理
4. **性能提升**：减少云函数冷启动次数
5. **成本降低**：减少云函数资源占用

---

**创建时间：** 2024-12-20  
**当前状态：** 进行中（18% 完成）  
**下一步：** 继续完成剩余模块的代码迁移
