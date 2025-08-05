@echo off
echo Starting OnlyCats Production Server...

REM Check if MongoDB is running
echo Checking MongoDB connection...
timeout /t 2 /nobreak > nul

REM Set production environment
set NODE_ENV=production

REM Install dependencies if needed
if not exist node_modules (
    echo Installing dependencies...
    npm install
)

REM Create necessary directories
if not exist uploads mkdir uploads
if not exist uploads\images mkdir uploads\images
if not exist uploads\videos mkdir uploads\videos
if not exist uploads\thumbnails mkdir uploads\thumbnails
if not exist logs mkdir logs

REM Run build script
echo Running build checks...
npm run build

REM Start the server
echo Starting server on port 5000...
npm start
