import React, { useState, useEffect } from 'react';
import {
  Container, Card, Row, Col, Button, Badge,
  Form, InputGroup, Spinner, Alert, Collapse
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import API from '../../services/api';

const BrowseJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    skills: '',
    location: '',
    employmentType: '',
    education: '',
    experienceMin: '',
    experienceMax: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== null) {
          params.append(key, value);
        }
      });

      const res = await API.get(`/jobs?${params.toString()}`);
      setJobs(res.data.data.jobs);
      setError('');
    } catch (err) {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      skills: '',
      location: '',
      employmentType: '',
      education: '',
      experienceMin: '',
      experienceMax: '',
      sortBy: 'date',
      sortOrder: 'desc'
    });
    // Fetch all jobs after clearing
    setTimeout(() => fetchJobs(), 100);
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, val]) => val !== '' && key !== 'sortBy' && key !== 'sortOrder'
  ).length;

  return (
    <Container className="mt-4 mb-5">
      <h2>🔍 Browse Jobs</h2>
      <p className="text-muted">Find matching career opportunities with advanced filters</p>

      {/* ── Search Bar ── */}
      <Card className="shadow-sm p-3 mb-3">
        <Form onSubmit={handleSearch}>
          <Row className="g-2 align-items-center">
            <Col md={6}>
              <InputGroup>
                <Form.Control
                  type="text"
                  name="search"
                  placeholder="Search by job title, company, or keyword..."
                  value={filters.search}
                  onChange={handleFilterChange}
                />
                <Button variant="primary" type="submit">
                  🔍 Search
                </Button>
              </InputGroup>
            </Col>
            <Col md={3}>
              <Button
                variant={showFilters ? 'primary' : 'outline-primary'}
                onClick={() => setShowFilters(!showFilters)}
                className="w-100"
              >
                ⚙️ Filters {activeFilterCount > 0 && <Badge bg="danger">{activeFilterCount}</Badge>}
              </Button>
            </Col>
            <Col md={3}>
              <div className="d-flex gap-2">
                <Form.Select
                  name="sortBy"
                  value={filters.sortBy}
                  onChange={(e) => {
                    handleFilterChange(e);
                    setTimeout(() => fetchJobs(), 100);
                  }}
                >
                  <option value="date">Sort: Newest</option>
                  <option value="title">Sort: Title A-Z</option>
                  <option value="experience">Sort: Experience</option>
                </Form.Select>
              </div>
            </Col>
          </Row>
        </Form>

        {/* ── Advanced Filters Panel ── */}
        <Collapse in={showFilters}>
          <div className="mt-3 pt-3 border-top">
            <Row className="g-2">
              <Col md={4}>
                <Form.Label className="small fw-bold">Skills (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="skills"
                  placeholder="e.g. Python, React, AWS"
                  value={filters.skills}
                  onChange={handleFilterChange}
                />
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-bold">Location</Form.Label>
                <Form.Control
                  type="text"
                  name="location"
                  placeholder="e.g. Bangalore"
                  value={filters.location}
                  onChange={handleFilterChange}
                />
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-bold">Job Type</Form.Label>
                <Form.Select name="employmentType" value={filters.employmentType} onChange={handleFilterChange}>
                  <option value="">All Types</option>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-bold">Education</Form.Label>
                <Form.Select name="education" value={filters.education} onChange={handleFilterChange}>
                  <option value="">Any</option>
                  <option value="Bachelors">Bachelors</option>
                  <option value="Masters">Masters</option>
                  <option value="PhD">PhD</option>
                  <option value="Diploma">Diploma</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-bold">Max Exp (Years)</Form.Label>
                <Form.Control
                  type="number"
                  name="experienceMax"
                  placeholder="e.g. 5"
                  min="0"
                  value={filters.experienceMax}
                  onChange={handleFilterChange}
                />
              </Col>
            </Row>
            <div className="mt-3 d-flex gap-2">
              <Button variant="primary" size="sm" onClick={fetchJobs}>
                Apply Filters
              </Button>
              <Button variant="outline-secondary" size="sm" onClick={handleClearFilters}>
                Clear All
              </Button>
            </div>
          </div>
        </Collapse>
      </Card>

      {/* ── Results Count ── */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <span className="text-muted">
          Showing <strong>{jobs.length}</strong> job{jobs.length !== 1 ? 's' : ''}
        </span>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : jobs.length === 0 ? (
        <Card className="text-center p-5 shadow-sm border-0">
          <h4>No jobs found matching your criteria.</h4>
          <p className="text-muted">Try adjusting your filters or search terms.</p>
          <Button variant="outline-primary" onClick={handleClearFilters}>
            Clear Filters
          </Button>
        </Card>
      ) : (
        <Row>
          {jobs.map((job) => (
            <Col md={6} key={job._id} className="mb-4">
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 className="card-title mb-1">{job.title}</h5>
                      <h6 className="text-muted mb-2">🏢 {job.company}</h6>
                    </div>
                    <Badge bg="info">{job.employmentType}</Badge>
                  </div>

                  <p className="text-muted small mb-2">
                    📍 {job.location} | ⏳ {job.experienceMin}–{job.experienceMax} yrs | 🎓 {job.education}
                  </p>

                  <p className="card-text text-secondary mb-3" style={{ fontSize: '0.9rem' }}>
                    {job.description.length > 120
                      ? job.description.substring(0, 120) + '...'
                      : job.description}
                  </p>

                  <div className="mb-3">
                    {job.requiredSkills?.slice(0, 4).map((skill, index) => (
                      <Badge key={index} bg="primary" className="me-1 mb-1">
                        {skill}
                      </Badge>
                    ))}
                    {job.requiredSkills?.length > 4 && (
                      <Badge bg="secondary" className="mb-1">
                        +{job.requiredSkills.length - 4}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </small>
                    <Link to={`/candidate/jobs/${job._id}`}>
                      <Button variant="outline-primary" size="sm">
                        View & Apply →
                      </Button>
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default BrowseJobs;