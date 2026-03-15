# OCR 文件完整性验证脚本
# 使用方法: .\verify-ocr-file.ps1

$file = "uniCloud-aliyun/cloudfunctions/ocr-manage-pc/index.js"

Write-Host "🔍 开始验证文件..." -ForegroundColor Yellow

# 1. 检查文件是否存在
if (-not (Test-Path $file)) {
    Write-Host "❌ 文件不存在!" -ForegroundColor Red
    exit 1
}

# 2. 检查文件大小
$size = (Get-Item $file).Length
Write-Host "📊 文件大小: $size 字节" -ForegroundColor Cyan

if ($size -lt 50000) {
    Write-Host "⚠️  警告: 文件太小，可能不完整!" -ForegroundColor Yellow
}

# 3. 检查行数
$lines = (Get-Content $file -Encoding UTF8).Count
Write-Host "📝 文件行数: $lines 行" -ForegroundColor Cyan

if ($lines -lt 1000) {
    Write-Host "⚠️  警告: 行数太少，可能不完整!" -ForegroundColor Yellow
}

# 4. 检查关键函数是否存在
$content = Get-Content $file -Raw -Encoding UTF8

$keyFunctions = @(
    "function allocateDailyPricesMeituan",
    "function extractTenantNameMeituan",
    "function extractPhoneNoMeituan",
    "function extractDatesMeituan",
    "function extractRoomNameMeituan",
    "function extractTotalPriceMeituan",
    "function extractDailyPricesFromTableMeituan",
    "function extractPhoneNoCtrip",
    "function allocateDailyPricesCtrip"
)

$missing = @()
foreach ($func in $keyFunctions) {
    if ($content -notmatch [regex]::Escape($func)) {
        $missing += $func
    }
}

if ($missing.Count -gt 0) {
    Write-Host "❌ 缺少以下关键函数:" -ForegroundColor Red
    $missing | ForEach-Object { Write-Host "   - $_" -ForegroundColor Red }
    exit 1
} else {
    Write-Host "✅ 所有关键函数都存在" -ForegroundColor Green
}

# 5. 检查语法错误（简单检查括号匹配）
$openBraces = ($content -split '\{').Count - 1
$closeBraces = ($content -split '\}').Count - 1

Write-Host "🔧 括号匹配: { $openBraces 个, } $closeBraces 个" -ForegroundColor Cyan

if ($openBraces -ne $closeBraces) {
    Write-Host "❌ 括号不匹配，可能有语法错误!" -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ 括号匹配正确" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ 文件验证通过!" -ForegroundColor Green
