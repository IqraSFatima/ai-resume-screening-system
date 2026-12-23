import React, { useState, useEffect } from 'react';
import {
  Container, Card, Table, Button, Badge, Spinner,
  Alert, ProgressBar, Form, Row, Col
} from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import API from '../../services/api';

const JobCandidates = () => {
  const { id } = useParams();
  const [rankings, setRankings] = useState([]);
  const [filteredRankings, setFilteredRankings] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter & Sort state
  const [minScore, setMinScore] = useState(0);
  const [sortBy, setSortBy] = useState('overallScore');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchJobAndRankings();
  }, [id]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [rankings, minScore, sortBy, sortOrder]);

  const fetchJobAndRankings = async () => {
    try {
      setLoading(true);
      const jobRes = await API.get(`/jobs/${id}`);
      setJob(jobRes.data.data.job);

      const rankRes = await API.get(`/recommendations/job/${id}/candidates`);
      setRankings(rankRes.data.data.rankings);
    } catch (err) {
      setError('Failed to fetch job or candidate rankings.');
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = rankings.filter(c => c.overallScore >= minScore);

    filtered.sort((a, b) => {
      let valA = a[sortBy] || 0;
      let valB = b[sortBy] || 0;

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
        return sortOrder === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }

      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    setFilteredRankings(filtered);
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
        <p className="mt-2 text-muted">Calculating candidate rankings...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2>👥 Candidate Rankings</h2>
          {job && <h5 className="text-muted">Job: <strong>{job.title}</strong> at {job.company}</h5>}
        </div>
        <Link to="/recruiter/jobs" className="btn btn-outline-secondary">
          ← Back to Jobs
        </Link>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {rankings.length === 0 ? (
        <Alert variant="info">
          No candidates with profiles or resumes found for analysis.
        </Alert>
      ) : (
        <>
          {/* ── Filter & Sort Controls ── */}
          <Card className="shadow-sm border-0 p-3 mb-4">
            <Row className="g-2 align-items-end">
              <Col md={3}>
                <Form.Label className="small fw-bold">Minimum Match Score</Form.Label>
                <Form.Range
                  min={0}
                  max={100}
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                />
                <span className="text-muted small">≥ {minScore}%</span>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-bold">Sort By</Form.Label>
                <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="overallScore">Overall Score</option>
                  <option value="skillScore">Skill Score</option>
                  <option value="experienceScore">Experience Score</option>
                  <option value="textSimilarity">NLP Similarity</option>
                  <option value="name">Candidate Name</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-bold">Order</Form.Label>
                <Form.Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                  <option value="desc">Highest First</option>
                  <option value="asc">Lowest First</option>
                </Form.Select>
              </Col>
              <Col md={4} className="text-end">
                <span className="text-muted">
                  Showing <strong>{filteredRankings.length}</strong> of {rankings.length} candidates
                </span>
              </Col>
            </Row>
          </Card>

          {/* ── Rankings Table ── */}
          <Card className="shadow-sm border-0">
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4">#</th>
                    <th>Candidate</th>
                    <th>Exp & Edu</th>
                    <th>Skills</th>
                    <th>NLP</th>
                    <th>Exp</th>
                    <th className="text-center">Overall</th>
                    <th className="pe-4">Skills Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRankings.map((cand, index) => (
                    <tr key={cand.candidateId}>
                      <td className="ps-4">
                        <Badge bg={index < 3 ? 'warning' : 'secondary'}>
                          {index + 1}
                        </Badge>
                      </td>
                      <td>
                        <strong>{cand.name}</strong>
                        <div className="text-muted small">{cand.email}</div>
                        <small className="text-muted">📍 {cand.location}</small>
                      </td>
                      <td>
                        <div>{cand.experienceYears} yrs</div>
                        <small className="text-muted">{cand.highestEducation}</small>
                      </td>
                      <td>
                        <strong className={cand.skillScore >= 70 ? 'text-success' : 'text-warning'}>
                          {cand.skillScore}%
                        </strong>
                      </td>
                      <td>
                        <strong>{cand.textSimilarity}%</strong>
                      </td>
                      <td>
                        <strong>{cand.experienceScore}%</strong>
                      </td>
                      <td className="text-center">
                        <h5 className={`fw-bold text-${getScoreColor(cand.overallScore)} mb-1`}>
                          {cand.overallScore}%
                        </h5>
                        <ProgressBar
                          now={cand.overallScore}
                          variant={getScoreColor(cand.overallScore)}
                          style={{ height: '5px', width: '70px', margin: '0 auto' }}
                        />
                      </td>
                      <td className="pe-4">
                        {cand.missingSkills?.length > 0 ? (
                          <div>
                            {cand.missingSkills.slice(0, 3).map((s, i) => (
                              <Badge key={i} bg="danger" className="me-1 small">{s}</Badge>
                            ))}
                            {cand.missingSkills.length > 3 && (
                              <span className="text-muted small">+{cand.missingSkills.length - 3}</span>
                            )}
                          </div>
                        ) : (
                          <Badge bg="success" className="small">All matched!</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
};

export default JobCandidates;