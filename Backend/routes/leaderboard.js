const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/leaderboard
// Ranks users by total learning progress: sum of percentage across all
// their course progress entries. Only users with at least one entry are ranked.
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ 'progress.0': { $exists: true } }, 'name progress');

    const leaderboard = users
      .map((user) => {
        const score = user.progress.reduce((sum, entry) => sum + (entry.percentage || 0), 0);
        const coursesCompleted = user.progress.filter((entry) => entry.percentage >= 100).length;
        return { username: user.name, score, coursesCompleted };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    res.json(leaderboard);
  } catch (err) {
    console.error('Error building leaderboard:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
