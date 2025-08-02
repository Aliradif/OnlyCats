const AWS = require('aws-sdk');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Configure AWS SDK
AWS.config.update({
    region: process.env.AWS_REGION || 'us-east-1'
});

const s3 = new AWS.S3();

// Configure multer for memory storage (we'll upload directly to S3)
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
    // Accept images and videos
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else if (file.mimetype.startsWith('video/')) {
        // Accept common video formats
        if (file.originalname.match(/\.(mp4|webm|mov|avi)$/)) {
            cb(null, true);
        } else {
            cb(new Error('Unsupported video format. Please use MP4, WebM, MOV, or AVI.'), false);
        }
    } else {
        cb(new Error('Only image and video files are allowed!'), false);
    }
};

// Create multer upload instance
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: process.env.MAX_FILE_SIZE || 10 * 1024 * 1024, // 10MB max file size
    }
});

// AWS S3 upload function
const uploadToS3 = async (buffer, filename, contentType, folder = 'uploads') => {
    const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: `${folder}/${filename}`,
        Body: buffer,
        ContentType: contentType,
        ACL: 'public-read',
        CacheControl: 'max-age=31536000' // 1 year cache
    };

    try {
        const result = await s3.upload(params).promise();
        return result.Location;
    } catch (error) {
        console.error('S3 upload error:', error);
        throw new Error('Failed to upload file to S3');
    }
};

// Generate unique filename
const generateFilename = (originalname, suffix = '') => {
    const uuid = uuidv4();
    const ext = path.extname(originalname);
    const timestamp = Date.now();
    return `${timestamp}-${uuid}${suffix}${ext}`;
};

// Process and upload image to S3
const processImageToS3 = async (file) => {
    const image = sharp(file.buffer);
    const metadata = await image.metadata();
    
    const sizes = {
        thumbnail: { width: 150, height: 150 },
        medium: { width: 500, height: 500 },
        large: { width: 1024, height: 1024 }
    };

    const results = {
        type: 'image',
        original: generateFilename(file.originalname),
        dimensions: {
            width: metadata.width,
            height: metadata.height
        }
    };

    // Upload original
    const originalUrl = await uploadToS3(
        file.buffer,
        results.original,
        file.mimetype,
        'images/original'
    );

    results.originalUrl = originalUrl;

    // Process and upload different sizes
    for (const [size, dimensions] of Object.entries(sizes)) {
        const processedBuffer = await image
            .clone()
            .resize(dimensions.width, dimensions.height, {
                fit: 'cover',
                position: 'center'
            })
            .jpeg({ quality: 80 })
            .toBuffer();

        const filename = generateFilename(file.originalname, `_${size}`);
        const url = await uploadToS3(
            processedBuffer,
            filename,
            'image/jpeg',
            `images/${size}`
        );

        results[size] = filename;
        results[`${size}Url`] = url;
    }

    return results;
};

// Process and upload video to S3
const processVideoToS3 = async (file) => {
    // For now, we'll just upload the original video
    // In a production environment, you might want to use AWS MediaConvert
    // for video processing and thumbnail generation
    
    const filename = generateFilename(file.originalname);
    const url = await uploadToS3(
        file.buffer,
        filename,
        file.mimetype,
        'videos'
    );

    // Generate a simple thumbnail (you'd want to use ffmpeg or AWS MediaConvert in production)
    const thumbnailFilename = generateFilename(file.originalname, '_thumbnail');
    
    return {
        type: 'video',
        original: filename,
        originalUrl: url,
        thumbnail: thumbnailFilename,
        thumbnailUrl: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/videos/thumbnails/${thumbnailFilename}`,
        duration: null, // Would be extracted using ffmpeg
        dimensions: {
            width: null,
            height: null
        }
    };
};

// Main processing middleware
const processAndUploadToS3 = async (req, res, next) => {
    if (!req.file && (!req.files || req.files.length === 0)) {
        return next();
    }

    try {
        if (req.file) {
            // Single file upload
            const isVideo = req.file.mimetype.startsWith('video/');
            
            if (isVideo) {
                req.processedMedia = await processVideoToS3(req.file);
            } else {
                req.processedMedia = await processImageToS3(req.file);
            }
        } else if (req.files) {
            // Multiple file upload
            req.processedMedia = await Promise.all(
                req.files.map(async (file) => {
                    const isVideo = file.mimetype.startsWith('video/');
                    
                    if (isVideo) {
                        return await processVideoToS3(file);
                    } else {
                        return await processImageToS3(file);
                    }
                })
            );
        }

        next();
    } catch (error) {
        console.error('Media processing error:', error);
        next(error);
    }
};

// Delete file from S3
const deleteFromS3 = async (filename, folder = 'uploads') => {
    const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: `${folder}/${filename}`
    };

    try {
        await s3.deleteObject(params).promise();
        return true;
    } catch (error) {
        console.error('S3 delete error:', error);
        return false;
    }
};

// Get signed URL for private files
const getSignedUrl = (filename, folder = 'uploads', expires = 3600) => {
    const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: `${folder}/${filename}`,
        Expires: expires
    };

    return s3.getSignedUrl('getObject', params);
};

// Export configured middleware
module.exports = {
    upload,
    processAndUploadToS3,
    uploadToS3,
    deleteFromS3,
    getSignedUrl,
    uploadSingle: (fieldName) => [
        upload.single(fieldName),
        processAndUploadToS3
    ],
    uploadMultiple: (fieldName, maxCount) => [
        upload.array(fieldName, maxCount),
        processAndUploadToS3
    ]
};