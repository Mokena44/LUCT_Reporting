import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CoursesManagement = ({ user }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    course_code: '',
    course_name: '',
    stream: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/courses', formData);
      setFormData({ course_code: '', course_name: '', stream: '' });
      setShowForm(false);
      fetchCourses();
      alert('Course created successfully!');
    } catch (error) {
      console.error('Error creating course:', error);
      alert('Error creating course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const deleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await axios.delete(`/api/courses/${courseId}`);
        fetchCourses();
        alert('Course deleted successfully!');
      } catch (error) {
        console.error('Error deleting course:', error);
        alert('Error deleting course. Please try again.');
      }
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Course Management</h2>
          <p className="text-muted mb-0">Manage courses and assign program modules</p>
        </div>
        
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          <i className="bi bi-plus-circle"></i> Add New Course
        </button>
      </div>

      {/* Add Course Form */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Add New Course</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-4">
                  <div className="mb-3">
                    <label className="form-label">Course Code *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="course_code"
                      value={formData.course_code}
                      onChange={handleChange}
                      placeholder="e.g., DIT101"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="mb-3">
                    <label className="form-label">Course Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="course_name"
                      value={formData.course_name}
                      onChange={handleChange}
                      placeholder="e.g., Diploma in Information Technology"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="mb-3">
                    <label className="form-label">Stream *</label>
                    <select
                      className="form-control"
                      name="stream"
                      value={formData.stream}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Stream</option>
                      <option value="ICT">Information Communication Technology</option>
                      <option value="Business ICT">Business Information Technology</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Software Engineering">Software Engineering</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="d-flex gap-2">
                <button 
                  type="submit" 
                  className="btn btn-success"
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Course'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Courses List */}
      <div className="row">
        {courses.map(course => (
          <div key={course.id} className="col-md-6 col-lg-4 mb-4">
            <div className="card h-100 course-card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h6 className="mb-0 text-primary">{course.course_code}</h6>
                <div className="dropdown">
                  <button 
                    className="btn btn-sm btn-outline-secondary dropdown-toggle"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    Actions
                  </button>
                  <ul className="dropdown-menu">
                    <li><button className="dropdown-item">Edit Course</button></li>
                    <li><button className="dropdown-item">Assign Lecturer</button></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button 
                        className="dropdown-item text-danger"
                        onClick={() => deleteCourse(course.id)}
                      >
                        Delete Course
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="card-body">
                <h5 className="card-title">{course.course_name}</h5>
                <div className="mb-2">
                  <span className="badge bg-info">{course.stream}</span>
                </div>
                <p className="card-text">
                  <small className="text-muted">
                    Course ID: {course.id}
                  </small>
                </p>
              </div>
              <div className="card-footer bg-transparent">
                <div className="row text-center">
                  <div className="col-6">
                    <small className="text-muted">Modules</small>
                    <div className="fw-bold">12</div>
                  </div>
                  <div className="col-6">
                    <small className="text-muted">Lecturers</small>
                    <div className="fw-bold">3</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && !showForm && (
        <div className="text-center py-5">
          <i className="bi bi-book text-muted" style={{ fontSize: '4rem' }}></i>
          <h5 className="text-muted mt-3">No courses available</h5>
          <p className="text-muted">Click "Add New Course" to create the first course.</p>
          <button 
            className="btn btn-primary mt-2"
            onClick={() => setShowForm(true)}
          >
            Add Your First Course
          </button>
        </div>
      )}
    </div>
  );
};

export default CoursesManagement;