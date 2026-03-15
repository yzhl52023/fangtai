'use strict';

/**
 * 时间戳处理工具函数
 * 确保时间字段在系统中统一使用13位毫秒时间戳格式
 */

/**
 * 解析北京时间字符串为毫秒时间戳（不依赖环境时区）
 * @param {String} dateTimeStr - 日期时间字符串，支持 'YYYY-MM-DD' 或 'YYYY-MM-DD HH:mm:ss'
 * @returns {Number|null} 毫秒级时间戳
 */
function parseBeijingToMs(dateTimeStr) {
    // 空值直接返回空
    if (!dateTimeStr || typeof dateTimeStr !== 'string') return null; // 校验输入（中文注释）
    // 统一分隔符
    const s = dateTimeStr.trim().replace(/\//g, '-'); // 统一格式（中文注释）
    // 匹配 YYYY-MM-DD
    const m1 = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    // 匹配 YYYY-MM-DD HH:mm:ss
    const m2 = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(s);
    if (m2) {
        const y = Number(m2[1]); // 年（中文注释）
        const mo = Number(m2[2]) - 1; // 月（0-11，中文注释）
        const d = Number(m2[3]); // 日（中文注释）
        const h = Number(m2[4]); // 小时（中文注释）
        const mi = Number(m2[5]); // 分（中文注释）
        const se = Number(m2[6] || 0); // 秒（中文注释）
        // 将北京时间视作东八区本地时间，转换为UTC时间戳（中文注释）
        const utcMs = Date.UTC(y, mo, d, h, mi, se); // UTC毫秒（中文注释）
        return utcMs - 8 * 3600 * 1000; // 减8小时得到实际纪元毫秒（中文注释）
    }
    if (m1) {
        const y = Number(m1[1]); // 年（中文注释）
        const mo = Number(m1[2]) - 1; // 月（中文注释）
        const d = Number(m1[3]); // 日（中文注释）
        // 同理，日期00:00:00按北京时间处理（中文注释）
        const utcMs = Date.UTC(y, mo, d, 0, 0, 0); // UTC毫秒（中文注释）
        return utcMs - 8 * 3600 * 1000; // 转为纪元毫秒（中文注释）
    }
    // 兜底：尝试用内置Date解析（注意环境时区差异）（中文注释）
    const t = new Date(s).getTime();
    return isNaN(t) ? null : t; // 返回结果（中文注释）
}

/**
 * 将毫秒时间戳按北京时间格式化输出
 * @param {Number|String|Date} timestamp - 输入时间（可为Date/数字/字符串）
 * @param {String} format - 格式，如 'YYYY-MM-DD HH:mm:ss'
 * @returns {String} 格式化字符串
 */
function formatBeijing(timestamp, format = 'YYYY-MM-DD HH:mm:ss') {
    // 标准化为毫秒时间戳
    const ms = ensureTimestamp(timestamp); // 确保毫秒（中文注释）
    if (!ms) return ''; // 空则返回空（中文注释）
    // 将纪元毫秒转换为北京时间的各组件（中文注释）
    const d = new Date(ms + 8 * 3600 * 1000); // 加8小时再以UTC取组件（中文注释）
    const year = d.getUTCFullYear(); // 年（中文注释）
    const month = String(d.getUTCMonth() + 1).padStart(2, '0'); // 月（中文注释）
    const day = String(d.getUTCDate()).padStart(2, '0'); // 日（中文注释）
    const hours = String(d.getUTCHours()).padStart(2, '0'); // 时（中文注释）
    const minutes = String(d.getUTCMinutes()).padStart(2, '0'); // 分（中文注释）
    const seconds = String(d.getUTCSeconds()).padStart(2, '0'); // 秒（中文注释）
    return format
        .replace(/YYYY/g, String(year))
        .replace(/MM/g, month)
        .replace(/DD/g, day)
        .replace(/HH/g, hours)
        .replace(/mm/g, minutes)
        .replace(/ss/g, seconds);
}

/**
 * 获取当前北京时间对应的毫秒时间戳（与 Date.now() 等价，统一命名）
 * @returns {Number} 毫秒级时间戳
 */
function nowBeijingMs() {
    return Date.now(); // 时间戳与时区无关，这里统一通过命名明确“北京时间语义”（中文注释）
}

/**
 * 确保时间戳是13位毫秒级时间戳格式
 * @param {String|Number|Date} timestamp - 输入的时间戳或日期
 * @returns {Number} 标准化的13位毫秒级时间戳
 */
function ensureTimestamp(timestamp) {
    if (!timestamp) return null;

    // 如果是Date对象
    if (timestamp instanceof Date) {
        return timestamp.getTime();
    }

    // 如果是字符串
    if (typeof timestamp === 'string') {
        // 如果是纯数字字符串
        if (/^\d+$/.test(timestamp)) {
            const num = Number(timestamp);
            // 确保是毫秒级时间戳
            return num.toString().length === 10 ? num * 1000 : num;
        }
        // 尝试解析为日期
        const date = new Date(timestamp);
        if (!isNaN(date.getTime())) {
            return date.getTime();
        }
        return null;
    }

    // 如果是数字
    if (typeof timestamp === 'number') {
        // 确保是毫秒级时间戳
        return timestamp.toString().length === 10 ? timestamp * 1000 : timestamp;
    }

    return null;
}

/**
 * 将时间戳转换为日期字符串
 * @param {Number} timestamp - 毫秒级时间戳
 * @param {String} format - 格式，默认 'YYYY-MM-DD'
 * @returns {String} 格式化的日期字符串
 */
function formatTimestamp(timestamp, format = 'YYYY-MM-DD') {
    if (!timestamp) return '';

    // 确保是毫秒级时间戳
    timestamp = ensureTimestamp(timestamp);
    if (!timestamp) return '';

    const date = new Date(timestamp);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return format
        .replace(/YYYY/g, year)
        .replace(/MM/g, month)
        .replace(/DD/g, day)
        .replace(/HH/g, hours)
        .replace(/mm/g, minutes)
        .replace(/ss/g, seconds);
}

/**
 * 处理查询条件中的时间戳范围
 * @param {Array} dateRange - 日期范围数组 [startDate, endDate]
 * @returns {Array} 处理后的毫秒级时间戳范围
 */
function processDateRange(dateRange) {
    if (!dateRange || !Array.isArray(dateRange) || dateRange.length !== 2) {
        return [null, null];
    }

    return [
        ensureTimestamp(dateRange[0]),
        ensureTimestamp(dateRange[1])
    ];
}

/**
 * 获取当前时间的毫秒级时间戳
 * @returns {Number} 当前时间的毫秒级时间戳
 */
function getCurrentTimestamp() {
    return Date.now();
}

/**
 * 处理日期字符串获取当天开始和结束的时间戳
 * @param {String} dateStr - 日期字符串，格式为'YYYY-MM-DD'
 * @param {Boolean} endOfDay - 是否获取一天结束的时间戳
 * @returns {Number} 对应的时间戳
 */
function getTimestampFromDateStr(dateStr, endOfDay = false) {
    if (!dateStr) return null;

    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;

    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1; // 月份从0开始
    const day = parseInt(parts[2]);

    const date = new Date(year, month, day);

    // 设置为一天的开始或结束
    if (endOfDay) {
        date.setHours(23, 59, 59, 999);
    } else {
        date.setHours(0, 0, 0, 0);
    }

    return date.getTime();
}

module.exports = {
    parseBeijingToMs,
    formatBeijing,
    nowBeijingMs,
    ensureTimestamp,
    formatTimestamp,
    processDateRange,
    getCurrentTimestamp,
    getTimestampFromDateStr
}; 