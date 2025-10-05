import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ReportForm = ({ user }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    // All required fields from assignment
    facultyName: 'Faculty of Information Communication Technology',
    className: '',
    weekOfReporting: '',
    dateOfLecture: '',
    courseName: '',
    courseCode: '',
    lecturerName: user.full_name,
    actualStudentsPresent: '',
    totalRegisteredStudents: '',
    venue: '',
    scheduledTime: '',
    topicTaught: '',
    learningOutcomes: '',
    recommendations: ''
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

  const handleCourseChange = (courseCode) => {
    const selectedCourse = courses.find(course => course.course_code === courseCode);
    if (selectedCourse) {
      setFormData({
        ...formData,
        courseCode: selectedCourse.course_code,
        courseName: selectedCourse.course_name
      });
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/reports', formData);
      alert('Report submitted successfully!');
      navigate('/reports');
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Error submitting report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-10">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h3 className="card-title mb-0">Lecturer Reporting Form</h3>
              <p className="mb-0 mt-1">Complete all fields as required</p>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                {/* Row 1: Faculty and Class */}
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Faculty Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        name="facultyName"
                        value={formData.facultyName}
                        onChange={handleChange}
                        required 
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Class Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        name="className"
                        value={formData.className}
                        onChange={handleChange}
                        placeholder="e.g., DIT-1A, BBIT-2B"
                        required 
                      />
                    </div>
                  </div>
                </div>

                {/* Row 2: Week and Date */}
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Week of Reporting *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        name="weekOfReporting"
                        value={formData.weekOfReporting}
                        onChange={handleChange}
                        placeholder="e.g., Week 5, Semester 1 2024"
                        required 
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Date of Lecture *</label>
                      <input 
                        type="date" 
                        className="form-control" 
                        name="dateOfLecture"
                        value={formData.dateOfLecture}
                        onChange={handleChange}
                        required 
                      />
                    </div>
                  </div>
                </div>

                {/* Row 3: Course Information */}
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Course Code *</label>
                      <select 
                        className="form-control" 
                        name="courseCode"
                        value={formData.courseCode}
                        onChange={(e) => handleCourseChange(e.target.value)}
                        required
                      >
                        <option value="">Select Course Code</option>
                        {courses.map(course => (
                          <option key={course.id} value={course.course_code}>
                            {course.course_code}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Course Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        name="courseName"
                        value={formData.courseName}
                        onChange={handleChange}
                        required 
                        readOnly
                      />
                    </div>
                  </div>
                </div>

                {/* Row 4: Lecturer and Venue */}
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Lecturer's Name *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        name="lecturerName"
                        value={formData.lecturerName}
                        onChange={handleChange}
                        required 
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Venue of Class *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        placeholder="e.g., Room 101, ICT Building"
                        required 
                      />
                    </div>
                  </div>
                </div>

                {/* Row 5: Attendance and Time */}
                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Actual Students Present *</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        name="actualStudentsPresent"
                        value={formData.actualStudentsPresent}
                        onChange={handleChange}
                        min="1"
                        max="200"
                        required 
                      />
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Total Registered Students *</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        name="totalRegisteredStudents"
                        value={formData.totalRegisteredStudents}
                        onChange={handleChange}
                        min="1"
                        max="200"
                        required 
                      />
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Scheduled Lecture Time *</label>
                      <input 
                        type="time" 
                        className="form-control" 
                        name="scheduledTime"
                        value={formData.scheduledTime}
                        onChange={handleChange}
                        required 
                      />
                    </div>
                  </div>
                </div>

                {/* Topic Taught */}
                <div className="mb-3">
                  <label className="form-label">Topic Taught *</label>
                  <textarea 
                    className="form-control" 
                    name="topicTaught"
                    value={formData.topicTaught}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe the main topic covered in this lecture..."
                    required 
                  />
                </div>

                {/* Learning Outcomes */}
                <div className="mb-3">
                  <label className="form-label">Learning Outcomes *</label>
                  <textarea 
                    className="form-control" 
                    name="learningOutcomes"
                    value={formData.learningOutcomes}
                    onChange={handleChange}
                    rows="3"
                    placeholder="List the specific learning outcomes achieved by students..."
                    required 
                  />
                </div>

                {/* Recommendations */}
                <div className="mb-4">
                  <label className="form-label">Lecturer's Recommendations</label>
                  <textarea 
                    className="form-control" 
                    name="recommendations"
                    value={formData.recommendations}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Any recommendations for improvement, follow-up actions, or notes..."
                  />
                </div>

                {/* Submit Buttons */}
                <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                  <button 
                    type="button" 
                    className="btn btn-secondary me-md-2"
                    onClick={() => navigate('/dashboard')}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Submitting...
                      </>
                    ) : (
                      'Submit Report'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportForm;