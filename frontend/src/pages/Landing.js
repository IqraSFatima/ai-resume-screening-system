import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { isAuthenticated, isCandidate, isRecruiter } = useAuth();

  if (isCandidate) return <Navigate to="/candidate/dashboard" replace />;
  if (isRecruiter) return <Navigate to="/recruiter/dashboard" replace />;

  return (
    <div>
      {/* ── Hero Section ── */}
      <div
        className="text-white py-5"
        style={{
          background: 'linear-gradient(135deg, #0d6efd 0%, #6610f2 50%, #6f42c1 100%)',
          borderRadius: '0 0 30px 30px'
        }}
      >
        <Container className="py-5 text-center">
          <h1 className="display-4 fw-bold mb-3">
            🎓 AI-Powered Resume Screening
          </h1>
          <p className="lead mb-4" style={{ maxWidth: '650px', margin: '0 auto' }}>
            Intelligent resume matching and job recommendations powered by
            Natural Language Processing and Machine Learning
          </p>
          <div className="d-flex gap-3 justify-content-center">
            <Link to="/register">
              <Button variant="light" size="lg" className="fw-bold px-4">
                Get Started Free
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline-light" size="lg" className="px-4">
                Login
              </Button>
            </Link>
          </div>
        </Container>
      </div>

      {/* ── Features Section ── */}
      <Container className="mt-5 mb-5">
        <h3 className="text-center mb-4 fw-bold">How It Works</h3>
        <Row className="g-4">
          <Col md={4}>
            <Card className="h-100 text-center p-4 shadow-sm border-0">
              <Card.Body>
                <div style={{ fontSize: '2.5rem' }}>📄</div>
                <h5 className="mt-3 fw-bold">Upload Resume</h5>
                <p className="text-muted">
                  Upload your PDF resume. Our NLP engine automatically extracts
                  skills, experience, and education.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 text-center p-4 shadow-sm border-0">
              <Card.Body>
                <div style={{ fontSize: '2.5rem' }}>🎯</div>
                <h5 className="mt-3 fw-bold">AI Matching</h5>
                <p className="text-muted">
                  TF-IDF vectorization and cosine similarity analysis match your
                  profile against job requirements with detailed scoring.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 text-center p-4 shadow-sm border-0">
              <Card.Body>
                <div style={{ fontSize: '2.5rem' }}>📊</div>
                <h5 className="mt-3 fw-bold">Smart Rankings</h5>
                <p className="text-muted">
                  Recruiters see candidates ranked by suitability. Candidates
                  see jobs ranked by match score.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* ── Tech Stack Section ── */}
      <Container className="mb-5">
        <Card className="shadow-sm border-0 p-4 bg-light">
          <h5 className="text-center fw-bold mb-3">Built With</h5>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            {['React.js', 'Node.js', 'Express', 'MongoDB', 'Python', 'FastAPI', 'scikit-learn', 'NLTK', 'TF-IDF'].map((tech) => (
              <span
                key={tech}
                className="badge bg-dark p-2"
                style={{ fontSize: '0.85rem' }}
              >
                {tech}
              </span>
            ))}
          </div>
        </Card>
      </Container>
    </div>
  );
};

export default Landing;