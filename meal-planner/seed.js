/**
 * Seed script — creates demo user + 25 meals, 10 recipes, 5 shopping lists
 * Run: node seed.js
 */

const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'database.db'));

async function seed() {
    console.log('🌱 Seeding database...');

    // Create tables first
    await run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    await run(`CREATE TABLE IF NOT EXISTS meals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL DEFAULT 1,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT DEFAULT 'Other',
        day_of_week TEXT DEFAULT '',
        meal_time TEXT DEFAULT 'Lunch',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    await run(`CREATE TABLE IF NOT EXISTS recipes (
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
    await run(`CREATE TABLE IF NOT EXISTS shopping_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL DEFAULT 1,
        name TEXT NOT NULL,
        items TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 10);
    try {
        await run(
            `INSERT OR IGNORE INTO users (username, email, password) VALUES (?, ?, ?)`,
            ['demo_chef', 'demo@mealplanner.com', hashedPassword]
        );
        console.log('✅ Demo user created: demo@mealplanner.com / demo123');
    } catch (e) { console.log('ℹ️  Demo user already exists'); }

    const userId = await get(`SELECT id FROM users WHERE email = 'demo@mealplanner.com'`);
    const uid = userId.id;

    // Clear existing seed data for this user
    await run(`DELETE FROM meals WHERE user_id = ?`, [uid]);
    await run(`DELETE FROM recipes WHERE user_id = ?`, [uid]);
    await run(`DELETE FROM shopping_lists WHERE user_id = ?`, [uid]);

    // ===== 25 MEALS =====
    const meals = [
        // Monday
        { name: 'Avocado Toast', description: 'Sourdough toast topped with smashed avocado, poached egg, and red chili flakes', category: 'Breakfast', day_of_week: 'Monday', meal_time: 'Breakfast' },
        { name: 'Grilled Chicken Caesar', description: 'Classic Caesar salad with grilled chicken breast, croutons, and house dressing', category: 'Salad', day_of_week: 'Monday', meal_time: 'Lunch' },
        { name: 'Spaghetti Bolognese', description: 'Rich beef and tomato ragù slow-cooked for 2 hours, served over al dente spaghetti', category: 'Pasta', day_of_week: 'Monday', meal_time: 'Dinner' },
        // Tuesday
        { name: 'Greek Yogurt Parfait', description: 'Layered Greek yogurt with granola, fresh berries, and a drizzle of honey', category: 'Breakfast', day_of_week: 'Tuesday', meal_time: 'Breakfast' },
        { name: 'Chicken Tikka Masala', description: 'Tender chicken in a creamy tomato-spiced sauce, served with basmati rice', category: 'Main Course', day_of_week: 'Tuesday', meal_time: 'Dinner' },
        // Wednesday
        { name: 'Overnight Oats', description: 'Oats soaked overnight in almond milk with chia seeds, banana slices, and peanut butter', category: 'Breakfast', day_of_week: 'Wednesday', meal_time: 'Breakfast' },
        { name: 'BLT Sandwich', description: 'Crispy bacon, fresh lettuce, and ripe tomatoes on toasted bread with mayo', category: 'Sandwich', day_of_week: 'Wednesday', meal_time: 'Lunch' },
        { name: 'Salmon with Roasted Veg', description: 'Pan-seared Atlantic salmon with a lemon-herb crust and seasonal roasted vegetables', category: 'Main Course', day_of_week: 'Wednesday', meal_time: 'Dinner' },
        // Thursday
        { name: 'Scrambled Eggs & Toast', description: 'Fluffy scrambled eggs with chives, side of whole-grain toast and orange juice', category: 'Breakfast', day_of_week: 'Thursday', meal_time: 'Breakfast' },
        { name: 'Quinoa Power Bowl', description: 'Protein-packed quinoa bowl with roasted chickpeas, kale, cucumber, and tahini dressing', category: 'Salad', day_of_week: 'Thursday', meal_time: 'Lunch' },
        { name: 'Beef Tacos', description: 'Seasoned ground beef in corn tortillas with pico de gallo, guacamole, and sour cream', category: 'Main Course', day_of_week: 'Thursday', meal_time: 'Dinner' },
        // Friday
        { name: 'Banana Smoothie Bowl', description: 'Thick blended banana smoothie base topped with granola, coconut flakes, and kiwi', category: 'Breakfast', day_of_week: 'Friday', meal_time: 'Breakfast' },
        { name: 'Margherita Pizza', description: 'Thin-crust pizza with San Marzano tomatoes, fresh mozzarella, and basil leaves', category: 'Main Course', day_of_week: 'Friday', meal_time: 'Dinner' },
        // Saturday
        { name: 'Pancakes with Maple Syrup', description: 'Fluffy buttermilk pancakes stacked high with fresh strawberries and real maple syrup', category: 'Breakfast', day_of_week: 'Saturday', meal_time: 'Breakfast' },
        { name: 'Fish & Chips', description: 'Beer-battered cod fillets with thick-cut chips, mushy peas, and tartar sauce', category: 'Main Course', day_of_week: 'Saturday', meal_time: 'Lunch' },
        { name: 'BBQ Ribs', description: 'Slow-cooked pork ribs glazed with smoky BBQ sauce, served with coleslaw', category: 'Main Course', day_of_week: 'Saturday', meal_time: 'Dinner' },
        // Sunday
        { name: 'Full English Breakfast', description: 'Bacon, eggs, sausages, baked beans, grilled tomato, mushrooms, and toast', category: 'Breakfast', day_of_week: 'Sunday', meal_time: 'Breakfast' },
        { name: 'Roast Chicken Sunday', description: 'Herb-stuffed roast chicken with roast potatoes, gravy, and steamed seasonal vegetables', category: 'Main Course', day_of_week: 'Sunday', meal_time: 'Dinner' },
        // No-day assigned (anytime meals)
        { name: 'Mushroom Risotto', description: 'Creamy Arborio rice with mixed wild mushrooms, parmesan, and truffle oil', category: 'Pasta', day_of_week: '', meal_time: 'Dinner' },
        { name: 'Veggie Stir Fry', description: 'Colourful mix of bell peppers, broccoli, snap peas, and tofu in a ginger-soy sauce', category: 'Vegetarian', day_of_week: '', meal_time: 'Dinner' },
        { name: 'Prawn Fried Rice', description: 'Egg fried rice with juicy prawns, spring onions, and a drizzle of sesame oil', category: 'Main Course', day_of_week: '', meal_time: 'Dinner' },
        { name: 'Tomato Soup & Croutons', description: 'Velvety blended tomato soup with basil oil and homemade sourdough croutons', category: 'Soup', day_of_week: '', meal_time: 'Lunch' },
        { name: 'Club Sandwich', description: 'Triple-decker with turkey, bacon, egg, cheese, lettuce, tomato, and mayo', category: 'Sandwich', day_of_week: '', meal_time: 'Lunch' },
        { name: 'Lentil Dahl', description: 'Spiced red lentil dahl with coconut milk, served with naan and coriander chutney', category: 'Vegetarian', day_of_week: '', meal_time: 'Dinner' },
        { name: 'Caesar Wrap', description: 'Grilled chicken, romaine, parmesan, and Caesar dressing wrapped in a warm tortilla', category: 'Sandwich', day_of_week: '', meal_time: 'Lunch' },
    ];

    for (const m of meals) {
        await run(
            `INSERT INTO meals (user_id, name, description, category, day_of_week, meal_time) VALUES (?, ?, ?, ?, ?, ?)`,
            [uid, m.name, m.description, m.category, m.day_of_week, m.meal_time]
        );
    }
    console.log(`✅ ${meals.length} meals added`);

    // ===== 10 RECIPES =====
    const recipes = [
        {
            name: 'Classic Spaghetti Bolognese',
            description: 'An Italian family classic — rich, hearty meat sauce that improves the longer it cooks.',
            ingredients: '400g spaghetti\n500g beef mince\n1 onion, finely diced\n3 garlic cloves, minced\n2 tins chopped tomatoes\n2 tbsp tomato paste\n1 carrot, grated\n1 celery stalk, diced\n150ml red wine\n1 tsp dried oregano\n1 tsp dried basil\nSalt & pepper\nOlive oil\nParmesan to serve',
            instructions: '1. Heat olive oil in a large pan. Sauté onion, carrot, and celery until soft (8 min).\n2. Add garlic and cook 1 minute.\n3. Brown the beef mince, breaking it apart.\n4. Pour in red wine and cook until reduced by half.\n5. Add tomato paste, tinned tomatoes, herbs, salt & pepper.\n6. Simmer on low heat for 45 minutes, stirring occasionally.\n7. Cook spaghetti al dente. Serve with sauce and grated parmesan.',
            category: 'Pasta', prep_time: '15 min', cook_time: '60 min', servings: '4'
        },
        {
            name: 'Chicken Tikka Masala',
            description: 'Creamy, fragrant Indian curry with tender marinated chicken. A crowd-pleasing favourite.',
            ingredients: '700g chicken breast, cubed\n200ml plain yoghurt\n2 tbsp tikka masala paste\n1 onion, diced\n3 garlic cloves\n1 inch ginger, grated\n400ml coconut milk\n400g tinned tomatoes\n2 tsp garam masala\n1 tsp cumin\n1 tsp turmeric\nFresh coriander\nBasmati rice to serve',
            instructions: '1. Marinate chicken in yoghurt and tikka paste for at least 30 minutes.\n2. Grill or pan-fry marinated chicken until charred. Set aside.\n3. Sauté onion in oil until golden. Add garlic and ginger.\n4. Stir in spices and cook 2 minutes.\n5. Add tinned tomatoes, simmer 10 minutes.\n6. Pour in coconut milk, return chicken to pan.\n7. Simmer 20 minutes. Garnish with fresh coriander. Serve with rice.',
            category: 'Main Course', prep_time: '40 min', cook_time: '35 min', servings: '4'
        },
        {
            name: 'Avocado Toast with Poached Egg',
            description: 'The ultimate brunch — creamy avocado on crusty toast topped with a perfectly runny egg.',
            ingredients: '2 slices sourdough bread\n1 ripe avocado\n2 large eggs\n1 tbsp white wine vinegar\nRed chili flakes\nSalt & black pepper\nLemon juice\nFeta cheese (optional)',
            instructions: '1. Toast sourdough until golden and crispy.\n2. Mash avocado with lemon juice, salt, and pepper.\n3. Spread avocado mixture on toast.\n4. Bring a pan of water to a gentle simmer. Add vinegar.\n5. Crack egg into a small cup. Swirl the water and slide in egg.\n6. Poach for 3 minutes for a runny yolk.\n7. Top toast with poached egg. Sprinkle chili flakes and seasoning.',
            category: 'Breakfast', prep_time: '5 min', cook_time: '8 min', servings: '1'
        },
        {
            name: 'Mushroom Risotto',
            description: 'Silky, creamy risotto with earthy mushrooms and a hit of truffle oil. Restaurant quality at home.',
            ingredients: '300g Arborio rice\n500g mixed mushrooms, sliced\n1.2L vegetable stock (hot)\n1 onion, finely diced\n3 garlic cloves\n150ml white wine\n80g parmesan, grated\n2 tbsp butter\nTruffle oil\nFresh thyme\nSalt & pepper',
            instructions: '1. Sauté onion in butter until translucent. Add garlic and thyme.\n2. Add rice and toast for 2 minutes, stirring constantly.\n3. Pour in white wine and stir until absorbed.\n4. Add hot stock one ladle at a time, stirring between each addition (25 min total).\n5. Meanwhile, pan-fry mushrooms in butter until golden.\n6. When rice is creamy and al dente, stir in mushrooms and parmesan.\n7. Drizzle with truffle oil. Season and serve immediately.',
            category: 'Vegetarian', prep_time: '10 min', cook_time: '30 min', servings: '4'
        },
        {
            name: 'Beef Tacos',
            description: 'Quick, flavourful tacos with well-seasoned beef and fresh toppings — a weeknight winner.',
            ingredients: '500g beef mince\n8 small corn tortillas\n1 onion, diced\n2 garlic cloves\n1 tbsp cumin\n1 tbsp chili powder\n1 tsp paprika\nSalt\n1 tin black beans, drained\nLettuce, shredded\n2 tomatoes, diced\n1 avocado\nSour cream\nLime wedges\nCheddar cheese, grated',
            instructions: '1. Brown beef mince with onion and garlic.\n2. Add cumin, chili powder, paprika, and salt. Cook 3 minutes.\n3. Stir in black beans and warm through.\n4. Mash avocado with lime juice and salt for quick guacamole.\n5. Warm tortillas in a dry pan or microwave.\n6. Fill tortillas with beef mixture.\n7. Top with lettuce, tomato, guacamole, sour cream, and cheese.',
            category: 'Main Course', prep_time: '10 min', cook_time: '15 min', servings: '4'
        },
        {
            name: 'Margherita Pizza',
            description: 'Simple, perfect Neapolitan pizza. Great dough and quality ingredients make all the difference.',
            ingredients: '500g strong bread flour\n7g instant yeast\n1 tsp sugar\n1 tsp salt\n300ml warm water\n2 tbsp olive oil\n400g San Marzano tomatoes, crushed\n300g fresh mozzarella\nFresh basil leaves\nExtra virgin olive oil',
            instructions: '1. Mix flour, yeast, sugar, and salt. Add water and olive oil. Knead 10 minutes.\n2. Cover and prove 1 hour until doubled in size.\n3. Preheat oven to 250°C with a baking tray inside.\n4. Stretch dough into a thin circle.\n5. Spread crushed tomatoes, tear over mozzarella.\n6. Bake 10-12 minutes until crust is golden and cheese is bubbling.\n7. Remove from oven, add fresh basil and a drizzle of olive oil.',
            category: 'Main Course', prep_time: '20 min', cook_time: '12 min', servings: '2'
        },
        {
            name: 'Fluffy Buttermilk Pancakes',
            description: 'Light, thick, and fluffy American-style pancakes that make any morning feel special.',
            ingredients: '250g plain flour\n2 tsp baking powder\n1 tsp bicarbonate of soda\n2 tbsp sugar\nPinch of salt\n300ml buttermilk\n2 large eggs\n2 tbsp melted butter\nButter for frying\nMaple syrup to serve\nFresh strawberries',
            instructions: '1. Whisk together flour, baking powder, bicarb, sugar, and salt.\n2. In a separate bowl, whisk buttermilk, eggs, and melted butter.\n3. Pour wet into dry and mix until just combined — lumps are fine, do not overmix.\n4. Heat a non-stick pan over medium heat. Add a small knob of butter.\n5. Pour ¼ cup of batter per pancake. Cook until bubbles form on surface (2-3 min).\n6. Flip and cook 1-2 more minutes until golden.\n7. Serve stacked with maple syrup and fresh strawberries.',
            category: 'Breakfast', prep_time: '10 min', cook_time: '20 min', servings: '4'
        },
        {
            name: 'Lemon Herb Salmon',
            description: 'Elegant pan-seared salmon with a bright lemon-herb crust. Ready in under 20 minutes.',
            ingredients: '4 salmon fillets (skin on)\n2 lemons (zest of 1, juice of both)\n3 garlic cloves, minced\n2 tbsp fresh parsley, chopped\n1 tbsp fresh dill\n2 tbsp olive oil\nSalt & pepper\nCapers (optional)\nRoasted vegetables to serve',
            instructions: '1. Pat salmon dry. Season with salt and pepper.\n2. Mix lemon zest, garlic, parsley, and dill with 1 tbsp olive oil.\n3. Press herb mixture onto the top of each fillet.\n4. Heat remaining oil in an oven-proof pan over high heat.\n5. Sear salmon skin-side up for 3 minutes until golden.\n6. Flip and cook 2 more minutes. Finish in 200°C oven for 4 minutes.\n7. Squeeze lemon juice over. Scatter capers if using. Serve with veg.',
            category: 'Main Course', prep_time: '10 min', cook_time: '10 min', servings: '4'
        },
        {
            name: 'Veggie Stir Fry with Tofu',
            description: 'Vibrant, protein-packed stir fry that comes together in 15 minutes on a single wok.',
            ingredients: '400g firm tofu, pressed and cubed\n1 red bell pepper, sliced\n1 yellow bell pepper, sliced\n1 head broccoli, cut into florets\n200g snap peas\n2 carrots, julienned\n3 garlic cloves\n1 inch ginger, grated\n3 tbsp soy sauce\n1 tbsp sesame oil\n1 tbsp hoisin sauce\n1 tsp cornflour mixed with 2 tbsp water\nSesame seeds\nSteamed rice to serve',
            instructions: '1. Pan-fry tofu in oil until golden on all sides. Set aside.\n2. In a wok on high heat, add oil. Stir fry garlic and ginger for 30 seconds.\n3. Add harder vegetables first (carrot, broccoli). Toss constantly for 3 minutes.\n4. Add peppers and snap peas. Cook 2 more minutes.\n5. Return tofu to wok. Add soy sauce, hoisin, and sesame oil.\n6. Pour in cornflour mixture to thicken the sauce.\n7. Toss everything together. Scatter sesame seeds. Serve over steamed rice.',
            category: 'Vegetarian', prep_time: '15 min', cook_time: '15 min', servings: '3'
        },
        {
            name: 'Classic Tomato Soup',
            description: 'Smooth, velvety tomato soup made from scratch. Perfect with crusty bread on a cold day.',
            ingredients: '1kg ripe tomatoes, halved\n1 onion, roughly chopped\n4 garlic cloves\n500ml vegetable stock\n2 tbsp tomato paste\n1 tsp sugar\nFresh basil\n2 tbsp olive oil\nSalt & pepper\n100ml double cream (optional)\nSourdough croutons to serve',
            instructions: '1. Roast tomatoes and garlic at 200°C for 25 minutes until caramelised.\n2. Sauté onion in olive oil until soft.\n3. Add roasted tomatoes, garlic, tomato paste, and stock to the pot.\n4. Simmer together for 15 minutes.\n5. Blend until completely smooth. Pass through a sieve for silky texture.\n6. Season with salt, pepper, and sugar. Stir in cream if using.\n7. Ladle into bowls, drizzle with olive oil, top with basil and croutons.',
            category: 'Soup', prep_time: '10 min', cook_time: '45 min', servings: '4'
        },
    ];

    for (const r of recipes) {
        await run(
            `INSERT INTO recipes (user_id, name, description, ingredients, instructions, category, prep_time, cook_time, servings) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [uid, r.name, r.description, r.ingredients, r.instructions, r.category, r.prep_time, r.cook_time, r.servings]
        );
    }
    console.log(`✅ ${recipes.length} recipes added`);

    // ===== 5 SHOPPING LISTS =====
    const lists = [
        {
            name: 'Weekly Groceries — Week 1',
            items: `Chicken breast (1kg)
Beef mince (500g)
Salmon fillets (4x)
Eggs (12)
Whole milk (2L)
Greek yoghurt (500g)
Cheddar cheese (200g)
Parmesan (100g)
Sourdough bread (loaf)
Avocados (3)
Bananas (bunch)
Strawberries (250g)
Cherry tomatoes (punnet)
Spinach (bag)
Broccoli (1 head)
Bell peppers (3 mixed)
Garlic (1 bulb)
Ginger (1 knob)
Lemons (4)
Onions (1kg bag)
Spaghetti (500g)
Arborio rice (400g)
Tinned tomatoes (x3)
Coconut milk (400ml)
Olive oil (1L)
Soy sauce
Maple syrup`
        },
        {
            name: 'Baking & Weekend Prep',
            items: `Strong bread flour (1kg)
Plain flour (1kg)
Instant yeast (sachet x3)
Bicarbonate of soda
Baking powder
Caster sugar (500g)
Buttermilk (1L)
Unsalted butter (500g)
Dark chocolate (200g)
Vanilla extract
Rolled oats (1kg)
Chia seeds (200g)
Honey (jar)
Granola (400g)
Almond milk (1L)
Peanut butter (jar)`
        },
        {
            name: 'Italian Night Ingredients',
            items: `San Marzano tomatoes (x2 tins)
Fresh mozzarella (300g)
Spaghetti (500g)
Penne (500g)
Lasagne sheets
Beef mince (750g)
Pancetta (100g)
Red wine (bottle)
Tomato paste (tube)
Fresh basil (pot)
Fresh parsley
Parmesan (200g)
Extra virgin olive oil
Truffle oil (small bottle)
Mixed mushrooms (500g)
Arborio rice (400g)`
        },
        {
            name: 'Taco & Mexican Night',
            items: `Corn tortillas (16 pack)
Beef mince (500g)
Tinned black beans (x2)
Tinned kidney beans
Sour cream (200ml)
Cheddar cheese (200g)
Avocados (4)
Limes (6)
Fresh coriander
Roma tomatoes (4)
Red onion (2)
Jalapeños
Cumin (ground)
Chili powder
Smoked paprika
Lettuce (1 head)`
        },
        {
            name: 'Healthy Week Essentials',
            items: `Quinoa (500g)
Tinned chickpeas (x3)
Kale (bag)
Cucumber (2)
Cherry tomatoes (2 punnets)
Tahini (jar)
Lemons (6)
Firm tofu (400g)
Snap peas (200g)
Carrots (1kg bag)
Red cabbage (1)
Edamame (frozen, 400g)
Sesame seeds
Soy sauce (large bottle)
Sesame oil
Hoisin sauce
Brown rice (1kg)
Hummus (2 tubs)
Rice cakes
Almond butter`
        }
    ];

    for (const l of lists) {
        await run(
            `INSERT INTO shopping_lists (user_id, name, items) VALUES (?, ?, ?)`,
            [uid, l.name, l.items]
        );
    }
    console.log(`✅ ${lists.length} shopping lists added`);

    console.log('\n🎉 Seed complete! Log in with:');
    console.log('   Email:    demo@mealplanner.com');
    console.log('   Password: demo123\n');

    db.close();
}

function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
}

function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

seed().catch(console.error);
