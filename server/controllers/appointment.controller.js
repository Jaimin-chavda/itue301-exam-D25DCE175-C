const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Counter = require("../models/Counter");
const asyncHandler = require("../middleware/asyncHandler");
const {
  APPOINTMENT_STATUS,
  ROLES,
  STATUS_TRANSITIONS,
  TIME_SLOTS,
  VISIT_TYPES,
  VIDEO_CONSULTATION_DISCOUNT,
} = require("../config/constants");
const {
  appointmentEvents,
  APPOINTMENT_EVENTS,
} = require("../events/appointment.events");

const POPULATE_FIELDS = [
  { path: "doctor", select: "name email specialization consultationFee" },
  { path: "patient", select: "name email" },
];

function parseDateOnly(value) {
  const dateText = String(value || "").slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return null;
  }

  const parsed = new Date(`${dateText}T00:00:00.000Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== dateText
  ) {
    return null;
  }

  return parsed;
}

function utcToday() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
}

function serializeAppointment(appointment) {
  const object = appointment.toObject({ virtuals: true });
  const { id, ...appointmentObject } = object;
  const doctor = appointmentObject.doctor;
  const patient = appointmentObject.patient;

  return {
    ...appointmentObject,
    doctorId: doctor && doctor._id ? doctor._id : doctor,
    doctorName: doctor && doctor.name ? doctor.name : null,
    patientId: patient && patient._id ? patient._id : patient,
    patientName: patient && patient.name ? patient.name : null,
  };
}

function documentId(value) {
  return value && value._id ? value._id : value;
}

function canAccessAppointment(user, appointment) {
  if (user.role === ROLES.ADMIN) {
    return true;
  }

  if (user.role === ROLES.PATIENT) {
    return String(documentId(appointment.patient)) === String(user._id);
  }

  if (user.role === ROLES.DOCTOR) {
    return !user.doctor || String(documentId(appointment.doctor)) === String(user.doctor);
  }

  return false;
}

function buildIdentifierQuery(identifier) {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    return { _id: identifier };
  }

  return { appointmentNo: String(identifier) };
}

async function findAppointment(identifier) {
  return Appointment.findOne(buildIdentifierQuery(identifier)).populate(
    POPULATE_FIELDS,
  );
}

function applyStatusTimestamp(appointment, status) {
  const now = new Date();

  if (status === APPOINTMENT_STATUS.CHECKED_IN) {
    appointment.checkedInAt = now;
  }

  if (status === APPOINTMENT_STATUS.IN_CONSULTATION) {
    appointment.startedAt = now;
  }

  if (status === APPOINTMENT_STATUS.COMPLETED) {
    appointment.completedAt = now;
  }

  if (status === APPOINTMENT_STATUS.CANCELLED) {
    appointment.cancelledAt = now;
  }
}

const listAppointments = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === ROLES.PATIENT) {
    filter.patient = req.user._id;
  }

  if (req.user.role === ROLES.DOCTOR && req.user.doctor) {
    filter.doctor = req.user.doctor;
  }

  if (req.user.role === ROLES.ADMIN && req.query.doctor) {
    filter.doctor = req.query.doctor;
  }

  if (req.query.status) {
    if (!Object.values(APPOINTMENT_STATUS).includes(req.query.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status filter",
      });
    }

    filter.status = req.query.status;
  }

  if (req.query.date) {
    const date = parseDateOnly(req.query.date);

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date filter must use YYYY-MM-DD format",
      });
    }

    filter.date = date;
  }

  const appointments = await Appointment.find(filter)
    .populate(POPULATE_FIELDS)
    .sort({ date: -1, timeSlot: 1, createdAt: -1 });

  res.json(appointments.map(serializeAppointment));
});

const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await findAppointment(req.params.id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Appointment not found",
    });
  }

  if (!canAccessAppointment(req.user, appointment)) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to view this appointment",
    });
  }

  res.json(serializeAppointment(appointment));
});

const bookAppointment = asyncHandler(async (req, res) => {
  const doctorId = String(req.body.doctorId || req.body.doctor || "").trim();
  const timeSlot = String(req.body.timeSlot || "").trim();
  const visitType = String(req.body.visitType || VISIT_TYPES.IN_PERSON).trim();
  const notes = String(req.body.notes || "").trim();
  const appointmentDate = parseDateOnly(req.body.date);

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Select a valid doctor",
    });
  }

  if (!appointmentDate) {
    return res.status(400).json({
      success: false,
      message: "Appointment date must use YYYY-MM-DD format",
    });
  }

  if (appointmentDate < utcToday()) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past",
    });
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Select a valid clinic time slot",
    });
  }

  if (!Object.values(VISIT_TYPES).includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Visit type must be in-person or video",
    });
  }

  const doctor = await Doctor.findById(doctorId);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor not found",
    });
  }

  if (!doctor.isAvailable) {
    return res.status(409).json({
      success: false,
      message: "This doctor is currently unavailable",
    });
  }

  if (!doctor.availableSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "This doctor does not consult during the selected time slot",
    });
  }

  const existingAppointment = await Appointment.exists({
    doctor: doctor._id,
    date: appointmentDate,
    timeSlot,
    active: true,
  });

  if (existingAppointment) {
    return res.status(409).json({
      success: false,
      message: "This slot is already booked",
    });
  }

  const fee =
    visitType === VISIT_TYPES.VIDEO
      ? Math.round(
          doctor.consultationFee * (1 - VIDEO_CONSULTATION_DISCOUNT),
        )
      : doctor.consultationFee;

  const sequence = await Counter.next("appointmentNo");

  let appointment;

  try {
    appointment = await Appointment.create({
      appointmentNo: `APT-${sequence}`,
      patient: req.user._id,
      doctor: doctor._id,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      notes,
      status: APPOINTMENT_STATUS.BOOKED,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This slot is already booked",
      });
    }

    throw error;
  }

  await appointment.populate(POPULATE_FIELDS);

  appointmentEvents.emit(APPOINTMENT_EVENTS.BOOKED, {
    appointmentId: appointment._id,
    appointmentNo: appointment.appointmentNo,
    doctorId: doctor._id,
    patientId: req.user._id,
    actor: req.user._id,
  });

  res.status(201).json(serializeAppointment(appointment));
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const status = String(req.body.status || "").trim();
  const cancellationReason = String(req.body.cancellationReason || "").trim();

  if (!Object.values(APPOINTMENT_STATUS).includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment status",
    });
  }

  const appointment = await findAppointment(req.params.id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Appointment not found",
    });
  }

  if (!canAccessAppointment(req.user, appointment)) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to update this appointment",
    });
  }

  if (req.user.role === ROLES.PATIENT) {
    if (status !== APPOINTMENT_STATUS.CANCELLED) {
      return res.status(403).json({
        success: false,
        message: "Patients can only cancel an appointment",
      });
    }

    if (appointment.status !== APPOINTMENT_STATUS.BOOKED) {
      return res.status(400).json({
        success: false,
        message: "Only a booked appointment can be cancelled",
      });
    }
  }

  if (req.user.role === ROLES.DOCTOR) {
    const nextStatus = STATUS_TRANSITIONS[appointment.status];

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: "This appointment can no longer be advanced",
      });
    }

    if (status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Next allowed status is ${nextStatus}`,
      });
    }
  }

  appointment.status = status;
  applyStatusTimestamp(appointment, status);

  if (status === APPOINTMENT_STATUS.CANCELLED) {
    appointment.cancellationReason = cancellationReason || null;
  }

  await appointment.save();
  await appointment.populate(POPULATE_FIELDS);

  const payload = {
    appointmentId: appointment._id,
    appointmentNo: appointment.appointmentNo,
    status: appointment.status,
    actor: req.user._id,
  };

  appointmentEvents.emit(APPOINTMENT_EVENTS.STATUS_CHANGED, payload);

  if (status === APPOINTMENT_STATUS.CANCELLED) {
    appointmentEvents.emit(APPOINTMENT_EVENTS.CANCELLED, payload);
  }

  res.json(serializeAppointment(appointment));
});

module.exports = {
  listAppointments,
  getAppointment,
  bookAppointment,
  updateAppointmentStatus,
};
