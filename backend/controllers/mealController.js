const Meal = require('../models/Meal');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const nutritionData = require('../utils/nutritionData');

const FASTAPI_URL = 'http://localhost:8000/predict';

// STEP 1: Process Image, ask AI for predictions, return to User for Verification
const analyzeImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        const rawImagePath = path.join(__dirname, '../../uploads', req.file.filename);
        const imagePath = `/uploads/${req.file.filename}`;
        
        let initialFoods = [];
        let confidenceLevel = "Low";

        try {
            const formData = new FormData();
            formData.append('file', fs.createReadStream(rawImagePath));

            const aiResponse = await axios.post(FASTAPI_URL, formData, {
                headers: { ...formData.getHeaders() }
            });

            let predictions = aiResponse.data.predictions;
            predictions.sort((a, b) => b.confidence - a.confidence);

            if (predictions[0].confidence > 80) confidenceLevel = "High";
            else if (predictions[0].confidence > 50) confidenceLevel = "Medium";

            predictions.forEach(p => {
                if (p.confidence > 15) {
                    const cleanLabel = p.label.toLowerCase().replace(/_/g, ' ');
                    
                    const dbKeys = Object.keys(nutritionData);
                    let matchedKey = dbKeys.find(k => k === cleanLabel);
                    
                    if (!matchedKey) {
                       matchedKey = dbKeys.find(k => cleanLabel.includes(k) || k.includes(cleanLabel));
                    }

                    if (matchedKey && !initialFoods.some(f => f.name === matchedKey)) {
                        initialFoods.push({
                            name: matchedKey,
                            portion: 1.0, 
                            measure: nutritionData[matchedKey].measure || 'Serving'
                        });
                    }
                }
            });

            // Fallback for extreme low confidence
            if (initialFoods.length === 0 && predictions.length > 0) {
                 const fallbackRaw = predictions[0].label.toLowerCase().replace(/_/g, ' ');
                 const dbKeys = Object.keys(nutritionData);
                 const matchedFallbackKey = dbKeys.find(k => fallbackRaw.includes(k) || k.includes(fallbackRaw));
                 if (matchedFallbackKey) {
                     initialFoods.push({
                         name: matchedFallbackKey,
                         portion: 1.0,
                         measure: nutritionData[matchedFallbackKey].measure || 'Serving'
                     });
                 }
            }

        } catch (aiError) {
            console.warn("FastAPI AI Model failed. Falling back to mock.");
            const { detectFood } = require('../utils/mockAI');
            const detectedStrings = detectFood(imagePath);
            initialFoods = detectedStrings.map(f => ({
                name: f,
                portion: 1.0,
                measure: nutritionData[f]?.measure || 'Serving'
            }));
            confidenceLevel = "Mock";
        }

        res.status(200).json({
            message: 'Image analyzed, awaiting verification',
            imagePath,
            suggestedFoods: initialFoods,
            confidenceLevel
        });

    } catch (error) {
        console.error('Analyze image error:', error);
        res.status(500).json({ message: 'Server error while processing image.' });
    }
};

