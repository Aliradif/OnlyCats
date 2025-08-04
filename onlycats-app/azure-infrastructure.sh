#!/bin/bash

# OnlyCats Azure Infrastructure Setup Script
# This script creates all necessary Azure resources for OnlyCats deployment

set -e  # Exit on any error

echo "🐱 OnlyCats Azure Infrastructure Setup 🐱"
echo "=========================================="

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
PROJECT_NAME="onlycats"
RESOURCE_GROUP="onlycats-rg"
LOCATION="eastus"
STORAGE_ACCOUNT_PREFIX="onlycatsstorage"
APP_SERVICE_PLAN="onlycats-plan"
API_APP_NAME="onlycats-api"
FRONTEND_APP_NAME="onlycats-frontend"

# Generate unique suffix
UNIQUE_SUFFIX=$(date +%s | tail -c 6)
STORAGE_ACCOUNT="${STORAGE_ACCOUNT_PREFIX}${UNIQUE_SUFFIX}"

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    print_error "Azure CLI is not installed. Please install it first:"
    echo "https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
    exit 1
fi

# Check if user is logged in
if ! az account show &> /dev/null; then
    print_error "Please login to Azure first: az login"
    exit 1
fi

print_status "Azure CLI verified and user authenticated"

# Get subscription info
SUBSCRIPTION_ID=$(az account show --query id -o tsv)
SUBSCRIPTION_NAME=$(az account show --query name -o tsv)

echo ""
echo "📋 Deployment Configuration:"
echo "   Subscription: ${SUBSCRIPTION_NAME}"
echo "   Resource Group: ${RESOURCE_GROUP}"
echo "   Location: ${LOCATION}"
echo "   Storage Account: ${STORAGE_ACCOUNT}"
echo "   App Service Plan: ${APP_SERVICE_PLAN}"
echo "   API App: ${API_APP_NAME}"
echo "   Frontend App: ${FRONTEND_APP_NAME}"
echo ""

read -p "Continue with Azure infrastructure setup? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Infrastructure setup cancelled."
    exit 1
fi

echo ""
echo "🚀 Starting Azure infrastructure deployment..."

# Step 1: Create Resource Group
echo ""
echo "📦 Creating resource group..."
if az group create --name ${RESOURCE_GROUP} --location ${LOCATION} > /dev/null; then
    print_status "Created resource group: ${RESOURCE_GROUP}"
else
    print_error "Failed to create resource group"
    exit 1
fi

# Step 2: Create Storage Account
echo ""
echo "💾 Creating storage account..."
if az storage account create \
    --name ${STORAGE_ACCOUNT} \
    --resource-group ${RESOURCE_GROUP} \
    --location ${LOCATION} \
    --sku Standard_LRS \
    --kind StorageV2 \
    --access-tier Hot > /dev/null; then
    print_status "Created storage account: ${STORAGE_ACCOUNT}"
else
    print_error "Failed to create storage account"
    exit 1
fi

# Get storage account key
echo "🔑 Getting storage account key..."
STORAGE_KEY=$(az storage account keys list \
    --account-name ${STORAGE_ACCOUNT} \
    --resource-group ${RESOURCE_GROUP} \
    --query '[0].value' -o tsv)

if [ -z "$STORAGE_KEY" ]; then
    print_error "Failed to get storage account key"
    exit 1
fi

print_status "Retrieved storage account key"

# Step 3: Create Blob Container
echo ""
echo "📁 Creating blob container for uploads..."
if az storage container create \
    --name uploads \
    --account-name ${STORAGE_ACCOUNT} \
    --account-key ${STORAGE_KEY} \
    --public-access blob > /dev/null; then
    print_status "Created uploads container"
else
    print_error "Failed to create uploads container"
    exit 1
fi

# Configure CORS for storage account
echo "🌐 Configuring storage CORS..."
az storage cors add \
    --origins "*" \
    --methods GET POST PUT DELETE \
    --headers "*" \
    --exposed-headers "*" \
    --max-age 3600 \
    --services b \
    --account-name ${STORAGE_ACCOUNT} \
    --account-key ${STORAGE_KEY} > /dev/null

print_status "Configured storage CORS"

