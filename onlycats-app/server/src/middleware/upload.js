const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const ffmpeg = require('fluent-ffmpeg');
const { promisify } = require('util');

// Configure storage
const storage = multer.diskStorage({
    destination: async function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../../uploads');
        const year = new Date().getFullYear();
        const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
        const mediaType = file.mimetype.startsWith('image/') ? 'images' : 'videos';
        const targetDir = path.join(uploadDir, mediaType, year.toString(), month);

        try {
            // Create directories if they don't exist
            await fs.mkdir(targetDir, { recursive: true });
            cb(null, targetDir);
        } catch (error) {
            cb(error);
        }
    },
    filename: function (req, file, cb) {
        // Generate unique filename with timestamp and random string
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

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
        fileSize: 5 * 1024 * 1024, // 5MB max file size
    }
});

// Media processing middleware
const processMedia = async (req, res, next) => {
    if (!req.file) return next();

    try {
        const isVideo = req.file.mimetype.startsWith('video/');
        const mediaInfo = {
            type: isVideo ? 'video' : 'image',
            original: path.basename(req.file.path)
        };

        if (isVideo) {
            // Process video
            const thumbnailPath = req.file.path.replace(/\.[^/.]+$/, '_thumbnail.jpg');
            const previewPath = req.file.path.replace(/\.[^/.]+$/, '_preview.mp4');
            
            // Generate thumbnail from video
            await new Promise((resolve, reject) => {
                ffmpeg(req.file.path)
                    .screenshots({
                        timestamps: ['00:00:01'],
                        filename: path.basename(thumbnailPath),
                        folder: path.dirname(thumbnailPath),
                        size: '500x?'
                    })
                    .on('end', resolve)
                    .on('error', reject);
            });

            // Create preview (first 5 seconds, reduced quality)
            await new Promise((resolve, reject) => {
                ffmpeg(req.file.path)
                    .setDuration(5)
                    .size('500x?')
                    .outputOptions([
                        '-movflags faststart',
                        '-pix_fmt yuv420p',
                        '-vf scale=trunc(iw/2)*2:trunc(ih/2)*2' // Ensure dimensions are even
                    ])
                    .save(previewPath)
                    .on('end', resolve)
                    .on('error', reject);
            });

            mediaInfo.thumbnail = path.basename(thumbnailPath);
            mediaInfo.preview = path.basename(previewPath);
            
            // Get video duration and dimensions
            const metadata = await new Promise((resolve, reject) => {
                ffmpeg.ffprobe(req.file.path, (err, metadata) => {
                    if (err) reject(err);
                    else resolve(metadata);
                });
            });

            mediaInfo.duration = metadata.format.duration;
            mediaInfo.dimensions = {
                width: metadata.streams[0].width,
                height: metadata.streams[0].height
            };
        } else {
            // Process image
            const image = sharp(req.file.path);
            const metadata = await image.metadata();

            const sizes = {
                thumbnail: { width: 150, height: 150 },
                medium: { width: 500, height: 500 },
                large: { width: 1024, height: 1024 }
            };

            for (const [size, dimensions] of Object.entries(sizes)) {
                const targetPath = req.file.path.replace(/\.[^/.]+$/, `_${size}$&`);
                
                await image
                    .clone()
                    .resize(dimensions.width, dimensions.height, {
                        fit: 'cover',
                        position: 'center'
                    })
                    .withMetadata()
                    .jpeg({ quality: 80 })
                    .toFile(targetPath);

                mediaInfo[size] = path.basename(targetPath);
            }

            mediaInfo.dimensions = {
                width: metadata.width,
                height: metadata.height
            };
        }

        // Add processed media info to request
        req.processedMedia = mediaInfo;
        next();
    } catch (error) {
        // Clean up on error
        if (req.file) {
            await fs.unlink(req.file.path).catch(console.error);
            // Clean up any generated files
            const directory = path.dirname(req.file.path);
            const filename = path.basename(req.file.path, path.extname(req.file.path));
            await fs.readdir(directory)
                .then(files => files.filter(f => f.startsWith(filename)))
                .then(files => Promise.all(
                    files.map(f => fs.unlink(path.join(directory, f)).catch(console.error))
                ))
                .catch(console.error);
        }
        next(error);
    }
};

// Export configured middleware
module.exports = {
    upload,
    processMedia,
    uploadSingle: (fieldName) => [
        upload.single(fieldName),
        processMedia
    ],
    uploadMultiple: (fieldName, maxCount) => [
        upload.array(fieldName, maxCount),
        async (req, res, next) => {
            if (!req.files || req.files.length === 0) return next();

            try {
                const processedFiles = await Promise.all(req.files.map(async (file) => {
                    const fakeReq = { file };
                    let fakeRes = {};
                    let processedMedia = null;

                    await new Promise((resolve) => {
                        processMedia(fakeReq, fakeRes, () => {
                            processedMedia = fakeReq.processedMedia;
                            resolve();
                        });
                    });

                    return processedMedia;
                }));

                req.processedMedia = processedFiles;
                next();
            } catch (error) {
                // Clean up on error
                await Promise.all(req.files.map(async file => {
                    const directory = path.dirname(file.path);
                    const filename = path.basename(file.path, path.extname(file.path));
                    await fs.readdir(directory)
                        .then(files => files.filter(f => f.startsWith(filename)))
                        .then(files => Promise.all(
                            files.map(f => fs.unlink(path.join(directory, f)).catch(console.error))
                        ))
                        .catch(console.error);
                }));
                next(error);
            }
        }
    ]
};
