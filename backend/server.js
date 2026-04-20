const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const mealRoutes = require('./routes/mealRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static directories
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api', authRoutes);
app.use('/api', mealRoutes);

// Database configuration
// Using a local mongodb database for this college project
const MONGODB_URI = 'mongodb://127.0.0.1:27017/indian_smart_plate';

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('Connected to MongoDB local instance');
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
})
.catch(err => {
    console.error('Failed to connect to MongoDB', err);
});