# Step 4: Create App Service Plan
echo ""
echo "🏗️  Creating App Service plan..."
if az appservice plan create \
    --name ${APP_SERVICE_PLAN} \
    --resource-group ${RESOURCE_GROUP} \
    --location ${LOCATION} \
    --sku F1 \
    --is-linux > /dev/null; then
    print_status "Created App Service plan: ${APP_SERVICE_PLAN}"
else
    print_error "Failed to create App Service plan"
    exit 1
fi

# Step 5: Create Web App for API
echo ""
echo "🚀 Creating Web App for API..."
if az webapp create \
    --name ${API_APP_NAME} \
    --resource-group ${RESOURCE_GROUP} \
    --plan ${APP_SERVICE_PLAN} \
    --runtime "NODE:18-lts" > /dev/null; then
    print_status "Created API Web App: ${API_APP_NAME}"
else
    print_error "Failed to create API Web App"
    exit 1
fi

# Step 6: Create Application Insights
echo ""
echo "📊 Creating Application Insights..."
if az monitor app-insights component create \
    --app onlycats-insights \
    --location ${LOCATION} \
    --resource-group ${RESOURCE_GROUP} \
    --kind web > /dev/null; then
    
    INSIGHTS_KEY=$(az monitor app-insights component show \
        --app onlycats-insights \
        --resource-group ${RESOURCE_GROUP} \
        --query instrumentationKey -o tsv)
    
    print_status "Created Application Insights with key: ${INSIGHTS_KEY}"
else
    print_warning "Failed to create Application Insights (optional)"
    INSIGHTS_KEY=""
fi

# Step 7: Get storage connection string
STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=https;AccountName=${STORAGE_ACCOUNT};AccountKey=${STORAGE_KEY};EndpointSuffix=core.windows.net"

echo ""
echo "🎉 Azure Infrastructure Setup Complete!"
echo "======================================"
echo ""
echo "📋 Resource Summary:"
echo "   ✅ Resource Group: ${RESOURCE_GROUP}"
echo "   ✅ Storage Account: ${STORAGE_ACCOUNT}"
echo "   ✅ Storage Key: ${STORAGE_KEY:0:20}..."
echo "   ✅ App Service Plan: ${APP_SERVICE_PLAN}"
echo "   ✅ API Web App: ${API_APP_NAME}"
echo "   ✅ Application Insights: onlycats-insights"
echo ""
echo "🌐 Your API will be available at:"
echo "   https://${API_APP_NAME}.azurewebsites.net"
echo ""
echo "📝 Environment Variables for App Service:"
echo "   AZURE_STORAGE_ACCOUNT=${STORAGE_ACCOUNT}"
echo "   AZURE_STORAGE_KEY=${STORAGE_KEY}"
echo "   AZURE_STORAGE_CONTAINER=uploads"
echo "   AZURE_STORAGE_CONNECTION_STRING=${STORAGE_CONNECTION_STRING}"
echo "   APPINSIGHTS_INSTRUMENTATIONKEY=${INSIGHTS_KEY}"
echo ""
echo "🚀 Next steps:"
echo "   1. Run: ./azure-deploy-api.sh"
echo "   2. Run: ./azure-deploy-frontend.sh"
echo "   3. Configure your domain (optional)"
echo ""

# Save deployment info
cat > azure-infrastructure-info.txt << EOF
OnlyCats Azure Infrastructure Information
========================================

Resource Group: ${RESOURCE_GROUP}
Location: ${LOCATION}
Storage Account: ${STORAGE_ACCOUNT}
Storage Key: ${STORAGE_KEY}
Storage Connection String: ${STORAGE_CONNECTION_STRING}
App Service Plan: ${APP_SERVICE_PLAN}
API Web App: ${API_APP_NAME}
Application Insights Key: ${INSIGHTS_KEY}

API URL: https://${API_APP_NAME}.azurewebsites.net

Created: $(date)

Commands:
- View resources: az resource list --resource-group ${RESOURCE_GROUP} --output table
- Delete resources: az group delete --name ${RESOURCE_GROUP} --yes --no-wait
EOF

print_status "Infrastructure information saved to: azure-infrastructure-info.txt"
print_status "Azure infrastructure is ready for OnlyCats deployment!"
