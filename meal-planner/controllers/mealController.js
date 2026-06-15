const Meal = require('../models/mealModel');

exports.getAllMeals = async (req, res) => {
    const userId = req.session.user.id;
    try {
        const meals = await Meal.getAllMeals(userId);
        const mealsByDay = await Meal.getMealsByDay(userId);
        res.render('index', { meals, mealsByDay, page: 'home' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.showAddMealForm = (req, res) => {
    res.render('add-meal', { page: 'meals' });
};

exports.addMeal = async (req, res) => {
    const userId = req.session.user.id;
    const { name, description, category, day_of_week, meal_time } = req.body;
    const newMeal = new Meal(name, description, category, day_of_week, meal_time);
    try {
        await Meal.addMealToDatabase(newMeal, userId);
        req.flash('success', `"${name}" added to your meal plan!`);
        res.redirect('/');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.showUpdateMealForm = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    try {
        const meal = await Meal.getMealById(id, userId);
        if (!meal) { req.flash('error', 'Meal not found.'); return res.redirect('/'); }
        res.render('update-meal', { meal, page: 'meals' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.updateMeal = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    const { name, description, category, day_of_week, meal_time } = req.body;
    try {
        await Meal.updateMeal(id, name, description, category, day_of_week, meal_time, userId);
        req.flash('success', `"${name}" updated successfully!`);
        res.redirect('/');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.deleteMeal = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    try {
        await Meal.deleteMeal(id, userId);
        req.flash('success', 'Meal deleted.');
        res.redirect('/');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};
