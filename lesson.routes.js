// lesson.routes.js
const express = require('express');
const router = express.Router();
const { Lesson, Order } = require('./lesson.model');
const mongoose = require('mongoose');

// --- REST API Endpoints ---

// A. GET /api/lessons: Returns all lessons (Used for initial load or when search is empty)
// Required for Postman demonstration.
router.get('/lessons', async (req, res) => {
    try {
        const lessons = await Lesson.find({});
        res.status(200).json(lessons);
    } catch (error) {
        console.error("Error fetching lessons:", error);
        res.status(500).json({ message: "Failed to retrieve lessons." });
    }
});

// Approach 2 / Further Mark B. GET /api/search: Backend Search Implementation
// Supports "search as you type" using MongoDB regex matching on multiple fields.
router.get('/search', async (req, res) => {
    const searchQuery = req.query.q;

    // If no query, return all lessons
    if (!searchQuery || searchQuery.trim() === '') {
        return router.get('/lessons')(req, res);
    }

    try {
        // Create a case-insensitive regular expression for full-text search
        const regex = new RegExp(searchQuery, 'i'); 
        
        // Find lessons where the search term matches topic, location, or price (converted to string)
        const lessons = await Lesson.find({
            $or: [
                { topic: { $regex: regex } },
                { location: { $regex: regex } },
                // Use $where to search on a stringified numeric field (price)
                { $where: `this.price.toString().match(/${searchQuery}/i)` } 
            ]
        }).exec();

        res.status(200).json(lessons);
    } catch (error) {
        console.error("Error during search:", error);
        res.status(500).json({ message: "Failed to perform search." });
    }
});

// B. POST /api/checkout: Saves a new order to the 'Order' collection and updates inventory
router.post('/checkout', async (req, res) => {
    const { name, phone, cartItems } = req.body;
    
    if (!name || !phone || !cartItems || cartItems.length === 0) {
        return res.status(400).json({ message: "Missing required order details." });
    }
    
    try {
        const updates = [];
        const lessonItems = [];
        let totalCost = 0;

        // 1. Validate stock, prepare bulk inventory updates, and build order items
        for (const item of cartItems) {
            const lesson = await Lesson.findById(item.lessonId); 
            
            if (!lesson || lesson.spacesLeft < item.quantity) {
                throw new Error(`Insufficient stock for ${item.topic}. Available: ${lesson ? lesson.spacesLeft : 0}`);
            }
            
            // Prepare the inventory update operation (decrease spacesLeft)
            updates.push({
                updateOne: {
                    filter: { _id: lesson._id },
                    update: { $inc: { spacesLeft: -item.quantity } }
                }
            });

            // Prepare the item for the Order collection (lesson IDs and number of space)
            lessonItems.push({
                lessonId: lesson._id,
                topic: lesson.topic,
                quantity: item.quantity,
                priceAtPurchase: lesson.price
            });
            totalCost += lesson.price * item.quantity;
        }

        // 2. Save the Order to the 'order' collection
        const newOrder = new Order({
            name,
            phone,
            lessonItems,
            totalCost
        });
        await newOrder.save();
        
        // 3. Execute bulk update to decrease spaces
        if (updates.length > 0) {
            await Lesson.bulkWrite(updates);
        }

        res.status(200).json({ 
            message: "Order placed successfully and inventory updated.", 
            orderId: newOrder._id
        });
        
    } catch (error) {
        console.error("Checkout processing failed:", error.message);
        res.status(409).json({ message: error.message }); 
    }
});

// C. PUT /api/lessons/:topic: Updates any attribute of a lesson by topic
// This allows updating spacesLeft to any specific number.
router.put('/lessons/:topic', async (req, res) => {
    const topic = req.params.topic;
    const updates = req.body;

    // Use $set to update specific fields provided in the request body
    const updateObject = { $set: updates };

    try {
        // Find by topic and update
        const lesson = await Lesson.findOneAndUpdate(
            { topic: topic },
            updateObject,
            { new: true } // Return the updated document
        );

        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found." });
        }
        
        // Example Body to set spacesLeft to 10: { "spacesLeft": 10 }
        res.status(200).json({ 
            message: `Lesson "${topic}" updated successfully.`,
            updatedLesson: lesson 
        });

    } catch (error) {
        console.error("Error updating lesson:", error);
        res.status(500).json({ message: "Failed to update lesson." });
    }
});

module.exports = router;