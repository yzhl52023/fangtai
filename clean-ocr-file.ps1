# 读取文件的前2483行
$lines = Get-Content "uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js" -TotalCount 2483

# 写回文件
$lines | Set-Content "uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js" -Encoding UTF8

Write-Host "文件已清理，保留前2483行"
