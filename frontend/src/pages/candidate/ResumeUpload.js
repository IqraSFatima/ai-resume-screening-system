import React, { useState, useEffect, useRef } from 'react';
import {
  Container, Card, Button, Alert, Spinner,
  Table, Badge, ProgressBar, Collapse, Row, Col
} from 'react-bootstrap';
import { toast } from 'react-toastify';
import API from '../../services/api';

const ResumeUpload = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedResume, setSelectedResume] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const [suggestions, setSuggestions] = useState(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await API.get('/resumes');
      setResumes(res.data.data.resumes);
    } catch (err) {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Only PDF files are supported');
      toast.error('Only PDF files are supported');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      toast.error('File size must be less than 5MB');
      return;
    }

    setError('');
    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await API.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percent);
        }
      });

      toast.success('Resume uploaded and processed!');
      await fetchResumes();

      // FIX: Use _id (MongoDB format) instead of id
      const newResumeId = res.data.data.resume._id || res.data.data.resume.id;
      if (newResumeId) {
        viewResumeDetails(newResumeId);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const viewResumeDetails = async (resumeId) => {
    if (!resumeId) {
      toast.error('Invalid resume ID');
      return;
    }

    setLoadingDetail(true);
    try {
      const res = await API.get(`/resumes/${resumeId}`);
      setSelectedResume(res.data.data.resume);
    } catch (err) {
      console.error('View resume error:', err);
      toast.error('Failed to load resume details: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoadingDetail(false);
    }
  };

  const fetchAiSuggestions = async () => {
    if (suggestions) {
      setShowSuggestions(!showSuggestions);
      return;
    }

    setLoadingSuggestions(true);
    setShowSuggestions(true);
    try {
      const res = await API.get('/ai/resume-suggestions');
      setSuggestions(res.data.data);
    } catch (err) {
      toast.error('Failed to load AI resume suggestions.');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5">
      <div className="mb-4">
        <h2 className="fw-bold">📄 My Resume</h2>
        <p className="text-muted">Upload your resume for AI-powered analysis and job matching</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row>
        <Col md={5}>
          {/* ── Upload Card ── */}
          <Card className="mb-4 text-center p-4">
            <Card.Body>
              <div style={{ fontSize: '3rem' }}>📤</div>
              <h5 className="mt-2">Upload Resume</h5>
              <p className="text-muted small">PDF format · Max 5MB</p>
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <Button
                variant="primary"
                onClick={() => fileInputRef.current.click()}
                disabled={uploading}
                className="w-100 mb-2"
              >
                {uploading ? (
                  <><Spinner animation="border" size="sm" className="me-2" /> Uploading...</>
                ) : (
                  'Choose PDF File'
                )}
              </Button>

              <Button
                variant="outline-primary"
                onClick={fetchAiSuggestions}
                disabled={loadingSuggestions}
                className="w-100"
              >
                {loadingSuggestions ? (
                  <><Spinner animation="border" size="sm" className="me-2" /> Analyzing...</>
                ) : (
                  '💡 AI Improvement Tips'
                )}
              </Button>

              {uploading && (
                <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} className="mt-3" animated />
              )}
            </Card.Body>
          </Card>

          {/* ── AI Suggestions ── */}
          <Collapse in={showSuggestions}>
            <div>
              <Card className="mb-4">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="text-gradient fw-bold mb-0">💡 AI Recommendations</h6>
                    <small className="text-muted">{suggestions?.provider}</small>
                  </div>
                  <div style={{ whiteSpace: 'pre-line', lineHeight: '1.6', fontSize: '0.9rem' }}>
                    {suggestions?.suggestions}
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Collapse>
        </Col>

        <Col md={7}>
          {/* ── Resume List ── */}
          <Card className="mb-4">
            <Card.Header>My Uploaded Resumes</Card.Header>
            <Card.Body>
              {resumes.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <p className="mb-0">No resumes uploaded yet.</p>
                </div>
              ) : (
                <Table responsive hover className="mb-0">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Size</th>
                      <th>Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resumes.map((resume) => (
                      <tr key={resume._id}>
                        <td>
                          <strong>📄 {resume.originalName}</strong>
                          <div className="text-muted small">
                            {new Date(resume.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td>{formatSize(resume.fileSize)}</td>
                        <td>
                          {resume.isProcessed ? (
                            <Badge bg="success">✓ Processed</Badge>
                          ) : (
                            <Badge bg="warning">Pending</Badge>
                          )}
                        </td>
                        <td className="text-end">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => viewResumeDetails(resume._id)}
                            disabled={loadingDetail}
                          >
                            {loadingDetail ? <Spinner size="sm" animation="border" /> : 'View Analysis'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ── Resume Analysis ── */}
      {selectedResume && (
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <span>📋 Analysis: <strong>{selectedResume.originalName}</strong></span>
            <Button variant="outline-secondary" size="sm" onClick={() => setSelectedResume(null)}>
              ✕ Close
            </Button>
          </Card.Header>
          <Card.Body>
            <h6 className="fw-bold mb-3">🎯 Extracted Skills ({selectedResume.parsedData?.skills?.length || 0})</h6>
            {selectedResume.parsedData?.skills?.length > 0 ? (
              <div className="mb-4">
                {selectedResume.parsedData.skills.map((skill, i) => (
                  <Badge key={i} bg="primary" className="me-2 mb-2 p-2">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <Alert variant="warning">No skills extracted. Try re-uploading a text-based PDF.</Alert>
            )}

            <h6 className="fw-bold mt-4 mb-3">📝 Extracted Text Preview</h6>
            <Card style={{ background: 'var(--gray-50)', maxHeight: '300px', overflow: 'auto' }}>
              <Card.Body>
                <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', color: 'var(--gray-700)', margin: 0 }}>
                  {selectedResume.extractedText?.substring(0, 1500) || 'No text could be extracted.'}
                </pre>
              </Card.Body>
            </Card>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default ResumeUpload;