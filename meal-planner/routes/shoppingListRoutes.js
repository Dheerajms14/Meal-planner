const express = require('express');
const router = express.Router();
const shoppingListController = require('../controllers/shoppingListController');

router.get('/', shoppingListController.getAllShoppingLists);
router.get('/add', shoppingListController.showAddShoppingListForm);
router.post('/add', shoppingListController.addShoppingList);
router.get('/update/:id', shoppingListController.showUpdateShoppingListForm);
router.post('/update/:id', shoppingListController.updateShoppingList);
router.post('/delete/:id', shoppingListController.deleteShoppingList);

module.exports = router;
