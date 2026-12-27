import { useEffect, useState } from "react";
import {
  Plus,
  Clock,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw
} from "lucide-react";

import DeadlineForm from "../components/DeadlineForm";

import {
  getApplications,
  getDeadlines,
  addDeadline,
  updateDeadline,
  deleteDeadline
} from "../api/applications";

import "./Dashboard.css";
import "./Applications.css";

export default function Deadlines() {
  const [applications, setApplications] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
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
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDeadlines = async () => {
      setLoading(true);
      setError("");
      setDeadlines([]);

      try {
        const data = await getDeadlines({
          page,
          limit: 20,
          status: filter
        });

        if (active) {
          setDeadlines(data.deadlines || []);
          setTotal(data.total || 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
        }
      } catch (err) {
        if (active) {
          setTotal(0);
          setTotalPages(1);
          setError(
            err.response?.data?.message ||
            "Unable to load deadlines."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDeadlines();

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
      setError("Add a job application before creating a deadline.");
    }
  };

  const openEditForm = async (deadline) => {
    setEditing(deadline);
    setSuccess("");
    const choices = await loadApplicationChoices();

    if (choices?.length) {
      setShowForm(true);
    }
  };

  const handleSave = async (applicationId, data) => {
    if (editing) {
      await updateDeadline(
        applicationId,
        editing._id,
        data
      );

      setSuccess("Deadline updated successfully.");
    } else {
      await addDeadline(applicationId, data);
      setSuccess("Deadline added successfully.");
    }

    setPage(1);
    setRefresh((previous) => previous + 1);
  };

  const handleToggle = async (deadline) => {
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await updateDeadline(
        deadline.applicationId,
        deadline._id,
        {
          completed: !deadline.completed
        }
      );

      setSuccess(
        deadline.completed
          ? "Deadline reopened successfully."
          : "Deadline marked as completed."
      );

      if (filter !== "all" && deadlines.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        setRefresh((previous) => previous + 1);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update deadline."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (deadline) => {
    if (!window.confirm(
      `Delete "${deadline.label}"?`
    )) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await deleteDeadline(
        deadline.applicationId,
        deadline._id
      );

      setSuccess("Deadline deleted successfully.");

      if (deadlines.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        setRefresh((previous) => previous + 1);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete deadline."
      );
    } finally {
      setBusy(false);
    }
  };

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getStatus = (deadline) => {
    if (deadline.completed) return "Completed";

    return new Date(deadline.dueAt).getTime() < now
      ? "Overdue"
      : "Upcoming";
  };

  const statusClasses = {
    Upcoming: "assessment",
    Overdue: "rejected",
    Completed: "offer"
  };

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
          <h1>Deadlines</h1>
          <p>Track important dates and stay on top of your tasks.</p>
        </div>

        <button
          className="primary-button"
          onClick={openAddForm}
          disabled={loading || busy || loadingApplications}
        >
          <Plus size={18} />
          {loadingApplications ? "Loading applications..." : "Add Deadline"}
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
            <h2>Deadline Tracker</h2>

            <p className="application-count">
              {total} {filter === "all" ? "deadlines" : `${filter} deadlines`}
            </p>
          </div>

          <select
            className="status-filter"
            aria-label="Filter deadlines"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Deadlines</option>
            <option value="upcoming">Upcoming</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {loading ? (
          <div className="dashboard-message">
            Loading deadlines...
          </div>
        ) : error && deadlines.length === 0 ? (
          <div className="dashboard-message">
            Unable to display deadlines.
          </div>
        ) : deadlines.length === 0 ? (
          <div className="empty-state">
            <Clock size={42} />

            <h3>No deadlines found</h3>

            <p>
              Add a deadline or change the selected filter.
            </p>

            <button
              className="primary-button"
              onClick={openAddForm}
              disabled={busy || loadingApplications}
            >
              <Plus size={18} />
              {loadingApplications ? "Loading applications..." : "Add Deadline"}
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table applications-table">

              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Deadline</th>
                  <th>Due Date and Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {deadlines.map((deadline) => (
                  <tr key={`${deadline.applicationId}-${deadline._id}`}>

                    <td>
                      <strong>{deadline.company}</strong>
                    </td>

                    <td>{deadline.role}</td>

                    <td>{deadline.label}</td>

                    <td>{formatDate(deadline.dueAt)}</td>

                    <td>
                      <span className={
                        `status-tag ${statusClasses[getStatus(deadline)]}`
                      }>
                        {getStatus(deadline)}
                      </span>
                    </td>

                    <td>
                      <div className="application-actions">

                        <button
                          className="action-button"
                          style={{
                            background: "#dcfce7",
                            color: "#15803d"
                          }}
                          title={
                            deadline.completed
                              ? "Reopen deadline"
                              : "Mark as completed"
                          }
                          aria-label={
                            deadline.completed
                              ? "Reopen deadline"
                              : "Mark as completed"
                          }
                          disabled={busy}
                          onClick={() => handleToggle(deadline)}
                        >
                          {deadline.completed
                            ? <RotateCcw size={17} />
                            : <CheckCircle2 size={17} />}
                        </button>

                        <button
                          className="action-button edit-action"
                          title="Edit deadline"
                          aria-label="Edit deadline"
                          disabled={busy}
                          onClick={() => openEditForm(deadline)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="action-button delete-action"
                          title="Delete deadline"
                          aria-label="Delete deadline"
                          disabled={busy}
                          onClick={() => handleDelete(deadline)}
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
              disabled={page === 1 || loading || busy}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              className="secondary-button"
              disabled={page >= totalPages || loading || busy}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </button>
          </div>
        )}

      </div>

      {showForm && (
        <DeadlineForm
          applications={applications}
          deadline={editing}
          onSubmit={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

    </div>
  );
}

