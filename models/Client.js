import mongoose from "mongoose";

export const INDUSTRIES = ["retail", "IT", "services", "manufacturing", "other"];

const clientSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      minlength: [2, "Company name must have at least 2 characters"],
      maxlength: [100, "Company name must have at most 100 characters"],
    },
    contactName: {
      type: String,
      required: [true, "Contact person is required"],
      trim: true,
      maxlength: [80, "Contact name must have at most 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // creates a unique index; a duplicate gives error code 11000
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email address"],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9\s\-()]{7,20}$/, "Enter a valid phone number"],
    },
    industry: {
      type: String,
      enum: { values: INDUSTRIES, message: "Choose an industry from the list" },
      default: "other",
    },
  },
  { timestamps: true } // adds createdAt and updatedAt (used for sorting)
);

export default mongoose.model("Client", clientSchema);
