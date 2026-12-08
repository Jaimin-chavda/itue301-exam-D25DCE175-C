const express = require("express");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const cacheResponse = require("../middleware/cache");
const validateAppointment = require("../middleware/validateAppointment");
const { ROLES } = require("../config/constants");
const {
  listAppointments,
  getMyAppointments,
  getAppointment,
  bookAppointment,
  cancelAppointment,
  updateAppointmentStatus,
} = require("../controllers/appointment.controller");

const router = express.Router();

router.use(authGuard);

router.get(
  "/",
  cacheResponse(
    (req) =>
      [
        "appointments",
        req.user.role,
        req.user.id,
        req.query.status || "all",
        req.query.date || "all",
        req.query.doctorId || req.query.doctor || "all",
      ].join(":"),
    30,
  ),
  listAppointments,
);

router.post(
  "/",
  authorize(ROLES.PATIENT),
  validateAppointment,
  bookAppointment,
);

router.get(
  "/my",
  authorize(ROLES.PATIENT),
  getMyAppointments,
);

router.get("/:id", getAppointment);

router.patch(
  "/:id/cancel",
  authorize(ROLES.PATIENT),
  cancelAppointment,
);

router.patch(
  "/:id/status",
  authorize(ROLES.DOCTOR),
  updateAppointmentStatus,
);

module.exports = router;
