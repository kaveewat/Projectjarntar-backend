const Student = require('../models/Student');
const Alumni = require('../models/Alumni');
const Advisor = require('../models/Advisor');
const GraduateProject = require('../models/GraduateProject');
const csv = require('csv-parser');
const { Parser } = require('json2csv');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// @desc    Import students from CSV/Excel
// @route   POST /api/data/import/students
// @access  Private (Admin)
exports.importStudents = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded' 
      });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let students = [];

    // Helper to safely clean up uploaded file
    const cleanupFile = () => {
      try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
    };

    if (ext === '.csv') {
      // Check file exists before creating stream
      if (!fs.existsSync(filePath)) {
        return res.status(400).json({
          success: false,
          message: 'Uploaded file not found'
        });
      }
      // Parse CSV
      const results = [];
      fs.createReadStream(filePath)
        .on('error', (err) => {
          cleanupFile();
          if (!res.headersSent) {
            res.status(500).json({
              success: false,
              message: 'Error reading CSV file',
              error: err.message
            });
          }
        })
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          try {
            students = results;
            await processStudentImport(students, res);
          } finally {
            cleanupFile();
          }
        })
        .on('error', (err) => {
          cleanupFile();
          if (!res.headersSent) {
            res.status(500).json({
              success: false,
              message: 'Error parsing CSV file',
              error: err.message
            });
          }
        });
    } else if (ext === '.xlsx' || ext === '.xls') {
      // Parse Excel
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      students = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      await processStudentImport(students, res);
      cleanupFile();
    } else {
      cleanupFile();
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid file format. Only CSV and Excel files are supported.' 
      });
    }

  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error importing students',
      error: error.message 
    });
  }
};

// Map Thai/alternative column names to English field names
const STUDENT_COLUMN_MAP = {
  // Thai column names
  'รหัสนักศึกษา': 'student_id',
  'รหัส': 'student_id',
  'ชื่อ': 'first_name',
  'ชื่อจริง': 'first_name',
  'นามสกุล': 'last_name',
  'คณะ': 'faculty',
  'สาขา': 'department',
  'สาขาวิชา': 'department',
  'ชั้นปี': 'year',
  'ปี': 'year',
  'อีเมล': 'email',
  'อีเมลล์': 'email',
  'เบอร์โทร': 'phone',
  'เบอร์โทรศัพท์': 'phone',
  'โทรศัพท์': 'phone',
  'สถานะ': 'status',
  // English alternatives (case-insensitive handled below)
  'studentid': 'student_id',
  'student id': 'student_id',
  'firstname': 'first_name',
  'first name': 'first_name',
  'lastname': 'last_name',
  'last name': 'last_name',
};

function mapStudentColumns(row) {
  const mapped = {};
  for (const [key, value] of Object.entries(row)) {
    const trimmedKey = key.trim();
    // Try exact match first
    const mappedKey = STUDENT_COLUMN_MAP[trimmedKey] 
      || STUDENT_COLUMN_MAP[trimmedKey.toLowerCase()] 
      || trimmedKey; // fallback to original key
    
    // Clean value
    const cleanValue = typeof value === 'string' ? value.trim() : value;
    if (cleanValue !== '' && cleanValue !== undefined && cleanValue !== null) {
      mapped[mappedKey] = cleanValue;
    }
  }
  // Convert year to number if present
  if (mapped.year) {
    mapped.year = parseInt(mapped.year, 10);
  }
  return mapped;
}

async function processStudentImport(students, res) {
  const results = {
    success: [],
    errors: []
  };

  for (const rawData of students) {
    try {
      const studentData = mapStudentColumns(rawData);
      await Student.create(studentData);
      results.success.push(studentData.student_id || 'N/A');
    } catch (error) {
      results.errors.push({
        student_id: rawData.student_id || rawData['รหัสนักศึกษา'] || rawData['รหัส'] || 'ไม่ระบุ',
        error: error.message
      });
    }
  }

  res.json({
    success: true,
    message: 'Import completed',
    data: {
      successCount: results.success.length,
      errorCount: results.errors.length,
      errors: results.errors
    }
  });
}

