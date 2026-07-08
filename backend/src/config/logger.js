const winston = require("winston");

/**
 * Central structured logger.
 * - Logs JSON in production (easy to ship to log aggregators).
 * - Logs colorized, human-readable lines in development.
 * - Never logs at "silly" level in test to keep test output clean.
 */
const isProd = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";

const logger = winston.createLogger({
  level: isProd ? "info" : "debug",
  silent: isTest, // keep test runs quiet
  format: isProd
    ? winston.format.combine(winston.format.timestamp(), winston.format.json())
    : winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: "HH:mm:ss" }),
        winston.format.printf(
          ({ timestamp, level, message }) => `[${timestamp}] ${level}: ${message}`
        )
      ),
  transports: [new winston.transports.Console()],
});

module.exports = logger;
