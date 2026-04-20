// Indian Food Composition Tables (IFCT) Standard Data
// Aligned with National Institute of Nutrition (NIN) baselines.
// Values are defined per Standard Household Measure (Serving Size) for easier API portion calculation.

const nutritionData = {
    // Core Staples
    "roti": { measure: "1 Medium Roti (40g)", calories: 120, protein: 3.5, carbs: 22, fat: 1.5, fiber: 3 },
    "chapati": { measure: "1 Medium Chapati (40g)", calories: 120, protein: 3.5, carbs: 22, fat: 1.5, fiber: 3 },
    "naan": { measure: "1 Medium Naan (80g)", calories: 260, protein: 8, carbs: 45, fat: 5, fiber: 2 },
    "paratha": { measure: "1 Medium Paratha (60g)", calories: 200, protein: 4, carbs: 26, fat: 8, fiber: 2 },
    "puri": { measure: "1 Medium Puri (30g)", calories: 140, protein: 2, carbs: 14, fat: 8, fiber: 1 },
    "dal": { measure: "1 Katori (150g)", calories: 153, protein: 8.5, carbs: 26, fat: 2.2, fiber: 5 },
    "rice": { measure: "1 Katori cooked (150g)", calories: 205, protein: 4.2, carbs: 45, fat: 0.4, fiber: 0.6 },
    "biryani": { measure: "1 Plate (300g)", calories: 450, protein: 18, carbs: 60, fat: 15, fiber: 4 },
    "pulao": { measure: "1 Katori (150g)", calories: 220, protein: 5, carbs: 35, fat: 6, fiber: 2 },
    "poha": { measure: "1 Katori (150g)", calories: 250, protein: 4.6, carbs: 46, fat: 5, fiber: 1.5 },

    // Veg / Mains
    "sabzi": { measure: "1 Katori (150g)", calories: 120, protein: 2.5, carbs: 12, fat: 6.5, fiber: 4 },
    "bhindi": { measure: "1 Katori (150g)", calories: 105, protein: 3, carbs: 12, fat: 6, fiber: 5 },
    "paneer": { measure: "1 Katori (150g)", calories: 350, protein: 18.3, carbs: 12, fat: 25.8, fiber: 2 },
    "dal makhani": { measure: "1 Katori (150g)", calories: 280, protein: 9, carbs: 20, fat: 18, fiber: 6 },
    "chole": { measure: "1 Katori (150g)", calories: 220, protein: 10, carbs: 30, fat: 8, fiber: 7 },
    "chole bhature": { measure: "1 Plate (250g)", calories: 550, protein: 14, carbs: 65, fat: 26, fiber: 8 },
    "pav bhaji": { measure: "1 Plate (250g)", calories: 400, protein: 10, carbs: 55, fat: 18, fiber: 6 },

    // South Indian
    "dosa": { measure: "1 Medium Dosa (80g)", calories: 168, protein: 4.6, carbs: 29, fat: 3.7, fiber: 1.2 },
    "idli": { measure: "1 Medium Idli (50g)", calories: 65, protein: 2.2, carbs: 14, fat: 0.2, fiber: 0.8 },
    "vada": { measure: "1 Medu Vada (50g)", calories: 150, protein: 4, carbs: 16, fat: 8, fiber: 2 },
    "sambar": { measure: "1 Katori (150g)", calories: 125, protein: 5.5, carbs: 16, fat: 3.2, fiber: 3.5 },
    "chutney": { measure: "2 Tablespoons (30g)", calories: 55, protein: 1.2, carbs: 4, fat: 3.5, fiber: 1.1 },

    // Non-Veg
    "anda curry": { measure: "1 Katori (150g)", calories: 210, protein: 12, carbs: 8, fat: 14, fiber: 1 },
    // "chicken": { measure: "1 Katori Curry (150g)", calories: 265, protein: 22, carbs: 6, fat: 16.5, fiber: 1.5 },
    "butter chicken": { measure: "1 Katori (150g)", calories: 350, protein: 20, carbs: 8, fat: 25, fiber: 1 },
    "fish": { measure: "1 Piece Fried (100g)", calories: 200, protein: 18, carbs: 5, fat: 12, fiber: 0 },
    "mutton": { measure: "1 Katori Curry (150g)", calories: 320, protein: 25, carbs: 5, fat: 22, fiber: 1 },
    "chicken pizza": { measure: "1 Slice (100g)", calories: 280, protein: 12, carbs: 32, fat: 10, fiber: 2 },
    "paneer pizza": { measure: "1 Slice (100g)", calories: 290, protein: 11, carbs: 35, fat: 11, fiber: 2 },
    "margherita pizza": { measure: "1 Slice (100g)", calories: 250, protein: 10, carbs: 33, fat: 8, fiber: 2 },
    "pepperoni pizza": { measure: "1 Slice (100g)", calories: 310, protein: 13, carbs: 32, fat: 14, fiber: 1 },
    "chicken wings": { measure: "3 Pieces (100g)", calories: 290, protein: 16, carbs: 5, fat: 23, fiber: 0 },

    // Snacks & Sweets
    "samosa": { measure: "1 Medium Samosa (80g)", calories: 260, protein: 4, carbs: 24, fat: 15, fiber: 2 },
    "pakora": { measure: "4 Pieces (100g)", calories: 300, protein: 8, carbs: 25, fat: 18, fiber: 4 },
    "dhokla": { measure: "3 Pieces (100g)", calories: 150, protein: 6, carbs: 25, fat: 3, fiber: 2 },
    "salad": { measure: "1 Katori (100g)", calories: 25, protein: 1.1, carbs: 5, fat: 0.2, fiber: 2.5 },

    "gulab jamun": { measure: "1 Piece (40g)", calories: 150, protein: 2, carbs: 22, fat: 6, fiber: 0.1 },
    "ghevar": { measure: "1 Piece (100g)", calories: 450, protein: 5.5, carbs: 50, fat: 26, fiber: 0.5 },
    "jalebi": { measure: "1 Piece (50g)", calories: 180, protein: 1.5, carbs: 35, fat: 5, fiber: 0 },
    "kulfi": { measure: "1 Stick (80g)", calories: 190, protein: 4.5, carbs: 18, fat: 11, fiber: 0 },
    "balushahi": { measure: "1 Piece (50g)", calories: 210, protein: 2.1, carbs: 28, fat: 10.5, fiber: 0.2 },
    "halwa": { measure: "1 Katori (100g)", calories: 300, protein: 4, carbs: 40, fat: 15, fiber: 2 }
};

module.exports = nutritionData;
