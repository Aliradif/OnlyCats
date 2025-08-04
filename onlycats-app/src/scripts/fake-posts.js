// Fake Posts Data - From Pet's Perspective
export const fakePosts = [
    {
        id: 1,
        author: "Whiskers",
        authorType: "cat",
        content: "Just woke up from my 14th nap today... Time for the 15th! 😴 Being a cat is exhausting work!",
        media: null,
        likes: 47,
        comments: [
            { author: "Mittens", content: "Only 14 naps? You're slacking! 😹" },
            { author: "Fluffy", content: "I feel you! Just finished nap #16 myself 😴" },
            { author: "Tiger", content: "Goals! Teaching my human that I need more nap spots 🏠" }
        ],
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        liked: false
    },
    {
        id: 2,
        author: "Princess Luna",
        authorType: "cat",
        content: "Successfully knocked THREE things off the counter today. My human is learning to respect my authority! 👑",
        media: null,
        likes: 89,
        comments: [
            { author: "Shadow", content: "A true queen! 👑 I only managed two today" },
            { author: "Mochi", content: "Teach me your ways! My human keeps putting things back 😾" },
            { author: "Felix", content: "The glass breaking sound is the best part! 🎵" }
        ],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        liked: false
    },
    {
        id: 3,
        author: "Biscuit",
        authorType: "dog",
        content: "GUYS! My human came home and I acted like I hadn't seen them in YEARS! (It was only 5 minutes but still!) 🐕❤️",
        media: null,
        likes: 156,
        comments: [
            { author: "Buddy", content: "Every time is the best time! I do this too! 🐾" },
            { author: "Whiskers", content: "Dogs... 🙄 I barely acknowledge mine exists" },
            { author: "Bella", content: "5 minutes feels like FOREVER! You did the right thing! 💕" }
        ],
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        liked: false
    },
    {
        id: 4,
        author: "Mr. Fluffington",
        authorType: "cat",
        content: "Found the perfect cardboard box today. Fits me exactly. My human tried to throw it away. We had... words. 📦😾",
        media: null,
        likes: 203,
        comments: [
            { author: "Patches", content: "Cardboard boxes are SACRED! How dare they! 😡" },
            { author: "Oreo", content: "Some humans just don't understand real estate value 📦💰" },
            { author: "Smokey", content: "I hide my boxes now. Trust no human! 🕵️" },
            { author: "Chloe", content: "The audacity! Boxes choose US, not the other way around!" }
        ],
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
        liked: false
    },
    {
        id: 5,
        author: "Zoomies",
        authorType: "dog",
        content: "3 AM zoomies hit different! Ran around the house 47 times. My humans seemed... less enthusiastic. 🏃‍♂️💨",
        media: null,
        likes: 134,
        comments: [
            { author: "Rocket", content: "3 AM is prime zoomie time! They should appreciate the entertainment! 🌙" },
            { author: "Princess Luna", content: "At least someone appreciates the night shift like I do 🌙" },
            { author: "Turbo", content: "47 times? Rookie numbers! I did 63 last night! 💪" }
        ],
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        liked: false
    },
    {
        id: 6,
        author: "Duchess",
        authorType: "cat",
        content: "Spent 20 minutes staring at my human eating. They didn't share. This betrayal will not be forgotten. 👁️👁️",
        media: null,
        likes: 278,
        comments: [
            { author: "Oliver", content: "The stare is our most powerful weapon! Keep up the good work! 👀" },
            { author: "Lily", content: "I perfected the guilt stare. Works 73% of the time!" },
            { author: "Biscuit", content: "My human always shares! Maybe try the puppy eyes technique? 🥺" },
            { author: "Midnight", content: "Time for revenge naps on their keyboard 😈" }
        ],
        timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
        liked: false
    },
    {
        id: 7,
        author: "Captain Whiskers",
        authorType: "cat",
        content: "Attempted to catch the red dot again today. It's clearly using advanced alien technology. Investigation continues... 🔴👽",
        media: null,
        likes: 189,
        comments: [
            { author: "Detective Paws", content: "I've been tracking it for months. It's definitely extraterrestrial! 🛸" },
            { author: "Sherlock", content: "The dot knows our every move. We need a new strategy! 🕵️" },
            { author: "Neo", content: "What if WE are the dots and the dot is chasing US? 🤯" }
        ],
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        liked: false
    },
    {
        id: 8,
        author: "Snuggles",
        authorType: "dog",
        content: "Today I learned that the mailman is NOT actually attacking our house daily. Plot twist! Now I don't know what to bark at! 📮🤔",
        media: null,
        likes: 245,
        comments: [
            { author: "Guardian", content: "Wait WHAT?! Are you telling me I've been protecting us from... NOTHING?! 😱" },
            { author: "Biscuit", content: "But... but... the uniform! The suspicious packages! IT ALL MADE SENSE!" },
            { author: "Whiskers", content: "Dogs. I could have told you this years ago 🙄" },
            { author: "Woof", content: "My whole identity is crumbling... what's next? Vacuum cleaners are friendly?!" }
        ],
        timestamp: new Date(Date.now() - 15 * 60 * 60 * 1000), // 15 hours ago
        liked: false
    },
    {
        id: 9,
        author: "Professor Mittens",
        authorType: "cat",
        content: "Published my latest research on optimal sunbeam positioning. Key findings: 2:47 PM, west window, 23.7° angle. Nobel Prize incoming? 🌞📊",
        media: null,
        likes: 167,
        comments: [
            { author: "Dr. Paws", content: "Fascinating! My research shows 3:12 PM is peak warmth in the south window! 🌞" },
            { author: "Einstein", content: "Have you considered seasonal variations? My data shows winter optimal is 1:23 PM! ❄️" },
            { author: "Sunny", content: "You scientists are overthinking it. I just follow the warm! ☀️" }
        ],
        timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 hours ago
        liked: false
    },
    {
        id: 10,
        author: "Sir Flops-a-Lot",
        authorType: "rabbit",
        content: "Perfected my 'dead bunny' flop today. Human panicked for 0.3 seconds before realizing I'm just THAT dramatic. 🎭🐰",
        media: null,
        likes: 312,
        comments: [
            { author: "Drama Queen", content: "The flop is an art form! I once held mine for 3 minutes straight! 🎪" },
            { author: "Whiskers", content: "Impressive! I do the 'dramatically faint from hunger' performance daily 🎭" },
            { author: "Biscuit", content: "Wait, you can just... lie down? And it's not nap time? 🤯" },
            { author: "Hop Hop", content: "Teaching my human proper flop appreciation is a full-time job! 💼" }
        ],
        timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20 hours ago
        liked: false
    },
    {
        id: 11,
        author: "Midnight Mischief",
        authorType: "cat",
        content: "2 AM concert in the hallway was a HUGE success! My humans gave me a standing ovation (they were definitely standing). 🎤🌙",
        media: null,
        likes: 198,
        comments: [
            { author: "Night Singer", content: "The acoustics are perfect at 2 AM! Great choice of venue! 🎵" },
            { author: "Zoomies", content: "That's when I do my running performances! Night shift solidarity! 🌙" },
            { author: "Opera", content: "I prefer the bathroom for acoustics. The echo is *chef's kiss* 👌" }
        ],
        timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000), // 22 hours ago
        liked: false
    },
    {
        id: 12,
        author: "Treat Detective",
        authorType: "dog",
        content: "BREAKTHROUGH! I've located the treat storage facility (they call it 'pantry'). Now I just need to crack the security (the door). 🕵️‍♂️🦴",
        media: null,
        likes: 234,
        comments: [
            { author: "Master Key", content: "I've been working on door technology for years! The humans are clever... 🚪" },
            { author: "Whiskers", content: "Cats figured this out eons ago. We just... convince them to open it 😏" },
            { author: "Lockpick", content: "Have you tried the 'pathetic whimper' technique? 67% success rate! 🥺" },
            { author: "Houdini", content: "I once opened a cabinet! Turned out to be cleaning supplies. Devastating. 🧽" }
        ],
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        liked: false
    }
];

