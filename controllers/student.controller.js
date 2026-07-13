const prisma = require('../prismaClient');

// @desc    Get all students
// @route   GET /api/students
// @access  Private
exports.getAllStudents = async (req, res) => {
  try {
    const { faculty, department, year, status, search } = req.query;
    let where = {};

    if (faculty) where.faculty = faculty;
    if (department) where.department = department;
    if (year) where.year = parseInt(year);
    if (status) where.status = status;
    
    if (search) {
      where.OR = [
        { first_name: { contains: search } },
        { last_name: { contains: search } },
        { student_id: { contains: search } }
      ];
    }

    const students = await prisma.student.findMany({
      where,
      orderBy: { student_id: 'desc' }
    });
    
    res.json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching students',
      error: error.message 
    });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
exports.getStudent = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }
    
    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching student',
      error: error.message 
    });
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private (Admin)
exports.createStudent = async (req, res) => {
  try {
    // If req.body contains relations or needs int casting, we might need to adjust here.
    const data = { ...req.body };
    if (data.year) data.year = parseInt(data.year);
    if (data.userId) data.userId = parseInt(data.userId);

    // --- สร้างบัญชีผู้ใช้สำหรับการล็อกอินอัตโนมัติ (ถ้ายืนยันจาก AI Track หรือ API) ---
    if (data.student_id) {
      const existingUser = await prisma.user.findUnique({ where: { username: data.student_id } });
      if (!existingUser) {
        const bcrypt = require('bcryptjs');
        const defaultPassword = await bcrypt.hash('password123', 10);
        await prisma.user.create({
          data: {
            username: data.student_id,
            email: data.email || `${data.student_id}@example.com`,
            password: defaultPassword,
            role: 'student',
            firstName: data.first_name || data.student_id,
            lastName: data.last_name || ''
          }
        });
      }
    }
    // -----------------------------------------------------------------

    let student;
    if (req.query.upsert === 'true' && data.student_id) {
      student = await prisma.student.upsert({
        where: { student_id: data.student_id },
        update: {
          first_name: data.first_name,
          last_name: data.last_name,
          department: data.department,
        },
        create: data
      });
    } else {
      student = await prisma.student.create({ data });
    }
    
    res.status(201).json({
      success: true,
      message: 'Student processed successfully',
      data: student
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        success: false, 
        message: 'Student ID or Email already exists' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error creating student',
      error: error.message 
    });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin/Student)
exports.updateStudent = async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.year) data.year = parseInt(data.year);
    if (data.userId) data.userId = parseInt(data.userId);

    const student = await prisma.student.update({
      where: { id: parseInt(req.params.id) },
      data
    });
    
    res.json({
      success: true,
      message: 'Student updated successfully',
      data: student
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error updating student',
      error: error.message 
    });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin)
exports.deleteStudent = async (req, res) => {
  try {
    await prisma.student.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting student',
      error: error.message 
    });
  }
};

// @desc    Get student by student_id
// @route   GET /api/students/code/:student_id
// @access  Private
exports.getStudentByCode = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { student_id: req.params.student_id }
    });
    
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student not found' 
      });
    }
    
    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching student',
      error: error.message 
    });
  }
};
