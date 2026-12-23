import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import API from '../../services/api';

const CHART_COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const RecruiterDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get('/dashboard/recruiter');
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
        <p className="mt-3 text-muted">Loading recruiter dashboard...</p>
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

  const jobChartData = data.applicationsPerJob.map(item => ({
    name: item._id.length > 18 ? item._id.substring(0, 18) + '…' : item._id,
    applications: item.count
  }));

  return (
    <Container className="mt-4 mb-5">
      <div className="mb-4">
        <h2 className="fw-bold">📊 Recruiter Dashboard</h2>
        <p className="text-muted">Recruitment pipeline overview and analytics</p>
      </div>

      {/* ── Stat Cards ── */}
      <Row className="g-3 mb-4">
        <Col sm={6} lg={3}>
          <div className="stat-card">
            <span className="stat-icon">💼</span>
            <div className="stat-value">{data.jobs.active}</div>
            <p className="stat-label">Active Jobs</p>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="stat-card stat-success">
            <span className="stat-icon">📝</span>
            <div className="stat-value">{data.applications.total}</div>
            <p className="stat-label">Applications</p>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="stat-card stat-info">
            <span className="stat-icon">👥</span>
            <div className="stat-value">{data.uniqueCandidates}</div>
            <p className="stat-label">Unique Candidates</p>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="stat-card stat-warning">
            <span className="stat-icon">🎯</span>
            <div className="stat-value">{data.avgMatchScore}%</div>
            <p className="stat-label">Avg Match</p>
          </div>
        </Col>
      </Row>

      <Row className="g-4">
        {/* ── Applications Per Job Bar Chart ── */}
        <Col lg={7}>
          <Card className="h-100">
            <Card.Header>📊 Applications per Job</Card.Header>
            <Card.Body>
              {jobChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={jobChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                      cursor={{ fill: 'rgba(79, 70, 229, 0.05)' }}
                    />
                    <Bar
                      dataKey="applications"
                      fill="#4f46e5"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-5">No application data yet.</div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* ── Pipeline Status Donut ── */}
        <Col lg={5}>
          <Card className="h-100">
            <Card.Header>📈 Pipeline Status</Card.Header>
            <Card.Body className="d-flex align-items-center justify-content-center">
              {appBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={appBreakdown}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={90}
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
                <div className="text-center text-muted py-5">No applications yet.</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ── Top Candidates ── */}
      <Card className="mt-4">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>🏆 Top Candidates</span>
          <Link to="/recruiter/applications" className="btn btn-outline-primary btn-sm">
            View All →
          </Link>
        </Card.Header>
        <Card.Body className="p-0">
          {data.topCandidates.length > 0 ? (
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th className="ps-4">#</th>
                  <th>Candidate</th>
                  <th>Applied For</th>
                  <th className="text-center">Match</th>
                </tr>
              </thead>
              <tbody>
                {data.topCandidates.map((cand, index) => (
                  <tr key={index}>
                    <td className="ps-4">
                      <Badge bg={index < 3 ? 'warning' : 'secondary'}>{index + 1}</Badge>
                    </td>
                    <td>
                      <strong>{cand.candidateName}</strong>
                      <div className="text-muted small">{cand.candidateEmail}</div>
                    </td>
                    <td>{cand.jobTitle}</td>
                    <td className="text-center">
                      <Badge
                        bg={cand.matchScore >= 70 ? 'success' : cand.matchScore >= 40 ? 'primary' : 'warning'}
                        className="p-2"
                      >
                        {Math.round(cand.matchScore)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center text-muted py-4">No applications received yet.</div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default RecruiterDashboard;