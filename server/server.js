const env = require("./config/env");
const app = require("./app");
const { connectDB, disconnectDB } = require("./config/db");
const registerListeners = require("./listeners");
const User = require("./models/User");
const Doctor = require("./models/Doctor");
const Appointment = require("./models/Appointment");
const Counter = require("./models/Counter");

let httpServer = null;

async function syncIndexes() {
  await Promise.all([
    User.syncIndexes(),
    Doctor.syncIndexes(),
    Appointment.syncIndexes(),
    Counter.syncIndexes(),
  ]);
}

async function start() {
  registerListeners();
  await connectDB();
  await syncIndexes();

  return new Promise((resolve, reject) => {
    httpServer = app.listen(env.port, () => {
      console.log(`MediSlot API listening on http://localhost:${env.port}/api/v1`);
      resolve(httpServer);
    });

    httpServer.on("error", reject);
  });
}

async function stop() {
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
    httpServer = null;
  }

  await disconnectDB();
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Failed to start MediSlot API:", error.message);
    process.exit(1);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down...`);

    try {
      await stop();
      process.exit(0);
    } catch (error) {
      console.error("Shutdown failed:", error.message);
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = {
  app,
  start,
  stop,
};
