const Sentry = require("@sentry/node");
const logger = require("./logger");

/**
 * Error tracking (Monitoring & Observability requirement).
 *
 * Sentry is entirely opt-in: if SENTRY_DSN isn't set (the default for
 * local dev, tests, and CI), `isEnabled()` returns false and every
 * exported function becomes a no-op, so nothing about app behavior
 * changes. Set SENTRY_DSN in the deployed environment to activate it.
 */
const isEnabled = () => Boolean(process.env.SENTRY_DSN) && process.env.NODE_ENV !== "test";

const initSentry = () => {
  if (!isEnabled()) return;

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || "development",
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE) || 0.1,
  });

  logger.info("Sentry error tracking initialized.");
};

/**
 * Reports an error to Sentry if enabled. Always safe to call - swallows
 * its own failures so monitoring can never take down the request path.
 */
const captureException = (error) => {
  if (!isEnabled()) return;
  try {
    Sentry.captureException(error);
  } catch (sentryError) {
    logger.warn(`Sentry captureException failed: ${sentryError.message}`);
  }
};

module.exports = { initSentry, captureException, isEnabled };
