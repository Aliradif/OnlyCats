# OnlyCats AWS Deployment Guide ☁️

## AWS Free Tier Architecture

### 🏗️ **Recommended AWS Architecture**

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   CloudFront    │────│   AWS Amplify    │────│   Users/Cats    │
│   (CDN - FREE)  │    │ (Frontend-FREE)  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ Application     │────│   EC2 t2.micro   │────│ MongoDB Atlas   │
│ Load Balancer   │    │ (Backend-FREE)   │    │ (Database-FREE) │
│ (Optional)      │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐
│   Amazon S3     │
│ (Storage-FREE)  │
│                 │
└─────────────────┘
```

### 💰 **AWS Free Tier Benefits (12 Months)**

| Service | Free Tier | Perfect For | Monthly Cost |
|---------|-----------|-------------|--------------|
| **EC2 t2.micro** | 750 hours/month | Backend server | $0 |
| **S3** | 5GB storage | Media files | $0 |
| **CloudFront** | 50GB transfer | CDN | $0 |
| **Amplify** | Build minutes | Frontend hosting | $0 |
| **MongoDB Atlas** | 512MB | Database | $0 |
| **Route 53** | Hosted zone | Custom domain | $0.50/month |
| **Total** | | | **~$0.50/month** |

---

## 🚀 **Deployment Options**

### **Option 1: Traditional EC2 (Recommended)**
- **Frontend**: AWS Amplify
- **Backend**: EC2 t2.micro + Node.js
- **Database**: MongoDB Atlas
- **Storage**: S3 + CloudFront
- **Best for**: Full control, traditional hosting

### **Option 2: Serverless (Advanced)**
- **Frontend**: Amplify
- **Backend**: Lambda + API Gateway
- **Database**: MongoDB Atlas/DynamoDB
- **Storage**: S3 + CloudFront
- **Best for**: Auto-scaling, pay-per-use

---

## 📋 **Step-by-Step AWS Deployment**

### **Phase 1: Database Setup (5 minutes)**
1. **MongoDB Atlas** (Still the best free option)
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Create free M0 cluster
   - Get connection string
   - Save credentials securely

### **Phase 2: Backend on EC2 (15 minutes)**

#### **2.1 Launch EC2 Instance**
```bash
# AWS CLI commands (or use AWS Console)
aws ec2 run-instances \
  --image-id ami-0c7217cdde317cfec \
  --instance-type t2.micro \
  --key-name your-key-pair \
  --security-groups onlycats-sg \
  --user-data file://user-data.sh
```

#### **2.2 Configure Security Group**
```bash
# Allow HTTP, HTTPS, SSH
aws ec2 create-security-group \
  --group-name onlycats-sg \
  --description "OnlyCats security group"

aws ec2 authorize-security-group-ingress \
  --group-name onlycats-sg \
  --protocol tcp \
  --port 22 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-name onlycats-sg \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-name onlycats-sg \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-name onlycats-sg \
  --protocol tcp \
  --port 5000 \
  --cidr 0.0.0.0/0
```

### **Phase 3: S3 Storage Setup (10 minutes)**

#### **3.1 Create S3 Buckets**
```bash
# Create buckets
aws s3 mb s3://onlycats-uploads-your-unique-id
aws s3 mb s3://onlycats-backups-your-unique-id

# Set up CORS for uploads
aws s3api put-bucket-cors \
  --bucket onlycats-uploads-your-unique-id \
  --cors-configuration file://s3-cors.json
```

#### **3.2 Configure Public Access**
```bash
# Set bucket policy for public read
aws s3api put-bucket-policy \
  --bucket onlycats-uploads-your-unique-id \
  --policy file://s3-policy.json
```

### **Phase 4: Frontend on Amplify (10 minutes)**

#### **4.1 Connect GitHub Repository**
```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
cd onlycats-app/src
amplify init

# Add hosting
amplify add hosting
amplify push
```

#### **4.2 Configure Build Settings**
```yaml
# amplify.yml (auto-generated)
version: 1
frontend:
  phases:
    build:
      commands:
        - echo "Build completed"
  artifacts:
    baseDirectory: /
    files:
      - '**/*'
```

### **Phase 5: CloudFront CDN (5 minutes)**
```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

---

## 🔧 **Configuration Files**

