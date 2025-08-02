#!/bin/bash

# OnlyCats AWS Application Deployment Script
# This script deploys the OnlyCats application to AWS EC2

set -e  # Exit on any error

echo "🐱 OnlyCats AWS Application Deployment 🐱"
echo "=========================================="

# Configuration (these should match your infrastructure setup)
PROJECT_NAME="onlycats"
INSTANCE_TYPE="t2.micro"  # Free tier eligible
AMI_ID="ami-0c7217cdde317cfec"  # Ubuntu 22.04 LTS (update for your region)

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

# Check if infrastructure variables are set
if [ -z "$AWS_S3_BUCKET" ] || [ -z "$AWS_SECURITY_GROUP" ] || [ -z "$AWS_KEY_PAIR" ] || [ -z "$AWS_INSTANCE_PROFILE" ]; then
    echo ""
    echo "📋 Required environment variables not found."
    echo "Please run the infrastructure setup first or set these variables:"
    echo ""
    read -p "Enter S3 bucket name: " AWS_S3_BUCKET
    read -p "Enter security group ID: " AWS_SECURITY_GROUP
    read -p "Enter key pair name: " AWS_KEY_PAIR
    read -p "Enter instance profile name: " AWS_INSTANCE_PROFILE
    echo ""
fi

# Get user inputs for configuration
echo "🔧 Application Configuration:"
echo ""
read -p "Enter MongoDB connection string: " MONGODB_URI
read -p "Enter JWT secret (32+ characters): " JWT_SECRET
read -p "Enter your GitHub repository URL: " GITHUB_REPO

if [ -z "$MONGODB_URI" ] || [ -z "$JWT_SECRET" ] || [ -z "$GITHUB_REPO" ]; then
    print_error "All configuration values are required!"
    exit 1
fi

echo ""
echo "📋 Deployment Configuration:"
echo "   Instance Type: ${INSTANCE_TYPE}"
echo "   AMI ID: ${AMI_ID}"
echo "   S3 Bucket: ${AWS_S3_BUCKET}"
echo "   Security Group: ${AWS_SECURITY_GROUP}"
echo "   Key Pair: ${AWS_KEY_PAIR}"
echo "   GitHub Repo: ${GITHUB_REPO}"
echo ""

read -p "Continue with deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 1
fi

# Create user data script for EC2 instance
echo ""
echo "📝 Creating EC2 user data script..."

cat > user-data.sh << EOF
#!/bin/bash

# OnlyCats EC2 Instance Setup Script
exec > >(tee /var/log/user-data.log|logger -t user-data -s 2>/dev/console) 2>&1

echo "🐱 Starting OnlyCats server setup..."

# Update system
apt-get update -y
apt-get upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Install additional dependencies
apt-get install -y git nginx build-essential

# Install PM2 for process management
npm install -g pm2

# Install AWS CLI
apt-get install -y awscli

# Create app user
useradd -m -s /bin/bash onlycats
usermod -aG sudo onlycats

# Clone repository
cd /home/onlycats
sudo -u onlycats git clone ${GITHUB_REPO} app
cd app/onlycats-app/server

# Install dependencies
sudo -u onlycats npm ci --production

# Create environment file
sudo -u onlycats tee .env > /dev/null << EOL
NODE_ENV=production
PORT=5000
MONGODB_URI=${MONGODB_URI}
JWT_SECRET=${JWT_SECRET}
AWS_S3_BUCKET=${AWS_S3_BUCKET}
AWS_REGION=\$(curl -s http://169.254.169.254/latest/meta-data/placement/region)
CORS_ORIGIN=https://\$(curl -s http://169.254.169.254/latest/meta-data/public-hostname)
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
EOL

# Set proper permissions
chown -R onlycats:onlycats /home/onlycats/app

# Start application with PM2
sudo -u onlycats pm2 start src/index.js --name onlycats
sudo -u onlycats pm2 startup
sudo env PATH=\$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u onlycats --hp /home/onlycats
sudo -u onlycats pm2 save

# Configure Nginx
tee /etc/nginx/sites-available/onlycats > /dev/null << EOL
server {
    listen 80;
    server_name _;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    
    # Rate limiting
    limit_req_zone \\\$binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone \\\$binary_remote_addr zone=auth:10m rate=5r/m;
    
    # API endpoints
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \\\$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
        proxy_set_header X-Forwarded-For \\\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
        proxy_cache_bypass \\\$http_upgrade;
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }
    
    # Auth endpoints with stricter rate limiting
    location /api/auth/ {
        limit_req zone=auth burst=5 nodelay;
        
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
        proxy_set_header X-Forwarded-For \\\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
    }
    
    # Health check
    location /health {
        access_log off;
        return 200 "healthy\\n";
        add_header Content-Type text/plain;
    }
    
    # Default response for root
    location / {
        return 200 "OnlyCats API Server is running! 🐱";
        add_header Content-Type text/plain;
    }
}
EOL

# Enable site
ln -sf /etc/nginx/sites-available/onlycats /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Start and enable services
systemctl start nginx
systemctl enable nginx

