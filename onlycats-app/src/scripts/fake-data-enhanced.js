// Fake Data for OnlyCats Application
// This file contains sample profiles, posts, and content for demonstration

// Fake User Profiles
window.fakeProfiles = [
    {
        id: 1,
        username: "whiskers_the_great",
        petName: "Whiskers",
        email: "whiskers@onlycats.com",
        age: 3,
        type: "cat",
        breed: "Persian",
        status: "single",
        bio: "Professional napper and treat connoisseur. I enjoy long walks in the garden and judging humans from high places. Looking for someone who appreciates the finer things in life... like premium tuna.",
        avatar: "🐱",
        followers: 1247,
        following: 892,
        posts: 156,
        verified: true,
        joinDate: "2023-01-15",
        location: "San Francisco, CA",
        favoriteThings: ["Catnip", "Sunny windows", "Cardboard boxes"],
        achievements: ["Most Photogenic Cat 2023", "Treat Hunter Expert", "Master of Stealth"]
    },
    {
        id: 2,
        username: "luna_moonbeam",
        petName: "Luna",
        email: "luna@onlycats.com",
        age: 2,
        type: "cat",
        breed: "Maine Coon",
        status: "taken",
        bio: "Midnight explorer and master of mischief. I specialize in knocking things off tables and creating modern art with my food bowl. Currently in a committed relationship with my favorite mouse toy.",
        avatar: "🌙",
        followers: 2156,
        following: 1543,
        posts: 203,
        verified: true,
        joinDate: "2023-03-22",
        location: "New York, NY",
        favoriteThings: ["Midnight zoomies", "Feather toys", "Hiding under beds"],
        achievements: ["Night Owl Champion", "Toy Destroyer Pro", "Stealth Mode Master"]
    },
    {
        id: 3,
        username: "tiger_stripes",
        petName: "Tiger",
        email: "tiger@onlycats.com",
        age: 5,
        type: "cat",
        breed: "Tabby",
        status: "complicated",
        bio: "Wisdom comes with age, and I have plenty of both. I enjoy philosophical discussions about the meaning of kibble and the art of perfect loaf positioning. Relationship status: It's complicated with the neighbor's cat.",
        avatar: "🐯",
        followers: 892,
        following: 654,
        posts: 89,
        verified: false,
        joinDate: "2022-08-10",
        location: "Los Angeles, CA",
        favoriteThings: ["Philosophical pondering", "Sunbathing", "Bird watching"],
        achievements: ["Zen Master", "Loaf Position Expert", "Wisdom Keeper"]
    },
    {
        id: 4,
        username: "shadow_ninja",
        petName: "Shadow",
        email: "shadow@onlycats.com",
        age: 1,
        type: "cat",
        breed: "Black Cat",
        status: "looking",
        bio: "Young, fast, and mysterious! I can appear and disappear like magic (especially when it's bath time). Currently perfecting my ninja skills and looking for adventure partners.",
        avatar: "🖤",
        followers: 543,
        following: 398,
        posts: 72,
        verified: false,
        joinDate: "2023-11-05",
        location: "Seattle, WA",
        favoriteThings: ["Hiding in shadows", "Surprise attacks", "Black cat magic"],
        achievements: ["Stealth Rookie", "Magic Disappearing Act", "Speed Demon"]
    },
    {
        id: 5,
        username: "princess_fluffy",
        petName: "Princess Fluffy",
        email: "princess@onlycats.com",
        age: 4,
        type: "cat",
        breed: "Ragdoll",
        status: "single",
        bio: "Royalty requires proper treatment! I demand the finest cushions, gourmet meals, and daily admiration. My subjects (humans) are well-trained in the art of serving their queen.",
        avatar: "👑",
        followers: 3421,
        following: 234,
        posts: 189,
        verified: true,
        joinDate: "2022-12-01",
        location: "Miami, FL",
        favoriteThings: ["Luxury beds", "Gourmet food", "Being pampered"],
        achievements: ["Diva Status Achieved", "Luxury Lifestyle Expert", "Human Trainer Pro"]
    },
    {
        id: 6,
        username: "mittens_explorer",
        petName: "Mittens",
        email: "mittens@onlycats.com",
        age: 6,
        type: "cat",
        breed: "Siamese",
        status: "taken",
        bio: "Adventure is out there! When I'm not exploring every corner of the house, I'm planning my next great expedition to the basement or the forbidden upstairs closet.",
        avatar: "🧤",
        followers: 1876,
        following: 2341,
        posts: 267,
        verified: false,
        joinDate: "2022-05-18",
        location: "Denver, CO",
        favoriteThings: ["Exploring", "High places", "Adventure"],
        achievements: ["Explorer Extraordinaire", "Curiosity Champion", "Adventure Seeker"]
    }
];

