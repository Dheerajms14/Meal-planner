const Recipe = require('../models/recipeModel');

exports.getAllRecipes = async (req, res) => {
    const userId = req.session.user.id;
    try {
        const recipes = await Recipe.getAllRecipes(userId);
        res.render('recipe-book', { recipes, page: 'recipes' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.showAddRecipeForm = (req, res) => {
    res.render('add-recipe', { page: 'recipes' });
};

exports.addRecipe = async (req, res) => {
    const userId = req.session.user.id;
    const { name, description, ingredients, instructions, category, prep_time, cook_time, servings } = req.body;
    const newRecipe = new Recipe(name, description, ingredients, instructions, category, prep_time, cook_time, servings);
    try {
        await Recipe.addRecipe(newRecipe, userId);
        req.flash('success', `Recipe "${name}" added to your recipe book!`);
        res.redirect('/recipes');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.showUpdateRecipeForm = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    try {
        const recipe = await Recipe.getRecipeById(id, userId);
        if (!recipe) { req.flash('error', 'Recipe not found.'); return res.redirect('/recipes'); }
        res.render('update-recipe', { recipe, page: 'recipes' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.updateRecipe = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    const { name, description, ingredients, instructions, category, prep_time, cook_time, servings } = req.body;
    try {
        await Recipe.updateRecipe(id, name, description, ingredients, instructions, category, prep_time, cook_time, servings, userId);
        req.flash('success', `Recipe "${name}" updated!`);
        res.redirect('/recipes');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.deleteRecipe = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    try {
        await Recipe.deleteRecipe(id, userId);
        req.flash('success', 'Recipe deleted.');
        res.redirect('/recipes');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};