// @desc    Import alumni from CSV/Excel
// @route   POST /api/data/import/alumni
// @access  Private (Admin)
exports.importAlumni = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let alumni = [];

    const cleanupFile = () => {
      try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
    };

    if (ext === '.csv') {
      if (!fs.existsSync(filePath)) return res.status(400).json({ success: false, message: 'File not found' });
      const results = [];
      fs.createReadStream(filePath)
        .on('error', (err) => { cleanupFile(); if (!res.headersSent) res.status(500).json({ success: false, message: 'Error reading CSV' }); })
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          try { await processAlumniImport(results, res); } finally { cleanupFile(); }
        });
    } else if (ext === '.xlsx' || ext === '.xls') {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      alumni = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      await processAlumniImport(alumni, res);
      cleanupFile();
    } else {
      cleanupFile();
      return res.status(400).json({ success: false, message: 'Invalid file format' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error importing alumni', error: error.message });
  }
};

const ALUMNI_COLUMN_MAP = {
  'รหัสศิษย์เก่า': 'alumni_id',
  'รหัส': 'alumni_id',
  'ชื่อ': 'first_name',
  'นามสกุล': 'last_name',
  'คณะ': 'faculty',
  'สาขาวิชา': 'department',
  'สาขา': 'department',
  'ปีที่สำเร็จการศึกษา': 'graduation_year',
  'สถานที่ทำงาน': 'workplace',
  'ตำแหน่ง': 'position',
  'อีเมล': 'email',
  'เบอร์โทร': 'phone'
};

function mapAlumniColumns(row) {
  const mapped = { contact_info: {} };
  for (const [key, value] of Object.entries(row)) {
    const trimmedKey = key.trim();
    const mappedKey = ALUMNI_COLUMN_MAP[trimmedKey] || ALUMNI_COLUMN_MAP[trimmedKey.toLowerCase()] || trimmedKey;
    const cleanValue = typeof value === 'string' ? value.trim() : value;
    if (cleanValue !== '' && cleanValue !== undefined && cleanValue !== null) {
      if (mappedKey === 'email') mapped.contact_info.email = cleanValue;
      else if (mappedKey === 'phone') mapped.contact_info.phone = cleanValue;
      else mapped[mappedKey] = cleanValue;
    }
  }
  if (mapped.graduation_year) mapped.graduation_year = parseInt(mapped.graduation_year, 10);
  return mapped;
}

async function processAlumniImport(alumniList, res) {
  const results = { success: [], errors: [] };
  for (const rawData of alumniList) {
    try {
      const alumniData = mapAlumniColumns(rawData);
      await Alumni.create(alumniData);
      results.success.push(alumniData.alumni_id || 'N/A');
    } catch (error) {
      results.errors.push({ student_id: rawData.alumni_id || rawData['รหัสศิษย์เก่า'] || 'ไม่ระบุ', error: error.message });
    }
  }
  res.json({ success: true, message: 'Import completed', data: { successCount: results.success.length, errorCount: results.errors.length, errors: results.errors } });
}

// @desc    Import advisors from CSV/Excel
// @route   POST /api/data/import/advisors
// @access  Private (Admin)
exports.importAdvisors = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let advisors = [];

    const cleanupFile = () => {
      try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
    };

    if (ext === '.csv') {
      if (!fs.existsSync(filePath)) return res.status(400).json({ success: false, message: 'File not found' });
      const results = [];
      fs.createReadStream(filePath)
        .on('error', (err) => { cleanupFile(); if (!res.headersSent) res.status(500).json({ success: false, message: 'Error reading CSV' }); })
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          try { await processAdvisorImport(results, res); } finally { cleanupFile(); }
        });
    } else if (ext === '.xlsx' || ext === '.xls') {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      advisors = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      await processAdvisorImport(advisors, res);
      cleanupFile();
    } else {
      cleanupFile();
      return res.status(400).json({ success: false, message: 'Invalid file format' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error importing advisors', error: error.message });
  }
};

const ADVISOR_COLUMN_MAP = {
  'รหัสอาจารย์': 'advisor_id',
  'ชื่อ-นามสกุล': 'name',
  'ชื่อ': 'name',
  'คณะ': 'faculty',
  'สาขาวิชา': 'department',
  'อีเมล': 'email',
  'เบอร์โทร': 'phone',
  'ความเชี่ยวชาญ': 'specialization'
};

function mapAdvisorColumns(row) {
  const mapped = {};
  for (const [key, value] of Object.entries(row)) {
    const trimmedKey = key.trim();
    const mappedKey = ADVISOR_COLUMN_MAP[trimmedKey] || ADVISOR_COLUMN_MAP[trimmedKey.toLowerCase()] || trimmedKey;
    const cleanValue = typeof value === 'string' ? value.trim() : value;
    if (cleanValue !== '' && cleanValue !== undefined && cleanValue !== null) {
      if (mappedKey === 'specialization') {
        mapped[mappedKey] = cleanValue.split(',').map(s => s.trim());
      } else {
        mapped[mappedKey] = cleanValue;
      }
    }
  }
  return mapped;
}

async function processAdvisorImport(advisorsList, res) {
  const results = { success: [], errors: [] };
  for (const rawData of advisorsList) {
    try {
      const advisorData = mapAdvisorColumns(rawData);
      await Advisor.create(advisorData);
      results.success.push(advisorData.advisor_id || 'N/A');
    } catch (error) {
      results.errors.push({ student_id: rawData.advisor_id || rawData['รหัสอาจารย์'] || 'ไม่ระบุ', error: error.message });
    }
  }
  res.json({ success: true, message: 'Import completed', data: { successCount: results.success.length, errorCount: results.errors.length, errors: results.errors } });
}

// @desc    Export students to CSV/Excel
// @route   GET /api/data/export/students
// @access  Private (Admin)
exports.exportStudents = async (req, res) => {
  try {
    const { format = 'csv', faculty, department, year, status } = req.query;
    let query = {};

    if (faculty) query.faculty = faculty;
    if (department) query.department = department;
    if (year) query.year = parseInt(year);
    if (status) query.status = status;

    const students = await Student.find(query).lean();

    if (format === 'csv') {
      const json2csvParser = new Parser();
      const csv = json2csvParser.parse(students);
      
      res.header('Content-Type', 'text/csv');
      res.attachment('students.csv');
      return res.send(csv);
    } else if (format === 'xlsx') {
      const worksheet = XLSX.utils.json_to_sheet(students);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
      
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.attachment('students.xlsx');
      return res.send(buffer);
    } else {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid format. Use csv or xlsx.' 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error exporting students',
      error: error.message 
    });
  }
};

