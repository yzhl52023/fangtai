'use strict';

/**
 * PC端 OCR 管理云函数
 * 功能：图片识别、账号管理、统计查询、模板管理
 * 
 * 基于移动端 OCR 系统实现
 * 支持百度 OCR 和阿里云 OCR
 */

const crypto = require('crypto');

exports.main = async (event, context) => {
  const { action, data } = event;
  
  // 获取数据库引用
  const db = uniCloud.database();
  const dbCmd = db.command;
  
  try {
    switch (action) {
      case 'recognize':
        return await recognizeImage(data, db, dbCmd);
      
      case 'account':
        return await manageAccount(data, db, dbCmd);
      
      case 'stats':
        return await getStats(data, db, dbCmd);
      
      case 'template':
        return await manageTemplate(data, db, dbCmd);
      
      default:
        return {
          code: -1,
          message: '未知的操作类型: ' + action
        };
    }
  } catch (e) {
    console.error('云函数执行失败:', e);
    return {
      code: -1,
      message: '服务器错误',
      error: e.message
    };
  }
};


// ==================== 常量定义 ====================

// 正则表达式
const REGEX_CHINESE_NAME = /^[\u4e00-\u9fa5]{2,15}(·[\u4e00-\u9fa5]{2,})?$/;
const REGEX_MIXED_NAME = /^[\u4e00-\u9fa5a-zA-Z\s]{2,30}$/;
const REGEX_PHONE = /^1[3-9]\d{9}$/;
const REGEX_DATE = /^\d{4}[-\/年]\d{1,2}[-\/月]\d{1,2}[日]?$/;
const REGEX_DATE_RANGE = /(\d{4})[年\-\/](\d{1,2})[月\-\/](\d{1,2})[日]?\s*[至到\-~]\s*(\d{4})[年\-\/](\d{1,2})[月\-\/](\d{1,2})[日]?/;
const REGEX_ROOM_NAME = /^.*(房|床|套房|标准|豪华|经济|大床|双床|单人|双人|三人|家庭|亲子|蜜月|商务|行政|总统).{6,}$/;
const REGEX_PRICE = /[¥￥]\s*(\d+(?:\.\d{1,2})?)/;

// 订单来源关键词映射
const ORDER_SOURCE_KEYWORDS = {
  '携程': '携程', 'ctrip': '携程',
  '去哪儿': '去哪儿网', 'qunar': '去哪儿网',
  '飞猪': '飞猪', 'fliggy': '飞猪',
  '美团': '美团', 'meituan': '美团',
  '艺龙': '艺龙', 'elong': '艺龙',
  '同程': '同城', 'tongcheng': '同城',
  '途家': '途家', 'tujia': '途家',
  '大众点评': '大众点评', 'dianping': '大众点评',
  'booking': 'booking',
  '小猪': '小猪短租',
  '智行': '智行'
};

// 付款方式关键词映射
const PAYMENT_TYPE_KEYWORDS = {
  '到店': '到店现付', '现付': '到店现付',
  '担保': '已担保',
  '预付': '全额预付', '全额': '全额预付',
  '会员卡': '会员卡预付'
};

// 姓名排除词列表
const NAME_EXCLUDE_WORDS = [
  '酒店', '房间', '订单', '客房', '预订', '入住', '离店', '预订客房', '已接单',
  '联系号码', '订单来源', '付款方式', '房间列表', '基本信息', '付款信息',
  '客人服务', '政策信息', '携程提示', '新订', '保留房', '酒店开票', '立即确认',
  '入住日期', '离店日期', '张大床', '价格包含', '成人', '智行', '取消', '取消订单',
  '确认并提交订单', '间夜明细', '折前底价', '节日错峰', '提前预订', '优惠会钻',
  '积分联盟', '积分发放', '国内部分', '酒店立减', '流量推广', '云梯', '折后底价',
  '餐食', '不含餐', '更多', '联系更多', '查看', '详情', '编辑', '删除', '修改',
  '确认', '提交', '保存', '返回', '关闭', '打开', '展开', '收起', '联系人',
  '客人姓名', '姓名', '下单网站', '可入住人数', '人数', '网站', '下单', '可入住',
  '入住人数', '订单号', '房型', '房间号', '床型', '间数', '天数', '晚数'
];

// ==================== 工具函数 ====================

/**
 * 延迟函数
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 生成唯一ID
 */
