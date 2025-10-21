const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { authMiddleware, generateToken } = require('../middlewares/authMiddleware');
const bcrypt = require('bcryptjs');

// Change password endpoint
router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // Get user from database
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Check if new password is same as current
    const isNewPasswordSame = await user.isPasswordSame(newPassword);
    if (isNewPasswordSame) {
      return res.status(400).json({ error: 'New password must be different from current password' });
    }

    // Update password using the pre-save hook
    user.password = newPassword;
    await user.save();

    // Generate new token
    const newToken = generateToken(user._id);

    res.json({ 
      message: 'Password changed successfully',
      token: newToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;



