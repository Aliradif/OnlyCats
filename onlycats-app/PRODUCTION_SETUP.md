# 🐱 OnlyCats Production Setup Guide

## Prerequisites
1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
3. **Git** (optional, for updates) - [Download](https://git-scm.com/)

## Quick Start (Windows)

### Step 1: Setup Database
1. Install and start MongoDB
2. MongoDB will run on default port 27017

### Step 2: Setup Backend
1. Open Command Prompt or PowerShell
2. Navigate to the project folder:
   ```cmd
   cd "d:\HTML\Onlycat\onlycats-app"
   ```
3. Run the server setup:
   ```cmd
   cd server
   npm install
   npm run build
   npm start
   ```

### Step 3: Setup Frontend
1. Open a new Command Prompt/PowerShell window
2. Navigate to project folder:
   ```cmd
   cd "d:\HTML\Onlycat\onlycats-app"
   ```
3. Start the frontend:
   ```cmd
   start-frontend.bat
   ```

### Step 4: Test the Application
1. Open your browser and go to: `http://localhost:5500`
2. The OnlyCats application should load
3. Try creating an account and logging in

## Alternative: Use Batch Scripts

### For Server:
```cmd
cd "d:\HTML\Onlycat\onlycats-app\server"
start-production.bat
```

### For Frontend:
```cmd
cd "d:\HTML\Onlycat\onlycats-app"
start-frontend.bat
```

## Testing the API
To test if the backend is working:
```cmd
cd server
npm run test-api
```

## Environment Configuration
Edit `server\.env` file for production settings:
- Change `JWT_SECRET` to a secure random string
- Update `MONGODB_URI` if using remote database
- Modify `CORS_ORIGIN` for your domain

## Deployment Options

### 1. Local Production
- Use the batch scripts provided
- Ensure MongoDB is running
- Access via `http://localhost:5500`

### 2. Cloud Deployment
- Use Railway, Heroku, or AWS
- Follow the deployment guides in the project
- Update environment variables for production

## Troubleshooting

### Server won't start:
- Check if MongoDB is running
- Verify Node.js is installed
- Check for port conflicts (5000)

### Frontend can't connect:
- Ensure backend is running on port 5000
- Check browser console for errors
- Verify CORS configuration

### Database issues:
- Check MongoDB connection string
- Ensure database service is running
- Check permissions and authentication

## File Structure
```
onlycats-app/
├── server/                 # Backend API
│   ├── src/               # Server source code
│   ├── .env              # Environment variables
│   └── package.json      # Dependencies
├── src/                   # Frontend
│   ├── index.html        # Main HTML file
│   ├── scripts/          # JavaScript files
│   └── styles/           # CSS files
└── setup files           # Deployment scripts
```

## Production Checklist

- [ ] MongoDB is installed and running
- [ ] Environment variables are configured
- [ ] Server starts without errors
- [ ] Frontend loads in browser
- [ ] User registration works
- [ ] User login works
- [ ] File uploads work
- [ ] Posts can be created and viewed

## Support
If you encounter issues:
1. Check the console logs
2. Verify all prerequisites are installed
3. Ensure all services are running
4. Check network connectivity

---

**OnlyCats** - The purrfect social network for cats! 🐱
