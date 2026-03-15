const fs = require('fs');
const path = require('path');

const inputFile = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js';
const outputFile = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index_CLEANED.js';
const backupFile = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index_BACKUP.js';

console.log('Starting file cleanup...');

try {
    // Create backup
    const originalContent = fs.readFileSync(inputFile, 'utf8');
    fs.writeFileSync(backupFile, originalContent, 'utf8');
    console.log(`Backup created: ${backupFile}`);
    
    // Read and clean
    const lines = originalContent.split('\n');
    console.log(`Total lines: ${lines.length}`);
    
    const cleanedLines = lines.map((line, index) => {
        // Check if line has corrupted characters
        if (/[��?]{2,}/.test(line)) {
            // This line has corrupted text
            
            // If it's a comment line, replace with placeholder
            if (line.trim().startsWith('//')) {
                const indent = line.match(/^\s*/)[0];
                return indent + '// [Chinese comment removed]';
            }
            
            // If it's a string with corrupted Chinese, replace
            if (line.includes("'") || line.includes('"')) {
                return line.replace(/[��?]+/g, '[TEXT]');
            }
            
            // If it's a console.log/error with corrupted text
            if (line.includes('console.')) {
                return line.replace(/[��?]+/g, '[LOG_TEXT]');
            }
            
            // For other lines, try to keep structure
            return line.replace(/[��?]+/g, '[TEXT]');
        }
        
        // Line is clean, keep as is
        return line;
    });
    
    // Write cleaned content
    fs.writeFileSync(outputFile, cleanedLines.join('\n'), 'utf8');
    
    console.log(`\nCleanup complete!`);
    console.log(`Original lines: ${lines.length}`);
    console.log(`Cleaned lines: ${cleanedLines.length}`);
    console.log(`Output file: ${outputFile}`);
    console.log(`\nPlease review ${outputFile} and if it looks good, replace the original file.`);
    
} catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
}
