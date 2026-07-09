# CollectiFund Deployment Script (PowerShell)
# Run: .\deploy.ps1

# Load .env
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
        [System.Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim())
    }
}

$EC2_HOST = $env:EC2_HOST
$EC2_USER = $env:EC2_USER
$EC2_KEY_PATH = $env:EC2_KEY_PATH
$EC2_APP_PORT = $env:EC2_APP_PORT
$EC2_APP_DIR = $env:EC2_APP_DIR

Write-Host "Deploying CollectiFund to EC2..." -ForegroundColor Green
Write-Host "   Host: $EC2_HOST"
Write-Host "   Port: $EC2_APP_PORT"
Write-Host "   Dir:  $EC2_APP_DIR"
Write-Host ""

# Step 1: Build
Write-Host "Building production bundle..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed"; exit 1 }

# Step 2: Create remote directory
Write-Host "Creating remote directory..." -ForegroundColor Yellow
ssh -i $EC2_KEY_PATH -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "mkdir -p $EC2_APP_DIR/dist"

# Step 3: Upload dist
Write-Host "Uploading to EC2..." -ForegroundColor Yellow
scp -i $EC2_KEY_PATH -o StrictHostKeyChecking=no -r dist/* "${EC2_USER}@${EC2_HOST}:${EC2_APP_DIR}/dist/"

# Step 4: Setup and start
Write-Host "Starting server..." -ForegroundColor Yellow
$remoteCmd = "which serve || sudo npm install -g serve; pkill -f 'serve -s.*$EC2_APP_PORT' || true; sleep 1; cd $EC2_APP_DIR; nohup serve -s dist -l $EC2_APP_PORT > /dev/null 2>@1 &"
$remoteCmd = $remoteCmd.Replace('2>@1', '2>&1')
ssh -i $EC2_KEY_PATH -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" $remoteCmd

Write-Host ""
Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host "Access at: http://${EC2_HOST}:${EC2_APP_PORT}" -ForegroundColor Cyan
