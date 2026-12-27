import { useState } from "react";
import { X } from "lucide-react";
import "./ApplicationForm.css";

const statuses = [
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn"
];

export default function ApplicationForm({
  application,
  onSubmit,
  onClose
}) {
  const [form, setForm] = useState({
    company: application?.company || "",
    role: application?.role || "",
    status: application?.status || "Applied",
    location: application?.location || "",
    jobLink: application?.jobLink || "",
    notes: application?.notes || "",
    appliedDate: application?.appliedDate
      ? application.appliedDate.slice(0, 10)
      : new Date().toLocaleDateString("en-CA")
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and job role are required.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        jobLink: form.jobLink.trim(),
        notes: form.notes.trim()
      });

      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save application. Please try again."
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
        aria-labelledby="application-form-title"
      >
        <div className="application-modal-header">
          <h2 id="application-form-title">
            {application ? "Edit Application" : "Add Application"}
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
          <div className="auth-error" role="alert">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="application-form-grid">

            <div className="form-field">
              <label htmlFor="company">Company Name *</label>
              <input
                id="company"
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="e.g. Microsoft"
                maxLength={100}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="role">Job Role *</label>
              <input
                id="role"
                name="role"
                value={form.role}
                onChange={handleChange}
                placeholder="e.g. Software Engineer"
                maxLength={100}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Hyderabad"
              />
            </div>

            <div className="form-field">
              <label htmlFor="appliedDate">Applied Date</label>
              <input
                id="appliedDate"
                name="appliedDate"
                type="date"
                value={form.appliedDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="jobLink">Job Link</label>
              <input
                id="jobLink"
                name="jobLink"
                type="url"
                value={form.jobLink}
                onChange={handleChange}
                placeholder="https://company.com/careers"
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Add important details about this application..."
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
                : application
                  ? "Save Changes"
                  : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
