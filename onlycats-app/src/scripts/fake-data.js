// Fake user data for testing
const fakeUsers = [
    {
        id: 'fake_1',
        username: 'whiskersthekitten',
        email: 'whiskers@onlycats.com',
        avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop&crop=face',
        bio: 'Professional nap taker and sunbeam enthusiast. I love fish treats and chin scratches! 🐱',
        petName: 'Whiskers',
        petType: 'cat',
        breed: 'Persian',
        age: 3,
        status: 'single',
        followers: 156,
        following: 89,
        posts: [
            {
                id: 'post_1',
                content: 'Found the perfect sunny spot today! ☀️ Nothing beats a good afternoon nap.',
                image: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
                likes: 24,
                comments: [
                    { author: 'Luna', content: 'So jealous! My humans moved my favorite spot 😿' },
                    { author: 'Tiger', content: 'Looks super cozy! 🌞' }
                ]
            },
            {
                id: 'post_2',
                content: 'Treated myself to some fancy tuna today. Living my best life! 🐟',
                image: 'https://images.unsplash.com/photo-1571566882372-1598d88abd90?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
                likes: 31,
                comments: [
                    { author: 'Shadow', content: 'Tuna is life! 🐟❤️' }
                ]
            }
        ]
    },
    {
        id: 'fake_2',
        username: 'lunamooncat',
        email: 'luna@onlycats.com',
        avatar: 'https://images.unsplash.com/photo-1472491235688-bdc81a63246e?w=400&h=400&fit=crop&crop=face',
        bio: 'Midnight explorer and treat connoisseur. Always ready for cuddles and adventures! 🌙',
        petName: 'Luna',
        petType: 'cat',
        breed: 'British Shorthair',
        age: 2,
        status: 'looking',
        followers: 203,
        following: 127,
        posts: [
            {
                id: 'post_3',
                content: 'Late night patrol complete! The house is secure from imaginary threats. 🌙',
                image: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
                likes: 18,
                comments: [
                    { author: 'Whiskers', content: 'Such a brave guardian! 🛡️' }
                ]
            }
        ]
    },
    {
        id: 'fake_3',
        username: 'tigerstripez',
        email: 'tiger@onlycats.com',
        avatar: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400&h=400&fit=crop&crop=face',
        bio: 'Orange tabby with endless energy! Love laser pointers and cardboard boxes. 🧡',
        petName: 'Tiger',
        petType: 'cat',
        breed: 'Orange Tabby',
        age: 4,
        status: 'complicated',
        followers: 88,
        following: 156,
        posts: [
            {
                id: 'post_4',
                content: 'Chased this mysterious red dot for 20 minutes. Still haven\'t caught it! 🔴',
                image: 'https://images.unsplash.com/photo-1561948955-570b270e7c36?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
                likes: 15,
                comments: [
                    { author: 'Luna', content: 'Those dots are tricky!' },
                    { author: 'Whiskers', content: 'I gave up chasing those ages ago 😹' }
                ]
            }
        ]
    },
    {
        id: 'fake_4',
        username: 'shadowtheblack',
        email: 'shadow@onlycats.com',
        avatar: 'https://images.unsplash.com/photo-1570018144715-43110363d70a?w=400&h=400&fit=crop&crop=face',
        bio: 'Sleek black cat with mysterious vibes. I see everything from the shadows... 🖤',
        petName: 'Shadow',
        petType: 'cat',
        breed: 'Bombay',
        age: 5,
        status: 'taken',
        followers: 245,
        following: 98,
        posts: [
            {
                id: 'post_5',
                content: 'Observing the humans from my secret hiding spot under the couch. 👀',
                image: 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
                likes: 27,
                comments: [
                    { author: 'Tiger', content: 'Master of stealth! 🥷' }
                ]
            }
        ]
    },
    {
        id: 'fake_5',
        username: 'mittensfluffball',
        email: 'mittens@onlycats.com',
        avatar: 'https://images.unsplash.com/photo-1513245543132-31f507417b26?w=400&h=400&fit=crop&crop=face',
        bio: 'The fluffiest cat you\'ll ever meet! I shed love everywhere I go. 💕',
        petName: 'Mittens',
        petType: 'cat',
        breed: 'Maine Coon',
        age: 6,
        status: 'single',
        followers: 134,
        following: 201,
        posts: [
            {
                id: 'post_6',
                content: 'Just got groomed and feeling fabulous! My fluff is at maximum level. ✨',
                image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
                likes: 42,
                comments: [
                    { author: 'Luna', content: 'So fluffy! 😍' },
                    { author: 'Shadow', content: 'Looking good!' }
                ]
            }
        ]
    },
    {
        id: 'fake_6',
        username: 'felixtheadventurer',
        email: 'felix@onlycats.com',
        avatar: 'https://images.unsplash.com/photo-1560807707-8cc77767d783?w=400&h=400&fit=crop&crop=face',
        bio: 'Adventure seeker and window watcher. Every day is a new expedition! 🗺️',
        petName: 'Felix',
        petType: 'cat',
        breed: 'Russian Blue',
        age: 3,
        status: 'looking',
        followers: 167,
        following: 143,
        posts: [
            {
                id: 'post_7',
                content: 'Discovered a new cardboard fortress today! Ready to defend my territory. 🏰',
                image: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=600&h=400&fit=crop',
                timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000),
                likes: 19,
                comments: [
                    { author: 'Tiger', content: 'Epic castle! 🏰' }
                ]
            }
        ]
    }
];

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = fakeUsers;
}

// Make available globally for browser use
if (typeof window !== 'undefined') {
    window.fakeUsers = fakeUsers;
}
