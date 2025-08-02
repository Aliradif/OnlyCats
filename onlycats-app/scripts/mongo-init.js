// MongoDB initialization script for OnlyCats
// This script runs when the MongoDB container starts for the first time

db = db.getSiblingDB(process.env.MONGO_INITDB_DATABASE || 'onlycats');

// Create application user
db.createUser({
    user: process.env.MONGODB_APP_USER || 'onlycats_app',
    pwd: process.env.MONGODB_APP_PASS || 'onlycats123',
    roles: [
        {
            role: 'readWrite',
            db: process.env.MONGO_INITDB_DATABASE || 'onlycats'
        }
    ]
});

// Create collections with validation rules
db.createCollection('users', {
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['username', 'email', 'password'],
            properties: {
                username: {
                    bsonType: 'string',
                    minLength: 3,
                    maxLength: 30,
                    description: 'Username must be a string between 3-30 characters'
                },
                email: {
                    bsonType: 'string',
                    pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
                    description: 'Email must be a valid email address'
                },
                password: {
                    bsonType: 'string',
                    minLength: 6,
                    description: 'Password must be at least 6 characters'
                }
            }
        }
    }
});

db.createCollection('pets', {
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['name', 'type', 'owner'],
            properties: {
                name: {
                    bsonType: 'string',
                    minLength: 2,
                    maxLength: 30,
                    description: 'Pet name must be between 2-30 characters'
                },
                type: {
                    bsonType: 'string',
                    enum: ['cat', 'dog', 'bird', 'rabbit', 'hamster', 'other'],
                    description: 'Pet type must be one of the allowed values'
                },
                age: {
                    bsonType: 'number',
                    minimum: 0,
                    maximum: 30,
                    description: 'Age must be between 0-30 years'
                }
            }
        }
    }
});

db.createCollection('posts', {
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['pet', 'content'],
            properties: {
                content: {
                    bsonType: 'string',
                    minLength: 1,
                    maxLength: 2000,
                    description: 'Post content must be between 1-2000 characters'
                },
                status: {
                    bsonType: 'string',
                    enum: ['active', 'archived', 'reported'],
                    description: 'Status must be one of the allowed values'
                }
            }
        }
    }
});

// Create indexes for better performance
db.users.createIndex({ 'email': 1 }, { unique: true });
db.users.createIndex({ 'username': 1 }, { unique: true });
db.users.createIndex({ 'createdAt': 1 });

db.pets.createIndex({ 'owner': 1 });
db.pets.createIndex({ 'type': 1 });
db.pets.createIndex({ 'createdAt': 1 });

db.posts.createIndex({ 'pet': 1 });
db.posts.createIndex({ 'createdAt': -1 });
db.posts.createIndex({ 'status': 1, 'createdAt': -1 });
db.posts.createIndex({ 'likes.user': 1 });

print('OnlyCats database initialized successfully!');