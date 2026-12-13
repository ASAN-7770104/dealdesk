import mongoose from "mongoose";

export const ACTIVITY_TYPES = ["call", "meeting", "email", "task"];

const activitySchema = new mongoose.Schema(
  {
    // Every activity belongs to one deal; read it with .populate("deal")
    deal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Deal",
      required: [true, "Activity must belong to a deal"],
    },
    type: {
      type: String,
      enum: { values: ACTIVITY_TYPES, message: "Type must be call, meeting, email or task" },
      required: [true, "Activity type is required"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, "Note must have at most 500 characters"],
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },
    done: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Activity", activitySchema);
