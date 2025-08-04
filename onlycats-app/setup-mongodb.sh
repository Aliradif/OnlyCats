#!/bin/bash

# OnlyCats MongoDB Atlas Setup Script
# This script helps you set up a free MongoDB Atlas database

echo "🐱 OnlyCats MongoDB Atlas Setup 🐱"
echo "=================================="
echo ""

echo "Follow these steps to set up your FREE MongoDB Atlas database:"
echo ""

echo "📋 Step 1: Create MongoDB Atlas Account"
echo "1. Go to: https://mongodb.com/atlas"
echo "2. Click 'Try Free' to create account"
echo "3. Sign up with your email"
echo "4. Verify your email address"
echo ""

echo "🗄️ Step 2: Create Free Cluster"
echo "1. Choose 'Build a Database'"
echo "2. Select 'M0 Sandbox' (FREE tier - 512MB)"
echo "3. Choose 'AWS' as cloud provider"
echo "4. Select closest region to you"
echo "5. Name your cluster 'onlycats-cluster'"
echo "6. Click 'Create Cluster' (takes 3-5 minutes)"
echo ""

echo "👤 Step 3: Create Database User"
echo "1. Go to 'Database Access' in left menu"
echo "2. Click 'Add New Database User'"
echo "3. Username: onlycats"
echo "4. Password: Generate secure password (save it!)"
echo "5. Database User Privileges: 'Read and write to any database'"
echo "6. Click 'Add User'"
echo ""

echo "🌐 Step 4: Configure Network Access"
echo "1. Go to 'Network Access' in left menu"
echo "2. Click 'Add IP Address'"
echo "3. Click 'Allow Access From Anywhere' (0.0.0.0/0)"
echo "4. Click 'Confirm'"
echo ""

echo "🔗 Step 5: Get Connection String"
echo "1. Go to 'Database' in left menu"
echo "2. Click 'Connect' on your cluster"
echo "3. Choose 'Connect your application'"
echo "4. Select 'Node.js' and version '4.1 or later'"
echo "5. Copy the connection string"
echo "6. Replace '<password>' with your actual password"
echo ""

echo "Example connection string:"
echo "mongodb+srv://onlycats:<password>@onlycats-cluster.mongodb.net/onlycats?retryWrites=true&w=majority"
echo ""

echo "💾 Step 6: Update Your .env File"
echo "Replace the MONGODB_URI in your .env file with your Atlas connection string"
echo ""

echo "🧪 Step 7: Test Connection"
echo "Run your server and check the console for 'Connected to MongoDB successfully'"
echo ""

echo "📝 Quick Setup Commands:"
echo "1. Update .env file with your MongoDB Atlas URI"
echo "2. cd server && npm start"
echo "3. Check console for successful connection"
echo ""

echo "💰 Cost: 100% FREE!"
echo "- 512MB storage"
echo "- No time limit"
echo "- No credit card required"
echo ""

echo "🆘 Troubleshooting:"
echo "- Connection timeout: Check network access (allow 0.0.0.0/0)"
echo "- Authentication failed: Check username/password in connection string"
echo "- Can't connect: Ensure cluster is active and running"
echo ""

echo "🎉 Once connected, your OnlyCats app will be able to:"
echo "- Store user accounts"
echo "- Save posts and media"
echo "- Handle authentication"
echo "- Scale automatically"
echo ""

read -p "Press Enter to continue..."
