import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    status: {
      type: String,
      enum: [
        "Applied",
        "Assessment",
        "Interview",
        "Offer",
        "Rejected",
        "Withdrawn"
      ],
      default: "Applied"
    },
    location: {
      type: String,
      trim: true,
      maxlength: 150
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: 2048
    },
    appliedDate: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    deadlines: [
      {
        label: {
          type: String,
          required: true, maxlength: 100
        },
        dueAt: {
          type: Date,
          required: true
        },
        completed: {
          type: Boolean,
          default: false
        }
      }
    ],
    interviews: [
      {
        scheduledAt: {
          type: Date,
          required: true
        },
        type: {
          type: String,
          trim: true, maxlength: 100
        },
        notes: { type: String, maxlength: 2000 }
      }
    ]
  },
  {
    timestamps: true
  }
);

applicationSchema.index({ userId: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, "deadlines.dueAt": 1 });

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;