// Fake Posts with Rich Content
window.fakePosts = [
    {
        id: 1,
        authorId: 1,
        author: "Whiskers",
        authorType: "cat",
        username: "whiskers_the_great",
        content: "Found the perfect sunny spot today! ☀️ Nothing beats a good afternoon nap in a warm patch of sunlight. This is what peak relaxation looks like. #SunbathingLife #PerfectSpot #CatLife",
        media: {
            type: 'image',
            src: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=600&h=400&fit=crop',
            caption: 'My perfect sunny spot'
        },
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        likes: 247,
        liked: false,
        comments: [
            { 
                id: 1, 
                author: 'Luna', 
                authorId: 2,
                content: 'So jealous! My humans moved my favorite spot 😿',
                timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000)
            },
            { 
                id: 2, 
                author: 'Tiger', 
                authorId: 3,
                content: 'Looks super cozy! The perfect nap setup 🌞',
                timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000)
            }
        ],
        tags: ["sunbathing", "nap", "relaxation"],
        location: "Living Room Window"
    },
    {
        id: 2,
        authorId: 2,
        author: "Luna",
        authorType: "cat",
        username: "luna_moonbeam",
        content: "Midnight hunting expedition successful! 🌙 Found three dust bunnies under the couch and one mysterious sock. The humans will never know what hit them. #MidnightMission #HuntingSuccess #NightOwl",
        media: {
            type: 'image',
            src: 'https://images.unsplash.com/photo-1571566882372-1598d88abd90?w=600&h=400&fit=crop',
            caption: 'Evidence of my hunting prowess'
        },
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        likes: 189,
        liked: false,
        comments: [
            { 
                id: 3, 
                author: 'Shadow', 
                authorId: 4,
                content: 'You are so brave! I hide from dust bunnies 🙈',
                timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000)
            },
            { 
                id: 4, 
                author: 'Mittens', 
                authorId: 6,
                content: 'Teach me your hunting techniques, master! 🏹',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
            }
        ],
        tags: ["hunting", "midnight", "adventure"],
        location: "Under the Couch"
    },
    {
        id: 3,
        authorId: 3,
        author: "Tiger",
        authorType: "cat",
        username: "tiger_stripes",
        content: "Treated myself to some fancy tuna today. Sometimes you have to appreciate the finer things in life. Age has taught me that quality matters more than quantity. #WisdomOfAge #FancyTuna #QualityTime",
        media: {
            type: 'image',
            src: 'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?w=600&h=400&fit=crop',
            caption: 'The good life'
        },
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        likes: 312,
        liked: false,
        comments: [
            { 
                id: 5, 
                author: 'Whiskers', 
                authorId: 1,
                content: 'Tuna is life! 🐟❤️ You have excellent taste',
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000)
            },
            { 
                id: 6, 
                author: 'Princess Fluffy', 
                authorId: 5,
                content: 'Finally, someone who understands luxury! 👑',
                timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000)
            }
        ],
        tags: ["tuna", "luxury", "wisdom"],
        location: "Fancy Dining Room"
    },
    {
        id: 4,
        authorId: 4,
        author: "Shadow",
        authorType: "cat",
        username: "shadow_ninja",
        content: "Perfecting my stealth skills today! 🥷 Managed to sneak up on my own reflection. Still working on the whole 'not being startled by myself' part. Practice makes purr-fect! #NinjaTraining #StealthMode #YoungGrasshopper",
        media: {
            type: 'image',
            src: 'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=600&h=400&fit=crop',
            caption: 'Ninja in training'
        },
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        likes: 156,
        liked: false,
        comments: [
            { 
                id: 7, 
                author: 'Luna', 
                authorId: 2,
                content: 'You will get there! I used to be scared of my own shadow too 😸',
                timestamp: new Date(Date.now() - 5.5 * 60 * 60 * 1000)
            }
        ],
        tags: ["ninja", "stealth", "training"],
        location: "Secret Training Dojo (aka Bathroom)"
    },
    {
        id: 5,
        authorId: 5,
        author: "Princess Fluffy",
        authorType: "cat",
        username: "princess_fluffy",
        content: "My subjects have outdone themselves today! 👑 Fresh salmon, a new silk cushion, and THREE different types of treats. This is how royalty should be treated. Taking applications for additional staff. #RoyalLife #TreatedLikeRoyalty #LivingMyBestLife",
        media: {
            type: 'image',
            src: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&h=400&fit=crop',
            caption: 'Living like the queen I am'
        },
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
        likes: 423,
        liked: false,
        comments: [
            { 
                id: 8, 
                author: 'Mittens', 
                authorId: 6,
                content: 'Your Majesty, could you share some training tips for humans? 🙇‍♂️',
                timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000)
            },
            { 
                id: 9, 
                author: 'Tiger', 
                authorId: 3,
                content: 'Such elegance! We are not worthy 👑',
                timestamp: new Date(Date.now() - 6.5 * 60 * 60 * 1000)
            }
        ],
        tags: ["royalty", "luxury", "spoiled"],
        location: "The Royal Chambers"
    },
    {
        id: 6,
        authorId: 6,
        author: "Mittens",
        authorType: "cat",
        username: "mittens_explorer",
        content: "MAJOR DISCOVERY! 🗺️ Found a secret passage behind the washing machine that leads to... an even more secret space with dust and old socks. This could be my greatest archaeological find yet! #Exploration #SecretPassages #ArchaeologicalFind",
        media: {
            type: 'image',
            src: 'https://images.unsplash.com/photo-1594736797933-d0685ba9fad3?w=600&h=400&fit=crop',
            caption: 'The entrance to my discovery'
        },
        timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000),
        likes: 278,
        liked: false,
        comments: [
            { 
                id: 10, 
                author: 'Shadow', 
                authorId: 4,
                content: 'Take me with you on your next expedition! 🗺️',
                timestamp: new Date(Date.now() - 9 * 60 * 60 * 1000)
            },
            { 
                id: 11, 
                author: 'Whiskers', 
                authorId: 1,
                content: 'The legends speak of this place... be careful, brave explorer! ⚠️',
                timestamp: new Date(Date.now() - 8.5 * 60 * 60 * 1000)
            }
        ],
        tags: ["exploration", "discovery", "adventure"],
        location: "Behind the Washing Machine"
    }
];

