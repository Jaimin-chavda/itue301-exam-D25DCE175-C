const {
  appointmentEvents,
  APPOINTMENT_EVENTS,
} = require("../events/appointment.events");
const { clearCacheByPrefix } = require("../config/cache");

function invalidateAppointmentCaches() {
  clearCacheByPrefix("appointments:");
  clearCacheByPrefix("doctors:");
}

function registerAppointmentListeners() {
  appointmentEvents.on(APPOINTMENT_EVENTS.BOOKED, (payload) => {
    invalidateAppointmentCaches();
    console.log(
      `[appointment:booked] ${payload.appointmentNo} for doctor ${payload.doctorId}`,
    );
  });

  appointmentEvents.on(APPOINTMENT_EVENTS.STATUS_CHANGED, (payload) => {
    invalidateAppointmentCaches();
    console.log(
      `[appointment:status-changed] ${payload.appointmentNo} is now ${payload.status}`,
    );
  });

  appointmentEvents.on(APPOINTMENT_EVENTS.CANCELLED, (payload) => {
    invalidateAppointmentCaches();
    console.log(
      `[appointment:cancelled] ${payload.appointmentNo} by user ${payload.actor}`,
    );
  });
}

module.exports = registerAppointmentListeners;