# Setup log rotation
tee /etc/logrotate.d/onlycats > /dev/null << EOL
/var/log/user-data.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
}
EOL

echo "🎉 OnlyCats server setup completed!"
echo "Server is running on port 5000"
echo "Nginx is proxying requests on port 80"

# Signal that setup is complete
/opt/aws/bin/cfn-signal -e \$? --stack \${AWS::StackName} --resource AutoScalingGroup --region \${AWS::Region} || echo "CFN signal not available"
EOF

# Launch EC2 instance
echo "🚀 Launching EC2 instance..."

INSTANCE_ID=$(aws ec2 run-instances \
    --image-id ${AMI_ID} \
    --instance-type ${INSTANCE_TYPE} \
    --key-name ${AWS_KEY_PAIR} \
    --security-group-ids ${AWS_SECURITY_GROUP} \
    --iam-instance-profile Name=${AWS_INSTANCE_PROFILE} \
    --user-data file://user-data.sh \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${PROJECT_NAME}-server},{Key=Project,Value=${PROJECT_NAME}}]" \
    --query 'Instances[0].InstanceId' \
    --output text)

if [ -z "$INSTANCE_ID" ]; then
    print_error "Failed to launch EC2 instance"
    exit 1
fi

print_status "Launched EC2 instance: ${INSTANCE_ID}"

# Wait for instance to be running
echo "⏳ Waiting for instance to be running..."
aws ec2 wait instance-running --instance-ids ${INSTANCE_ID}
print_status "Instance is running"

# Get public IP and DNS
PUBLIC_IP=$(aws ec2 describe-instances \
    --instance-ids ${INSTANCE_ID} \
    --query 'Reservations[0].Instances[0].PublicIpAddress' \
    --output text)

PUBLIC_DNS=$(aws ec2 describe-instances \
    --instance-ids ${INSTANCE_ID} \
    --query 'Reservations[0].Instances[0].PublicDnsName' \
    --output text)

print_status "Instance is accessible at: ${PUBLIC_IP}"

# Wait for user data script to complete (approximately 5-10 minutes)
echo ""
echo "⏳ Waiting for application setup to complete..."
echo "   This may take 5-10 minutes for Node.js installation and app deployment..."

for i in {1..20}; do
    if curl -s "http://${PUBLIC_IP}/api/health" &>/dev/null; then
        print_status "Application is responding to health checks!"
        break
    fi
    
    if [ $i -eq 20 ]; then
        print_warning "Application setup is taking longer than expected"
        echo "You can check the setup progress by connecting to the instance:"
        echo "   ssh -i ${AWS_KEY_PAIR}.pem ubuntu@${PUBLIC_IP}"
        echo "   tail -f /var/log/user-data.log"
        break
    fi
    
    echo "   Checking... attempt $i/20"
    sleep 30
done

# Clean up temporary files
rm -f user-data.sh

echo ""
echo "🎉 OnlyCats AWS Deployment Complete!"
echo "===================================="
echo ""
echo "📋 Deployment Summary:"
echo "   ✅ Instance ID: ${INSTANCE_ID}"
echo "   ✅ Public IP: ${PUBLIC_IP}"
echo "   ✅ Public DNS: ${PUBLIC_DNS}"
echo "   ✅ S3 Bucket: ${AWS_S3_BUCKET}"
echo ""
echo "🌐 Your OnlyCats API is available at:"
echo "   Backend API: http://${PUBLIC_IP}/api"
echo "   Health Check: http://${PUBLIC_IP}/api/health"
echo ""
echo "🔧 Next Steps:"
echo "   1. Update your frontend to use: http://${PUBLIC_IP}/api"
echo "   2. Deploy frontend using AWS Amplify"
echo "   3. Set up custom domain and SSL certificate"
echo "   4. Configure CloudFront for better performance"
echo ""
echo "🔑 SSH Access:"
echo "   ssh -i ${AWS_KEY_PAIR}.pem ubuntu@${PUBLIC_IP}"
echo ""
echo "📱 Frontend Deployment:"
echo "   Update src/config.js with your API URL:"
echo "   BASE_URL: 'http://${PUBLIC_IP}/api'"
echo ""
print_status "Your OnlyCats backend is now running on AWS!"

# Save deployment info
cat > aws-deployment-info.txt << EOF
OnlyCats AWS Deployment Information
==================================

Instance ID: ${INSTANCE_ID}
Public IP: ${PUBLIC_IP}
Public DNS: ${PUBLIC_DNS}
S3 Bucket: ${AWS_S3_BUCKET}
Security Group: ${AWS_SECURITY_GROUP}
Key Pair: ${AWS_KEY_PAIR}

API Endpoints:
- Backend API: http://${PUBLIC_IP}/api
- Health Check: http://${PUBLIC_IP}/api/health

SSH Command:
ssh -i ${AWS_KEY_PAIR}.pem ubuntu@${PUBLIC_IP}

Deployment Date: $(date)
EOF

print_status "Deployment information saved to: aws-deployment-info.txt"