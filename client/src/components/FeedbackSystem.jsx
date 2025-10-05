import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FeedbackSystem = ({ user }) => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPendingReports();
  }, []);

  const fetchPendingReports = async () => {
    try {
      const response = await axios.get('/api/reports');
      // Filter reports that are submitted but not yet reviewed
      const pendingReports = response.data.filter(report => report.status === 'submitted');
      setReports(pendingReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedReport || !feedback.trim()) return;

    setLoading(true);
    try {
      // Update report status to reviewed
      await axios.patch(`/api/reports/${selectedReport.id}`, { 
        status: 'reviewed',
        feedback: feedback,
        rating: rating,
        reviewed_by: user.id
      });
      
      alert('Feedback submitted successfully!');
      setFeedback('');
      setRating(5);
      setSelectedReport(null);
      fetchPendingReports(); // Refresh the list
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Error submitting feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getAttendancePercentage = (actual, total) => {
    return total > 0 ? Math.round((actual / total) * 100) : 0;
  };

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h3 className="mb-0">Reports Feedback System</h3>
              <p className="mb-0 mt-1">Review lecturer reports and provide constructive feedback</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        {/* Reports List */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                Reports Pending Review 
                <span className="badge bg-danger ms-2">{reports.length}</span>
              </h5>
            </div>
            <div className="card-body">
              {reports.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '3rem' }}></i>
                  <h5 className="mt-3 text-muted">No reports pending review</h5>
                  <p className="text-muted">All reports have been reviewed.</p>
                </div>
              ) : (
                <div className="list-group">
                  {reports.map(report => (
                    <button
                      key={report.id}
                      className={`list-group-item list-group-item-action ${
                        selectedReport?.id === report.id ? 'active' : ''
                      }`}
                      onClick={() => setSelectedReport(report)}
                    >
                      <div className="d-flex w-100 justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{report.course_code} - {report.class_name}</h6>
                          <p className="mb-1">
                            <strong>Lecturer:</strong> {report.lecturer_name}
                          </p>
                          <small>
                            <strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()} | 
                            <strong> Attendance:</strong> {report.actual_students_present}/{report.total_registered_students} 
                            ({getAttendancePercentage(report.actual_students_present, report.total_registered_students)}%)
                          </small>
                        </div>
                        <span className="badge bg-warning text-dark">Pending</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feedback Form */}
        <div className="col-md-6">
          {selectedReport ? (
            <div className="card">
              <div className="card-header bg-success text-white">
                <h5 className="mb-0">Provide Feedback</h5>
              </div>
              <div className="card-body">
                {/* Report Summary */}
                <div className="mb-4 p-3 border rounded bg-light">
                  <h6>Report Summary:</h6>
                  <p><strong>Course:</strong> {selectedReport.course_name} ({selectedReport.course_code})</p>
                  <p><strong>Class:</strong> {selectedReport.class_name}</p>
                  <p><strong>Topic:</strong> {selectedReport.topic_taught}</p>
                  <p><strong>Date:</strong> {new Date(selectedReport.date_of_lecture).toLocaleDateString()}</p>
                </div>

                <form onSubmit={handleSubmitFeedback}>
                  {/* Rating */}
                  <div className="mb-3">
                    <label className="form-label">Teaching Quality Rating</label>
                    <div className="d-flex align-items-center">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          className={`btn btn-lg ${rating >= star ? 'btn-warning' : 'btn-outline-warning'} me-1`}
                          onClick={() => setRating(star)}
                        >
                          ⭐
                        </button>
                      ))}
                      <span className="ms-3 fw-bold">{rating}/5 Stars</span>
                    </div>
                  </div>

                  {/* Feedback Text */}
                  <div className="mb-4">
                    <label className="form-label">Feedback Comments *</label>
                    <textarea
                      className="form-control"
                      rows="6"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Provide constructive feedback on teaching methods, content coverage, student engagement, and recommendations for improvement..."
                      required
                    />
                    <div className="form-text">
                      Focus on strengths, areas for improvement, and specific recommendations.
                    </div>
                  </div>

                  {/* Learning Outcomes Review */}
                  <div className="mb-3">
                    <label className="form-label">Learning Outcomes Assessment</label>
                    <div className="border rounded p-3 bg-light">
                      <strong>Lecturer's Stated Outcomes:</strong>
                      <p className="mt-1">{selectedReport.learning_outcomes}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                    <button 
                      type="button" 
                      className="btn btn-secondary me-md-2"
                      onClick={() => {
                        setSelectedReport(null);
                        setFeedback('');
                        setRating(5);
                      }}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn btn-success"
                      disabled={loading || !feedback.trim()}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Submitting...
                        </>
                      ) : (
                        'Submit Feedback'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="bi bi-clipboard-check text-muted" style={{ fontSize: '4rem' }}></i>
                <h5 className="text-muted mt-3">Select a Report</h5>
                <p className="text-muted">
                  Choose a report from the left panel to review and provide feedback.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackSystem;