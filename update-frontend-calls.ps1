# 批量更新前端云函数调用脚本
# 将旧的云函数调用改为 old_hou_manage + action 参数

Write-Host "开始批量更新前端云函数调用..." -ForegroundColor Green

# 定义需要替换的云函数映射
$functionMappings = @{
    # 登录模块
    'admin-login' = 'admin-login'
    
    # 仪表盘模块
    'get-dashboard-statistics' = 'get-dashboard-statistics'
    'get-system-settings' = 'get-system-settings'
    'update-system-setting' = 'update-system-setting'
    
    # 酒店管理模块
    'get-hotel-list' = 'get-hotel-list'
    'get-hotel-detail' = 'get-hotel-detail'
    'add-hotel' = 'add-hotel'
    'update-hotel' = 'update-hotel'
    'delete-hotel' = 'delete-hotel'
    'get-area-list' = 'get-area-list'
    'get-marketer-list' = 'get-marketer-list'
    
    # 房间管理模块
    'get-hotel-room-list' = 'get-hotel-room-list'
    'delete-hotel-room' = 'delete-hotel-room'
    'get-room-specs' = 'get-room-specs'
    'get-room-detail' = 'get-room-detail'
    'update-hotel-room' = 'update-hotel-room'
    'add-hotel-room' = 'add-hotel-room'
    
    # 财务管理模块
    'get-recharge-records' = 'get-recharge-records'
    'update-hotel-balance' = 'update-hotel-balance'
    'get-deposit-records' = 'get-deposit-records'
    'update-hotel-deposit' = 'update-hotel-deposit'
    
    # 订单管理模块
    'getOrderList' = 'getOrderList'
    'getAreaList' = 'getAreaList'
    'auto_audit_order' = 'auto_audit_order'
    'getOrderDetail' = 'getOrderDetail'
    'getOrderRoomDetails' = 'getOrderRoomDetails'
    'saveRoomAssignments' = 'saveRoomAssignments'
    'getCleanerDailyStats2' = 'getCleanerDailyStats2'
    
    # 人员管理模块
    'getPersonList' = 'getPersonList'
    'deletePerson' = 'deletePerson'
    'getPersonDetail' = 'getPersonDetail'
    'updatePerson' = 'updatePerson'
    'addPerson' = 'addPerson'
    
    # 商品管理模块
    'get-task-product-list' = 'get-task-product-list'
    'delete-task-product' = 'delete-task-product'
    'get-product-specs' = 'get-product-specs'
    'save-product-specs' = 'save-product-specs'
    'get-task-product-detail' = 'get-task-product-detail'
    
    # 房间规格模块
    'getRoomSpecs' = 'getRoomSpecs'
    'deleteRoomSpec' = 'deleteRoomSpec'
    'getRoomSpecDetail' = 'getRoomSpecDetail'
    'updateRoomSpec' = 'updateRoomSpec'
    'addRoomSpec' = 'addRoomSpec'
    
    # 测试模块
    'fix-duplicate-balance-records' = 'fix-duplicate-balance-records'
}

# 获取所有需要更新的 Vue 文件
$vueFiles = Get-ChildItem -Path "pages\old" -Filter "*.vue" -Recurse

$totalFiles = $vueFiles.Count
$updatedFiles = 0
$skippedFiles = 0

Write-Host "找到 $totalFiles 个 Vue 文件" -ForegroundColor Cyan

foreach ($file in $vueFiles) {
    Write-Host "`n处理文件: $($file.FullName)" -ForegroundColor Yellow
    
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $fileUpdated = $false
    
    foreach ($oldName in $functionMappings.Keys) {
        $action = $functionMappings[$oldName]
        
        # 匹配模式1: name: 'function-name'
        $pattern1 = "name:\s*['""]$oldName['""]"
        if ($content -match $pattern1) {
            Write-Host "  找到调用: $oldName" -ForegroundColor Gray
            
            # 替换为新的调用方式
            # 需要在 data 对象中添加 action 参数
            $content = $content -replace "name:\s*['""]$oldName['""]", "name: 'old_hou_manage'"
            
            # 在 data: { 后面添加 action 参数
            # 这个正则比较复杂，需要小心处理
            $pattern2 = "(name:\s*['""]old_hou_manage['""],\s*data:\s*\{)"
            $replacement = "`$1`n          action: '$action',"
            $content = $content -replace $pattern2, $replacement
            
            $fileUpdated = $true
        }
    }
    
    if ($fileUpdated) {
        # 保存更新后的文件
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        $updatedFiles++
        Write-Host "  ✓ 文件已更新" -ForegroundColor Green
    } else {
        $skippedFiles++
        Write-Host "  - 无需更新" -ForegroundColor Gray
    }
}

Write-Host "`n" -NoNewline
Write-Host "================================" -ForegroundColor Cyan
Write-Host "更新完成！" -ForegroundColor Green
Write-Host "总文件数: $totalFiles" -ForegroundColor Cyan
Write-Host "已更新: $updatedFiles" -ForegroundColor Green
Write-Host "跳过: $skippedFiles" -ForegroundColor Gray
Write-Host "================================" -ForegroundColor Cyan
