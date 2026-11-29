# Local build and test script for Police Hub
# Tests that everything builds correctly before deployment

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Police Hub - Local Build Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if Maven is installed
Write-Host "Checking for Maven..." -ForegroundColor Yellow
$mavenCheck = mvn --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Maven is not installed!" -ForegroundColor Red
    Write-Host "Install Maven from: https://maven.apache.org/install.html" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Maven found: $($mavenCheck | Select-Object -First 1)" -ForegroundColor Green

# Check if Node.js is installed
Write-Host "Checking for Node.js..." -ForegroundColor Yellow
$nodeCheck = node --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Node.js is not installed!" -ForegroundColor Red
    Write-Host "Install from: https://nodejs.org/" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Node.js found: $nodeCheck" -ForegroundColor Green

Write-Host ""
Write-Host "Building Backend..." -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Build backend
Push-Location backend
Write-Host "Running: mvn clean package -DskipTests"
mvn clean package -DskipTests
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Backend build FAILED" -ForegroundColor Red
    Pop-Location
    exit 1
}
Write-Host "✓ Backend build successful" -ForegroundColor Green
Pop-Location

Write-Host ""
Write-Host "Building Frontend..." -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Build frontend
Push-Location hcops
Write-Host "Running: npm install"
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Frontend npm install FAILED" -ForegroundColor Red
    Pop-Location
    exit 1
}
Write-Host "✓ Dependencies installed" -ForegroundColor Green

Write-Host "Running: npm run build"
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Frontend build FAILED" -ForegroundColor Red
    Pop-Location
    exit 1
}
Write-Host "✓ Frontend build successful" -ForegroundColor Green
Pop-Location

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "✓ All builds completed successfully!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Test locally:"
Write-Host "   - Backend: java -jar backend/target/hossana-police-backend-1.0.0.jar"
Write-Host "   - Frontend: cd hcops && npm run dev"
Write-Host ""
Write-Host "2. Push to GitHub:"
Write-Host "   - git add ."
Write-Host "   - git commit -m 'Ready for deployment'"
Write-Host "   - git push origin main"
Write-Host ""
Write-Host "3. Deploy:"
Write-Host "   - Render will auto-build and deploy backend"
Write-Host "   - Vercel will auto-build and deploy frontend"
Write-Host ""
