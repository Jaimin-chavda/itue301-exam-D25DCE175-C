const registerAppointmentListeners = require("./appointment.listener");
const registerReminderListener = require("./reminderListener");

let registered = false;

function registerListeners() {
  if (registered) {
    return;
  }

  registerAppointmentListeners();
  registerReminderListener();
  registered = true;
  console.log("Appointment event listeners registered");
}

module.exports = registerListeners;