function generateId(prefix = '') {
  return prefix + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 格式化日期
 */
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 解析日期字符串
 */
function parseDate(dateStr) {
  if (!dateStr) return null;
  
  // 移除中文字符
  let cleaned = dateStr.replace(/[年月日]/g, '-').replace(/\s+/g, '');
  
  // 统一分隔符
  cleaned = cleaned.replace(/[\/]/g, '-');
  
  // 移除末尾的分隔符
  cleaned = cleaned.replace(/-+$/, '');
  
  // 解析日期
  const parts = cleaned.split('-');
  if (parts.length >= 3) {
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const day = parseInt(parts[2]);
    
    if (year && month && day) {
      return formatDate(new Date(year, month - 1, day));
    }
  }
  
  return null;
}

/**
 * 计算两个日期之间的天数
 */
function getDaysBetween(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * 生成日期范围
 */
function getDateRange(startDate, endDate) {
  const dates = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    dates.push(formatDate(d));
  }
  
  return dates;
}


// ==================== OCR 服务调用 ====================

/**
 * 调用百度 OCR API
 */
async function callBaiduOCR(imageBase64, account) {
  const { api_key, secret_key } = account;
  
  // 1. 获取 Access Token
  const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${api_key}&client_secret=${secret_key}`;
  
  const tokenRes = await uniCloud.httpclient.request(tokenUrl, {
    method: 'POST',
    dataType: 'json'
  });
  
  if (!tokenRes.data || !tokenRes.data.access_token) {
    throw new Error('获取百度Access Token失败');
  }
  
  const accessToken = tokenRes.data.access_token;
  
  // 2. 调用高精度文字识别
  const ocrUrl = `https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic?access_token=${accessToken}`;
  
  // 移除 Base64 前缀
  let image = imageBase64;
  if (image.includes(',')) {
    image = image.split(',')[1];
  }
  
  const ocrRes = await uniCloud.httpclient.request(ocrUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: {
      image: image,
      detect_direction: 'true',
      paragraph: 'false',
      probability: 'true'
    },
    dataType: 'json'
  });
  
  if (ocrRes.data.error_code) {
    throw new Error(ocrRes.data.error_msg || '百度OCR识别失败');
  }
  
  return ocrRes.data.words_result || [];
}

/**
 * 调用阿里云 OCR API
 */
async function callAliyunOCR(imageBase64, account) {
  // 阿里云 OCR 实现（暂时返回空数组，可以后续补充）
  console.log('阿里云OCR暂未实现');
  return [];
}

/**
 * 选择可用的 OCR 账号
 */
async function selectAvailableAccount(db, dbCmd, hotel_id = '') {
  const today = formatDate(new Date());
  const thisMonth = today.substring(0, 7);
  
  console.log('🔍 [OCR] 开始查询可用账号...');
  console.log('🔍 [OCR] 查询条件 - hotel_id:', hotel_id, 'today:', today);
  
  // 查询所有可用账号（状态为 active，按优先级排序）
  // 注意：不使用 _or 条件，改为查询所有 active 账号，然后在代码中过滤
  const accountsRes = await db.collection('ocr_accounts')
    .where({
      status: 'active'
    })
    .orderBy('priority', 'asc')
    .get();
  
  console.log('✅ [OCR] 查询到账号数量:', accountsRes.data ? accountsRes.data.length : 0);
  
  if (!accountsRes.data || accountsRes.data.length === 0) {
    console.error('❌ [OCR] 数据库中没有可用的OCR账号');
    throw new Error('暂无可用的OCR账号，请先添加账号');
  }
  
  // 过滤账号：匹配 hotel_id 或全局账号（hotel_id 为空）
  const filteredAccounts = accountsRes.data.filter(account => {
    return account.hotel_id === hotel_id || account.hotel_id === '' || !account.hotel_id;
  });
  
  console.log('✅ [OCR] 过滤后账号数量:', filteredAccounts.length);
  
  if (filteredAccounts.length === 0) {
    console.error('❌ [OCR] 没有匹配的账号（hotel_id:', hotel_id, ')');
    throw new Error('暂无可用的OCR账号，请先添加账号');
  }
  
  // 检查每个账号的使用情况
  for (const account of filteredAccounts) {
    console.log('🔍 [OCR] 检查账号:', account.account_name, '(', account.provider, ')');
    
    // 查询今日使用统计
    const statsRes = await db.collection('ocr_usage_stats')
      .where({
        account_id: account._id,
        date: today
      })
      .get();
    
    const stats = statsRes.data[0] || { daily_count: 0, monthly_count: 0 };
    
    console.log('📊 [OCR] 账号使用情况 - 今日:', stats.daily_count, '/', account.daily_limit || 500);
    
    // 检查是否超限
    const dailyLimit = account.daily_limit || 500;
    const monthlyLimit = account.monthly_limit || 0;
    
    if (stats.daily_count < dailyLimit) {
      // 如果是阿里云，还需要检查月限额
      if (account.provider === 'aliyun' && monthlyLimit > 0) {
        if (stats.monthly_count >= monthlyLimit) {
          console.log('⚠️ [OCR] 账号月限额已满，跳过');
          continue; // 月限额已满，跳过
        }
      }
      
      console.log('✅ [OCR] 选择账号:', account.account_name);
      return account; // 找到可用账号
    } else {
      console.log('⚠️ [OCR] 账号日限额已满，跳过');
    }
  }
  
  console.error('❌ [OCR] 所有账号均已超限');
  throw new Error('所有OCR账号均已达到使用限额');
}

/**
 * 更新账号使用统计
 */
async function updateAccountStats(db, dbCmd, accountId, provider, success) {
  const today = formatDate(new Date());
  const thisMonth = today.substring(0, 7);
  const now = Date.now();
  
  // 查询今日统计
  const statsRes = await db.collection('ocr_usage_stats')
    .where({
      account_id: accountId,
      date: today
    })
    .get();
  
  if (statsRes.data.length > 0) {
    // 更新现有记录
    const stats = statsRes.data[0];
    await db.collection('ocr_usage_stats')
      .doc(stats._id)
      .update({
        daily_count: dbCmd.inc(1),
        monthly_count: dbCmd.inc(1),
        success_count: success ? dbCmd.inc(1) : stats.success_count,
        fail_count: success ? stats.fail_count : dbCmd.inc(1),
        last_call_time: now,
        update_date: now
      });
  } else {
    // 创建新记录
    await db.collection('ocr_usage_stats').add({
      account_id: accountId,
      provider: provider,
      date: today,
      month: thisMonth,
      daily_count: 1,
      monthly_count: 1,
      success_count: success ? 1 : 0,
      fail_count: success ? 0 : 1,
      last_call_time: now,
      create_date: now,
      update_date: now
    });
  }
}


// ==================== 字段提取逻辑 ====================

/**
 * 提取客人姓名
 */
function extractTenantName(words) {
  const results = [];
  
  // 优先查找"客人姓名"或"姓名"标签后面的内容
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 如果找到"客人姓名"或"姓名"标签
    if (text === '客人姓名' || text === '姓名' || text === '入住人') {
      // 查找后面的1-3个词
      for (let j = i + 1; j < Math.min(i + 4, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 排除关键词
        if (NAME_EXCLUDE_WORDS.includes(nextText)) {
          continue;
        }
        
        // 排除包含关键词的文本
        let containsExcludeWord = false;
        for (const excludeWord of NAME_EXCLUDE_WORDS) {
          if (nextText.includes(excludeWord)) {
            containsExcludeWord = true;
            break;
          }
        }
        if (containsExcludeWord) {
          continue;
        }
        
        // 检查是否为纯中文姓名（2-4个汉字）
        if (REGEX_CHINESE_NAME.test(nextText) && nextText.length >= 2 && nextText.length <= 4) {
          results.push({
            value: nextText,
            confidence: (nextWord.probability?.average || 0.9) * 1.5, // 大幅提高置信度，因为有标签且格式正确
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || '',
            hasLabel: true // 标记为有标签的结果
          });
          break; // 找到第一个符合条件的就停止，因为通常姓名就在标签后面
        }
      }
    }
  }
  
  // 如果通过标签找到了结果，直接返回（只返回最佳结果）
  if (results.length > 0) {
    // 按置信度排序，只返回第1个
    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 1);
  }
  
  // 如果没有找到标签，则使用原来的逻辑（遍历所有文本）
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 排除关键词
    if (NAME_EXCLUDE_WORDS.includes(text)) {
      continue;
    }
    
    // 排除包含关键词的文本
    let containsExcludeWord = false;
    for (const excludeWord of NAME_EXCLUDE_WORDS) {
      if (text.includes(excludeWord)) {
        containsExcludeWord = true;
        break;
      }
    }
    if (containsExcludeWord) {
      continue;
    }
    
    // 检查是否为纯中文姓名（2-4个汉字）
    if (REGEX_CHINESE_NAME.test(text) && text.length >= 2 && text.length <= 4) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.9,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || '',
        hasLabel: false
      });
    }
  }
  
  // 按置信度排序，返回前3个
  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
}

/**
 * 提取手机号
 */
function extractPhoneNo(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 标准手机号
    if (REGEX_PHONE.test(text)) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.95,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
    // 虚拟号码（0开头10-13位 + 分机号）
    else if (/0\d{10,13}[,，、]\s*\d+/.test(text)) {
      results.push({
        value: text,
        confidence: (word.probability?.average || 0.9) * 0.85,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
  }
  
  return results;
}

/**
 * 提取订单来源
 */
function extractOrdFrom(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim().toLowerCase();
    
    // 检查是否匹配订单来源关键词
    for (const [keyword, platform] of Object.entries(ORDER_SOURCE_KEYWORDS)) {
      if (text.includes(keyword.toLowerCase())) {
        results.push({
          value: platform,
          confidence: 0.98,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
        break;
      }
    }
  }
  
  return results;
}

/**
 * 提取付款方式
 */
function extractPayType(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否匹配付款方式关键词
    for (const [keyword, payType] of Object.entries(PAYMENT_TYPE_KEYWORDS)) {
      if (text.includes(keyword)) {
        results.push({
          value: payType,
          confidence: 0.85,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
        break;
      }
    }
  }
  
  return results;
}

/**
 * 提取日期
 */
function extractDates(words) {
  const checkInDates = [];
  const checkOutDates = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否为日期格式
    if (REGEX_DATE.test(text)) {
      const date = parseDate(text);
      if (date) {
        const dateObj = {
          value: date,
          confidence: word.probability?.average || 0.95,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        };
        
        // 判断是入住还是离店日期
        if (i > 0) {
          const prevText = words[i - 1].words.trim();
          if (prevText.includes('入住')) {
            checkInDates.push(dateObj);
          } else if (prevText.includes('离店') || prevText.includes('退房')) {
            checkOutDates.push(dateObj);
          } else {
            // 默认加入入住日期
            checkInDates.push(dateObj);
          }
        } else {
          checkInDates.push(dateObj);
        }
      }
    }
    // 检查日期范围
    else if (REGEX_DATE_RANGE.test(text)) {
      const match = text.match(REGEX_DATE_RANGE);
      if (match) {
        const startDate = parseDate(`${match[1]}-${match[2]}-${match[3]}`);
        const endDate = parseDate(`${match[4]}-${match[5]}-${match[6]}`);
        
        if (startDate) {
          checkInDates.push({
            value: startDate,
            confidence: 0.95,
            imageIndex: word.imageIndex || 0,
            imageId: word.imageId || ''
          });
        }
        
        if (endDate) {
          checkOutDates.push({
            value: endDate,
            confidence: 0.95,
            imageIndex: word.imageIndex || 0,
            imageId: word.imageId || ''
          });
        }
      }
    }
  }
  
  return { checkInDates, checkOutDates };
}

/**
 * 提取客房名称
 */
function extractRoomName(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否为客房名称
    if (REGEX_ROOM_NAME.test(text) && text.length >= 8) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.95,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
  }
  
  return results;
}

/**
 * 提取房间数量
 */
function extractRoomCount(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否为数字
    if (/^\d+$/.test(text)) {
      const count = parseInt(text);
      if (count >= 1 && count <= 10) {
        // 检查前后文是否有"间"、"房"等关键词
        const prevText = i > 0 ? words[i - 1].words.trim() : '';
        const nextText = i < words.length - 1 ? words[i + 1].words.trim() : '';
        
        if (prevText.includes('房') || nextText.includes('间') || nextText.includes('房')) {
          results.push({
            value: count,
            confidence: 0.95,
            imageIndex: word.imageIndex || 0,
            imageId: word.imageId || ''
          });
        }
      }
    }
  }
  
  return results;
}

/**
 * 提取价格
 */
function extractPrices(words) {
  const priceCandidates = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否包含价格
    const priceMatch = text.match(REGEX_PRICE);
    if (priceMatch) {
      const price = parseFloat(priceMatch[1]);
      if (price >= 50 && price <= 5000) {
        // 判断价格类型
        let priceType = '纯数字';
        let confidence = 0.6;
        
        if (text.includes('折后底价')) {
          priceType = '折后底价';
          confidence = 0.95;
        } else if (text.includes('折前底价')) {
          priceType = '折前底价';
          confidence = 0.3;
        } else if (text.includes('底价') || text.includes('价格')) {
          priceType = '带关键词';
          confidence = 0.8;
        }
        
        priceCandidates.push({
          price: price,
          confidence: confidence,
          imageIndex: word.imageIndex || 0,
          sourceText: text,
          priceType: priceType
        });
      }
    }
    // 纯数字价格
    else if (/^\d+(\.\d{1,2})?$/.test(text)) {
      const price = parseFloat(text);
      if (price >= 50 && price <= 5000) {
        priceCandidates.push({
          price: price,
          confidence: 0.6,
          imageIndex: word.imageIndex || 0,
          sourceText: text,
          priceType: '纯数字'
        });
      }
    }
  }
  
  return priceCandidates;
}

/**
 * 提取总价
 */
function extractTotalPrice(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否包含总价关键词
    if (text.includes('总价') || text.includes('合计') || text.includes('应付') || 
        text.includes('预计收入') || text.includes('实收')) {
      
      console.log('找到总价关键词:', text);
      
      // 先尝试从当前行提取价格
      let priceMatch = text.match(REGEX_PRICE);
      if (priceMatch) {
        const price = parseFloat(priceMatch[1]);
        console.log('从当前行提取总价:', price);
        results.push({
          value: price,
          confidence: 0.9,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
      } else {
        // 如果当前行没有价格，检查下一行
        if (i + 1 < words.length) {
          const nextText = words[i + 1].words.trim();
          priceMatch = nextText.match(REGEX_PRICE);
          if (priceMatch) {
            const price = parseFloat(priceMatch[1]);
            console.log('从下一行提取总价:', price);
            results.push({
              value: price,
              confidence: 0.9,
              imageIndex: word.imageIndex || 0,
              imageId: word.imageId || ''
            });
          } else {
            // 尝试匹配纯数字
            const pureNumberMatch = nextText.match(/^(\d+(?:\.\d{1,2})?)$/);
            if (pureNumberMatch) {
              const price = parseFloat(pureNumberMatch[1]);
              if (price >= 50 && price <= 10000) {
                console.log('从下一行提取总价(纯数字):', price);
                results.push({
                  value: price,
                  confidence: 0.85,
                  imageIndex: word.imageIndex || 0,
                  imageId: word.imageId || ''
                });
              }
            }
          }
        }
      }
    }
  }
  
  console.log('提取到的总价数量:', results.length);
  if (results.length > 0) {
    console.log('总价列表:', results.map(r => r.value));
  }
  
  return results;
}

/**
 * 从"间夜明细"表格中提取每日价格
 * 这个函数专门用于识别携程等OTA平台的间夜明细表格
 */
function extractDailyPricesFromTable(words) {
  const dailyPrices = [];
  
  // 1. 查找"间夜明细"关键词的位置
  let tableStartIndex = -1;
  for (let i = 0; i < words.length; i++) {
    const text = words[i].words.trim();
    if (text.includes('间夜明细') || text.includes('日期明细') || text.includes('每日价格')) {
      tableStartIndex = i;
      console.log('找到表格标题:', text, '位置:', i);
      break;
    }
  }
  
  // 如果没找到表格标题，返回空
  if (tableStartIndex === -1) {
    console.log('未找到间夜明细表格');
    return dailyPrices;
  }
  
  // 2. 从表格标题后开始查找日期-价格对
  // 日期格式: 12-07、12/07、2025-12-07等
  const dateRegex = /(\d{1,2})[-\/](\d{1,2})|(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/;
  
  for (let i = tableStartIndex + 1; i < words.length; i++) {
    const text = words[i].words.trim();
    
    // 检查是否包含日期
    const dateMatch = text.match(dateRegex);
    if (dateMatch) {
      // 提取日期
      let month, day;
      if (dateMatch[1] && dateMatch[2]) {
        // 格式: 12-07
        month = dateMatch[1];
        day = dateMatch[2];
      } else if (dateMatch[3] && dateMatch[4] && dateMatch[5]) {
        // 格式: 2025-12-07
        month = dateMatch[4];
        day = dateMatch[5];
      }
      
      // 在同一行或下一行查找价格
      // 先检查当前行是否包含价格
      let price = null;
      let priceText = text;
      
      // 尝试从当前文本中提取价格
      const priceMatch = priceText.match(/(\d+(?:\.\d{1,2})?)/g);
      if (priceMatch && priceMatch.length > 0) {
        // 取最后一个数字作为价格（通常日期在前，价格在后）
        const lastNumber = parseFloat(priceMatch[priceMatch.length - 1]);
        if (lastNumber >= 50 && lastNumber <= 5000) {
          price = lastNumber;
        }
      }
      
      // 如果当前行没找到价格，检查下一行
      if (!price && i + 1 < words.length) {
        const nextText = words[i + 1].words.trim();
        const nextPriceMatch = nextText.match(/^(\d+(?:\.\d{1,2})?)$/);
        if (nextPriceMatch) {
          const nextPrice = parseFloat(nextPriceMatch[1]);
          if (nextPrice >= 50 && nextPrice <= 5000) {
            price = nextPrice;
          }
        }
      }
      
      if (price) {
        dailyPrices.push({
          month: month,
          day: day,
          price: price,
          confidence: 0.95,
          sourceText: text
        });
        console.log(`提取到每日价格: ${month}-${day} = ${price}`);
      }
    }
    
    // 如果遇到其他表格标题或关键词，停止查找
    if (text.includes('对客服务') || text.includes('政策信息') || 
        text.includes('房价') || text.includes('总价')) {
      break;
    }
  }
  
  return dailyPrices;
}

/**
 * 分配每日价格（改进版）
 * 优先使用表格提取的每日价格，如果失败则回退到原来的简单策略
 */
function allocateDailyPrices(checkInDate, checkOutDate, priceCandidates, words, totalPrice) {
  if (!checkInDate || !checkOutDate) {
    return { value: {}, confidence: 0 };
  }
  
  const dates = getDateRange(checkInDate, checkOutDate);
  const days = dates.length;
  
  if (days === 0) {
    return { value: {}, confidence: 0 };
  }
  
  console.log('开始分配每日价格，入住:', checkInDate, '离店:', checkOutDate, '天数:', days);
  console.log('总价:', totalPrice);
  
  // 策略1: 优先尝试从表格中提取每日价格
  if (words && words.length > 0) {
    const tablePrices = extractDailyPricesFromTable(words);
    
    if (tablePrices.length > 0) {
      console.log('从表格中提取到', tablePrices.length, '个每日价格');
      
      const dailyPricesObj = {};
      const checkInYear = new Date(checkInDate).getFullYear();
      
      // 将表格中的日期-价格对应到完整日期
      for (const item of tablePrices) {
        const fullDate = `${checkInYear}-${item.month.padStart(2, '0')}-${item.day.padStart(2, '0')}`;
        
        // 检查这个日期是否在入住-离店范围内
        if (dates.includes(fullDate)) {
          dailyPricesObj[fullDate] = item.price;
          console.log(`匹配成功: ${fullDate} = ${item.price}`);
        }
      }
      
      // 如果成功匹配了至少一半的日期，就使用表格提取的结果
      if (Object.keys(dailyPricesObj).length >= days / 2) {
        const matchedCount = Object.keys(dailyPricesObj).length;
        const missingCount = days - matchedCount;
        const estimatedDates = [];  // 记录估算的日期
        
        if (missingCount > 0) {
          // 计算已匹配价格的总和
          const matchedSum = Object.values(dailyPricesObj).reduce((sum, p) => sum + p, 0);
          
          // 如果有总价，用总价减去已知价格来计算缺失价格
          if (totalPrice && totalPrice > matchedSum) {
            const remainingPrice = totalPrice - matchedSum;
            const missingDayPrice = Math.round((remainingPrice / missingCount) * 100) / 100;
            
            console.log(`使用总价计算缺失价格: 总价=${totalPrice}, 已知=${matchedSum}, 剩余=${remainingPrice}, 缺失天数=${missingCount}, 每天=${missingDayPrice}`);
            
            for (const date of dates) {
              if (!dailyPricesObj[date]) {
                dailyPricesObj[date] = missingDayPrice;
                estimatedDates.push(date);  // 记录估算的日期
                console.log(`⚠️ 根据总价计算填充: ${date} = ${missingDayPrice} (请核对)`);
              }
            }
          } else {
            // 没有总价或总价不合理，使用平均价格填充
            const avgPrice = Math.round((matchedSum / matchedCount) * 100) / 100;
            
            console.log(`使用平均价格填充: 平均=${avgPrice}`);
            
            for (const date of dates) {
              if (!dailyPricesObj[date]) {
                dailyPricesObj[date] = avgPrice;
                estimatedDates.push(date);  // 记录估算的日期
                console.log(`⚠️ 使用平均价格填充: ${date} = ${avgPrice} (请核对)`);
              }
            }
          }
        }
        
        console.log('使用表格提取的每日价格');
        return {
          value: dailyPricesObj,
          confidence: 0.95,
          imageIndex: 0,
          imageId: '',
          hasEstimatedPrices: missingCount > 0,  // 标记是否有估算的价格
          estimatedDates: estimatedDates  // 返回估算的日期列表
        };
      } else {
        console.log('表格匹配度不足，回退到简单策略');
      }
    } else {
      console.log('未从表格中提取到每日价格，回退到简单策略');
    }
  }
  
  // 策略2: 回退到原来的简单策略
  if (priceCandidates.length === 0) {
    return { value: {}, confidence: 0 };
  }
  
  // 过滤掉明显不是每日价格的候选项
  const filteredPrices = priceCandidates.filter(p => {
    // 排除"折前底价"（通常是原价，不是实际价格）
    if (p.priceType === '折前底价') {
      return false;
    }
    // 排除过高的价格（可能是总价）
    if (p.price > 2000) {
      return false;
    }
    return true;
  });
  
  const sortedPrices = filteredPrices.sort((a, b) => b.confidence - a.confidence);
  
  if (sortedPrices.length === 0) {
    return { value: {}, confidence: 0 };
  }
  
  const dailyPricesObj = {};
  
  console.log('使用简单策略分配价格，候选价格数:', sortedPrices.length);
  
  // 策略2.1: 价格数量 >= 天数，取前N个
  if (sortedPrices.length >= days) {
    for (let i = 0; i < days; i++) {
      dailyPricesObj[dates[i]] = sortedPrices[i].price;
    }
  }
  // 策略2.2: 只有1个价格，假设每天相同
  else if (sortedPrices.length === 1) {
    for (const date of dates) {
      dailyPricesObj[date] = sortedPrices[0].price;
    }
  }
  // 策略2.3: 价格数量 < 天数，循环使用
  else {
    for (let i = 0; i < days; i++) {
      dailyPricesObj[dates[i]] = sortedPrices[i % sortedPrices.length].price;
    }
  }
  
  return {
    value: dailyPricesObj,
    confidence: sortedPrices[0]?.confidence || 0.7,
    imageIndex: sortedPrices[0]?.imageIndex || 0,
    imageId: ''
  };
}


// ==================== 主要功能实现 ====================

/**
 * 图片识别主函数
 */
async function recognizeImage(data, db, dbCmd) {
  const { images, hotel_id, template_id, platform } = data;  // 新增 platform 参数
  
  if (!images || !Array.isArray(images) || images.length === 0) {
    return {
      code: -1,
      message: '请提供要识别的图片'
    };
  }
  
  if (images.length > 9) {
    return {
      code: -1,
      message: '最多支持9张图片'
    };
  }
  
  // 确定识别平台（默认为携程）
  const recognizePlatform = platform || 'ctrip';
  
  try {
    // 1. 选择可用的 OCR 账号
    const account = await selectAvailableAccount(db, dbCmd, hotel_id);
    
    console.log('使用OCR账号:', account.account_name, account.provider);
    
    // 2. 识别所有图片
    const ocrResults = [];
    const allWords = [];
    
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      
      // QPS 限制：百度 3秒间隔，阿里云 1秒间隔
      if (i > 0) {
        const delay = account.provider === 'baidu' ? 3000 : 1000;
        await sleep(delay);
      }
      
      try {
        let words = [];
        
        if (account.provider === 'baidu') {
          words = await callBaiduOCR(image, account);
        } else if (account.provider === 'aliyun') {
          words = await callAliyunOCR(image, account);
        }
        
        // 添加图片索引和ID
        const imageId = generateId('img_' + i + '_');
        words.forEach(word => {
          word.imageIndex = i;
          word.imageId = imageId;
        });
        
        ocrResults.push({
          imageIndex: i,
          imageId: imageId,
          words: words,
          wordsCount: words.length,
          success: true
        });
        
        allWords.push(...words);
        
        // 更新统计（成功）
        await updateAccountStats(db, dbCmd, account._id, account.provider, true);
        
      } catch (e) {
        console.error(`图片${i}识别失败:`, e);
        
        ocrResults.push({
          imageIndex: i,
          imageId: generateId('img_' + i + '_'),
          words: [],
          wordsCount: 0,
          success: false,
          error: e.message
        });
        
        // 更新统计（失败）
        await updateAccountStats(db, dbCmd, account._id, account.provider, false);
      }
    }
    
    // 3. 提取字段（根据平台选择不同的提取逻辑）
    let extractedFields;
    
    if (recognizePlatform === 'meituan') {
      // ==================== 美团平台处理逻辑 ====================
      extractedFields = extractFieldsMeituan(allWords);
    } else {
      // ==================== 携程平台处理逻辑 ====================
      extractedFields = extractFieldsCtrip(allWords);
    }
    
    // 7. 统计
    const stats = {
      total: images.length,
      success: ocrResults.filter(r => r.success).length,
      fail: ocrResults.filter(r => !r.success).length
    };
    
    // 8. 返回结果
    return {
      code: 0,
      message: '识别成功',
      data: {
        ocrResults: ocrResults,
        extractedFields: extractedFields,
        stats: stats,
        usedAccount: {
          provider: account.provider,
          name: account.account_name
        },
        timestamp: Date.now()
      }
    };
    
  } catch (e) {
    console.error('OCR识别失败:', e);
    return {
      code: -1,
      message: e.message || 'OCR识别失败',
      error: e.message
    };
  }
}


// ==================== 平台独立处理逻辑 ====================

/**
 * 携程平台字段提取主函数
 * 完全独立的携程处理逻辑
 */
function extractFieldsCtrip(allWords) {
  console.log('🔵 [携程] 开始提取字段...');
  
  // 1. 提取基础字段
  const extractedFields = {
    tenant_name: extractTenantName(allWords),
    phone_no: extractPhoneNo(allWords),
    ord_from: extractOrdFrom(allWords),
    ord_pay_type: extractPayType(allWords),
    room_name: extractRoomName(allWords),
    room_count: extractRoomCount(allWords),
    price_candidates: extractPrices(allWords),
    total_price: extractTotalPrice(allWords)
  };
  
  // 2. 提取日期
  const { checkInDates, checkOutDates } = extractDates(allWords);
  extractedFields.check_in_date = checkInDates;
  extractedFields.check_out_date = checkOutDates;
  
  // 3. 自动选择入住和离店日期
  const allDates = [...checkInDates, ...checkOutDates]
    .map(d => d.value)
    .sort();
  
  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null;
  const finalCheckOutDate = allDates.length > 0 ? allDates[allDates.length - 1] : null;
  
  // 4. 分配每日价格
  if (finalCheckInDate && finalCheckOutDate) {
    const totalPriceValue = extractedFields.total_price.length > 0 ? 
      extractedFields.total_price[0].value : null;
    
    const dailyPricesResult = allocateDailyPrices(
      finalCheckInDate,
      finalCheckOutDate,
      extractedFields.price_candidates,
      allWords,
      totalPriceValue
    );
    
    extractedFields.daily_prices = [dailyPricesResult];
  } else {
    extractedFields.daily_prices = [];
  }
  
  console.log('✅ [携程] 字段提取完成');
  return extractedFields;
}

/**
 * 美团平台字段提取主函数
 * 完全独立的美团处理逻辑
 */
function extractFieldsMeituan(allWords) {
  console.log('🟠 [美团] 开始提取字段...');
  
  // 1. 先提取底价构成（获取年份和每日价格）
  const priceTableResult = extractDailyPricesFromTableMeituan(allWords);
  const yearFromPriceTable = priceTableResult.year;
  
  console.log('[美团] 从底价构成获取的年份:', yearFromPriceTable);
  
  // 2. 提取基础字段
  const extractedFields = {
    tenant_name: extractTenantNameMeituan(allWords),
    phone_no: extractPhoneNoMeituan(allWords),
    ord_from: [{ value: '美团', confidence: 1.0, imageIndex: 0, imageId: '' }],
    ord_pay_type: extractPayTypeMeituan(allWords),
    room_name: extractRoomNameMeituan(allWords),
    room_count: extractRoomCountMeituan(allWords),
    price_candidates: extractPricesMeituan(allWords),
    total_price: extractTotalPriceMeituan(allWords)
  };
  
  // 3. 使用底价构成中的年份提取入离日期
  const { checkInDates, checkOutDates } = extractDatesMeituan(allWords, yearFromPriceTable);
  extractedFields.check_in_date = checkInDates;
  extractedFields.check_out_date = checkOutDates;
  
  // 4. 自动选择入住和离店日期
  const allDates = [...checkInDates, ...checkOutDates]
    .map(d => d.value)
    .sort();
  
  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null;
  const finalCheckOutDate = allDates.length > 0 ? allDates[allDates.length - 1] : null;
  
  console.log('[美团] 最终入住日期:', finalCheckInDate);
  console.log('[美团] 最终离店日期:', finalCheckOutDate);
  
  // 5. 分配每日价格（使用底价构成中的数据）
  if (finalCheckInDate && finalCheckOutDate) {
    const totalPriceValue = extractedFields.total_price.length > 0 ? 
      extractedFields.total_price[0].value : null;
    
    const dailyPricesResult = allocateDailyPricesMeituan(
      finalCheckInDate,
      finalCheckOutDate,
      extractedFields.price_candidates,
      allWords,
      totalPriceValue,
      priceTableResult  // 传递底价构成结果
    );
    
    extractedFields.daily_prices = [dailyPricesResult];
  } else {
    extractedFields.daily_prices = [];
  }
  
  console.log('✅ [美团] 字段提取完成');
  return extractedFields;
}


/**
 * 账号管理
 */
async function manageAccount(data, db, dbCmd) {
  const { method } = data;
  
  try {
    switch (method) {
      case 'list':
        return await listAccounts(data, db);
      
      case 'add':
        return await addAccount(data, db);
      
      case 'update':
        return await updateAccount(data, db, dbCmd);
      
      case 'delete':
        return await deleteAccount(data, db);
      
      default:
        return {
          code: -1,
          message: '未知的账号操作: ' + method
        };
    }
  } catch (e) {
    console.error('账号管理失败:', e);
    return {
      code: -1,
      message: '账号管理失败',
      error: e.message
    };
  }
}

/**
 * 查询账号列表
 */
async function listAccounts(data, db) {
  const { hotel_id } = data;
  
  const where = {};
  if (hotel_id) {
    where._or = [
      { hotel_id: hotel_id },
      { hotel_id: '' }
    ];
  }
  
  const res = await db.collection('ocr_accounts')
    .where(where)
    .orderBy('priority', 'asc')
    .get();
  
  return {
    code: 0,
    message: '查询成功',
    data: res.data
  };
}

/**
 * 添加账号
 */
async function addAccount(data, db) {
  const {
    provider,
    account_name,
    api_key,
    secret_key,
    region,
    daily_limit,
    monthly_limit,
    priority,
    hotel_id,
    notes
  } = data;
  
  if (!provider || !api_key || !secret_key) {
    return {
      code: -1,
      message: '请提供完整的账号信息'
    };
  }
  
  const now = Date.now();
  
  const accountData = {
    provider: provider,
    account_name: account_name || '',
    api_key: api_key,
    secret_key: secret_key,
    region: region || 'cn-hangzhou',
    daily_limit: daily_limit || 500,
    monthly_limit: monthly_limit || 0,
    status: 'active',
    priority: priority || 10,
    hotel_id: hotel_id || '',
    notes: notes || '',
    create_date: now,
    update_date: now
  };
  
  const res = await db.collection('ocr_accounts').add(accountData);
  
  return {
    code: 0,
    message: '添加成功',
    data: { id: res.id }
  };
}

/**
 * 更新账号
 */
async function updateAccount(data, db, dbCmd) {
  const { id, status, priority, daily_limit, monthly_limit, notes } = data;
  
  if (!id) {
    return {
      code: -1,
      message: '请提供账号ID'
    };
  }
  
  const updateData = {
    update_date: Date.now()
  };
  
  if (status) updateData.status = status;
  if (priority !== undefined) updateData.priority = priority;
  if (daily_limit !== undefined) updateData.daily_limit = daily_limit;
  if (monthly_limit !== undefined) updateData.monthly_limit = monthly_limit;
  if (notes !== undefined) updateData.notes = notes;
  
  await db.collection('ocr_accounts').doc(id).update(updateData);
  
  return {
    code: 0,
    message: '更新成功'
  };
}

/**
 * 删除账号
 */
async function deleteAccount(data, db) {
  const { id } = data;
  
  if (!id) {
    return {
      code: -1,
      message: '请提供账号ID'
    };
  }
  
  await db.collection('ocr_accounts').doc(id).remove();
  
  return {
    code: 0,
    message: '删除成功'
  };
}

/**
 * 获取统计数据
 */
async function getStats(data, db, dbCmd) {
  const { account_id, start_date, end_date } = data;
  
  try {
    const where = {};
    
    if (account_id) {
      where.account_id = account_id;
    }
    
    if (start_date && end_date) {
      where.date = dbCmd.gte(start_date).and(dbCmd.lte(end_date));
    } else if (start_date) {
      where.date = dbCmd.gte(start_date);
    } else if (end_date) {
      where.date = dbCmd.lte(end_date);
    }
    
    const res = await db.collection('ocr_usage_stats')
      .where(where)
      .orderBy('date', 'desc')
      .get();
    
    return {
      code: 0,
      message: '查询成功',
      data: res.data
    };
  } catch (e) {
    console.error('获取统计失败:', e);
    return {
      code: -1,
      message: '获取统计失败',
      error: e.message
    };
  }
}

/**
 * 模板管理
 */
async function manageTemplate(data, db, dbCmd) {
  const { method } = data;
  
  try {
    switch (method) {
      case 'list':
        return await listTemplates(data, db);
      
      case 'save':
        return await saveTemplate(data, db);
      
      case 'delete':
        return await deleteTemplate(data, db);
      
      default:
        return {
          code: -1,
          message: '未知的模板操作: ' + method
        };
    }
  } catch (e) {
    console.error('模板管理失败:', e);
    return {
      code: -1,
      message: '模板管理失败',
      error: e.message
    };
  }
}

/**
 * 查询模板列表
 */
async function listTemplates(data, db) {
  const { hotel_id } = data;
  
  if (!hotel_id) {
    return {
      code: -1,
      message: '请提供酒店ID'
    };
  }
  
  const res = await db.collection('ocr_templates')
    .where({ hotel_id: hotel_id })
    .orderBy('usage_count', 'desc')
    .get();
  
  return {
    code: 0,
    message: '查询成功',
    data: res.data
  };
}

/**
 * 保存模板
 */
async function saveTemplate(data, db) {
  const {
    hotel_id,
    template_name,
    template_rules,
    initial_accuracy,
    remark
  } = data;
  
  if (!hotel_id || !template_name) {
    return {
      code: -1,
      message: '请提供酒店ID和模板名称'
    };
  }
  
  const now = Date.now();
  const templateId = generateId('tpl_');
  
  const templateData = {
    template_id: templateId,
    hotel_id: hotel_id,
    template_name: template_name,
    template_rules: template_rules || {},
    usage_count: 0,
    total_accuracy: initial_accuracy || 1.0,
    last_used_time: null,
    create_time: now,
    update_time: now,
    is_recommended: false,
    source_hotel_id: '',
    remark: remark || ''
  };
  
  const res = await db.collection('ocr_templates').add(templateData);
  
  return {
    code: 0,
    message: '保存成功',
    data: { id: res.id, template_id: templateId }
  };
}

/**
 * 删除模板
 */
async function deleteTemplate(data, db) {
  const { id } = data;
  
  if (!id) {
    return {
      code: -1,
      message: '请提供模板ID'
    };
  }
  
  await db.collection('ocr_templates').doc(id).remove();
  
  return {
    code: 0,
    message: '删除成功'
  };
}


// ==================== 携程平台完整处理逻辑 ====================

/**
 * 携程平台字段提取主函数
 * 完全独立的携程处理逻辑
 */
function extractFieldsCtrip(allWords) {
  console.log('🔵 [携程] 开始提取字段...');
  
  // 1. 提取基础字段
  const extractedFields = {
    tenant_name: extractTenantNameCtrip(allWords),
    phone_no: extractPhoneNoCtrip(allWords),
    ord_from: extractOrdFromCtrip(allWords),
    ord_pay_type: extractPayTypeCtrip(allWords),
    room_name: extractRoomNameCtrip(allWords),
    room_count: extractRoomCountCtrip(allWords),
    price_candidates: extractPricesCtrip(allWords),
    total_price: extractTotalPriceCtrip(allWords)
  };
  
  // 2. 提取日期
  const { checkInDates, checkOutDates } = extractDatesCtrip(allWords);
  extractedFields.check_in_date = checkInDates;
  extractedFields.check_out_date = checkOutDates;
  
  // 3. 自动选择入住和离店日期
  const allDates = [...checkInDates, ...checkOutDates]
    .map(d => d.value)
    .sort();
  
  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null;
  const finalCheckOutDate = allDates.length > 0 ? allDates[allDates.length - 1] : null;
  
  // 4. 分配每日价格
  if (finalCheckInDate && finalCheckOutDate) {
    const totalPriceValue = extractedFields.total_price.length > 0 ? 
      extractedFields.total_price[0].value : null;
    
    const dailyPricesResult = allocateDailyPricesCtrip(
      finalCheckInDate,
      finalCheckOutDate,
      extractedFields.price_candidates,
      allWords,
      totalPriceValue
    );
    
    extractedFields.daily_prices = [dailyPricesResult];
  } else {
    extractedFields.daily_prices = [];
  }
  
  console.log('✅ [携程] 字段提取完成');
  return extractedFields;
}

/**
 * 提取客人姓名（携程）
 */
function extractTenantNameCtrip(words) {
  const results = [];
  
  // 优先查找"入住人"、"客人姓名"或"姓名"标签后面的内容
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 美团可能使用"入住人"、"联系人"等标签
    if (text === '入住人' || text === '联系人' || text === '客人姓名' || text === '姓名') {
      // 查找后面的1-3个词
      for (let j = i + 1; j < Math.min(i + 4, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 排除关键词
        if (NAME_EXCLUDE_WORDS.includes(nextText)) {
          continue;
        }
        
        // 排除包含关键词的文本
        let containsExcludeWord = false;
        for (const excludeWord of NAME_EXCLUDE_WORDS) {
          if (nextText.includes(excludeWord)) {
            containsExcludeWord = true;
            break;
          }
        }
        if (containsExcludeWord) {
          continue;
        }
        
        // 检查是否为纯中文姓名（2-4个汉字）
        if (REGEX_CHINESE_NAME.test(nextText) && nextText.length >= 2 && nextText.length <= 4) {
          results.push({
            value: nextText,
            confidence: (nextWord.probability?.average || 0.9) * 1.5,
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || '',
            hasLabel: true
          });
          break;
        }
      }
    }
  }
  
  // 如果通过标签找到了结果，直接返回
  if (results.length > 0) {
    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 1);
  }
  
  // 如果没有找到标签，则使用通用逻辑
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 排除关键词
    if (NAME_EXCLUDE_WORDS.includes(text)) {
      continue;
    }
    
    // 排除包含关键词的文本
    let containsExcludeWord = false;
    for (const excludeWord of NAME_EXCLUDE_WORDS) {
      if (text.includes(excludeWord)) {
        containsExcludeWord = true;
        break;
      }
    }
    if (containsExcludeWord) {
      continue;
    }
    
    // 检查是否为纯中文姓名（2-4个汉字）
    if (REGEX_CHINESE_NAME.test(text) && text.length >= 2 && text.length <= 4) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.9,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || '',
        hasLabel: false
      });
    }
  }
  
  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
}

/**
 * 提取客人姓名（美团）
 * 采用标签定位方式：找到"入住人"或"联系人"标签，然后取后面的中文姓名
 */
function extractTenantNameMeituan(words) {
  const results = [];
  
  console.log('[美团] 开始提取客人姓名...');
  
  // 优先查找"入住人"、"联系人"或"客人姓名"标签后面的内容
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 美团可能使用"入住人"、"联系人"等标签
    if (text === '入住人' || text === '联系人' || text === '客人姓名' || text === '姓名') {
      console.log('[美团] 找到姓名标签:', text);
      
      // 查找后面的1-3个词
      for (let j = i + 1; j < Math.min(i + 4, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 排除关键词
        if (NAME_EXCLUDE_WORDS.includes(nextText)) {
          continue;
        }
        
        // 排除包含关键词的文本
        let containsExcludeWord = false;
        for (const excludeWord of NAME_EXCLUDE_WORDS) {
          if (nextText.includes(excludeWord)) {
            containsExcludeWord = true;
            break;
          }
        }
        if (containsExcludeWord) {
          continue;
        }
        
        // 检查是否为纯中文姓名（2-4个汉字）
        if (REGEX_CHINESE_NAME.test(nextText) && nextText.length >= 2 && nextText.length <= 4) {
          console.log('[美团] 提取到客人姓名:', nextText);
          results.push({
            value: nextText,
            confidence: (nextWord.probability?.average || 0.9) * 1.5,
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || '',
            hasLabel: true
          });
          break;
        }
      }
    }
  }
  
  // 如果通过标签找到了结果，直接返回
  if (results.length > 0) {
    console.log('[美团] 通过标签找到姓名:', results[0].value);
    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 1);
  }
  
  // 如果没有找到标签，则使用通用逻辑
  console.log('[美团] 未找到姓名标签，使用通用逻辑');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 排除关键词
    if (NAME_EXCLUDE_WORDS.includes(text)) {
      continue;
    }
    
    // 排除包含关键词的文本
    let containsExcludeWord = false;
    for (const excludeWord of NAME_EXCLUDE_WORDS) {
      if (text.includes(excludeWord)) {
        containsExcludeWord = true;
        break;
      }
    }
    if (containsExcludeWord) {
      continue;
    }
    
    // 检查是否为纯中文姓名（2-4个汉字）
    if (REGEX_CHINESE_NAME.test(text) && text.length >= 2 && text.length <= 4) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.9,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || '',
        hasLabel: false
      });
    }
  }
  
  console.log('[美团] 提取到姓名候选:', results.length, '个');
  
  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
}

/**
 * 提取手机号（美团）
 * 美团订单中手机号通常需要点击才能查看，OCR可能截取不到
 * 如果截取不到，返回空数组，前端会留空位置
 */
function extractPhoneNoMeituan(words) {
  const results = [];
  
  // 先尝试查找"联系客人"或"联系人"标签后的手机号
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('联系客人') || text.includes('联系人') || text.includes('联系电话')) {
      // 查找后面的几个词
      for (let j = i + 1; j < Math.min(i + 5, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 标准手机号
        if (REGEX_PHONE.test(nextText)) {
          results.push({
            value: nextText,
            confidence: 0.95,
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || ''
          });
          return results;
        }
      }
    }
  }
  
  // 如果没找到标签，尝试全文搜索手机号
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 标准手机号
    if (REGEX_PHONE.test(text)) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.95,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
  }
  
  // 如果截取不到，返回空数组
  return results;
}

/**
 * 提取付款方式（美团）
 * 所有OTA平台统一为"全额预付"
 */
function extractPayTypeMeituan(words) {
  // 美团等OTA平台统一返回"全额预付"
  return [{
    value: '全额预付',
    confidence: 1.0,
    imageIndex: 0,
    imageId: ''
  }];
}

/**
 * 提取日期（美团）
 * 采用标签定位方式：找到"入离日期"标签，然后解析后面的日期范围
 * 格式示例：12-18 至 12-19 共1晚 或 01-09 至 01-12 共3晚
 * @param {Array} words - OCR识别的文本数组
 * @param {string} yearFromPriceTable - 从底价构成提取的年份（可选）
 */
function extractDatesMeituan(words, yearFromPriceTable) {
  const checkInDates = [];
  const checkOutDates = [];
  
  // 优先使用底价构成中的年份，如果没有则使用当前年份
  const year = yearFromPriceTable || new Date().getFullYear().toString();
  
  console.log('='.repeat(80));
  console.log('[美团-调试] 开始提取入离日期...');
  console.log('[美团-调试] 使用年份:', year, yearFromPriceTable ? '(来自底价构成)' : '(当前年份)');
  console.log('='.repeat(80));
  
  // 策略1: 查找"入离日期"标签
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('入离日期') || text.includes('入住日期')) {
      console.log('[美团-调试] ✅ 找到日期标签:', text);
      
      // 查找后面的日期范围
      for (let j = i + 1; j < Math.min(i + 5, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        console.log(`[美团-调试] [${j}] 检查后续文本:`, nextText);
        
        // 匹配格式：12-18 至 12-19 或 01-09 至 01-12
        const dateRangeMatch = nextText.match(/(\d{1,2})-(\d{1,2})\s*[至到]\s*(\d{1,2})-(\d{1,2})/);
        if (dateRangeMatch) {
          const startMonth = dateRangeMatch[1];
          const startDay = dateRangeMatch[2];
          const endMonth = dateRangeMatch[3];
          const endDay = dateRangeMatch[4];
          
          console.log('[美团-调试] 匹配到日期范围:', `${startMonth}-${startDay} 至 ${endMonth}-${endDay}`);
          
          const startDate = parseDate(`${year}-${startMonth}-${startDay}`);
          const endDate = parseDate(`${year}-${endMonth}-${endDay}`);
          
          console.log('[美团-调试] ✅ 解析后的完整日期:', startDate, '至', endDate);
          
          if (startDate) {
            checkInDates.push({
              value: startDate,
              confidence: 0.95,
              imageIndex: nextWord.imageIndex || 0,
              imageId: nextWord.imageId || ''
            });
          }
          
          if (endDate) {
            checkOutDates.push({
              value: endDate,
              confidence: 0.95,
              imageIndex: nextWord.imageIndex || 0,
              imageId: nextWord.imageId || ''
            });
          }
          
          return { checkInDates, checkOutDates };
        }
      }
    }
  }
  
  // 策略2: 如果没找到标签，使用通用日期提取逻辑
  console.log('[美团] 未找到日期标签，使用通用逻辑');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查日期范围格式
    const dateRangeMatch = text.match(/(\d{1,2})-(\d{1,2})\s*[至到]\s*(\d{1,2})-(\d{1,2})/);
    if (dateRangeMatch) {
      const startMonth = dateRangeMatch[1];
      const startDay = dateRangeMatch[2];
      const endMonth = dateRangeMatch[3];
      const endDay = dateRangeMatch[4];
      
      const startDate = parseDate(`${year}-${startMonth}-${startDay}`);
      const endDate = parseDate(`${year}-${endMonth}-${endDay}`);
      
      if (startDate) {
        checkInDates.push({
          value: startDate,
          confidence: 0.9,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
      }
      
      if (endDate) {
        checkOutDates.push({
          value: endDate,
          confidence: 0.9,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
      }
    }
  }
  
  console.log('='.repeat(80));
  console.log('[美团-调试] 日期提取结果汇总:');
  console.log('[美团-调试] 提取到入住日期:', checkInDates.length, '个');
  if (checkInDates.length > 0) {
    checkInDates.forEach((d, i) => {
      console.log(`  [${i}] ${d.value}`);
    });
  }
  console.log('[美团-调试] 提取到离店日期:', checkOutDates.length, '个');
  if (checkOutDates.length > 0) {
    checkOutDates.forEach((d, i) => {
      console.log(`  [${i}] ${d.value}`);
    });
  }
  console.log('='.repeat(80));
  
  return { checkInDates, checkOutDates };
}

/**
 * 提取客房名称（美团）
 * 采用标签定位方式：找到"房型名称"标签，然后取后面的值
 */
function extractRoomNameMeituan(words) {
  const results = [];
  
  console.log('[美团] 开始提取房型名称...');
  
  // 策略1: 查找"房型名称"标签
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('房型名称') || text === '房型') {
      console.log('[美团] 找到房型标签:', text);
      
      // 查找后面的房型名称
      for (let j = i + 1; j < Math.min(i + 3, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 房型名称通常包含"房"、"床"等关键词，且长度较长
        if (nextText.length >= 6 && (nextText.includes('房') || nextText.includes('床') || nextText.includes('套房'))) {
          console.log('[美团] 提取到房型名称:', nextText);
          results.push({
            value: nextText,
            confidence: 0.95,
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || ''
          });
          return results;
        }
      }
    }
  }
  
  // 策略2: 如果没找到标签，使用通用逻辑
  console.log('[美团] 未找到房型标签，使用通用逻辑');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 房型名称通常包含特定关键词且长度较长
    if (REGEX_ROOM_NAME.test(text) && text.length >= 8) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.9,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
  }
  
  console.log('[美团] 提取到房型名称:', results.length, '个');
  
  return results;
}

/**
 * 提取房间数量（美团）
 * 采用标签定位方式：找到"间数"标签，然后取后面的数字
 */
function extractRoomCountMeituan(words) {
  const results = [];
  
  console.log('[美团] 开始提取房间数量...');
  
  // 策略1: 查找"间数"标签
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('间数') || text === '间数') {
      console.log('[美团] 找到间数标签:', text);
      
      // 查找后面的数字
      for (let j = i + 1; j < Math.min(i + 3, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 匹配格式：1间 或 纯数字
        const countMatch = nextText.match(/^(\d+)间?$/);
        if (countMatch) {
          const count = parseInt(countMatch[1]);
          if (count >= 1 && count <= 10) {
            console.log('[美团] 提取到房间数量:', count);
            results.push({
              value: count,
              confidence: 0.95,
              imageIndex: nextWord.imageIndex || 0,
              imageId: nextWord.imageId || ''
            });
            return results;
          }
        }
      }
    }
  }
  
  // 策略2: 如果没找到标签，使用通用逻辑
  console.log('[美团] 未找到间数标签，使用通用逻辑');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否为数字
    if (/^\d+$/.test(text)) {
      const count = parseInt(text);
      if (count >= 1 && count <= 10) {
        // 检查前后文是否有"间"、"房"等关键词
        const prevText = i > 0 ? words[i - 1].words.trim() : '';
        const nextText = i < words.length - 1 ? words[i + 1].words.trim() : '';
        
        if (prevText.includes('房') || prevText.includes('间数') || nextText.includes('间') || nextText.includes('房')) {
          results.push({
            value: count,
            confidence: 0.9,
            imageIndex: word.imageIndex || 0,
            imageId: word.imageId || ''
          });
        }
      }
    }
  }
  
  console.log('[美团] 提取到房间数量:', results.length, '个');
  
  return results;
}

/**
 * 提取价格（美团）
 */
function extractPricesMeituan(words) {
  const priceCandidates = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 检查是否包含价格
    const priceMatch = text.match(REGEX_PRICE);
    if (priceMatch) {
      const price = parseFloat(priceMatch[1]);
      if (price >= 50 && price <= 5000) {
        // 判断价格类型
        let priceType = '纯数字';
        let confidence = 0.6;
        
        if (text.includes('实付') || text.includes('应付')) {
          priceType = '实付价格';
          confidence = 0.95;
        } else if (text.includes('原价') || text.includes('门市价')) {
          priceType = '原价';
          confidence = 0.3;
        } else if (text.includes('价格') || text.includes('房价')) {
          priceType = '带关键词';
          confidence = 0.8;
        }
        
        priceCandidates.push({
          price: price,
          confidence: confidence,
          imageIndex: word.imageIndex || 0,
          sourceText: text,
          priceType: priceType
        });
      }
    }
    // 纯数字价格
    else if (/^\d+(\.\d{1,2})?$/.test(text)) {
      const price = parseFloat(text);
      if (price >= 50 && price <= 5000) {
        priceCandidates.push({
          price: price,
          confidence: 0.6,
          imageIndex: word.imageIndex || 0,
          sourceText: text,
          priceType: '纯数字'
        });
      }
    }
  }
  
  return priceCandidates;
}

/**
 * 提取总价（美团）
 * 采用标签定位方式：找到"底价总额"标签，然后取后面的价格
 */
function extractTotalPriceMeituan(words) {
  const results = [];
  
  console.log('[美团] 开始提取总价...');
  
  // 策略1: 优先查找"底价总额"标签
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('底价总额')) {
      console.log('[美团] 找到底价总额标签:', text);
      
      // 先尝试从当前行提取价格
      let priceMatch = text.match(REGEX_PRICE);
      if (priceMatch) {
        const price = parseFloat(priceMatch[1]);
        console.log('[美团] 从当前行提取总价:', price);
        results.push({
          value: price,
          confidence: 0.95,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
        return results;
      }
      
      // 如果当前行没有价格，检查后面几行
      for (let j = i + 1; j < Math.min(i + 3, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        priceMatch = nextText.match(REGEX_PRICE);
        if (priceMatch) {
          const price = parseFloat(priceMatch[1]);
          console.log('[美团] 从后续行提取总价:', price);
          results.push({
            value: price,
            confidence: 0.95,
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || ''
          });
          return results;
        }
        
        // 尝试匹配纯数字
        const pureNumberMatch = nextText.match(/^¥?\s*(\d+(?:\.\d{1,2})?)$/);
        if (pureNumberMatch) {
          const price = parseFloat(pureNumberMatch[1]);
          if (price >= 50 && price <= 10000) {
            console.log('[美团] 从后续行提取总价(纯数字):', price);
            results.push({
              value: price,
              confidence: 0.9,
              imageIndex: nextWord.imageIndex || 0,
              imageId: nextWord.imageId || ''
            });
            return results;
          }
        }
      }
    }
  }
  
  // 策略2: 如果没找到"底价总额"，尝试其他关键词
  console.log('[美团] 未找到底价总额，尝试其他关键词');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('预计结算金额') || text.includes('实付') || text.includes('应付')) {
      console.log('[美团] 找到总价关键词:', text);
      
      // 先尝试从当前行提取价格
      let priceMatch = text.match(REGEX_PRICE);
      if (priceMatch) {
        const price = parseFloat(priceMatch[1]);
        console.log('[美团] 从当前行提取总价:', price);
        results.push({
          value: price,
          confidence: 0.9,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
      } else if (i + 1 < words.length) {
        const nextText = words[i + 1].words.trim();
        priceMatch = nextText.match(REGEX_PRICE);
        if (priceMatch) {
          const price = parseFloat(priceMatch[1]);
          console.log('[美团] 从下一行提取总价:', price);
          results.push({
            value: price,
            confidence: 0.9,
            imageIndex: word.imageIndex || 0,
            imageId: word.imageId || ''
          });
        }
      }
    }
  }
  
  console.log('[美团] 提取到的总价数量:', results.length);
  if (results.length > 0) {
    console.log('[美团] 总价列表:', results.map(r => r.value));
  }
  
  return results;
}

/**
 * 从美团订单"应价构成"中提取每日价格
 * 格式：¥114.91 ¥287.30  2026-01-09（周五）不含早
 * 第一个价格(小的)是实际价格,第二个价格(大的)是原价
 * 返回：{ year: string, dailyPrices: [...] }
 */
function extractDailyPricesFromTableMeituan(words) {
  const dailyPrices = [];
  let extractedYear = null;
  
  console.log('='.repeat(80));
  console.log('[美团-调试] 开始从应价构成提取每日价格...');
  console.log('[美团-调试] OCR识别到的所有文本行数:', words.length);
  console.log('='.repeat(80));
  
  // 打印所有OCR识别的文本，方便调试
  console.log('[美团-调试] 所有OCR文本内容:');
  words.forEach((word, index) => {
    console.log(`  [${index}] ${word.words.trim()}`);
  });
  console.log('='.repeat(80));
  
  // 1. 查找"应价构成"或"底价构成"标签的位置
  let tableStartIndex = -1;
  for (let i = 0; i < words.length; i++) {
    const text = words[i].words.trim();
    if (text.includes('应价构成') || text.includes('底价构成')) {
      tableStartIndex = i;
      console.log('[美团-调试] ✅ 找到价格构成标签:', text, '位置:', i);
      break;
    }
  }
  
  // 如果没找到标签，返回空结果
  if (tableStartIndex === -1) {
    console.log('[美团-调试] ❌ 未找到应价构成标签');
    console.log('[美团-调试] 尝试搜索包含"价格"、"底价"、"构成"的文本:');
    words.forEach((word, index) => {
      const text = word.words.trim();
      if (text.includes('价格') || text.includes('底价') || text.includes('构成')) {
        console.log(`  [${index}] ${text}`);
      }
    });
    return { year: null, dailyPrices: [] };
  }
  
  console.log('[美团-调试] 从位置', tableStartIndex + 1, '开始查找每日价格...');
  console.log('='.repeat(80));
  
  // 2. 从标签后开始查找每日价格
  // 格式：¥114.91 ¥287.30  2026-01-09（周五）不含早
  // 第一个价格是实际价格(小),第二个价格是原价(大)
  
  for (let i = tableStartIndex + 1; i < words.length; i++) {
    const text = words[i].words.trim();
    
    console.log(`[美团-调试] [${i}] 检查文本:`, text);
    
    // 排除"底价总额"行（避免把总价误认为每日价格）
    if (text.includes('底价总额') || text.includes('预计结算金额') || text.includes('商家促销总额')) {
      console.log('[美团-调试] ⚠️ 跳过总价行:', text);
      continue;
    }
    
    // 尝试多种匹配模式
    console.log('[美团-调试] 尝试匹配价格和日期...');
    
    // 模式1: ¥价格1 ¥价格2  完整日期 (如: ¥114.91 ¥287.30  2026-01-09)
    const pattern1 = /¥\s*(\d+(?:\.\d{1,2})?)\s+¥\s*(\d+(?:\.\d{1,2})?)\s+(\d{4})-(\d{1,2})-(\d{1,2})/;
    const match1 = text.match(pattern1);
    
    // 模式2: 只有价格，日期在下一行 (美团的实际格式)
    const pricePattern = /[¥￥]\s*(\d+(?:\.\d{1,2})?)\s*[¥￥]\s*(\d+(?:\.\d{1,2})?)/;
    const priceMatch = text.match(pricePattern);
    
    if (match1) {
      console.log('[美团-调试] ✅ 匹配模式1 (价格和日期在同一行):', text);
      const price1 = parseFloat(match1[1]);
      const price2 = parseFloat(match1[2]);
      const year = match1[3];
      const month = match1[4];
      const day = match1[5];
      
      // 记录第一个提取到的年份
      if (!extractedYear) {
        extractedYear = year;
        console.log('[美团-调试] 📅 从底价构成提取到年份:', extractedYear);
      }
      
      // 确定哪个是实际价格(小的),哪个是原价(大的)
      const actualPrice = Math.min(price1, price2);
      const originalPrice = Math.max(price1, price2);
      
      console.log(`[美团-调试] 价格1: ¥${price1}, 价格2: ¥${price2}`);
      console.log(`[美团-调试] 实际价格: ¥${actualPrice}, 原价: ¥${originalPrice}`);
      
      // 验证：每日价格通常不会超过2000元，如果超过可能是总价
      if (actualPrice >= 50 && actualPrice <= 2000) {
        dailyPrices.push({
          year: year,
          month: month,
          day: day,
          actualPrice: actualPrice,
          originalPrice: originalPrice,
          confidence: 0.95,
          sourceText: text
        });
        console.log(`[美团-调试] ✅ 提取成功: ${year}-${month}-${day} = 实际¥${actualPrice}, 原价¥${originalPrice}`);
      } else {
        console.log(`[美团-调试] ❌ 价格异常，跳过: ${actualPrice} (可能是总价)`);
      }
    } else if (priceMatch && i + 1 < words.length) {
      // 模式2: 价格在当前行，日期在下一行
      console.log('[美团-调试] ✅ 匹配模式2 (价格在当前行):', text);
      
      const price1 = parseFloat(priceMatch[1]);
      const price2 = parseFloat(priceMatch[2]);
      
      // 检查下一行是否有日期
      const nextText = words[i + 1].words.trim();
      console.log('[美团-调试] 检查下一行:', nextText);
      
      // 匹配完整日期格式: 2026-01-09(周五)不含早
      const datePattern = /(\d{4})-(\d{1,2})-(\d{1,2})/;
      const dateMatch = nextText.match(datePattern);
      
      if (dateMatch) {
        const year = dateMatch[1];
        const month = dateMatch[2];
        const day = dateMatch[3];
        
        console.log('[美团-调试] ✅ 下一行找到日期:', `${year}-${month}-${day}`);
        
        // 记录第一个提取到的年份
        if (!extractedYear) {
          extractedYear = year;
          console.log('[美团-调试] 📅 从底价构成提取到年份:', extractedYear);
        }
        
        // 确定哪个是实际价格(小的),哪个是原价(大的)
        const actualPrice = Math.min(price1, price2);
        const originalPrice = Math.max(price1, price2);
        
        console.log(`[美团-调试] 价格1: ¥${price1}, 价格2: ¥${price2}`);
        console.log(`[美团-调试] 实际价格: ¥${actualPrice}, 原价: ¥${originalPrice}`);
        
        // 验证：每日价格通常不会超过2000元，如果超过可能是总价
        if (actualPrice >= 50 && actualPrice <= 2000) {
          dailyPrices.push({
            year: year,
            month: month,
            day: day,
            actualPrice: actualPrice,
            originalPrice: originalPrice,
            confidence: 0.95,
            sourceText: text + ' ' + nextText
          });
          console.log(`[美团-调试] ✅ 提取成功: ${year}-${month}-${day} = 实际¥${actualPrice}, 原价¥${originalPrice}`);
        } else {
          console.log(`[美团-调试] ❌ 价格异常，跳过: ${actualPrice} (可能是总价)`);
        }
      } else {
        console.log('[美团-调试] ❌ 下一行没有找到日期');
      }
    } else {
      console.log('[美团-调试] ❌ 未匹配任何模式');
    }
    
    // 如果遇到其他标签，停止查找
    if (text.includes('商家促销总额') || text.includes('预计结算金额') || 
        text.includes('结算批次') || text.includes('发票要求') || text.includes('底价总额')) {
      console.log('[美团-调试] 🛑 遇到其他标签，停止查找:', text);
      break;
    }
  }
  
  console.log('='.repeat(80));
  console.log('[美团-调试] 提取结果汇总:');
  console.log('[美团-调试] 提取到的年份:', extractedYear);
  console.log('[美团-调试] 提取到每日价格数量:', dailyPrices.length);
  if (dailyPrices.length > 0) {
    console.log('[美团-调试] 每日价格详情:');
    dailyPrices.forEach((item, index) => {
      console.log(`  [${index}] ${item.year}-${item.month}-${item.day}: 实际¥${item.actualPrice}, 原价¥${item.originalPrice}`);
    });
  }
  console.log('='.repeat(80));
  
  return { year: extractedYear, dailyPrices: dailyPrices };
}


/**
 * 美团平台 - 分配每日价格
 * 优先使用表格提取的每日价格，如果失败则回退到简单策略
 * @param {string} checkInDate - 入住日期
 * @param {string} checkOutDate - 离店日期
 * @param {Array} priceCandidates - 价格候选列表
 * @param {Array} words - OCR识别的文本数组
 * @param {number} totalPrice - 总价
 * @param {Object} priceTableResult - 底价构成提取结果 { year, dailyPrices }
 */
function allocateDailyPricesMeituan(checkInDate, checkOutDate, priceCandidates, words, totalPrice, priceTableResult) {
  if (!checkInDate || !checkOutDate) {
    return { value: {}, confidence: 0 };
  }
  
  const dates = getDateRange(checkInDate, checkOutDate);
  const days = dates.length;
  
  if (days === 0) {
    return { value: {}, confidence: 0 };
  }
  
  console.log('[美团] 开始分配每日价格，入住:', checkInDate, '离店:', checkOutDate, '天数:', days);
  console.log('[美团] 总价:', totalPrice);
  
  // 策略1: 优先使用传入的底价构成数据
  if (priceTableResult && priceTableResult.dailyPrices && priceTableResult.dailyPrices.length > 0) {
    const tablePrices = priceTableResult.dailyPrices;
    
    console.log('[美团] 使用底价构成数据，共', tablePrices.length, '个每日价格');
    
    const dailyPricesObj = {};
    
    // 将表格中的日期-价格对应到完整日期
    // 直接使用底价构成中的完整日期（包含年份）
    for (const item of tablePrices) {
      const fullDate = `${item.year}-${item.month.padStart(2, '0')}-${item.day.padStart(2, '0')}`;
      
      // 检查这个日期是否在入住-离店范围内
      if (dates.includes(fullDate)) {
        // 使用实际价格（较小值）作为默认值
        dailyPricesObj[fullDate] = item.actualPrice;
        
        console.log(`[美团] 匹配成功: ${fullDate} = 实际¥${item.actualPrice} (默认), 原价¥${item.originalPrice} (备选)`);
      } else {
        console.log(`[美团] ⚠️ 日期不在范围内: ${fullDate}`);
      }
    }
    
    // 检查匹配结果
    const matchedCount = Object.keys(dailyPricesObj).length;
    const missingCount = days - matchedCount;
    
    console.log(`[美团] 匹配结果: 成功=${matchedCount}, 缺失=${missingCount}, 总天数=${days}`);
    
    // 如果成功匹配了至少一半的日期，就使用表格提取的结果
    if (matchedCount >= days / 2) {
      const estimatedDates = [];
      
      if (missingCount > 0) {
        // 计算已匹配价格的总和
        const matchedSum = Object.values(dailyPricesObj).reduce((sum, p) => sum + p, 0);
        
        // 如果有总价，用总价减去已知价格来计算缺失价格
        if (totalPrice && totalPrice > matchedSum) {
          const remainingPrice = totalPrice - matchedSum;
          const missingDayPrice = Math.round((remainingPrice / missingCount) * 100) / 100;
          
          console.log(`[美团] 使用总价计算缺失价格: 总价=${totalPrice}, 已知=${matchedSum}, 剩余=${remainingPrice}, 缺失天数=${missingCount}, 每天=${missingDayPrice}`);
          
          for (const date of dates) {
            if (!dailyPricesObj[date]) {
              dailyPricesObj[date] = missingDayPrice;
              estimatedDates.push(date);
              console.log(`[美团] ⚠️ 根据总价计算填充: ${date} = ${missingDayPrice} (请核对)`);
            }
          }
        } else {
          // 没有总价或总价不合理，使用平均价格填充
          const avgPrice = Math.round((matchedSum / matchedCount) * 100) / 100;
          
          console.log(`[美团] 使用平均价格填充: 平均=${avgPrice}`);
          
          for (const date of dates) {
            if (!dailyPricesObj[date]) {
              dailyPricesObj[date] = avgPrice;
              estimatedDates.push(date);
              console.log(`[美团] ⚠️ 使用平均价格填充: ${date} = ${avgPrice} (请核对)`);
            }
          }
        }
      }
      
      // 输出最终的日期-价格映射表
      console.log('[美团] ✅ 最终每日价格映射:');
      for (const date of dates) {
        console.log(`  ${date}: ¥${dailyPricesObj[date]}`);
      }
      
      console.log('[美团] 使用底价构成提取的每日价格');
      return {
        value: dailyPricesObj,
        confidence: 0.95,
        imageIndex: 0,
        imageId: '',
        hasEstimatedPrices: missingCount > 0,
        estimatedDates: estimatedDates
      };
    } else {
      console.log('[美团] 表格匹配度不足，回退到简单策略');
    }
  } else {
    console.log('[美团] 未提供底价构成数据，回退到简单策略');
  }
  
  // 策略2: 回退到简单策略
  if (priceCandidates.length === 0) {
    return { value: {}, confidence: 0 };
  }
  
  // 过滤掉明显不是每日价格的候选项
  const filteredPrices = priceCandidates.filter(p => {
    // 排除"原价"（通常是门市价，不是实际价格）
    if (p.priceType === '原价') {
      return false;
    }
    // 排除过高的价格（可能是总价）
    if (p.price > 2000) {
      return false;
    }
    return true;
  });
  
  const sortedPrices = filteredPrices.sort((a, b) => b.confidence - a.confidence);
  
  if (sortedPrices.length === 0) {
    return { value: {}, confidence: 0 };
  }
  
  const dailyPricesObj = {};
  
  console.log('[美团] 使用简单策略分配价格，候选价格数:', sortedPrices.length);
  
  // 策略2.1: 价格数量 >= 天数，取前N个
  if (sortedPrices.length >= days) {
    for (let i = 0; i < days; i++) {
      dailyPricesObj[dates[i]] = sortedPrices[i].price;
    }
  }
  // 策略2.2: 只有1个价格，假设每天相同
  else if (sortedPrices.length === 1) {
    for (const date of dates) {
      dailyPricesObj[date] = sortedPrices[0].price;
    }
  }
  // 策略2.3: 价格数量 < 天数，循环使用
  else {
    for (let i = 0; i < days; i++) {
      dailyPricesObj[dates[i]] = sortedPrices[i % sortedPrices.length].price;
    }
  }
  
  return {
    value: dailyPricesObj,
    confidence: sortedPrices[0]?.confidence || 0.7,
    imageIndex: sortedPrices[0]?.imageIndex || 0,
    imageId: ''
  };
}

// ==================== 携程平台函数实现 ====================
// 携程平台使用通用函数（这是原始设计）
function extractPhoneNoCtrip(words) {
  return extractPhoneNo(words);
}

function extractOrdFromCtrip(words) {
  return extractOrdFrom(words);
}

function extractPayTypeCtrip(words) {
  return extractPayType(words);
}

function extractDatesCtrip(words) {
  return extractDates(words);
}

function extractRoomNameCtrip(words) {
  return extractRoomName(words);
}

function extractRoomCountCtrip(words) {
  return extractRoomCount(words);
}

function extractPricesCtrip(words) {
  return extractPrices(words);
}

function extractTotalPriceCtrip(words) {
  return extractTotalPrice(words);
}

function allocateDailyPricesCtrip(checkInDate, checkOutDate, priceCandidates, words, totalPrice) {
  return allocateDailyPrices(checkInDate, checkOutDate, priceCandidates, words, totalPrice);
}
