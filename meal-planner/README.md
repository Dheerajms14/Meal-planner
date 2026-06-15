# 🍽️ Meal Planner v2.0 — With Auth & Sample Data

A full-featured meal planning web app built with Node.js, Express, EJS, and SQLite.

## Features

- ✅ **User Authentication** — Register, login, logout with bcrypt password hashing
- ✅ **Session-based protection** — All pages require login
- ✅ **Flash messages** — Success/error notifications on all actions
- ✅ **Meal Planning** — Add meals to specific days and times (weekly calendar view)
- ✅ **Recipe Book** — Full CRUD for recipes with ingredients & instructions
- ✅ **Shopping Lists** — Create and manage shopping lists
- ✅ **Sample Data** — 25 meals, 10 recipes, 5 shopping lists pre-loaded

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Seed the database with sample data + demo user
node seed.js

# 3. Start the app
npm start
# or for development with auto-reload:
npm run dev
```

Open http://localhost:8000

## Demo Account

| Field    | Value                    |
|----------|--------------------------|
| Email    | demo@mealplanner.com     |
| Password | demo123                  |

## Project Structure

```
meal-planner/
├── index.js              # App entry point (auth middleware, routes, DB)
├── seed.js               # Database seeder (run once)
├── package.json
├── database.db           # SQLite DB (auto-created on first run)
├── controllers/
│   ├── authController.js
│   ├── mealController.js
│   ├── recipeController.js
│   └── shoppingListController.js
├── models/
│   ├── userModel.js
│   ├── mealModel.js
│   ├── recipeModel.js
│   └── shoppingListModel.js
├── routes/
│   ├── authRoutes.js
│   ├── index.js
│   ├── mealRoutes.js
│   ├── recipeRoutes.js
│   └── shoppingListRoutes.js
├── views/
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs
│   ├── partials/
│   │   ├── navbar.ejs
│   │   ├── footer.ejs
│   │   └── flash.ejs
│   ├── index.ejs
│   ├── recipe-book.ejs
│   ├── shopping-list.ejs
│   ├── add-meal.ejs / update-meal.ejs
│   ├── add-recipe.ejs / update-recipe.ejs
│   ├── add-shopping-list.ejs / update-shopping-list.ejs
│   └── 404.ejs
└── public/
    └── css/
        └── styles.css
```

## Auth Flow

1. Unauthenticated users are redirected to `/auth/login`
2. Login validates email + bcrypt password comparison
3. Session stores `{ id, username, email }`
4. All `/`, `/meals`, `/recipes`, `/shopping-lists` routes use `requireLogin` middleware
5. Data is scoped per user — each user sees only their own meals, recipes, and lists
