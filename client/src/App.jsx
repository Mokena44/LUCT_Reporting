import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Components
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ReportForm from './components/ReportForm';
import ReportsList from './components/ReportsList';
import Monitoring from './components/Monitoring';
import FeedbackSystem from './components/FeedbackSystem';
import CoursesManagement from './components/CoursesManagement';
import RatingSystem from './components/RatingSystem';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container mt-4">
          <div className="alert alert-danger">
            <h4>Something went wrong!</h4>
            <p><strong>Error:</strong> {this.state.error?.message}</p>
            <button 
              className="btn btn-primary" 
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        {/* Navigation */}
        {user && (
          <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
            <div className="container">
              <Link className="navbar-brand fw-bold fs-3" to="/dashboard">
                🎓 LUCT Reporting System
              </Link>
              
              <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#navbarNav"
              >
                <span className="navbar-toggler-icon"></span>
              </button>
              
              <div className="collapse navbar-collapse" id="navbarNav">
                <div className="navbar-nav">
                  <Link className="nav-link fs-5 mx-2" to="/dashboard">Dashboard</Link>
                  <Link className="nav-link fs-5 mx-2" to="/reports">Reports</Link>
                  <Link className="nav-link fs-5 mx-2" to="/monitoring">Monitoring</Link>
                  <Link className="nav-link fs-5 mx-2" to="/ratings">Ratings</Link>
                  
                  {/* Principal Lecturer Only */}
                  {user.role === 'principal_lecturer' && (
                    <Link className="nav-link fs-5 mx-2" to="/feedback">Feedback</Link>
                  )}
                  
                  {/* Program Leader & Principal Lecturer */}
                  {(user.role === 'program_leader' || user.role === 'principal_lecturer') && (
                    <Link className="nav-link fs-5 mx-2" to="/courses">Courses</Link>
                  )}
                </div>

                <div className="navbar-nav ms-auto">
                  <span className="navbar-text me-3 fs-5">
                    Welcome, <strong>{user.full_name}</strong> 
                    <span className="badge bg-light text-dark ms-2 fs-6">
                      {user.role.replace('_', ' ').toUpperCase()}
                    </span>
                  </span>
                  <button 
                    className="btn btn-outline-light btn-lg"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </nav>
        )}

        {/* Main Content */}
        <div className="container-fluid">
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                !user ? (
                  <Login onLogin={handleLogin} />
                ) : (
                  <Navigate to="/dashboard" />
                )
              } 
            />
            
            <Route 
              path="/register" 
              element={
                !user ? (
                  <Register onLogin={handleLogin} />
                ) : (
                  <Navigate to="/dashboard" />
                )
              } 
            />
            
            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={
                user ? (
                  <Dashboard user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              } 
            />
            
            <Route 
              path="/reports/new" 
              element={
                user ? (
                  <ReportForm user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              } 
            />
            
            <Route 
              path="/reports" 
              element={
                user ? (
                  <ReportsList user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              } 
            />
            
            <Route 
              path="/monitoring" 
              element={
                user ? (
                  <Monitoring user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              } 
            />
            
            <Route 
              path="/ratings" 
              element={
                user ? (
                  <RatingSystem user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              } 
            />
            
            {/* Role-Specific Routes */}
            <Route 
              path="/feedback" 
              element={
                user && user.role === 'principal_lecturer' ? (
                  <FeedbackSystem user={user} />
                ) : (
                  <Navigate to="/dashboard" />
                )
              } 
            />
            
            <Route 
              path="/courses" 
              element={
                user && (user.role === 'program_leader' || user.role === 'principal_lecturer') ? (
                  <CoursesManagement user={user} />
                ) : (
                  <Navigate to="/dashboard" />
                )
              } 
            />
            
            {/* Default Route */}
            <Route 
              path="/" 
              element={
                <Navigate to={user ? "/dashboard" : "/login"} />
              } 
            />
            
            {/* 404 Route */}
            <Route 
              path="*" 
              element={
                <div className="container mt-4">
                  <div className="card">
                    <div className="card-body text-center py-5">
                      <h2 className="display-4 text-muted">404 - Page Not Found</h2>
                      <p className="text-muted fs-5 mb-4">The page you're looking for doesn't exist.</p>
                      <Link to="/dashboard" className="btn btn-primary btn-lg">
                        Go to Dashboard
                      </Link>
                    </div>
                  </div>
                </div>
              } 
            />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
