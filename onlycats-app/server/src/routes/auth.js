const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

// Google OAuth2 client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper function to verify Google token
async function verifyGoogleToken(idToken) {
    try {
        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        
        return ticket.getPayload();
    } catch (error) {
        throw new Error('Invalid Google token');
    }
}

// Register new user
router.post('/register', [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('username').isLength({ min: 3 }).trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password, username } = req.body;

        // Check if user exists
        let user = await User.findOne({ $or: [{ email }, { username }] });
        if (user) {
            return res.status(400).json({ message: user.email === email ? 'Email already exists' : 'Username already exists' });
        }

        // Create new user
        user = new User({
            email,
            password,
            username
        });

        await user.save();

        // Generate token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            message: 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Login user
router.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').exists()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            message: 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});




// Google Sign Up
router.post('/google/register', async (req, res) => {
    try {
        const { googleId, email, name, firstName, lastName, imageUrl, idToken } = req.body;
        
        // Verify the Google token
        const payload = await verifyGoogleToken(idToken);
        
        if (payload.sub !== googleId || payload.email !== email) {
            return res.status(400).json({ message: 'Invalid Google token data' });
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({ \$or\: [{ email }, { googleId }] });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email or Google account' });
        }
        
        // Create new user
        const newUser = new User({
            email,
            username: firstName.toLowerCase() + Math.random().toString(36).substr(2, 5),
            firstName,
            lastName,
            googleId,
            profileImage: imageUrl,
            isEmailVerified: true,
            authProvider: 'google'
        });
        
        await newUser.save();
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: newUser._id,
                email: newUser.email,
                username: newUser.username
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        const userResponse = {
            id: newUser._id,
            email: newUser.email,
            username: newUser.username,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            profileImage: newUser.profileImage,
            createdAt: newUser.createdAt
        };
        
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('Google registration error:', error);
        res.status(500).json({ message: 'Registration failed', error: error.message });
    }
});

// Google Sign In
router.post('/google/login', async (req, res) => {
    try {
        const { googleId, email, idToken } = req.body;
        
        // Verify the Google token
        const payload = await verifyGoogleToken(idToken);
        
        if (payload.sub !== googleId || payload.email !== email) {
            return res.status(400).json({ message: 'Invalid Google token data' });
        }
        
        // Find user by Google ID or email
        const user = await User.findOne({ \$or\: [{ googleId }, { email }] });
        
        if (!user) {
            return res.status(404).json({ message: 'User not found. Please register first.' });
        }
        
        // Update Google ID if not set
        if (!user.googleId) {
            user.googleId = googleId;
            user.authProvider = 'google';
            await user.save();
        }
        
        // Update last login
        user.lastLogin = new Date();
        await user.save();
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user._id,
                email: user.email,
                username: user.username
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        const userResponse = {
            id: user._id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            profileImage: user.profileImage,
            lastLogin: user.lastLogin
        };
        
        res.status(200).json({
            message: 'Login successful',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({ message: 'Login failed', error: error.message });
    }
});

module.exports = router;
