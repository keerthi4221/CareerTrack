import { useState } from "react";
import { X } from "lucide-react";
import "./ApplicationForm.css";

const interviewTypes = [
  "Technical",
  "HR",
  "Managerial",
  "Coding Round",
  "Final Round",
  "Other"
];

export default function InterviewForm({
  applications,
  interview,
  onSubmit,
  onClose
}) {
  const [form, setForm] = useState({
    applicationId: interview?.applicationId || "",
    type: interview?.type || "Technical",
    scheduledAt: interview?.scheduledAt
      ? toLocalDateTime(interview.scheduledAt)
      : "",
    notes: interview?.notes || ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toLocalDateTime(value) {
    const date = new Date(value);
    const local = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );
    return local.toISOString().slice(0, 16);
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.applicationId || !form.scheduledAt) {
      setError("Select an application and interview date.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit(form.applicationId, {
        type: form.type,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        notes: form.notes.trim()
      });

      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save interview."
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
        aria-labelledby="interview-form-title"
      >
        <div className="application-modal-header">
          <h2 id="interview-form-title">
            {interview ? "Edit Interview" : "Schedule Interview"}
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
                disabled={!!interview}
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

            <div className="form-field">
              <label htmlFor="type">Interview Type</label>

              <select
                id="type"
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                {interviewTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="scheduledAt">
                Date and Time *
              </label>

              <input
                id="scheduledAt"
                name="scheduledAt"
                type="datetime-local"
                value={form.scheduledAt}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="notes">Interview Notes</label>

              <textarea
                id="notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Meeting link, preparation topics or important instructions..."
                rows={4}
                maxLength={2000}
              />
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
                : interview
                  ? "Save Changes"
                  : "Schedule Interview"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
