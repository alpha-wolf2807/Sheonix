const express = require('express');
const { CommunityPost, User } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/posts', async (req, res) => {
  const posts = await CommunityPost.find().sort({ createdAt: -1 }).limit(50);
  res.json(posts);
});

router.post('/posts', async (req, res) => {
  const user = await User.findById(req.user.userId);
  const post = await CommunityPost.create({
    authorId: req.user.userId,
    authorName: user?.name,
    content: req.body.content,
    verifiedBadge: ['nurse', 'doctor'].includes(req.user.role)
  });
  res.status(201).json(post);
});

module.exports = router;
