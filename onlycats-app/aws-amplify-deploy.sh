#!/bin/bash

# OnlyCats Frontend Deployment to AWS Amplify
# This script deploys the frontend to AWS Amplify

set -e  # Exit on any error

echo "🐱 OnlyCats Frontend AWS Amplify Deployment 🐱"
echo "==============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check if Amplify CLI is installed
if ! command -v amplify &> /dev/null; then
    echo "📦 Installing Amplify CLI..."
    npm install -g @aws-amplify/cli
    print_status "Amplify CLI installed"
fi

# Get configuration
echo "🔧 Frontend Configuration:"
echo ""
read -p "Enter your backend API URL (e.g., http://your-ec2-ip/api): " API_URL
read -p "Enter your app name (default: onlycats): " APP_NAME
APP_NAME=${APP_NAME:-onlycats}

if [ -z "$API_URL" ]; then
    print_error "API URL is required!"
    exit 1
fi

# Update frontend configuration
echo ""
echo "🔧 Updating frontend configuration..."

# Update config.js with the API URL
sed -i.bak "s|https://your-railway-app.up.railway.app/api|${API_URL}|g" src/config.js || {
    # For systems without -i.bak support
    sed "s|https://your-railway-app.up.railway.app/api|${API_URL}|g" src/config.js > src/config.js.tmp
    mv src/config.js.tmp src/config.js
}

# Update other API references
find src -name "*.js" -type f -exec sed -i.bak "s|https://your-railway-app.up.railway.app/api|${API_URL}|g" {} \; 2>/dev/null || {
    find src -name "*.js" -type f -exec sed "s|https://your-railway-app.up.railway.app/api|${API_URL}|g" {} \; > /tmp/sed_temp && mv /tmp/sed_temp {} \;
}

print_status "Updated API configuration"

# Create amplify configuration
echo ""
echo "📁 Setting up Amplify configuration..."

cd src

# Initialize Amplify (if not already initialized)
if [ ! -d "amplify" ]; then
    amplify init --quickstart --frontend javascript --framework none --yes
    print_status "Amplify initialized"
else
    print_warning "Amplify already initialized"
fi

# Add hosting
if ! amplify status | grep -q "hosting"; then
    amplify add hosting --quickstart --yes
    print_status "Added Amplify hosting"
else
    print_warning "Amplify hosting already configured"
fi

# Create build configuration
cat > amplify.yml << EOF
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - echo "Starting OnlyCats frontend build..."
    build:
      commands:
        - echo "Building OnlyCats frontend..."
        - ls -la
    postBuild:
      commands:
        - echo "OnlyCats frontend build completed!"
  artifacts:
    baseDirectory: /
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
EOF

print_status "Created Amplify build configuration"

# Deploy to Amplify
echo ""
echo "🚀 Deploying to AWS Amplify..."

amplify push --yes

# Get the Amplify app URL
AMPLIFY_URL=$(amplify status --json | grep -o '"url":"[^"]*"' | cut -d'"' -f4 | head -1 2>/dev/null || echo "")

if [ -z "$AMPLIFY_URL" ]; then
    # Fallback method to get URL
    AMPLIFY_URL=$(aws amplify list-apps --query 'apps[0].defaultDomain' --output text 2>/dev/null || echo "")
    if [ "$AMPLIFY_URL" != "None" ] && [ -n "$AMPLIFY_URL" ]; then
        AMPLIFY_URL="https://${AMPLIFY_URL}"
    else
        AMPLIFY_URL="Check AWS Amplify Console for URL"
    fi
fi

cd ..

echo ""
echo "🎉 OnlyCats Frontend Deployed to AWS Amplify!"
echo "=============================================="
echo ""
echo "📋 Deployment Summary:"
echo "   ✅ App Name: ${APP_NAME}"
echo "   ✅ Backend API: ${API_URL}"
echo "   ✅ Frontend URL: ${AMPLIFY_URL}"
echo ""
echo "🌐 Your OnlyCats app is live at:"
echo "   ${AMPLIFY_URL}"
echo ""
echo "🔧 Next Steps:"
echo "   1. Test your application thoroughly"
echo "   2. Set up custom domain (optional)"
echo "   3. Configure SSL certificate"
echo "   4. Set up monitoring and analytics"
echo ""
echo "📱 Mobile PWA:"
echo "   Your app is PWA-ready and can be installed on mobile devices!"
echo ""

# Save deployment info
cat > amplify-deployment-info.txt << EOF
OnlyCats AWS Amplify Deployment Information
==========================================

App Name: ${APP_NAME}
Frontend URL: ${AMPLIFY_URL}
Backend API: ${API_URL}

Deployment Date: $(date)

Commands:
- Update app: amplify push
- View status: amplify status
- View console: amplify console
- Delete app: amplify delete
EOF

print_status "Frontend deployment information saved to: amplify-deployment-info.txt"
print_status "OnlyCats is now live on AWS! 🎉"