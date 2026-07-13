const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function importStudents() {
  console.log('เริ่มอ่านไฟล์ Excel...');
  try {
    const workbook = xlsx.readFile('นักศึกษา_1783875795887.xlsx');
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    console.log(`พบข้อมูลทั้งหมด ${data.length} แถว`);
    let successCount = 0;
    let errorCount = 0;

    // รหัสผ่านเริ่มต้นสำหรับทุกคน
    const defaultPassword = await bcrypt.hash('password123', 10);

    for (const row of data) {
      try {
        const studentId = String(row.student_id).trim();
        const firstName = row.first_name ? String(row.first_name).trim() : '';
        const lastName = row.last_name ? String(row.last_name).trim() : '';
        const email = row.email ? String(row.email).trim() : `${studentId}@student.example.com`;

        // เช็คว่ามีนักศึกษานี้อยู่แล้วหรือไม่
        const existingStudent = await prisma.student.findUnique({
          where: { student_id: studentId }
        });

        if (existingStudent) {
          console.log(`[ข้าม] นักศึกษารหัส ${studentId} มีอยู่ในระบบแล้ว`);
          errorCount++;
          continue;
        }

        // 1. สร้าง User ก่อน
        const user = await prisma.user.create({
          data: {
            username: studentId,
            email: email,
            password: defaultPassword,
            role: 'student',
            firstName: firstName,
            lastName: lastName,
          }
        });

        // 2. สร้าง Student ผูกกับ User
        await prisma.student.create({
          data: {
            student_id: studentId,
            first_name: firstName,
            last_name: lastName,
            faculty: row.faculty || '',
            department: row.department || '',
            year: row.year ? parseInt(row.year) : 1,
            email: email,
            phone: row.phone ? String(row.phone) : null,
            status: row.status || 'Active',
            userId: user.id
          }
        });

        console.log(`[สำเร็จ] เพิ่มนักศึกษา ${studentId} : ${firstName} ${lastName}`);
        successCount++;
      } catch (err) {
        console.error(`[ล้มเหลว] เกิดข้อผิดพลาดกับรหัส ${row.student_id}:`, err.message);
        errorCount++;
      }
    }

    console.log('\n================================');
    console.log('การนำเข้าข้อมูลเสร็จสมบูรณ์!');
    console.log(`✅ สำเร็จ: ${successCount} รายการ`);
    console.log(`❌ ข้าม/ผิดพลาด: ${errorCount} รายการ`);
    console.log('รหัสผ่านสำหรับเข้าสู่ระบบของทุกคนคือ: password123');
    console.log('================================\n');

  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการอ่านไฟล์:', error);
  } finally {
    await prisma.$disconnect();
  }
}

importStudents();
