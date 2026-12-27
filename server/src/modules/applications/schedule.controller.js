import mongoose from "mongoose";
import Application from "../../models/Application.js";

const getSchedule = (field, dateField, statuses) => async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    const status = req.query.status ?? "all";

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

    if (typeof status !== "string" || !statuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    const now = new Date();
    let statusFilter = null;

    if (status !== "all" && field === "interviews") {
      statusFilter = {
        scheduledAt: {
          [status === "upcoming" ? "$gte" : "$lt"]: now
        }
      };
    } else if (status !== "all" && status === "completed") {
      statusFilter = { completed: true };
    } else if (status !== "all") {
      statusFilter = {
        completed: false,
        dueAt: {
          [status === "upcoming" ? "$gte" : "$lt"]: now
        }
      };
    }

    const pipeline = [
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.userId)
        }
      },
      { $unwind: `$${field}` },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: [
              `$${field}`,
              {
                applicationId: "$_id",
                company: "$company",
                role: "$role"
              }
            ]
          }
        }
      }
    ];

    if (statusFilter) {
      pipeline.push({ $match: statusFilter });
    }

    pipeline.push(
      {
        $facet: {
          items: [
            { $sort: { [dateField]: 1, _id: 1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit }
          ],
          metadata: [
            { $count: "total" }
          ]
        }
      }
    );

    const [result] = await Application.aggregate(pipeline);

    const total = result?.metadata?.[0]?.total ?? 0;

    res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      [field]: result?.items ?? []
    });
  } catch (error) {
    next(error);
  }
};

export const getInterviews = getSchedule(
  "interviews",
  "scheduledAt",
  ["all", "upcoming", "past"]
);

export const getDeadlines = getSchedule(
  "deadlines",
  "dueAt",
  ["all", "upcoming", "overdue", "completed"]
);
