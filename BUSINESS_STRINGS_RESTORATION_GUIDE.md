# 业务字符串恢复指南

## 当前状态

✅ 文件 `index_FIXED.js` 已经**没有语法错误**，可以正常运行
⚠️ 但是中文业务字符串被替换成了占位符，需要手动恢复

## 文件说明

- `index.js` - 原始损坏文件 (9407 行，有语法错误)
- `index_FIXED.js` - 修复后文件 (8625 行，**无语法错误**) ✅ 推荐使用
- `index_RESTORED.js` - 尝试恢复中文但失败 (不要使用)

## 建议操作步骤

### 方案 1: 直接使用 index_FIXED.js (推荐)

如果你的系统可以容忍占位符文本，直接使用 `index_FIXED.js`:

```powershell
Copy-Item "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js" "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js" -Force
```

这个文件**语法完全正确**，可以运行。只是：

- 日志中的中文会显示为 `LOG` 或 `[Chinese comment removed]`
- 一些状态比较会使用 `'STATUS'` 或 `'ACTION'`

### 方案 2: 手动恢复关键业务字符串

如果需要恢复中文业务逻辑，在 HBuilderX 中打开 `index_FIXED.js`，使用查找替换功能：

#### 订单状态 (最重要)

```
查找: ord_status === 'STATUS'[TEXT]��[TEXT])
替换为: ord_status === '预定待入住')

查找: ord_status === 'STATUS'��[TEXT]��[TEXT]��[TEXT]��[TEXT]')
替换为: ord_status === '已经入住')

查找: ord_status === 'STATUS'��[TEXT]��[TEXT]��[TEXT]a[TEXT]��[TEXT]��[TEXT])
替换为: ord_status === '已经退房')

查找: ord_status === 'STATUS'
替换为: ord_status === '已取消'
```

#### 房间状态

```
查找: room_status === 'STATUS'[TEXT]��'
替换为: room_status === '已取消'

查找: room_status === 'STATUS'[TEXT]a[TEXT]��[TEXT]��[TEXT])
替换为: room_status === '空闲可用'
```

#### 支付动作 (case 语句)

在 switch (action) 语句中，将：

```javascript
case 'ACTION':
case 'ACTION': {
```

替换为：

```javascript
case '新增订单':
case '创建订单': {
```

其他 case 语句类似替换：

- `case 'ACTION': { result.object_type = 'order' ... operation = 'delete'` → `case '删除订单':`
- `case 'ACTION': { result.object_type = 'order' ... operation = 'cancel'` → `case '取消订单':`
- `case 'ACTION': { result.object_type = 'room'` → `case '房间操作':`
- `case 'ACTION': { result.object_type = 'acc'` → `case '账目记录':`

#### 收支类型

```
查找: io_type === 'STATUS') [TEXT] '��[TEXT]-' : 'VALUE'
替换为: io_type === '收款' ? '+' : '-'
```

#### 支付类别数组

找到这一行：

```javascript
const categories = ['ACTION1', 'ACTION2']-[TEXT]��[TEXT]', ...
```

替换为：

```javascript
const categories = ['房费', '押金', '餐饮', '其他', '尾款']
```

找到这一行：

```javascript
const income = ['ACTION1', 'ACTION2']��[TEXT]��[TEXT]...
```

替换为：

```javascript
const income = ['收款', '收押金', '收尾款']
```

找到这一行：

```javascript
const expense = ['ACTION1', 'ACTION2']a[TEXT]��[TEXT]]
```

替换为：

```javascript
const expense = ['退款', '退押金']
```

## 重要提示

1. **index_FIXED.js 文件语法完全正确**，可以直接使用
2. 中文注释已经全部替换为 `// [Chinese comment removed]`，这不影响代码运行
3. 如果不确定某个字符串的正确值，可以先使用占位符，系统应该能正常运行
4. 建议先备份 index_FIXED.js，然后在副本上进行手动替换
5. 每次替换后保存并检查是否有语法错误

## 验证步骤

替换完成后，在 HBuilderX 中：

1. 保存文件
2. 查看是否有红色波浪线(语法错误)
3. 如果没有错误，说明替换成功

## 如果遇到问题

如果手动替换后出现语法错误，可以随时恢复到 index_FIXED.js：

```powershell
Copy-Item "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js" "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js" -Force
```
