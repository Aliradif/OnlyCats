#!/bin/bash

# OnlyCats Azure API Deployment Script
# This script deploys the OnlyCats backend API to Azure App Service

set -e  # Exit on any error

echo "🐱 OnlyCats Azure API Deployment 🐱"
echo "==================================="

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

# Configuration
RESOURCE_GROUP="onlycats-rg"
API_APP_NAME="onlycats-api"

# Check if infrastructure info exists
if [ ! -f "azure-infrastructure-info.txt" ]; then
    print_error "Infrastructure info not found. Please run azure-infrastructure.sh first."
    exit 1
fi

# Load infrastructure info
source <(grep -E "^[A-Za-z_].*=" azure-infrastructure-info.txt | sed 's/: /=/')

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    print_error "Azure CLI is not installed. Please install it first."
    exit 1
fi

# Check if user is logged in
if ! az account show &> /dev/null; then
    print_error "Please login to Azure first: az login"
    exit 1
fi

print_status "Azure CLI verified and user authenticated"

# Get user inputs for configuration
echo "🔧 API Configuration:"
echo ""
read -p "Enter MongoDB connection string: " MONGODB_URI
read -p "Enter JWT secret (32+ characters): " JWT_SECRET

if [ -z "$MONGODB_URI" ] || [ -z "$JWT_SECRET" ]; then
    print_error "MongoDB URI and JWT secret are required!"
    exit 1
fi

