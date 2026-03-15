# Fix syntax errors - English only version
$inputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_FIXED.js"

Write-Host "Fixing syntax errors..." -ForegroundColor Green

try {
    $content = Get-Content $inputFile -Raw -Encoding UTF8
    
    Write-Host "Applying regex fixes..."
    
    # Fix case statements with broken text
    $content = $content -replace "case\s+'[^']*\[TEXT\][^']*':", "case 'ACTION':"
    $content = $content -replace "case\s+'[^']*��[^']*':", "case 'ACTION':"
    
    # Fix broken strings in comparisons
    $content = $content -replace "===\s*'[^']*\[TEXT\][^']*'", "=== 'STATUS'"
    $content = $content -replace "!==\s*'[^']*\[TEXT\][^']*'", "!== 'STATUS'"
    $content = $content -replace "===\s*'[^']*��[^']*'", "=== 'STATUS'"
    $content = $content -replace "!==\s*'[^']*��[^']*'", "!== 'STATUS'"
    
    # Fix ternary operators
    $content = $content -replace "\?\s*'[^']*\[TEXT\][^']*'\s*:", "? 'ACTION' :"
    $content = $content -replace "\?\s*'[^']*��[^']*'\s*:", "? 'ACTION' :"
    
    # Fix object properties
    $content = $content -replace ":\s*'[^']*\[TEXT\][^']*'", ": 'VALUE'"
    $content = $content -replace ":\s*'[^']*��[^']*'", ": 'VALUE'"
    
    # Fix arrays with broken strings
    $content = $content -replace "\['[^']*\[TEXT\][^']*'[^\]]*\]", "['ACTION1', 'ACTION2']"
    $content = $content -replace "\['[^']*��[^']*'[^\]]*\]", "['ACTION1', 'ACTION2']"
    
    # Fix console statements
    $content = $content -replace "\[LOG_TEXT\]", "LOG"
    
    # Fix unterminated strings by processing line by line
    Write-Host "Fixing unterminated strings..."
    $lines = $content -split "`r?`n"
    $fixedLines = @()
    
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]
        
        # Count single quotes
        $singleQuotes = ([regex]::Matches($line, "(?<!\\)'")).Count
        
        # If odd number, try to fix
        if (($singleQuotes % 2) -ne 0) {
            # Check if line ends with incomplete string
            if ($line -match "[=:]\s*'[^']*$") {
                $line = $line + "'"
            }
        }
        
        $fixedLines += $line
        
        if (($i % 1000) -eq 0) {
            Write-Host "Processing line $i..."
        }
    }
    
    $content = $fixedLines -join "`r`n"
    
    Write-Host "Writing output..."
    [System.IO.File]::WriteAllText($outputFile, $content, [System.Text.UTF8Encoding]::new($false))
    
    Write-Host "`nDone!" -ForegroundColor Green
    Write-Host "Output: $outputFile" -ForegroundColor Cyan
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}
