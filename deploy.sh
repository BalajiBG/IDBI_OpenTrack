#!/bin/bash
# CollectiFund Deployment Script
# Run: bash deploy.sh

set -e

# Load env variables
source .env

echo "🚀 Deploying CollectiFund to EC2..."
echo "   Host: $EC2_HOST"
echo "   Port: $EC2_APP_PORT"
echo "   Dir:  $EC2_APP_DIR"
echo ""

# Step 1: Build locally
echo "📦 Building production bundle..."
npm run build

# Step 2: Copy dist to EC2
echo "📤 Uploading to EC2..."
scp -i "$EC2_KEY_PATH" -r dist/* "$EC2_USER@$EC2_HOST:$EC2_APP_DIR/dist/"

# Step 3: Setup and start on EC2
echo "⚙️  Configuring server..."
ssh -i "$EC2_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'REMOTE'
  # Install serve if not present
  which serve > /dev/null 2>&1 || npm install -g serve

  # Kill existing CollectiFund process if running
  pkill -f "serve -s.*IDBI_OpenTrack" 2>/dev/null || true
  sleep 1

  # Start on configured port
  cd $EC2_APP_DIR
  nohup serve -s dist -l $EC2_APP_PORT > /dev/null 2>&1 &
  
  echo "✅ CollectiFund running on port $EC2_APP_PORT"
REMOTE

echo ""
echo "✅ Deployment complete!"
echo "🌐 Access at: http://$EC2_HOST:$EC2_APP_PORT"
