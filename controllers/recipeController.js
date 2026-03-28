const Recipe = require('../models/Recipe');
const Comment = require('../models/Comment');
const User = require('../models/User');

exports.getAllRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find().populate('createdBy', 'username');
        res.render('recipeList', { recipes, user: req.user });
    } catch (err) {
        console.error('Error fetching recipes:', err);
        res.status(500).send('Server Error');
    }
};

exports.getMyRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ createdBy: req.user.id });
        res.render('myRecipes', { recipes, user: req.user });
    } catch (err) {
        console.error('Error fetching user recipes:', err);
        res.status(500).send('Server Error');
    }
};

exports.getRecipeDetails = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id)
            .populate('createdBy', 'username')
            .populate({
                path: 'comments',
                populate: { path: 'user', select: 'username' }
            });
        res.render('recipeItem', { recipe, user: req.user });
    } catch (err) {
        console.error('Error fetching recipe details:', err);
        res.status(500).send('Server Error');
    }
};

exports.createRecipe = async (req, res) => {
    try {
        const { title, ingredients, instructions, image } = req.body;
        const newRecipe = new Recipe({
            title,
            ingredients,
            instructions,
            image: image || undefined,
            createdBy: req.user.id
        });
        await newRecipe.save();
        
        // Add recipe to user's recipes array
        await User.findByIdAndUpdate(req.user.id, { $push: { recipes: newRecipe._id } });

        res.redirect('/my-recipes');
    } catch (err) {
        console.error('Error creating recipe:', err);
        res.status(400).send('Error creating recipe');
    }
};

exports.addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const recipeId = req.params.id;
        const newComment = new Comment({
            content,
            user: req.user.id,
            recipe: recipeId
        });
        await newComment.save();

        // Add comment to recipe
        await Recipe.findByIdAndUpdate(recipeId, { $push: { comments: newComment._id } });

        res.redirect(`/recipe/${recipeId}`);
    } catch (err) {
        console.error('Error adding comment:', err);
        res.status(400).send('Error adding comment');
    }
};
