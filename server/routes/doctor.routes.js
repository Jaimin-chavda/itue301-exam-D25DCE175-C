const express = require("express");
const { protect } = require("../middleware/auth");
const cacheResponse = require("../middleware/cache");
const {
  listDoctors,
  getDoctor,
} = require("../controllers/doctor.controller");

const router = express.Router();

router.use(protect);

router.get(
  "/",
  cacheResponse(
    (req) =>
      `doctors:available:${req.query.specialization || "all"}:${req.query.search || "all"}`,
    120,
  ),
  listDoctors,
);

router.get("/:id", getDoctor);

module.exports = router;
