const Advisor = require('../models/Advisor');

// @desc    Get all advisors
// @route   GET /api/advisors
// @access  Private
exports.getAllAdvisors = async (req, res) => {
  try {
    const { faculty, department, isActive } = req.query;
    let query = {};

    if (faculty) query.faculty = faculty;
    if (department) query.department = department;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const advisors = await Advisor.find(query).sort({ name: 1 });
    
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
    const advisor = await Advisor.findById(req.params.id);
    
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
    const advisor = await Advisor.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Advisor created successfully',
      data: advisor
    });
  } catch (error) {
    if (error.code === 11000) {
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
    const advisor = await Advisor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!advisor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advisor not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Advisor updated successfully',
      data: advisor
    });
  } catch (error) {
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
    const advisor = await Advisor.findByIdAndDelete(req.params.id);
    
    if (!advisor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Advisor not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Advisor deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting advisor',
      error: error.message 
    });
  }
};
