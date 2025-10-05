import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Your MySQL password
    database: 'luct_reporting'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL database');
});

// JWT Secret
const JWT_SECRET = 'luct_secret_key_2024';

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// ==================== AUTH ROUTES ====================

// Registration route
app.post('/api/auth/register', async (req, res) => {
    const { email, password, full_name, role, faculty, department } = req.body;

    console.log('Registration attempt for:', email, full_name, role);

    // Validate required fields
    if (!email || !password || !full_name || !role) {
        return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Validate role
    const validRoles = ['student', 'lecturer', 'principal_lecturer', 'program_leader'];
    if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role specified' });
    }

    try {
        // Check if user already exists
        db.query('SELECT id FROM users WHERE email = ?', [email], async (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Database error during registration' });
            }
            
            if (results.length > 0) {
                return res.status(400).json({ error: 'User already exists with this email' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert new user
            db.query(
                'INSERT INTO users (email, password, full_name, role, faculty, department) VALUES (?, ?, ?, ?, ?, ?)',
                [email, hashedPassword, full_name, role, faculty || 'Faculty of Information Communication Technology', department || ''],
                (err, result) => {
                    if (err) {
                        console.error('Insert user error:', err);
                        return res.status(500).json({ error: 'Failed to create user account' });
                    }

                    const token = jwt.sign(
                        { id: result.insertId, email, role },
                        JWT_SECRET,
                        { expiresIn: '24h' }
                    );

                    console.log('Registration successful for:', email);

                    res.status(201).json({
                        token,
                        user: {
                            id: result.insertId,
                            email,
                            role,
                            full_name,
                            faculty: faculty || 'Faculty of Information Communication Technology',
                            department: department || ''
                        }
                    });
                }
            );
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
});

// Login route
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    console.log('Login attempt for:', email);

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        // Check user in database
        db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Database error during login' });
            }

            if (results.length === 0) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const user = results[0];
            
            // Verify password
            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            console.log('Login successful for:', email);

            res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    full_name: user.full_name,
                    faculty: user.faculty,
                    department: user.department
                }
            });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed. Please try again.' });
    }
});

// ==================== COURSES ROUTES ====================
// Get all courses
app.get('/api/courses', (req, res) => {
    db.query('SELECT * FROM courses', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Program Leader: Add new course
app.post('/api/courses', authenticateToken, (req, res) => {
    const { course_code, course_name, stream } = req.body;

    // Check if user is program leader
    if (req.user.role !== 'program_leader') {
        return res.status(403).json({ error: 'Only program leaders can create courses' });
    }

    const query = 'INSERT INTO courses (course_code, course_name, stream) VALUES (?, ?, ?)';
    
    db.query(query, [course_code, course_name, stream], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Course code already exists' });
            }
            return res.status(500).json({ error: err.message });
        }
        
        res.status(201).json({ 
            message: 'Course created successfully', 
            id: result.insertId 
        });
    });
});

// Delete course
app.delete('/api/courses/:id', authenticateToken, (req, res) => {
    const courseId = req.params.id;

    // Check if user is program leader
    if (req.user.role !== 'program_leader') {
        return res.status(403).json({ error: 'Only program leaders can delete courses' });
    }

    const query = 'DELETE FROM courses WHERE id = ?';
    
    db.query(query, [courseId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        res.json({ message: 'Course deleted successfully' });
    });
});

