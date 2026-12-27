import { getInterviews, getDeadlines } from "./schedule.controller.js";
import express from "express";
import protect from "../../middleware/auth.middleware.js";

import {
  createApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
  addDeadline,
  updateDeadline,
  deleteDeadline,
  addInterview,
  updateInterview,
  deleteInterview
} from "./application.controller.js";

const router = express.Router();

router.use(protect);

// Application routes
router.post("/", createApplication);
router.get("/", getApplications);
router.get("/interviews", getInterviews);
router.get("/deadlines", getDeadlines);
router.get("/:id", getApplication);
router.patch("/:id", updateApplication);
router.delete("/:id", deleteApplication);

// Deadline routes
router.post("/:id/deadlines", addDeadline);
router.patch("/:id/deadlines/:deadlineId", updateDeadline);
router.delete("/:id/deadlines/:deadlineId", deleteDeadline);

// Interview routes
router.post("/:id/interviews", addInterview);
router.patch("/:id/interviews/:interviewId", updateInterview);
router.delete("/:id/interviews/:interviewId", deleteInterview);

export default router;

