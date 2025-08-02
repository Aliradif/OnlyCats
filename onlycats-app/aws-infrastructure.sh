#!/bin/bash

# OnlyCats AWS Infrastructure Setup Script
# This script sets up the complete AWS infrastructure for OnlyCats

set -e  # Exit on any error

echo "🐱 OnlyCats AWS Infrastructure Setup 🐱"
echo "========================================"

# Configuration
PROJECT_NAME="onlycats"
UNIQUE_ID=$(date +%s)  # Use timestamp for uniqueness
S3_BUCKET_UPLOADS="${PROJECT_NAME}-uploads-${UNIQUE_ID}"
S3_BUCKET_BACKUPS="${PROJECT_NAME}-backups-${UNIQUE_ID}"
SECURITY_GROUP_NAME="${PROJECT_NAME}-sg"
KEY_PAIR_NAME="${PROJECT_NAME}-key"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed. Please install it first:"
    echo "https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
    exit 1
fi

# Check if AWS credentials are configured
if ! aws sts get-caller-identity &> /dev/null; then
    print_error "AWS credentials not configured. Please run: aws configure"
    exit 1
fi

print_status "AWS credentials verified"

# Get AWS account ID and region
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
AWS_REGION=$(aws configure get region)

echo ""
echo "📋 Deployment Configuration:"
echo "   AWS Account: ${AWS_ACCOUNT_ID}"
echo "   AWS Region: ${AWS_REGION}"
echo "   S3 Uploads Bucket: ${S3_BUCKET_UPLOADS}"
echo "   S3 Backups Bucket: ${S3_BUCKET_BACKUPS}"
echo "   Security Group: ${SECURITY_GROUP_NAME}"
echo ""

read -p "Continue with deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 1
fi

echo ""
echo "🚀 Starting AWS infrastructure deployment..."

# Step 1: Create S3 Buckets
echo ""
echo "📦 Creating S3 buckets..."

# Create uploads bucket
if aws s3 mb s3://${S3_BUCKET_UPLOADS} --region ${AWS_REGION}; then
    print_status "Created uploads bucket: ${S3_BUCKET_UPLOADS}"
else
    print_error "Failed to create uploads bucket"
    exit 1
fi

# Create backups bucket
if aws s3 mb s3://${S3_BUCKET_BACKUPS} --region ${AWS_REGION}; then
    print_status "Created backups bucket: ${S3_BUCKET_BACKUPS}"
else
    print_error "Failed to create backups bucket"
    exit 1
fi

# Configure S3 bucket for public read access
echo ""
echo "🔧 Configuring S3 bucket policies..."

# Create CORS configuration
cat > s3-cors.json << EOF
{
    "CORSRules": [
        {
            "AllowedOrigins": ["*"],
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
            "MaxAgeSeconds": 3000,
            "ExposeHeaders": ["ETag"]
        }
    ]
}
EOF

# Apply CORS configuration
if aws s3api put-bucket-cors --bucket ${S3_BUCKET_UPLOADS} --cors-configuration file://s3-cors.json; then
    print_status "Applied CORS configuration to uploads bucket"
else
    print_warning "Failed to apply CORS configuration"
fi

