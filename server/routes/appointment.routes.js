const express = require("express");
const authGuard = require("../middleware/authGuard");
const cacheResponse = require("../middleware/cache");
const validateAppointment = require("../middleware/validateAppointment");
const {
  listAppointments,
  getAppointment,
  bookAppointment,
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

router.post("/", validateAppointment, bookAppointment);

router.get("/:id", getAppointment);

router.patch("/:id/status", updateAppointmentStatus);

module.exports = router;
