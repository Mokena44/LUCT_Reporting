import React from 'react';
import { Link } from 'react-router-dom';

const Dashboard = ({ user }) => {
  return (
    <div className="container mt-4">
      {/* Welcome Header */}
      <div className="card mb-4">
        <div className="card-body p-4">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h2 className="mb-2">Welcome back, {user.full_name}!</h2>
              <p className="text-muted mb-0 fs-5">
                Role: <span className="badge bg-primary fs-6">{user.role.replace('_', ' ').toUpperCase()}</span>
              </p>
            </div>
            <div className="col-md-4 text-end">
              <div className="bg-light rounded p-3">
                <h5 className="mb-1">{user.faculty}</h5>
                <small className="text-muted">Your Faculty</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Cards - Bigger Size */}
      <div className="row">
        {/* Lecturer Features */}
        {user.role === 'lecturer' && (
          <>
            <div className="col-lg-6 col-xl-4 mb-4">
              <Link to="/reports/new" className="text-decoration-none">
                <div className="card dashboard-card h-100">
                  <div className="card-body text-center p-5">
                    <div className="feature-icon mb-3">
                      <i className="bi bi-file-earmark-plus display-4 text-primary"></i>
                    </div>
                    <h4 className="card-title mb-3">Submit Report</h4>
                    <p className="card-text fs-5">
                      Create and submit new lecture reports with complete attendance and topic details
                    </p>
                  </div>
                </div>
              </Link>
            </div>
            <div className="col-lg-6 col-xl-4 mb-4">
              <Link to="/reports" className="text-decoration-none">
                <div className="card dashboard-card h-100">
                  <div className="card-body text-center p-5">
                    <div className="feature-icon mb-3">
                      <i className="bi bi-list-check display-4 text-success"></i>
                    </div>
                    <h4 className="card-title mb-3">My Reports</h4>
                    <p className="card-text fs-5">
                      View, manage, and track all your submitted lecture reports and their status
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </>
        )}
        
        {/* Student Features */}
        {user.role === 'student' && (
          <div className="col-lg-6 col-xl-4 mb-4">
            <Link to="/reports" className="text-decoration-none">
              <div className="card dashboard-card h-100">
                <div className="card-body text-center p-5">
                  <div className="feature-icon mb-3">
                    <i className="bi bi-eye display-4 text-info"></i>
                  </div>
                  <h4 className="card-title mb-3">View Reports</h4>
                  <p className="card-text fs-5">
                    Access and review lecture reports from your courses and track class activities
                  </p>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Principal Lecturer Features */}
        {user.role === 'principal_lecturer' && (
          <>
            <div className="col-lg-6 col-xl-4 mb-4">
              <Link to="/feedback" className="text-decoration-none">
                <div className="card dashboard-card h-100">
                  <div className="card-body text-center p-5">
                    <div className="feature-icon mb-3">
                      <i className="bi bi-chat-dots display-4 text-warning"></i>
                    </div>
                    <h4 className="card-title mb-3">Review Feedback</h4>
                    <p className="card-text fs-5">
                      Provide feedback and review lecture reports from faculty lecturers
                    </p>
                  </div>
                </div>
              </Link>
            </div>
            <div className="col-lg-6 col-xl-4 mb-4">
              <Link to="/courses" className="text-decoration-none">
                <div className="card dashboard-card h-100">
                  <div className="card-body text-center p-5">
                    <div className="feature-icon mb-3">
                      <i className="bi bi-book display-4 text-primary"></i>
                    </div>
                    <h4 className="card-title mb-3">Course Overview</h4>
                    <p className="card-text fs-5">
                      Monitor courses and teaching activities within your faculty
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </>
        )}

        {/* Program Leader Features */}
        {user.role === 'program_leader' && (
          <div className="col-lg-6 col-xl-4 mb-4">
            <Link to="/courses" className="text-decoration-none">
              <div className="card dashboard-card h-100">
                <div className="card-body text-center p-5">
                  <div className="feature-icon mb-3">
                    <i className="bi bi-gear display-4 text-success"></i>
                  </div>
                  <h4 className="card-title mb-3">Manage Courses</h4>
                  <p className="card-text fs-5">
                    Create, edit, and manage courses and program curriculum
                  </p>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Common Features for All Roles */}
        <div className="col-lg-6 col-xl-4 mb-4">
          <Link to="/monitoring" className="text-decoration-none">
            <div className="card dashboard-card h-100">
              <div className="card-body text-center p-5">
                <div className="feature-icon mb-3">
                  <i className="bi bi-graph-up display-4 text-info"></i>
                </div>
                <h4 className="card-title mb-3">Monitoring</h4>
                <p className="card-text fs-5">
                  Access real-time analytics and monitoring dashboard for system overview
                </p>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-lg-6 col-xl-4 mb-4">
          <Link to="/ratings" className="text-decoration-none">
            <div className="card dashboard-card h-100">
              <div className="card-body text-center p-5">
                <div className="feature-icon mb-3">
                  <i className="bi bi-star display-4 text-warning"></i>
                </div>
                <h4 className="card-title mb-3">Rating System</h4>
                <p className="card-text fs-5">
                  Rate lecturers, courses, and provide feedback for continuous improvement
                </p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;