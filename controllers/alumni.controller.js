const prisma = require('../prismaClient');

// @desc    Get all alumni
// @route   GET /api/alumni
// @access  Private
exports.getAllAlumni = async (req, res) => {
  try {
    const { faculty, department, graduation_year, employment_status, search } = req.query;
    let where = {};

    if (faculty) where.faculty = faculty;
    if (department) where.department = department;
    if (graduation_year) where.graduation_year = parseInt(graduation_year);
    if (employment_status) where.employment_status = employment_status;
    
    if (search) {
      where.OR = [
        { first_name: { contains: search } },
        { last_name: { contains: search } },
        { workplace: { contains: search } }
      ];
    }

    const alumni = await prisma.alumni.findMany({
      where,
      orderBy: { graduation_year: 'desc' }
    });
    
    res.json({
      success: true,
      count: alumni.length,
      data: alumni
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching alumni',
      error: error.message 
    });
  }
};

// @desc    Get single alumni
// @route   GET /api/alumni/:id
// @access  Private
exports.getAlumni = async (req, res) => {
  try {
    const alumni = await prisma.alumni.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    
    if (!alumni) {
      return res.status(404).json({ 
        success: false, 
        message: 'Alumni not found' 
      });
    }
    
    res.json({
      success: true,
      data: alumni
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching alumni',
      error: error.message 
    });
  }
};

// @desc    Create new alumni
// @route   POST /api/alumni
// @access  Private (Admin)
exports.createAlumni = async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.graduation_year) data.graduation_year = parseInt(data.graduation_year);
    if (data.userId) data.userId = parseInt(data.userId);

    const alumni = await prisma.alumni.create({ data });
    
    res.status(201).json({
      success: true,
      message: 'Alumni created successfully',
      data: alumni
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        success: false, 
        message: 'Alumni ID already exists' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error creating alumni',
      error: error.message 
    });
  }
};

// @desc    Update alumni
// @route   PUT /api/alumni/:id
// @access  Private (Admin/Alumni)
exports.updateAlumni = async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.graduation_year) data.graduation_year = parseInt(data.graduation_year);
    if (data.userId) data.userId = parseInt(data.userId);

    const alumni = await prisma.alumni.update({
      where: { id: parseInt(req.params.id) },
      data
    });
    
    res.json({
      success: true,
      message: 'Alumni updated successfully',
      data: alumni
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Alumni not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error updating alumni',
      error: error.message 
    });
  }
};

// @desc    Delete alumni
// @route   DELETE /api/alumni/:id
// @access  Private (Admin)
exports.deleteAlumni = async (req, res) => {
  try {
    await prisma.alumni.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({
      success: true,
      message: 'Alumni deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Alumni not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting alumni',
      error: error.message 
    });
  }
};
