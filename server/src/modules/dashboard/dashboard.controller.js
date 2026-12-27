import Application from "../../models/Application.js";
import mongoose from "mongoose";

export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const now = new Date();

    const statusCounts = {
      Applied: 0,
      Assessment: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
      Withdrawn: 0
    };

    const [result] = await Application.aggregate([
      { $match: { userId } },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 }
              }
            }
          ],

          upcomingDeadlines: [
            { $unwind: "$deadlines" },
            {
              $match: {
                "deadlines.completed": false,
                "deadlines.dueAt": { $gte: now }
              }
            },
            { $sort: { "deadlines.dueAt": 1 } },
            { $limit: 20 },
            {
              $replaceRoot: {
                newRoot: {
                  $mergeObjects: [
                    "$deadlines",
                    {
                      company: "$company",
                      role: "$role",
                      applicationId: "$_id"
                    }
                  ]
                }
              }
            }
          ],

          overdueDeadlines: [
            { $unwind: "$deadlines" },
            {
              $match: {
                "deadlines.completed": false,
                "deadlines.dueAt": { $lt: now }
              }
            },
            { $sort: { "deadlines.dueAt": 1 } },
            { $limit: 20 },
            {
              $replaceRoot: {
                newRoot: {
                  $mergeObjects: [
                    "$deadlines",
                    {
                      company: "$company",
                      role: "$role",
                      applicationId: "$_id"
                    }
                  ]
                }
              }
            }
          ],

          upcomingInterviews: [
            { $unwind: "$interviews" },
            {
              $match: {
                "interviews.scheduledAt": { $gte: now }
              }
            },
            { $sort: { "interviews.scheduledAt": 1 } },
            { $limit: 20 },
            {
              $replaceRoot: {
                newRoot: {
                  $mergeObjects: [
                    "$interviews",
                    {
                      company: "$company",
                      role: "$role",
                      applicationId: "$_id"
                    }
                  ]
                }
              }
            }
          ],

          upcomingDeadlinesCount: [
  { $unwind: "$deadlines" },
  {
    $match: {
      "deadlines.completed": false,
      "deadlines.dueAt": { $gte: now }
    }
  },
  { $count: "count" }
],

overdueDeadlinesCount: [
  { $unwind: "$deadlines" },
  {
    $match: {
      "deadlines.completed": false,
      "deadlines.dueAt": { $lt: now }
    }
  },
  { $count: "count" }
],

upcomingInterviewsCount: [
  { $unwind: "$interviews" },
  {
    $match: {
      "interviews.scheduledAt": { $gte: now }
    }
  },
  { $count: "count" }
],

recentApplications: [
            { $sort: { updatedAt: -1, _id: -1 } },
            { $limit: 5 }
          ]
        }
      }
    ]);

    let totalApplications = 0;

    for (const item of result.statistics) {
      totalApplications += item.count;

      if (Object.hasOwn(statusCounts, item._id)) {
        statusCounts[item._id] = item.count;
      }
    }

    res.json({
      success: true,
      summary: {
        totalApplications,
        statusCounts,
upcomingDeadlinesCount: result.upcomingDeadlinesCount[0]?.count ?? 0,
overdueDeadlinesCount: result.overdueDeadlinesCount[0]?.count ?? 0,
upcomingInterviewsCount: result.upcomingInterviewsCount[0]?.count ?? 0,
        upcomingDeadlines: result.upcomingDeadlines,
        overdueDeadlines: result.overdueDeadlines,
        upcomingInterviews: result.upcomingInterviews,
        recentApplications: result.recentApplications
      }
    });
  } catch (error) {
    next(error);
  }
};


