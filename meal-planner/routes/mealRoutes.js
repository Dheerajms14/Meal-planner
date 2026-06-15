const express = require('express');
const router = express.Router();
const mealController = require('../controllers/mealController');

router.get('/', mealController.getAllMeals);
router.get('/add', mealController.showAddMealForm);
router.post('/add', mealController.addMeal);
router.get('/update/:id', mealController.showUpdateMealForm);
router.post('/update/:id', mealController.updateMeal);
router.post('/delete/:id', mealController.deleteMeal);

module.exports = router;
