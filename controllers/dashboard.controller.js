const prisma = require('../prismaClient');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await prisma.student.count();
    const graduatedStudents = await prisma.student.count({ where: { status: 'Graduated' } });
    const totalAlumni = await prisma.alumni.count();
    const totalProjects = await prisma.graduateProject.count();
    const awardedProjects = await prisma.graduateProject.count({ where: { has_award: true } });
    const activeStudents = await prisma.student.count({ where: { status: 'Active' } });
    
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
    const grouped = await prisma.alumni.groupBy({
      by: ['faculty'],
      _count: {
        faculty: true
      },
      orderBy: {
        _count: {
          faculty: 'desc'
        }
      }
    });

    const alumniByFaculty = grouped.map(g => ({
      faculty: g.faculty,
      count: g._count.faculty
    }));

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
    const grouped = await prisma.alumni.groupBy({
      by: ['graduation_year'],
      _count: {
        graduation_year: true
      },
      orderBy: {
        graduation_year: 'asc'
      }
    });

    const alumniByYear = grouped.map(g => ({
      year: g.graduation_year,
      count: g._count.graduation_year
    }));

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
    const grouped = await prisma.student.groupBy({
      by: ['faculty'],
      _count: {
        faculty: true
      },
      orderBy: {
        _count: {
          faculty: 'desc'
        }
      }
    });

    const studentsByFaculty = grouped.map(g => ({
      faculty: g.faculty,
      count: g._count.faculty
    }));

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
    const recentAlumni = await prisma.alumni.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 10,
      select: {
        first_name: true,
        last_name: true,
        workplace: true,
        position: true,
        updatedAt: true
      }
    });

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
    const awardedProjects = await prisma.graduateProject.findMany({
      where: { has_award: true },
      include: {
        members: {
          select: { first_name: true, last_name: true }
        }
      },
      orderBy: { year: 'desc' },
      take: 10
    });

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
