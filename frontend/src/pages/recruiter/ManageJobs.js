import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ManageJobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    try {
      const res = await API.get('/jobs');
      setJobs(res.data.data.jobs);
    } catch (err) {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const isOwner = (job) => {
    if (!user || !job.recruiterId) return false;
    const ownerId = typeof job.recruiterId === 'object'
      ? job.recruiterId._id
      : job.recruiterId;
    return ownerId === user.id;
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;
    try {
      await API.delete(`/jobs/${id}`);
      toast.success('Job deleted');
      setJobs(jobs.filter(j => j._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const toggleStatus = async (job) => {
    if (!isOwner(job)) {
      toast.error('You can only modify your own job postings');
      return;
    }
    try {
      const res = await API.put(`/jobs/${job._id}`, { isActive: !job.isActive });
      toast.success(`Job ${res.data.data.job.isActive ? 'activated' : 'deactivated'}`);
      setJobs(jobs.map(j => (j._id === job._id ? res.data.data.job : j)));
    } catch (err) {
      toast.error('Failed to update status');
    }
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
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="fw-bold">💼 Manage Jobs</h2>
          <p className="text-muted">Create, edit, and manage your job openings</p>
        </div>
        <Link to="/recruiter/jobs/new">
          <Button variant="primary">+ Create Job</Button>
        </Link>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <Card.Body className="p-0">
          {jobs.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <h5>No jobs yet.</h5>
              <p>Click "Create Job" to add your first posting.</p>
            </div>
          ) : (
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th className="ps-4">Job Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Skills</th>
                  <th className="pe-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td className="ps-4"><strong>{job.title}</strong></td>
                    <td>{job.company}</td>
                    <td>{job.location}</td>
                    <td><Badge bg="secondary">{job.employmentType}</Badge></td>
                    <td>
                      {isOwner(job) ? (
                        <Badge
                          bg={job.isActive ? 'success' : 'danger'}
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleStatus(job)}
                          title="Click to toggle"
                        >
                          {job.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      ) : (
                        <Badge bg={job.isActive ? 'success' : 'danger'}>
                          {job.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      )}
                    </td>
                    <td>
                      {job.requiredSkills?.slice(0, 3).map((s, i) => (
                        <Badge key={i} bg="light" text="dark" className="border me-1">{s}</Badge>
                      ))}
                      {job.requiredSkills?.length > 3 && (
                        <span className="text-muted small">+{job.requiredSkills.length - 3}</span>
                      )}
                    </td>
                    <td className="pe-4 text-end">
                      {isOwner(job) ? (
                        <div className="d-flex gap-2 justify-content-end">
                          <Link to={`/recruiter/jobs/${job._id}/candidates`}>
                            <Button variant="outline-success" size="sm">Candidates</Button>
                          </Link>
                          <Link to={`/recruiter/jobs/${job._id}/edit`}>
                            <Button variant="outline-primary" size="sm">Edit</Button>
                          </Link>
                          <Button variant="outline-danger" size="sm" onClick={() => handleDelete(job._id)}>
                            Delete
                          </Button>
                        </div>
                      ) : (
                        <span className="text-muted small">Not your posting</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ManageJobs;