import mongoose from "mongoose";
import bcrypt from "bcrypt";

export const ROLES = ["manager", "admin"];
const SALT_ROUNDS = 10; // cost of bcrypt hashing: higher = slower = harder to brute-force

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must have at least 2 characters"],
      maxlength: [60, "Name must have at most 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email address"],
    },
    // We never store the password itself, only its bcrypt hash
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: { values: ROLES, message: "Unknown role" },
      default: "manager",
    },
  },
  { timestamps: true }
);

// Turns a plain password into a hash. Used by registration and seed.js.
userSchema.statics.hashPassword = function (plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// bcrypt.compare hashes the typed password with the same salt and compares the results
userSchema.methods.checkPassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

export default mongoose.model("User", userSchema);
