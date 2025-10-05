import React, { useState, useEffect } from 'react';
import axios from 'axios';

const RatingSystem = ({ user }) => {
  const [ratings, setRatings] = useState([]);
  const [selectedType, setSelectedType] = useState('lecturer');
  const [targetId, setTargetId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [lecturers, setLecturers] = useState([]);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ratingsResponse, lecturersResponse, coursesResponse] = await Promise.all([
        axios.get('/api/ratings'),
        axios.get('/api/users/lecturers'),
        axios.get('/api/courses')
      ]);
      
      setRatings(ratingsResponse.data);
      setLecturers(lecturersResponse.data);
      setCourses(coursesResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!targetId || !rating) return;

    setLoading(true);
    try {
      await axios.post('/api/ratings', {
        target_type: selectedType,
        target_id: targetId,
        rating: rating,
        comment: comment
      });
      
      alert('Rating submitted successfully!');
      setRating(5);
      setComment('');
      setTargetId('');
      fetchData(); // Refresh ratings
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Error submitting rating. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTargetName = (rating) => {
    if (rating.target_type === 'lecturer') {
      const lecturer = lecturers.find(l => l.id === rating.target_id);
      return lecturer ? lecturer.full_name : 'Unknown Lecturer';
    } else if (rating.target_type === 'course') {
      const course = courses.find(c => c.id === rating.target_id);
      return course ? `${course.course_code} - ${course.course_name}` : 'Unknown Course';
    }
    return 'Unknown';
  };

  const renderStars = (ratingValue) => {
    return (
      <div className="d-flex">
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            className={`fs-5 ${ratingValue >= star ? 'text-warning' : 'text-muted'}`}
          >
            ⭐
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h3 className="mb-0">Rating System</h3>
              <p className="mb-0 mt-1">Rate lecturers, courses, and classes</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        {/* Submit Rating Form */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Submit New Rating</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmitRating}>
                {/* Rating Type */}
                <div className="mb-3">
                  <label className="form-label">Rate</label>
                  <select
                    className="form-control"
                    value={selectedType}
                    onChange={(e) => {
                      setSelectedType(e.target.value);
                      setTargetId('');
                    }}
                  >
                    <option value="lecturer">Lecturer</option>
                    <option value="course">Course</option>
                    <option value="class">Class</option>
                  </select>
                </div>

                {/* Target Selection */}
                <div className="mb-3">
                  <label className="form-label">
                    {selectedType === 'lecturer' ? 'Select Lecturer' : 
                     selectedType === 'course' ? 'Select Course' : 'Select Class'}
                  </label>
                  <select
                    className="form-control"
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    required
                  >
                    <option value="">Select {selectedType}</option>
                    {selectedType === 'lecturer' && lecturers.map(lecturer => (
                      <option key={lecturer.id} value={lecturer.id}>
                        {lecturer.full_name}
                      </option>
                    ))}
                    {selectedType === 'course' && courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.course_code} - {course.course_name}
                      </option>
                    ))}
                    {selectedType === 'class' && (
                      <>
                        <option value="1">DIT-1A</option>
                        <option value="2">BBIT-2B</option>
                        <option value="3">DBIT-3C</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Star Rating */}
                <div className="mb-3">
                  <label className="form-label">Rating</label>
                  <div className="d-flex align-items-center mb-2">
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

                {/* Comment */}
                <div className="mb-4">
                  <label className="form-label">Comments (Optional)</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience, suggestions, or feedback..."
                  />
                </div>

                {/* Submit Button */}
                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={loading || !targetId}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Submitting...
                      </>
                    ) : (
                      'Submit Rating'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Ratings History */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">My Ratings</h5>
            </div>
            <div className="card-body">
              {ratings.filter(r => r.user_id === user.id).length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-star text-muted" style={{ fontSize: '3rem' }}></i>
                  <h5 className="mt-3 text-muted">No Ratings Yet</h5>
                  <p className="text-muted">Submit your first rating to see it here.</p>
                </div>
              ) : (
                <div className="list-group">
                  {ratings
                    .filter(r => r.user_id === user.id)
                    .map(rating => (
                      <div key={rating.id} className="list-group-item">
                        <div className="d-flex w-100 justify-content-between">
                          <h6 className="mb-1">{getTargetName(rating)}</h6>
                          <small className="text-muted">
                            {new Date(rating.created_at).toLocaleDateString()}
                          </small>
                        </div>
                        <div className="mb-2">
                          {renderStars(rating.rating)}
                        </div>
                        {rating.comment && (
                          <p className="mb-1">{rating.comment}</p>
                        )}
                        <small className="text-muted text-capitalize">
                          {rating.target_type}
                        </small>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Overall Ratings Summary */}
          <div className="card mt-4">
            <div className="card-header">
              <h5 className="mb-0">Ratings Summary</h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-4">
                  <div className="border rounded p-2">
                    <h5 className="text-primary mb-1">
                      {ratings.filter(r => r.target_type === 'lecturer').length}
                    </h5>
                    <small className="text-muted">Lecturers</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="border rounded p-2">
                    <h5 className="text-success mb-1">
                      {ratings.filter(r => r.target_type === 'course').length}
                    </h5>
                    <small className="text-muted">Courses</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="border rounded p-2">
                    <h5 className="text-info mb-1">
                      {ratings.filter(r => r.target_type === 'class').length}
                    </h5>
                    <small className="text-muted">Classes</small>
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

export default RatingSystem;