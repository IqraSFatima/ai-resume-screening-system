import React, { useState, useEffect } from 'react';
import {
  Container, Card, Form, Button, Row, Col,
  Alert, Spinner
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/api';

const Profile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    phone: '', location: '', summary: '', skills: '',
    totalExperienceYears: 0, highestEducation: ''
  });
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get('/candidates/profile');
      const p = res.data.data.profile;
      setProfile({
        phone: p.phone || '',
        location: p.location || '',
        summary: p.summary || '',
        skills: (p.skills || []).join(', '),
        totalExperienceYears: p.totalExperienceYears || 0,
        highestEducation: p.highestEducation || ''
      });
      setEducation(p.education || []);
      setExperience(p.experience || []);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const addEducation = () => setEducation([...education, { degree: '', institution: '', year: '', grade: '' }]);
  const updateEducation = (index, field, value) => {
    const updated = [...education];
    updated[index][field] = value;
    setEducation(updated);
  };
  const removeEducation = (index) => setEducation(education.filter((_, i) => i !== index));

  const addExperience = () => setExperience([...experience, { title: '', company: '', years: 0, description: '' }]);
  const updateExperience = (index, field, value) => {
    const updated = [...experience];
    updated[index][field] = value;
    setExperience(updated);
  };
  const removeExperience = (index) => setExperience(experience.filter((_, i) => i !== index));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const skillsArray = profile.skills
        .split(',').map(s => s.trim()).filter(s => s.length > 0);

      await API.put('/candidates/profile', {
        phone: profile.phone,
        location: profile.location,
        summary: profile.summary,
        skills: skillsArray,
        education,
        experience,
        totalExperienceYears: Number(profile.totalExperienceYears),
        highestEducation: profile.highestEducation
      });

      toast.success('Profile updated! Loading your recommendations...');
      // FIX: Redirect to recommendations
      setTimeout(() => navigate('/candidate/recommendations'), 800);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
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
    <Container className="mt-4 mb-5">
      <div className="mb-4">
        <h2 className="fw-bold">👤 My Profile</h2>
        <p className="text-muted">Update your skills and experience to get personalized job recommendations</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSave}>
        <Card className="mb-4">
          <Card.Header>Basic Information</Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control type="text" name="phone" value={profile.phone} onChange={handleChange} placeholder="9876543210" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Location</Form.Label>
                  <Form.Control type="text" name="location" value={profile.location} onChange={handleChange} placeholder="Bangalore" />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Professional Summary</Form.Label>
              <Form.Control as="textarea" rows={3} name="summary" value={profile.summary} onChange={handleChange} placeholder="Brief description about yourself..." />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Skills (comma-separated)</Form.Label>
                  <Form.Control type="text" name="skills" value={profile.skills} onChange={handleChange} placeholder="Python, React, Machine Learning" />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Experience (Years)</Form.Label>
                  <Form.Control type="number" name="totalExperienceYears" min="0" value={profile.totalExperienceYears} onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Highest Education</Form.Label>
                  <Form.Select name="highestEducation" value={profile.highestEducation} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="PhD">PhD</option>
                    <option value="Masters">Masters</option>
                    <option value="Bachelors">Bachelors</option>
                    <option value="Diploma">Diploma</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <span>🎓 Education</span>
            <Button variant="outline-primary" size="sm" onClick={addEducation}>+ Add</Button>
          </Card.Header>
          <Card.Body>
            {education.length === 0 && <p className="text-muted mb-0">No education added yet.</p>}
            {education.map((edu, index) => (
              <Row key={index} className="mb-3 align-items-center">
                <Col md={3}><Form.Control placeholder="Degree" value={edu.degree} onChange={(e) => updateEducation(index, 'degree', e.target.value)} /></Col>
                <Col md={3}><Form.Control placeholder="Institution" value={edu.institution} onChange={(e) => updateEducation(index, 'institution', e.target.value)} /></Col>
                <Col md={2}><Form.Control placeholder="Year" value={edu.year} onChange={(e) => updateEducation(index, 'year', e.target.value)} /></Col>
                <Col md={2}><Form.Control placeholder="Grade" value={edu.grade} onChange={(e) => updateEducation(index, 'grade', e.target.value)} /></Col>
                <Col md={2}><Button variant="outline-danger" size="sm" onClick={() => removeEducation(index)}>Remove</Button></Col>
              </Row>
            ))}
          </Card.Body>
        </Card>

        <Card className="mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <span>💼 Experience</span>
            <Button variant="outline-primary" size="sm" onClick={addExperience}>+ Add</Button>
          </Card.Header>
          <Card.Body>
            {experience.length === 0 && <p className="text-muted mb-0">No experience added yet.</p>}
            {experience.map((exp, index) => (
              <Row key={index} className="mb-3 align-items-center">
                <Col md={3}><Form.Control placeholder="Job Title" value={exp.title} onChange={(e) => updateExperience(index, 'title', e.target.value)} /></Col>
                <Col md={3}><Form.Control placeholder="Company" value={exp.company} onChange={(e) => updateExperience(index, 'company', e.target.value)} /></Col>
                <Col md={2}><Form.Control type="number" placeholder="Years" min="0" value={exp.years} onChange={(e) => updateExperience(index, 'years', e.target.value)} /></Col>
                <Col md={3}><Form.Control placeholder="Description" value={exp.description} onChange={(e) => updateExperience(index, 'description', e.target.value)} /></Col>
                <Col md={1}><Button variant="outline-danger" size="sm" onClick={() => removeExperience(index)}>×</Button></Col>
              </Row>
            ))}
          </Card.Body>
        </Card>

        <div className="text-end">
          <Button variant="primary" type="submit" size="lg" disabled={saving}>
            {saving ? <><Spinner animation="border" size="sm" className="me-2" /> Saving...</> : '💾 Save & View Recommendations'}
          </Button>
        </div>
      </Form>
    </Container>
  );
};

export default Profile;