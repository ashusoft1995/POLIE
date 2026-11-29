# Generate secure secrets for production deployment
# Run this BEFORE deploying to Render

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Police Hub - Secrets Generator" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Function to generate random JWT secret
function Generate-JWTSecret {
    # Generate 32 bytes = 256 bits (minimum for HS256)
    $bytes = New-Object byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}

# Function to generate random password
function Generate-Password {
    param([int]$Length = 20)
    $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%'
    $random = New-Object System.Random
    $password = ''
    for ($i = 0; $i -lt $Length; $i++) {
        $password += $chars[$random.Next($chars.Length)]
    }
    return $password
}

Write-Host "Generating secure secrets for production..." -ForegroundColor Yellow
Write-Host ""

# Generate JWT Secret
$jwtSecret = Generate-JWTSecret
Write-Host "JWT Secret (256-bit):" -ForegroundColor Cyan
Write-Host $jwtSecret -ForegroundColor Green
Write-Host ""

# Generate Database Password
$dbPassword = Generate-Password 20
Write-Host "Database Password (if creating new DB):" -ForegroundColor Cyan
Write-Host $dbPassword -ForegroundColor Green
Write-Host ""

# Note about Gmail App Password
Write-Host "Gmail App Password:" -ForegroundColor Cyan
Write-Host "⚠ MANUAL STEP REQUIRED:" -ForegroundColor Yellow
Write-Host "1. Go to: https://myaccount.google.com/apppasswords" -ForegroundColor White
Write-Host "2. Enable 2-Factor Authentication (if not already enabled)" -ForegroundColor White
Write-Host "3. Select 'Mail' and 'Windows'" -ForegroundColor White
Write-Host "4. Copy the generated 16-character password" -ForegroundColor White
Write-Host "5. Paste it in Render Environment Variables as MAIL_PASSWORD" -ForegroundColor White
Write-Host ""

# Create a temporary reference file
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$secretsContent = @"
# PRODUCTION SECRETS - GENERATED ON $timestamp
# SAVE THIS FILE SECURELY - DELETE AFTER ADDING TO RENDER

# JWT Secret (256-bit, Base64 encoded)
JWT_SECRET=$jwtSecret

# Database Password (if needed)
DB_PASSWORD=$dbPassword

# Gmail App Password (get from: https://myaccount.google.com/apppasswords)
# MAIL_PASSWORD=<your-16-char-app-password>

# IMPORTANT: 
# - Add these to Render Environment Variables
# - Delete this file after adding to Render
# - DO NOT COMMIT THIS FILE TO GIT
# - DO NOT SHARE THESE SECRETS PUBLICLY
"@

Write-Host "Saving secrets to temporary file..." -ForegroundColor Yellow
$secretsPath = "$PSScriptRoot\.secrets-temp.txt"
$secretsContent | Out-File -FilePath $secretsPath -Encoding UTF8
Write-Host "✓ Saved to: $secretsPath" -ForegroundColor Green
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Copy the JWT_SECRET above" -ForegroundColor White
Write-Host "2. Go to Render Dashboard" -ForegroundColor White
Write-Host "3. Add Environment Variable: JWT_SECRET = (paste above)" -ForegroundColor White
Write-Host "4. Get Gmail App Password (manual step above)" -ForegroundColor White
Write-Host "5. Add Environment Variable: MAIL_PASSWORD = (gmail app password)" -ForegroundColor White
Write-Host "6. Delete $secretsPath after adding to Render" -ForegroundColor White
Write-Host ""
Write-Host "SECURITY REMINDER:" -ForegroundColor Yellow
Write-Host "- Never commit these secrets to Git" -ForegroundColor Red
Write-Host "- Never share these secrets in messages/chat" -ForegroundColor Red
Write-Host "- Keep these secrets in Render dashboard only" -ForegroundColor Red
Write-Host ""
