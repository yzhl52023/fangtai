$ErrorActionPreference = "Stop"
$input = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"
$output = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"

Write-Host "Reading file..." -ForegroundColor Green
$content = [System.IO.File]::ReadAllText($input, [System.Text.UTF8Encoding]::new($false))

Write-Host "Step 1: Fix ord_status..." -ForegroundColor Cyan
# Fix reserved status
$content = $content -replace "if \(ord\.ord_status === 'STATUS'[^\)]+\) \{[^\}]*dayData\.reserved \+= 1;", "if (ord.ord_status === '待入住') {`n`t`tdayData.reserved += 1;"
# Fix occupied status  
$content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{[^\}]*dayData\.occupied \+= 1;", "else if (ord.ord_status === '已入住') {`n`t`tdayData.occupied += 1;"
# Fix checkout status
$content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{[^\}]*dayData\.checkout \+= 1;", "else if (ord.ord_status === '已退房') {`n`t`tdayData.checkout += 1;"
# Fix cancelled status - this one is broken
$content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^;]+;", "else if (ord.ord_status === '已取消') {`n`t`tdayData.cancelled += 1;`n`t}"

# Fix weekData
$content = $content -replace "if \(ord\.ord_status === 'STATUS'[^\)]+\) \{[^\}]*weekData\.reserved \+= 1;", "if (ord.ord_status === '待入住') {`n`t`tweekData.reserved += 1;"
$content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{[^\}]*weekData\.occupied \+= 1;", "else if (ord.ord_status === '已入住') {`n`t`tweekData.occupied += 1;"
$content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{[^\}]*weekData\.checkout \+= 1;", "else if (ord.ord_status === '已退房') {`n`t`tweekData.checkout += 1;"
$content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\}]+weekData\.cancelled", "else if (ord.ord_status === '已取消') {`n`t`tweekData.cancelled"

Write-Host "Step 2: Fix room_status..." -ForegroundColor Cyan
$content = $content -replace "room\.room_status === 'STATUS'[^\)]+\)", "room.room_status === '已取消')"
$content = $content -replace "roomStatus === 'STATUS'[^\)]+\)", "roomStatus === '已取消')"
$content = $content -replace "order\.room_status === 'STATUS'[^\)]+\)", "order.room_status === '已取消')"

Write-Host "Step 3: Fix payment arrays..." -ForegroundColor Cyan
$content = $content -replace "const income = \['ACTION1', 'ACTION2'\][^\]]+\]", "const income = ['收款', '收押金', '其他消费']"
$content = $content -replace "const expense = \['ACTION1', 'ACTION2'\][^\]]+\]", "const expense = ['退款', '退押金']"

Write-Host "Step 4: Fix categories..." -ForegroundColor Cyan
$content = $content -replace "const categories = \['ACTION1', 'ACTION2'\][^\]]+\]", "const categories = ['餐饮美食', '烟酒饮料', '物品赔付', '景点门票', '特色纪念品', '其他']"

Write-Host "Step 5: Fix io_type..." -ForegroundColor Cyan
$content = $content -replace "io_type === 'STATUS'\)[^\?]+\? '[^']+' : 'VALUE'", "io_type === '收入') ? '+' : '-'"

Write-Host "Step 6: Fix case statements..." -ForegroundColor Cyan
$content = $content -replace "case 'ACTION':\s+case 'ACTION': \{", "case '新增订单':`n`tcase '创建订单': {"

Write-Host "Writing file..." -ForegroundColor Yellow
[System.IO.File]::WriteAllText($output, $content, [System.Text.UTF8Encoding]::new($false))

Write-Host "Done!" -ForegroundColor Green
