const prisma = require('../prismaClient');

// @desc    Get all advisors
// @route   GET /api/advisors
// @access  Private
exports.getAllAdvisors = async (req, res) => {
  try {
    const { faculty, department, isActive } = req.query;
    let where = {};

    if (faculty) where.faculty = faculty;
    if (department) where.department = department;
    if (isActive !== undefined && isActive !== '') where.isActive = isActive === 'true';

    const advisors = await prisma.advisor.findMany({
      where,
      orderBy: { name: 'asc' }
    });
    
    res.json({
      success: true,
      count: advisors.length,
      data: advisors
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching advisors',
      error: error.message 
    });
  }
};

// @desc    Get single advisor
// @route   GET /api/advisors/:id
// @access  Private
exports.getAdvisor = async (req, res) => {
  try {
    const advisor = await prisma.advisor.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    
    if (!advisor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advisor not found' 
      });
    }
    
    res.json({
      success: true,
      data: advisor
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching advisor',
      error: error.message 
    });
  }
};

// @desc    Create new advisor
// @route   POST /api/advisors
// @access  Private (Admin)
exports.createAdvisor = async (req, res) => {
  try {
    const data = { ...req.body };
    const advisor = await prisma.advisor.create({ data });
    
    res.status(201).json({
      success: true,
      message: 'Advisor created successfully',
      data: advisor
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        success: false, 
        message: 'Advisor ID already exists' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error creating advisor',
      error: error.message 
    });
  }
};

// @desc    Update advisor
// @route   PUT /api/advisors/:id
// @access  Private (Admin)
exports.updateAdvisor = async (req, res) => {
  try {
    const data = { ...req.body };
    
    const advisor = await prisma.advisor.update({
      where: { id: parseInt(req.params.id) },
      data
    });
    
    res.json({
      success: true,
      message: 'Advisor updated successfully',
      data: advisor
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Advisor not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error updating advisor',
      error: error.message 
    });
  }
};

// @desc    Delete advisor
// @route   DELETE /api/advisors/:id
// @access  Private (Admin)
exports.deleteAdvisor = async (req, res) => {
  try {
    await prisma.advisor.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({
      success: true,
      message: 'Advisor deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Advisor not found' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting advisor',
      error: error.message 
    });
  }
};
