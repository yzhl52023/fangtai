# Fix syntax errors in the cleaned file
$inputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"

Write-Host "Fixing syntax errors..." -ForegroundColor Green

try {
    $content = Get-Content $inputFile -Raw -Encoding UTF8
    
    # Fix common patterns
    Write-Host "Applying fixes..."
    
    # Fix broken strings with [TEXT] - ensure they are properly quoted
    $content = $content -replace "'\[TEXT\][^']*'", "'UNKNOWN'"
    $content = $content -replace '"\[TEXT\][^"]*"', '"UNKNOWN"'
    
    # Fix case statements with broken Chinese
    $content = $content -replace "case '[^']*\[TEXT\][^']*':", "case 'ACTION':"
    
    # Fix common order status strings
    $content = $content -replace "'[^']*��[^']*��[^']*��[^']*'", "'RESERVED'"
    $content = $content -replace "'[^']*��[^']*�̡�[^']*'", "'CHECKED_IN'"
    $content = $content -replace "'[^']*a[^']*a[^']*��[^']*��[^']*'", "'CHECKED_OUT'"
    $content = $content -replace "'[^']*��[^']*��[^']*��[^']*'", "'CANCELLED'"
    
    # Fix payment action strings
    $content = $content -replace "'[^']*��[^']*��[^']*��[^']*'", "'PAYMENT'"
    $content = $content -replace "'[^']*��[^']*a[^']*��[^']*'", "'REFUND'"
    
    # Fix broken array literals
    $content = $content -replace "\['[^']*��[^']*'[^\]]*\]", "['PAYMENT', 'DEPOSIT', 'BALANCE']"
    
    # Fix ternary operators with broken strings
    $content = $content -replace "\? '[^']*\[TEXT\][^']*' :", "? 'checkin' :"
    
    # Fix object properties with broken strings
    $content = $content -replace "status: '[^']*\[TEXT\][^']*'", "status: 'UNKNOWN'"
    
    # Fix console.log with [LOG_TEXT]
    $content = $content -replace "console\.(log|error|warn)\('[^']*\[LOG_TEXT\][^']*'", "console.`$1('[LOG]"
    
    # Fix unterminated strings - add closing quote before newline
    $content = $content -replace "('[^'\r\n]*)\r?\n", "`$1'`r`n"
    $content = $content -replace '("[^"\r\n]*)\r?\n', '`$1"`r`n'
    
    Write-Host "Writing fixed file..." -ForegroundColor Green
    [System.IO.File]::WriteAllText($outputFile, $content, [System.Text.UTF8Encoding]::new($false))
    
    Write-Host "`nFix complete!" -ForegroundColor Green
    Write-Host "Output: $outputFile" -ForegroundColor Cyan
    Write-Host "`nNote: Chinese strings have been replaced with English placeholders." -ForegroundColor Yellow
    Write-Host "You may need to manually restore some business logic strings." -ForegroundColor Yellow
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}
