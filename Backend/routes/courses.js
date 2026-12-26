// routes/courses.js
const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Review = require('../models/Review');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const mongoose = require('mongoose');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

// Resolve a course by MongoDB ObjectId or by numeric custom 'id' field
async function resolveCourse(id) {
  let course = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    course = await Course.findById(id);
  }
  if (!course && !isNaN(id)) {
    course = await Course.findOne({ id: parseInt(id, 10) });
  }
  return course;
}

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await resolveCourse(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json(course);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get reviews for a course
router.get('/:id/reviews', async (req, res) => {
  try {
    const course = await resolveCourse(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const reviews = await Review.find({ courseId: course._id }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit a review (one per user per course; must be enrolled)
router.post('/:id/reviews', authenticateToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const ratingNum = Number(rating);

    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Review text is required' });
    }

    const course = await resolveCourse(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const enrolled = await Enrollment.findOne({ userId: req.user.id, courseId: course._id });
    if (!enrolled) {
      return res.status(403).json({ message: 'Enroll in this course before leaving a review' });
    }

    const user = await User.findById(req.user.id);

    const review = await Review.findOneAndUpdate(
      { courseId: course._id, userId: req.user.id },
      { rating: ratingNum, comment: comment.trim(), userName: user?.name || 'Student' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ message: 'Review submitted', review });
  } catch (err) {
    console.error('Error submitting review:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Get all courses (optional)
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/batch', authenticateToken, async (req, res) => {
  const { courseIds } = req.body;
  if (!Array.isArray(courseIds)) {
    return res.status(400).json({ message: 'courseIds must be an array' });
  }

  try {
    const courses = await Course.find({ id: { $in: courseIds } });
    res.json(courses);
  } catch (err) {
    console.error('Error in batch fetch:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
