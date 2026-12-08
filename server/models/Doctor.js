const mongoose = require("mongoose");
const { TIME_SLOTS } = require("../config/constants");

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Doctor name is required"],
      trim: true,
      maxlength: [100, "Doctor name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Doctor email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid doctor email address"],
    },
    phone: {
      type: String,
      required: [true, "Doctor phone number is required"],
      trim: true,
      maxlength: [20, "Phone number cannot exceed 20 characters"],
    },
    specialization: {
      type: String,
      required: [true, "Specialization is required"],
      trim: true,
      maxlength: [80, "Specialization cannot exceed 80 characters"],
    },
    qualification: {
      type: String,
      required: [true, "Qualification is required"],
      trim: true,
      maxlength: [120, "Qualification cannot exceed 120 characters"],
    },
    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [0, "Consultation fee cannot be negative"],
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: [0, "Experience cannot be negative"],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    availableSlots: {
      type: [String],
      enum: {
        values: [...TIME_SLOTS],
        message: "Available slot must be a valid clinic time slot",
      },
      default: [...TIME_SLOTS],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, "Bio cannot exceed 500 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

doctorSchema.index({ specialization: 1, isAvailable: 1 });
doctorSchema.index({ name: "text", specialization: "text" });

module.exports = mongoose.model("Doctor", doctorSchema);
