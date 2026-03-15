/**
 * 添加 OCR 账号脚本
 * 
 * 使用方法：
 * 1. 打开浏览器控制台（F12）
 * 2. 复制下面的代码并执行
 * 3. 根据提示输入 API Key 和 Secret Key
 */

// ==================== 方法 1: 添加百度 OCR 账号 ====================

async function addBaiduAccount() {
  const apiKey = prompt('请输入百度 OCR 的 API Key:');
  const secretKey = prompt('请输入百度 OCR 的 Secret Key:');
  
  if (!apiKey || !secretKey) {
    console.error('❌ API Key 或 Secret Key 不能为空');
    return;
  }
  
  try {
    const result = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'account',
        method: 'add',
        data: {
          provider: 'baidu',
          account_name: '百度OCR主账号',
          api_key: apiKey,
          secret_key: secretKey,
          daily_limit: 500,
          monthly_limit: 0,
          priority: 1,
          hotel_id: '',  // 空字符串表示全局账号
          notes: '百度OCR免费版，每日500次'
        }
      }
    });
    
    console.log('✅ 添加成功:', result);
    alert('百度 OCR 账号添加成功！');
  } catch (e) {
    console.error('❌ 添加失败:', e);
    alert('添加失败: ' + e.message);
  }
}

// ==================== 方法 2: 添加阿里云 OCR 账号 ====================

async function addAliyunAccount() {
  const apiKey = prompt('请输入阿里云 OCR 的 AccessKey ID:');
  const secretKey = prompt('请输入阿里云 OCR 的 AccessKey Secret:');
  const region = prompt('请输入阿里云区域（默认: cn-hangzhou）:', 'cn-hangzhou');
  
  if (!apiKey || !secretKey) {
    console.error('❌ AccessKey ID 或 AccessKey Secret 不能为空');
    return;
  }
  
  try {
    const result = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'account',
        method: 'add',
        data: {
          provider: 'aliyun',
          account_name: '阿里云OCR主账号',
          api_key: apiKey,
          secret_key: secretKey,
          region: region || 'cn-hangzhou',
          daily_limit: 0,  // 阿里云没有每日限额
          monthly_limit: 500,  // 每月500次
          priority: 2,
          hotel_id: '',  // 空字符串表示全局账号
          notes: '阿里云OCR免费版，每月500次'
        }
      }
    });
    
    console.log('✅ 添加成功:', result);
    alert('阿里云 OCR 账号添加成功！');
  } catch (e) {
    console.error('❌ 添加失败:', e);
    alert('添加失败: ' + e.message);
  }
}

// ==================== 方法 3: 查询已有账号 ====================

async function listAccounts() {
  try {
    const result = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'account',
        method: 'list',
        data: {}
      }
    });
    
    console.log('📋 账号列表:', result.result.data);
    
    if (result.result.data && result.result.data.length > 0) {
      console.table(result.result.data.map(account => ({
        '账号名称': account.account_name,
        '服务商': account.provider,
        '状态': account.status,
        '优先级': account.priority,
        '每日限额': account.daily_limit,
        '每月限额': account.monthly_limit,
        '备注': account.notes
      })));
    } else {
      console.log('⚠️ 暂无账号');
    }
  } catch (e) {
    console.error('❌ 查询失败:', e);
  }
}

// ==================== 方法 4: 测试账号是否可用 ====================

async function testAccount() {
  try {
    // 上传一个测试图片（1x1 像素的透明 PNG）
    const testImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    
    const result = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'recognize',
        data: {
          images: [testImage],
          hotel_id: ''
        }
      }
    });
    
    console.log('✅ 测试成功:', result);
    alert('OCR 账号可用！');
  } catch (e) {
    console.error('❌ 测试失败:', e);
    alert('测试失败: ' + e.message);
  }
}

// ==================== 方法 5: 删除账号 ====================

async function deleteAccount(accountId) {
  if (!accountId) {
    console.error('❌ 请提供账号 ID');
    return;
  }
  
  const confirmed = confirm('确定要删除这个账号吗？');
  if (!confirmed) {
    return;
  }
  
  try {
    const result = await uniCloud.callFunction({
      name: 'ocr-manage-pc',
      data: {
        action: 'account',
        method: 'delete',
        data: {
          id: accountId
        }
      }
    });
    
    console.log('✅ 删除成功:', result);
    alert('账号已删除');
  } catch (e) {
    console.error('❌ 删除失败:', e);
    alert('删除失败: ' + e.message);
  }
}

// ==================== 使用说明 ====================

console.log(`
╔════════════════════════════════════════════════════════════╗
║                   OCR 账号管理脚本                          ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  可用命令：                                                 ║
║                                                            ║
║  1. addBaiduAccount()     - 添加百度 OCR 账号              ║
║  2. addAliyunAccount()    - 添加阿里云 OCR 账号            ║
║  3. listAccounts()        - 查询已有账号                   ║
║  4. testAccount()         - 测试账号是否可用               ║
║  5. deleteAccount(id)     - 删除指定账号                   ║
║                                                            ║
║  快速开始：                                                 ║
║  1. 执行 addBaiduAccount() 添加百度账号                    ║
║  2. 执行 listAccounts() 查看账号列表                       ║
║  3. 执行 testAccount() 测试账号                            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

// ==================== 快捷方式 ====================

// 如果你想直接添加账号，取消下面的注释并填入你的密钥：

/*
(async () => {
  await uniCloud.callFunction({
    name: 'ocr-manage-pc',
    data: {
      action: 'account',
      method: 'add',
      data: {
        provider: 'baidu',
        account_name: '百度OCR主账号',
        api_key: '你的API_KEY',           // 替换这里
        secret_key: '你的SECRET_KEY',     // 替换这里
        daily_limit: 500,
        monthly_limit: 0,
        priority: 1,
        hotel_id: '',
        notes: '百度OCR免费版'
      }
    }
  }).then(result => {
    console.log('✅ 添加成功:', result);
  }).catch(e => {
    console.error('❌ 添加失败:', e);
  });
})();
*/
