import { useEffect, useState } from "react";
import {
  Plus,
  CalendarDays,
  Pencil,
  Trash2
} from "lucide-react";

import InterviewForm from "../components/InterviewForm";

import {
  getApplications,
  getInterviews,
  addInterview,
  updateInterview,
  deleteInterview
} from "../api/applications";

import "./Dashboard.css";
import "./Applications.css";

export default function Interviews() {
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadInterviews = async () => {
      setLoading(true);
      setError("");
      setInterviews([]);

      try {
        const data = await getInterviews({
          page,
          limit: 20,
          status: filter
        });

        if (active) {
          setInterviews(data.interviews || []);
          setTotal(data.total || 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
        }
      } catch (err) {
        if (active) {
          setTotal(0);
          setTotalPages(1);
          setError(
            err.response?.data?.message ||
            "Unable to load interviews."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInterviews();

    return () => {
      active = false;
    };
  }, [page, filter, refresh]);

  const loadApplicationChoices = async () => {
    setLoadingApplications(true);
    setError("");

    try {
      const choices = [];
      let currentPage = 1;
      let choicesTotalPages = 1;

      do {
        const data = await getApplications({
          page: currentPage,
          limit: 100
        });

        choices.push(...(data.applications || []));
        choicesTotalPages = data.totalPages || 1;
        currentPage++;
      } while (currentPage <= choicesTotalPages);

      setApplications(choices);
      return choices;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load applications."
      );
      return null;
    } finally {
      setLoadingApplications(false);
    }
  };

  const openAddForm = async () => {
    setEditing(null);
    setSuccess("");
    const choices = await loadApplicationChoices();

    if (choices?.length) {
      setShowForm(true);
    } else if (choices) {
      setError("Add a job application before scheduling an interview.");
    }
  };

  const openEditForm = async (interview) => {
    setEditing(interview);
    setSuccess("");
    const choices = await loadApplicationChoices();

    if (choices?.length) {
      setShowForm(true);
    }
  };

  const handleSave = async (applicationId, data) => {
    if (editing) {
      await updateInterview(
        applicationId,
        editing._id,
        data
      );

      setSuccess("Interview updated successfully.");
    } else {
      await addInterview(applicationId, data);
      setSuccess("Interview scheduled successfully.");
      setPage(1);
    }

    setRefresh((previous) => previous + 1);
  };

  const handleDelete = async (interview) => {
    if (!window.confirm(
      `Delete the interview for ${interview.company}?`
    )) return;

    setError("");
    setSuccess("");
    setDeleting(true);

    try {
      await deleteInterview(
        interview.applicationId,
        interview._id
      );

      setSuccess("Interview deleted successfully.");

      if (interviews.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        setRefresh((previous) => previous + 1);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete interview."
      );
    } finally {
      setDeleting(false);
    }
  };

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

  return (
    <div className="applications-page">

      <div className="dashboard-header">
        <div>
          <h1>Interviews</h1>
          <p>Schedule and manage your upcoming interviews.</p>
        </div>

        <button
          className="primary-button"
          onClick={openAddForm}
          disabled={loading || loadingApplications}
        >
          <Plus size={18} />
          {loadingApplications ? "Loading applications..." : "Schedule Interview"}
        </button>
      </div>

      {success && (
        <div className="application-success" role="status">
          {success}
        </div>
      )}

      {error && (
        <div className="dashboard-error" role="alert">
          {error}
        </div>
      )}

      <div className="dashboard-panel">

        <div className="application-toolbar">
          <div>
            <h2>Interview Schedule</h2>
            <p className="application-count">
              {total} {filter === "all" ? "interviews" : `${filter} interviews`}
            </p>
          </div>

          <select
            className="status-filter"
            aria-label="Filter interviews"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Interviews</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past Interviews</option>
          </select>
        </div>

        {loading ? (
          <div className="dashboard-message">
            Loading interviews...
          </div>
        ) : error && interviews.length === 0 ? (
          <div className="dashboard-message">
            Unable to display interviews.
          </div>
        ) : interviews.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={42} />
            <h3>No interviews found</h3>
            <p>
              Schedule an interview or change the selected filter.
            </p>

            <button
              className="primary-button"
              onClick={openAddForm}
              disabled={loadingApplications}
            >
              <Plus size={18} />
              {loadingApplications ? "Loading applications..." : "Schedule Interview"}
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table applications-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Interview Type</th>
                  <th>Date and Time</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {interviews.map((interview) => (
                  <tr key={`${interview.applicationId}-${interview._id}`}>

                    <td><strong>{interview.company}</strong></td>

                    <td>{interview.role}</td>

                    <td>{interview.type}</td>

                    <td>{formatDate(interview.scheduledAt)}</td>

                    <td>
                      <span className={
                        `status-tag ${
                          new Date(interview.scheduledAt).getTime() >= now
                            ? "interview"
                            : "withdrawn"
                        }`
                      }>
                        {new Date(interview.scheduledAt).getTime() >= now
                          ? "Upcoming"
                          : "Past"}
                      </span>
                    </td>

                    <td style={{
                      maxWidth: "220px",
                      overflowWrap: "anywhere"
                    }}>
                      {interview.notes || "-"}
                    </td>

                    <td>
                      <div className="application-actions">

                        <button
                          className="action-button edit-action"
                          title="Edit interview"
                          aria-label={`Edit ${interview.company} interview`}
                          disabled={loadingApplications}
                          onClick={() => openEditForm(interview)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="action-button delete-action"
                          title="Delete interview"
                          aria-label={`Delete ${interview.company} interview`}
                          disabled={deleting}
                          onClick={() => handleDelete(interview)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="secondary-button"
              disabled={page === 1 || loading}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              className="secondary-button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <InterviewForm
          applications={applications}
          interview={editing}
          onSubmit={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

    </div>
  );
}

