const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users
// @access  Public
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user's posts
    const posts = await Post.find({ user: req.params.id })
      .populate('user', 'username name profilePicture')
      .sort({ createdAt: -1 });
    
    res.json({
      user,
      posts
    });
  } catch (err) {
    console.error('Get user error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/users/:id/follow
// @desc    Follow or unfollow a user
// @access  Private
router.post('/:id/follow', auth, async (req, res) => {
  try {
    const userIdToFollow = req.params.id;
    const currentUserId = req.user.id;
    
    console.log('Follow request - User to follow:', userIdToFollow, 'Type:', typeof userIdToFollow);
    console.log('Current user ID:', currentUserId, 'Type:', typeof currentUserId);
    
    // Validate IDs
    if (!userIdToFollow) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    if (!currentUserId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    // Don't allow following yourself
    if (userIdToFollow.toString() === currentUserId.toString()) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    // Find users - mongoose can handle both string and ObjectId
    // Try multiple ways to find the user
    let userToFollow = null;
    let currentUser = null;
    
    // Try to find user to follow
    if (mongoose.Types.ObjectId.isValid(userIdToFollow)) {
      userToFollow = await User.findById(userIdToFollow);
    }
    if (!userToFollow) {
      userToFollow = await User.findOne({ _id: userIdToFollow });
    }
    if (!userToFollow) {
      // Try as string
      userToFollow = await User.findById(userIdToFollow.toString());
    }
    
    // Try to find current user
    if (mongoose.Types.ObjectId.isValid(currentUserId)) {
      currentUser = await User.findById(currentUserId);
    }
    if (!currentUser) {
      currentUser = await User.findOne({ _id: currentUserId });
    }
    if (!currentUser) {
      // Try as string
      currentUser = await User.findById(currentUserId.toString());
    }
    
    // Debug: List all users if not found
    if (!userToFollow || !currentUser) {
      const allUsers = await User.find().select('_id username name');
      console.log('All users in database:', allUsers.map(u => ({
        _id: u._id.toString(),
        id: u._id.toString(),
        username: u.username,
        name: u.name
      })));
      console.log('Looking for user ID:', userIdToFollow);
      console.log('Current user ID from token:', currentUserId);
    }
    
    console.log('User to follow found:', !!userToFollow, 'ID:', userToFollow?._id);
    console.log('Current user found:', !!currentUser, 'ID:', currentUser?._id);
    
    if (!userToFollow) {
      return res.status(404).json({ 
        error: 'User to follow not found',
        details: `Looking for ID: ${userIdToFollow}`
      });
    }
    
    if (!currentUser) {
      return res.status(404).json({ 
        error: 'Current user not found',
        details: `Looking for ID: ${currentUserId}`
      });
    }

    // Convert to strings for comparison
    const followingIds = currentUser.following.map(id => id.toString());
    const isFollowing = followingIds.includes(userIdToFollow.toString());
    
    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(id => id.toString() !== userIdToFollow.toString());
      userToFollow.followers = userToFollow.followers.filter(id => id.toString() !== currentUserId.toString());
    } else {
      // Follow - check if already in array to avoid duplicates
      if (!currentUser.following.some(id => id.toString() === userIdToFollow.toString())) {
        currentUser.following.push(userIdToFollow);
      }
      if (!userToFollow.followers.some(id => id.toString() === currentUserId.toString())) {
        userToFollow.followers.push(currentUserId);
      }
    }
    
    await currentUser.save();
    await userToFollow.save();
    
    res.json({
      message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully',
      following: !isFollowing
    });
  } catch (err) {
    console.error('Follow user error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
  const { name, bio, profilePicture } = req.body;
  
  try {
    // Build profile object
    const profileFields = {};
    if (name) profileFields.name = name;
    if (bio !== undefined) profileFields.bio = bio;
    if (profilePicture) profileFields.profilePicture = profilePicture;
    
    // Update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: profileFields },
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (err) {
    console.error('Update profile error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;