import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import applicationRoutes from "./modules/applications/application.routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

const clientOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
  clientOrigins.push("http://localhost:5173");
}

app.use(helmet());
app.use(cors({ origin: [...new Set(clientOrigins)] }));
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "CareerTrack API is running"
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use((error, req, res, next) => {
  console.error(error.message);

  res.status(error.status === 400 ? 400 : 500).json({
    success: false,
    message: error.status === 400
      ? "Invalid request"
      : "Internal server error"
  });
});

export default app;


