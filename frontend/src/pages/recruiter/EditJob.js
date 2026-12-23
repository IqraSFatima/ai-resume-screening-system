import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    requiredSkills: '',
    preferredSkills: '',
    experienceMin: 0,
    experienceMax: 5,
    education: 'Bachelors',
    location: 'Remote',
    employmentType: 'full-time',
    isActive: true
  });

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await API.get(`/jobs/${id}`);
      const job = res.data.data.job;
      setFormData({
        title: job.title || '',
        company: job.company || '',
        description: job.description || '',
        requiredSkills: (job.requiredSkills || []).join(', '),
        preferredSkills: (job.preferredSkills || []).join(', '),
        experienceMin: job.experienceMin || 0,
        experienceMax: job.experienceMax || 5,
        education: job.education || 'Bachelors',
        location: job.location || 'Remote',
        employmentType: job.employmentType || 'full-time',
        isActive: job.isActive !== undefined ? job.isActive : true
      });
    } catch (err) {
      setError('Failed to load job details');
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await API.put(`/jobs/${id}`, formData);
      toast.success('Job updated successfully!');
      navigate('/recruiter/jobs');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update job';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5" style={{ maxWidth: '850px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>✏️ Edit Job Posting</h2>
        <Link to="/recruiter/jobs">
          <Button variant="outline-secondary">Back to Jobs</Button>
        </Link>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="shadow-sm p-4">
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Job Title *</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Company Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Job Description *</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Required Skills * (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="requiredSkills"
                  value={formData.requiredSkills}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Preferred Skills (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="preferredSkills"
                  value={formData.preferredSkills}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Min Exp (Years)</Form.Label>
                <Form.Control
                  type="number"
                  name="experienceMin"
                  min="0"
                  value={formData.experienceMin}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Max Exp (Years)</Form.Label>
                <Form.Control
                  type="number"
                  name="experienceMax"
                  min="0"
                  value={formData.experienceMax}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Min Education</Form.Label>
                <Form.Select name="education" value={formData.education} onChange={handleChange}>
                  <option value="Bachelors">Bachelors</option>
                  <option value="Masters">Masters</option>
                  <option value="PhD">PhD</option>
                  <option value="Diploma">Diploma</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Employment Type</Form.Label>
                <Form.Select name="employmentType" value={formData.employmentType} onChange={handleChange}>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={8}>
              <Form.Group className="mb-3">
                <Form.Label>Location</Form.Label>
                <Form.Control
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={4} className="d-flex align-items-center">
              <Form.Check
                type="switch"
                id="isActiveSwitch"
                label="Job Active / Accepting Candidates"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="mt-3"
              />
            </Col>
          </Row>

          <div className="text-end mt-3">
            <Button variant="primary" type="submit" size="lg" disabled={saving}>
              {saving ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Saving...
                </>
              ) : (
                '💾 Save Changes'
              )}
            </Button>
          </div>
        </Form>
      </Card>
    </Container>
  );
};

export default EditJob;