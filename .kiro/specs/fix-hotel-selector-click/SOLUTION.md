# 酒店选择器完整解决方案

## 问题总结

根据代码分析和截图，酒店选择器存在以下问题：

1. ❌ 过早更新响应式状态（第 332 行）
2. ❌ 异步回调中的状态恢复失效
3. ❌ 状态修改后提前返回
4. ❌ 缺少数据类型验证
5. ❌ 缺少数据结构验证

## 完整修复代码

### 修复后的 `onHotelChange` 方法

```javascript
async onHotelChange(e) {
  console.log('=== 酒店选择器触发 ===')

  // 1. 获取并验证索引（确保是数字类型）
  const pendingIndex = parseInt(e.detail.value, 10)
  console.log('选择的索引:', pendingIndex, '类型:', typeof pendingIndex)

  // 2. 边界检查
  if (isNaN(pendingIndex) || pendingIndex < 0 || pendingIndex >= this.hotelList.length) {
    console.error('无效的索引:', pendingIndex, '有效范围: 0-' + (this.hotelList.length - 1))
    uni.showToast({ title: '选择无效', icon: 'none' })
    return
  }

  // 3. 获取并验证酒店对象
  const newHotel = this.hotelList[pendingIndex]
  console.log('选择的酒店:', newHotel)

  if (!newHotel) {
    console.error('酒店对象不存在')
    uni.showToast({ title: '酒店数据错误', icon: 'none' })
    return
  }

  if (!newHotel.hotel_id) {
    console.error('酒店缺少 hotel_id 字段:', newHotel)
    uni.showToast({ title: '酒店数据不完整', icon: 'none' })
    return
  }

  if (!newHotel.name) {
    console.error('酒店缺少 name 字段:', newHotel)
    uni.showToast({ title: '酒店名称缺失', icon: 'none' })
    return
  }

  // 4. 检查是否选择了相同的酒店（类型安全比较）
  const currentHotelId = String(this.hotelInfo.hotel_id)
  const newHotelId = String(newHotel.hotel_id)

  if (currentHotelId === newHotelId) {
    console.log('选择了当前酒店，无需切换')
    return
  }

  console.log('准备切换酒店:', {
    from: { id: currentHotelId, name: this.hotelInfo.name },
    to: { id: newHotelId, name: newHotel.name }
  })

  // 5. 显示确认对话框
  // 注意：此时不更新 selectedHotelIndex，所以 picker 保持原值
  uni.showModal({
    title: '切换酒店',
    content: `确认切换到"${newHotel.name}"？`,
    success: async (res) => {
      console.log('用户选择:', res.confirm ? '确认' : '取消')

      if (res.confirm) {
        // 用户确认 - 执行切换
        await this.performHotelSwitch(pendingIndex, newHotel)
      } else {
        // 用户取消 - 什么都不做
        // picker 会自动保持原来的 selectedHotelIndex 值
        console.log('用户取消切换，保持当前酒店')
      }
    },
    fail: (err) => {
      console.error('显示确认对话框失败:', err)
    }
  })
}
```

### 新增：`performHotelSwitch` 方法

