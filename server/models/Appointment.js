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
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient is required"],
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor is required"],
      index: true,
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
      required: [true, "Consultation fee is required"],
      min: [0, "Consultation fee cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(APPOINTMENT_STATUS),
        message: "Invalid appointment status",
      },
      default: APPOINTMENT_STATUS.BOOKED,
      index: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
      default: "",
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [300, "Cancellation reason cannot exceed 300 characters"],
      default: null,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

appointmentSchema.index(
  { doctor: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true },
    name: "unique_active_doctor_slot",
  },
);

appointmentSchema.index({ patient: 1, createdAt: -1 });
appointmentSchema.index({ doctor: 1, date: 1, status: 1 });

appointmentSchema.pre("save", function keepActiveStatusInSync() {
  if (this.isNew || this.isModified("status")) {
    this.active = ACTIVE_APPOINTMENT_STATUSES.includes(this.status);
  }
});

appointmentSchema.virtual("doctorName").get(function doctorName() {
  return this.doctor && this.doctor.name ? this.doctor.name : null;
});

appointmentSchema.virtual("patientName").get(function patientName() {
  return this.patient && this.patient.name ? this.patient.name : null;
});

appointmentSchema.set("toJSON", {
  virtuals: true,
  transform: (document, returnedObject) => {
    delete returnedObject.id;
    return returnedObject;
  },
});

module.exports = mongoose.model("Appointment", appointmentSchema);
