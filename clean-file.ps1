$lines = Get-Content 'd:\酒店清扫管理系统\酒店清扫后台\酒店清扫后台\pages\fangtai\fangtai-report-index.vue' -Encoding UTF8
$template = $lines[0..1277]
$script = $lines[351..895]
$style = $lines[897..($lines.Length-1)]
$newContent = $template + $script + "</script>" + "" + $style
$newContent | Out-File 'd:\酒店清扫管理系统\酒店清扫后台\酒店清扫后台\pages\fangtai\fangtai-report-index-clean.vue' -Encoding UTF8
Write-Host "Done!"
