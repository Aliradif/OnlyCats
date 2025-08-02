const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: [true, 'Comment content is required'],
        trim: true,
        maxlength: [500, 'Comment cannot exceed 500 characters']
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

const postSchema = new mongoose.Schema({
    pet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pet',
        required: [true, 'Post must be associated with a pet']
    },
    content: {
        type: String,
        required: [true, 'Post content is required'],
        trim: true,
        maxlength: [2000, 'Post content cannot exceed 2000 characters']
    },
    media: [{
        url: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['image', 'video'],
            required: true
        },
        thumbnail: String,  // Thumbnail path for videos
        preview: String,    // Preview video path for videos
        duration: Number,   // Video duration in seconds
        dimensions: {
            width: Number,
            height: Number
        },
        caption: String
    }],
    tags: [{
        type: String,
        trim: true
    }],
    likes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    comments: [commentSchema],
    status: {
        type: String,
        enum: ['active', 'archived', 'reported'],
        default: 'active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamps before saving
postSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Middleware to populate pet details when finding posts
postSchema.pre(/^find/, function(next) {
    this.populate({
        path: 'pet',
        select: 'name avatar type'
    });
    next();
});

// Virtual for like count
postSchema.virtual('likeCount').get(function() {
    return this.likes.length;
});

// Virtual for comment count
postSchema.virtual('commentCount').get(function() {
    return this.comments.length;
});

// Method to check if a user has liked the post
postSchema.methods.isLikedBy = function(userId) {
    return this.likes.some(like => like.user.toString() === userId.toString());
};

// Method to like/unlike a post
postSchema.methods.toggleLike = async function(userId) {
    const liked = this.isLikedBy(userId);
    if (liked) {
        this.likes = this.likes.filter(like => like.user.toString() !== userId.toString());
    } else {
        this.likes.push({ user: userId });
    }
    await this.save();
    return !liked;
};

// Ensure virtuals are included when converting to JSON
postSchema.set('toJSON', { virtuals: true });
postSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Post', postSchema);
