# 根据schema恢复业务逻辑字符串
$inputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"

Write-Host "开始恢复业务逻辑字符串..." -ForegroundColor Green

try {
    $content = Get-Content $inputFile -Raw -Encoding UTF8
    
    Write-Host "步骤1: 修复订单状态比较 (fangtai_ord.ord_status)..." -ForegroundColor Cyan
    
    # 根据代码上下文判断：reserved = 待入住, occupied = 已入住, checkout = 已退房, cancelled = 已取消
    # 修复 dayData.reserved 对应的状态
    $content = $content -replace "if \(ord\.ord_status === 'STATUS'\[TEXT\][^\)]+\) \{\s+dayData\.reserved", "if (ord.ord_status === '待入住') {`n`t`tdayData.reserved"
    
    # 修复 dayData.occupied 对应的状态  
    $content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{\s+dayData\.occupied", "else if (ord.ord_status === '已入住') {`n`t`tdayData.occupied"
    
    # 修复 dayData.checkout 对应的状态
    $content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{\s+dayData\.checkout", "else if (ord.ord_status === '已退房') {`n`t`tdayData.checkout"
    
    # 修复 cancelled 状态（最后一个）
    $content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^;]+;", "else if (ord.ord_status === '已取消') {`n`t`tdayData.cancelled += 1;`n`t}"
    
    # 修复 weekData 的状态判断（同样的逻辑）
    $content = $content -replace "if \(ord\.ord_status === 'STATUS'\[TEXT\][^\)]+\) \{\s+weekData\.reserved", "if (ord.ord_status === '待入住') {`n`t`tweekData.reserved"
    $content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{\s+weekData\.occupied", "else if (ord.ord_status === '已入住') {`n`t`tweekData.occupied"
    $content = $content -replace "else if \(ord\.ord_status === 'STATUS'[^\)]+\) \{\s+weekData\.checkout", "else if (ord.ord_status === '已退房') {`n`t`tweekData.checkout"
    
    Write-Host "步骤2: 修复房间状态比较 (fangtai_ord_room.room_status)..." -ForegroundColor Cyan
    
    # room_status 的枚举值: "维修", "已预订", "已入住", "已退房", "已取消"
    $content = $content -replace "room_status === 'STATUS'\[TEXT\][^\)]*\)", "room_status === '已取消')"
    $content = $content -replace "roomStatus === 'STATUS'\[TEXT\][^\)]*\)", "roomStatus === '已取消')"
    $content = $content -replace "isCancelledRoom = roomStatus === 'STATUS'\[TEXT\][^']*'", "isCancelledRoom = roomStatus === '已取消'"
    
    Write-Host "步骤3: 修复支付动作 (fangtai_ord_payments.pay_action)..." -ForegroundColor Cyan
    
    # pay_action 枚举: "收款", "收押金", "其他消费", "退押金", "退款"
    $content = $content -replace "action === 'STATUS'[^\)]+\)", "action === '退款' || action === '退押金')"
    $content = $content -replace "p\.pay_action === 'STATUS'[^\)]+\)", "p.pay_action === '退款' || p.pay_action === '退押金')"
    
    Write-Host "步骤4: 修复收支类型 (acc_book.io_type)..." -ForegroundColor Cyan
    
    # io_type 枚举: "收入", "支出"
    $content = $content -replace "io_type === 'STATUS'\) \[TEXT\] '[^']+' : 'VALUE'", "io_type === '收入' ? '+' : '-'"
    $content = $content -replace "data\.io_type === 'STATUS'\) \[TEXT\] '[^']+' : 'VALUE'", "data.io_type === '收入' ? '+' : '-'"
    
    Write-Host "步骤5: 修复操作日志动作 (hotel_operater_logs.action)..." -ForegroundColor Cyan
    
    # action 枚举值很多，先修复最常见的
    $content = $content -replace "action === 'STATUS' \[TEXT\] 'checkin' : 'checkout'", "action === '办理入住' ? 'checkin' : 'checkout'"
    
    Write-Host "步骤6: 修复case语句中的动作..." -ForegroundColor Cyan
    
    # 根据后续代码判断case的含义
    # case 'ACTION': case 'ACTION': { result.object_type = 'order' ... operation = 'create'
    $content = $content -replace "case 'ACTION':\s+case 'ACTION': \{\s+result\.object_type = 'order'\s+result\.object_id = d\.ord_id \|\| d\.order_id", "case '新增订单':`n`t`tcase '创建订单': {`n`t`t`tresult.object_type = 'order'`n`t`t`tresult.object_id = d.ord_id || d.order_id"
    
    Write-Host "写入文件..." -ForegroundColor Yellow
    [System.IO.File]::WriteAllText($outputFile, $content, [System.Text.UTF8Encoding]::new($false))
    
    Write-Host "`n完成！" -ForegroundColor Green
    Write-Host "输出文件: $outputFile" -ForegroundColor Cyan
    
} catch {
    Write-Host "错误: $_" -ForegroundColor Red
    Write-Host "详细信息: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