// Fake Comments Pool for Random Generation
window.fakeComments = [
    "So cute! 😍",
    "This made my day! ❤️",
    "Living your best life! 🎉",
    "Goals! 💯",
    "Such a mood 😊",
    "Purrfect! 🐾",
    "You're so adorable! 🥰",
    "This is everything! ✨",
    "I'm so jealous! 😸",
    "Teaching us life lessons! 📚",
    "Icon behavior! 👑",
    "The cutest thing ever! 💕",
    "You win the internet today! 🏆",
    "Such talent! 🌟",
    "Inspiration! 💫",
    "This is why I love cats! 🐱",
    "Pure happiness! ☀️",
    "You're a star! ⭐",
    "Blessed content! 🙏",
    "Made me smile! 😊"
];

// Trending Hashtags
window.trendingHashtags = [
    "#CatLife",
    "#Purrfect",
    "#CatsOfOnlyCats",
    "#FelineVibes",
    "#CatMood",
    "#Whiskers",
    "#Meow",
    "#CatLove",
    "#FluffyFriends",
    "#PawsomeLife",
    "#KittyLife",
    "#CatCommunity",
    "#FelineFriday",
    "#CutenessOverload",
    "#CatParent"
];

// Popular Pet Names for Random Generation
window.popularPetNames = [
    "Fluffy", "Mittens", "Shadow", "Luna", "Max", "Bella", "Charlie", "Lucy", 
    "Oliver", "Molly", "Buddy", "Daisy", "Rocky", "Maggie", "Tucker", "Sophie",
    "Jack", "Chloe", "Toby", "Lola", "Duke", "Zoe", "Bear", "Lily", "Zeus",
    "Nala", "Milo", "Stella", "Buster", "Penny", "Simba", "Ruby", "Oscar",
    "Sadie", "Leo", "Coco", "Teddy", "Princess", "Murphy", "Rosie"
];

