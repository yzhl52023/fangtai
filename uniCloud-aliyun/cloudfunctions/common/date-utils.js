'use strict';

/**
 * 日期处理工具函数
 * 用于统一应用中的日期处理方式
 */

/**
 * 将任意日期格式转换为毫秒时间戳
 * @param {String|Number|Date} date - 日期，可以是ISO字符串、时间戳或Date对象
 * @returns {Number} 毫秒时间戳
 */
function toTimestamp(date) {
	if (!date) return null;
	
	// 如果已经是数字(时间戳)
	if (typeof date === 'number') {
		// 检查是否是秒级时间戳，如果是则转为毫秒级
		return date.toString().length === 10 ? date * 1000 : date;
	}
	
	// 如果是字符串，尝试解析
	if (typeof date === 'string') {
		// 如果是纯数字字符串
		if (/^\d+$/.test(date)) {
			const num = Number(date);
			return num.toString().length === 10 ? num * 1000 : num;
		}
		// 否则当作ISO日期字符串处理
		return new Date(date).getTime();
	}
	
	// 如果是Date对象
	if (date instanceof Date) {
		return date.getTime();
	}
	
	return null;
}

/**
 * 将毫秒时间戳转换为Date对象
 * @param {Number} timestamp - 毫秒时间戳
 * @returns {Date} Date对象
 */
function toDate(timestamp) {
	if (!timestamp) return null;
	
	// 确保是毫秒级时间戳
	if (typeof timestamp === 'number') {
		timestamp = timestamp.toString().length === 10 ? timestamp * 1000 : timestamp;
		return new Date(timestamp);
	}
	
	// 如果是字符串时间戳
	if (typeof timestamp === 'string' && /^\d+$/.test(timestamp)) {
		const num = Number(timestamp);
		timestamp = num.toString().length === 10 ? num * 1000 : num;
		return new Date(timestamp);
	}
	
	// 其他情况尝试直接创建Date对象
	return new Date(timestamp);
}

/**
 * 格式化日期为指定格式
 * @param {String|Number|Date} date - 日期，可以是ISO字符串、时间戳或Date对象
 * @param {String} format - 格式化字符串，默认为 'YYYY-MM-DD'
 * @returns {String} 格式化后的日期字符串
 */
function formatDate(date, format = 'YYYY-MM-DD') {
	const dateObj = date instanceof Date ? date : toDate(date);
	if (!dateObj || isNaN(dateObj.getTime())) return '';
	
	const year = dateObj.getFullYear();
	const month = String(dateObj.getMonth() + 1).padStart(2, '0');
	const day = String(dateObj.getDate()).padStart(2, '0');
	const hours = String(dateObj.getHours()).padStart(2, '0');
	const minutes = String(dateObj.getMinutes()).padStart(2, '0');
	const seconds = String(dateObj.getSeconds()).padStart(2, '0');
	
	return format
		.replace(/YYYY/g, year)
		.replace(/MM/g, month)
		.replace(/DD/g, day)
		.replace(/HH/g, hours)
		.replace(/mm/g, minutes)
		.replace(/ss/g, seconds);
}

/**
 * 解析日期，考虑时区差异
 * @param {String} dateStr - 日期字符串 (yyyy-MM-dd 格式)
 * @param {Boolean} endOfDay - 是否返回一天的结束时间 (23:59:59.999)
 * @returns {Number} 毫秒时间戳
 */
function parseDate(dateStr, endOfDay = false) {
	if (!dateStr) return null;
	
	// 创建本地日期对象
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

/**
 * 获取日期范围的时间戳
 * @param {String} startDateStr - 开始日期 (yyyy-MM-dd 格式)
 * @param {String} endDateStr - 结束日期 (yyyy-MM-dd 格式)
 * @returns {Array} [开始时间戳, 结束时间戳]
 */
function getDateRange(startDateStr, endDateStr) {
	const startTimestamp = parseDate(startDateStr, false);
	const endTimestamp = parseDate(endDateStr || startDateStr, true);
	
	return [startTimestamp, endTimestamp];
}

/**
 * 确保时间戳是13位毫秒级时间戳格式
 * @param {String|Number} timestamp - 输入的时间戳
 * @returns {Number} 标准化的13位毫秒级时间戳
 */
function ensureMillisecondTimestamp(timestamp) {
	if (!timestamp) return null;
	
	// 转换为数字
	if (typeof timestamp === 'string') {
		// 如果是纯数字字符串
		if (/^\d+$/.test(timestamp)) {
			timestamp = Number(timestamp);
		} else {
			// 尝试解析为日期
			return new Date(timestamp).getTime();
		}
	}
	
	// 如果是秒级时间戳，转换为毫秒级
	if (typeof timestamp === 'number' && timestamp.toString().length === 10) {
		return timestamp * 1000;
	}
	
	return timestamp;
}

module.exports = {
	toTimestamp,
	toDate,
	formatDate,
	parseDate,
	getDateRange,
	ensureMillisecondTimestamp
}; 