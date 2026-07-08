import * as Sentry from "@sentry/react";

/**
 * Error tracking (Monitoring & Observability requirement).
 *
 * Entirely opt-in: without VITE_SENTRY_DSN set at build time, this is a
 * no-op and the app behaves exactly as it did before. Set VITE_SENTRY_DSN
 * in the deployed environment (Vercel/Netlify env vars) to activate it.
 */
export function initMonitoring() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    tracesSampleRate: 0.1,
  });
}
