const EventEmitter = require("events");

const appointmentEvents = new EventEmitter();
appointmentEvents.setMaxListeners(25);

const APPOINTMENT_EVENTS = Object.freeze({
  BOOKED: "appointment:booked",
  STATUS_CHANGED: "appointment:status-changed",
  CANCELLED: "appointment:cancelled",
});

module.exports = {
  appointmentEvents,
  APPOINTMENT_EVENTS,
};
