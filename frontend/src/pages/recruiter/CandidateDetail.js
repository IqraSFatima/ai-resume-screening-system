import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Badge, Button, Spinner, Alert, Table } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import API from '../../services/api';

const CandidateDetail = () => {
  const { id } = useParams(); // application ID
  const [application, setApplication] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCandidateDetails();
  }, [id]);

  const fetchCandidateDetails = async () => {
    try {
      // Get the application to find resume ID
      const res = await API.get('/applications');
      const apps = res.data.data.applications;
      const app = apps.find(a => a._id === id);

      if (!app) {
        setError('Application not found');
        return;
      }

      setApplication(app);

      // Fetch the candidate's resume
      if (app.resumeId?._id || app.resumeId) {
        const resumeId = typeof app.resumeId === 'object' ? app.resumeId._id : app.resumeId;
        try {
          const resumeRes = await API.get(`/resumes/${resumeId}`);
          setResume(resumeRes.data.data.resume);
        } catch (err) {
          console.error('Could not load resume:', err);
        }
      }
    } catch (err) {
      setError('Failed to load candidate details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" style={{ color: '#4f46e5' }} />
      </Container>
    );
  }

  if (error || !application) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error || 'Not found'}</Alert>
        <Link to="/recruiter/applications" className="btn btn-primary">← Back</Link>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5" style={{ maxWidth: '900px' }}>
      <Link to="/recruiter/applications" className="btn btn-outline-secondary mb-3">
        ← Back to Applications
      </Link>

      {/* ── Candidate Info ── */}
      <Card className="mb-4">
        <Card.Header>👤 Candidate Profile</Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <h4 className="fw-bold">{application.candidateId?.name}</h4>
              <p className="text-muted mb-1">📧 {application.candidateId?.email}</p>
              <p className="text-muted mb-1">📄 Applied for: <strong>{application.jobId?.title}</strong></p>
              <p className="text-muted">🏢 {application.jobId?.company}</p>
            </Col>
            <Col md={6} className="text-end">
              <h2
                className="fw-bold"
                style={{
                  background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                {application.matchScore}%
              </h2>
              <p className="text-muted">Overall Match Score</p>
              <Badge
                bg={application.status === 'shortlisted' ? 'success' : application.status === 'rejected' ? 'danger' : 'warning'}
                className="p-2 text-capitalize"
              >
                {application.status}
              </Badge>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* ── Match Breakdown ── */}
      <Card className="mb-4">
        <Card.Header>🎯 Match Breakdown</Card.Header>
        <Card.Body>
          <Row className="text-center g-3">
            <Col md={3}>
              <h5 className="fw-bold text-primary">{application.matchDetails?.skillScore || 0}%</h5>
              <small className="text-muted">Skills</small>
            </Col>
            <Col md={3}>
              <h5 className="fw-bold text-info">{application.matchDetails?.textSimilarity || 0}%</h5>
              <small className="text-muted">NLP Similarity</small>
            </Col>
            <Col md={3}>
              <h5 className="fw-bold text-success">{application.matchDetails?.experienceScore || 0}%</h5>
              <small className="text-muted">Experience</small>
            </Col>
            <Col md={3}>
              <h5 className="fw-bold text-warning">{application.matchDetails?.educationScore || 0}%</h5>
              <small className="text-muted">Education</small>
            </Col>
          </Row>
          <hr />
          <Row>
            <Col md={6}>
              <h6 className="text-success fw-bold">✅ Matched Skills</h6>
              {application.matchDetails?.matchedSkills?.length > 0 ? (
                application.matchDetails.matchedSkills.map((s, i) => (
                  <Badge key={i} bg="success" className="me-1 mb-1">{s}</Badge>
                ))
              ) : <span className="text-muted">None</span>}
            </Col>
            <Col md={6}>
              <h6 className="text-danger fw-bold">⚠️ Missing Skills</h6>
              {application.matchDetails?.missingSkills?.length > 0 ? (
                application.matchDetails.missingSkills.map((s, i) => (
                  <Badge key={i} bg="danger" className="me-1 mb-1">{s}</Badge>
                ))
              ) : <span className="text-success">All matched!</span>}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* ── Resume Analysis ── */}
      <Card className="mb-4">
        <Card.Header>📄 Resume Analysis</Card.Header>
        <Card.Body>
          {resume ? (
            <>
              <p><strong>File:</strong> {resume.originalName}</p>
              <h6 className="fw-bold mt-3">Extracted Skills</h6>
              <div className="mb-3">
                {resume.parsedData?.skills?.length > 0 ? (
                  resume.parsedData.skills.map((s, i) => (
                    <Badge key={i} bg="primary" className="me-1 mb-1 p-2">{s}</Badge>
                  ))
                ) : <span className="text-muted">No skills extracted</span>}
              </div>
              <h6 className="fw-bold">Extracted Text</h6>
              <Card style={{ background: '#f8fafc', maxHeight: '250px', overflow: 'auto' }}>
                <Card.Body>
                  <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', margin: 0 }}>
                    {resume.extractedText?.substring(0, 1500) || 'No text extracted.'}
                  </pre>
                </Card.Body>
              </Card>
            </>
          ) : (
            <Alert variant="warning">Resume details could not be loaded.</Alert>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default CandidateDetail;