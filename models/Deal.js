import mongoose from "mongoose";

// Order matters: this is the order of the sales pipeline on the dashboard
export const STAGES = ["lead", "negotiation", "proposal", "won", "lost"];
export const CURRENCIES = ["KZT", "USD", "EUR"];
const MAX_AMOUNT = 1_000_000_000_000; // protects the totals from typing mistakes

const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Deal title is required"],
      trim: true,
      minlength: [3, "Title must have at least 3 characters"],
      maxlength: [120, "Title must have at most 120 characters"],
    },
    // Reference to the client company; read it with .populate("client")
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Choose a client"],
    },
    // The user who created the deal; read it with .populate("owner")
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
      max: [MAX_AMOUNT, "Amount is too large"],
    },
    currency: {
      type: String,
      enum: { values: CURRENCIES, message: "Currency must be KZT, USD or EUR" },
      default: "KZT",
    },
    stage: {
      type: String,
      enum: { values: STAGES, message: "Unknown pipeline stage" },
      default: "lead",
    },
    closeDate: {
      type: Date,
      required: [true, "Expected close date is required"],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Deal", dealSchema);
