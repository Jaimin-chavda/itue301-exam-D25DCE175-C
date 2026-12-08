const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");
const registerListeners = require("./listeners");
const routes = require("./routes");
const requestLogger = require("./middleware/requestLogger");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();
let httpServer = null;

app.disable("x-powered-by");
app.use(requestLogger);
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    name: "MediSlot API",
    version: "1.0.0",
    health: "/api/v1/health",
  });
});

app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  registerListeners();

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