# Validate JWT secret length
if [ ${#JWT_SECRET} -lt 32 ]; then
    print_error "JWT secret must be at least 32 characters long!"
    exit 1
fi

echo ""
echo "📋 Deployment Configuration:"
echo "   Resource Group: ${RESOURCE_GROUP}"
echo "   API App Name: ${API_APP_NAME}"
echo "   Storage Account: ${STORAGE_ACCOUNT}"
echo ""

read -p "Continue with API deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "API deployment cancelled."
    exit 1
fi

echo ""
echo "🚀 Starting API deployment..."

# Step 1: Configure App Service settings
echo ""
echo "⚙️  Configuring App Service environment variables..."

# Set all environment variables
az webapp config appsettings set \
    --name ${API_APP_NAME} \
    --resource-group ${RESOURCE_GROUP} \
    --settings \
        NODE_ENV=production \
        PORT=8080 \
        MONGODB_URI="${MONGODB_URI}" \
        JWT_SECRET="${JWT_SECRET}" \
        AZURE_STORAGE_ACCOUNT="${STORAGE_ACCOUNT}" \
        AZURE_STORAGE_KEY="${STORAGE_KEY}" \
        AZURE_STORAGE_CONTAINER="uploads" \
        AZURE_STORAGE_CONNECTION_STRING="${STORAGE_CONNECTION_STRING}" \
        APPINSIGHTS_INSTRUMENTATIONKEY="${INSIGHTS_KEY}" \
        CORS_ORIGIN="https://onlycats-frontend.azurestaticapps.net" \
        RATE_LIMIT_WINDOW=15 \
        RATE_LIMIT_MAX_REQUESTS=100 \
        UPLOAD_DIR="uploads" \
        MAX_FILE_SIZE=50000000 > /dev/null

print_status "Configured environment variables"

# Step 2: Prepare deployment directory
echo ""
echo "📦 Preparing deployment files..."

# Create temporary deployment directory
DEPLOY_DIR="azure-deploy-temp"
rm -rf ${DEPLOY_DIR}
mkdir -p ${DEPLOY_DIR}

# Copy server files
cp -r server/* ${DEPLOY_DIR}/

# Create production package.json
cat > ${DEPLOY_DIR}/package.json << EOF
{
  "name": "onlycats-api",
  "version": "1.0.0",
  "description": "OnlyCats Social Media API",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "build": "npm install --production"
  },
  "engines": {
    "node": "18.x"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "multer": "^1.4.5-lts.1",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.1.5",
    "sharp": "^0.32.6",
    "fluent-ffmpeg": "^2.1.2",
    "express-validator": "^7.0.1",
    "dotenv": "^16.3.1",
    "@azure/storage-blob": "^12.17.0"
  }
}
EOF

# Create Azure-specific index.js with blob storage support
cat > ${DEPLOY_DIR}/src/azure-storage.js << 'EOF'
const { BlobServiceClient } = require('@azure/storage-blob');

class AzureStorageService {
    constructor() {
        this.containerName = process.env.AZURE_STORAGE_CONTAINER || 'uploads';
        
        if (process.env.AZURE_STORAGE_CONNECTION_STRING) {
            this.blobServiceClient = BlobServiceClient.fromConnectionString(
                process.env.AZURE_STORAGE_CONNECTION_STRING
            );
        } else {
            console.error('Azure Storage connection string not configured');
        }
    }

    async uploadFile(buffer, fileName, mimeType) {
        try {
            const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
            const blockBlobClient = containerClient.getBlockBlobClient(fileName);
            
            await blockBlobClient.upload(buffer, buffer.length, {
                blobHTTPHeaders: {
                    blobContentType: mimeType
                }
            });
            
            return blockBlobClient.url;
        } catch (error) {
            console.error('Azure Storage upload error:', error);
            throw error;
        }
    }

    async deleteFile(fileName) {
        try {
            const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
            const blockBlobClient = containerClient.getBlockBlobClient(fileName);
            await blockBlobClient.delete();
        } catch (error) {
            console.error('Azure Storage delete error:', error);
            throw error;
        }
    }
}

module.exports = AzureStorageService;
EOF

# Update middleware/upload.js to use Azure Storage
cat > ${DEPLOY_DIR}/src/middleware/azure-upload.js << 'EOF'
const multer = require('multer');
const path = require('path');
const AzureStorageService = require('../azure-storage');

const azureStorage = new AzureStorageService();

// Configure multer for memory storage
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/webm', 'video/quicktime'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images and videos are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 50000000, // 50MB default
        files: 4
    },
    fileFilter: fileFilter
});

// Middleware to upload to Azure Storage
const uploadToAzure = async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return next();
    }

    try {
        const uploadPromises = req.files.map(async (file) => {
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
            const fileUrl = await azureStorage.uploadFile(file.buffer, fileName, file.mimetype);
            
            return {
                originalname: file.originalname,
                filename: fileName,
                mimetype: file.mimetype,
                size: file.size,
                url: fileUrl
            };
        });

        req.uploadedFiles = await Promise.all(uploadPromises);
        next();
    } catch (error) {
        console.error('Azure upload error:', error);
        res.status(500).json({ error: 'File upload failed' });
    }
};

module.exports = {
    upload: upload.array('media', 4),
    uploadToAzure,
    azureStorage
};
EOF

print_status "Prepared deployment files"

# Step 3: Configure deployment source
echo ""
echo "📤 Configuring deployment source..."

cd ${DEPLOY_DIR}

# Initialize git if not already done
if [ ! -d ".git" ]; then
    git init
    git add .
    git commit -m "Initial deployment to Azure"
fi

# Configure Azure deployment
DEPLOY_URL=$(az webapp deployment source config-local-git \
    --name ${API_APP_NAME} \
    --resource-group ${RESOURCE_GROUP} \
    --query url -o tsv)

if [ -z "$DEPLOY_URL" ]; then
    print_error "Failed to configure deployment source"
    exit 1
fi

print_status "Configured local Git deployment"

# Step 4: Deploy to Azure
echo ""
echo "🚀 Deploying to Azure App Service..."

# Add Azure remote
git remote remove azure 2>/dev/null || true
git remote add azure ${DEPLOY_URL}

# Push to Azure
if git push azure main 2>&1 | tee deploy.log; then
    print_status "Code deployed successfully"
else
    print_error "Deployment failed. Check deploy.log for details."
    exit 1
fi

cd ..

# Step 5: Wait for deployment to complete
echo ""
echo "⏳ Waiting for application to start..."
sleep 30

# Test the deployment
API_URL="https://${API_APP_NAME}.azurewebsites.net"
echo "🧪 Testing API deployment..."

# Test health endpoint
if curl -s -f "${API_URL}/api/health" > /dev/null; then
    print_status "API is responding successfully"
else
    print_warning "API may still be starting up. Check the Azure portal for status."
fi

# Clean up temporary directory
rm -rf ${DEPLOY_DIR}

echo ""
echo "🎉 OnlyCats API Deployment Complete!"
echo "===================================="
echo ""
echo "📋 Deployment Summary:"
echo "   ✅ API App: ${API_APP_NAME}"
echo "   ✅ Resource Group: ${RESOURCE_GROUP}"
echo "   ✅ Storage Account: ${STORAGE_ACCOUNT}"
echo ""
echo "🌐 Your OnlyCats API is available at:"
echo "   ${API_URL}"
echo ""
echo "🔗 Important endpoints:"
echo "   Health Check: ${API_URL}/api/health"
echo "   Authentication: ${API_URL}/api/auth"
echo "   Posts: ${API_URL}/api/posts"
echo "   Users: ${API_URL}/api/users"
echo ""
echo "🔧 Next Steps:"
echo "   1. Test your API endpoints"
echo "   2. Deploy frontend with: ./azure-deploy-frontend.sh"
echo "   3. Update frontend configuration to use: ${API_URL}/api"
echo ""
echo "📊 Monitor your app:"
echo "   Azure Portal: https://portal.azure.com"
echo "   App Service: https://portal.azure.com/#resource/subscriptions/$(az account show --query id -o tsv)/resourceGroups/${RESOURCE_GROUP}/providers/Microsoft.Web/sites/${API_APP_NAME}"
echo ""

# Save deployment info
cat > azure-api-deployment-info.txt << EOF
OnlyCats Azure API Deployment Information
=========================================

API App Name: ${API_APP_NAME}
Resource Group: ${RESOURCE_GROUP}
API URL: ${API_URL}

Environment Variables Set:
- NODE_ENV=production
- PORT=8080
- MONGODB_URI=configured
- JWT_SECRET=configured
- AZURE_STORAGE_*=configured
- CORS_ORIGIN=configured

Health Check: ${API_URL}/api/health

Deployment Date: $(date)

Commands:
- View logs: az webapp log tail --name ${API_APP_NAME} --resource-group ${RESOURCE_GROUP}
- Restart app: az webapp restart --name ${API_APP_NAME} --resource-group ${RESOURCE_GROUP}
- View metrics: az monitor metrics list --resource /subscriptions/$(az account show --query id -o tsv)/resourceGroups/${RESOURCE_GROUP}/providers/Microsoft.Web/sites/${API_APP_NAME}
EOF

print_status "API deployment information saved to: azure-api-deployment-info.txt"
print_status "OnlyCats API is now live on Azure!"
