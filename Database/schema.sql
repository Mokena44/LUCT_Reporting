-- LUCT Reporting System - Complete Database Schema
-- Faculty of Information Communication Technology
-- Created: 2024

CREATE DATABASE IF NOT EXISTS luct_reporting;
USE luct_reporting;

-- Users table with roles (5 user types as per assignment)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'lecturer', 'principal_lecturer', 'program_leader') NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    faculty VARCHAR(255) DEFAULT 'Faculty of Information Communication Technology',
    department VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table (for Program Leader management)
CREATE TABLE IF NOT EXISTS courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(50) UNIQUE NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    stream VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports table with ALL 14 required fields from assignment
CREATE TABLE IF NOT EXISTS reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    -- Assignment Required Fields:
    faculty_name VARCHAR(255) NOT NULL,
    class_name VARCHAR(255) NOT NULL,
    week_of_reporting VARCHAR(50) NOT NULL,
    date_of_lecture DATE NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    course_code VARCHAR(50) NOT NULL,
    lecturer_name VARCHAR(255) NOT NULL,
    actual_students_present INT NOT NULL,
    total_registered_students INT NOT NULL,
    venue VARCHAR(100) NOT NULL,
    scheduled_time TIME NOT NULL,
    topic_taught TEXT NOT NULL,
    learning_outcomes TEXT NOT NULL,
    recommendations TEXT,
    -- System Fields:
    lecturer_id INT,
    status ENUM('submitted', 'reviewed', 'approved') DEFAULT 'submitted',
    feedback TEXT,
    rating INT,
    reviewed_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lecturer_id) REFERENCES users(id)
);

-- Ratings table (for rating system)
CREATE TABLE IF NOT EXISTS ratings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    target_type ENUM('lecturer', 'course', 'class') NOT NULL,
    target_id INT NOT NULL,
    user_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ==================== SAMPLE DATA ====================

-- Insert sample users (passwords are 'password123' hashed with bcrypt)
INSERT INTO users (email, password, role, full_name, faculty, department) VALUES
('student@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'John Student', 'Faculty of Information Communication Technology', 'Information Technology'),
('lecturer@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'lecturer', 'Dr. Smith Lecturer', 'Faculty of Information Communication Technology', 'Information Technology'),
('principal@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'principal_lecturer', 'Prof. Principal', 'Faculty of Information Communication Technology', 'Information Technology'),
('leader@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'program_leader', 'Dr. Program Leader', 'Faculty of Information Communication Technology', 'Information Technology'),
('lecturer2@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'lecturer', 'Prof. Jane Doe', 'Faculty of Information Communication Technology', 'Computer Science'),
('lecturer3@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'lecturer', 'Dr. James Wilson', 'Faculty of Information Communication Technology', 'Software Engineering');

-- Insert sample courses
INSERT INTO courses (course_code, course_name, stream) VALUES
('DIT101', 'Diploma in Information Technology', 'ICT'),
('DBIT201', 'Diploma in Business Information Technology', 'Business ICT'),
('BBIT301', 'Bsc Degree in Business Information Technology', 'Business ICT'),
('DCS102', 'Data Structures and Algorithms', 'Computer Science'),
('WDD202', 'Web Development Fundamentals', 'Software Engineering');

-- Insert sample reports for testing
INSERT INTO reports (
    faculty_name, class_name, week_of_reporting, date_of_lecture,
    course_name, course_code, lecturer_name, actual_students_present,
    total_registered_students, venue, scheduled_time, topic_taught,
    learning_outcomes, recommendations, lecturer_id, status
) VALUES
(
    'Faculty of Information Communication Technology',
    'DIT-1A',
    'Week 5, Semester 1 2024',
    '2024-03-15',
    'Diploma in Information Technology',
    'DIT101',
    'Dr. Smith Lecturer',
    25,
    30,
    'Room 101, ICT Building',
    '10:00:00',
    'Introduction to React.js and Component Architecture',
    'Students learned React components, JSX syntax, state management, and props passing between components. They built their first React application and understood the virtual DOM concept.',
    'More practical examples needed for state management concepts. Consider adding more hands-on exercises for useState hook.',
    2,
    'submitted'
),
(
    'Faculty of Information Communication Technology',
    'BBIT-2B',
    'Week 5, Semester 1 2024',
    '2024-03-16',
    'Bsc Degree in Business Information Technology',
    'BBIT301',
    'Dr. Smith Lecturer',
    18,
    22,
    'Room 205, Business Building',
    '14:00:00',
    'Database Management Systems and SQL Queries',
    'Students understood relational database concepts, learned basic SQL commands (SELECT, INSERT, UPDATE, DELETE), and practiced creating tables and queries. They understood primary keys, foreign keys, and basic normalization.',
    'Need more exercises on complex JOIN operations. Students struggled with multiple table joins. Consider providing more real-world examples.',
    2,
    'reviewed'
),
(
    'Faculty of Information Communication Technology',
    'DBIT-3C',
    'Week 6, Semester 1 2024',
    '2024-03-20',
    'Diploma in Business Information Technology',
    'DBIT201',
    'Prof. Jane Doe',
    20,
    25,
    'Room 102, ICT Building',
    '09:00:00',
    'Web Development with HTML, CSS, and JavaScript',
    'Students learned basic web development concepts, created responsive layouts using CSS Grid and Flexbox, and implemented interactive features with JavaScript. They built a complete portfolio website.',
    'Excellent student engagement. Continue with advanced JavaScript topics next week. Some students need extra practice with CSS positioning.',
    5,
    'approved'
);

-- Insert sample ratings
INSERT INTO ratings (target_type, target_id, user_id, rating, comment) VALUES
('lecturer', 2, 1, 5, 'Excellent teaching methods and very helpful during office hours.'),
('course', 1, 1, 4, 'Great course content but could use more practical examples.'),
('lecturer', 5, 1, 5, 'Very knowledgeable and passionate about web development.'),
('course', 3, 2, 3, 'Challenging but rewarding course. Good balance of theory and practice.');

-- ==================== DATABASE VIEWS ====================

-- View for report statistics
CREATE VIEW report_statistics AS
SELECT 
    COUNT(*) as total_reports,
    SUM(actual_students_present) as total_students_present,
    SUM(total_registered_students) as total_registered_students,
    AVG(actual_students_present) as avg_attendance,
    AVG((actual_students_present / total_registered_students) * 100) as avg_attendance_rate
FROM reports;

-- View for lecturer performance
CREATE VIEW lecturer_performance AS
SELECT 
    u.full_name as lecturer_name,
    COUNT(r.id) as total_reports,
    AVG((r.actual_students_present / r.total_registered_students) * 100) as avg_attendance_rate,
    AVG(rat.rating) as avg_rating
FROM users u
LEFT JOIN reports r ON u.id = r.lecturer_id
LEFT JOIN ratings rat ON rat.target_type = 'lecturer' AND rat.target_id = u.id
WHERE u.role = 'lecturer'
GROUP BY u.id, u.full_name;

-- ==================== FINAL MESSAGE ====================
SELECT 'LUCT Reporting System Database Setup Complete!' as message;
SELECT 'Total Users Created:' as info, COUNT(*) as count FROM users;
SELECT 'Total Courses Created:' as info, COUNT(*) as count FROM courses;
SELECT 'Total Reports Created:' as info, COUNT(*) as count FROM reports;