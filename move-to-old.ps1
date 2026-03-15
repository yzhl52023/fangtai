# 移动非 fangtai 页面到 old 目录的脚本

# 创建 old 目录
$oldDir = "pages\old"
if (-not (Test-Path $oldDir)) {
    New-Item -ItemType Directory -Path $oldDir -Force
    Write-Host "✓ 创建目录: $oldDir"
}

# 需要移动的目录列表
$dirsToMove = @(
    "announcement",
    "area",
    "cleaner",
    "common",
    "gateway",
    "hotel",
    "index",
    "login",
    "order",
    "person",
    "product",
    "room-spec",
    "test"
)

# 移动每个目录
foreach ($dir in $dirsToMove) {
    $sourcePath = "pages\$dir"
    $destPath = "$oldDir\$dir"
    
    if (Test-Path $sourcePath) {
        # 如果目标已存在，先删除
        if (Test-Path $destPath) {
            Remove-Item -Path $destPath -Recurse -Force
            Write-Host "✓ 删除旧目录: $destPath"
        }
        
        # 移动目录
        Move-Item -Path $sourcePath -Destination $destPath -Force
        Write-Host "✓ 移动: $sourcePath -> $destPath"
    } else {
        Write-Host "✗ 目录不存在: $sourcePath"
    }
}

Write-Host "`n✓ 所有目录移动完成！"
Write-Host "请手动更新 pages.json 文件"
