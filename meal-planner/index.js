const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const flash = require('connect-flash');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = 8000;

// Database connection
const db = new sqlite3.Database(path.join(__dirname, 'database.db'), (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        createTables();
    }
});

app.locals.db = db;

function createTables() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS meals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            name TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT DEFAULT 'Other',
            day_of_week TEXT DEFAULT '',
            meal_time TEXT DEFAULT 'Lunch',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS recipes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            name TEXT NOT NULL,
            description TEXT NOT NULL,
            ingredients TEXT NOT NULL,
            instructions TEXT NOT NULL,
            category TEXT DEFAULT 'Main Course',
            prep_time TEXT DEFAULT '',
            cook_time TEXT DEFAULT '',
            servings TEXT DEFAULT '',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS shopping_lists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            name TEXT NOT NULL,
            items TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    });
}

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
    secret: 'd2234fd15cd3e7fac6b8934877bb23e9ec061c0078a8861bcbd7c49ee7ab7342',
    resave: false,
    saveUninitialized: false
}));
app.use(flash());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Make db and user available to all routes/views
app.use((req, res, next) => {
    req.db = db;
    res.locals.currentUser = req.session.user || null;
    res.locals.successMsg = req.flash('success');
    res.locals.errorMsg = req.flash('error');
    next();
});

// Auth middleware
function requireLogin(req, res, next) {
    if (!req.session.user) {
        req.flash('error', 'Please log in to access this page.');
        return res.redirect('/auth/login');
    }
    next();
}

// Routes
const authRoutes = require('./routes/authRoutes');
const indexRoutes = require('./routes/index');
const mealRoutes = require('./routes/mealRoutes');
const recipeRoutes = require('./routes/recipeRoutes');
const shoppingListRoutes = require('./routes/shoppingListRoutes');

app.use('/auth', authRoutes);
app.use('/', requireLogin, indexRoutes);
app.use('/meals', requireLogin, mealRoutes);
app.use('/recipes', requireLogin, recipeRoutes);
app.use('/shopping-lists', requireLogin, shoppingListRoutes);

// 404
app.use((req, res) => {
    res.status(404).render('404', { page: '' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { message: 'Something went wrong!', error: err, page: '' });
});

app.listen(port, () => {
    console.log(`🍽️  Meal Planner is running on http://localhost:${port}`);
});

module.exports = { app, db };
