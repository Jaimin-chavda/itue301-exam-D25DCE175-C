const express = require("express");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const cacheResponse = require("../middleware/cache");
const { ROLES } = require("../config/constants");
const {
  listDoctors,
  getDoctor,
  toggleAvailability,
} = require("../controllers/doctor.controller");

const router = express.Router();

router.get("/", cacheResponse("doctors:all", 60), listDoctors);

router.get("/:id", authGuard, getDoctor);

router.patch(
  "/:id",
  authGuard,
  authorize(ROLES.DOCTOR),
  toggleAvailability,
);

module.exports = router;
