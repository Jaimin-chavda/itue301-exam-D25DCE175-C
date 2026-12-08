const { connectDB, disconnectDB } = require("./db");
const { cache } = require("./cache");
const { ROLES, TIME_SLOTS } = require("./constants");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Counter = require("../models/Counter");

const DOCTORS = [
  {
    name: "Dr. Asha Mehta",
    email: "asha.mehta@medislot.com",
    phone: "9876500001",
    specialization: "Cardiology",
    qualification: "MBBS, MD (Cardiology)",
    consultationFee: 500,
    experienceYears: 12,
    isAvailable: true,
    availableSlots: [...TIME_SLOTS],
    bio: "Cardiologist focused on preventive heart care and hypertension management.",
  },
  {
    name: "Dr. Ravi Shah",
    email: "ravi.shah@medislot.com",
    phone: "9876500002",
    specialization: "Dermatology",
    qualification: "MBBS, MD (Dermatology)",
    consultationFee: 400,
    experienceYears: 8,
    isAvailable: true,
    availableSlots: [...TIME_SLOTS],
    bio: "Dermatologist treating skin, hair, and nail conditions.",
  },
  {
    name: "Dr. Neha Patel",
    email: "neha.patel@medislot.com",
    phone: "9876500003",
    specialization: "Orthopedics",
    qualification: "MBBS, MS (Orthopedics)",
    consultationFee: 650,
    experienceYears: 15,
    isAvailable: true,
    availableSlots: [...TIME_SLOTS],
    bio: "Orthopedic surgeon specializing in joint pain and sports injuries.",
  },
];

async function removeLegacyDocuments() {
  await Promise.all([
    Doctor.collection.deleteMany({ _id: { $type: "string" } }),
    User.collection.deleteMany({ passwordHash: { $exists: true } }),
    Appointment.collection.deleteMany({ doctor: { $type: "string" } }),
  ]);
}

async function upsertDoctor(data) {
  const existing = await Doctor.findOne({ email: data.email });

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
  existing.role = data.role;
  existing.doctor = data.doctor || null;
  existing.password = data.password;
  existing.isActive = true;

  return existing.save();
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

  const doctors = [];

  for (const doctorData of DOCTORS) {
    doctors.push(await upsertDoctor(doctorData));
  }

  await upsertUser({
    name: "Priya Patel",
    email: "patient@medislot.com",
    password: "patient123",
    role: ROLES.PATIENT,
  });

  await upsertUser({
    name: "Dr. Asha Mehta",
    email: "doctor@medislot.com",
    password: "doctor123",
    role: ROLES.DOCTOR,
    doctor: doctors[0]._id,
  });

  await Counter.findByIdAndUpdate(
    "appointmentNo",
    { $setOnInsert: { seq: 1000 } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await Promise.all([
    User.createIndexes(),
    Doctor.createIndexes(),
    Appointment.createIndexes(),
    Counter.createIndexes(),
  ]);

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
