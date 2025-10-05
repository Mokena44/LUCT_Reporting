import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const ReportsList = ({ user }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchReports();
  }, [user]);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(report => {
    if (filter === 'all') return true;
    return report.status === filter;
  });

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { class: 'bg-warning text-dark', text: 'Submitted' },
      reviewed: { class: 'bg-info text-white', text: 'Reviewed' },
      approved: { class: 'bg-success text-white', text: 'Approved' }
    };
    
    const config = statusConfig[status] || { class: 'bg-secondary text-white', text: status };
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const getAttendancePercentage = (actual, total) => {
    return total > 0 ? Math.round((actual / total) * 100) : 0;
  };

  const getAttendanceClass = (percentage) => {
    if (percentage >= 80) return 'text-success';
    if (percentage >= 60) return 'text-warning';
    return 'text-danger';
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          {user.role === 'lecturer' ? 'My Reports' : 
           user.role === 'principal_lecturer' ? 'Faculty Reports' : 
           user.role === 'program_leader' ? 'All Reports' : 'Class Reports'}
        </h2>
        
        {user.role === 'lecturer' && (
          <Link to="/reports/new" className="btn btn-primary">
            <i className="bi bi-plus-circle"></i> New Report
          </Link>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-white bg-primary">
            <div className="card-body">
              <h5 className="card-title">Total Reports</h5>
              <p className="card-text display-6">{reports.length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-success">
            <div className="card-body">
              <h5 className="card-title">Submitted</h5>
              <p className="card-text display-6">
                {reports.filter(r => r.status === 'submitted').length}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-info">
            <div className="card-body">
              <h5 className="card-title">Reviewed</h5>
              <p className="card-text display-6">
                {reports.filter(r => r.status === 'reviewed').length}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-warning">
            <div className="card-body">
              <h5 className="card-title">Approved</h5>
              <p className="card-text display-6">
                {reports.filter(r => r.status === 'approved').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-3">
        <div className="col-md-3">
          <select 
            className="form-select" 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="submitted">Submitted</option>
            <option value="reviewed">Reviewed</option>
            <option value="approved">Approved</option>
          </select>
        </div>
        <div className="col-md-9 text-end">
          <small className="text-muted">
            Showing {filteredReports.length} of {reports.length} reports
          </small>
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <h5 className="text-muted">No reports found</h5>
            <p className="text-muted">
              {filter !== 'all' ? `No reports with status "${filter}"` : 'No reports available'}
            </p>
            {user.role === 'lecturer' && (
              <Link to="/reports/new" className="btn btn-primary mt-2">
                Create Your First Report
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Date</th>
                <th>Course</th>
                <th>Class</th>
                <th>Lecturer</th>
                <th>Attendance</th>
                <th>Topic</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td>
                    <div>
                      <strong>{new Date(report.date_of_lecture).toLocaleDateString()}</strong>
                      <br />
                      <small className="text-muted">{report.scheduled_time}</small>
                    </div>
                  </td>
                  <td>
                    <div>
                      <strong>{report.course_code}</strong>
                      <br />
                      <small className="text-muted">{report.course_name}</small>
                    </div>
                  </td>
                  <td>{report.class_name}</td>
                  <td>{report.lecturer_name}</td>
                  <td>
                    <div>
                      {report.actual_students_present}/{report.total_registered_students}
                      <br />
                      <small className={getAttendanceClass(
                        getAttendancePercentage(report.actual_students_present, report.total_registered_students)
                      )}>
                        ({getAttendancePercentage(report.actual_students_present, report.total_registered_students)}%)
                      </small>
                    </div>
                  </td>
                  <td>
                    <div className="text-truncate" style={{ maxWidth: '200px' }} title={report.topic_taught}>
                      {report.topic_taught}
                    </div>
                  </td>
                  <td>{getStatusBadge(report.status)}</td>
                  <td>
                    <button 
                      className="btn btn-sm btn-outline-primary"
                      data-bs-toggle="modal"
                      data-bs-target={`#reportModal${report.id}`}
                    >
                      View Details
                    </button>

                    {/* Report Details Modal */}
                    <div className="modal fade" id={`reportModal${report.id}`} tabIndex="-1">
                      <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                          <div className="modal-header">
                            <h5 className="modal-title">Report Details - {report.course_code}</h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                          </div>
                          <div className="modal-body">
                            <div className="row">
                              <div className="col-md-6">
                                <h6>Course Information</h6>
                                <p><strong>Course:</strong> {report.course_name} ({report.course_code})</p>
                                <p><strong>Class:</strong> {report.class_name}</p>
                                <p><strong>Faculty:</strong> {report.faculty_name}</p>
                                <p><strong>Week:</strong> {report.week_of_reporting}</p>
                              </div>
                              <div className="col-md-6">
                                <h6>Lecture Details</h6>
                                <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                                <p><strong>Time:</strong> {report.scheduled_time}</p>
                                <p><strong>Venue:</strong> {report.venue}</p>
                                <p><strong>Lecturer:</strong> {report.lecturer_name}</p>
                              </div>
                            </div>

                            <div className="row mt-3">
                              <div className="col-md-6">
                                <h6>Attendance</h6>
                                <p>
                                  <strong>Present:</strong> {report.actual_students_present} / {report.total_registered_students} 
                                  <span className={getAttendanceClass(
                                    getAttendancePercentage(report.actual_students_present, report.total_registered_students)
                                  )}>
                                    {' '}({getAttendancePercentage(report.actual_students_present, report.total_registered_students)}%)
                                  </span>
                                </p>
                              </div>
                              <div className="col-md-6">
                                <h6>Status</h6>
                                <p>{getStatusBadge(report.status)}</p>
                              </div>
                            </div>

                            <div className="mt-3">
                              <h6>Topic Taught</h6>
                              <div className="border p-3 rounded bg-light">
                                {report.topic_taught}
                              </div>
                            </div>

                            <div className="mt-3">
                              <h6>Learning Outcomes</h6>
                              <div className="border p-3 rounded bg-light">
                                {report.learning_outcomes}
                              </div>
                            </div>

                            {report.recommendations && (
                              <div className="mt-3">
                                <h6>Recommendations</h6>
                                <div className="border p-3 rounded bg-light">
                                  {report.recommendations}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            {(user.role === 'principal_lecturer' || user.role === 'program_leader') && (
                              <button type="button" className="btn btn-primary">Add Feedback</button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ReportsList;