### **EC2 User Data Script**
```bash
#!/bin/bash
# Install Node.js and dependencies
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Install git
sudo apt-get install -y git

# Clone your repository (replace with your repo)
cd /home/ubuntu
git clone https://github.com/yourusername/onlycats.git
cd onlycats/onlycats-app/server

# Install dependencies
npm ci --production

# Set up environment variables
echo "NODE_ENV=production" >> .env
echo "PORT=5000" >> .env
echo "MONGODB_URI=your-mongodb-connection-string" >> .env
echo "JWT_SECRET=your-jwt-secret" >> .env
echo "AWS_ACCESS_KEY_ID=your-access-key" >> .env
echo "AWS_SECRET_ACCESS_KEY=your-secret-key" >> .env
echo "AWS_S3_BUCKET=onlycats-uploads-your-unique-id" >> .env
echo "AWS_REGION=us-east-1" >> .env

# Start application with PM2
pm2 start src/index.js --name onlycats
pm2 startup
pm2 save

# Install and configure nginx
sudo apt-get install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Configure nginx reverse proxy
sudo tee /etc/nginx/sites-available/onlycats > /dev/null <<EOF
server {
    listen 80;
    server_name _;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/onlycats /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo systemctl reload nginx
```

### **S3 CORS Configuration**
```json
{
    "CORSRules": [
        {
            "AllowedOrigins": ["https://your-amplify-domain.amplifyapp.com"],
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
            "MaxAgeSeconds": 3000,
            "ExposeHeaders": ["ETag"]
        }
    ]
}
```

### **S3 Bucket Policy**
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::onlycats-uploads-your-unique-id/*"
        }
    ]
}
```

---

## 🎯 **Quick Start Commands**

### **One-Click Deployment**
```bash
# Run the AWS deployment script
./deploy-aws.sh
```

### **Manual Step-by-Step**
```bash
# 1. Set up AWS credentials
aws configure

# 2. Create infrastructure
./aws-infrastructure.sh

# 3. Deploy application
./aws-deploy-app.sh

# 4. Configure domain (optional)
./aws-setup-domain.sh
```

---

## 🔒 **Security Best Practices**

✅ **IAM Roles**: Use roles instead of access keys  
✅ **Security Groups**: Restrict access to necessary ports  
✅ **SSL/TLS**: Use AWS Certificate Manager for free SSL  
✅ **WAF**: Enable Web Application Firewall  
✅ **CloudTrail**: Enable for audit logging  
✅ **Secrets Manager**: Store sensitive configuration  

---

## 📈 **Scaling & Monitoring**

### **Auto Scaling (When Ready)**
- Application Load Balancer
- Auto Scaling Groups
- Multi-AZ deployment
- RDS for managed database

### **Monitoring**
- CloudWatch for metrics
- AWS X-Ray for tracing
- CloudWatch Logs for application logs
- SNS for alerts

---

## 💡 **Cost Optimization Tips**

1. **Use Reserved Instances** after 12 months
2. **S3 Intelligent Tiering** for automatic cost optimization
3. **CloudFront caching** to reduce origin requests
4. **Lambda for sporadic workloads**
5. **Spot Instances** for non-critical workloads

---

## 🆘 **Troubleshooting**

### **Common Issues**
- **EC2 Connection**: Check security groups and key pairs
- **S3 Access**: Verify bucket policies and CORS
- **Database Connection**: Check MongoDB Atlas IP whitelist
- **Domain Issues**: Verify DNS settings and SSL certificates

### **Useful Commands**
```bash
# Check EC2 instance status
aws ec2 describe-instances --instance-ids i-1234567890abcdef0

# Monitor S3 usage
aws s3api list-objects --bucket onlycats-uploads-your-unique-id

# Check CloudFront distribution
aws cloudfront list-distributions

# View application logs
pm2 logs onlycats
```

---

## 🎉 **AWS Benefits for OnlyCats**

✅ **Reliability**: 99.99% uptime SLA  
✅ **Scalability**: Handle millions of cat photos  
✅ **Security**: Enterprise-grade security  
✅ **Global**: Deploy worldwide with CloudFront  
✅ **Cost-Effective**: Pay only for what you use  
✅ **Professional**: Industry-standard infrastructure  

Ready to deploy OnlyCats on AWS? Let's make it happen! 🚀