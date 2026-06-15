const ShoppingList = require('../models/shoppingListModel');

exports.getAllShoppingLists = async (req, res) => {
    const userId = req.session.user.id;
    try {
        const shoppingLists = await ShoppingList.getAllShoppingLists(userId);
        res.render('shopping-list', { shoppingLists, page: 'shopping' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.showAddShoppingListForm = (req, res) => {
    res.render('add-shopping-list', { page: 'shopping' });
};

exports.addShoppingList = async (req, res) => {
    const userId = req.session.user.id;
    const { name, items } = req.body;
    const newShoppingList = new ShoppingList(name, items);
    try {
        await ShoppingList.addShoppingList(newShoppingList, userId);
        req.flash('success', `Shopping list "${name}" created!`);
        res.redirect('/shopping-lists');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.showUpdateShoppingListForm = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    try {
        const shoppingList = await ShoppingList.getShoppingListById(id, userId);
        if (!shoppingList) { req.flash('error', 'Shopping list not found.'); return res.redirect('/shopping-lists'); }
        res.render('update-shopping-list', { shoppingList, page: 'shopping' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.updateShoppingList = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    const { name, items } = req.body;
    try {
        await ShoppingList.updateShoppingList(id, name, items, userId);
        req.flash('success', `Shopping list "${name}" updated!`);
        res.redirect('/shopping-lists');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};

exports.deleteShoppingList = async (req, res) => {
    const userId = req.session.user.id;
    const id = req.params.id;
    try {
        await ShoppingList.deleteShoppingList(id, userId);
        req.flash('success', 'Shopping list deleted.');
        res.redirect('/shopping-lists');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Internal Server Error');
    }
};
