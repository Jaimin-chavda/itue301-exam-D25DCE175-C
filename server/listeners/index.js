const registerAppointmentListeners = require("./appointment.listener");

let registered = false;

function registerListeners() {
  if (registered) {
    return;
  }

  registerAppointmentListeners();
  registered = true;
  console.log("Appointment event listeners registered");
}

module.exports = registerListeners;
