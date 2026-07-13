const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  console.log('กำลังแก้ไขข้อมูลสาขาวิชา...');
  let updatedAdvisors = 0;
  let updatedStudents = 0;

  const advisors = await prisma.advisor.findMany();
  for (const adv of advisors) {
    let newDept = adv.department;
    if (newDept.startsWith('สาขาวิชา')) newDept = newDept.replace('สาขาวิชา', '').trim();
    else if (newDept.startsWith('โปรแกรมวิชา')) newDept = newDept.replace('โปรแกรมวิชา', '').trim();

    if (newDept !== adv.department) {
      await prisma.advisor.update({
        where: { id: adv.id },
        data: { department: newDept }
      });
      updatedAdvisors++;
    }
  }

  const students = await prisma.student.findMany();
  for (const stu of students) {
    let newDept = stu.department;
    if (newDept.startsWith('สาขาวิชา')) newDept = newDept.replace('สาขาวิชา', '').trim();
    else if (newDept.startsWith('โปรแกรมวิชา')) newDept = newDept.replace('โปรแกรมวิชา', '').trim();

    if (newDept !== stu.department) {
      await prisma.student.update({
        where: { id: stu.id },
        data: { department: newDept }
      });
      updatedStudents++;
    }
  }
  
  console.log(`แก้ไขข้อมูลสำเร็จ: อาจารย์ ${updatedAdvisors} คน, นักศึกษา ${updatedStudents} คน`);
}

fix().catch(console.error).finally(() => prisma.$disconnect());
