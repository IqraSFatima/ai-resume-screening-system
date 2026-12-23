import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';
import API from '../../services/api';

const CHART_COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const CandidateDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get('/dashboard/candidate');
      setData(res.data.data);
    } catch (err) {
      setError('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" style={{ color: '#4f46e5' }} />
        <p className="mt-3 text-muted">Loading your dashboard...</p>
      </Container>
    );
  }

  if (error || !data) {
    return <Container className="mt-5"><Alert variant="danger">{error || 'Error'}</Alert></Container>;
  }

  const appBreakdown = data.applications.breakdown.map(item => ({
    name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    value: item.count
  }));

  const scoreData = [
    { name: 'Skills', score: data.topMatch ? Math.round(data.topMatch.score * 0.4) : 0, fill: '#4f46e5' },
    { name: 'NLP', score: 25, fill: '#06b6d4' },
    { name: 'Experience', score: 20, fill: '#10b981' },
    { name: 'Education', score: 15, fill: '#f59e0b' }
  ];

  return (
    <Container className="mt-4 mb-5">
      <div className="mb-4">
        <h2 className="fw-bold">📊 Welcome back, {data.skills.length > 0 ? '' : ''}</h2>
        <p className="text-muted">Your recruitment activity at a glance</p>
      </div>

      {/* ── Stat Cards ── */}
      <Row className="g-3 mb-4">
        <Col sm={6} lg={3}>
          <div className="stat-card">
            <span className="stat-icon">📄</span>
            <div className="stat-value">{data.resumeStatus.processed}</div>
            <p className="stat-label">Processed Resumes</p>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="stat-card stat-success">
            <span className="stat-icon">📝</span>
            <div className="stat-value">{data.applications.total}</div>
            <p className="stat-label">Applications Sent</p>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="stat-card stat-info">
            <span className="stat-icon">🎯</span>
            <div className="stat-value">{data.recommendations}</div>
            <p className="stat-label">AI Matches Found</p>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="stat-card stat-warning">
            <span className="stat-icon">📈</span>
            <div className="stat-value">{data.avgMatchScore}%</div>
            <p className="stat-label">Avg Match Score</p>
          </div>
        </Col>
      </Row>

      <Row className="g-4">
        {/* ── Top Match ── */}
        <Col lg={6}>
          <Card className="h-100">
            <Card.Header>🏆 Best Match</Card.Header>
            <Card.Body className="d-flex flex-column justify-content-center">
              {data.topMatch ? (
                <div>
                  <h4 className="fw-bold mb-1">{data.topMatch.title}</h4>
                  <p className="text-muted mb-3">🏢 {data.topMatch.company}</p>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span
                      className="fw-bold"
                      style={{
                        fontSize: '2.5rem',
                        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}
                    >
                      {data.topMatch.score}%
                    </span>
                    <div style={{ flex: 1 }}>
                      <ProgressBar
                        now={data.topMatch.score}
                        style={{ height: '12px', background: '#e2e8f0' }}
                      />
                    </div>
                  </div>
                  <Link to={`/candidate/jobs/${data.topMatch.jobId}`} className="btn btn-primary btn-sm">
                    View Job Details →
                  </Link>
                </div>
              ) : (
                <div className="text-center text-muted py-3">
                  <p>Upload a resume and browse jobs to discover your best match.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* ── Application Status Pie ── */}
        <Col lg={6}>
          <Card className="h-100">
            <Card.Header>📊 Application Pipeline</Card.Header>
            <Card.Body className="d-flex align-items-center justify-content-center">
              {appBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={appBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {appBreakdown.map((entry, index) => (
                        <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '12px', fontWeight: '600' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted">No applications yet.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ── Skills ── */}
      <Card className="mt-4">
        <Card.Header>🎯 Your Skills ({data.skills.length})</Card.Header>
        <Card.Body>
          {data.skills.length > 0 ? (
            <div>
              {data.skills.map((skill, i) => (
                <Badge key={i} bg="primary" className="me-2 mb-2 p-2" style={{ fontSize: '0.85rem' }}>
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-muted mb-0">
              No skills found. <Link to="/candidate/profile">Update your profile →</Link>
            </p>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default CandidateDashboard;