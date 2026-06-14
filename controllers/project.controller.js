const GraduateProject = require('../models/GraduateProject');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
exports.getAllProjects = async (req, res) => {
  try {
    const { year, status, tags, faculty, department, search, has_award } = req.query;
    let query = {};

    if (year) query.year = parseInt(year);
    if (status) query.status = status;
    if (faculty) query.faculty = faculty;
    if (department) query.department = department;
    if (has_award) query.has_award = has_award === 'true';
    if (tags) query.tags = { $in: tags.split(',') };
    
    if (search) {
      query.$or = [
        { title_th: { $regex: search, $options: 'i' } },
        { title_en: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await GraduateProject.find(query)
      .populate('advisor', 'name department')
      .populate('members', 'first_name last_name student_id')
      .sort({ year: -1 });
    
    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching projects',
      error: error.message 
    });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = async (req, res) => {
  try {
    const project = await GraduateProject.findById(req.params.id)
      .populate('advisor', 'name email phone department')
      .populate('members', 'first_name last_name student_id email');
    
    if (!project) {
      return res.status(404).json({ 
        success: false, 
        message: 'Project not found' 
      });
    }
    
    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching project',
      error: error.message 
    });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Admin/Student)
exports.createProject = async (req, res) => {
  try {
    const project = await GraduateProject.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Project with this title already exists in the same year' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error creating project',
      error: error.message 
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin/Student)
exports.updateProject = async (req, res) => {
  try {
    const project = await GraduateProject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('advisor').populate('members');
    
    if (!project) {
      return res.status(404).json({ 
        success: false, 
        message: 'Project not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error updating project',
      error: error.message 
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin)
exports.deleteProject = async (req, res) => {
  try {
    const project = await GraduateProject.findByIdAndDelete(req.params.id);
    
    if (!project) {
      return res.status(404).json({ 
        success: false, 
        message: 'Project not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting project',
      error: error.message 
    });
  }
};

// @desc    Get projects by student
// @route   GET /api/projects/student/:studentId
// @access  Private
exports.getProjectsByStudent = async (req, res) => {
  try {
    const projects = await GraduateProject.find({ 
      members: req.params.studentId 
    }).populate('advisor', 'name department');
    
    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching student projects',
      error: error.message 
    });
  }
};
