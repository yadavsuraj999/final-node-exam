const User = require('../models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const SECRET_KEY = process.env.JWT_SECRET || 'secret-culinary-key';

exports.registerUser = async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const newUser = new User({ username, password, role: role || 'user' });
        await newUser.save();
        res.redirect('/login');
    } catch (err) {
        console.error('Registration error:', err);
        res.status(400).send('Error during registration: ' + err.message);
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).send('Invalid credentials');
        }

        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role },
            SECRET_KEY,
            { expiresIn: '1h' }
        );

        res.cookie('token', token, { httpOnly: true });
        res.redirect('/');
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).send('Server Error');
    }
};

exports.logoutUser = (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
};
