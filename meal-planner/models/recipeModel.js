const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, '../database.db'));

class Recipe {
    constructor(name, description, ingredients, instructions, category, prep_time, cook_time, servings) {
        this.name = name;
        this.description = description;
        this.ingredients = ingredients;
        this.instructions = instructions;
        this.category = category || 'Main Course';
        this.prep_time = prep_time || '';
        this.cook_time = cook_time || '';
        this.servings = servings || '';
    }

    static getAllRecipes(userId) {
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM recipes WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static addRecipe(recipe, userId) {
        return new Promise((resolve, reject) => {
            db.run(
                'INSERT INTO recipes (user_id, name, description, ingredients, instructions, category, prep_time, cook_time, servings) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [userId, recipe.name, recipe.description, recipe.ingredients, recipe.instructions, recipe.category, recipe.prep_time, recipe.cook_time, recipe.servings],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    static getRecipeById(id, userId) {
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM recipes WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    static updateRecipe(id, name, description, ingredients, instructions, category, prep_time, cook_time, servings, userId) {
        return new Promise((resolve, reject) => {
            db.run(
                'UPDATE recipes SET name = ?, description = ?, ingredients = ?, instructions = ?, category = ?, prep_time = ?, cook_time = ?, servings = ? WHERE id = ? AND user_id = ?',
                [name, description, ingredients, instructions, category, prep_time, cook_time, servings, id, userId],
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    }

    static deleteRecipe(id, userId) {
        return new Promise((resolve, reject) => {
            db.run('DELETE FROM recipes WHERE id = ? AND user_id = ?', [id, userId], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }
}

module.exports = Recipe;