// ==================== REPORTS ROUTES ====================
// Get all reports
app.get('/api/reports', authenticateToken, (req, res) => {
    let query = 'SELECT * FROM reports';
    let params = [];
    
    // If user is lecturer, only show their reports
    if (req.user.role === 'lecturer') {
        query += ' WHERE lecturer_id = ?';
        params = [req.user.id];
    }

    query += ' ORDER BY created_at DESC';

    db.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Create new report
app.post('/api/reports', authenticateToken, (req, res) => {
    const {
        facultyName, className, weekOfReporting, dateOfLecture,
        courseName, courseCode, lecturerName, actualStudentsPresent,
        totalRegisteredStudents, venue, scheduledTime, topicTaught,
        learningOutcomes, recommendations
    } = req.body;

    const query = `
        INSERT INTO reports (
            faculty_name, class_name, week_of_reporting, date_of_lecture,
            course_name, course_code, lecturer_name, actual_students_present,
            total_registered_students, venue, scheduled_time, topic_taught,
            learning_outcomes, recommendations, lecturer_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [
        facultyName, className, weekOfReporting, dateOfLecture,
        courseName, courseCode, lecturerName, actualStudentsPresent,
        totalRegisteredStudents, venue, scheduledTime, topicTaught,
        learningOutcomes, recommendations, req.user.id
    ], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Report submitted successfully', id: result.insertId });
    });
});

// Update report status and add feedback (Principal Lecturer)
app.patch('/api/reports/:id', authenticateToken, (req, res) => {
    const reportId = req.params.id;
    const { status, feedback, rating, reviewed_by } = req.body;

    // Check if user is principal lecturer
    if (req.user.role !== 'principal_lecturer') {
        return res.status(403).json({ error: 'Only principal lecturers can review reports' });
    }

    const query = 'UPDATE reports SET status = ?, feedback = ?, rating = ?, reviewed_by = ? WHERE id = ?';
    
    db.query(query, [status, feedback, rating, reviewed_by, reportId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Report not found' });
        }
        
        res.json({ message: 'Report updated successfully' });
    });
});

// ==================== RATINGS ROUTES ====================
// Get all ratings
app.get('/api/ratings', authenticateToken, (req, res) => {
    db.query('SELECT * FROM ratings ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Submit new rating
app.post('/api/ratings', authenticateToken, (req, res) => {
    const { target_type, target_id, rating, comment } = req.body;

    const query = 'INSERT INTO ratings (target_type, target_id, user_id, rating, comment) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [target_type, target_id, req.user.id, rating, comment], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        res.status(201).json({ 
            message: 'Rating submitted successfully', 
            id: result.insertId 
        });
    });
});

// Get lecturers for rating system
app.get('/api/users/lecturers', authenticateToken, (req, res) => {
    db.query("SELECT id, full_name, email FROM users WHERE role = 'lecturer'", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ==================== DASHBOARD ROUTES ====================
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role;

    if (userRole === 'lecturer') {
        // Count lecturer's reports
        db.query('SELECT COUNT(*) as total_reports FROM reports WHERE lecturer_id = ?', [userId], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ totalReports: results[0].total_reports });
        });
    } else if (userRole === 'principal_lecturer') {
        // Count pending reviews for principal lecturer
        db.query('SELECT COUNT(*) as pending_reviews FROM reports WHERE status = "submitted"', (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ pendingReviews: results[0].pending_reviews });
        });
    } else if (userRole === 'program_leader') {
        // Count total courses for program leader
        db.query('SELECT COUNT(*) as total_courses FROM courses', (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ totalCourses: results[0].total_courses });
        });
    } else {
        res.json({});
    }
});

// ==================== TEST ROUTES ====================
// Test route to verify backend is working
app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'Backend is working!',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Test database connection
app.get('/api/test-db', (req, res) => {
    db.query('SELECT 1 + 1 AS solution', (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database connection failed: ' + err.message });
        }
        res.json({ 
            message: 'Database is connected!',
            solution: results[0].solution 
        });
    });
});

// ==================== ERROR HANDLING ====================
// 404 handler for undefined routes
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Route not found',
        path: req.originalUrl,
        method: req.method,
        message: `The route ${req.method} ${req.originalUrl} does not exist`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 LUCT Reporting System Backend`);
    console.log(`⏰ Started at: ${new Date().toISOString()}`);
    console.log(`✅ Registration and Login endpoints are ready`);
});