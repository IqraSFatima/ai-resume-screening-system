import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const RecruiterApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    try {
      const res = await API.get('/applications');
      setApplications(res.data.data.applications);
    } catch (err) {
      setError('Failed to fetch applications.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await API.put(`/applications/${appId}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      setApplications(applications.map(app =>
        app._id === appId ? { ...app, status: newStatus } : app
      ));
    } catch (err) {
      toast.error('Failed to update: ' + (err.response?.data?.message || err.message));
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return 'success';
    if (score >= 50) return 'primary';
    if (score >= 30) return 'warning';
    return 'danger';
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" style={{ color: '#4f46e5' }} />
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5">
      <div className="mb-4">
        <h2 className="fw-bold">📝 Applications Pipeline</h2>
        <p className="text-muted">Review and manage incoming candidate applications</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {applications.length === 0 ? (
        <Alert variant="info">No applications received yet.</Alert>
      ) : (
        <Card>
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th className="ps-4">Candidate</th>
                  <th>Job</th>
                  <th className="text-center">Match</th>
                  <th>Resume</th>
                  <th>Status</th>
                  <th className="pe-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td className="ps-4">
                      <strong>{app.candidateId?.name || 'N/A'}</strong>
                      <div className="text-muted small">{app.candidateId?.email}</div>
                    </td>
                    <td>
                      <strong>{app.jobId?.title}</strong>
                      <div className="text-muted small">{app.jobId?.company}</div>
                    </td>
                    <td className="text-center">
                      <Badge bg={getScoreColor(app.matchScore)} className="p-2">
                        {app.matchScore}%
                      </Badge>
                    </td>
                    <td>📄 {app.resumeId?.originalName || 'N/A'}</td>
                    <td>
                      <Badge
                        bg={app.status === 'shortlisted' ? 'success' : app.status === 'rejected' ? 'danger' : app.status === 'reviewed' ? 'info' : 'warning'}
                        className="text-capitalize"
                      >
                        {app.status}
                      </Badge>
                    </td>
                    <td className="pe-4 text-end">
                      <div className="d-flex gap-2 justify-content-end align-items-center">
                        <Link to={`/recruiter/applications/${app._id}`} className="btn btn-outline-primary btn-sm">
                          View Profile
                        </Link>
                        <Form.Select
                          size="sm"
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          style={{ width: '130px' }}
                        >
                          <option value="applied">Applied</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="rejected">Rejected</option>
                        </Form.Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default RecruiterApplications;