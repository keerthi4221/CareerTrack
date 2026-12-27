import { useState } from "react";
import { X } from "lucide-react";
import "./ApplicationForm.css";

export default function DeadlineForm({
  applications,
  deadline,
  onSubmit,
  onClose
}) {
  function toLocalDateTime(value) {
    const date = new Date(value);
    const local = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );
    return local.toISOString().slice(0, 16);
  }

  const [form, setForm] = useState({
    applicationId: deadline?.applicationId || "",
    label: deadline?.label || "",
    dueAt: deadline?.dueAt
      ? toLocalDateTime(deadline.dueAt)
      : "",
    completed: deadline?.completed || false
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.applicationId || !form.label.trim() || !form.dueAt) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit(form.applicationId, {
        label: form.label.trim(),
        dueAt: new Date(form.dueAt).toISOString(),
        completed: form.completed
      });

      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save deadline."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="application-modal-overlay">
      <div
        className="application-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="deadline-form-title"
      >
        <div className="application-modal-header">
          <h2 id="deadline-form-title">
            {deadline ? "Edit Deadline" : "Add Deadline"}
          </h2>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close form"
          >
            <X size={22} />
          </button>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="application-form-grid">

            <div className="form-field full-width">
              <label htmlFor="applicationId">
                Job Application *
              </label>

              <select
                id="applicationId"
                name="applicationId"
                value={form.applicationId}
                onChange={handleChange}
                disabled={!!deadline}
                required
              >
                <option value="">Select an application</option>

                {applications.map((application) => (
                  <option
                    key={application._id}
                    value={application._id}
                  >
                    {application.company} - {application.role}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full-width">
              <label htmlFor="label">Deadline Title *</label>

              <input
                id="label"
                name="label"
                value={form.label}
                onChange={handleChange}
                placeholder="e.g. Coding assessment submission"
                maxLength={100}
                required
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="dueAt">Due Date and Time *</label>

              <input
                id="dueAt"
                name="dueAt"
                type="datetime-local"
                value={form.dueAt}
                onChange={handleChange}
                required
              />
            </div>

            <div className="full-width">
              <label style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer"
              }}>
                <input
                  type="checkbox"
                  name="completed"
                  checked={form.completed}
                  onChange={handleChange}
                />
                Mark as completed
              </label>
            </div>

          </div>

          <div className="application-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : deadline
                  ? "Save Changes"
                  : "Add Deadline"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
