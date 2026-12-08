const mongoose = require("mongoose");
const {
  ACTIVE_APPOINTMENT_STATUSES,
  APPOINTMENT_STATUS,
  TIME_SLOTS,
  VISIT_TYPES,
} = require("../config/constants");

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, "Appointment number is required"],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient is required"],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor is required"],
    },
    date: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    timeSlot: {
      type: String,
      required: [true, "Time slot is required"],
      enum: {
        values: [...TIME_SLOTS],
        message: "Select a valid clinic time slot",
      },
    },
    visitType: {
      type: String,
      enum: {
        values: Object.values(VISIT_TYPES),
        message: "Visit type must be in-person or video",
      },
      default: VISIT_TYPES.IN_PERSON,
    },
    fee: {
      type: Number,
      min: [0, "Fee cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(APPOINTMENT_STATUS),
        message: "Invalid appointment status",
      },
      default: APPOINTMENT_STATUS.BOOKED,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: [...ACTIVE_APPOINTMENT_STATUSES] },
    },
  },
);

appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
