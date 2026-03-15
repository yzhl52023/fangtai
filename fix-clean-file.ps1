# 读取文件
$content = Get-Content 'd:\酒店清扫管理系统\酒店清扫后台\酒店清扫后台\pages\fangtai\fangtai-report-index-clean.vue' -Encoding UTF8 -Raw

# 找到第一个 </template> 的位置并截取
$lines = $content -split "`r`n"
$firstTemplateEnd = 0
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '^</template>$') {
        $firstTemplateEnd = $i
        break
    }
}

# 只保留到第一个 </template> 之后的 script 和 style 部分
$template = $lines[0..$firstTemplateEnd] -join "`r`n"
$script = $lines[351..895] -join "`r`n"
$style = $lines[897..1000] -join "`r`n"

# 组合新内容
$newContent = $template + "`r`n`r`n" + $script + "`r`n</script>`r`n`r`n" + $style

# 写入文件
$newContent | Out-File 'd:\酒店清扫管理系统\酒店清扫后台\酒店清扫后台\pages\fangtai\fangtai-report-index-clean.vue' -Encoding UTF8 -NoNewline

Write-Host "Done! File cleaned."
