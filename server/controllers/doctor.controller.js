const Doctor = require("../models/Doctor");
const asyncHandler = require("../middleware/asyncHandler");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const listDoctors = asyncHandler(async (req, res) => {
  const filter = { isAvailable: true };

  if (req.query.specialization) {
    filter.specialization = new RegExp(escapeRegex(req.query.specialization), "i");
  }

  if (req.query.search) {
    const search = new RegExp(escapeRegex(req.query.search), "i");
    filter.$or = [{ name: search }, { specialization: search }];
  }

  const doctors = await Doctor.find(filter)
    .sort({ name: 1 })
    .select("-__v")
    .lean();

  res.json(doctors);
});

const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).select("-__v");

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor not found",
    });
  }

  res.json(doctor);
});

module.exports = {
  listDoctors,
  getDoctor,
};
