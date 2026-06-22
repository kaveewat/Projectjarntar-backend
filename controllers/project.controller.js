const prisma = require('../prismaClient');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
exports.getAllProjects = async (req, res) => {
  try {
    const { year, status, tags, faculty, department, search, has_award } = req.query;
    let where = {};

    if (year) where.year = parseInt(year);
    if (status) where.status = status;
    if (faculty) where.faculty = faculty;
    if (department) where.department = department;
    if (has_award) where.has_award = has_award === 'true';
    // Tags filtering for JSON is trickier in MySQL, simpler way is to check if it contains the string 
    // or just omit it for simplicity if complex. We'll do a simple string contain for tags.
    if (tags) {
      // Prisma MySQL json array filtering can use array_contains
      // For simplicity, we just filter via JSON filtering
      where.tags = { array_contains: tags.split(',') }; 
    }
    
    if (search) {
      where.OR = [
        { title_th: { contains: search } },
        { title_en: { contains: search } },
        { description: { contains: search } }
      ];
    }

    const projects = await prisma.graduateProject.findMany({
      where,
      include: {
        advisor: {
          select: { name: true, department: true }
        },
        members: {
          select: { id: true, first_name: true, last_name: true, student_id: true }
        }
      },
      orderBy: { year: 'desc' }
    });
    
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
    const project = await prisma.graduateProject.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        advisor: {
          select: { id: true, name: true, email: true, phone: true, department: true }
        },
        members: {
          select: { id: true, first_name: true, last_name: true, student_id: true, email: true }
        }
      }
    });
    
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
    const data = { ...req.body };
    if (data.year) data.year = parseInt(data.year);
    if (data.advisor) {
      data.advisorId = parseInt(data.advisor);
      delete data.advisor;
    }
    
    let memberConnections = [];
    if (data.members && Array.isArray(data.members)) {
      memberConnections = data.members.map(id => ({ id: parseInt(id) }));
      delete data.members;
    }

    const project = await prisma.graduateProject.create({ 
      data: {
        ...data,
        members: {
          connect: memberConnections
        }
      },
      include: { advisor: true, members: true }
    });
    
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    if (error.code === 'P2002') {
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
    const data = { ...req.body };
    if (data.year) data.year = parseInt(data.year);
    if (data.advisor) {
      data.advisorId = parseInt(data.advisor);
      delete data.advisor;
    }

    const updateData = { ...data };
    
    if (data.members && Array.isArray(data.members)) {
      updateData.members = {
        set: data.members.map(id => ({ id: parseInt(id) }))
      };
    }

    const project = await prisma.graduateProject.update({
      where: { id: parseInt(req.params.id) },
      data: updateData,
      include: { advisor: true, members: true }
    });
    
    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Project not found' 
      });
    }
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
    await prisma.graduateProject.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ 
        success: false, 
        message: 'Project not found' 
      });
    }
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
    const projects = await prisma.graduateProject.findMany({
      where: {
        members: {
          some: {
            id: parseInt(req.params.studentId)
          }
        }
      },
      include: {
        advisor: {
          select: { name: true, department: true }
        }
      }
    });
    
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
