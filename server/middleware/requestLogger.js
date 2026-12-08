function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const path = req.originalUrl || req.url;

    console.log(
      `[${req.method}] [${path}] [${res.statusCode}] [${durationMs.toFixed(1)}ms]`,
    );
  });

  next();
}

module.exports = requestLogger;
