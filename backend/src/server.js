require("dotenv").config();

const { initSentry } = require("./config/sentry");

initSentry();

const app = require("./app");
const connectDB = require("./config/db");
const logger = require("./config/logger");

const PORT = process.env.PORT || 4000;

const start = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`API listening on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
    logger.info(`Swagger docs available at http://localhost:${PORT}/api-docs`);
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  process.on("unhandledRejection", (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
  });
};

start();
