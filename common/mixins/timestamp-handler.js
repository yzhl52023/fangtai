/**
 * 时间戳处理混入
 * 为所有页面提供统一的时间戳处理方法
 */
export default {
    methods: {
        /**
         * 确保时间戳是13位毫秒级时间戳格式
         * @param {String|Number|Date} timestamp - 输入的时间戳或日期
         * @returns {Number} 标准化的13位毫秒级时间戳
         */
        ensureTimestamp(timestamp) {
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
        },
        
        /**
         * 将时间戳格式化为日期字符串
         * @param {Number|String|Date} timestamp - 时间戳或日期对象
         * @param {String} format - 格式化模式，默认为 'YYYY-MM-DD'
         * @returns {String} 格式化后的日期字符串
         */
        formatTimestamp(timestamp, format = 'YYYY-MM-DD') {
            if (!timestamp) return '';
            
            // 确保是毫秒级时间戳
            const ts = this.ensureTimestamp(timestamp);
            if (!ts) return '';
            
            const date = new Date(ts);
            if (isNaN(date.getTime())) return '';
            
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
        },
        
        /**
         * 获取指定日期的开始时间戳
         * @param {String} dateStr - 日期字符串 'YYYY-MM-DD'
         * @returns {Number} 日期开始的时间戳
         */
        getStartOfDay(dateStr) {
            if (!dateStr) return null;
            
            const parts = dateStr.split('-');
            if (parts.length !== 3) return null;
            
            const year = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1; // 月份从0开始
            const day = parseInt(parts[2], 10);
            
            const date = new Date(year, month, day);
            date.setHours(0, 0, 0, 0);
            
            return date.getTime();
        },
        
        /**
         * 获取指定日期的结束时间戳
         * @param {String} dateStr - 日期字符串 'YYYY-MM-DD'
         * @returns {Number} 日期结束的时间戳
         */
        getEndOfDay(dateStr) {
            if (!dateStr) return null;
            
            const parts = dateStr.split('-');
            if (parts.length !== 3) return null;
            
            const year = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1; // 月份从0开始
            const day = parseInt(parts[2], 10);
            
            const date = new Date(year, month, day);
            date.setHours(23, 59, 59, 999);
            
            return date.getTime();
        },
        
        /**
         * 获取日期范围的时间戳数组
         * @param {String} startDateStr - 开始日期 'YYYY-MM-DD'
         * @param {String} endDateStr - 结束日期 'YYYY-MM-DD'
         * @returns {Array} [开始时间戳, 结束时间戳]
         */
        getDateRangeTimestamps(startDateStr, endDateStr) {
            return [
                this.getStartOfDay(startDateStr),
                this.getEndOfDay(endDateStr || startDateStr)
            ];
        },
        
        /**
         * 将日期对象格式化为日期字符串 'YYYY-MM-DD'
         * @param {Date} date - 日期对象
         * @returns {String} 格式化后的日期字符串
         */
        formatDate(date) {
            if (!date) return '';
            
            if (!(date instanceof Date)) {
                try {
                    date = new Date(date);
                } catch (e) {
                    return '';
                }
            }
            
            if (isNaN(date.getTime())) return '';
            
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            
            return `${year}-${month}-${day}`;
        },
        
        /**
         * 将日期对象格式化为日期时间字符串 'YYYY-MM-DD HH:mm:ss'
         * @param {Date} date - 日期对象
         * @returns {String} 格式化后的日期时间字符串
         */
        formatDateTime(date) {
            if (!date) return '';
            
            if (!(date instanceof Date)) {
                try {
                    date = new Date(date);
                } catch (e) {
                    return '';
                }
            }
            
            if (isNaN(date.getTime())) return '';
            
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');
            
            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }
    }
}; 