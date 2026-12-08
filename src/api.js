// Temporary in-memory mock. Replace with real /api/v1 calls once the backend is ready.
import { calculateFee } from "./utils/helpers";

const delay = (data) =>
  new Promise((resolve) => setTimeout(() => resolve(data), 500));

const doctors = [
  {
    _id: "d1",
    name: "Dr. Asha Mehta",
    specialization: "Cardiology",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: "d2",
    name: "Dr. Ravi Shah",
    specialization: "Dermatology",
    consultationFee: 400,
    isAvailable: true,
  },
  {
    _id: "d3",
    name: "Dr. Neha Patel",
    specialization: "Orthopedics",
    consultationFee: 650,
    isAvailable: true,
  },
];

let appointments = [];
let counter = 1000;

export const loginUser = ({ email }) => {
  const role = email.toLowerCase().includes("doctor") ? "doctor" : "patient";
  return delay({
    token: "mock-token",
    user: { name: email.split("@")[0], email, role },
  });
};

export const getDoctors = () => delay(doctors.filter((d) => d.isAvailable));

export const getAppointments = () => delay([...appointments]);

export const bookAppointment = async ({
  doctorId,
  date,
  timeSlot,
  visitType,
}) => {
  const doctor = doctors.find((d) => d._id === doctorId);
  const taken = appointments.some(
    (a) =>
      a.doctorId === doctorId &&
      a.date === date &&
      a.timeSlot === timeSlot &&
      a.status !== "cancelled",
  );
  if (taken) throw new Error("This slot is already booked");

  const appointment = {
    appointmentNo: `APT-${++counter}`,
    doctorId,
    doctorName: doctor.name,
    date,
    timeSlot,
    visitType,
    fee: calculateFee(doctor.consultationFee, visitType),
    status: "booked",
  };
  appointments = [...appointments, appointment];
  return delay(appointment);
};

export const updateStatus = (appointmentNo, status) => {
  appointments = appointments.map((a) =>
    a.appointmentNo === appointmentNo ? { ...a, status } : a,
  );
  return delay({ appointmentNo, status });
};
