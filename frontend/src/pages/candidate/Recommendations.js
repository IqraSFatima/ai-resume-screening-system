import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Badge, Button, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import API from '../../services/api';

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await API.get('/recommendations');
      setRecommendations(res.data.data.recommendations);
    } catch (err) {
      setError('Failed to fetch recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return 'success';
    if (score >= 55) return 'primary';
    if (score >= 35) return 'warning';
    return 'danger';
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2 text-muted">Analyzing jobs against your profile...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5">
      <h2>🎯 AI Recommended Jobs</h2>
      <p className="text-muted">Jobs ranked by AI matching against your skills, experience, and education</p>

      {error && <Alert variant="danger">{error}</Alert>}

      {recommendations.length === 0 ? (
        <Alert variant="info">
          <h5>No recommendations found.</h5>
          <p className="mb-0">
            Please make sure you have uploaded a valid PDF resume or completed the skills and experience sections on your profile.
          </p>
        </Alert>
      ) : (
        <Row>
          {recommendations.map((rec) => (
            <Col md={12} key={rec.job_id} className="mb-4">
              <Card className="shadow-sm border-0">
                <Card.Body className="p-4">
                  <Row className="align-items-center">
                    <Col md={8} className="border-end">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h4 className="mb-1">{rec.job_title}</h4>
                          <h6 className="text-muted">🏢 {rec.company} | 📍 {rec.location}</h6>
                        </div>
                        <Badge bg="secondary" className="p-2">{rec.employmentType}</Badge>
                      </div>

                      <p className="text-muted small">
                        Matched skills: {rec.matched_skills?.length > 0 ? (
                          rec.matched_skills.slice(0, 5).map((s, idx) => (
                            <Badge key={idx} bg="success" className="me-1">{s}</Badge>
                          ))
                        ) : 'None'}
                      </p>

                      <p className="text-muted small">
                        Missing / Gap skills: {rec.missing_skills?.length > 0 ? (
                          rec.missing_skills.slice(0, 5).map((s, idx) => (
                            <Badge key={idx} bg="danger" className="me-1">{s}</Badge>
                          ))
                        ) : <Badge bg="success">None! Perfect fit</Badge>}
                      </p>

                      <Link to={`/candidate/jobs/${rec.job_id}`} className="btn btn-outline-primary btn-sm mt-2">
                        View Full Details & Apply
                      </Link>
                    </Col>

                    <Col md={4} className="text-center">
                      <h1 className={`display-4 fw-bold text-${getScoreColor(rec.overall_score)}`}>
                        {rec.overall_score}%
                      </h1>
                      <div className="px-4">
                        <ProgressBar
                          now={rec.overall_score}
                          variant={getScoreColor(rec.overall_score)}
                          className="mb-2"
                          style={{ height: '8px' }}
                        />
                      </div>
                      <span className="text-muted small fw-semibold">AI Suitability Score</span>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Recommendations;