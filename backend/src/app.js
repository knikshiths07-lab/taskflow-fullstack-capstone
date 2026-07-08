require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./config/swagger");
const requestLogger = require("./middlewares/requestLogger");
const { errorHandler, notFound } = require("./middlewares/errorHandler");
const healthRoutes = require("./routes/health.routes");
const apiRoutes = require("./routes");

const app = express();

// Security headers, disable the "X-Powered-By: Express" fingerprint header
app.disable("x-powered-by");
app.use(helmet());

// CORS - locked to the configured frontend origin
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// HTTP request logging
app.use(requestLogger);

// Health check - required for container orchestration / uptime checks
app.use("/health", healthRoutes);

// Interactive API documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Versioned REST API
app.use("/api/v1", apiRoutes);

// 404 handler for unmatched routes
app.use(notFound);

// Centralized error handler - must be registered last
app.use(errorHandler);

module.exports = app;
