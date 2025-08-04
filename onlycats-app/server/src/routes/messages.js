const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const User = require('../models/User');

// Send a message
router.post('/send', auth, async (req, res) => {
    try {
        const { recipient, content } = req.body;
        const sender = req.user.userId;

        if (!recipient || !content) {
            return res.status(400).json({ message: 'Recipient and content are required' });
        }

        if (recipient === sender) {
            return res.status(400).json({ message: 'You cannot send a message to yourself' });
        }

        // Check if recipient exists
        const recipientUser = await User.findById(recipient);
        if (!recipientUser) {
            return res.status(404).json({ message: 'Recipient not found' });
        }

        const message = new Message({
            sender,
            recipient,
            content: content.trim()
        });

        await message.save();

        const populatedMessage = await Message.findById(message._id)
            .populate('sender', 'username avatar')
            .populate('recipient', 'username avatar');

        res.status(201).json(populatedMessage);
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get conversation with a user
router.get('/conversation/:userId', auth, async (req, res) => {
    try {
        const otherUser = req.params.userId;
        const currentUser = req.user.userId;

        const messages = await Message.find({
            $or: [
                { sender: currentUser, recipient: otherUser },
                { sender: otherUser, recipient: currentUser }
            ]
        })
        .populate('sender', 'username avatar')
        .populate('recipient', 'username avatar')
        .sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        console.error('Get conversation error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all conversations for current user
router.get('/conversations', auth, async (req, res) => {
    try {
        const currentUser = req.user.userId;

        // Get unique conversation partners
        const conversations = await Message.aggregate([
            {
                $match: {
                    $or: [
                        { sender: currentUser },
                        { recipient: currentUser }
                    ]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ['$sender', currentUser] },
                            '$recipient',
                            '$sender'
                        ]
                    },
                    lastMessage: { $first: '$$ROOT' },
                    unreadCount: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$recipient', currentUser] },
                                        { $eq: ['$isRead', false] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            {
                $unwind: '$user'
            },
            {
                $project: {
                    user: {
                        _id: '$user._id',
                        username: '$user.username',
                        avatar: '$user.avatar'
                    },
                    lastMessage: '$lastMessage',
                    unreadCount: '$unreadCount'
                }
            },
            {
                $sort: { 'lastMessage.createdAt': -1 }
            }
        ]);

        res.json(conversations);
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Mark messages as read
router.put('/read/:userId', auth, async (req, res) => {
    try {
        const otherUser = req.params.userId;
        const currentUser = req.user.userId;

        await Message.updateMany(
            {
                sender: otherUser,
                recipient: currentUser,
                isRead: false
            },
            { isRead: true }
        );

        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a message
router.delete('/:messageId', auth, async (req, res) => {
    try {
        const messageId = req.params.messageId;
        const currentUser = req.user.userId;

        const message = await Message.findOne({
            _id: messageId,
            sender: currentUser
        });

        if (!message) {
            return res.status(404).json({ message: 'Message not found or you are not authorized to delete it' });
        }

        await Message.findByIdAndDelete(messageId);
        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        console.error('Delete message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
