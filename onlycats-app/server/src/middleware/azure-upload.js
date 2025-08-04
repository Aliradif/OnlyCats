const { BlobServiceClient } = require('@azure/storage-blob');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs').promises;

class AzureStorageService {
    constructor() {
        this.containerName = process.env.AZURE_STORAGE_CONTAINER || 'uploads';
        this.useLocalStorage = false;
        
        if (process.env.AZURE_STORAGE_CONNECTION_STRING) {
            this.blobServiceClient = BlobServiceClient.fromConnectionString(
                process.env.AZURE_STORAGE_CONNECTION_STRING
            );
        } else if (process.env.AZURE_STORAGE_ACCOUNT && process.env.AZURE_STORAGE_KEY) {
            const accountUrl = `https://${process.env.AZURE_STORAGE_ACCOUNT}.blob.core.windows.net`;
            this.blobServiceClient = new BlobServiceClient(accountUrl, {
                accountName: process.env.AZURE_STORAGE_ACCOUNT,
                accountKey: process.env.AZURE_STORAGE_KEY
            });
        } else {
            console.log('Azure Storage not configured - using local storage');
            this.blobServiceClient = null;
            this.useLocalStorage = true;
            
            // Ensure local uploads directory exists
            this.initLocalStorage();
        }
    }

    async initLocalStorage() {
        const uploadsDir = path.join(__dirname, '../../uploads');
        try {
            await fs.mkdir(uploadsDir, { recursive: true });
            await fs.mkdir(path.join(uploadsDir, 'images'), { recursive: true });
            await fs.mkdir(path.join(uploadsDir, 'videos'), { recursive: true });
        } catch (error) {
            console.error('Failed to create uploads directory:', error);
        }
    }

    generateUniqueFileName(originalName) {
        const timestamp = Date.now();
        const randomString = crypto.randomBytes(8).toString('hex');
        const extension = path.extname(originalName);
        return `${timestamp}-${randomString}${extension}`;
    }

    async uploadFile(buffer, fileName, mimeType) {
        if (this.useLocalStorage) {
            // Save to local storage
            const uploadsDir = path.join(__dirname, '../../uploads');
            const isImage = mimeType.startsWith('image/');
            const subDir = isImage ? 'images' : 'videos';
            const fullPath = path.join(uploadsDir, subDir, fileName);
            
            await fs.writeFile(fullPath, buffer);
            return `/uploads/${subDir}/${fileName}`;
        }

        try {
            const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
            
            // Ensure container exists
            await containerClient.createIfNotExists({
                access: 'blob'
            });

            const blockBlobClient = containerClient.getBlockBlobClient(fileName);
            
            await blockBlobClient.upload(buffer, buffer.length, {
                blobHTTPHeaders: {
                    blobContentType: mimeType
                }
            });
            
            return blockBlobClient.url;
        } catch (error) {
            console.error('Azure Storage upload error:', error);
            throw error;
        }
    }

    async deleteFile(fileName) {
        if (this.useLocalStorage) {
            const uploadsDir = path.join(__dirname, '../../uploads');
            const imagePath = path.join(uploadsDir, 'images', fileName);
            const videoPath = path.join(uploadsDir, 'videos', fileName);
            
            try {
                await fs.unlink(imagePath);
            } catch {
                try {
                    await fs.unlink(videoPath);
                } catch (error) {
                    console.error('Failed to delete local file:', error);
                }
            }
            return;
        }

        try {
            const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
            const blockBlobClient = containerClient.getBlockBlobClient(fileName);
            await blockBlobClient.delete();
        } catch (error) {
            console.error('Azure Storage delete error:', error);
        }
    }
}

// Create Azure Storage service instance
const azureStorage = new AzureStorageService();

// Configure multer for memory storage (Azure Blob requires buffer)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/webm', 'video/quicktime'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images and videos are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 50000000, // 50MB default
        files: 4
    },
    fileFilter: fileFilter
});

// Process and upload media to Azure
const processAndUploadMedia = async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return next();
    }

    try {
        const processedFiles = await Promise.all(req.files.map(async (file) => {
            const isVideo = file.mimetype.startsWith('video/');
            const isImage = file.mimetype.startsWith('image/');
            
            if (isImage) {
                // Process image with multiple sizes
                const originalFileName = azureStorage.generateUniqueFileName(file.originalname);
                const thumbnailFileName = originalFileName.replace(/\.(jpg|jpeg|png|gif|webp)$/i, '_thumbnail.jpg');
                const mediumFileName = originalFileName.replace(/\.(jpg|jpeg|png|gif|webp)$/i, '_medium.jpg');
                
                // Generate thumbnail (150x150)
                const thumbnailBuffer = await sharp(file.buffer)
                    .resize(150, 150, { fit: 'cover', position: 'center' })
                    .jpeg({ quality: 80 })
                    .toBuffer();
                
                // Generate medium size (500x500)
                const mediumBuffer = await sharp(file.buffer)
                    .resize(500, 500, { fit: 'inside', withoutEnlargement: true })
                    .jpeg({ quality: 85 })
                    .toBuffer();
                
                // Get image metadata
                const metadata = await sharp(file.buffer).metadata();
                
                // Upload all versions to Azure
                const [originalUrl, thumbnailUrl, mediumUrl] = await Promise.all([
                    azureStorage.uploadFile(file.buffer, originalFileName, file.mimetype),
                    azureStorage.uploadFile(thumbnailBuffer, thumbnailFileName, 'image/jpeg'),
                    azureStorage.uploadFile(mediumBuffer, mediumFileName, 'image/jpeg')
                ]);
                
                return {
                    type: 'image',
                    url: originalUrl,
                    thumbnail: thumbnailUrl,
                    medium: mediumUrl,
                    filename: originalFileName,
                    dimensions: {
                        width: metadata.width,
                        height: metadata.height
                    },
                    size: file.size
                };
            } else if (isVideo) {
                // For now, just upload video as-is
                // In production, you might want to process videos with ffmpeg
                const videoFileName = azureStorage.generateUniqueFileName(file.originalname);
                
                const videoUrl = await azureStorage.uploadFile(file.buffer, videoFileName, file.mimetype);
                
                return {
                    type: 'video',
                    url: videoUrl,
                    filename: videoFileName,
                    size: file.size
                };
            }
        }));

        req.processedMedia = processedFiles.filter(Boolean);
        next();
    } catch (error) {
        console.error('Media processing error:', error);
        res.status(500).json({ 
            error: 'File upload failed',
            details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

module.exports = {
    upload: upload.array('media', 4),
    processAndUploadMedia,
    azureStorage,
    
    // Legacy compatibility
    uploadMultiple: (fieldName, maxCount) => [
        upload.array(fieldName, maxCount),
        processAndUploadMedia
    ]
};
