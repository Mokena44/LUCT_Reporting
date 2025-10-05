import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Monitoring = ({ user }) => {
  const [reports, setReports] = useState([]);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});
  const [timeRange, setTimeRange] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMonitoringData();
  }, [user, timeRange]);

  const fetchMonitoringData = async () => {
    try {
      const [reportsResponse, coursesResponse] = await Promise.all([
        axios.get('/api/reports'),
        axios.get('/api/courses')
      ]);
      
      setReports(reportsResponse.data);
      setCourses(coursesResponse.data);
      calculateStats(reportsResponse.data);
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (reportsData) => {
    const totalReports = reportsData.length;
    const totalStudents = reportsData.reduce((sum, report) => sum + report.actual_students_present, 0);
    const avgAttendance = totalReports > 0 ? Math.round(totalStudents / totalReports) : 0;
    
    // Calculate attendance rates
    const attendanceRates = reportsData.map(report => 
      report.total_registered_students > 0 
        ? (report.actual_students_present / report.total_registered_students) * 100 
        : 0
    );
    const avgAttendanceRate = attendanceRates.length > 0 
      ? attendanceRates.reduce((a, b) => a + b) / attendanceRates.length 
      : 0;

    // Role-specific stats
    let roleStats = {};
    
    if (user.role === 'principal_lecturer') {
      const pendingReviews = reportsData.filter(report => report.status === 'submitted').length;
      roleStats.pendingReviews = pendingReviews;
    } else if (user.role === 'program_leader') {
      const totalCourses = courses.length;
      roleStats.totalCourses = totalCourses;
    }

    setStats({
      totalReports,
      totalStudents,
      avgAttendance,
      avgAttendanceRate: Math.round(avgAttendanceRate),
      ...roleStats
    });
  };

  const getRoleSpecificTitle = () => {
    switch(user.role) {
      case 'student': return 'Class Monitoring Dashboard';
      case 'lecturer': return 'Teaching Activity Monitoring';
      case 'principal_lecturer': return 'Faculty Performance Monitoring';
      case 'program_leader': return 'Program Analytics Dashboard';
      default: return 'Monitoring Dashboard';
    }
  };

  const getRoleDescription = () => {
    switch(user.role) {
      case 'student': return 'Monitor your class activities and report submissions';
      case 'lecturer': return 'Track your teaching performance and student engagement';
      case 'principal_lecturer': return 'Oversee faculty teaching quality and provide feedback';
      case 'program_leader': return 'Analyze program performance and course effectiveness';
      default: return 'System monitoring and analytics';
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="d-flex justify-content-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <h2>{getRoleSpecificTitle()}</h2>
          <p className="text-muted">{getRoleDescription()}</p>
        </div>
        <div className="col-auto">
          <select 
            className="form-select"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="semester">This Semester</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-primary">
            <div className="card-body">
              <h5 className="card-title">Total Reports</h5>
              <p className="card-text display-6">{stats.totalReports || 0}</p>
              <small>Across all courses</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-success">
            <div className="card-body">
              <h5 className="card-title">Students Reached</h5>
              <p className="card-text display-6">{stats.totalStudents || 0}</p>
              <small>Total attendance</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-info">
            <div className="card-body">
              <h5 className="card-title">Avg. Attendance</h5>
              <p className="card-text display-6">{stats.avgAttendance || 0}</p>
              <small>Per lecture</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-warning">
            <div className="card-body">
              <h5 className="card-title">Attendance Rate</h5>
              <p className="card-text display-6">{stats.avgAttendanceRate || 0}%</p>
              <small>Overall average</small>
            </div>
          </div>
        </div>

        {/* Role-specific additional stats */}
        {user.role === 'principal_lecturer' && stats.pendingReviews !== undefined && (
          <div className="col-md-3 mb-3">
            <div className="card text-white bg-danger">
              <div className="card-body">
                <h5 className="card-title">Pending Reviews</h5>
                <p className="card-text display-6">{stats.pendingReviews}</p>
                <small>Awaiting feedback</small>
              </div>
            </div>
          </div>
        )}

        {user.role === 'program_leader' && stats.totalCourses !== undefined && (
          <div className="col-md-3 mb-3">
            <div className="card text-white bg-secondary">
              <div className="card-body">
                <h5 className="card-title">Total Courses</h5>
                <p className="card-text display-6">{stats.totalCourses}</p>
                <small>Active courses</small>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Role-specific Monitoring Sections */}
      <div className="row">
        {/* Recent Activity - Common for all roles */}
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Activity</h5>
            </div>
            <div className="card-body">
              {reports.length === 0 ? (
                <p className="text-muted text-center py-3">No recent activity to display.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Course</th>
                        <th>Lecturer</th>
                        <th>Class</th>
                        <th>Attendance</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.slice(0, 8).map(report => (
                        <tr key={report.id}>
                          <td>{new Date(report.date_of_lecture).toLocaleDateString()}</td>
                          <td>
                            <strong>{report.course_code}</strong>
                            <br />
                            <small className="text-muted">{report.course_name}</small>
                          </td>
                          <td>{report.lecturer_name}</td>
                          <td>{report.class_name}</td>
                          <td>
                            {report.actual_students_present}/{report.total_registered_students}
                            <br />
                            <small className="text-muted">
                              ({Math.round((report.actual_students_present / report.total_registered_students) * 100)}%)
                            </small>
                          </td>
                          <td>
                            <span className={`badge ${
                              report.status === 'submitted' ? 'bg-warning' :
                              report.status === 'reviewed' ? 'bg-info' : 'bg-success'
                            }`}>
                              {report.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Role-specific Side Panels */}
        <div className="col-md-4">
          {/* Student Panel */}
          {user.role === 'student' && (
            <div className="card mb-3">
              <div className="card-header">
                <h6 className="mb-0">My Classes</h6>
              </div>
              <div className="card-body">
                <p className="text-muted">View your enrolled classes and track progress.</p>
                <div className="d-grid">
                  <button className="btn btn-outline-primary btn-sm">
                    View My Classes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Lecturer Panel */}
          {user.role === 'lecturer' && (
            <div className="card mb-3">
              <div className="card-header">
                <h6 className="mb-0">Teaching Analytics</h6>
              </div>
              <div className="card-body">
                <p className="text-muted">Monitor your teaching performance and student engagement metrics.</p>
                <div className="d-grid gap-2">
                  <button className="btn btn-outline-primary btn-sm">
                    Performance Report
                  </button>
                  <button className="btn btn-outline-success btn-sm">
                    Student Feedback
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Principal Lecturer Panel */}
          {user.role === 'principal_lecturer' && (
            <div className="card mb-3">
              <div className="card-header">
                <h6 className="mb-0">Faculty Oversight</h6>
              </div>
              <div className="card-body">
                <p className="text-muted">Review teaching quality and provide feedback to lecturers.</p>
                <div className="d-grid gap-2">
                  <button className="btn btn-outline-danger btn-sm">
                    Review Pending Reports ({stats.pendingReviews || 0})
                  </button>
                  <button className="btn btn-outline-info btn-sm">
                    Faculty Analytics
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Program Leader Panel */}
          {user.role === 'program_leader' && (
            <div className="card mb-3">
              <div className="card-header">
                <h6 className="mb-0">Program Management</h6>
              </div>
              <div className="card-body">
                <p className="text-muted">Manage courses and monitor program performance.</p>
                <div className="d-grid gap-2">
                  <button className="btn btn-outline-primary btn-sm">
                    Manage Courses
                  </button>
                  <button className="btn btn-outline-success btn-sm">
                    Program Analytics
                  </button>
                  <button className="btn btn-outline-warning btn-sm">
                    Assign Lecturers
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Stats Card */}
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0">Quick Stats</h6>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-6 mb-3">
                  <div className="border rounded p-2">
                    <h5 className="text-primary mb-1">{reports.filter(r => r.status === 'submitted').length}</h5>
                    <small className="text-muted">Submitted</small>
                  </div>
                </div>
                <div className="col-6 mb-3">
                  <div className="border rounded p-2">
                    <h5 className="text-success mb-1">{reports.filter(r => r.status === 'approved').length}</h5>
                    <small className="text-muted">Approved</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="border rounded p-2">
                    <h5 className="text-info mb-1">{courses.length}</h5>
                    <small className="text-muted">Courses</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="border rounded p-2">
                    <h5 className="text-warning mb-1">
                      {[...new Set(reports.map(r => r.lecturer_name))].length}
                    </h5>
                    <small className="text-muted">Lecturers</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Monitoring;