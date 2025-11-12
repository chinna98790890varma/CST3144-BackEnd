// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const lessonRoutes = require('./lesson.routes');
const { Lesson, initialLessons } = require('./lesson.model');

const app = express();
const PORT = process.env.PORT || 3000; 

// MongoDB connection string  
const MONGODB_URI = process.env.MONGO_URI || 'mongodb+srv://rahulvarma9133_db_user:admin@cluster0.crrjujx.mongodb.net/'; 




// --- A. Logger Middleware Function ---
// Logs the request method, URL, and IP to the server console for inspection.
const loggerMiddleware = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method}: ${req.url} - IP: ${req.ip}`);
    next(); 
};
app.use(loggerMiddleware);


// --- Standard Middleware ---
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // To parse JSON bodies


//---Server Welcome Html page---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- Static File Serving for Images ---
app.use(express.static(path.join(__dirname, 'public'))); 

// Custom 404 handler for static file errors (Demonstrates error message if the file doesn't exist)
app.use((req, res, next) => {
    // Check if the request was for a static file that wasn't found
    if (req.url.startsWith('/assets/')) {
        const filename = req.url.split('/').pop();
        console.log(`WARN: Requested static file not found: ${filename}`);
        // This is the error message returned to the client if the file does not exist.
        return res.status(404).send('Image file not found on the server.');
    }
    next();
});

// --- Database Connection (MongoDB Atlas) ---
mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('MongoDB Atlas connection successful.');
        
        // --- Initialize Data (Seeding) ---
        const count = await Lesson.countDocuments();
        if (count === 0) {
            await Lesson.insertMany(initialLessons);
            console.log('Database seeded with initial lesson data.');
        } else {
            console.log(`Lessons collection contains ${count} documents. Skipping seeding.`);
        }

        // --- Start Server ---
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log('--- API Routes Available ---');
            console.log(`GET all lessons: /api/lessons`);
            console.log(`GET search lessons: /api/search?q=query`);
            console.log(`POST new order: /api/checkout`);
            console.log(`PUT lesson update: /api/lessons/:topic (e.g., /api/lessons/Advanced%20Math)`);
            console.log('----------------------------');
        });
    })
    .catch(err => {
        console.error('MongoDB Atlas connection error:', err.message);
        console.error('Check your MONGODB_URI/MONGO_URI environment variable.');
        process.exit(1); 
    });

// --- API Routes ---
app.use('/api', lessonRoutes);

// Basic root route
app.get('/', (req, res) => {
    res.send('Activity Sphere Backend API is running.');
});