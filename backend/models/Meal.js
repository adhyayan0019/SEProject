const mongoose = require('mongoose');

const MealSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    mealType: {
        type: String,
        enum: ['breakfast', 'lunch', 'dinner', 'snack'],
        required: true
    },
    imagePath: {
        type: String,
        required: true
    },
    detectedFoods: [{
        name: { type: String, required: true },
        portion: { type: Number, default: 1 },
        measure: { type: String, default: '' }
    }],
    nutrition: {
        calories: { type: Number, default: 0 },
        protein: { type: Number, default: 0 },
        carbs: { type: Number, default: 0 },
        fat: { type: Number, default: 0 }
    },
    score: {
        type: Number,
        default: 0
    },
    recommendations: [{
        type: String
    }],
    scoreBreakdown: [{
        factor: String,
        modifier: Number
    }]
}, { timestamps: true });

module.exports = mongoose.model('Meal', MealSchema);
