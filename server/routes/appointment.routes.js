const express = require("express");
const { protect } = require("../middleware/auth");
const cacheResponse = require("../middleware/cache");
const {
  listAppointments,
  getAppointment,
  bookAppointment,
  updateAppointmentStatus,
} = require("../controllers/appointment.controller");

const router = express.Router();

router.use(protect);

router.get(
  "/",
  cacheResponse(
    (req) =>
      [
        "appointments",
        req.user.role,
        req.user._id,
        req.query.status || "all",
        req.query.date || "all",
        req.query.doctor || "all",
      ].join(":"),
    30,
  ),
  listAppointments,
);

router.post("/", bookAppointment);

router.get("/:id", getAppointment);

router.patch("/:id/status", updateAppointmentStatus);

module.exports = router;
