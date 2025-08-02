# OnlyCats AWS Deployment Checklist ✅

## Phase 1: Database Setup (5 minutes)
**✅ MongoDB Atlas (Free Database)**

### Step 1: Create MongoDB Atlas Account
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Click "Try Free"
3. Sign up with your email
4. Choose "Build a Database"
5. Select **M0 Sandbox (FREE FOREVER)**
6. Choose closest region to you
7. Name your cluster: `onlycats-production`

### Step 2: Create Database User
1. Go to "Database Access" → "Add New Database User"
2. Username: `onlycats_user`
3. Password: **Generate a secure password** (save this!)
4. Database User Privileges: "Read and write to any database"
5. Click "Add User"

### Step 3: Configure Network Access
1. Go to "Network Access" → "Add IP Address"
2. Click "Allow access from anywhere" (0.0.0.0/0)
3. Click "Confirm"

### Step 4: Get Connection String
1. Go to "Database" → Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string
4. **Save this connection string** - you'll need it!

---

## Phase 2: AWS Account Setup (2 minutes)
**✅ AWS Free Tier Account**

### Step 1: Create AWS Account
1. Go to [https://aws.amazon.com](https://aws.amazon.com)
2. Click "Create an AWS Account"
3. Enter your email and account name
4. Complete the verification process
5. Choose "Basic Support (Free)"

### Step 2: Install AWS CLI
**Windows:**
1. Download: [https://awscli.amazonaws.com/AWSCLIV2.msi](https://awscli.amazonaws.com/AWSCLIV2.msi)
2. Run the installer
3. Restart your terminal

**Verify installation:**
```bash
aws --version
```

### Step 3: Configure AWS Credentials
1. In AWS Console, go to IAM → Users → Create User
2. User name: `onlycats-deployer`
3. Attach policies: `AdministratorAccess` (for deployment)
4. Create access keys
5. Run: `aws configure`
   - AWS Access Key ID: [your access key]
   - AWS Secret Access Key: [your secret key]
   - Default region: `us-east-1` (recommended)
   - Default output format: `json`

---

## Phase 3: Deploy Infrastructure (10 minutes)
**✅ Set up AWS Resources**

### Step 1: Run Infrastructure Script
```bash
cd onlycats-app
./aws-infrastructure.sh
```

**What this does:**
- Creates S3 buckets for file storage
- Sets up security groups
- Creates IAM roles
- Configures networking

### Step 2: Note the Output
**Save these values:**
- S3 Bucket Name: `onlycats-uploads-xxxxxxx`
- Security Group ID: `sg-xxxxxxxxx`
- Key Pair Name: `onlycats-key`

---

## Phase 4: Deploy Application (15 minutes)
**✅ Launch Your OnlyCats Server**

### Step 1: Set Environment Variables
```bash
export AWS_S3_BUCKET="your-bucket-name"
export AWS_SECURITY_GROUP="your-security-group-id"
export AWS_KEY_PAIR="your-key-pair-name"
export AWS_INSTANCE_PROFILE="your-instance-profile-name"
```

### Step 2: Run Deployment Script
```bash
./aws-deploy-app.sh
```

**You'll be prompted for:**
- MongoDB connection string (from Phase 1)
- JWT secret (generate a secure 32+ character string)
- GitHub repository URL

### Step 3: Wait for Deployment
- EC2 instance will launch
- Node.js and dependencies will install
- Your app will start automatically
- Takes about 10-15 minutes total

---

## Phase 5: Deploy Frontend (5 minutes)
**✅ Launch Your OnlyCats Website**

### Step 1: Install Amplify CLI
```bash
npm install -g @aws-amplify/cli
```

### Step 2: Deploy Frontend
```bash
./aws-amplify-deploy.sh
```

**You'll be prompted for:**
- Your backend API URL (from previous step)
- App name: `onlycats`

---

## Phase 6: Test Your Live App! 🎉

### Your OnlyCats URLs:
- **Backend API**: `http://your-ec2-ip/api`
- **Frontend Website**: `https://your-app.amplifyapp.com`

### Test Features:
✅ Landing page loads  
✅ "Join the Pride" button works  
✅ Registration form works  
✅ Login works  
✅ Pet profile creation  
✅ File uploads to S3  
✅ Feed functionality  

---

## 🔒 Security Checklist
- [ ] MongoDB Atlas network access configured
- [ ] AWS security groups properly set
- [ ] JWT secret is secure (32+ characters)
- [ ] S3 bucket policies are correct
- [ ] HTTPS enabled on frontend

---

## 🚀 Post-Deployment
### Optional Enhancements:
- [ ] Custom domain name
- [ ] SSL certificate
- [ ] CloudFront CDN
- [ ] Monitoring and alerts
- [ ] Backup automation

---

## 🆘 Troubleshooting
### Common Issues:
1. **MongoDB connection fails**: Check connection string and network access
2. **AWS deployment fails**: Verify credentials and permissions
3. **Frontend can't reach backend**: Check CORS configuration

### Support Resources:
- AWS Documentation: [docs.aws.amazon.com](https://docs.aws.amazon.com)
- MongoDB Atlas Docs: [docs.atlas.mongodb.com](https://docs.atlas.mongodb.com)
- OnlyCats Deployment Guide: `AWS_DEPLOYMENT_GUIDE.md`

---

## 💰 Cost Monitoring
**Free Tier Limits:**
- EC2: 750 hours/month (more than enough)
- S3: 5GB storage
- MongoDB Atlas: 512MB database
- Amplify: 1000 build minutes

**Estimated Monthly Cost: $0.00** (within free tiers)

---

**🎉 Congratulations! Your OnlyCats app is now live on AWS!**