const mongoose = require("mongoose");
const { TIME_SLOTS, VISIT_TYPES } = require("../config/constants");

function todayInKolkata() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return `${values.year}-${values.month}-${values.day}`;
}

function isRealDate(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return false;
  }

  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateAppointment(req, res, next) {
  const doctorId = String(req.body?.doctorId || "").trim();
  const dateText = String(req.body?.date || "").slice(0, 10);
  const timeSlot = String(req.body?.timeSlot || "").trim();
  const visitType = String(
    req.body?.visitType || VISIT_TYPES.IN_PERSON,
  ).trim();

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "doctorId must be a valid MongoDB ObjectId",
    });
  }

  if (!isRealDate(dateText)) {
    return res.status(400).json({
      success: false,
      message: "date must be a real date in YYYY-MM-DD format",
    });
  }

  if (dateText < todayInKolkata()) {
    return res.status(400).json({
      success: false,
      message: "date cannot be before today in Asia/Kolkata",
    });
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${TIME_SLOTS.join(", ")}`,
    });
  }

  if (!Object.values(VISIT_TYPES).includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "visitType must be in-person or video",
    });
  }

  return next();
}

module.exports = validateAppointment;
