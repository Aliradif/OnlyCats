# 🔒 OnlyCats Security Guidelines

## ✅ GitHub Security Status
This repository has been secured with the following measures:

### Protected Files (via .gitignore)
- ✅ `.env` files (all variants)
- ✅ Private keys (`*.pem`, `*.key`)
- ✅ Azure deployment info files
- ✅ Database files
- ✅ Log files
- ✅ Node modules
- ✅ Upload directories

### Safe for GitHub
- ✅ All code files contain only environment variable references
- ✅ No hardcoded API keys or secrets
- ✅ Test data uses placeholder values
- ✅ Configuration templates provided

## 🔐 Environment Variables Required

### Production Secrets (NEVER commit these)
```bash
# Generate secure JWT secret (32+ characters)
JWT_SECRET=your-super-secure-jwt-secret-32-chars-minimum

# MongoDB Atlas connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/onlycats

# Azure Storage (for file uploads)
AZURE_STORAGE_ACCOUNT=your-storage-account
AZURE_STORAGE_KEY=your-storage-key
AZURE_STORAGE_CONNECTION_STRING=your-connection-string
```

### How to Set Up Secrets

#### 1. Local Development
```bash
cp .env.example .env
# Edit .env with your actual values
```

#### 2. Azure App Service
```bash
az webapp config appsettings set \
  --name onlycats-api \
  --resource-group onlycats-rg \
  --settings \
    JWT_SECRET="your-actual-secret" \
    MONGODB_URI="your-actual-mongodb-uri"
```

#### 3. GitHub Actions (if using CI/CD)
- Add secrets in: Repository Settings → Secrets and variables → Actions
- Never put secrets in workflow files

## 📝 Security Checklist Before Committing

- [ ] Run: `git status` to check staged files
- [ ] Ensure no `.env*` files are staged
- [ ] Verify no hardcoded secrets in code
- [ ] Check that .gitignore is working
- [ ] Test with: `git ls-files --ignored --exclude-standard`

## 🚨 What to Do If Secrets Are Accidentally Committed

1. **Immediately rotate all exposed secrets**
2. **Remove from git history**: `git filter-branch` or BFG Repo-Cleaner
3. **Force push**: `git push --force-with-lease`
4. **Update all deployment environments**

## 🔍 Security Best Practices

### JWT Secrets
- Minimum 32 characters
- Use cryptographically secure random generator
- Rotate regularly in production

### Database
- Use MongoDB Atlas with restricted network access
- Enable database authentication
- Use connection string with SSL

### File Uploads
- Validate file types and sizes
- Scan for malware in production
- Use Azure Blob Storage for scalability

### API Security
- Rate limiting enabled
- Input validation on all endpoints
- CORS properly configured
- Helmet.js security headers

## 📞 Emergency Contacts

If you suspect a security breach:
1. Rotate all secrets immediately
2. Check access logs
3. Monitor for unusual activity
4. Contact your cloud provider support if needed
