const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, '../database.db'));

class Meal {
    constructor(name, description, category = 'Other', day_of_week = '', meal_time = 'Lunch') {
        this.name = name;
        this.description = description;
        this.category = category;
        this.day_of_week = day_of_week;
        this.meal_time = meal_time;
    }

    static getAllMeals(userId) {
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM meals WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static addMealToDatabase(meal, userId) {
        return new Promise((resolve, reject) => {
            db.run(
                'INSERT INTO meals (user_id, name, description, category, day_of_week, meal_time) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, meal.name, meal.description, meal.category || 'Other', meal.day_of_week || '', meal.meal_time || 'Lunch'],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    static getMealById(id, userId) {
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM meals WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    static updateMeal(id, name, description, category, day_of_week, meal_time, userId) {
        return new Promise((resolve, reject) => {
            db.run(
                'UPDATE meals SET name = ?, description = ?, category = ?, day_of_week = ?, meal_time = ? WHERE id = ? AND user_id = ?',
                [name, description, category || 'Other', day_of_week || '', meal_time || 'Lunch', id, userId],
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    }

    static deleteMeal(id, userId) {
        return new Promise((resolve, reject) => {
            db.run('DELETE FROM meals WHERE id = ? AND user_id = ?', [id, userId], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    static getMealsByDay(userId) {
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM meals WHERE user_id = ? ORDER BY day_of_week, meal_time', [userId], (err, rows) => {
                if (err) reject(err);
                else {
                    const days = { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: [] };
                    rows.forEach(meal => {
                        if (days[meal.day_of_week]) days[meal.day_of_week].push(meal);
                    });
                    resolve(days);
                }
            });
        });
    }
}

module.exports = Meal;
