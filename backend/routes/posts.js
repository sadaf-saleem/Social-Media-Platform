const express = require('express');
const Post = require('../models/Post');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   GET /api/posts
// @desc    Get all posts
// @access  Public
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username name profilePicture')
      .populate('comments.user', 'username name profilePicture')
      .sort({ createdAt: -1 });
    
    // Add like and comment counts
    const postsWithCounts = posts.map(post => ({
      ...post.toObject(),
      likeCount: post.likes.length,
      commentCount: post.comments.length
    }));
    
    res.json(postsWithCounts);
  } catch (err) {
    console.error('Get posts error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/posts
// @desc    Create a post
// @access  Private
router.post('/', [auth, [
  body('content').not().isEmpty().withMessage('Content is required')
]], async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { content, image } = req.body;

  try {
    // Check if user ID exists
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Create new post
    const post = new Post({
      user: req.user.id,
      content: content.trim(),
      image: image || ''
    });

    // Save post
    await post.save();

    // Populate user info
    const populatedPost = await Post.findById(post._id)
      .populate('user', 'username name profilePicture email');

    // Update user's post count
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { postsCount: 1 }
    });

    res.json(populatedPost);
  } catch (err) {
    console.error('Create post error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// @route   POST /api/posts/:id/like
// @desc    Like or unlike a post
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if already liked
    const likeIndex = post.likes.indexOf(req.user.id);
    
    if (likeIndex > -1) {
      // Unlike
      post.likes.splice(likeIndex, 1);
    } else {
      // Like
      post.likes.push(req.user.id);
    }
    
    await post.save();
    
    // Get updated post
    const updatedPost = await Post.findById(post._id)
      .populate('user', 'username name profilePicture');
    
    res.json({
      ...updatedPost.toObject(),
      likeCount: updatedPost.likes.length
    });
  } catch (err) {
    console.error('Like post error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/posts/:id/comment
// @desc    Add comment to a post
// @access  Private
router.post('/:id/comment', [auth, [
  body('text').not().isEmpty().withMessage('Comment text is required')
]], async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Add comment
    post.comments.unshift({
      user: req.user.id,
      text: req.body.text
    });
    
    await post.save();
    
    // Get updated post with populated comments
    const updatedPost = await Post.findById(post._id)
      .populate('user', 'username name profilePicture')
      .populate('comments.user', 'username name profilePicture');
    
    res.json(updatedPost);
  } catch (err) {
    console.error('Add comment error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user.id) {
      return res.status(401).json({ error: 'Not authorized' });
    }

    // Update user's post count
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { postsCount: -1 }
    });

    await post.deleteOne();
    
    res.json({ message: 'Post removed' });
  } catch (err) {
    console.error('Delete post error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;