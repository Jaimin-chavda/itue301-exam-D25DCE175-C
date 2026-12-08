const BASE_URL = "/api/v1";
const STORAGE_KEY = "medislot_auth";

const getToken = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))?.token ?? null;
  } catch {
    return null;
  }
};

async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body) headers["Content-Type"] = "application/json";

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. Is the API running?");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const loginUser = ({ email, password }) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const getDoctors = () => request("/doctors");

export const getAppointments = () => request("/appointments");

export const bookAppointment = (appointment) =>
  request("/appointments", {
    method: "POST",
    body: JSON.stringify(appointment),
  });

export const updateStatus = (appointmentNo, status) =>
  request(`/appointments/${encodeURIComponent(appointmentNo)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
