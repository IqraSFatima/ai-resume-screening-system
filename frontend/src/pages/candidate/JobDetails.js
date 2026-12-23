import React, { useState, useEffect } from 'react';
import {
  Container, Card, Row, Col, Badge, Button,
  ProgressBar, Spinner, Alert, Modal, Form, Collapse
} from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [match, setMatch] = useState(null);
  const [resumes, setResumes] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [matchLoading, setMatchLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Application Modal state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // Gemini AI Explanation state
  const [aiExplanation, setAiExplanation] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showAiBox, setShowAiBox] = useState(false);

  useEffect(() => {
    fetchJob();
    fetchMatchAnalysis();
    fetchCandidateResumes();
    checkIfAlreadyApplied();
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await API.get(`/jobs/${id}`);
      setJob(res.data.data.job);
    } catch (err) {
      setError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const fetchMatchAnalysis = async () => {
    try {
      setMatchLoading(true);
      const res = await API.get(`/jobs/${id}/match`);
      if (res.data.success) {
        setMatch(res.data);
      }
    } catch (err) {
      console.error('Match analysis load error:', err);
    } finally {
      setMatchLoading(false);
    }
  };

  const fetchCandidateResumes = async () => {
    try {
      const res = await API.get('/resumes');
      const list = res.data.data.resumes;
      setResumes(list);
      if (list.length > 0) {
        setSelectedResumeId(list[0]._id);
      }
    } catch (err) {
      console.error('Error fetching resumes:', err);
    }
  };

  const checkIfAlreadyApplied = async () => {
    try {
      const res = await API.get('/applications');
      const myApps = res.data.data.applications;
      const alreadyApplied = myApps.some(app => app.jobId?._id === id);
      setHasApplied(alreadyApplied);
    } catch (err) {
      console.error('Check applications error:', err);
    }
  };

  const fetchAiExplanation = async () => {
    if (aiExplanation) {
      setShowAiBox(!showAiBox);
      return;
    }

    setLoadingAi(true);
    setShowAiBox(true);
    try {
      const res = await API.post('/ai/explain-match', { jobId: id });
      setAiExplanation(res.data.data);
    } catch (err) {
      toast.error('Could not fetch AI explanation.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedResumeId) {
      toast.error('Please select or upload a resume first.');
      return;
    }

    setApplying(true);
    try {
      await API.post('/applications', {
        jobId: id,
        resumeId: selectedResumeId
      });
      toast.success('Your job application was submitted successfully!');
      setHasApplied(true);
      setShowApplyModal(false);
      navigate('/candidate/applications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const getScoreVariant = (score) => {
    if (score >= 75) return 'success';
    if (score >= 50) return 'primary';
    if (score >= 30) return 'warning';
    return 'danger';
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2 text-muted">Loading job information...</p>
      </Container>
    );
  }

  if (error || !job) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error || 'Job not found'}</Alert>
        <Link to="/candidate/jobs" className="btn btn-primary">
          ← Back to Job Search
        </Link>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5" style={{ maxWidth: '950px' }}>
      <Link to="/candidate/jobs" className="btn btn-outline-secondary mb-3">
        ← Back to Browse Jobs
      </Link>

      {/* ── Match Analysis Card ── */}
      <Card className="shadow-sm mb-4 border-0 bg-light">
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">🎯 AI Suitability & Match Score</h4>
            {matchLoading && <Spinner animation="border" size="sm" variant="primary" />}
          </div>

          {match && match.hasData ? (
            <div>
              <Row className="align-items-center mb-3">
                <Col md={4} className="text-center border-end">
                  <h1 className={`display-4 fw-bold text-${getScoreVariant(match.data.overallScore)}`}>
                    {match.data.overallScore}%
                  </h1>
                  <span className="text-muted fw-semibold">Overall Match Score</span>
                </Col>

                <Col md={8}>
                  <div className="mb-2">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Skills Match (40% weight)</span>
                      <strong>{match.data.skillScore}%</strong>
                    </div>
                    <ProgressBar now={match.data.skillScore} variant={getScoreVariant(match.data.skillScore)} style={{ height: '8px' }} />
                  </div>

                  <div className="mb-2">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Text Similarity / NLP (25% weight)</span>
                      <strong>{match.data.textSimilarity}%</strong>
                    </div>
                    <ProgressBar now={match.data.textSimilarity} variant={getScoreVariant(match.data.textSimilarity)} style={{ height: '8px' }} />
                  </div>

                  <div className="mb-2">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Experience Relevance (20% weight)</span>
                      <strong>{match.data.experienceScore}%</strong>
                    </div>
                    <ProgressBar now={match.data.experienceScore} variant={getScoreVariant(match.data.experienceScore)} style={{ height: '8px' }} />
                  </div>

                  <div>
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Education Fit (15% weight)</span>
                      <strong>{match.data.educationScore}%</strong>
                    </div>
                    <ProgressBar now={match.data.educationScore} variant={getScoreVariant(match.data.educationScore)} style={{ height: '8px' }} />
                  </div>
                </Col>
              </Row>

              <hr />

              <Row className="mt-3">
                <Col md={6}>
                  <h6 className="text-success fw-bold">✅ Matched Skills ({match.data.matchedSkills.length})</h6>
                  {match.data.matchedSkills.length > 0 ? (
                    <div>
                      {match.data.matchedSkills.map((s, i) => (
                        <Badge key={i} bg="success" className="me-1 mb-1 p-2">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted small">No overlapping skills found.</p>
                  )}
                </Col>

                <Col md={6}>
                  <h6 className="text-danger fw-bold">⚠️ Missing Skills ({match.data.missingSkills.length})</h6>
                  {match.data.missingSkills.length > 0 ? (
                    <div>
                      {match.data.missingSkills.map((s, i) => (
                        <Badge key={i} bg="danger" className="me-1 mb-1 p-2">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-success small">You have all required skills!</p>
                  )}
                </Col>
              </Row>

              {/* ── AI Explanation Trigger Button ── */}
              <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={fetchAiExplanation}
                  disabled={loadingAi}
                >
                  {loadingAi ? (
                    <><Spinner animation="border" size="sm" className="me-1" /> Generating AI Analysis...</>
                  ) : (
                    <>✨ {showAiBox ? 'Hide' : 'Explain Match with AI'}</>
                  )}
                </Button>

                {aiExplanation && (
                  <small className="text-muted">
                    Source: <em>{aiExplanation.provider}</em>
                  </small>
                )}
              </div>

              {/* ── AI Explanation Content Box ── */}
              <Collapse in={showAiBox}>
                <div className="mt-3">
                  <Card className="border-primary bg-white shadow-sm">
                    <Card.Body>
                      <h6 className="text-primary fw-bold mb-2">🤖 AI Match Assessment:</h6>
                      <div style={{ whiteSpace: 'pre-line', fontSize: '0.92rem', lineHeight: '1.6' }}>
                        {aiExplanation?.explanation}
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              </Collapse>

            </div>
          ) : (
            <Alert variant="info" className="mb-0">
              💡 {match?.message || 'Upload a resume or update your profile skills to view AI-calculated match scores.'}
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* ── Job Details Card ── */}
      <Card className="shadow-sm p-4 mb-4 border-0">
        <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
          <div>
            <h2>{job.title}</h2>
            <h4 className="text-muted">🏢 {job.company}</h4>
            <div className="mt-2">
              <Badge bg="secondary" className="me-2">{job.employmentType}</Badge>
              <Badge bg="info" className="me-2">📍 {job.location}</Badge>
              <Badge bg="dark">🎓 {job.education}</Badge>
            </div>
          </div>
          <div>
            {hasApplied ? (
              <Button variant="outline-success" size="lg" disabled>
                ✓ Already Applied
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={() => setShowApplyModal(true)}>
                Apply for Job
              </Button>
            )}
          </div>
        </div>

        <Row className="mb-4 text-muted">
          <Col md={6}>
            <p className="mb-1"><strong>Required Experience:</strong> {job.experienceMin} to {job.experienceMax} years</p>
            <p className="mb-1"><strong>Required Education:</strong> {job.education}</p>
          </Col>
          <Col md={6}>
            <p className="mb-1"><strong>Job Location:</strong> {job.location}</p>
            <p className="mb-1"><strong>Date Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>
          </Col>
        </Row>

        <div className="mb-4">
          <h5>📄 Job Description</h5>
          <p style={{ whiteSpace: 'pre-line', lineHeight: '1.6' }}>{job.description}</p>
        </div>

        <div className="mb-4">
          <h5>🎯 Required Skills</h5>
          <div>
            {job.requiredSkills?.map((skill, index) => (
              <Badge key={index} bg="primary" className="me-2 mb-2 p-2" style={{ fontSize: '0.9rem' }}>
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        {job.preferredSkills?.length > 0 && (
          <div className="mb-4">
            <h5>⭐ Preferred Skills</h5>
            <div>
              {job.preferredSkills.map((skill, index) => (
                <Badge key={index} bg="secondary" className="me-2 mb-2 p-2" style={{ fontSize: '0.9rem' }}>
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* ── Modal ── */}
      <Modal show={showApplyModal} onHide={() => setShowApplyModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Apply for {job.title}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleApplySubmit}>
          <Modal.Body>
            <p>You are applying to <strong>{job.company}</strong> for the <strong>{job.title}</strong> opening.</p>
            {resumes.length === 0 ? (
              <Alert variant="warning" className="small">
                ⚠️ You must upload a resume before you can apply. 
                <br />
                <Link to="/candidate/resume" className="alert-link">Upload a PDF resume here.</Link>
              </Alert>
            ) : (
              <Form.Group className="mb-3">
                <Form.Label>Select Resume *</Form.Label>
                <Form.Select 
                  value={selectedResumeId} 
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  required
                >
                  {resumes.map(r => (
                    <option key={r._id} value={r._id}>
                      📄 {r.originalName} ({new Date(r.createdAt).toLocaleDateString()})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowApplyModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              disabled={applying || resumes.length === 0}
            >
              {applying ? <Spinner animation="border" size="sm" /> : 'Confirm Application'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default JobDetails;