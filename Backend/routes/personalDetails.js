const express = require('express');
const router = express.Router();
const multer = require('multer');
const PersonalDetails = require('../models/PersonalDetails');
const authenticateToken = require('../middlewares/auth');

// Multer setup for resume upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/resumes'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Get the logged-in user's own personal details
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const details = await PersonalDetails.findOne({ userId: req.user.id });
    if (!details) return res.status(404).json({ message: 'Profile not found' });
    res.json(details);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

// Create or update the logged-in user's own personal details
router.post('/me', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    const {
      age, collegeOrSchool, passingYear,
      interestedAreas, about, dob, role, github, linkedin, phone
    } = req.body;

    const updateData = {
      age,
      collegeOrSchool,
      passingYear,
      interestedAreas: interestedAreas ? JSON.parse(interestedAreas) : [],
      about,
      dob,
      role,
      github,
      linkedin,
      phone
    };

    if (role === 'college' && req.file) {
      updateData.resume = req.file.path;
    }

    const existing = await PersonalDetails.findOneAndUpdate(
      { userId: req.user.id },
      updateData,
      { upsert: true, new: true }
    );

    res.status(200).json({ message: 'Profile updated', data: existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while updating profile' });
  }
});

module.exports = router;
