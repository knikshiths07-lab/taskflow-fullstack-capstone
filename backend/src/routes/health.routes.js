const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint (used by Docker/orchestrators/uptime monitors)
 *     tags: [Health]
 *     responses:
 *       200: { description: Service is healthy }
 */
router.get("/", (req, res) => {
  const dbState = mongoose.connection.readyState; // 1 = connected

  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: dbState === 1 ? "connected" : "disconnected",
  });
});

module.exports = router;
