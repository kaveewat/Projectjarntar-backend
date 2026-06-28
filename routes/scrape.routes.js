const express = require('express');
const router = express.Router();
const { previewFacultyStudents } = require('../controllers/scrape.controller');
const { protect } = require('../middleware/auth');

// GET /api/scrape/preview — ดึงรายชื่อนักศึกษาจากเว็บมหาลัย (Preview)
router.get('/preview', protect, previewFacultyStudents);

module.exports = router;
