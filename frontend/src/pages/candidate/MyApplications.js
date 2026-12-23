import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Table,
  Badge,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import API from "../../services/api";

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await API.get("/applications");
      setApplications(res.data.data.applications);
    } catch (err) {
      setError("Failed to fetch application history.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "shortlisted":
        return (
          <Badge bg="success" className="p-2">
            Shortlisted
          </Badge>
        );
      case "reviewed":
        return (
          <Badge bg="info" className="p-2">
            Reviewed
          </Badge>
        );
      case "rejected":
        return (
          <Badge bg="danger" className="p-2">
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge bg="warning" className="p-2">
            Applied
          </Badge>
        );
    }
  };

  const getScoreVariant = (score) => {
    if (score >= 75) return "success";
    if (score >= 50) return "primary";
    if (score >= 30) return "warning";
    return "danger";
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2 text-muted">Retrieving job application records...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-5">
      <h2>📝 My Applications</h2>
      <p className="text-muted">
        Track the progress of your submitted job applications
      </p>

      {error && <Alert variant="danger">{error}</Alert>}

      {applications.length === 0 ? (
        <Card className="text-center p-5 shadow-sm border-0">
          <Card.Body>
            <h4>You haven't applied for any jobs yet.</h4>
            <p className="text-muted">
              Explore matching roles and apply with your AI Resume screening
              score.
            </p>
            <Link to="/candidate/jobs" className="btn btn-primary mt-2">
              Browse Available Jobs
            </Link>
          </Card.Body>
        </Card>
      ) : (
        <Card className="shadow-sm border-0">
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Job Title</th>
                  <th>Company</th>
                  <th>Match Score</th>
                  <th>Submitted Resume</th>
                  <th>Pipeline Status</th>
                  <th className="pe-4 text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td className="ps-4">
                      <strong>
                        {app.jobId?.title || "Job No Longer Available"}
                      </strong>
                      <div className="text-muted small">
                        📍 {app.jobId?.location || "—"}
                        {!app.jobId && (
                          <Badge bg="danger" className="ms-2">
                            Removed
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td>{app.jobId?.company || "—"}</td>
                    <td>
                      <Badge
                        bg={getScoreVariant(app.matchScore)}
                        className="p-2"
                        style={{ fontSize: "0.9rem" }}
                      >
                        {app.matchScore}%
                      </Badge>
                    </td>
                    <td>📄 {app.resumeId?.originalName || "Primary Resume"}</td>
                    <td>{getStatusBadge(app.status)}</td>
                    <td className="pe-4 text-end">
                      <Link
                        to={`/candidate/jobs/${app.jobId?._id}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        View Job Details
                      </Link>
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

export default MyApplications;
