const { EventEmitter } = require("events");

class AppointmentEvents extends EventEmitter {}

const appointmentEvents = new AppointmentEvents();
appointmentEvents.setMaxListeners(25);

module.exports = appointmentEvents;
