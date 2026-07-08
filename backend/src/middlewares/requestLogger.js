const morgan = require("morgan");
const logger = require("../config/logger");

/**
 * HTTP request logger. Streams morgan's output into winston so that
 * all logs (requests + application logs) go through one logger and
 * share the same format/transport.
 */
const stream = {
  write: (message) => logger.info(message.trim()),
};

// Skip noisy logging during tests
const skip = () => process.env.NODE_ENV === "test";

const requestLogger = morgan(
  ":method :url :status :res[content-length] - :response-time ms",
  { stream, skip }
);

module.exports = requestLogger;
