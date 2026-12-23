import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar as BsNavbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const AppNavbar = () => {
  const { isAuthenticated, user, logout, isCandidate, isRecruiter } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    // FIX: Force full page reload to clear all React state
    // This prevents stale auth state from redirecting to /login
    window.location.href = '/';
  };

  const isActive = (path) => location.pathname === path;

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <BsNavbar expand="lg" sticky="top">
      <Container>
        <BsNavbar.Brand as={Link} to="/">
          🎓 ResumeAI
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BsNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {!isAuthenticated && (
              <>
                <Nav.Link as={Link} to="/login" className={isActive('/login') ? 'active' : ''}>
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className={isActive('/register') ? 'active' : ''}>
                  Register
                </Nav.Link>
              </>
            )}

            {isCandidate && (
              <>
                <Nav.Link as={Link} to="/candidate/dashboard" className={isActive('/candidate/dashboard') ? 'active' : ''}>
                  📊 Dashboard
                </Nav.Link>
                <Nav.Link as={Link} to="/candidate/jobs" className={isActive('/candidate/jobs') ? 'active' : ''}>
                  🔍 Browse Jobs
                </Nav.Link>
                <Nav.Link as={Link} to="/candidate/recommendations" className={isActive('/candidate/recommendations') ? 'active' : ''}>
                  🎯 Recommendations
                </Nav.Link>
                <Nav.Link as={Link} to="/candidate/resume" className={isActive('/candidate/resume') ? 'active' : ''}>
                  📄 Resume
                </Nav.Link>
                <Nav.Link as={Link} to="/candidate/applications" className={isActive('/candidate/applications') ? 'active' : ''}>
                  📝 Applications
                </Nav.Link>
              </>
            )}

            {isRecruiter && (
              <>
                <Nav.Link as={Link} to="/recruiter/dashboard" className={isActive('/recruiter/dashboard') ? 'active' : ''}>
                  📊 Dashboard
                </Nav.Link>
                <Nav.Link as={Link} to="/recruiter/jobs" className={isActive('/recruiter/jobs') ? 'active' : ''}>
                  💼 Manage Jobs
                </Nav.Link>
                <Nav.Link as={Link} to="/recruiter/jobs/new" className={isActive('/recruiter/jobs/new') ? 'active' : ''}>
                  ➕ New Job
                </Nav.Link>
                <Nav.Link as={Link} to="/recruiter/applications" className={isActive('/recruiter/applications') ? 'active' : ''}>
                  📝 Applications
                </Nav.Link>
              </>
            )}
          </Nav>

          {isAuthenticated && (
            <Nav>
              <NavDropdown
                align="end"
                title={
                  <span className="d-inline-flex align-items-center">
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        color: 'white',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        marginRight: '10px'
                      }}
                    >
                      {getInitials(user?.name)}
                    </span>
                    <span className="d-none d-md-inline">
                      <strong>{user?.name}</strong>
                    </span>
                  </span>
                }
                id="user-dropdown"
              >
                <NavDropdown.Header>
                  <div><strong>{user?.name}</strong></div>
                  <small className="text-muted">{user?.email}</small>
                </NavDropdown.Header>
                <NavDropdown.Divider />

                {isCandidate && (
                  <>
                    <NavDropdown.Item as={Link} to="/candidate/profile">👤 My Profile</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/candidate/resume">📄 My Resume</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/candidate/applications">📝 My Applications</NavDropdown.Item>
                    <NavDropdown.Divider />
                  </>
                )}

                {isRecruiter && (
                  <>
                    <NavDropdown.Item as={Link} to="/recruiter/dashboard">📊 Dashboard</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/recruiter/jobs">💼 My Job Postings</NavDropdown.Item>
                    <NavDropdown.Divider />
                  </>
                )}

                <NavDropdown.Item onClick={handleLogout} className="text-danger">
                  🚪 Logout
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          )}
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
};

export default AppNavbar;