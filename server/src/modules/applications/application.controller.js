import Application from "../../models/Application.js";
import mongoose from "mongoose";
import { z } from "zod";

const applicationSchema = z.object({
  company: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(100),
  status: z.enum([
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected",
    "Withdrawn"
  ]).optional(),
  location: z.string().trim().max(150).optional(),
  jobLink: z.string().max(2048).url().regex(/^https?:\/\//i, "Only HTTP and HTTPS links are allowed").or(z.literal("")).optional(),
  appliedDate: z.string().date().optional(),
  notes: z.string().max(2000).optional()
}).strict();

export const createApplication = async (req, res, next) => {
  try {
    const result = applicationSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid application data",
        errors: result.error.issues
      });
    }

    const application = await Application.create({
      ...result.data,
      userId: req.userId
    });

    res.status(201).json({
      success: true,
      message: "Application created successfully",
      application
    });
  } catch (error) {
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 || page > 10000 ||
      limit < 1 || limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters"
      });
    }

    const filter = { userId: req.userId };

    const { search, status } = req.query;

    const allowedStatuses = [
      "Applied",
      "Assessment",
      "Interview",
      "Offer",
      "Rejected",
      "Withdrawn"
    ];

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status"
      });
    }

    if (status) {
      filter.status = status;
    }

    if (search !== undefined) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid search parameter"
        });
      }

      const keyword = search.trim();

      if (keyword) {
        const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
          { company: { $regex: escaped, $options: "i" } },
          { role: { $regex: escaped, $options: "i" } }
        ];
      }
    }
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      Application.find(filter)
        .sort({ updatedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      Application.countDocuments(filter)
    ]);

    res.json({
      success: true,
      count: applications.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      applications
    });
  } catch (error) {
    next(error);
  }
};

export const getApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const result = applicationSchema.partial().safeParse(req.body);

    if (!result.success || Object.keys(result.data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid update data"
      });
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      { $set: result.data },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.json({
      success: true,
      message: "Application updated successfully",
      application
    });
  } catch (error) {
    next(error);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.json({
      success: true,
      message: "Application deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

const deadlineSchema = z.object({
  label: z.string().trim().min(1).max(100),
  dueAt: z.string().datetime({ offset: true }),
  completed: z.boolean().optional()
}).strict();

export const addDeadline = async (req, res, next) => {
  try {
    const result = deadlineSchema.safeParse(req.body);

    if (!result.success || !mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deadline data or application ID"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    const updatedApplication = await Application.findOneAndUpdate(
      {
        _id: application._id,
        userId: req.userId,
        "deadlines.49": { $exists: false }
      },
      { $push: { deadlines: result.data } },
      { new: true, runValidators: true }
    );

    if (!updatedApplication) {
      return res.status(409).json({
        success: false,
        message: "Maximum 50 deadlines allowed per application, or application no longer available"
      });
    }

    res.status(201).json({
      success: true,
      message: "Deadline added successfully",
      application: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};

export const updateDeadline = async (req, res, next) => {
  try {
    const result = deadlineSchema.partial().safeParse(req.body);

    if (!result.success ||
        !Object.keys(result.data).length ||
        !mongoose.isValidObjectId(req.params.id) ||
        !mongoose.isValidObjectId(req.params.deadlineId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deadline update"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    const deadline = application?.deadlines.id(req.params.deadlineId);

    if (!deadline) {
      return res.status(404).json({
        success: false,
        message: "Deadline not found"
      });
    }

    deadline.set(result.data);
    await application.save();

    res.json({
      success: true,
      message: "Deadline updated successfully",
      application
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDeadline = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) ||
        !mongoose.isValidObjectId(req.params.deadlineId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    const deadline = application?.deadlines.id(req.params.deadlineId);

    if (!deadline) {
      return res.status(404).json({
        success: false,
        message: "Deadline not found"
      });
    }

    deadline.deleteOne();
    await application.save();

    res.json({
      success: true,
      message: "Deadline deleted successfully",
      application
    });
  } catch (error) {
    next(error);
  }
};


const interviewSchema = z.object({
  scheduledAt: z.string().datetime({ offset: true }),
  type: z.string().trim().min(1).max(100).optional(),
  notes: z.string().trim().max(2000).optional()
}).strict();

export const addInterview = async (req, res, next) => {
  try {
    const result = interviewSchema.safeParse(req.body);

    if (!result.success || !mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview data or application ID"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    const updatedApplication = await Application.findOneAndUpdate(
      {
        _id: application._id,
        userId: req.userId,
        "interviews.49": { $exists: false }
      },
      { $push: { interviews: result.data } },
      { new: true, runValidators: true }
    );

    if (!updatedApplication) {
      return res.status(409).json({
        success: false,
        message: "Maximum 50 interviews allowed per application, or application no longer available"
      });
    }

    res.status(201).json({
      success: true,
      message: "Interview added successfully",
      application: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};

export const updateInterview = async (req, res, next) => {
  try {
    const result = interviewSchema.partial().safeParse(req.body);

    if (!result.success ||
        !Object.keys(result.data).length ||
        !mongoose.isValidObjectId(req.params.id) ||
        !mongoose.isValidObjectId(req.params.interviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview update"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    const interview = application?.interviews.id(req.params.interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    interview.set(result.data);
    await application.save();

    res.json({
      success: true,
      message: "Interview updated successfully",
      application
    });
  } catch (error) {
    next(error);
  }
};

export const deleteInterview = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) ||
        !mongoose.isValidObjectId(req.params.interviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID"
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    const interview = application?.interviews.id(req.params.interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    interview.deleteOne();
    await application.save();

    res.json({
      success: true,
      message: "Interview deleted successfully",
      application
    });
  } catch (error) {
    next(error);
  }
};







