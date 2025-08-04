const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Follow a user
router.post('/follow/:userId', auth, async (req, res) => {
    try {
        const userToFollow = req.params.userId;
        const currentUser = req.user.userId;

        if (userToFollow === currentUser) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }

        const user = await User.findById(currentUser);
        const targetUser = await User.findById(userToFollow);

        if (!targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if already following
        if (user.following.includes(userToFollow)) {
            return res.status(400).json({ message: 'Already following this user' });
        }

        // Add to following list
        user.following.push(userToFollow);
        await user.save();

        // Add to target user's followers
        targetUser.followers = targetUser.followers || [];
        targetUser.followers.push(currentUser);
        await targetUser.save();

        res.json({ message: 'Successfully followed user', following: true });
    } catch (error) {
        console.error('Follow error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Unfollow a user
router.post('/unfollow/:userId', auth, async (req, res) => {
    try {
        const userToUnfollow = req.params.userId;
        const currentUser = req.user.userId;

        const user = await User.findById(currentUser);
        const targetUser = await User.findById(userToUnfollow);

        if (!targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Remove from following list
        user.following = user.following.filter(id => id.toString() !== userToUnfollow);
        await user.save();

        // Remove from target user's followers
        targetUser.followers = (targetUser.followers || []).filter(id => id.toString() !== currentUser);
        await targetUser.save();

        res.json({ message: 'Successfully unfollowed user', following: false });
    } catch (error) {
        console.error('Unfollow error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get follow status
router.get('/status/:userId', auth, async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUser = req.user.userId;

        const user = await User.findById(currentUser);
        const isFollowing = user.following.includes(targetUserId);

        res.json({ following: isFollowing });
    } catch (error) {
        console.error('Follow status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get followers
router.get('/followers/:userId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('followers', 'username avatar')
            .select('followers');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.followers || []);
    } catch (error) {
        console.error('Get followers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get following
router.get('/following/:userId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('following', 'username avatar')
            .select('following');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.following || []);
    } catch (error) {
        console.error('Get following error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
