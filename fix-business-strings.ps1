# Fix business logic strings based on context
$inputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"

Write-Host "Fixing business strings and syntax errors..." -ForegroundColor Green

try {
    $content = Get-Content $inputFile -Raw -Encoding UTF8
    
    # Common order statuses (based on typical hotel management system)
    $orderStatuses = @{
        'RESERVED' = '预定待入住'
        'CHECKED_IN' = '已经入住'
        'CHECKED_OUT' = '已经退房'
        'CANCELLED' = '已取消'
        'CLEANING' = '清扫中'
        'CLEANED' = '已清扫'
        'AVAILABLE' = '空闲可用'
        'MAINTENANCE' = '维修中'
    }
    
    # Payment actions
    $paymentActions = @{
        'PAYMENT' = '收款'
        'DEPOSIT' = '收押金'
        'REFUND' = '退款'
        'BALANCE' = '收尾款'
    }
    
    # Payment types
    $paymentTypes = @{
        'CASH' = '现金'
        'WECHAT' = '微信'
        'ALIPAY' = '支付宝'
        'CARD' = '银行卡'
        'POS' = 'POS机'
    }
    
    Write-Host "Step 1: Fixing broken case statements..."
    # Fix case statements - replace broken Chinese with English keys
    $content = $content -replace "case\s+'[^']*\[TEXT\][^']*':", "case 'CREATE_ORDER':"
    $content = $content -replace "case\s+'[^']*��[^']*��[^']*��[^']*':", "case 'CREATE_ORDER':"
    $content = $content -replace "case\s+'[^']*��[^']*��[^']*':", "case 'DELETE_ORDER':"
    $content = $content -replace "case\s+'[^']*��[^']*�졤[^']*':", "case 'CANCEL_ORDER':"
    $content = $content -replace "case\s+'[^']*��[^']*��[^']*��[^']*':", "case 'CHECK_IN':"
    $content = $content -replace "case\s+'[^']*��[^']*a[^']*��[^']*':", "case 'CHECK_OUT':"
    $content = $content -replace "case\s+'[^']*��[^']*��[^']*':", "case 'UPDATE_ROOM':"
    $content = $content -replace "case\s+'[^']*��[^']*��[^']*-[^']*':", "case 'UPDATE_SPEC':"
    $content = $content -replace "case\s+'[^']*��[^']*��[^']*��[^']*':", "case 'CREATE_ACCOUNT':"
    
    Write-Host "Step 2: Fixing order status strings..."
    # Fix order status comparisons
    $content = $content -replace "ord_status\s*===\s*'[^']*��[^']*��[^']*��[^']*'", "ord_status === 'RESERVED'"
    $content = $content -replace "ord_status\s*===\s*'[^']*��[^']*�̡�[^']*'", "ord_status === 'CHECKED_IN'"
    $content = $content -replace "ord_status\s*===\s*'[^']*a[^']*a[^']*��[^']*'", "ord_status === 'CHECKED_OUT'"
    $content = $content -replace "ord_status\s*===\s*'[^']*��[^']*��[^']*��[^']*'", "ord_status === 'CANCELLED'"
    $content = $content -replace "room_status\s*===\s*'[^']*��[^']*��[^']*'", "room_status === 'AVAILABLE'"
    $content = $content -replace "room_status\s*===\s*'[^']*��[^']*�̡�[^']*'", "room_status === 'CHECKED_IN'"
    $content = $content -replace "room_status\s*===\s*'[^']*a[^']*a[^']*��[^']*'", "room_status === 'CHECKED_OUT'"
    $content = $content -replace "room_status\s*===\s*'[^']*��[^']*��[^']*'", "room_status === 'CLEANING'"
    
    Write-Host "Step 3: Fixing payment action arrays..."
    # Fix payment action arrays
    $content = $content -replace "const\s+income\s*=\s*\[[^\]]*\]", "const income = ['收款', '收押金', '收尾款']"
    $content = $content -replace "const\s+expense\s*=\s*\[[^\]]*\]", "const expense = ['退款', '退押金']"
    $content = $content -replace "const\s+incomeActions\s*=\s*\[[^\]]*\]", "const incomeActions = ['收款', '收押金', '收尾款']"
    $content = $content -replace "const\s+expenseActions\s*=\s*\[[^\]]*\]", "const expenseActions = ['退款', '退押金']"
    
    Write-Host "Step 4: Fixing broken strings in conditionals..."
    # Fix broken strings in if statements
    $content = $content -replace "===\s*'[^']*\[TEXT\][^']*'", "=== 'UNKNOWN'"
    $content = $content -replace "!==\s*'[^']*\[TEXT\][^']*'", "!== 'UNKNOWN'"
    
    Write-Host "Step 5: Fixing ternary operators..."
    # Fix ternary operators
    $content = $content -replace "\?\s*'[^']*\[TEXT\][^']*'\s*:", "? 'checkin' :"
    $content = $content -replace "action\s*===\s*'[^']*\[TEXT\][^']*'\s*\?\s*'checkin'", "action === 'CHECK_IN' ? 'checkin'"
    
    Write-Host "Step 6: Fixing object properties..."
    # Fix object properties with broken strings
    $content = $content -replace "status:\s*'[^']*\[TEXT\][^']*'", "status: 'UNKNOWN'"
    $content = $content -replace "tenant_name:\s*'[^']*\[TEXT\][^']*'", "tenant_name: '维修单'"
    
    Write-Host "Step 7: Fixing console statements..."
    # Fix console.log/error with [LOG_TEXT]
    $content = $content -replace "\[LOG_TEXT\]", "LOG"
    
    Write-Host "Step 8: Fixing unterminated strings..."
    # Fix common unterminated string patterns
    $lines = $content -split "`r?`n"
    $fixedLines = @()
    
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]
        
        # Count quotes
        $singleQuotes = ([regex]::Matches($line, "'")).Count
        $doubleQuotes = ([regex]::Matches($line, '"')).Count
        
        # If odd number of quotes, likely unterminated
        if (($singleQuotes % 2) -ne 0) {
            # Add closing quote at end if it looks like a string
            if ($line -match ":\s*'[^']*$" -or $line -match "=\s*'[^']*$") {
                $line = $line + "'"
            }
        }
        
        if (($doubleQuotes % 2) -ne 0) {
            if ($line -match ':\s*"[^"]*$' -or $line -match '=\s*"[^"]*$') {
                $line = $line + '"'
            }
        }
        
        $fixedLines += $line
    }
    
    $content = $fixedLines -join "`r`n"
    
    Write-Host "Step 9: Fixing specific known patterns..."
    # Fix specific patterns found in hotel management systems
    $content = $content -replace "'[^']*��[^']*��[^']*��[^']*'", "'预定待入住'"
    $content = $content -replace "'[^']*��[^']*�̡�[^']*'", "'已经入住'"
    $content = $content -replace "'[^']*a[^']*a[^']*��[^']*'", "'已经退房'"
    $content = $content -replace "'[^']*��[^']*��[^']*��[^']*'", "'已取消'"
    $content = $content -replace "'[^']*��[^']*��[^']*'", "'空闲可用'"
    $content = $content -replace "'[^']*��[^']*��[^']*'", "'清扫中'"
    
    Write-Host "Writing fixed file..." -ForegroundColor Green
    [System.IO.File]::WriteAllText($outputFile, $content, [System.Text.UTF8Encoding]::new($false))
    
    Write-Host "`nFix complete!" -ForegroundColor Green
    Write-Host "Output: $outputFile" -ForegroundColor Cyan
    Write-Host "`nIMPORTANT: Please review the file carefully." -ForegroundColor Yellow
    Write-Host "Some Chinese strings have been replaced with English or common values." -ForegroundColor Yellow
    Write-Host "You may need to manually adjust business logic strings based on your system." -ForegroundColor Yellow
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Red
    exit 1
}
