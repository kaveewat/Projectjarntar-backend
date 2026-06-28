const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const prisma = require('./prismaClient');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

const app = express();

// CORS Configuration — อนุญาตทุก origin (ปลอดภัยเพราะใช้ JWT Header ไม่ใช่ Cookie)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS,PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// Check DB Connection & Auto Seed
prisma.$connect()
  .then(async () => {
    console.log('✅ Connected to MySQL Database (Prisma)');
    // Auto-seed default accounts if not exist
    try {
      const roles = ['admin', 'advisor', 'student', 'alumni'];
      for (const role of roles) {
        const username = `${role}1`;
        const existing = await prisma.user.findUnique({ where: { username } });
        if (!existing) {
          const hashedPassword = await bcrypt.hash('password123', 10);
          await prisma.user.create({
            data: {
              username,
              email: `${username}@example.com`,
              password: hashedPassword,
              role,
              firstName: 'Test',
              lastName: role.charAt(0).toUpperCase() + role.slice(1),
            }
          });
          console.log(`✅ Created default user: ${username} / password123`);
        }
      }
    } catch (seedErr) {
      console.error('⚠️ Seed error (non-fatal):', seedErr.message);
    }
  })
  .catch((err) => console.error('❌ Database connection error:', err));

// Import Routes
const authRoutes = require('./routes/auth.routes');
const studentRoutes = require('./routes/student.routes');
const alumniRoutes = require('./routes/alumni.routes');
const projectRoutes = require('./routes/project.routes');
const advisorRoutes = require('./routes/advisor.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const importExportRoutes = require('./routes/importExport.routes');
const scrapeRoutes = require('./routes/scrape.routes');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/advisors', advisorRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/data', importExportRoutes);
app.use('/api/scrape', scrapeRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Student Database Management System API' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
