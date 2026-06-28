const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const prisma = require('./prismaClient');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

const app = express();

// CORS Configuration — รองรับ Netlify + localhost
const allowedOrigins = [
  'https://student-dadabase.netlify.app',
  'https://student-database.netlify.app',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
];

// เพิ่ม CORS_ORIGIN จาก env ถ้ามี
if (process.env.CORS_ORIGIN) {
  allowedOrigins.push(process.env.CORS_ORIGIN);
}

app.use(cors({
  origin: (origin, callback) => {
    // อนุญาต requests ที่ไม่มี origin (Postman, curl, mobile apps)
    if (!origin) return callback(null, true);
    // อนุญาต Netlify ทุก subdomain
    if (origin.endsWith('.netlify.app') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS policy: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
}));

// Handle preflight OPTIONS requests
app.options('*', cors());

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
