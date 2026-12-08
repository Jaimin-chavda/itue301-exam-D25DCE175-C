const appointmentEvents = require("../events/appointmentEvents");

function registerReminderListener() {
  appointmentEvents.on("appointment-booked", async (payload = {}) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload;

      console.log(
        `[REMINDER] start ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${date} | ${timeSlot}`,
      );

      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[REMINDER] done ${new Date().toISOString()} | ${appointmentNo}`,
      );
    } catch (error) {
      console.error("[REMINDER] failed:", error.message);
    }
  });
}

module.exports = registerReminderListener;
