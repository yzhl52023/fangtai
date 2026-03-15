# Fix encoding for index.js - Pure PowerShell version
$inputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index.js"
$outputFile = "uniCloud-aliyun/cloudfunctions/fangtai-manage/index_CLEANED.js"

Write-Host "Starting file cleanup..." -ForegroundColor Green

try {
    # Read file content
    Write-Host "Reading file..."
    $content = Get-Content $inputFile -Raw -Encoding UTF8
    
    # Split into lines
    $lines = $content -split "`n"
    Write-Host "Total lines: $($lines.Count)" -ForegroundColor Cyan
    
    # Clean each line
    $cleanedLines = @()
    $corruptedCount = 0
    
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]
        
        # Check if line has corrupted characters (question marks and special chars)
        if ($line -match '[��?]{2,}') {
            $corruptedCount++
            
            # If it's a comment line
            if ($line.TrimStart() -match '^//') {
                $indent = $line -replace '^(\s*).*', '$1'
                $cleanedLines += "$indent// [Chinese comment removed]"
            }
            # If it contains console.log/error
            elseif ($line -match 'console\.') {
                $cleaned = $line -replace '[��?]+', '[LOG_TEXT]'
                $cleanedLines += $cleaned
            }
            # If it contains strings
            elseif ($line -match "['""]") {
                $cleaned = $line -replace '[��?]+', '[TEXT]'
                $cleanedLines += $cleaned
            }
            # Other lines
            else {
                $cleaned = $line -replace '[��?]+', '[TEXT]'
                $cleanedLines += $cleaned
            }
        }
        else {
            # Line is clean
            $cleanedLines += $line
        }
        
        # Progress indicator
        if (($i % 1000) -eq 0) {
            Write-Host "Processing line $i..." -ForegroundColor Yellow
        }
    }
    
    # Write cleaned content
    Write-Host "Writing cleaned file..." -ForegroundColor Green
    $cleanedContent = $cleanedLines -join "`n"
    [System.IO.File]::WriteAllText($outputFile, $cleanedContent, [System.Text.UTF8Encoding]::new($false))
    
    Write-Host "`nCleanup complete!" -ForegroundColor Green
    Write-Host "Original lines: $($lines.Count)" -ForegroundColor Cyan
    Write-Host "Cleaned lines: $($cleanedLines.Count)" -ForegroundColor Cyan
    Write-Host "Corrupted lines fixed: $corruptedCount" -ForegroundColor Yellow
    Write-Host "Output file: $outputFile" -ForegroundColor Cyan
    Write-Host "`nPlease review the cleaned file and replace the original if it looks good." -ForegroundColor Green
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}
