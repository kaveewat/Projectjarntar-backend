# Database Schema Documentation

โปรเจคนี้ใช้งาน **MongoDB** เป็นฐานข้อมูลหลัก (NoSQL) โดยมีการออกแบบ Schema (Mongoose Models) แบ่งออกเป็น 5 คอลเลกชันหลัก ดังนี้:

## Entity Relationship (ER) Diagram
โครงสร้างความสัมพันธ์ระหว่างคอลเลกชันต่างๆ ในระบบ

```mermaid
erDiagram
    User ||--o| Student : "has profile"
    User ||--o| Alumni : "has profile"
    User ||--o| Advisor : "has profile"
    Student }|--|| Advisor : "advised by"
    GraduateProject }|--|{ Student : "created by"
    GraduateProject }|--|{ Advisor : "supervised by"

    User {
        ObjectId _id
        String username
        String password
        String role "enum: admin, student, alumni, advisor"
        String email
        ObjectId ref_id "Reference to Student/Alumni/Advisor"
        Boolean is_active
        Date last_login
    }

    Student {
        ObjectId _id
        String student_id
        String first_name
        String last_name
        String faculty
        String department
        Number year
        String email
        String phone
        String status "enum: Active, Graduated, Drop, Resigned"
        Number gpa
        ObjectId advisor_id "Ref to Advisor"
        ObjectId userId "Ref to User"
    }

    Alumni {
        ObjectId _id
        String alumni_id
        String first_name
        String last_name
        String faculty
        String department
        Number graduation_year
        String workplace
        String position
        String email
        String phone
        String portfolio
        String employment_status
        ObjectId userId "Ref to User"
    }

    Advisor {
        ObjectId _id
        String advisor_id
        String name
        String faculty
        String department
        String email
        String phone
        Array specialization
        Boolean isActive
    }

    GraduateProject {
        ObjectId _id
        String title_th
        String title_en
        String description
        Number year
        Number semester
        String faculty
        String department
        Array advisors "Ref to Advisor"
        Array students "Ref to Student"
        String link
        Array tags
        String status
        Number views
    }
```

## รายละเอียด Collection (Collections Dictionary)

### 1. `users` (ตารางผู้ใช้งานระบบ)
จัดเก็บข้อมูลบัญชีผู้ใช้และการเข้าสู่ระบบ โดยมีการระบุบทบาท (Role-based) และลิงก์ไปยังโปรไฟล์ที่เกี่ยวข้อง
- `username` (String): ชื่อผู้ใช้ (Unique)
- `password` (String): รหัสผ่าน (Hashed)
- `email` (String): อีเมลผู้ใช้
- `role` (String): สิทธิ์การใช้งาน (`admin`, `student`, `alumni`, `advisor`)
- `ref_id` (ObjectId): รหัสอ้างอิงไปยัง Collection อื่นตาม Role (เช่น อ้างอิงไปที่ `students` หาก role เป็น student)

### 2. `students` (ตารางข้อมูลนักศึกษา)
เก็บข้อมูลประวัตินักศึกษาปัจจุบัน
- `student_id` (String): รหัสนักศึกษา (Unique)
- `first_name` / `last_name` (String): ชื่อ-นามสกุล
- `faculty` / `department` (String): คณะและสาขาวิชา
- `year` (Number): ชั้นปี
- `status` (String): สถานภาพการเป็นนักศึกษา
- `advisor_id` (ObjectId): ไอดีอ้างอิงไปที่ตาราง `advisors` (อาจารย์ที่ปรึกษา)

### 3. `alumnis` (ตารางข้อมูลศิษย์เก่า)
เก็บข้อมูลประวัติศิษย์เก่าและการทำงาน
- `alumni_id` (String): รหัสศิษย์เก่า
- `graduation_year` (Number): ปีที่สำเร็จการศึกษา
- `workplace` / `position` (String): สถานที่ทำงานและตำแหน่ง
- `employment_status` (String): สถานะการทำงาน

### 4. `advisors` (ตารางรายชื่ออาจารย์)
เก็บข้อมูลอาจารย์ที่ปรึกษาและความเชี่ยวชาญ
- `advisor_id` (String): รหัสประจำตัวอาจารย์
- `name` (String): ชื่อ-นามสกุลอาจารย์
- `specialization` (Array of Strings): ความเชี่ยวชาญ

### 5. `graduateprojects` (ตารางโปรเจคจบ)
เก็บรวบรวมแฟ้มผลงานโปรเจคจบของนักศึกษา
- `title_th` / `title_en` (String): ชื่อโปรเจค
- `description` (String): รายละเอียดโปรเจค
- `advisors` (Array of ObjectIds): อาจารย์ที่ปรึกษาโปรเจค
- `students` (Array of ObjectIds): นักศึกษาผู้จัดทำ
- `tags` (Array of Strings): คำค้นหาที่เกี่ยวข้อง