```javascript
async performHotelSwitch(newIndex, newHotel) {
  console.log('=== 开始执行酒店切换 ===')

  try {
    const oldHotelName = this.hotelInfo.name
    const oldHotelId = this.hotelInfo.hotel_id

    // 1. 更新响应式状态（只在确认后才更新）
    this.selectedHotelIndex = newIndex
    this.hotelInfo = newHotel
    console.log('已更新组件状态')

    // 2. 持久化到本地存储
    try {
      uni.setStorageSync('fangtai_hotel', newHotel)
      console.log('已更新本地存储')
    } catch (storageErr) {
      console.error('本地存储更新失败:', storageErr)
      throw new Error('保存失败，请重试')
    }

    // 3. 更新后端记录
    try {
      await this.updateLastChanelHotel(newHotel)
      console.log('已更新后端记录')
    } catch (updateErr) {
      console.error('更新后端失败:', updateErr)
      // 不抛出错误，继续执行（后端更新失败不影响切换）
    }

    // 4. 记录日志
    try {
      await this.logHotelSwitch(oldHotelName, newHotel.name, newHotel.hotel_id)
      console.log('已记录切换日志')
    } catch (logErr) {
      console.error('记录日志失败:', logErr)
      // 不抛出错误，继续执行（日志失败不影响切换）
    }

    // 5. 显示成功提示
    uni.showToast({
      title: '已切换到' + newHotel.name,
      icon: 'success',
      duration: 1500
    })

    // 6. 延迟后重新加载页面
    console.log('准备重新加载页面...')
    setTimeout(() => {
      uni.reLaunch({
        url: '/pages/fangtai/index',
        fail: (err) => {
          console.error('页面重载失败:', err)
          // 尝试使用 redirectTo 作为备选
          uni.redirectTo({
            url: '/pages/fangtai/index',
            fail: (err2) => {
              console.error('页面跳转失败:', err2)
            }
          })
        }
      })
    }, 500)

  } catch (e) {
    console.error('切换酒店失败:', e)

    // 显示错误提示
    uni.showToast({
      title: e.message || '切换失败',
      icon: 'none',
      duration: 2000
    })

    // 注意：不需要恢复 selectedHotelIndex
    // 因为页面会重新加载，会从 storage 重新读取正确的状态
  }
}
```

### 新增：`updateLastChanelHotel` 方法

```javascript
async updateLastChanelHotel(newHotel) {
  const accountType = this.operaterInfo.is_group_admin
    ? 'hotel_group'
    : 'hotel_operater'

  console.log('更新最后选择的酒店:', {
    accountType,
    operater_id: this.operaterInfo.operater_id,
    hotel_id: newHotel.hotel_id
  })

  const result = await uniCloud.callFunction({
    name: 'fangtai-operater-login',
    data: {
      action: 'updateLastChanelHotel',
      account_type: accountType,
      operater_id: this.operaterInfo.operater_id,
      group_id: this.operaterInfo.group_id,
      hotel_id: newHotel.hotel_id,
    },
  })

  console.log('后端更新结果:', result)

  // 更新本地 operaterInfo
  this.operaterInfo.last_chanel_hotel_id = newHotel.hotel_id
  uni.setStorageSync('fangtai_operater', this.operaterInfo)
}
```

### 新增：`logHotelSwitch` 方法

```javascript
async logHotelSwitch(oldName, newName, newHotelId) {
  const db = uniCloud.database()
  const now = Date.now()

  const formatTimeStr = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).replace(/\//g, '-')
  }

  const logData = {
    logs_id: 'LOG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    logs_time: now,
    hotel_id: newHotelId,
    logs_time_str: formatTimeStr(now),
    operater_id: this.operaterInfo.operater_id,
    action: '切换酒店',
    detail: {
      remark: `从"${oldName}"切换到"${newName}"`,
    },
  }

  console.log('记录日志:', logData)

  const result = await db.collection('hotel_operater_logs').add(logData)
  console.log('日志记录结果:', result)
}
```

### 修复：`created` 钩子中的初始化

```javascript
created() {
  console.log('=== FangtaiNavHeader 组件初始化 ===')

  try {
    // 读取本地存储
    this.hotelInfo = uni.getStorageSync('fangtai_hotel') || {}
    this.operaterInfo = uni.getStorageSync('fangtai_operater') || {}
    this.hotelList = uni.getStorageSync('fangtai_hotels') || []

    console.log('本地存储数据:', {
      hotelInfo: this.hotelInfo,
      hotelList: this.hotelList.map(h => ({ hotel_id: h.hotel_id, name: h.name }))
    })

    // 验证数据
    if (!Array.isArray(this.hotelList)) {
      console.error('hotelList 不是数组:', this.hotelList)
      this.hotelList = []
    }

    if (this.hotelList.length === 0) {
      console.warn('hotelList 为空')
      return
    }

    if (!this.hotelInfo || !this.hotelInfo.hotel_id) {
      console.warn('hotelInfo 无效:', this.hotelInfo)
      // 默认选择第一个酒店
      this.selectedHotelIndex = 0
      return
    }

    // 计算当前酒店的索引（类型安全比较）
    const currentHotelId = String(this.hotelInfo.hotel_id)
    const index = this.hotelList.findIndex(
      (h) => String(h.hotel_id) === currentHotelId
    )

    console.log('索引计算:', {
      currentHotelId,
      foundIndex: index,
      hotelIds: this.hotelList.map(h => String(h.hotel_id))
    })

    if (index >= 0) {
      this.selectedHotelIndex = index
      console.log('设置 selectedHotelIndex 为:', index)
    } else {
      console.warn('未找到当前酒店，使用默认索引 0')
      this.selectedHotelIndex = 0
    }

  } catch (e) {
    console.error('读取登录信息失败:', e)
    this.hotelList = []
    this.selectedHotelIndex = 0
  }
}
```

