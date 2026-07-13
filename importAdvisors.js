const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function importAdvisors() {
  console.log('เริ่มอ่านไฟล์ Excel ของอาจารย์...');
  try {
    const workbook = xlsx.readFile('advisors.xlsx');
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    console.log(`พบข้อมูลทั้งหมด ${data.length} แถว`);
    let successCount = 0;
    let errorCount = 0;

    const defaultPassword = await bcrypt.hash('password123', 10);
    const faculty = "คณะศิลปศาสตร์และวิทยาศาสตร์";

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        const name = row.name ? String(row.name).trim() : `อาจารย์ท่านที่ ${i+1}`;
        const department = row.department ? String(row.department).trim() : 'ไม่ระบุ';
        
        // จำลองข้อมูลที่ขาดหายไป
        const advisorId = `AD${String(i + 1).padStart(3, '0')}`; // AD001, AD002...
        const email = `${advisorId.toLowerCase()}@example.com`;

        // แยกชื่อกับนามสกุลเพื่อเอาไปใส่ในตาราง User
        const nameParts = name.split(' ');
        const firstName = nameParts[0] || name;
        const lastName = nameParts.slice(1).join(' ') || '';

        // 1. สร้างบัญชีสำหรับล็อกอิน
        const existingUser = await prisma.user.findUnique({ where: { username: advisorId } });
        if (!existingUser) {
          await prisma.user.create({
            data: {
              username: advisorId,
              email: email,
              password: defaultPassword,
              role: 'advisor',
              firstName: firstName,
              lastName: lastName,
            }
          });
        }

        // 2. สร้างประวัติอาจารย์
        const existingAdvisor = await prisma.advisor.findUnique({ where: { advisor_id: advisorId } });
        if (!existingAdvisor) {
          await prisma.advisor.create({
            data: {
              advisor_id: advisorId,
              name: name,
              faculty: faculty,
              department: department,
              email: email,
              isActive: true
            }
          });
          console.log(`[สำเร็จ] เพิ่มอาจารย์ ${advisorId} : ${name} (${department})`);
          successCount++;
        } else {
           console.log(`[ข้าม] อาจารย์รหัส ${advisorId} มีอยู่ในระบบแล้ว`);
           errorCount++;
        }
      } catch (err) {
        console.error(`[ล้มเหลว] แถวที่ ${i+1}:`, err.message);
        errorCount++;
      }
    }

    console.log('\n================================');
    console.log('การนำเข้าข้อมูลอาจารย์เสร็จสมบูรณ์!');
    console.log(`✅ สำเร็จ: ${successCount} รายการ`);
    console.log(`❌ ข้าม/ผิดพลาด: ${errorCount} รายการ`);
    console.log('Username สำหรับล็อกอิน: AD001, AD002, AD003, ...');
    console.log('Password สำหรับทุกคน: password123');
    console.log('================================\n');

  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการอ่านไฟล์:', error);
  } finally {
    await prisma.$disconnect();
  }
}

importAdvisors();
