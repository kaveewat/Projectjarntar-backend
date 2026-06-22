const prisma = require('./prismaClient');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('Connected to DB');

  const roles = ['admin', 'advisor', 'student', 'alumni'];
  
  for (const role of roles) {
    const username = `${role}1`;
    const email = `${role}1@example.com`;
    
    const existing = await prisma.user.findUnique({ where: { username } });
    
    if (!existing) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      await prisma.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
          role,
          firstName: 'Test',
          lastName: role.charAt(0).toUpperCase() + role.slice(1)
        }
      });
      console.log(`Created user: ${username} / password123`);
    } else {
      console.log(`User ${username} already exists.`);
    }
  }
  
  console.log('Done creating test accounts.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
