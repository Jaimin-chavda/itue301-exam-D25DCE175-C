const Doctor = require("../models/Doctor");
const asyncHandler = require("../middleware/asyncHandler");
const { cache } = require("../config/cache");

const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({})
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

const toggleAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor not found",
    });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del("doctors:all");

  res.json(doctor);
});

module.exports = {
  listDoctors,
  getDoctor,
  toggleAvailability,
};
