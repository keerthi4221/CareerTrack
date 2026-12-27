import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import ApplicationForm from "../components/ApplicationForm";
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication
} from "../api/applications";
import "./Applications.css";

const statuses = [
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn"
];

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const params = {
          page,
          limit: 10
        };

        if (search.trim()) params.search = search.trim();
        if (status) params.status = status;

        const data = await getApplications(params);

        if (!active) return;

        setApplications(data.applications || []);
        setTotalPages(Math.max(1, data.totalPages || 1));
        setTotal(data.total || 0);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load applications."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, search, status, refresh]);

  const openAddForm = () => {
    setEditing(null);
    setShowForm(true);
    setSuccess("");
  };

  const openEditForm = (application) => {
    setEditing(application);
    setShowForm(true);
    setSuccess("");
  };

  const handleSave = async (data) => {
    if (editing) {
      await updateApplication(editing._id, data);
      setSuccess("Application updated successfully.");
    } else {
      await createApplication(data);
      setSuccess("Application added successfully.");
      setPage(1);
    }

    setRefresh((previous) => previous + 1);
  };

  const handleDelete = async (application) => {
    const confirmed = window.confirm(
      `Delete the application for ${application.company}?`
    );

    if (!confirmed) return;

    setDeletingId(application._id);
    setError("");
    setSuccess("");

    try {
      await deleteApplication(application._id);
      setSuccess("Application deleted successfully.");

      if (applications.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      setRefresh((previous) => previous + 1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete application."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="applications-page">
      <div className="dashboard-header">
        <div>
          <h1>Applications</h1>
          <p>Manage and track all your job applications.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          <Plus size={18} />
          Add Application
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
          <div className="application-search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search applications"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="status-filter"
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="application-count">
          {total} application{total !== 1 ? "s" : ""} found
        </div>

        {loading ? (
          <div className="dashboard-message">
            Loading applications...
          </div>
        ) : error && applications.length === 0 ? (
          <div className="dashboard-message">
            Unable to display applications.
          </div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={42} />
            <h3>No applications found</h3>
            <p>
              {search || status
                ? "Try changing your search or filters."
                : "Add your first job application to get started."}
            </p>

            {!search && !status && (
              <button
                className="primary-button"
                onClick={openAddForm}
              >
                <Plus size={18} />
                Add Application
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table applications-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Applied Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td>
                      <strong>{application.company}</strong>
                    </td>

                    <td>{application.role}</td>

                    <td>
                      <span
                        className={`status-tag ${application.status.toLowerCase()}`}
                      >
                        {application.status}
                      </span>
                    </td>

                    <td>{application.location || "-"}</td>

                    <td>{formatDate(application.appliedDate)}</td>

                    <td>
                      <div className="application-actions">
                        {application.jobLink &&
                          /^https?:\/\//i.test(application.jobLink) && (
                            <a
                              href={application.jobLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="action-button link-action"
                              title="Open job link"
                              aria-label="Open job link"
                            >
                              <ExternalLink size={17} />
                            </a>
                          )}

                        <button
                          className="action-button edit-action"
                          title="Edit application"
                          aria-label={`Edit ${application.company}`}
                          onClick={() => openEditForm(application)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="action-button delete-action"
                          title="Delete application"
                          aria-label={`Delete ${application.company}`}
                          disabled={deletingId !== null}
                          onClick={() => handleDelete(application)}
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
              <ChevronLeft size={18} />
              Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              className="secondary-button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <ApplicationForm
          application={editing}
          onSubmit={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