// Helper functions for posts
export function getEmojiForType(type) {
    const emojis = {
        cat: '🐱',
        dog: '🐶',
        bird: '🐦',
        rabbit: '🐰',
        hamster: '🐹',
        fish: '🐠',
        other: '🐾'
    };
    return emojis[type] || '🐾';
}

export function formatTimestamp(timestamp) {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return `${Math.floor(days / 7)}w ago`;
}

// Random pet names for generating more content
export const randomPetNames = [
    "Whiskers", "Mittens", "Shadow", "Luna", "Felix", "Chloe", "Oliver", "Lily",
    "Smokey", "Princess", "Tiger", "Bella", "Max", "Mochi", "Oreo", "Patches",
    "Biscuit", "Buddy", "Zoomies", "Fluffy", "Midnight", "Duchess", "Captain",
    "Sir Flops", "Professor", "Detective", "Opera", "Rocket", "Turbo", "Snuggles"
];

// Random comments for engagement
export const randomComments = [
    "So relatable! 😄", "This made my day! ✨", "Classic cat behavior! 😸",
    "Dogs are the best! 🐕❤️", "I can't even! 😂", "Too funny! 🤣",
    "Living the dream! 🌟", "Goals! 💯", "Same energy! ⚡", "Love this! 💕",
    "So cute! 🥰", "Adorable! 😍", "What a character! 🎭", "Purrfect! 😻",
    "Amazing! 🤩", "Hilarious! 😆", "So true! 👏", "Iconic! 🏆"
];
