const Student = require('../models/Student');
const Alumni = require('../models/Alumni');
const GraduateProject = require('../models/GraduateProject');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    // Total students count
    const totalStudents = await Student.countDocuments();
    
    // Graduated students count
    const graduatedStudents = await Student.countDocuments({ status: 'Graduated' });
    
    // Total alumni count
    const totalAlumni = await Alumni.countDocuments();
    
    // Total projects count
    const totalProjects = await GraduateProject.countDocuments();
    
    // Projects with awards
    const awardedProjects = await GraduateProject.countDocuments({ has_award: true });
    
    // Active students
    const activeStudents = await Student.countDocuments({ status: 'Active' });
    
    // Calculate graduation rate
    const graduationRate = totalStudents > 0 
      ? ((graduatedStudents / totalStudents) * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        graduatedStudents,
        graduationRate: parseFloat(graduationRate),
        totalAlumni,
        totalProjects,
        awardedProjects
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching dashboard stats',
      error: error.message 
    });
  }
};

// @desc    Get alumni by faculty
// @route   GET /api/dashboard/alumni-by-faculty
// @access  Private
exports.getAlumniByFaculty = async (req, res) => {
  try {
    const alumniByFaculty = await Alumni.aggregate([
      {
        $group: {
          _id: '$faculty',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          faculty: '$_id',
          count: 1,
          _id: 0
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      data: alumniByFaculty
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching alumni by faculty',
      error: error.message 
    });
  }
};

// @desc    Get alumni by graduation year
// @route   GET /api/dashboard/alumni-by-year
// @access  Private
exports.getAlumniByYear = async (req, res) => {
  try {
    const alumniByYear = await Alumni.aggregate([
      {
        $group: {
          _id: '$graduation_year',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          year: '$_id',
          count: 1,
          _id: 0
        }
      },
      {
        $sort: { year: 1 }
      }
    ]);

    res.json({
      success: true,
      data: alumniByYear
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching alumni by year',
      error: error.message 
    });
  }
};

// @desc    Get students by faculty
// @route   GET /api/dashboard/students-by-faculty
// @access  Private
exports.getStudentsByFaculty = async (req, res) => {
  try {
    const studentsByFaculty = await Student.aggregate([
      {
        $group: {
          _id: '$faculty',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          faculty: '$_id',
          count: 1,
          _id: 0
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      data: studentsByFaculty
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching students by faculty',
      error: error.message 
    });
  }
};

// @desc    Get recent alumni updates
// @route   GET /api/dashboard/recent-alumni
// @access  Private
exports.getRecentAlumni = async (req, res) => {
  try {
    const recentAlumni = await Alumni.find()
      .sort({ updatedAt: -1 })
      .limit(10)
      .select('first_name last_name workplace position updatedAt');

    res.json({
      success: true,
      data: recentAlumni
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching recent alumni',
      error: error.message 
    });
  }
};

// @desc    Get awarded projects
// @route   GET /api/dashboard/awarded-projects
// @access  Private
exports.getAwardedProjects = async (req, res) => {
  try {
    const awardedProjects = await GraduateProject.find({ has_award: true })
      .populate('members', 'first_name last_name')
      .sort({ year: -1 })
      .limit(10);

    res.json({
      success: true,
      data: awardedProjects
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching awarded projects',
      error: error.message 
    });
  }
};
