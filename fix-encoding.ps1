# Fix encoding for index.js
$sourceFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"
$backupFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js.bak"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"

# Create backup
Copy-Item $sourceFile $backupFile -Force

# Read with different encodings and try to fix
$content = Get-Content $sourceFile -Raw -Encoding Default

# Save as UTF-8 without BOM
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($outputFile, $content, $utf8NoBom)

Write-Host "Fixed file created: $outputFile"
Write-Host "Backup created: $backupFile"
Write-Host "Please check the fixed file and replace the original if it looks good"
