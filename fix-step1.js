// 第一步：修复订单状态
const fs = require('fs');

const inputFile = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js';
const outputFile = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js';

console.log('读取文件...');
let content = fs.readFileSync(inputFile, 'utf8');

console.log('步骤1: 修复订单状态 ord_status...');

// 修复 dayData 的状态判断 - 根据变量名判断
content = content.replace(/if \(ord\.ord_status === 'STATUS'[^)]+\) \{\s+dayData\.reserved/g, 
    "if (ord.ord_status === '待入住') {\n\t\tdayData.reserved");

content = content.replace(/else if \(ord\.ord_status === 'STATUS'[^)]+\) \{\s+dayData\.occupied/g,
    "else if (ord.ord_status === '已入住') {\n\t\tdayData.occupied");

content = content.replace(/else if \(ord\.ord_status === 'STATUS'[^)]+\) \{\s+dayData\.checkout/g,
    "else if (ord.ord_status === '已退房') {\n\t\tdayData.checkout");

// 修复 cancelled 状态
content = content.replace(/else if \(ord\.ord_status === 'STATUS'[^;{]+;/g,
    "else if (ord.ord_status === '已取消') {\n\t\tdayData.cancelled += 1;\n\t}");

// 修复 weekData 的状态判断
content = content.replace(/if \(ord\.ord_status === 'STATUS'[^)]+\) \{\s+weekData\.reserved/g,
    "if (ord.ord_status === '待入住') {\n\t\tweekData.reserved");

content = content.replace(/else if \(ord\.ord_status === 'STATUS'[^)]+\) \{\s+weekData\.occupied/g,
    "else if (ord.ord_status === '已入住') {\n\t\tweekData.occupied");

content = content.replace(/else if \(ord\.ord_status === 'STATUS'[^)]+\) \{\s+weekData\.checkout/g,
    "else if (ord.ord_status === '已退房') {\n\t\tweekData.checkout");

// 修复其他 ord_status 比较
content = content.replace(/ord\.ord_status === 'STATUS'[^)]+\)/g, "ord.ord_status === '已取消')");
content = content.replace(/order\.ord_status === 'STATUS'[^)]+\)/g, "order.ord_status === '已取消')");
content = content.replace(/o\.ord_status === 'STATUS'[^)]+\)/g, "o.ord_status === '已取消')");

console.log('写入文件...');
fs.writeFileSync(outputFile, content, 'utf8');

console.log('完成！已生成:', outputFile);
console.log('请检查语法错误');
