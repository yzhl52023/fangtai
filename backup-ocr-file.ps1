# OCR 文件自动备份脚本
# 使用方法: .\backup-ocr-file.ps1

$sourceFile = "uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js"
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = "uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index_backup_$timestamp.js"

if (Test-Path $sourceFile) {
    Copy-Item $sourceFile $backupFile
    Write-Host "✅ 备份成功: $backupFile" -ForegroundColor Green
    
    # 显示文件大小
    $size = (Get-Item $sourceFile).Length
    Write-Host "📊 文件大小: $size 字节" -ForegroundColor Cyan
    
    # 显示行数
    $lines = (Get-Content $sourceFile).Count
    Write-Host "📝 文件行数: $lines 行" -ForegroundColor Cyan
} else {
    Write-Host "❌ 源文件不存在: $sourceFile" -ForegroundColor Red
}
