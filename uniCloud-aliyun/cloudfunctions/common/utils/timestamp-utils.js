'use strict';

/**
 * 时间戳处理工具函数
 * 确保时间字段在系统中统一使用13位毫秒时间戳格式
 */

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
    ensureTimestamp,
    formatTimestamp,
    processDateRange,
    getCurrentTimestamp,
    getTimestampFromDateStr
}; 