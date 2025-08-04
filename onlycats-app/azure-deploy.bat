@echo off
echo 🐱 OnlyCats Azure Deployment Helper 🐱
echo =====================================

REM Check if Azure CLI is installed
az --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Azure CLI is not installed. Please install it first:
    echo https://docs.microsoft.com/en-us/cli/azure/install-azure-cli-windows
    pause
    exit /b 1
)

REM Check if user is logged in
az account show >nul 2>&1
if errorlevel 1 (
    echo ❌ Please login to Azure first: az login
    pause
    exit /b 1
)

echo ✅ Azure CLI verified and user authenticated
echo.

echo Choose your deployment step:
echo 1. Setup Azure Infrastructure (Resource Group, Storage, App Service)
echo 2. Deploy Backend API to Azure App Service
echo 3. Deploy Frontend to Azure Static Web Apps
echo 4. Complete deployment (All steps)
echo 5. View deployment status
echo.

set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" (
    echo.
    echo 🏗️ Setting up Azure Infrastructure...
    echo This will create:
    echo - Resource Group
    echo - Storage Account for file uploads
    echo - App Service Plan
    echo - Web App for API
    echo - Application Insights for monitoring
    echo.
    echo Please run: bash azure-infrastructure.sh
    echo ^(Requires Git Bash or WSL^)
) else if "%choice%"=="2" (
    echo.
    echo 🚀 Deploying Backend API...
    echo This will:
    echo - Configure environment variables
    echo - Deploy Node.js API to App Service
    echo - Set up Azure Blob Storage integration
    echo.
    echo Please run: bash azure-deploy-api.sh
    echo ^(Requires Git Bash or WSL^)
) else if "%choice%"=="3" (
    echo.
    echo 🌐 Deploying Frontend...
    echo This will:
    echo - Create Azure Static Web App
    echo - Deploy frontend files
    echo - Configure API integration
    echo - Set up PWA features
    echo.
    echo Please run: bash azure-deploy-frontend.sh
    echo ^(Requires Git Bash or WSL^)
) else if "%choice%"=="4" (
    echo.
    echo 🎯 Complete Azure Deployment...
    echo This will run all deployment steps:
    echo.
    echo Step 1: Infrastructure Setup
    echo Please run: bash azure-infrastructure.sh
    echo.
    echo Step 2: API Deployment
    echo Please run: bash azure-deploy-api.sh
    echo.
    echo Step 3: Frontend Deployment
    echo Please run: bash azure-deploy-frontend.sh
    echo.
    echo 💡 You can also use PowerShell:
    echo PowerShell -Command "bash azure-infrastructure.sh"
) else if "%choice%"=="5" (
    echo.
    echo 📊 Checking deployment status...
    
    REM Check if resource group exists
    az group show --name onlycats-rg >nul 2>&1
    if errorlevel 1 (
        echo ❌ Resource group not found. Run infrastructure setup first.
    ) else (
        echo ✅ Resource group exists
        
        REM Check API app
        az webapp show --name onlycats-api --resource-group onlycats-rg >nul 2>&1
        if errorlevel 1 (
            echo ❌ API app not found
        ) else (
            echo ✅ API app deployed
            for /f "tokens=*" %%i in ('az webapp show --name onlycats-api --resource-group onlycats-rg --query "defaultHostName" -o tsv') do set API_URL=https://%%i
            echo    API URL: !API_URL!
        )
        
        REM Check Static Web App
        az staticwebapp show --name onlycats-frontend --resource-group onlycats-rg >nul 2>&1
        if errorlevel 1 (
            echo ❌ Frontend app not found
        ) else (
            echo ✅ Frontend app deployed
            echo    Frontend URL: https://onlycats-frontend.azurestaticapps.net
        )
        
        REM Check storage account
        for /f "tokens=*" %%i in ('az storage account list --resource-group onlycats-rg --query "[?contains(name,'onlycats')].name" -o tsv') do set STORAGE_NAME=%%i
        if defined STORAGE_NAME (
            echo ✅ Storage account: !STORAGE_NAME!
        ) else (
            echo ❌ Storage account not found
        )
    )
) else (
    echo ❌ Invalid choice. Please run the script again.
    pause
    exit /b 1
)

echo.
echo 📚 Requirements for Azure deployment:
echo 1. Azure account with subscription
echo 2. Azure CLI installed and configured
echo 3. Git Bash or WSL for running bash scripts
echo 4. MongoDB Atlas account for database
echo.
echo 💰 Estimated monthly cost:
echo - App Service F1 (Free tier): $0
echo - Static Web Apps: $0
echo - Blob Storage: ~$1-5 depending on usage
echo - MongoDB Atlas M0 (Free): $0
echo - Total: $1-5/month
echo.
echo 📖 See AZURE_PRODUCTION_CHECKLIST.md for complete instructions
echo.
echo 🎉 Good luck with your OnlyCats Azure deployment!
pause
