import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, isCandidate, isRecruiter } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated) {
      if (isCandidate) navigate('/candidate/dashboard');
      else if (isRecruiter) navigate('/recruiter/dashboard');
      else navigate('/');
    }
  }, [isAuthenticated, isCandidate, isRecruiter, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      toast.success(`Welcome back, ${user.name}!`);

      if (user.role === 'candidate') navigate('/candidate/dashboard');
      else if (user.role === 'recruiter') navigate('/recruiter/dashboard');
      else navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5 mb-5" style={{ maxWidth: '450px' }}>
      <Card className="p-4 p-md-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-gradient">Welcome Back</h2>
          <p className="text-muted">Login to continue your career journey</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Button variant="primary" type="submit" size="lg" className="w-100 mb-3" disabled={loading}>
            {loading ? (
              <><Spinner animation="border" size="sm" className="me-2" /> Logging in...</>
            ) : (
              'Login →'
            )}
          </Button>
        </Form>

        <div className="text-center pt-2">
          <p className="text-muted mb-0">
            Don't have an account? <Link to="/register" className="fw-bold text-decoration-none">Register here</Link>
          </p>
        </div>
      </Card>
    </Container>
  );
};

export default Login;