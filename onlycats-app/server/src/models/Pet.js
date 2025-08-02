const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Pet must have an owner']
    },
    name: {
        type: String,
        required: [true, 'Pet name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [30, 'Name cannot exceed 30 characters']
    },
    type: {
        type: String,
        required: [true, 'Pet type is required'],
        enum: {
            values: ['cat', 'dog', 'bird', 'rabbit', 'hamster', 'other'],
            message: '{VALUE} is not a valid pet type'
        },
        default: 'cat'
    },
    breed: {
        type: String,
        trim: true,
        maxlength: [50, 'Breed name cannot exceed 50 characters']
    },
    age: {
        type: Number,
        min: [0, 'Age cannot be negative'],
        max: [30, 'Age cannot exceed 30 years']
    },
    bio: {
        type: String,
        maxlength: [1000, 'Bio cannot exceed 1000 characters']
    },
    photos: [{
        url: String,
        caption: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    avatar: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: {
            values: ['single', 'taken', 'complicated', 'looking'],
            message: '{VALUE} is not a valid status'
        },
        default: 'single'
    },
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    interests: [{
        type: String,
        enum: ['playing', 'sleeping', 'eating', 'cuddles', 'outdoors', 'toys']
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

// Update timestamp before saving
petSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// When a pet is removed, clean up related posts
petSchema.pre('remove', async function(next) {
    await this.model('Post').deleteMany({ pet: this._id });
    next();
});

// Add virtual for pet's age in human years
petSchema.virtual('humanAge').get(function() {
    if (!this.age) return null;
    // Basic calculation: cat years to human years
    if (this.type === 'cat') {
        if (this.age === 1) return 15;
        if (this.age === 2) return 24;
        return 24 + (this.age - 2) * 4;
    }
    return this.age;
});

// Method to check if pet can follow another pet
petSchema.methods.canFollow = function(otherPet) {
    return this._id.toString() !== otherPet._id.toString();
};

// Method to get pet's popular posts
petSchema.methods.getPopularPosts = async function(limit = 5) {
    return await this.model('Post')
        .find({ pet: this._id })
        .sort({ 'likes.length': -1 })
        .limit(limit);
};

module.exports = mongoose.model('Pet', petSchema);