// STEP 2: Receive verified portions, calculate final NIN nutrition, save to DB
const calculateNutrition = async (req, res) => {
    try {
        const { imagePath, mealType, foods } = req.body;
        
        if (!foods || !Array.isArray(foods)) {
            return res.status(400).json({ message: 'Verified foods array is required.' });
        }

        let totalNutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 };
        const confirmedFoods = [];
        
        // 1. IFCT Mapping & Portion Multiplication
        foods.forEach(foodItem => {
            const exactData = nutritionData[foodItem.name];
            const multiplier = parseFloat(foodItem.portion) || 1.0;
            
            if (exactData) {
                totalNutrition.calories += (exactData.calories * multiplier);
                totalNutrition.protein += (exactData.protein * multiplier);
                totalNutrition.carbs += (exactData.carbs * multiplier);
                totalNutrition.fat += (exactData.fat * multiplier);
                
                confirmedFoods.push({
                    name: foodItem.name,
                    portion: multiplier,
                    measure: exactData.measure
                });
            }
        });

        // Ensure 1 decimal point precision max
        totalNutrition = {
            calories: Math.round(totalNutrition.calories),
            protein: Math.round(totalNutrition.protein * 10) / 10,
            carbs: Math.round(totalNutrition.carbs * 10) / 10,
            fat: Math.round(totalNutrition.fat * 10) / 10,
        };

        // 2. DGI 2024 Evaluation Engine
        let score = 100;
        const recommendations = [];
        const scoreBreakdown = [];
        
        scoreBreakdown.push({ factor: 'Initial DGI Baseline', modifier: 100 });

        // Caloric Rules (DGI 2024: Energy density limits. Standard meal ~600 kcal)
        if (totalNutrition.calories > 600) {
            const overage = totalNutrition.calories - 600;
            const penalty = Math.min(45, Math.ceil(overage / 100) * 8); // Deduct 8 points per 100 excess calories
            score -= penalty;
            scoreBreakdown.push({ factor: `Energy surplus (+${Math.round(overage)} kcal over norm)`, modifier: -penalty });
            recommendations.push(`Caloric overload. DGI 2024 limits standard main meals to ~600 kcal. Consider heavy portion control.`);
        } else if (totalNutrition.calories < 200) {
            score -= 10;
            scoreBreakdown.push({ factor: 'Severe energy deficit (< 200 kcal)', modifier: -10 });
            recommendations.push('Meal is below minimum threshold to be considered a nourishing main meal.');
        }

        // PE Ratio (DGI mandates 10-15% of energy from protein)
        const proteinPct = ((totalNutrition.protein * 4) / (totalNutrition.calories || 1)) * 100;
        
        if (proteinPct < 10) {
            score -= 20;
            scoreBreakdown.push({ factor: `Protein deficit (${proteinPct.toFixed(1)}% of energy, DGI min 10%)`, modifier: -20 });
            recommendations.push('Grossly deficient in protein. DGI 2024 warns against protein-poor diets. Add dal, paneer, or lean meat.');
        } else if (proteinPct >= 12) {
            score += 5;
            scoreBreakdown.push({ factor: 'Optimal PE Ratio (DGI Compliant)', modifier: +5 });
            recommendations.push('Excellent protein-to-energy ratio ensuring proper muscle maintenance.');
        }

        // Carbohydrate Rules (DGI max 60% of energy)
        const carbPct = ((totalNutrition.carbs * 4) / (totalNutrition.calories || 1)) * 100;
        
        if (carbPct > 65) {
            score -= 25;
            scoreBreakdown.push({ factor: `Carb Overload (${carbPct.toFixed(1)}% of energy, max 60%)`, modifier: -25 });
            recommendations.push('Dangerous carbohydrate spike! DGI 2024 restricts meals crossing 60% carb energy to prevent metabolic issues.');
        }

        // Fat Rules (DGI limits)
        const fatPct = ((totalNutrition.fat * 9) / (totalNutrition.calories || 1)) * 100;

        if (fatPct > 35) {
            score -= 20;
            scoreBreakdown.push({ factor: `Excess Fat (${fatPct.toFixed(1)}% of energy, DGI max 30%)`, modifier: -20 });
            recommendations.push('High fat concentration! IFCT stats flag this. Switch to steaming or baking instead of deep-frying.');
        }

        const veggies = ['salad', 'sabzi', 'spinach', 'broccoli'];
        const hasVeggie = confirmedFoods.some(f => veggies.some(v => f.name.toLowerCase().includes(v)));
        if (!hasVeggie) {
            score -= 10;
            scoreBreakdown.push({ factor: 'Missing protective foods (Veggies)', modifier: -10 });
            recommendations.push('Zero micronutrient sources detected. DGI stresses consuming 400g of vegetables/fruits daily.');
        }

        score = Math.max(0, Math.min(100, Math.round(score)));

        // 3. Save to Database
        const newMeal = new Meal({
            userId: req.user.userId,
            mealType: mealType || 'lunch',
            imagePath,
            detectedFoods: confirmedFoods, // Array of structured objects
            nutrition: totalNutrition,
            score,
            scoreBreakdown,
            recommendations
        });

        await newMeal.save();

        res.status(201).json({
            message: 'Nutrition calculated and saved',
            meal: newMeal
        });

    } catch (error) {
        console.error('Calculate nutrition error:', error);
        res.status(500).json({ message: 'Server error while evaluating IFCT metrics.' });
    }
};

const getMeals = async (req, res) => {
    try {
        const meals = await Meal.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.status(200).json(meals);
    } catch (error) {
        console.error('Fetch meals error:', error);
        res.status(500).json({ message: 'Server error fetching meal history' });
    }
};

module.exports = { analyzeImage, calculateNutrition, getMeals };