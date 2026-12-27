import { NavLink, Outlet } from "react-router-dom";
import {
  BriefcaseBusiness,
  LayoutDashboard,
  Briefcase,
  CalendarDays,
  Clock,
  LogOut,
  UserCircle
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import "./DashboardLayout.css";

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Applications",
      path: "/applications",
      icon: Briefcase
    },
    {
      name: "Interviews",
      path: "/interviews",
      icon: CalendarDays
    },
    {
      name: "Deadlines",
      path: "/deadlines",
      icon: Clock
    }
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <BriefcaseBusiness size={28} />
          <span>CareerTrack</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <UserCircle size={34} />
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{user?.email}</small>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

