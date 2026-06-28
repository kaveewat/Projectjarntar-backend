const express = require('express');
const router = express.Router();
const { previewFacultyStudents } = require('../controllers/scrape.controller');
const { auth } = require('../middleware/auth');

// GET /api/scrape/preview — ดึงรายชื่อนักศึกษาจากเว็บมหาลัย (Preview)
router.get('/preview', auth, previewFacultyStudents);

module.exports = router;
