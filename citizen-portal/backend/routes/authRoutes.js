const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const JWT_SECRET = process.env.JWT_SECRET || 'civicconnectsecretkey';

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, cnic, role } = req.body;

    // Request Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 4) {
      return res.status(400).json({ message: 'Password must be at least 4 characters long' });
    }

    // Determine role (default to citizen)
    const userRole = role === 'admin' ? 'admin' : 'citizen';

    // Validate CNIC for citizens
    if (userRole === 'citizen') {
      if (!cnic) {
        return res.status(400).json({ message: 'CNIC number is required for citizens' });
      }
      
      const cnicRegex = /^[0-9]{5}-[0-9]{7}-[0-9]{1}$|^[0-9]{13}$/;
      if (!cnicRegex.test(cnic)) {
        return res.status(400).json({ message: 'Invalid CNIC format. Format must be xxxxx-xxxxxxx-x or 13 digits.' });
      }

      // Check duplicate CNIC
      const cnicExists = await User.findOne({ cnic });
      if (cnicExists) {
        return res.status(400).json({ message: 'CNIC number is already registered' });
      }
    }

    // Check duplicate email
    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({ message: 'Email address is already registered' });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      cnic: userRole === 'citizen' ? cnic : undefined,
      role: userRole
    });

    await user.save();

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      cnic: user.cnic,
      role: user.role,
      status: user.status,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: error.message || 'Server error during registration' });
  }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Request Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find User
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check if account is suspended
    if (user.status === 'Suspended') {
      return res.status(403).json({ message: 'Your account has been suspended by an administrator.' });
    }

    // Validate Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      cnic: user.cnic,
      role: user.role,
      status: user.status,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  res.status(200).json(req.user);
});

module.exports = router;
