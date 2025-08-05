#!/bin/bash

echo "🚀 OnlyCats Production Setup Script"
echo "==================================="

# Check if MongoDB is installed and running
echo "📦 Checking MongoDB..."
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB not found. Please install MongoDB first."
    echo "   Download from: https://www.mongodb.com/try/download/community"
    exit 1
fi

# Check if Node.js is installed
echo "📦 Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

# Navigate to server directory
cd server

# Install dependencies
echo "📥 Installing server dependencies..."
npm install

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads/{images,videos,thumbnails}
mkdir -p logs

# Run build script
echo "🔧 Running build checks..."
npm run build

# Check environment variables
echo "🔧 Checking environment configuration..."
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create one with your configuration."
    exit 1
fi

# Start MongoDB if not running
echo "🗃️  Starting MongoDB..."
if ! pgrep -x "mongod" > /dev/null; then
    echo "Starting MongoDB service..."
    sudo systemctl start mongod || mongod --dbpath /data/db --fork --logpath /var/log/mongodb.log
fi

# Start the application
echo "🚀 Starting OnlyCats server..."
npm start

echo "✅ OnlyCats is now running!"
echo "🌐 Server: http://localhost:5000"
echo "🔍 Health check: http://localhost:5000/api/health"
echo "📊 API Documentation: http://localhost:5000/api"
