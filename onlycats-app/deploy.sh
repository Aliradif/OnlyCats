#!/bin/bash

# OnlyCats Deployment Script
# This script helps you deploy your OnlyCats app to various platforms

echo "🐱 OnlyCats Deployment Helper 🐱"
echo "=================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git repository not found. Initializing..."
    git init
    git add .
    git commit -m "Initial commit for OnlyCats deployment"
fi

# Make sure all changes are committed
if ! git diff-index --quiet HEAD --; then
    echo "⚠️  You have uncommitted changes. Please commit them first:"
    echo "   git add ."
    echo "   git commit -m 'Prepare for deployment'"
    echo "   git push origin main"
    exit 1
fi

echo "✅ Git repository is ready for deployment"
echo ""

echo "Choose your deployment platform:"
echo "1. Railway (Recommended - Easy setup)"
echo "2. Render (Good free tier)"
echo "3. Fly.io (Advanced users)"
echo "4. Manual deployment guide"
echo ""

read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo ""
        echo "🚂 Deploying to Railway:"
        echo "1. Go to https://railway.app"
        echo "2. Connect your GitHub account"
        echo "3. Click 'Deploy from GitHub repo'"
        echo "4. Select this repository"
        echo "5. Set root directory to: onlycats-app/server"
        echo "6. Add environment variables (see DEPLOYMENT_GUIDE.md)"
        echo ""
        echo "Your Railway app will be at: https://your-app-name.up.railway.app"
        ;;
    2)
        echo ""
        echo "🎨 Deploying to Render:"
        echo "1. Go to https://render.com"
        echo "2. Connect your GitHub account"
        echo "3. Create new 'Web Service'"
        echo "4. Select this repository"
        echo "5. Use the render.yaml configuration file"
        echo "6. Add environment variables"
        echo ""
        echo "Your Render app will be at: https://your-app-name.onrender.com"
        ;;
    3)
        echo ""
        echo "✈️  Deploying to Fly.io:"
        echo "1. Install Fly CLI: https://fly.io/docs/getting-started/installing-flyctl/"
        echo "2. Run: fly auth login"
        echo "3. Run: fly launch (in the server directory)"
        echo "4. Configure environment variables with: fly secrets set"
        echo ""
        echo "Your Fly app will be at: https://your-app-name.fly.dev"
        ;;
    4)
        echo ""
        echo "📖 Manual Deployment Guide:"
        echo "Please read the DEPLOYMENT_GUIDE.md file for detailed instructions"
        echo "It covers all platforms and step-by-step setup"
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "📚 Don't forget to:"
echo "1. Set up MongoDB Atlas (free database)"
echo "2. Configure environment variables"
echo "3. Update API URLs in frontend"
echo "4. Test your deployment"
echo ""
echo "📖 See DEPLOYMENT_GUIDE.md for complete instructions"
echo ""
echo "🎉 Good luck with your OnlyCats deployment!"