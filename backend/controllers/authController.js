/**
 * controllers/authController.js - Authentication Controller
 * 
 * WHAT: Handles user signup, login, profile fetch, and profile update.
 * HOW:  Uses User model methods for password hashing/comparison and JWT generation.
 * WHY:  Separates business logic from route definitions; keeps controllers slim.
 */

const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

// Helper to send token response
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = user.generateJWT();

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      preferences: user.preferences,
      productivityScore: user.productivityScore,
      streak: user.streak,
      createdAt: user.createdAt,
    },
  });
};

// ─── POST /api/auth/register ───────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
  }

  // Check for existing user
  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
  }

  // Create user
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim())}&backgroundColor=6366f1`,
  });

  sendTokenResponse(user, 201, res, 'Account created successfully!');
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password.' });
  }

  // Find user with password included
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  // Compare password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  // Update last login and streak
  const lastActive = user.streak.lastActive;
  const now = new Date();
  const diffDays = Math.floor((now - lastActive) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    user.streak.current += 1;
    if (user.streak.current > user.streak.longest) {
      user.streak.longest = user.streak.current;
    }
  } else if (diffDays > 1) {
    user.streak.current = 1;
  }
  user.streak.lastActive = now;
  user.lastLogin = now;
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res, 'Login successful!');
});

// ─── GET /api/auth/me ──────────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      preferences: user.preferences,
      productivityScore: user.productivityScore,
      streak: user.streak,
      createdAt: user.createdAt,
    },
  });
});

// ─── PUT /api/auth/profile ─────────────────────────────────────────────────
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, preferences } = req.body;

  const updateData = {};
  if (name) {
    updateData.name = name.trim();
    updateData.avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim())}&backgroundColor=6366f1`;
  }
  if (preferences) {
    updateData.preferences = { ...req.user.preferences, ...preferences };
  }

  const user = await User.findByIdAndUpdate(req.user.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      preferences: user.preferences,
      productivityScore: user.productivityScore,
      streak: user.streak,
    },
  });
});

// ─── PUT /api/auth/change-password ─────────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Please provide current and new passwords.' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
  }

  const user = await User.findById(req.user.id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password changed successfully.' });
});