# Create bucket policy for public read access
cat > s3-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::${S3_BUCKET_UPLOADS}/*"
        }
    ]
}
EOF

# Apply bucket policy
if aws s3api put-bucket-policy --bucket ${S3_BUCKET_UPLOADS} --policy file://s3-policy.json; then
    print_status "Applied public read policy to uploads bucket"
else
    print_warning "Failed to apply bucket policy"
fi

# Step 2: Create Security Group
echo ""
echo "🔒 Creating security group..."

# Create security group
SECURITY_GROUP_ID=$(aws ec2 create-security-group \
    --group-name ${SECURITY_GROUP_NAME} \
    --description "OnlyCats application security group" \
    --query 'GroupId' \
    --output text 2>/dev/null || echo "exists")

if [ "$SECURITY_GROUP_ID" = "exists" ]; then
    # Get existing security group ID
    SECURITY_GROUP_ID=$(aws ec2 describe-security-groups \
        --group-names ${SECURITY_GROUP_NAME} \
        --query 'SecurityGroups[0].GroupId' \
        --output text)
    print_warning "Security group already exists: ${SECURITY_GROUP_ID}"
else
    print_status "Created security group: ${SECURITY_GROUP_ID}"
fi

# Add security group rules
echo "🔧 Configuring security group rules..."

# SSH access
aws ec2 authorize-security-group-ingress \
    --group-id ${SECURITY_GROUP_ID} \
    --protocol tcp \
    --port 22 \
    --cidr 0.0.0.0/0 2>/dev/null || print_warning "SSH rule already exists"

# HTTP access
aws ec2 authorize-security-group-ingress \
    --group-id ${SECURITY_GROUP_ID} \
    --protocol tcp \
    --port 80 \
    --cidr 0.0.0.0/0 2>/dev/null || print_warning "HTTP rule already exists"

# HTTPS access
aws ec2 authorize-security-group-ingress \
    --group-id ${SECURITY_GROUP_ID} \
    --protocol tcp \
    --port 443 \
    --cidr 0.0.0.0/0 2>/dev/null || print_warning "HTTPS rule already exists"

# Application port
aws ec2 authorize-security-group-ingress \
    --group-id ${SECURITY_GROUP_ID} \
    --protocol tcp \
    --port 5000 \
    --cidr 0.0.0.0/0 2>/dev/null || print_warning "App port rule already exists"

print_status "Security group configured"

# Step 3: Create Key Pair (if not exists)
echo ""
echo "🔑 Setting up SSH key pair..."

if aws ec2 describe-key-pairs --key-names ${KEY_PAIR_NAME} &>/dev/null; then
    print_warning "Key pair already exists: ${KEY_PAIR_NAME}"
else
    # Create key pair and save private key
    aws ec2 create-key-pair --key-name ${KEY_PAIR_NAME} --query 'KeyMaterial' --output text > ${KEY_PAIR_NAME}.pem
    chmod 400 ${KEY_PAIR_NAME}.pem
    print_status "Created key pair: ${KEY_PAIR_NAME}.pem"
fi

# Step 4: Create IAM Role for EC2 (for S3 access)
echo ""
echo "👤 Creating IAM role for EC2..."

# Create trust policy
cat > ec2-trust-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Service": "ec2.amazonaws.com"
            },
            "Action": "sts:AssumeRole"
        }
    ]
}
EOF

# Create IAM role
ROLE_NAME="${PROJECT_NAME}-ec2-role"
if aws iam create-role --role-name ${ROLE_NAME} --assume-role-policy-document file://ec2-trust-policy.json &>/dev/null; then
    print_status "Created IAM role: ${ROLE_NAME}"
else
    print_warning "IAM role already exists: ${ROLE_NAME}"
fi

# Create policy for S3 access
cat > s3-access-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::${S3_BUCKET_UPLOADS}",
                "arn:aws:s3:::${S3_BUCKET_UPLOADS}/*",
                "arn:aws:s3:::${S3_BUCKET_BACKUPS}",
                "arn:aws:s3:::${S3_BUCKET_BACKUPS}/*"
            ]
        }
    ]
}
EOF

# Attach policy to role
POLICY_NAME="${PROJECT_NAME}-s3-access-policy"
POLICY_ARN="arn:aws:iam::${AWS_ACCOUNT_ID}:policy/${POLICY_NAME}"

if aws iam create-policy --policy-name ${POLICY_NAME} --policy-document file://s3-access-policy.json &>/dev/null; then
    print_status "Created IAM policy: ${POLICY_NAME}"
else
    print_warning "IAM policy already exists: ${POLICY_NAME}"
fi

aws iam attach-role-policy --role-name ${ROLE_NAME} --policy-arn ${POLICY_ARN} &>/dev/null || print_warning "Policy already attached"

# Create instance profile
INSTANCE_PROFILE_NAME="${PROJECT_NAME}-instance-profile"
if aws iam create-instance-profile --instance-profile-name ${INSTANCE_PROFILE_NAME} &>/dev/null; then
    print_status "Created instance profile: ${INSTANCE_PROFILE_NAME}"
else
    print_warning "Instance profile already exists: ${INSTANCE_PROFILE_NAME}"
fi

aws iam add-role-to-instance-profile --instance-profile-name ${INSTANCE_PROFILE_NAME} --role-name ${ROLE_NAME} &>/dev/null || print_warning "Role already added to instance profile"

print_status "IAM role and instance profile configured"

# Clean up temporary files
rm -f s3-cors.json s3-policy.json ec2-trust-policy.json s3-access-policy.json

echo ""
echo "🎉 AWS Infrastructure Setup Complete!"
echo "====================================="
echo ""
echo "📋 Infrastructure Summary:"
echo "   ✅ S3 Uploads Bucket: ${S3_BUCKET_UPLOADS}"
echo "   ✅ S3 Backups Bucket: ${S3_BUCKET_BACKUPS}"
echo "   ✅ Security Group: ${SECURITY_GROUP_ID}"
echo "   ✅ Key Pair: ${KEY_PAIR_NAME}.pem"
echo "   ✅ IAM Role: ${ROLE_NAME}"
echo "   ✅ Instance Profile: ${INSTANCE_PROFILE_NAME}"
echo ""
echo "📝 Save these details for the application deployment:"
echo "   export AWS_S3_BUCKET='${S3_BUCKET_UPLOADS}'"
echo "   export AWS_SECURITY_GROUP='${SECURITY_GROUP_ID}'"
echo "   export AWS_KEY_PAIR='${KEY_PAIR_NAME}'"
echo "   export AWS_INSTANCE_PROFILE='${INSTANCE_PROFILE_NAME}'"
echo ""
echo "🚀 Next steps:"
echo "   1. Run: ./aws-deploy-app.sh"
echo "   2. Or manually launch EC2 instance with these resources"
echo "   3. Configure your domain and SSL certificate"
echo ""
print_status "Infrastructure is ready for OnlyCats deployment!"