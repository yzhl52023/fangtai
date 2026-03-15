// 读取 TTLock 配置（中文注释）
// 优先顺序：uni-config-center > 环境变量 > 默认值（中文注释）

// 尝试加载 uni-config-center（中文注释）
let cfgFromUcc = null; // 从配置中心读取的配置对象（中文注释）
try {
  // 延迟引入以避免在本地缺少模块时报错（中文注释）
  const { init } = require('uni-config-center'); // 引入 uni-config-center 初始化方法（中文注释）
  const center = init({ pluginId: 'ttlock' }); // 使用插件ID 'ttlock' 读取同名配置（中文注释）
  cfgFromUcc = center && typeof center.config === 'function' ? center.config() : null; // 获取配置（中文注释）
} catch (e) {
  // 忽略加载失败，走环境变量（中文注释）
}

// 从环境变量读取（中文注释）
const env = process.env || {}; // 当前进程环境变量（中文注释）

// 导出标准化配置获取函数（中文注释）
module.exports = function getTtlockConfig() {
  // 从配置中心取值（中文注释）
  const clientId = cfgFromUcc && (cfgFromUcc.clientId || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientId)); // 客户端ID（中文注释）
  const clientSecret = cfgFromUcc && (cfgFromUcc.clientSecret || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.clientSecret)); // 客户端密钥（中文注释）
  // 读取基础地址（文档分为授权域与业务域，均做兼容）（中文注释）
  let authBaseUrl = (cfgFromUcc && (cfgFromUcc.authBaseUrl || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.authBaseUrl))) || env.TTLOCK_AUTH_BASE_URL || '';
  let apiBaseUrl = (cfgFromUcc && (cfgFromUcc.apiBaseUrl || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.apiBaseUrl))) || env.TTLOCK_API_BASE_URL || '';
  let baseUrl = (cfgFromUcc && (cfgFromUcc.baseUrl || (cfgFromUcc.ttlock && cfgFromUcc.ttlock.baseUrl))) || env.TTLOCK_BASE_URL || ''; // 兼容单一 baseUrl（中文注释）

  // 如果配置中心未读取到，优先尝试 manager 专属配置路径，再尝试两处兜底路径（中文注释）
  let finalClientId = clientId || '';
  let finalClientSecret = clientSecret || '';
  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      // 优先：ttlock-manager/config/config.json（中文注释）
      const path = require('path'); // 引入路径模块（中文注释）
      const managerCfgPath = path.resolve(__dirname, '../ttlock-manager/config/config.json'); // 组合路径（中文注释）
      const m = require(managerCfgPath); // 加载配置（中文注释）
      finalClientId = finalClientId || m.clientId; // 读取clientId（中文注释）
      finalClientSecret = finalClientSecret || m.clientSecret; // 读取clientSecret（中文注释）
      authBaseUrl = authBaseUrl || m.authBaseUrl || m.baseUrl; // 授权域（中文注释）
      apiBaseUrl = apiBaseUrl || m.apiBaseUrl || m.baseUrl; // 业务域（中文注释）
    } catch (_) {}
  }
  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      // 兜底一：项目内 uniCloud-aliyun/cloudfunctions/common/uni-config-center/ttlock/config.json（中文注释）
      const path = require('path'); // 引入路径模块（中文注释）
      const localA = path.resolve(__dirname, 'uni-config-center/ttlock/config.json'); // 组合路径（中文注释）
      const a = require(localA); // 加载配置（中文注释）
      finalClientId = finalClientId || a.clientId; // 读取clientId（中文注释）
      finalClientSecret = finalClientSecret || a.clientSecret; // 读取clientSecret（中文注释）
      authBaseUrl = authBaseUrl || a.authBaseUrl || a.baseUrl; // 读取授权域或通用域（中文注释）
      apiBaseUrl = apiBaseUrl || a.apiBaseUrl || a.baseUrl; // 读取业务域或通用域（中文注释）
    } catch (_) {}
  }
  if (!finalClientId || !finalClientSecret || !authBaseUrl || !apiBaseUrl) {
    try {
      // 兜底二：uni_modules/uni-config-center/…/uni-config-center/ttlock/config.json（中文注释）
      const path = require('path'); // 引入路径模块（中文注释）
      const localB = path.resolve(__dirname, '../../../uni_modules/uni-config-center/uniCloud/cloudfunctions/common/uni-config-center/ttlock/config.json'); // 组合路径（中文注释）
      const b = require(localB); // 加载配置（中文注释）
      finalClientId = finalClientId || b.clientId; // 读取clientId（中文注释）
      finalClientSecret = finalClientSecret || b.clientSecret; // 读取clientSecret（中文注释）
      authBaseUrl = authBaseUrl || b.authBaseUrl || b.baseUrl; // 授权域（中文注释）
      apiBaseUrl = apiBaseUrl || b.apiBaseUrl || b.baseUrl; // 业务域（中文注释）
    } catch (_) {}
  }

  // 回退到环境变量（中文注释）
  finalClientId = finalClientId || env.TTLOCK_CLIENT_ID || ''; // 最终使用的客户端ID（中文注释）
  finalClientSecret = finalClientSecret || env.TTLOCK_CLIENT_SECRET || ''; // 最终使用的客户端密钥（中文注释）
  if (!authBaseUrl && baseUrl) authBaseUrl = baseUrl; // 兼容旧配置（中文注释）
  if (!apiBaseUrl && baseUrl) apiBaseUrl = baseUrl; // 兼容旧配置（中文注释）
  if (!authBaseUrl) authBaseUrl = 'https://cnopen.ttlock.com'; // 默认授权域（中文注释）
  if (!apiBaseUrl) apiBaseUrl = 'https://cnapi.sciener.com'; // 默认业务域（中文注释）

  // 返回统一配置对象（中文注释）
  return {
    clientId: finalClientId, // 客户端ID（中文注释）
    clientSecret: finalClientSecret, // 客户端密钥（中文注释）
    authBaseUrl, // 授权域（获取accessToken）（中文注释）
    apiBaseUrl // 业务域（锁相关接口）（中文注释）
  };
};


