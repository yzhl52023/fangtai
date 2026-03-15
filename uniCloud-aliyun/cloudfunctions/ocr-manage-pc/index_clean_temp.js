'use strict';

/**
 * PC绔?OCR 绠＄悊浜戝嚱鏁?
 * 鍔熻兘锛氬浘鐗囪瘑鍒€佽处鍙风鐞嗐€佺粺璁℃煡璇€佹ā鏉跨鐞?
 * 
 * 鍩轰簬绉诲姩绔?OCR 绯荤粺瀹炵幇
 * 鏀寔鐧惧害 OCR 鍜岄樋閲屼簯 OCR
 */

const crypto = require('crypto');

exports.main = async (event, context) => {
  const { action, data } = event;
  
  // 鑾峰彇鏁版嵁搴撳紩鐢?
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
          message: '鏈煡鐨勬搷浣滅被鍨? ' + action
        };
    }
  } catch (e) {
    console.error('浜戝嚱鏁版墽琛屽け璐?', e);
    return {
      code: -1,
      message: '鏈嶅姟鍣ㄩ敊璇?,
      error: e.message
    };
  }
};


// ==================== 甯搁噺瀹氫箟 ====================

// 姝ｅ垯琛ㄨ揪寮?
const REGEX_CHINESE_NAME = /^[\u4e00-\u9fa5]{2,15}(路[\u4e00-\u9fa5]{2,})?$/;
const REGEX_MIXED_NAME = /^[\u4e00-\u9fa5a-zA-Z\s]{2,30}$/;
const REGEX_PHONE = /^1[3-9]\d{9}$/;
const REGEX_DATE = /^\d{4}[-\/骞碷\d{1,2}[-\/鏈圿\d{1,2}[鏃?$/;
const REGEX_DATE_RANGE = /(\d{4})[骞碶-\/](\d{1,2})[鏈圽-\/](\d{1,2})[鏃?\s*[鑷冲埌\-~]\s*(\d{4})[骞碶-\/](\d{1,2})[鏈圽-\/](\d{1,2})[鏃?/;
const REGEX_ROOM_NAME = /^.*(鎴縷搴妡濂楁埧|鏍囧噯|璞崕|缁忔祹|澶у簥|鍙屽簥|鍗曚汉|鍙屼汉|涓変汉|瀹跺涵|浜插瓙|铚滄湀|鍟嗗姟|琛屾斂|鎬荤粺).{6,}$/;
const REGEX_PRICE = /[楼锟\s*(\d+(?:\.\d{1,2})?)/;

// 璁㈠崟鏉ユ簮鍏抽敭璇嶆槧灏?
const ORDER_SOURCE_KEYWORDS = {
  '鎼虹▼': '鎼虹▼', 'ctrip': '鎼虹▼',
  '鍘诲摢鍎?: '鍘诲摢鍎跨綉', 'qunar': '鍘诲摢鍎跨綉',
  '椋炵尓': '椋炵尓', 'fliggy': '椋炵尓',
  '缇庡洟': '缇庡洟', 'meituan': '缇庡洟',
  '鑹洪緳': '鑹洪緳', 'elong': '鑹洪緳',
  '鍚岀▼': '鍚屽煄', 'tongcheng': '鍚屽煄',
  '閫斿': '閫斿', 'tujia': '閫斿',
  '澶т紬鐐硅瘎': '澶т紬鐐硅瘎', 'dianping': '澶т紬鐐硅瘎',
  'booking': 'booking',
  '灏忕尓': '灏忕尓鐭',
  '鏅鸿': '鏅鸿'
};

// 浠樻鏂瑰紡鍏抽敭璇嶆槧灏?
const PAYMENT_TYPE_KEYWORDS = {
  '鍒板簵': '鍒板簵鐜颁粯', '鐜颁粯': '鍒板簵鐜颁粯',
  '鎷呬繚': '宸叉媴淇?,
  '棰勪粯': '鍏ㄩ棰勪粯', '鍏ㄩ': '鍏ㄩ棰勪粯',
  '浼氬憳鍗?: '浼氬憳鍗￠浠?
};

// 濮撳悕鎺掗櫎璇嶅垪琛?
const NAME_EXCLUDE_WORDS = [
  '閰掑簵', '鎴块棿', '璁㈠崟', '瀹㈡埧', '棰勮', '鍏ヤ綇', '绂诲簵', '棰勮瀹㈡埧', '宸叉帴鍗?,
  '鑱旂郴鍙风爜', '璁㈠崟鏉ユ簮', '浠樻鏂瑰紡', '鎴块棿鍒楄〃', '鍩烘湰淇℃伅', '浠樻淇℃伅',
  '瀹汉鏈嶅姟', '鏀跨瓥淇℃伅', '鎼虹▼鎻愮ず', '鏂拌', '淇濈暀鎴?, '閰掑簵寮€绁?, '绔嬪嵆纭',
  '鍏ヤ綇鏃ユ湡', '绂诲簵鏃ユ湡', '寮犲ぇ搴?, '浠锋牸鍖呭惈', '鎴愪汉', '鏅鸿', '鍙栨秷', '鍙栨秷璁㈠崟',
  '纭骞舵彁浜よ鍗?, '闂村鏄庣粏', '鎶樺墠搴曚环', '鑺傛棩閿欏嘲', '鎻愬墠棰勮', '浼樻儬浼氶捇',
  '绉垎鑱旂洘', '绉垎鍙戞斁', '鍥藉唴閮ㄥ垎', '閰掑簵绔嬪噺', '娴侀噺鎺ㄥ箍', '浜戞', '鎶樺悗搴曚环',
  '椁愰', '涓嶅惈椁?, '鏇村', '鑱旂郴鏇村', '鏌ョ湅', '璇︽儏', '缂栬緫', '鍒犻櫎', '淇敼',
  '纭', '鎻愪氦', '淇濆瓨', '杩斿洖', '鍏抽棴', '鎵撳紑', '灞曞紑', '鏀惰捣', '鑱旂郴浜?,
  '瀹汉濮撳悕', '濮撳悕', '涓嬪崟缃戠珯', '鍙叆浣忎汉鏁?, '浜烘暟', '缃戠珯', '涓嬪崟', '鍙叆浣?,
  '鍏ヤ綇浜烘暟', '璁㈠崟鍙?, '鎴垮瀷', '鎴块棿鍙?, '搴婂瀷', '闂存暟', '澶╂暟', '鏅氭暟'
];

// ==================== 宸ュ叿鍑芥暟 ====================

/**
 * 寤惰繜鍑芥暟
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 鐢熸垚鍞竴ID
 */
function generateId(prefix = '') {
  return prefix + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 鏍煎紡鍖栨棩鏈?
 */
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 瑙ｆ瀽鏃ユ湡瀛楃涓?
 */
function parseDate(dateStr) {
  if (!dateStr) return null;
  
  // 绉婚櫎涓枃瀛楃
  let cleaned = dateStr.replace(/[骞存湀鏃/g, '-').replace(/\s+/g, '');
  
  // 缁熶竴鍒嗛殧绗?
  cleaned = cleaned.replace(/[\/]/g, '-');
  
  // 绉婚櫎鏈熬鐨勫垎闅旂
  cleaned = cleaned.replace(/-+$/, '');
  
  // 瑙ｆ瀽鏃ユ湡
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
 * 璁＄畻涓や釜鏃ユ湡涔嬮棿鐨勫ぉ鏁?
 */
function getDaysBetween(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * 鐢熸垚鏃ユ湡鑼冨洿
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


// ==================== OCR 鏈嶅姟璋冪敤 ====================

/**
 * 璋冪敤鐧惧害 OCR API
 */
async function callBaiduOCR(imageBase64, account) {
  const { api_key, secret_key } = account;
  
  // 1. 鑾峰彇 Access Token
  const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${api_key}&client_secret=${secret_key}`;
  
  const tokenRes = await uniCloud.httpclient.request(tokenUrl, {
    method: 'POST',
    dataType: 'json'
  });
  
  if (!tokenRes.data || !tokenRes.data.access_token) {
    throw new Error('鑾峰彇鐧惧害Access Token澶辫触');
  }
  
  const accessToken = tokenRes.data.access_token;
  
  // 2. 璋冪敤楂樼簿搴︽枃瀛楄瘑鍒?
  const ocrUrl = `https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic?access_token=${accessToken}`;
  
  // 绉婚櫎 Base64 鍓嶇紑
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
    throw new Error(ocrRes.data.error_msg || '鐧惧害OCR璇嗗埆澶辫触');
  }
  
  return ocrRes.data.words_result || [];
}

/**
 * 璋冪敤闃块噷浜?OCR API
 */
async function callAliyunOCR(imageBase64, account) {
  // 闃块噷浜?OCR 瀹炵幇锛堟殏鏃惰繑鍥炵┖鏁扮粍锛屽彲浠ュ悗缁ˉ鍏咃級
  console.log('闃块噷浜慜CR鏆傛湭瀹炵幇');
  return [];
}

/**
 * 閫夋嫨鍙敤鐨?OCR 璐﹀彿
 */
async function selectAvailableAccount(db, dbCmd, hotel_id = '') {
  const today = formatDate(new Date());
  const thisMonth = today.substring(0, 7);
  
  console.log('馃攳 [OCR] 寮€濮嬫煡璇㈠彲鐢ㄨ处鍙?..');
  console.log('馃攳 [OCR] 鏌ヨ鏉′欢 - hotel_id:', hotel_id, 'today:', today);
  
  // 鏌ヨ鎵€鏈夊彲鐢ㄨ处鍙凤紙鐘舵€佷负 active锛屾寜浼樺厛绾ф帓搴忥級
  // 娉ㄦ剰锛氫笉浣跨敤 _or 鏉′欢锛屾敼涓烘煡璇㈡墍鏈?active 璐﹀彿锛岀劧鍚庡湪浠ｇ爜涓繃婊?
  const accountsRes = await db.collection('ocr_accounts')
    .where({
      status: 'active'
    })
    .orderBy('priority', 'asc')
    .get();
  
  console.log('鉁?[OCR] 鏌ヨ鍒拌处鍙锋暟閲?', accountsRes.data ? accountsRes.data.length : 0);
  
  if (!accountsRes.data || accountsRes.data.length === 0) {
    console.error('鉂?[OCR] 鏁版嵁搴撲腑娌℃湁鍙敤鐨凮CR璐﹀彿');
    throw new Error('鏆傛棤鍙敤鐨凮CR璐﹀彿锛岃鍏堟坊鍔犺处鍙?);
  }
  
  // 杩囨护璐﹀彿锛氬尮閰?hotel_id 鎴栧叏灞€璐﹀彿锛坔otel_id 涓虹┖锛?
  const filteredAccounts = accountsRes.data.filter(account => {
    return account.hotel_id === hotel_id || account.hotel_id === '' || !account.hotel_id;
  });
  
  console.log('鉁?[OCR] 杩囨护鍚庤处鍙锋暟閲?', filteredAccounts.length);
  
  if (filteredAccounts.length === 0) {
    console.error('鉂?[OCR] 娌℃湁鍖归厤鐨勮处鍙凤紙hotel_id:', hotel_id, ')');
    throw new Error('鏆傛棤鍙敤鐨凮CR璐﹀彿锛岃鍏堟坊鍔犺处鍙?);
  }
  
  // 妫€鏌ユ瘡涓处鍙风殑浣跨敤鎯呭喌
  for (const account of filteredAccounts) {
    console.log('馃攳 [OCR] 妫€鏌ヨ处鍙?', account.account_name, '(', account.provider, ')');
    
    // 鏌ヨ浠婃棩浣跨敤缁熻
    const statsRes = await db.collection('ocr_usage_stats')
      .where({
        account_id: account._id,
        date: today
      })
      .get();
    
    const stats = statsRes.data[0] || { daily_count: 0, monthly_count: 0 };
    
    console.log('馃搳 [OCR] 璐﹀彿浣跨敤鎯呭喌 - 浠婃棩:', stats.daily_count, '/', account.daily_limit || 500);
    
    // 妫€鏌ユ槸鍚﹁秴闄?
    const dailyLimit = account.daily_limit || 500;
    const monthlyLimit = account.monthly_limit || 0;
    
    if (stats.daily_count < dailyLimit) {
      // 濡傛灉鏄樋閲屼簯锛岃繕闇€瑕佹鏌ユ湀闄愰
      if (account.provider === 'aliyun' && monthlyLimit > 0) {
        if (stats.monthly_count >= monthlyLimit) {
          console.log('鈿狅笍 [OCR] 璐﹀彿鏈堥檺棰濆凡婊★紝璺宠繃');
          continue; // 鏈堥檺棰濆凡婊★紝璺宠繃
        }
      }
      
      console.log('鉁?[OCR] 閫夋嫨璐﹀彿:', account.account_name);
      return account; // 鎵惧埌鍙敤璐﹀彿
    } else {
      console.log('鈿狅笍 [OCR] 璐﹀彿鏃ラ檺棰濆凡婊★紝璺宠繃');
    }
  }
  
  console.error('鉂?[OCR] 鎵€鏈夎处鍙峰潎宸茶秴闄?);
  throw new Error('鎵€鏈塐CR璐﹀彿鍧囧凡杈惧埌浣跨敤闄愰');
}

/**
 * 鏇存柊璐﹀彿浣跨敤缁熻
 */
async function updateAccountStats(db, dbCmd, accountId, provider, success) {
  const today = formatDate(new Date());
  const thisMonth = today.substring(0, 7);
  const now = Date.now();
  
  // 鏌ヨ浠婃棩缁熻
  const statsRes = await db.collection('ocr_usage_stats')
    .where({
      account_id: accountId,
      date: today
    })
    .get();
  
  if (statsRes.data.length > 0) {
    // 鏇存柊鐜版湁璁板綍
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
    // 鍒涘缓鏂拌褰?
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


// ==================== 瀛楁鎻愬彇閫昏緫 ====================

/**
 * 鎻愬彇瀹汉濮撳悕
 */
function extractTenantName(words) {
  const results = [];
  
  // 浼樺厛鏌ユ壘"瀹汉濮撳悕"鎴?濮撳悕"鏍囩鍚庨潰鐨勫唴瀹?
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 濡傛灉鎵惧埌"瀹汉濮撳悕"鎴?濮撳悕"鏍囩
    if (text === '瀹汉濮撳悕' || text === '濮撳悕' || text === '鍏ヤ綇浜?) {
      // 鏌ユ壘鍚庨潰鐨?-3涓瘝
      for (let j = i + 1; j < Math.min(i + 4, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 鎺掗櫎鍏抽敭璇?
        if (NAME_EXCLUDE_WORDS.includes(nextText)) {
          continue;
        }
        
        // 鎺掗櫎鍖呭惈鍏抽敭璇嶇殑鏂囨湰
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
        
        // 妫€鏌ユ槸鍚︿负绾腑鏂囧鍚嶏紙2-4涓眽瀛楋級
        if (REGEX_CHINESE_NAME.test(nextText) && nextText.length >= 2 && nextText.length <= 4) {
          results.push({
            value: nextText,
            confidence: (nextWord.probability?.average || 0.9) * 1.5, // 澶у箙鎻愰珮缃俊搴︼紝鍥犱负鏈夋爣绛句笖鏍煎紡姝ｇ‘
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || '',
            hasLabel: true // 鏍囪涓烘湁鏍囩鐨勭粨鏋?
          });
          break; // 鎵惧埌绗竴涓鍚堟潯浠剁殑灏卞仠姝紝鍥犱负閫氬父濮撳悕灏卞湪鏍囩鍚庨潰
        }
      }
    }
  }
  
  // 濡傛灉閫氳繃鏍囩鎵惧埌浜嗙粨鏋滐紝鐩存帴杩斿洖锛堝彧杩斿洖鏈€浣崇粨鏋滐級
  if (results.length > 0) {
    // 鎸夌疆淇″害鎺掑簭锛屽彧杩斿洖绗?涓?
    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 1);
  }
  
  // 濡傛灉娌℃湁鎵惧埌鏍囩锛屽垯浣跨敤鍘熸潵鐨勯€昏緫锛堥亶鍘嗘墍鏈夋枃鏈級
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 鎺掗櫎鍏抽敭璇?
    if (NAME_EXCLUDE_WORDS.includes(text)) {
      continue;
    }
    
    // 鎺掗櫎鍖呭惈鍏抽敭璇嶇殑鏂囨湰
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
    
    // 妫€鏌ユ槸鍚︿负绾腑鏂囧鍚嶏紙2-4涓眽瀛楋級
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
  
  // 鎸夌疆淇″害鎺掑簭锛岃繑鍥炲墠3涓?
  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
}

/**
 * 鎻愬彇鎵嬫満鍙?
 */
function extractPhoneNo(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 鏍囧噯鎵嬫満鍙?
    if (REGEX_PHONE.test(text)) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.95,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
    // 铏氭嫙鍙风爜锛?寮€澶?0-13浣?+ 鍒嗘満鍙凤級
    else if (/0\d{10,13}[,锛屻€乚\s*\d+/.test(text)) {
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
 * 鎻愬彇璁㈠崟鏉ユ簮
 */
function extractOrdFrom(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim().toLowerCase();
    
    // 妫€鏌ユ槸鍚﹀尮閰嶈鍗曟潵婧愬叧閿瘝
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
 * 鎻愬彇浠樻鏂瑰紡
 */
function extractPayType(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚﹀尮閰嶄粯娆炬柟寮忓叧閿瘝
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
 * 鎻愬彇鏃ユ湡
 */
function extractDates(words) {
  const checkInDates = [];
  const checkOutDates = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚︿负鏃ユ湡鏍煎紡
    if (REGEX_DATE.test(text)) {
      const date = parseDate(text);
      if (date) {
        const dateObj = {
          value: date,
          confidence: word.probability?.average || 0.95,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        };
        
        // 鍒ゆ柇鏄叆浣忚繕鏄搴楁棩鏈?
        if (i > 0) {
          const prevText = words[i - 1].words.trim();
          if (prevText.includes('鍏ヤ綇')) {
            checkInDates.push(dateObj);
          } else if (prevText.includes('绂诲簵') || prevText.includes('閫€鎴?)) {
            checkOutDates.push(dateObj);
          } else {
            // 榛樿鍔犲叆鍏ヤ綇鏃ユ湡
            checkInDates.push(dateObj);
          }
        } else {
          checkInDates.push(dateObj);
        }
      }
    }
    // 妫€鏌ユ棩鏈熻寖鍥?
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
 * 鎻愬彇瀹㈡埧鍚嶇О
 */
function extractRoomName(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚︿负瀹㈡埧鍚嶇О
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
 * 鎻愬彇鎴块棿鏁伴噺
 */
function extractRoomCount(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚︿负鏁板瓧
    if (/^\d+$/.test(text)) {
      const count = parseInt(text);
      if (count >= 1 && count <= 10) {
        // 妫€鏌ュ墠鍚庢枃鏄惁鏈?闂?銆?鎴?绛夊叧閿瘝
        const prevText = i > 0 ? words[i - 1].words.trim() : '';
        const nextText = i < words.length - 1 ? words[i + 1].words.trim() : '';
        
        if (prevText.includes('鎴?) || nextText.includes('闂?) || nextText.includes('鎴?)) {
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
 * 鎻愬彇浠锋牸
 */
function extractPrices(words) {
  const priceCandidates = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚﹀寘鍚环鏍?
    const priceMatch = text.match(REGEX_PRICE);
    if (priceMatch) {
      const price = parseFloat(priceMatch[1]);
      if (price >= 50 && price <= 5000) {
        // 鍒ゆ柇浠锋牸绫诲瀷
        let priceType = '绾暟瀛?;
        let confidence = 0.6;
        
        if (text.includes('鎶樺悗搴曚环')) {
          priceType = '鎶樺悗搴曚环';
          confidence = 0.95;
        } else if (text.includes('鎶樺墠搴曚环')) {
          priceType = '鎶樺墠搴曚环';
          confidence = 0.3;
        } else if (text.includes('搴曚环') || text.includes('浠锋牸')) {
          priceType = '甯﹀叧閿瘝';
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
    // 绾暟瀛椾环鏍?
    else if (/^\d+(\.\d{1,2})?$/.test(text)) {
      const price = parseFloat(text);
      if (price >= 50 && price <= 5000) {
        priceCandidates.push({
          price: price,
          confidence: 0.6,
          imageIndex: word.imageIndex || 0,
          sourceText: text,
          priceType: '绾暟瀛?
        });
      }
    }
  }
  
  return priceCandidates;
}

/**
 * 鎻愬彇鎬讳环
 */
function extractTotalPrice(words) {
  const results = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚﹀寘鍚€讳环鍏抽敭璇?
    if (text.includes('鎬讳环') || text.includes('鍚堣') || text.includes('搴斾粯') || 
        text.includes('棰勮鏀跺叆') || text.includes('瀹炴敹')) {
      
      console.log('鎵惧埌鎬讳环鍏抽敭璇?', text);
      
      // 鍏堝皾璇曚粠褰撳墠琛屾彁鍙栦环鏍?
      let priceMatch = text.match(REGEX_PRICE);
      if (priceMatch) {
        const price = parseFloat(priceMatch[1]);
        console.log('浠庡綋鍓嶈鎻愬彇鎬讳环:', price);
        results.push({
          value: price,
          confidence: 0.9,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
      } else {
        // 濡傛灉褰撳墠琛屾病鏈変环鏍硷紝妫€鏌ヤ笅涓€琛?
        if (i + 1 < words.length) {
          const nextText = words[i + 1].words.trim();
          priceMatch = nextText.match(REGEX_PRICE);
          if (priceMatch) {
            const price = parseFloat(priceMatch[1]);
            console.log('浠庝笅涓€琛屾彁鍙栨€讳环:', price);
            results.push({
              value: price,
              confidence: 0.9,
              imageIndex: word.imageIndex || 0,
              imageId: word.imageId || ''
            });
          } else {
            // 灏濊瘯鍖归厤绾暟瀛?
            const pureNumberMatch = nextText.match(/^(\d+(?:\.\d{1,2})?)$/);
            if (pureNumberMatch) {
              const price = parseFloat(pureNumberMatch[1]);
              if (price >= 50 && price <= 10000) {
                console.log('浠庝笅涓€琛屾彁鍙栨€讳环(绾暟瀛?:', price);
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
  
  console.log('鎻愬彇鍒扮殑鎬讳环鏁伴噺:', results.length);
  if (results.length > 0) {
    console.log('鎬讳环鍒楄〃:', results.map(r => r.value));
  }
  
  return results;
}

/**
 * 浠?闂村鏄庣粏"琛ㄦ牸涓彁鍙栨瘡鏃ヤ环鏍?
 * 杩欎釜鍑芥暟涓撻棬鐢ㄤ簬璇嗗埆鎼虹▼绛塐TA骞冲彴鐨勯棿澶滄槑缁嗚〃鏍?
 */
function extractDailyPricesFromTable(words) {
  const dailyPrices = [];
  
  // 1. 鏌ユ壘"闂村鏄庣粏"鍏抽敭璇嶇殑浣嶇疆
  let tableStartIndex = -1;
  for (let i = 0; i < words.length; i++) {
    const text = words[i].words.trim();
    if (text.includes('闂村鏄庣粏') || text.includes('鏃ユ湡鏄庣粏') || text.includes('姣忔棩浠锋牸')) {
      tableStartIndex = i;
      console.log('鎵惧埌琛ㄦ牸鏍囬:', text, '浣嶇疆:', i);
      break;
    }
  }
  
  // 濡傛灉娌℃壘鍒拌〃鏍兼爣棰橈紝杩斿洖绌?
  if (tableStartIndex === -1) {
    console.log('鏈壘鍒伴棿澶滄槑缁嗚〃鏍?);
    return dailyPrices;
  }
  
  // 2. 浠庤〃鏍兼爣棰樺悗寮€濮嬫煡鎵炬棩鏈?浠锋牸瀵?
  // 鏃ユ湡鏍煎紡: 12-07銆?2/07銆?025-12-07绛?
  const dateRegex = /(\d{1,2})[-\/](\d{1,2})|(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/;
  
  for (let i = tableStartIndex + 1; i < words.length; i++) {
    const text = words[i].words.trim();
    
    // 妫€鏌ユ槸鍚﹀寘鍚棩鏈?
    const dateMatch = text.match(dateRegex);
    if (dateMatch) {
      // 鎻愬彇鏃ユ湡
      let month, day;
      if (dateMatch[1] && dateMatch[2]) {
        // 鏍煎紡: 12-07
        month = dateMatch[1];
        day = dateMatch[2];
      } else if (dateMatch[3] && dateMatch[4] && dateMatch[5]) {
        // 鏍煎紡: 2025-12-07
        month = dateMatch[4];
        day = dateMatch[5];
      }
      
      // 鍦ㄥ悓涓€琛屾垨涓嬩竴琛屾煡鎵句环鏍?
      // 鍏堟鏌ュ綋鍓嶈鏄惁鍖呭惈浠锋牸
      let price = null;
      let priceText = text;
      
      // 灏濊瘯浠庡綋鍓嶆枃鏈腑鎻愬彇浠锋牸
      const priceMatch = priceText.match(/(\d+(?:\.\d{1,2})?)/g);
      if (priceMatch && priceMatch.length > 0) {
        // 鍙栨渶鍚庝竴涓暟瀛椾綔涓轰环鏍硷紙閫氬父鏃ユ湡鍦ㄥ墠锛屼环鏍煎湪鍚庯級
        const lastNumber = parseFloat(priceMatch[priceMatch.length - 1]);
        if (lastNumber >= 50 && lastNumber <= 5000) {
          price = lastNumber;
        }
      }
      
      // 濡傛灉褰撳墠琛屾病鎵惧埌浠锋牸锛屾鏌ヤ笅涓€琛?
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
        console.log(`鎻愬彇鍒版瘡鏃ヤ环鏍? ${month}-${day} = ${price}`);
      }
    }
    
    // 濡傛灉閬囧埌鍏朵粬琛ㄦ牸鏍囬鎴栧叧閿瘝锛屽仠姝㈡煡鎵?
    if (text.includes('瀵瑰鏈嶅姟') || text.includes('鏀跨瓥淇℃伅') || 
        text.includes('鎴夸环') || text.includes('鎬讳环')) {
      break;
    }
  }
  
  return dailyPrices;
}

/**
 * 鍒嗛厤姣忔棩浠锋牸锛堟敼杩涚増锛?
 * 浼樺厛浣跨敤琛ㄦ牸鎻愬彇鐨勬瘡鏃ヤ环鏍硷紝濡傛灉澶辫触鍒欏洖閫€鍒板師鏉ョ殑绠€鍗曠瓥鐣?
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
  
  console.log('寮€濮嬪垎閰嶆瘡鏃ヤ环鏍硷紝鍏ヤ綇:', checkInDate, '绂诲簵:', checkOutDate, '澶╂暟:', days);
  console.log('鎬讳环:', totalPrice);
  
  // 绛栫暐1: 浼樺厛灏濊瘯浠庤〃鏍间腑鎻愬彇姣忔棩浠锋牸
  if (words && words.length > 0) {
    const tablePrices = extractDailyPricesFromTable(words);
    
    if (tablePrices.length > 0) {
      console.log('浠庤〃鏍间腑鎻愬彇鍒?, tablePrices.length, '涓瘡鏃ヤ环鏍?);
      
      const dailyPricesObj = {};
      const checkInYear = new Date(checkInDate).getFullYear();
      
      // 灏嗚〃鏍间腑鐨勬棩鏈?浠锋牸瀵瑰簲鍒板畬鏁存棩鏈?
      for (const item of tablePrices) {
        const fullDate = `${checkInYear}-${item.month.padStart(2, '0')}-${item.day.padStart(2, '0')}`;
        
        // 妫€鏌ヨ繖涓棩鏈熸槸鍚﹀湪鍏ヤ綇-绂诲簵鑼冨洿鍐?
        if (dates.includes(fullDate)) {
          dailyPricesObj[fullDate] = item.price;
          console.log(`鍖归厤鎴愬姛: ${fullDate} = ${item.price}`);
        }
      }
      
      // 濡傛灉鎴愬姛鍖归厤浜嗚嚦灏戜竴鍗婄殑鏃ユ湡锛屽氨浣跨敤琛ㄦ牸鎻愬彇鐨勭粨鏋?
      if (Object.keys(dailyPricesObj).length >= days / 2) {
        const matchedCount = Object.keys(dailyPricesObj).length;
        const missingCount = days - matchedCount;
        const estimatedDates = [];  // 璁板綍浼扮畻鐨勬棩鏈?
        
        if (missingCount > 0) {
          // 璁＄畻宸插尮閰嶄环鏍肩殑鎬诲拰
          const matchedSum = Object.values(dailyPricesObj).reduce((sum, p) => sum + p, 0);
          
          // 濡傛灉鏈夋€讳环锛岀敤鎬讳环鍑忓幓宸茬煡浠锋牸鏉ヨ绠楃己澶变环鏍?
          if (totalPrice && totalPrice > matchedSum) {
            const remainingPrice = totalPrice - matchedSum;
            const missingDayPrice = Math.round((remainingPrice / missingCount) * 100) / 100;
            
            console.log(`浣跨敤鎬讳环璁＄畻缂哄け浠锋牸: 鎬讳环=${totalPrice}, 宸茬煡=${matchedSum}, 鍓╀綑=${remainingPrice}, 缂哄け澶╂暟=${missingCount}, 姣忓ぉ=${missingDayPrice}`);
            
            for (const date of dates) {
              if (!dailyPricesObj[date]) {
                dailyPricesObj[date] = missingDayPrice;
                estimatedDates.push(date);  // 璁板綍浼扮畻鐨勬棩鏈?
                console.log(`鈿狅笍 鏍规嵁鎬讳环璁＄畻濉厖: ${date} = ${missingDayPrice} (璇锋牳瀵?`);
              }
            }
          } else {
            // 娌℃湁鎬讳环鎴栨€讳环涓嶅悎鐞嗭紝浣跨敤骞冲潎浠锋牸濉厖
            const avgPrice = Math.round((matchedSum / matchedCount) * 100) / 100;
            
            console.log(`浣跨敤骞冲潎浠锋牸濉厖: 骞冲潎=${avgPrice}`);
            
            for (const date of dates) {
              if (!dailyPricesObj[date]) {
                dailyPricesObj[date] = avgPrice;
                estimatedDates.push(date);  // 璁板綍浼扮畻鐨勬棩鏈?
                console.log(`鈿狅笍 浣跨敤骞冲潎浠锋牸濉厖: ${date} = ${avgPrice} (璇锋牳瀵?`);
              }
            }
          }
        }
        
        console.log('浣跨敤琛ㄦ牸鎻愬彇鐨勬瘡鏃ヤ环鏍?);
        return {
          value: dailyPricesObj,
          confidence: 0.95,
          imageIndex: 0,
          imageId: '',
          hasEstimatedPrices: missingCount > 0,  // 鏍囪鏄惁鏈変及绠楃殑浠锋牸
          estimatedDates: estimatedDates  // 杩斿洖浼扮畻鐨勬棩鏈熷垪琛?
        };
      } else {
        console.log('琛ㄦ牸鍖归厤搴︿笉瓒筹紝鍥為€€鍒扮畝鍗曠瓥鐣?);
      }
    } else {
      console.log('鏈粠琛ㄦ牸涓彁鍙栧埌姣忔棩浠锋牸锛屽洖閫€鍒扮畝鍗曠瓥鐣?);
    }
  }
  
  // 绛栫暐2: 鍥為€€鍒板師鏉ョ殑绠€鍗曠瓥鐣?
  if (priceCandidates.length === 0) {
    return { value: {}, confidence: 0 };
  }
  
  // 杩囨护鎺夋槑鏄句笉鏄瘡鏃ヤ环鏍肩殑鍊欓€夐」
  const filteredPrices = priceCandidates.filter(p => {
    // 鎺掗櫎"鎶樺墠搴曚环"锛堥€氬父鏄師浠凤紝涓嶆槸瀹為檯浠锋牸锛?
    if (p.priceType === '鎶樺墠搴曚环') {
      return false;
    }
    // 鎺掗櫎杩囬珮鐨勪环鏍硷紙鍙兘鏄€讳环锛?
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
  
  console.log('浣跨敤绠€鍗曠瓥鐣ュ垎閰嶄环鏍硷紝鍊欓€変环鏍兼暟:', sortedPrices.length);
  
  // 绛栫暐2.1: 浠锋牸鏁伴噺 >= 澶╂暟锛屽彇鍓峃涓?
  if (sortedPrices.length >= days) {
    for (let i = 0; i < days; i++) {
      dailyPricesObj[dates[i]] = sortedPrices[i].price;
    }
  }
  // 绛栫暐2.2: 鍙湁1涓环鏍硷紝鍋囪姣忓ぉ鐩稿悓
  else if (sortedPrices.length === 1) {
    for (const date of dates) {
      dailyPricesObj[date] = sortedPrices[0].price;
    }
  }
  // 绛栫暐2.3: 浠锋牸鏁伴噺 < 澶╂暟锛屽惊鐜娇鐢?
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


// ==================== 涓昏鍔熻兘瀹炵幇 ====================

/**
 * 鍥剧墖璇嗗埆涓诲嚱鏁?
 */
async function recognizeImage(data, db, dbCmd) {
  const { images, hotel_id, template_id, platform } = data;  // 鏂板 platform 鍙傛暟
  
  if (!images || !Array.isArray(images) || images.length === 0) {
    return {
      code: -1,
      message: '璇锋彁渚涜璇嗗埆鐨勫浘鐗?
    };
  }
  
  if (images.length > 9) {
    return {
      code: -1,
      message: '鏈€澶氭敮鎸?寮犲浘鐗?
    };
  }
  
  // 纭畾璇嗗埆骞冲彴锛堥粯璁や负鎼虹▼锛?
  const recognizePlatform = platform || 'ctrip';
  
  try {
    // 1. 閫夋嫨鍙敤鐨?OCR 璐﹀彿
    const account = await selectAvailableAccount(db, dbCmd, hotel_id);
    
    console.log('浣跨敤OCR璐﹀彿:', account.account_name, account.provider);
    
    // 2. 璇嗗埆鎵€鏈夊浘鐗?
    const ocrResults = [];
    const allWords = [];
    
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      
      // QPS 闄愬埗锛氱櫨搴?3绉掗棿闅旓紝闃块噷浜?1绉掗棿闅?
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
        
        // 娣诲姞鍥剧墖绱㈠紩鍜孖D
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
        
        // 鏇存柊缁熻锛堟垚鍔燂級
        await updateAccountStats(db, dbCmd, account._id, account.provider, true);
        
      } catch (e) {
        console.error(`鍥剧墖${i}璇嗗埆澶辫触:`, e);
        
        ocrResults.push({
          imageIndex: i,
          imageId: generateId('img_' + i + '_'),
          words: [],
          wordsCount: 0,
          success: false,
          error: e.message
        });
        
        // 鏇存柊缁熻锛堝け璐ワ級
        await updateAccountStats(db, dbCmd, account._id, account.provider, false);
      }
    }
    
    // 3. 鎻愬彇瀛楁锛堟牴鎹钩鍙伴€夋嫨涓嶅悓鐨勬彁鍙栭€昏緫锛?
    let extractedFields;
    
    if (recognizePlatform === 'meituan') {
      // ==================== 缇庡洟骞冲彴澶勭悊閫昏緫 ====================
      extractedFields = extractFieldsMeituan(allWords);
    } else {
      // ==================== 鎼虹▼骞冲彴澶勭悊閫昏緫 ====================
      extractedFields = extractFieldsCtrip(allWords);
    }
    
    // 7. 缁熻
    const stats = {
      total: images.length,
      success: ocrResults.filter(r => r.success).length,
      fail: ocrResults.filter(r => !r.success).length
    };
    
    // 8. 杩斿洖缁撴灉
    return {
      code: 0,
      message: '璇嗗埆鎴愬姛',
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
    console.error('OCR璇嗗埆澶辫触:', e);
    return {
      code: -1,
      message: e.message || 'OCR璇嗗埆澶辫触',
      error: e.message
    };
  }
}


// ==================== 骞冲彴鐙珛澶勭悊閫昏緫 ====================

/**
 * 鎼虹▼骞冲彴瀛楁鎻愬彇涓诲嚱鏁?
 * 瀹屽叏鐙珛鐨勬惡绋嬪鐞嗛€昏緫
 */
function extractFieldsCtrip(allWords) {
  console.log('馃數 [鎼虹▼] 寮€濮嬫彁鍙栧瓧娈?..');
  
  // 1. 鎻愬彇鍩虹瀛楁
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
  
  // 2. 鎻愬彇鏃ユ湡
  const { checkInDates, checkOutDates } = extractDates(allWords);
  extractedFields.check_in_date = checkInDates;
  extractedFields.check_out_date = checkOutDates;
  
  // 3. 鑷姩閫夋嫨鍏ヤ綇鍜岀搴楁棩鏈?
  const allDates = [...checkInDates, ...checkOutDates]
    .map(d => d.value)
    .sort();
  
  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null;
  const finalCheckOutDate = allDates.length > 0 ? allDates[allDates.length - 1] : null;
  
  // 4. 鍒嗛厤姣忔棩浠锋牸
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
  
  console.log('鉁?[鎼虹▼] 瀛楁鎻愬彇瀹屾垚');
  return extractedFields;
}

/**
 * 缇庡洟骞冲彴瀛楁鎻愬彇涓诲嚱鏁?
 * 瀹屽叏鐙珛鐨勭編鍥㈠鐞嗛€昏緫
 */
function extractFieldsMeituan(allWords) {
  console.log('馃煚 [缇庡洟] 寮€濮嬫彁鍙栧瓧娈?..');
  
  // 1. 鎻愬彇鍩虹瀛楁
  const extractedFields = {
    tenant_name: extractTenantNameMeituan(allWords),
    phone_no: extractPhoneNoMeituan(allWords),
    ord_from: [{ value: '缇庡洟', confidence: 1.0, imageIndex: 0, imageId: '' }],
    ord_pay_type: extractPayTypeMeituan(allWords),
    room_name: extractRoomNameMeituan(allWords),
    room_count: extractRoomCountMeituan(allWords),
    price_candidates: extractPricesMeituan(allWords),
    total_price: extractTotalPriceMeituan(allWords)
  };
  
  // 2. 鎻愬彇鏃ユ湡
  const { checkInDates, checkOutDates } = extractDatesMeituan(allWords);
  extractedFields.check_in_date = checkInDates;
  extractedFields.check_out_date = checkOutDates;
  
  // 3. 鑷姩閫夋嫨鍏ヤ綇鍜岀搴楁棩鏈?
  const allDates = [...checkInDates, ...checkOutDates]
    .map(d => d.value)
    .sort();
  
  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null;
  const finalCheckOutDate = allDates.length > 0 ? allDates[allDates.length - 1] : null;
  
  // 4. 鍒嗛厤姣忔棩浠锋牸
  if (finalCheckInDate && finalCheckOutDate) {
    const totalPriceValue = extractedFields.total_price.length > 0 ? 
      extractedFields.total_price[0].value : null;
    
    const dailyPricesResult = allocateDailyPricesMeituan(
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
  
  console.log('鉁?[缇庡洟] 瀛楁鎻愬彇瀹屾垚');
  return extractedFields;
}


/**
 * 璐﹀彿绠＄悊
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
          message: '鏈煡鐨勮处鍙锋搷浣? ' + method
        };
    }
  } catch (e) {
    console.error('璐﹀彿绠＄悊澶辫触:', e);
    return {
      code: -1,
      message: '璐﹀彿绠＄悊澶辫触',
      error: e.message
    };
  }
}

/**
 * 鏌ヨ璐﹀彿鍒楄〃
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
    message: '鏌ヨ鎴愬姛',
    data: res.data
  };
}

/**
 * 娣诲姞璐﹀彿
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
      message: '璇锋彁渚涘畬鏁寸殑璐﹀彿淇℃伅'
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
    message: '娣诲姞鎴愬姛',
    data: { id: res.id }
  };
}

/**
 * 鏇存柊璐﹀彿
 */
async function updateAccount(data, db, dbCmd) {
  const { id, status, priority, daily_limit, monthly_limit, notes } = data;
  
  if (!id) {
    return {
      code: -1,
      message: '璇锋彁渚涜处鍙稩D'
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
    message: '鏇存柊鎴愬姛'
  };
}

/**
 * 鍒犻櫎璐﹀彿
 */
async function deleteAccount(data, db) {
  const { id } = data;
  
  if (!id) {
    return {
      code: -1,
      message: '璇锋彁渚涜处鍙稩D'
    };
  }
  
  await db.collection('ocr_accounts').doc(id).remove();
  
  return {
    code: 0,
    message: '鍒犻櫎鎴愬姛'
  };
}

/**
 * 鑾峰彇缁熻鏁版嵁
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
      message: '鏌ヨ鎴愬姛',
      data: res.data
    };
  } catch (e) {
    console.error('鑾峰彇缁熻澶辫触:', e);
    return {
      code: -1,
      message: '鑾峰彇缁熻澶辫触',
      error: e.message
    };
  }
}

/**
 * 妯℃澘绠＄悊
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
          message: '鏈煡鐨勬ā鏉挎搷浣? ' + method
        };
    }
  } catch (e) {
    console.error('妯℃澘绠＄悊澶辫触:', e);
    return {
      code: -1,
      message: '妯℃澘绠＄悊澶辫触',
      error: e.message
    };
  }
}

/**
 * 鏌ヨ妯℃澘鍒楄〃
 */
async function listTemplates(data, db) {
  const { hotel_id } = data;
  
  if (!hotel_id) {
    return {
      code: -1,
      message: '璇锋彁渚涢厭搴桰D'
    };
  }
  
  const res = await db.collection('ocr_templates')
    .where({ hotel_id: hotel_id })
    .orderBy('usage_count', 'desc')
    .get();
  
  return {
    code: 0,
    message: '鏌ヨ鎴愬姛',
    data: res.data
  };
}

/**
 * 淇濆瓨妯℃澘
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
      message: '璇锋彁渚涢厭搴桰D鍜屾ā鏉垮悕绉?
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
    message: '淇濆瓨鎴愬姛',
    data: { id: res.id, template_id: templateId }
  };
}

/**
 * 鍒犻櫎妯℃澘
 */
async function deleteTemplate(data, db) {
  const { id } = data;
  
  if (!id) {
    return {
      code: -1,
      message: '璇锋彁渚涙ā鏉縄D'
    };
  }
  
  await db.collection('ocr_templates').doc(id).remove();
  
  return {
    code: 0,
    message: '鍒犻櫎鎴愬姛'
  };
}


// ==================== 鎼虹▼骞冲彴瀹屾暣澶勭悊閫昏緫 ====================

/**
 * 鎼虹▼骞冲彴瀛楁鎻愬彇涓诲嚱鏁?
 * 瀹屽叏鐙珛鐨勬惡绋嬪鐞嗛€昏緫
 */
function extractFieldsCtrip(allWords) {
  console.log('馃數 [鎼虹▼] 寮€濮嬫彁鍙栧瓧娈?..');
  
  // 1. 鎻愬彇鍩虹瀛楁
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
  
  // 2. 鎻愬彇鏃ユ湡
  const { checkInDates, checkOutDates } = extractDatesCtrip(allWords);
  extractedFields.check_in_date = checkInDates;
  extractedFields.check_out_date = checkOutDates;
  
  // 3. 鑷姩閫夋嫨鍏ヤ綇鍜岀搴楁棩鏈?
  const allDates = [...checkInDates, ...checkOutDates]
    .map(d => d.value)
    .sort();
  
  const finalCheckInDate = allDates.length > 0 ? allDates[0] : null;
  const finalCheckOutDate = allDates.length > 0 ? allDates[allDates.length - 1] : null;
  
  // 4. 鍒嗛厤姣忔棩浠锋牸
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
  
  console.log('鉁?[鎼虹▼] 瀛楁鎻愬彇瀹屾垚');
  return extractedFields;
}

/**
 * 鎻愬彇瀹汉濮撳悕锛堟惡绋嬶級
 */
function extractTenantNameCtrip(words) {
  const results = [];
  
  // 浼樺厛鏌ユ壘"鍏ヤ綇浜?銆?瀹汉濮撳悕"鎴?濮撳悕"鏍囩鍚庨潰鐨勫唴瀹?
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 缇庡洟鍙兘浣跨敤"鍏ヤ綇浜?銆?鑱旂郴浜?绛夋爣绛?
    if (text === '鍏ヤ綇浜? || text === '鑱旂郴浜? || text === '瀹汉濮撳悕' || text === '濮撳悕') {
      // 鏌ユ壘鍚庨潰鐨?-3涓瘝
      for (let j = i + 1; j < Math.min(i + 4, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 鎺掗櫎鍏抽敭璇?
        if (NAME_EXCLUDE_WORDS.includes(nextText)) {
          continue;
        }
        
        // 鎺掗櫎鍖呭惈鍏抽敭璇嶇殑鏂囨湰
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
        
        // 妫€鏌ユ槸鍚︿负绾腑鏂囧鍚嶏紙2-4涓眽瀛楋級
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
  
  // 濡傛灉閫氳繃鏍囩鎵惧埌浜嗙粨鏋滐紝鐩存帴杩斿洖
  if (results.length > 0) {
    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 1);
  }
  
  // 濡傛灉娌℃湁鎵惧埌鏍囩锛屽垯浣跨敤閫氱敤閫昏緫
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 鎺掗櫎鍏抽敭璇?
    if (NAME_EXCLUDE_WORDS.includes(text)) {
      continue;
    }
    
    // 鎺掗櫎鍖呭惈鍏抽敭璇嶇殑鏂囨湰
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
    
    // 妫€鏌ユ槸鍚︿负绾腑鏂囧鍚嶏紙2-4涓眽瀛楋級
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
 * 鎻愬彇鎵嬫満鍙凤紙缇庡洟锛?
 * 缇庡洟璁㈠崟涓墜鏈哄彿閫氬父闇€瑕佺偣鍑绘墠鑳芥煡鐪嬶紝OCR鍙兘鎴彇涓嶅埌
 * 濡傛灉鎴彇涓嶅埌锛岃繑鍥炵┖鏁扮粍锛屽墠绔細鐣欑┖浣嶇疆
 */
function extractPhoneNoMeituan(words) {
  const results = [];
  
  // 鍏堝皾璇曟煡鎵?鑱旂郴瀹汉"鎴?鑱旂郴浜?鏍囩鍚庣殑鎵嬫満鍙?
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('鑱旂郴瀹汉') || text.includes('鑱旂郴浜?) || text.includes('鑱旂郴鐢佃瘽')) {
      // 鏌ユ壘鍚庨潰鐨勫嚑涓瘝
      for (let j = i + 1; j < Math.min(i + 5, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 鏍囧噯鎵嬫満鍙?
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
  
  // 濡傛灉娌℃壘鍒版爣绛撅紝灏濊瘯鍏ㄦ枃鎼滅储鎵嬫満鍙?
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 鏍囧噯鎵嬫満鍙?
    if (REGEX_PHONE.test(text)) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.95,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
  }
  
  // 濡傛灉鎴彇涓嶅埌锛岃繑鍥炵┖鏁扮粍
  return results;
}

/**
 * 鎻愬彇浠樻鏂瑰紡锛堢編鍥級
 * 鎵€鏈塐TA骞冲彴缁熶竴涓?鍏ㄩ棰勪粯"
 */
function extractPayTypeMeituan(words) {
  // 缇庡洟绛塐TA骞冲彴缁熶竴杩斿洖"鍏ㄩ棰勪粯"
  return [{
    value: '鍏ㄩ棰勪粯',
    confidence: 1.0,
    imageIndex: 0,
    imageId: ''
  }];
}

/**
 * 鎻愬彇鏃ユ湡锛堢編鍥級
 * 閲囩敤鏍囩瀹氫綅鏂瑰紡锛氭壘鍒?鍏ョ鏃ユ湡"鏍囩锛岀劧鍚庤В鏋愬悗闈㈢殑鏃ユ湡鑼冨洿
 * 鏍煎紡绀轰緥锛?2-18 鑷?12-19 鍏?鏅?鎴?01-09 鑷?01-12 鍏?鏅?
 */
function extractDatesMeituan(words) {
  const checkInDates = [];
  const checkOutDates = [];
  
  console.log('[缇庡洟] 寮€濮嬫彁鍙栨棩鏈?..');
  
  // 绛栫暐1: 鏌ユ壘"鍏ョ鏃ユ湡"鏍囩
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('鍏ョ鏃ユ湡') || text.includes('鍏ヤ綇鏃ユ湡')) {
      console.log('[缇庡洟] 鎵惧埌鏃ユ湡鏍囩:', text);
      
      // 鏌ユ壘鍚庨潰鐨勬棩鏈熻寖鍥?
      for (let j = i + 1; j < Math.min(i + 5, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        console.log('[缇庡洟] 妫€鏌ユ枃鏈?', nextText);
        
        // 鍖归厤鏍煎紡锛?2-18 鑷?12-19 鎴?01-09 鑷?01-12
        const dateRangeMatch = nextText.match(/(\d{1,2})-(\d{1,2})\s*[鑷冲埌]\s*(\d{1,2})-(\d{1,2})/);
        if (dateRangeMatch) {
          const currentYear = new Date().getFullYear();
          const startMonth = dateRangeMatch[1];
          const startDay = dateRangeMatch[2];
          const endMonth = dateRangeMatch[3];
          const endDay = dateRangeMatch[4];
          
          const startDate = parseDate(`${currentYear}-${startMonth}-${startDay}`);
          const endDate = parseDate(`${currentYear}-${endMonth}-${endDay}`);
          
          console.log('[缇庡洟] 瑙ｆ瀽鍒版棩鏈熻寖鍥?', startDate, '鑷?, endDate);
          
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
  
  // 绛栫暐2: 濡傛灉娌℃壘鍒版爣绛撅紝浣跨敤閫氱敤鏃ユ湡鎻愬彇閫昏緫
  console.log('[缇庡洟] 鏈壘鍒版棩鏈熸爣绛撅紝浣跨敤閫氱敤閫昏緫');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ棩鏈熻寖鍥存牸寮?
    const dateRangeMatch = text.match(/(\d{1,2})-(\d{1,2})\s*[鑷冲埌]\s*(\d{1,2})-(\d{1,2})/);
    if (dateRangeMatch) {
      const currentYear = new Date().getFullYear();
      const startMonth = dateRangeMatch[1];
      const startDay = dateRangeMatch[2];
      const endMonth = dateRangeMatch[3];
      const endDay = dateRangeMatch[4];
      
      const startDate = parseDate(`${currentYear}-${startMonth}-${startDay}`);
      const endDate = parseDate(`${currentYear}-${endMonth}-${endDay}`);
      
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
  
  console.log('[缇庡洟] 鎻愬彇鍒板叆浣忔棩鏈?', checkInDates.length, '涓?);
  console.log('[缇庡洟] 鎻愬彇鍒扮搴楁棩鏈?', checkOutDates.length, '涓?);
  
  return { checkInDates, checkOutDates };
}

/**
 * 鎻愬彇瀹㈡埧鍚嶇О锛堢編鍥級
 * 閲囩敤鏍囩瀹氫綅鏂瑰紡锛氭壘鍒?鎴垮瀷鍚嶇О"鏍囩锛岀劧鍚庡彇鍚庨潰鐨勫€?
 */
function extractRoomNameMeituan(words) {
  const results = [];
  
  console.log('[缇庡洟] 寮€濮嬫彁鍙栨埧鍨嬪悕绉?..');
  
  // 绛栫暐1: 鏌ユ壘"鎴垮瀷鍚嶇О"鏍囩
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('鎴垮瀷鍚嶇О') || text === '鎴垮瀷') {
      console.log('[缇庡洟] 鎵惧埌鎴垮瀷鏍囩:', text);
      
      // 鏌ユ壘鍚庨潰鐨勬埧鍨嬪悕绉?
      for (let j = i + 1; j < Math.min(i + 3, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 鎴垮瀷鍚嶇О閫氬父鍖呭惈"鎴?銆?搴?绛夊叧閿瘝锛屼笖闀垮害杈冮暱
        if (nextText.length >= 6 && (nextText.includes('鎴?) || nextText.includes('搴?) || nextText.includes('濂楁埧'))) {
          console.log('[缇庡洟] 鎻愬彇鍒版埧鍨嬪悕绉?', nextText);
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
  
  // 绛栫暐2: 濡傛灉娌℃壘鍒版爣绛撅紝浣跨敤閫氱敤閫昏緫
  console.log('[缇庡洟] 鏈壘鍒版埧鍨嬫爣绛撅紝浣跨敤閫氱敤閫昏緫');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 鎴垮瀷鍚嶇О閫氬父鍖呭惈鐗瑰畾鍏抽敭璇嶄笖闀垮害杈冮暱
    if (REGEX_ROOM_NAME.test(text) && text.length >= 8) {
      results.push({
        value: text,
        confidence: word.probability?.average || 0.9,
        imageIndex: word.imageIndex || 0,
        imageId: word.imageId || ''
      });
    }
  }
  
  console.log('[缇庡洟] 鎻愬彇鍒版埧鍨嬪悕绉?', results.length, '涓?);
  
  return results;
}

/**
 * 鎻愬彇鎴块棿鏁伴噺锛堢編鍥級
 * 閲囩敤鏍囩瀹氫綅鏂瑰紡锛氭壘鍒?闂存暟"鏍囩锛岀劧鍚庡彇鍚庨潰鐨勬暟瀛?
 */
function extractRoomCountMeituan(words) {
  const results = [];
  
  console.log('[缇庡洟] 寮€濮嬫彁鍙栨埧闂存暟閲?..');
  
  // 绛栫暐1: 鏌ユ壘"闂存暟"鏍囩
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('闂存暟') || text === '闂存暟') {
      console.log('[缇庡洟] 鎵惧埌闂存暟鏍囩:', text);
      
      // 鏌ユ壘鍚庨潰鐨勬暟瀛?
      for (let j = i + 1; j < Math.min(i + 3, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        // 鍖归厤鏍煎紡锛?闂?鎴?绾暟瀛?
        const countMatch = nextText.match(/^(\d+)闂?$/);
        if (countMatch) {
          const count = parseInt(countMatch[1]);
          if (count >= 1 && count <= 10) {
            console.log('[缇庡洟] 鎻愬彇鍒版埧闂存暟閲?', count);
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
  
  // 绛栫暐2: 濡傛灉娌℃壘鍒版爣绛撅紝浣跨敤閫氱敤閫昏緫
  console.log('[缇庡洟] 鏈壘鍒伴棿鏁版爣绛撅紝浣跨敤閫氱敤閫昏緫');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚︿负鏁板瓧
    if (/^\d+$/.test(text)) {
      const count = parseInt(text);
      if (count >= 1 && count <= 10) {
        // 妫€鏌ュ墠鍚庢枃鏄惁鏈?闂?銆?鎴?绛夊叧閿瘝
        const prevText = i > 0 ? words[i - 1].words.trim() : '';
        const nextText = i < words.length - 1 ? words[i + 1].words.trim() : '';
        
        if (prevText.includes('鎴?) || prevText.includes('闂存暟') || nextText.includes('闂?) || nextText.includes('鎴?)) {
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
  
  console.log('[缇庡洟] 鎻愬彇鍒版埧闂存暟閲?', results.length, '涓?);
  
  return results;
}

/**
 * 鎻愬彇浠锋牸锛堢編鍥級
 */
function extractPricesMeituan(words) {
  const priceCandidates = [];
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    // 妫€鏌ユ槸鍚﹀寘鍚环鏍?
    const priceMatch = text.match(REGEX_PRICE);
    if (priceMatch) {
      const price = parseFloat(priceMatch[1]);
      if (price >= 50 && price <= 5000) {
        // 鍒ゆ柇浠锋牸绫诲瀷
        let priceType = '绾暟瀛?;
        let confidence = 0.6;
        
        if (text.includes('瀹炰粯') || text.includes('搴斾粯')) {
          priceType = '瀹炰粯浠锋牸';
          confidence = 0.95;
        } else if (text.includes('鍘熶环') || text.includes('闂ㄥ競浠?)) {
          priceType = '鍘熶环';
          confidence = 0.3;
        } else if (text.includes('浠锋牸') || text.includes('鎴夸环')) {
          priceType = '甯﹀叧閿瘝';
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
    // 绾暟瀛椾环鏍?
    else if (/^\d+(\.\d{1,2})?$/.test(text)) {
      const price = parseFloat(text);
      if (price >= 50 && price <= 5000) {
        priceCandidates.push({
          price: price,
          confidence: 0.6,
          imageIndex: word.imageIndex || 0,
          sourceText: text,
          priceType: '绾暟瀛?
        });
      }
    }
  }
  
  return priceCandidates;
}

/**
 * 鎻愬彇鎬讳环锛堢編鍥級
 * 閲囩敤鏍囩瀹氫綅鏂瑰紡锛氭壘鍒?搴曚环鎬婚"鏍囩锛岀劧鍚庡彇鍚庨潰鐨勪环鏍?
 */
function extractTotalPriceMeituan(words) {
  const results = [];
  
  console.log('[缇庡洟] 寮€濮嬫彁鍙栨€讳环...');
  
  // 绛栫暐1: 浼樺厛鏌ユ壘"搴曚环鎬婚"鏍囩
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('搴曚环鎬婚')) {
      console.log('[缇庡洟] 鎵惧埌搴曚环鎬婚鏍囩:', text);
      
      // 鍏堝皾璇曚粠褰撳墠琛屾彁鍙栦环鏍?
      let priceMatch = text.match(REGEX_PRICE);
      if (priceMatch) {
        const price = parseFloat(priceMatch[1]);
        console.log('[缇庡洟] 浠庡綋鍓嶈鎻愬彇鎬讳环:', price);
        results.push({
          value: price,
          confidence: 0.95,
          imageIndex: word.imageIndex || 0,
          imageId: word.imageId || ''
        });
        return results;
      }
      
      // 濡傛灉褰撳墠琛屾病鏈変环鏍硷紝妫€鏌ュ悗闈㈠嚑琛?
      for (let j = i + 1; j < Math.min(i + 3, words.length); j++) {
        const nextWord = words[j];
        const nextText = nextWord.words.trim();
        
        priceMatch = nextText.match(REGEX_PRICE);
        if (priceMatch) {
          const price = parseFloat(priceMatch[1]);
          console.log('[缇庡洟] 浠庡悗缁鎻愬彇鎬讳环:', price);
          results.push({
            value: price,
            confidence: 0.95,
            imageIndex: nextWord.imageIndex || 0,
            imageId: nextWord.imageId || ''
          });
          return results;
        }
        
        // 灏濊瘯鍖归厤绾暟瀛?
        const pureNumberMatch = nextText.match(/^楼?\s*(\d+(?:\.\d{1,2})?)$/);
        if (pureNumberMatch) {
          const price = parseFloat(pureNumberMatch[1]);
          if (price >= 50 && price <= 10000) {
            console.log('[缇庡洟] 浠庡悗缁鎻愬彇鎬讳环(绾暟瀛?:', price);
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
  
  // 绛栫暐2: 濡傛灉娌℃壘鍒?搴曚环鎬婚"锛屽皾璇曞叾浠栧叧閿瘝
  console.log('[缇庡洟] 鏈壘鍒板簳浠锋€婚锛屽皾璇曞叾浠栧叧閿瘝');
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const text = word.words.trim();
    
    if (text.includes('棰勮缁撶畻閲戦') || text.includes('瀹炰粯') || text.includes('搴斾粯')) {
      console.log('[缇庡洟] 鎵惧埌鎬讳环鍏抽敭璇?', text);
      
      // 鍏堝皾璇曚粠褰撳墠琛屾彁鍙栦环鏍?
      let priceMatch = text.match(REGEX_PRICE);
      if (priceMatch) {
        const price = parseFloat(priceMatch[1]);
        console.log('[缇庡洟] 浠庡綋鍓嶈鎻愬彇鎬讳环:', price);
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
          console.log('[缇庡洟] 浠庝笅涓€琛屾彁鍙栨€讳环:', price);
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
  
  console.log('[缇庡洟] 鎻愬彇鍒扮殑鎬讳环鏁伴噺:', results.length);
  if (results.length > 0) {
    console.log('[缇庡洟] 鎬讳环鍒楄〃:', results.map(r => r.value));
  }
  
  return results;
}

/**
 * 浠庣編鍥㈣鍗?搴曚环鏋勬垚"涓彁鍙栨瘡鏃ヤ环鏍?
 * 鏍煎紡锛毬?14.91 楼287.30  2026-01-09锛堝懆浜旓級涓嶅惈鏃?
 * 鎻愬彇绗竴涓环鏍硷紙娌℃湁鍒掔嚎鐨勫疄浠樹环鏍硷級
 */
function extractDailyPricesFromTableMeituan(words) {
  const dailyPrices = [];
  
  console.log('[缇庡洟] 寮€濮嬩粠搴曚环鏋勬垚鎻愬彇姣忔棩浠锋牸...');
  
  // 1. 鏌ユ壘"搴曚环鏋勬垚"鏍囩鐨勪綅缃?
  let tableStartIndex = -1;
  for (let i = 0; i < words.length; i++) {
    const text = words[i].words.trim();
    if (text.includes('搴曚环鏋勬垚')) {
      tableStartIndex = i;
      console.log('[缇庡洟] 鎵惧埌搴曚环鏋勬垚鏍囩:', text, '浣嶇疆:', i);
      break;
    }
  }
  
  // 濡傛灉娌℃壘鍒版爣绛撅紝杩斿洖绌?
  if (tableStartIndex === -1) {
    console.log('[缇庡洟] 鏈壘鍒板簳浠锋瀯鎴愭爣绛?);
    return dailyPrices;
  }
  
  // 2. 浠庢爣绛惧悗寮€濮嬫煡鎵炬瘡鏃ヤ环鏍?
  // 鏍煎紡锛毬?14.91 楼287.30  2026-01-09锛堝懆浜旓級涓嶅惈鏃?
  // 鎴栵細楼94.51 楼236.30  2025-12-18锛堝懆鍥涳級涓嶅惈鏃?
  // 鎴戜滑鍙栫涓€涓环鏍硷紙娌℃湁鍒掔嚎鐨勫疄浠樹环鏍硷級
  
  for (let i = tableStartIndex + 1; i < words.length; i++) {
    const text = words[i].words.trim();
    
    console.log('[缇庡洟] 妫€鏌ユ枃鏈?', text);
    
    // 鍖归厤鏍煎紡锛毬ヤ环鏍? 楼浠锋牸2  鏃ユ湡
    // 鎻愬彇绗竴涓环鏍硷紙瀹炰粯浠锋牸锛夊拰瀹屾暣鏃ユ湡
    const priceAndDateMatch = text.match(/楼\s*(\d+(?:\.\d{1,2})?)\s+楼\s*\d+(?:\.\d{1,2})?\s+(\d{4})-(\d{1,2})-(\d{1,2})/);
    
    if (priceAndDateMatch) {
      const price = parseFloat(priceAndDateMatch[1]);
      const year = priceAndDateMatch[2];
      const month = priceAndDateMatch[3];
      const day = priceAndDateMatch[4];
      
      if (price >= 50 && price <= 5000) {
        dailyPrices.push({
          year: year,
          month: month,
          day: day,
          price: price,
          confidence: 0.95,
          sourceText: text
        });
        console.log(`[缇庡洟] 鎻愬彇鍒版瘡鏃ヤ环鏍? ${year}-${month}-${day} = 楼${price}`);
      }
    }
    
    // 濡傛灉閬囧埌鍏朵粬鏍囩锛屽仠姝㈡煡鎵?
    if (text.includes('鍟嗗淇冮攢鎬婚') || text.includes('棰勮缁撶畻閲戦') || 
        text.includes('缁撶畻鎵规') || text.includes('鍙戠エ瑕佹眰')) {
      console.log('[缇庡洟] 閬囧埌鍏朵粬鏍囩锛屽仠姝㈡煡鎵?);
      break;
    }
  }
  
  console.log('[缇庡洟] 鎻愬彇鍒版瘡鏃ヤ环鏍兼暟閲?', dailyPrices.length);
  
  return dailyPrices;
}

/**
 * 缇庡洟骞冲彴 - 鍒嗛厤姣忔棩浠锋牸
 * 浼樺厛浣跨敤琛ㄦ牸鎻愬彇鐨勬瘡鏃ヤ环鏍硷紝濡傛灉澶辫触鍒欏洖閫€鍒扮畝鍗曠瓥鐣?
 */
function allocateDailyPricesMeituan(checkInDate, checkOutDate, priceCandidates, words, totalPrice) {
  if (!checkInDate || !checkOutDate) {
    return { value: {}, confidence: 0 };
  }
  
  const dates = getDateRange(checkInDate, checkOutDate);
  const days = dates.length;
  
  if (days === 0) {
    return { value: {}, confidence: 0 };
  }
  
  console.log('[缇庡洟] 寮€濮嬪垎閰嶆瘡鏃ヤ环鏍硷紝鍏ヤ綇:', checkInDate, '绂诲簵:', checkOutDate, '澶╂暟:', days);
  console.log('[缇庡洟] 鎬讳环:', totalPrice);
  
  // 绛栫暐1: 浼樺厛灏濊瘯浠庤〃鏍间腑鎻愬彇姣忔棩浠锋牸
  if (words && words.length > 0) {
    const tablePrices = extractDailyPricesFromTableMeituan(words);
    
    if (tablePrices.length > 0) {
      console.log('[缇庡洟] 浠庤〃鏍间腑鎻愬彇鍒?, tablePrices.length, '涓瘡鏃ヤ环鏍?);
      
      const dailyPricesObj = {};
      const checkInYear = new Date(checkInDate).getFullYear();
      
      // 灏嗚〃鏍间腑鐨勬棩鏈?浠锋牸瀵瑰簲鍒板畬鏁存棩鏈?
      for (const item of tablePrices) {
        const fullDate = `${checkInYear}-${item.month.padStart(2, '0')}-${item.day.padStart(2, '0')}`;
        
        // 妫€鏌ヨ繖涓棩鏈熸槸鍚﹀湪鍏ヤ綇-绂诲簵鑼冨洿鍐?
        if (dates.includes(fullDate)) {
          dailyPricesObj[fullDate] = item.price;
          console.log(`[缇庡洟] 鍖归厤鎴愬姛: ${fullDate} = ${item.price}`);
        }
      }
      
      // 濡傛灉鎴愬姛鍖归厤浜嗚嚦灏戜竴鍗婄殑鏃ユ湡锛屽氨浣跨敤琛ㄦ牸鎻愬彇鐨勭粨鏋?
      if (Object.keys(dailyPricesObj).length >= days / 2) {
        const matchedCount = Object.keys(dailyPricesObj).length;
        const missingCount = days - matchedCount;
        const estimatedDates = [];
        
        if (missingCount > 0) {
          // 璁＄畻宸插尮閰嶄环鏍肩殑鎬诲拰
          const matchedSum = Object.values(dailyPricesObj).reduce((sum, p) => sum + p, 0);
          
          // 濡傛灉鏈夋€讳环锛岀敤鎬讳环鍑忓幓宸茬煡浠锋牸鏉ヨ绠楃己澶变环鏍?
          if (totalPrice && totalPrice > matchedSum) {
            const remainingPrice = totalPrice - matchedSum;
            const missingDayPrice = Math.round((remainingPrice / missingCount) * 100) / 100;
            
            console.log(`[缇庡洟] 浣跨敤鎬讳环璁＄畻缂哄け浠锋牸: 鎬讳环=${totalPrice}, 宸茬煡=${matchedSum}, 鍓╀綑=${remainingPrice}, 缂哄け澶╂暟=${missingCount}, 姣忓ぉ=${missingDayPrice}`);
            
            for (const date of dates) {
              if (!dailyPricesObj[date]) {
                dailyPricesObj[date] = missingDayPrice;
                estimatedDates.push(date);
                console.log(`[缇庡洟] 鈿狅笍 鏍规嵁鎬讳环璁＄畻濉厖: ${date} = ${missingDayPrice} (璇锋牳瀵?`);
              }
            }
          } else {
            // 娌℃湁鎬讳环鎴栨€讳环涓嶅悎鐞嗭紝浣跨敤骞冲潎浠锋牸濉厖
            const avgPrice = Math.round((matchedSum / matchedCount) * 100) / 100;
            
            console.log(`[缇庡洟] 浣跨敤骞冲潎浠锋牸濉厖: 骞冲潎=${avgPrice}`);
            
            for (const date of dates) {
              if (!dailyPricesObj[date]) {
                dailyPricesObj[date] = avgPrice;
                estimatedDates.push(date);
                console.log(`[缇庡洟] 鈿狅笍 浣跨敤骞冲潎浠锋牸濉厖: ${date} = ${avgPrice} (璇锋牳瀵?`);
              }
            }
          }
        }
        
        console.log('[缇庡洟] 浣跨敤琛ㄦ牸鎻愬彇鐨勬瘡鏃ヤ环鏍?);
        return {
          value: dailyPricesObj,
          confidence: 0.95,
          imageIndex: 0,
          imageId: '',
          hasEstimatedPrices: missingCount > 0,
          estimatedDates: estimatedDates
        };
      } else {
        console.log('[缇庡洟] 琛ㄦ牸鍖归厤搴︿笉瓒筹紝鍥為€€鍒扮畝鍗曠瓥鐣?);
      }
    } else {
      console.log('[缇庡洟] 鏈粠琛ㄦ牸涓彁鍙栧埌姣忔棩浠锋牸锛屽洖閫€鍒扮畝鍗曠瓥鐣?);
    }
  }
  
  // 绛栫暐2: 鍥為€€鍒扮畝鍗曠瓥鐣?
  if (priceCandidates.length === 0) {
    return { value: {}, confidence: 0 };
  }
  
  // 杩囨护鎺夋槑鏄句笉鏄瘡鏃ヤ环鏍肩殑鍊欓€夐」
  const filteredPrices = priceCandidates.filter(p => {
    // 鎺掗櫎"鍘熶环"锛堥€氬父鏄棬甯備环锛屼笉鏄疄闄呬环鏍硷級
    if (p.priceType === '鍘熶环') {
      return false;
    }
    // 鎺掗櫎杩囬珮鐨勪环鏍硷紙鍙兘鏄€讳环锛?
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
  
  console.log('[缇庡洟] 浣跨敤绠€鍗曠瓥鐣ュ垎閰嶄环鏍硷紝鍊欓€変环鏍兼暟:', sortedPrices.length);
  
  // 绛栫暐2.1: 浠锋牸鏁伴噺 >= 澶╂暟锛屽彇鍓峃涓?
  if (sortedPrices.length >= days) {
    for (let i = 0; i < days; i++) {
      dailyPricesObj[dates[i]] = sortedPrices[i].price;
    }
  }
  // 绛栫暐2.2: 鍙湁1涓环鏍硷紝鍋囪姣忓ぉ鐩稿悓
  else if (sortedPrices.length === 1) {
    for (const date of dates) {
      dailyPricesObj[date] = sortedPrices[0].price;
    }
  }
  // 绛栫暐2.3: 浠锋牸鏁伴噺 < 澶╂暟锛屽惊鐜娇鐢?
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
