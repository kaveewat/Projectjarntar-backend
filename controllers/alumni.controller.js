const Alumni = require('../models/Alumni');

// @desc    Get all alumni
// @route   GET /api/alumni
// @access  Private
exports.getAllAlumni = async (req, res) => {
  try {
    const { faculty, department, graduation_year, employment_status, search } = req.query;
    let query = {};

    if (faculty) query.faculty = faculty;
    if (department) query.department = department;
    if (graduation_year) query.graduation_year = parseInt(graduation_year);
    if (employment_status) query.employment_status = employment_status;
    
    if (search) {
      query.$or = [
        { first_name: { $regex: search, $options: 'i' } },
        { last_name: { $regex: search, $options: 'i' } },
        { workplace: { $regex: search, $options: 'i' } }
      ];
    }

    const alumni = await Alumni.find(query).sort({ graduation_year: -1 });
    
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
    const alumni = await Alumni.findById(req.params.id);
    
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
    const alumni = await Alumni.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Alumni created successfully',
      data: alumni
    });
  } catch (error) {
    if (error.code === 11000) {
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
    const alumni = await Alumni.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!alumni) {
      return res.status(404).json({ 
        success: false, 
        message: 'Alumni not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Alumni updated successfully',
      data: alumni
    });
  } catch (error) {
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
    const alumni = await Alumni.findByIdAndDelete(req.params.id);
    
    if (!alumni) {
      return res.status(404).json({ 
        success: false, 
        message: 'Alumni not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Alumni deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting alumni',
      error: error.message 
    });
  }
};
