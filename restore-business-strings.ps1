# Restore Chinese business strings
$inputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_RESTORED.js"

Write-Host "Restoring Chinese business strings..." -ForegroundColor Green

try {
    $content = Get-Content $inputFile -Raw -Encoding UTF8
    
    # Order statuses - most common patterns
    $content = $content -replace "ord_status === 'STATUS'\[TEXT\]��\[TEXT\]\)", "ord_status === '预定待入住'"
    $content = $content -replace "ord_status === 'STATUS'��\[TEXT\]��\[TEXT\]��\[TEXT\]��\[TEXT\]'\)", "ord_status === '已经入住'"
    $content = $content -replace "ord_status === 'STATUS'��\[TEXT\]��\[TEXT\]��\[TEXT\]a\[TEXT\]��\[TEXT\]��\[TEXT\]\)", "ord_status === '已经退房'"
    $content = $content -replace "ord_status === 'STATUS'", "ord_status === '已取消'"
    
    # Room statuses
    $content = $content -replace "room_status === 'STATUS'\[TEXT\]��'", "room_status === '已取消'"
    $content = $content -replace "room_status === 'STATUS'\[TEXT\]a\[TEXT\]��\[TEXT\]��\[TEXT\]\)", "room_status === '空闲可用'"
    
    # Payment actions in case statements
    $content = $content -replace "case 'ACTION':\s*\n\s*case 'ACTION': \{\s*\n\s*result\.object_type = 'order'", "case '新增订单':`n		case '创建订单': {`n			result.object_type = 'order'"
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'order'\s*\n\s*result\.object_id = d\.ord_id \|\| ''\s*\n\s*result\.operation = 'delete'", "case '删除订单': {`n			result.object_type = 'order'`n			result.object_id = d.ord_id || ''`n			result.operation = 'delete'"
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'order'\s*\n\s*result\.object_id = d\.ord_id \|\| ''\s*\n\s*result\.operation = 'cancel'", "case '取消订单': {`n			result.object_type = 'order'`n			result.object_id = d.ord_id || ''`n			result.operation = 'cancel'"
    
    # Checkin/checkout actions
    $content = $content -replace "case 'ACTION':\s*\n\s*case '��\[TEXT\]��\[TEXT\]��\[TEXT\]a\[TEXT\]��\[TEXT\]��\[TEXT\]:", "case '办理入住':`n		case '办理退房':"
    $content = $content -replace "action === 'STATUS' \[TEXT\] 'checkin' : 'checkout'", "action === '办理入住' ? 'checkin' : 'checkout'"
    
    # Room operations
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'room'", "case '房间操作': {`n			result.object_type = 'room'"
    
    # Spec operations
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'spec'", "case '规格操作': {`n			result.object_type = 'spec'"
    
    # Account operations
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'acc'", "case '账目记录': {`n			result.object_type = 'acc'"
    
    # Hotel operations
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'hotel'", "case '酒店操作': {`n			result.object_type = 'hotel'"
    
    # Clean task operations
    $content = $content -replace "case 'ACTION': \{\s*\n\s*result\.object_type = 'clean_task_batch'", "case '分配清扫': {`n			result.object_type = 'clean_task_batch'"
    
    # Payment types and actions
    $content = $content -replace "io_type === 'STATUS'\) \[TEXT\] '��\[TEXT\]-' : 'VALUE'", "io_type === '收款' ? '+' : '-'"
    $content = $content -replace "action === 'STATUS'��\[TEXT\]a\[TEXT\]��\[TEXT\]��\[TEXT\]'\)", "action === '退款' || action === '退押金'"
    
    # Generic VALUE replacements in specific contexts
    $content = $content -replace "message: 'VALUE'��\[TEXT\]2����\[TEXT\]��\[TEXT\]��\[TEXT\]��\[TEXT\] \}", "message: '金额必须大于0' }"
    $content = $content -replace "\? 'ACTION' :", "? '操作' :"
    $content = $content -replace ": 'VALUE'", ": '值'"
    
    # Status text in before/after
    $content = $content -replace "status: d\.before_status \|\| '\[TEXT\]��\[TEXT\]a\[TEXT\] \}", "status: d.before_status || '预定待入住' }"
    $content = $content -replace "status: d\.after_status \|\| '\[TEXT\]��\[TEXT\] \}", "status: d.after_status || '已取消' }"
    
    # Remark text
    $content = $content -replace "result\.remark \|\| '��\[TEXT\]��\[TEXT\]'", "result.remark || '新增订单'"
    $content = $content -replace "result\.remark \|\| '��\[TEXT\]��\[TEXT\]'", "result.remark || '删除订单'"
    
    # is_assigned check
    $content = $content -replace "\[TEXT\]��\[TEXT\]��\[TEXT\]��\[TEXT\] \(order\.is_assigned === false \|\| order\.room_status === 'STATUS'\[TEXT\]��\[TEXT\]\)\) \[TEXT\] '��\[TEXT\] : 'VALUE'", "分房状态: (order.is_assigned === false || order.room_status === '已取消') ? '未分房' : '已分房'"
    
    Write-Host "Writing output..."
    [System.IO.File]::WriteAllText($outputFile, $content, [System.Text.UTF8Encoding]::new($false))
    
    $lineCount = (Get-Content $outputFile -Encoding UTF8).Count
    Write-Host "`nDone!" -ForegroundColor Green
    Write-Host "Output: $outputFile" -ForegroundColor Cyan
    Write-Host "Line count: $lineCount" -ForegroundColor Yellow
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}
