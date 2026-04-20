const express = require('express');
const router = express.Router();
const { analyzeImage, calculateNutrition, getMeals } = require('../controllers/mealController');
const { authMiddleware } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/analyze-image', authMiddleware, upload.single('image'), analyzeImage);
router.post('/calculate-nutrition', authMiddleware, calculateNutrition);
router.get('/meals', authMiddleware, getMeals);

module.exports = router;