// @desc    Export alumni to CSV/Excel
// @route   GET /api/data/export/alumni
// @access  Private (Admin)
exports.exportAlumni = async (req, res) => {
  try {
    const { format = 'csv', faculty, department, graduation_year } = req.query;
    let query = {};

    if (faculty) query.faculty = faculty;
    if (department) query.department = department;
    if (graduation_year) query.graduation_year = parseInt(graduation_year);

    const alumni = await Alumni.find(query).lean();

    if (format === 'csv') {
      const json2csvParser = new Parser();
      const csv = json2csvParser.parse(alumni);
      
      res.header('Content-Type', 'text/csv');
      res.attachment('alumni.csv');
      return res.send(csv);
    } else if (format === 'xlsx') {
      const worksheet = XLSX.utils.json_to_sheet(alumni);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Alumni');
      
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.attachment('alumni.xlsx');
      return res.send(buffer);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error exporting alumni',
      error: error.message 
    });
  }
};

// @desc    Export projects to CSV/Excel
// @route   GET /api/data/export/projects
// @access  Private (Admin)
exports.exportProjects = async (req, res) => {
  try {
    const { format = 'csv', year, faculty, department } = req.query;
    let query = {};

    if (year) query.year = parseInt(year);
    if (faculty) query.faculty = faculty;
    if (department) query.department = department;

    const projects = await GraduateProject.find(query)
      .populate('advisor', 'name')
      .populate('members', 'first_name last_name student_id')
      .lean();

    // Flatten the data for export
    const flattenedProjects = projects.map(project => ({
      ...project,
      advisor_name: project.advisor?.name,
      members_list: project.members?.map(m => `${m.first_name} ${m.last_name} (${m.student_id})`).join(', ')
    }));

    if (format === 'csv') {
      const json2csvParser = new Parser();
      const csv = json2csvParser.parse(flattenedProjects);
      
      res.header('Content-Type', 'text/csv');
      res.attachment('projects.csv');
      return res.send(csv);
    } else if (format === 'xlsx') {
      const worksheet = XLSX.utils.json_to_sheet(flattenedProjects);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Projects');
      
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.attachment('projects.xlsx');
      return res.send(buffer);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error exporting projects',
      error: error.message 
    });
  }
};

// @desc    Download import template
// @route   GET /api/data/template/:type
// @access  Private (Admin)
exports.downloadTemplate = async (req, res) => {
  try {
    const { type } = req.params;
    const { format = 'csv' } = req.query;

    let template = [];
    
    switch (type) {
      case 'students':
        template = [{
          student_id: '12345678',
          first_name: 'สมชาย',
          last_name: 'ใจดี',
          faculty: 'คณะเทคโนโลยีสารสนเทศ',
          department: 'วิทยาการคอมพิวเตอร์',
          year: 3,
          email: 'student@university.ac.th',
          phone: '0812345678',
          status: 'Active'
        }];
        break;
      case 'alumni':
        template = [{
          alumni_id: 'AL12345678',
          first_name: 'สมหญิง',
          last_name: 'รักเรียน',
          faculty: 'คณะเทคโนโลยีสารสนเทศ',
          department: 'วิทยาการคอมพิวเตอร์',
          graduation_year: 2023,
          workplace: 'บริษัท ABC จำกัด',
          position: 'Software Engineer',
          employment_status: 'employed'
        }];
        break;
      case 'advisors':
        template = [{
          advisor_id: 'A001',
          name: 'ผศ.ดร.สมชาย ใจดี',
          faculty: 'คณะเทคโนโลยีสารสนเทศ',
          department: 'วิทยาการคอมพิวเตอร์',
          email: 'somchai@university.ac.th',
          phone: '0899999991',
          specialization: 'AI/Machine Learning, Data Science'
        }];
        break;
      default:
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid template type' 
        });
    }

    if (format === 'csv') {
      const json2csvParser = new Parser();
      const csv = json2csvParser.parse(template);
      
      res.header('Content-Type', 'text/csv');
      res.attachment(`${type}_template.csv`);
      return res.send(csv);
    } else if (format === 'xlsx') {
      const worksheet = XLSX.utils.json_to_sheet(template);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
      
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.attachment(`${type}_template.xlsx`);
      return res.send(buffer);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error generating template',
      error: error.message 
    });
  }
};
