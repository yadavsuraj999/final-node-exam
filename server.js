const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const path = require('path');
const auth = require('./middleware/auth');
const authController = require('./controllers/authController');
const recipeController = require('./controllers/recipeController');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/culinary_exam')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());

// Routes
// Public Routes
app.get('/login', (req, res) => res.render('login', { user: null }));
app.get('/register', (req, res) => res.render('register', { user: null }));
app.post('/login', authController.loginUser);
app.post('/register', authController.registerUser);
app.get('/logout', authController.logoutUser);

// Protected Routes
app.get('/', auth, recipeController.getAllRecipes);
app.get('/my-recipes', auth, recipeController.getMyRecipes);
app.get('/recipe/new', auth, (req, res) => res.render('recipeForm', { user: req.user }));
app.post('/recipe/new', auth, recipeController.createRecipe);
app.get('/recipe/:id', auth, recipeController.getRecipeDetails);
app.post('/recipe/:id/comment', auth, recipeController.addComment);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
