const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');

router.get('/', recipeController.getAllRecipes);
router.get('/add', recipeController.showAddRecipeForm);
router.post('/add', recipeController.addRecipe);
router.get('/update/:id', recipeController.showUpdateRecipeForm);
router.post('/update/:id', recipeController.updateRecipe);
router.post('/delete/:id', recipeController.deleteRecipe);

module.exports = router;
