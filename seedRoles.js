const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student-database')
  .then(async () => {
    console.log('Connected to DB');

    const roles = ['admin', 'teacher', 'student', 'alumni'];
    
    for (const role of roles) {
      const username = `${role}1`;
      const email = `${role}1@example.com`;
      const existing = await User.findOne({ username });
      if (!existing) {
        await User.create({
          username,
          email,
          password: 'password123',
          role,
          firstName: `Test`,
          lastName: role.charAt(0).toUpperCase() + role.slice(1)
        });
        console.log(`Created user: ${username} / password123`);
      } else {
        console.log(`User ${username} already exists.`);
      }
    }
    
    console.log('Done creating test accounts.');
    mongoose.disconnect();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
