# -*- coding: utf-8 -*-
import re
import sys

def clean_file(input_path, output_path):
    """
    Clean corrupted Chinese characters from JS file
    Keep all code logic, replace Chinese comments with English placeholders
    """
    try:
        # Try different encodings
        content = None
        for encoding in ['utf-8', 'gbk', 'gb2312', 'gb18030', 'latin1']:
            try:
                with open(input_path, 'r', encoding=encoding, errors='ignore') as f:
                    content = f.read()
                print(f"Successfully read file with encoding: {encoding}")
                break
            except:
                continue
        
        if content is None:
            print("Failed to read file with any encoding")
            return False
        
        lines = content.split('\n')
        cleaned_lines = []
        
        for line in lines:
            # Check if line contains corrupted characters
            if re.search(r'[��?]+', line):
                # This line has corrupted text
                # Try to preserve code structure
                
                # If it's a comment line, replace with placeholder
                if line.strip().startswith('//'):
                    # Count leading whitespace
                    indent = len(line) - len(line.lstrip())
                    cleaned_lines.append(' ' * indent + '// [Chinese comment removed]')
                
                # If it's a string with corrupted Chinese
                elif "'" in line or '"' in line:
                    # Replace corrupted Chinese in strings
                    cleaned = re.sub(r'[��?]+', '[TEXT]', line)
                    cleaned_lines.append(cleaned)
                
                # If it's a console.log/error with corrupted text
                elif 'console.' in line:
                    # Keep the console statement structure
                    cleaned = re.sub(r'[��?]+', '[LOG_TEXT]', line)
                    cleaned_lines.append(cleaned)
                
                else:
                    # For other lines, try to keep structure
                    cleaned = re.sub(r'[��?]+', '[TEXT]', line)
                    cleaned_lines.append(cleaned)
            else:
                # Line is clean, keep as is
                cleaned_lines.append(line)
        
        # Write cleaned content
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(cleaned_lines))
        
        print(f"Successfully cleaned file: {output_path}")
        print(f"Total lines: {len(cleaned_lines)}")
        return True
        
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == '__main__':
    input_file = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js'
    output_file = 'uniCloud-aliyun/cloudfunctions/fangtai-manage/index_CLEANED.js'
    
    clean_file(input_file, output_file)
