# OnlyCats Deployment Guide 🚀

## Free Hosting & Database Setup

### 📊 **Database: MongoDB Atlas (Free)**
- **Storage**: 512MB free
- **Perfect for**: Development and small-scale production
- **Features**: Automatic backups, security, monitoring

### 🚀 **Hosting Options (Choose One):**

#### Option 1: Railway (Recommended)
- **Why**: Excellent for Node.js, easy deployment, generous free tier
- **Free Limits**: $5/month credit (enough for small apps)
- **Features**: Auto-deploy from GitHub, environment variables, logs

#### Option 2: Render
- **Why**: Simple deployment, good free tier
- **Free Limits**: 750 hours/month, sleeps after 15min inactivity
- **Features**: Auto-deploy, custom domains, SSL

#### Option 3: Fly.io
- **Why**: Modern platform, good performance
- **Free Limits**: 3 apps, 160GB transfer/month
- **Features**: Global deployment, good scaling

---

## Step-by-Step Deployment

### 🗄️ **Step 1: Setup MongoDB Atlas Database**

1. **Create Account**:
   - Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Sign up for free account

2. **Create Cluster**:
   - Choose "Build a Database" → "M0 Sandbox" (FREE)
   - Select closest region to your users
   - Name: `onlycats-production`

3. **Configure Access**:
   - Create database user (save username/password!)
   - Add IP address: `0.0.0.0/0` (allow from anywhere)
   - Get connection string

4. **Create Database**:
   - Database name: `onlycats`
   - Collection: Will be created automatically

### 🚀 **Step 2: Deploy to Railway (Recommended)**

1. **Prepare Repository**:
   ```bash
   # Make sure code is committed to Git
   git add .
   git commit -m "Prepare for production deployment"
   git push origin main
   ```

2. **Deploy to Railway**:
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub
   - Click "Deploy from GitHub repo"
   - Select your OnlyCats repository
   - Select the `onlycats-app/server` folder as root

3. **Configure Environment Variables**:
   Add these in Railway dashboard:
   ```
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/onlycats
   JWT_SECRET=your-super-secure-jwt-secret-key-256-bits
   CORS_ORIGIN=https://your-frontend-domain.com
   ```

### 🌐 **Step 3: Deploy Frontend**

#### Option A: Netlify (Recommended for Frontend)
1. Go to [netlify.com](https://netlify.com)
2. Drag & drop your `src` folder
3. Update API URLs in your frontend files

#### Option B: Vercel
1. Go to [vercel.com](https://vercel.com)
2. Import from Git repository
3. Set build settings for static site

### 🔧 **Step 4: Update Configuration**

Update your frontend API calls to use production URL:
```javascript
const API_BASE_URL = 'https://your-railway-app.railway.app/api';
```

---

## 💰 **Cost Breakdown (FREE!)**

| Service | Free Tier | Monthly Cost |
|---------|-----------|--------------|
| MongoDB Atlas | 512MB storage | $0 |
| Railway | $5 credit/month | $0 |
| Netlify | 100GB bandwidth | $0 |
| Domain (optional) | - | $10-15/year |
| **Total** | | **FREE** |

---

## 🔒 **Security Checklist**

- [ ] Environment variables set
- [ ] Database access restricted
- [ ] HTTPS enabled
- [ ] CORS configured properly
- [ ] JWT secret is secure
- [ ] Rate limiting active

---

## 📈 **Scaling Plan**

When you outgrow free tiers:
1. **MongoDB**: Upgrade to M2 ($9/month)
2. **Railway**: $5-20/month based on usage
3. **CDN**: Add Cloudflare for media files
4. **Monitoring**: Add error tracking (Sentry)

---

## 🆘 **Troubleshooting**

### Common Issues:
1. **Database Connection**: Check MongoDB IP whitelist
2. **CORS Errors**: Verify CORS_ORIGIN environment variable
3. **App Sleeping**: Free tiers may sleep after inactivity
4. **File Uploads**: Free hosting has file size limits

### Logs & Debugging:
- Railway: View logs in dashboard
- MongoDB: Check Atlas monitoring
- Frontend: Browser developer tools