## 关键改进点

### 1. ✅ 延迟状态更新

- **之前**: 在 `onHotelChange` 开始就更新 `selectedHotelIndex`
- **现在**: 使用局部变量 `pendingIndex`，只在用户确认后才更新

### 2. ✅ 数据类型验证

- **之前**: 直接使用 `e.detail.value`，可能是字符串
- **现在**: 使用 `parseInt()` 确保是数字类型

### 3. ✅ 边界检查

- **之前**: 没有检查索引是否有效
- **现在**: 检查索引范围和 NaN

### 4. ✅ 对象验证

- **之前**: 假设酒店对象总是有效的
- **现在**: 检查对象存在性和必需字段

### 5. ✅ 类型安全比较

- **之前**: 直接比较 `hotel_id`，可能类型不匹配
- **现在**: 转换为字符串后比较

### 6. ✅ 移除不必要的状态恢复

- **之前**: 在取消和错误时尝试恢复 `selectedHotelIndex`
- **现在**: 不需要恢复，因为从未更新过

### 7. ✅ 完善的错误处理

- **之前**: 错误处理不完整
- **现在**: 每个步骤都有 try-catch 和日志

### 8. ✅ 详细的调试日志

- **之前**: 日志很少
- **现在**: 每个关键步骤都有日志输出

## 测试验证清单

修复后需要测试以下场景：

### 基本功能

- [ ] 打开 picker，能看到所有酒店列表
- [ ] 选择不同酒店，点击"确认" → 成功切换
- [ ] 选择不同酒店，点击"取消" → 保持原酒店
- [ ] 选择当前酒店 → 不显示确认框

### 边界情况

- [ ] hotelList 为空 → 不显示 picker
- [ ] hotelList 只有一个酒店 → 显示文本而非 picker
- [ ] 选择的酒店对象无效 → 显示错误提示
- [ ] hotel_id 类型不一致 → 仍能正确匹配

### 错误处理

- [ ] 本地存储失败 → 显示错误提示
- [ ] 后端更新失败 → 仍能切换（降级处理）
- [ ] 日志记录失败 → 不影响切换
- [ ] 页面重载失败 → 尝试备选方案

### 平台兼容性

- [ ] H5 浏览器 → 正常工作
- [ ] 微信小程序 → 正常工作
- [ ] iOS App → 正常工作
- [ ] Android App → 正常工作

### 性能和体验

- [ ] 快速连续点击 → 不出现状态错误
- [ ] 切换过程流畅 → 无明显卡顿
- [ ] 错误提示友好 → 用户能理解
- [ ] 日志完整 → 便于调试

## 实施步骤

1. **备份原文件**

   ```bash
   cp pages/fangtai/components/FangtaiNavHeader.vue pages/fangtai/components/FangtaiNavHeader.vue.backup
   ```

2. **应用修复**

   - 替换 `onHotelChange` 方法
   - 添加 `performHotelSwitch` 方法
   - 添加 `updateLastChanelHotel` 方法
   - 添加 `logHotelSwitch` 方法
   - 更新 `created` 钩子

3. **测试验证**

   - 在开发环境测试所有场景
   - 检查控制台日志
   - 验证数据持久化

4. **部署上线**
   - 代码审查
   - 发布到测试环境
   - 用户验收测试
   - 发布到生产环境

## 回滚方案

如果修复后出现问题：

1. **立即回滚**

   ```bash
   cp pages/fangtai/components/FangtaiNavHeader.vue.backup pages/fangtai/components/FangtaiNavHeader.vue
   ```

2. **分析日志**

   - 查看控制台输出
   - 检查错误信息
   - 定位具体问题

3. **修复并重新部署**
   - 针对性修复
   - 重新测试
   - 再次部署
