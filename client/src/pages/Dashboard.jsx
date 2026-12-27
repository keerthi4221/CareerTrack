import { useEffect, useState } from "react";
import {
  Briefcase,
  CalendarDays,
  Trophy,
  Clock,
  AlertCircle,
  Plus
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard/summary");
        setSummary(response.data.summary);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="dashboard-message">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>;
  }

  const counts = summary?.statusCounts || {};

  const statuses = [
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected",
    "Withdrawn"
  ];

  const getCount = (status) => {
    if (Array.isArray(counts)) {
      return counts.find(
        (item) => (item.status || item._id) === status
      )?.count || 0;
    }

    return counts[status] || 0;
  };

  const getTotal = (value) =>
    Array.isArray(value) ? value.length : Number(value || 0);

  const stats = [
    {
      label: "Total Applications",
      value: summary?.totalApplications || 0,
      icon: Briefcase,
      color: "purple"
    },
    {
      label: "Upcoming Interviews",
      value: getTotal(summary?.upcomingInterviewsCount),
      icon: CalendarDays,
      color: "blue"
    },
    {
      label: "Job Offers",
      value: getCount("Offer"),
      icon: Trophy,
      color: "green"
    },
    {
      label: "Upcoming Deadlines",
      value: getTotal(summary?.upcomingDeadlinesCount),
      icon: Clock,
      color: "orange"
    }
  ];

  const chartData = statuses.map((status) => ({
    name: status,
    count: getCount(status)
  }));

  const colors = [
    "#6366f1",
    "#0ea5e9",
    "#8b5cf6",
    "#22c55e",
    "#ef4444",
    "#94a3b8"
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back, {user?.name || "User"}!
            Track your career journey.
          </p>
        </div>

        <Link to="/applications" className="primary-button">
          <Plus size={18} />
          Manage Applications
        </Link>
      </div>

      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}>
              <Icon size={24} />
            </div>
            <div>
              <p>{label}</p>
              <h2>{value}</h2>
            </div>
          </div>
        ))}
      </div>

      {getTotal(summary?.overdueDeadlinesCount) > 0 && (
        <div className="deadline-alert">
          <AlertCircle size={20} />
          You have {getTotal(summary.overdueDeadlinesCount)} overdue deadlines.
        </div>
      )}

      <div className="dashboard-panel">
        <h2>Application Overview</h2>
        <p>Track your applications across different stages.</p>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" fontSize={11} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h2>Recent Applications</h2>
          <Link to="/applications">View all</Link>
        </div>

        {summary?.recentApplications?.length ? (
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentApplications.map((application) => (
                  <tr key={application._id}>
                    <td>{application.company}</td>
                    <td>{application.role}</td>
                    <td>
                      <span className={`status-tag ${application.status.toLowerCase()}`}>
                        {application.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Briefcase size={36} />
            <h3>No applications yet</h3>
            <p>Start tracking your job applications.</p>
          </div>
        )}
      </div>
    </div>
  );
}


