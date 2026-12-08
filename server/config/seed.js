const { connectDB, disconnectDB } = require("./db");
const { cache } = require("./cache");
const { ROLES } = require("./constants");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Counter = require("../models/Counter");

const DOCTORS = [
  {
    name: "Dr. Asha Mehta",
    specialization: "Cardiology",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Ravi Shah",
    specialization: "Dermatology",
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: "Dr. Neha Patel",
    specialization: "Orthopedics",
    consultationFee: 650,
    isAvailable: false,
  },
];

async function removeLegacyDocuments() {
  await Promise.all([
    Doctor.collection.deleteMany({ _id: { $type: "string" } }),
    User.collection.deleteMany({ passwordHash: { $exists: true } }),
    Appointment.collection.deleteMany({
      $or: [
        { doctor: { $exists: true } },
        { patient: { $exists: true } },
        { doctorId: { $type: "string" } },
        { patientId: { $type: "string" } },
      ],
    }),
  ]);
}

async function upsertDoctor(data) {
  const existing = await Doctor.findOne({
    name: data.name,
    specialization: data.specialization,
  });

  if (!existing) {
    return Doctor.create(data);
  }

  existing.set(data);
  return existing.save();
}

async function upsertUser(data) {
  const existing = await User.findOne({ email: data.email }).select("+password");

  if (!existing) {
    return User.create(data);
  }

  existing.name = data.name;
  existing.phone = data.phone;
  existing.role = data.role;
  existing.password = data.password;

  return existing.save();
}

async function syncModelIndexes() {
  await Promise.all([
    User.syncIndexes(),
    Doctor.syncIndexes(),
    Appointment.syncIndexes(),
    Counter.syncIndexes(),
  ]);
}

async function seed({ reset = false } = {}) {
  await connectDB();

  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Appointment.deleteMany({}),
      Counter.deleteMany({}),
    ]);
  }

  await removeLegacyDocuments();
  await syncModelIndexes();

  const doctors = [];

  for (const doctorData of DOCTORS) {
    doctors.push(await upsertDoctor(doctorData));
  }

  await upsertUser({
    name: "Priya Patel",
    email: "patient@medislot.com",
    password: "patient123",
    phone: "9876543210",
    role: ROLES.PATIENT,
  });

  await upsertUser({
    name: "Dr. Asha Mehta",
    email: "doctor@medislot.com",
    password: "doctor123",
    phone: "9876543211",
    role: ROLES.DOCTOR,
  });

  await Counter.findByIdAndUpdate(
    "appointmentNo",
    { $setOnInsert: { seq: 1000 } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  cache.flushAll();

  console.log("Seed complete.");
  console.log("Patient: patient@medislot.com / patient123");
  console.log("Doctor:  doctor@medislot.com / doctor123");

  return doctors;
}

if (require.main === module) {
  const reset = process.argv.includes("--reset");

  seed({ reset })
    .then(() => disconnectDB())
    .catch(async (error) => {
      console.error("Seed failed:", error.message);
      await disconnectDB();
      process.exit(1);
    });
}

module.exports = seed;