// Random Post Content Templates
window.postTemplates = [
    "Just discovered the perfect {location}! {emotion} #Discovery",
    "Having the best {time_of_day} ever! {activity} #GoodVibes",
    "My humans finally understand that I deserve {luxury_item}! #Spoiled",
    "Today's mission: {activity}. Status: {status}! #Mission",
    "Weather report: Perfect for {weather_activity}! {weather_emoji} #Weather",
    "Life lesson learned: {wisdom} #Wisdom",
    "Breaking news: I have mastered the art of {skill}! #Skills",
    "Current mood: {mood} because {reason} #Mood",
    "Adventure update: Found {discovery} in {location}! #Adventure",
    "Treated myself to {treat} today. I deserve it! #SelfCare"
];

// Template Variables
window.templateVariables = {
    location: ["the laundry basket", "under the bed", "on top of the fridge", "in the garden", "by the window"],
    emotion: ["😍", "🥰", "😊", "🤩", "😎"],
    time_of_day: ["morning", "afternoon", "evening", "night"],
    activity: ["napping", "playing", "hunting", "exploring", "sunbathing"],
    luxury_item: ["premium treats", "a new bed", "fancy food", "a massage", "royal treatment"],
    status: ["successful", "in progress", "completed", "outstanding", "legendary"],
    weather_activity: ["napping", "bird watching", "outdoor adventures", "window sitting"],
    weather_emoji: ["☀️", "🌤️", "🌈", "❄️", "🌸"],
    wisdom: ["treat every day like it's treat day", "the best nap spots are always taken", "humans exist to serve us"],
    skill: ["door opening", "treat acquisition", "human manipulation", "perfect loafing"],
    mood: ["fabulous", "adventurous", "sleepy", "mischievous", "royal"],
    reason: ["I found the perfect sunny spot", "treats were involved", "someone gave me attention", "it's nap time"],
    discovery: ["a mysterious toy", "the perfect hiding spot", "ancient treats", "a new friend"],
    treat: ["premium salmon", "fancy tuna", "gourmet treats", "the good kibble"]
};

// Function to generate random posts
window.generateRandomPost = function() {
    const profiles = window.fakeProfiles;
    const templates = window.postTemplates;
    const vars = window.templateVariables;
    
    const randomProfile = profiles[Math.floor(Math.random() * profiles.length)];
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    
    let content = randomTemplate;
    
    // Replace template variables
    Object.keys(vars).forEach(key => {
        const regex = new RegExp(`{${key}}`, 'g');
        const randomValue = vars[key][Math.floor(Math.random() * vars[key].length)];
        content = content.replace(regex, randomValue);
    });
    
    return {
        id: Date.now() + Math.random(),
        authorId: randomProfile.id,
        author: randomProfile.petName,
        authorType: randomProfile.type,
        username: randomProfile.username,
        content: content,
        timestamp: new Date(Date.now() - Math.floor(Math.random() * 24 * 60 * 60 * 1000)),
        likes: Math.floor(Math.random() * 500) + 10,
        liked: false,
        comments: [],
        tags: []
    };
};

// Export for global access
window.fakeData = {
    profiles: window.fakeProfiles,
    posts: window.fakePosts,
    comments: window.fakeComments,
    hashtags: window.trendingHashtags,
    petNames: window.popularPetNames,
    generateRandomPost: window.generateRandomPost
};

console.log('🎭 Fake data loaded successfully!', {
    profiles: window.fakeProfiles.length,
    posts: window.fakePosts.length,
    comments: window.fakeComments.length
});
