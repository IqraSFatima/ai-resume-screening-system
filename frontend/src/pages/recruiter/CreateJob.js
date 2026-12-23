import React, { useState } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const CreateJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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
    employmentType: 'full-time'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.company || !formData.description || !formData.requiredSkills) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      await API.post('/jobs', formData);
      toast.success('Job posting created successfully!');
      navigate('/recruiter/jobs');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create job';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4 mb-5" style={{ maxWidth: '850px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>➕ Create New Job Posting</h2>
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
                  placeholder="e.g. Full Stack Developer"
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
                  placeholder="e.g. TechCorp Solutions"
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
              placeholder="Detailed description of responsibilities and requirements..."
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
                  placeholder="e.g. React, Node.js, MongoDB, JavaScript"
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
                  placeholder="e.g. Docker, AWS, TypeScript"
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

          <Form.Group className="mb-4">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              name="location"
              placeholder="e.g. Bangalore or Remote"
              value={formData.location}
              onChange={handleChange}
            />
          </Form.Group>

          <div className="text-end">
            <Button variant="primary" type="submit" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Creating...
                </>
              ) : (
                '🚀 Post Job'
              )}
            </Button>
          </div>
        </Form>
      </Card>
    </Container>
  );
};

export default CreateJob;