const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const { uploadMultiple } = require('../middleware/upload');

// @route   GET /api/posts
router.get('/', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('pet');  // Populate pet information instead of author
            
        res.json({
            posts,
            page,
            limit,
            hasMore: posts.length === limit
        });
    } catch (err) {
        console.error('Post fetch error:', err);
        res.status(500).json({ 
            message: 'Server Error',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// @route   POST /api/posts
router.post('/', auth, uploadMultiple('media', 4), async (req, res) => {
    try {
        const postData = {
            pet: req.body.pet,
            content: req.body.content,
            media: []
        };

        // Process uploaded media
        if (req.processedMedia && req.processedMedia.length > 0) {
            postData.media = req.processedMedia.map(media => {
                if (media.type === 'image') {
                    return {
                        url: `/uploads/${media.medium}`,
                        thumbnail: `/uploads/${media.thumbnail}`,
                        type: 'image',
                        dimensions: media.dimensions
                    };
                } else if (media.type === 'video') {
                    return {
                        url: `/uploads/${media.video}`,
                        thumbnail: `/uploads/${media.thumbnail}`,
                        preview: `/uploads/${media.preview}`,
                        type: 'video',
                        duration: media.duration,
                        dimensions: media.dimensions
                    };
                }
            });
        }

        const newPost = new Post(postData);
        const post = await newPost.save();
        await post.populate('pet');
        res.json(post);
    } catch (err) {
        console.error('Post creation error:', err);
        res.status(500).json({ 
            message: 'Server Error',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

module.exports = router;
