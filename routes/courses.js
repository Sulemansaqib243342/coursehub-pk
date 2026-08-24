const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const coursesPath = path.join(__dirname, '../data/courses.json');

// GET all courses
router.get('/', (req, res) => {
  try {
    const data = fs.readFileSync(coursesPath, 'utf-8');
    const courses = JSON.parse(data);
    res.json({ success: true, count: courses.length, courses });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load courses', error: err.message });
  }
});

// GET single course by slug
router.get('/:slug', (req, res) => {
  try {
    const data = fs.readFileSync(coursesPath, 'utf-8');
    const courses = JSON.parse(data);
    const course = courses.find(c => c.slug === req.params.slug);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
