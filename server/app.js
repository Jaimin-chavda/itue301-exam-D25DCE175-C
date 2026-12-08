const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const routes = require("./routes");
const requestLogger = require("./middleware/requestLogger");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    exposedHeaders: ["X-Cache"],
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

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

module.exports = app;
