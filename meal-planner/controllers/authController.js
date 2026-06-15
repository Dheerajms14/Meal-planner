const User = require('../models/userModel');

exports.showLogin = (req, res) => {
    if (req.session.user) return res.redirect('/');
    res.render('auth/login', { page: 'login' });
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findByEmail(email);
        if (!user) {
            req.flash('error', 'No account found with that email.');
            return res.redirect('/auth/login');
        }
        const valid = await User.verifyPassword(password, user.password);
        if (!valid) {
            req.flash('error', 'Incorrect password.');
            return res.redirect('/auth/login');
        }
        req.session.user = { id: user.id, username: user.username, email: user.email };
        req.flash('success', `Welcome back, ${user.username}! 🍽️`);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Something went wrong. Please try again.');
        res.redirect('/auth/login');
    }
};

exports.showRegister = (req, res) => {
    if (req.session.user) return res.redirect('/');
    res.render('auth/register', { page: 'register' });
};

exports.register = async (req, res) => {
    const { username, email, password, confirmPassword } = req.body;
    if (password !== confirmPassword) {
        req.flash('error', 'Passwords do not match.');
        return res.redirect('/auth/register');
    }
    if (password.length < 6) {
        req.flash('error', 'Password must be at least 6 characters.');
        return res.redirect('/auth/register');
    }
    try {
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            req.flash('error', 'An account with that email already exists.');
            return res.redirect('/auth/register');
        }
        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            req.flash('error', 'That username is already taken.');
            return res.redirect('/auth/register');
        }
        await User.createUser(username, email, password);
        req.flash('success', 'Account created! Please log in.');
        res.redirect('/auth/login');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Registration failed. Please try again.');
        res.redirect('/auth/register');
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/auth/login');
    });
};
