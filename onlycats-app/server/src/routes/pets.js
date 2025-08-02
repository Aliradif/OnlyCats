const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Pet = require('../models/Pet');
const { uploadSingle, uploadMultiple } = require('../middleware/upload');

// @route   GET /api/pets
router.get('/', auth, async (req, res) => {
    try {
        const pets = await Pet.find().populate('owner', 'email');
        res.json(pets);
    } catch (err) {
        console.error('Pet profile error:', err);
        res.status(500).json({ 
            message: 'Server Error',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// @route   POST /api/pets
router.post('/', auth, uploadSingle('avatar'), async (req, res) => {
    try {
        const petData = {
            ...req.body,
            owner: req.user.id
        };

        // Add avatar if uploaded
        if (req.processedImages) {
            petData.avatar = `/uploads/${req.processedImages.medium}`;
            petData.avatarThumbnail = `/uploads/${req.processedImages.thumbnail}`;
        }

        const newPet = new Pet(petData);
        const pet = await newPet.save();
        res.json(pet);
    } catch (err) {
        console.error('Pet creation error:', err);
        res.status(500).json({ 
            message: 'Server Error',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// @route   POST /api/pets/:id/photos
router.post('/:id/photos', auth, uploadMultiple('photos', 5), async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);
        
        if (!pet) {
            return res.status(404).json({ message: 'Pet not found' });
        }

        // Verify ownership
        if (pet.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Add new photos
        const newPhotos = req.processedImages.map(image => ({
            url: `/uploads/${image.medium}`,
            thumbnail: `/uploads/${image.thumbnail}`,
            createdAt: new Date()
        }));

        pet.photos.push(...newPhotos);
        await pet.save();

        res.json(pet);
    } catch (err) {
        console.error('Photo upload error:', err);
        res.status(500).json({ 
            message: 'Server Error',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

module.exports = router;
