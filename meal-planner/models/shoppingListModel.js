const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, '../database.db'));

class ShoppingList {
    constructor(name, items) {
        this.name = name;
        this.items = items;
    }

    static getAllShoppingLists(userId) {
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM shopping_lists WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static addShoppingList(shoppingList, userId) {
        return new Promise((resolve, reject) => {
            db.run(
                'INSERT INTO shopping_lists (user_id, name, items) VALUES (?, ?, ?)',
                [userId, shoppingList.name, shoppingList.items],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    static getShoppingListById(id, userId) {
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM shopping_lists WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    static updateShoppingList(id, name, items, userId) {
        return new Promise((resolve, reject) => {
            db.run(
                'UPDATE shopping_lists SET name = ?, items = ? WHERE id = ? AND user_id = ?',
                [name, items, id, userId],
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    }

    static deleteShoppingList(id, userId) {
        return new Promise((resolve, reject) => {
            db.run('DELETE FROM shopping_lists WHERE id = ? AND user_id = ?', [id, userId], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }
}

module.exports = ShoppingList;
