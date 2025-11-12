// lesson.model.js
const mongoose = require('mongoose');

// ------------------------------------
// A. Lesson Collection (topic, price, location, space)
// ------------------------------------
const LessonSchema = new mongoose.Schema({
    topic: { type: String, required: true, unique: true }, 
    location: { type: String, required: true },
    price: { type: Number, required: true },
    spacesLeft: { type: Number, required: true }, // Represents available 'space'
    icon: { type: String, required: true },
    borderColorClass: { type: String, required: true },
    buttonColorClass: { type: String, required: true },
});

// ------------------------------------
// B. Order Collection (name, phone number, lesson IDs, and number of space)
// ------------------------------------
const OrderSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    // lessonItems contains the lesson IDs and the quantity ordered (number of space)
    lessonItems: [{
        lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
        topic: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        priceAtPurchase: { type: Number, required: true }
    }],
    totalCost: { type: Number, required: true },
    orderDate: { type: Date, default: Date.now }
});

// Mock Data for initial population
const initialLessons = [
    { topic: "English Literature", location: "Hendon", price: 40, spacesLeft: 5, icon: '📚', borderColorClass: 'border-indigo', buttonColorClass: 'btn-indigo' },
    { topic: "General Science", location: "Burnt Oak", price: 60, spacesLeft: 5, icon: '🧪', borderColorClass: 'border-green', buttonColorClass: 'btn-green' },
    { topic: "Advanced Math", location: "Colindale", price: 55, spacesLeft: 5, icon: '➗', borderColorClass: 'border-yellow', buttonColorClass: 'btn-yellow' },
    { topic: "World History", location: "Edgware", price: 45, spacesLeft: 5, icon: '📜', borderColorClass: 'border-red', buttonColorClass: 'btn-red' },
    { topic: "Coding Fundamentals", location: "High Barnet", price: 75, spacesLeft: 5, icon: '💻', borderColorClass: 'border-slate', buttonColorClass: 'btn-slate' },
    { topic: "Art & Design", location: "Finchley", price: 50, spacesLeft: 5, icon: '🎨', borderColorClass: 'border-orange', buttonColorClass: 'btn-orange' },
    { topic: "Geography", location: "Mill Hill", price: 42, spacesLeft: 5, icon: '🌎', borderColorClass: 'border-teal', buttonColorClass: 'btn-teal' },
    { topic: "Music Theory", location: "Golders Green", price: 65, spacesLeft: 5, icon: '🎵', borderColorClass: 'border-purple', buttonColorClass: 'btn-purple' },
    { topic: "Economics", location: "Southgate", price: 58, spacesLeft: 5, icon: '📈', borderColorClass: 'border-cyan', buttonColorClass: 'btn-cyan' },
    { topic: "Advanced Physics", location: "Totteridge", price: 62, spacesLeft: 5, icon: '⚛️', borderColorClass: 'border-black', buttonColorClass: 'btn-black' },
];

const Lesson = mongoose.model('Lesson', LessonSchema);
const Order = mongoose.model('Order', OrderSchema);

module.exports = { Lesson, Order, initialLessons };