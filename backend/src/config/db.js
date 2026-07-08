const mongoose = require("mongoose");
const logger = require("./logger");

/**
 * Connects to MongoDB using the connection string in MONGO_URI.
 * Exits the process if the initial connection fails, since the API
 * cannot serve requests without a database.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    logger.error("MONGO_URI is not defined in the environment.");
    process.exit(1);
  }

  try {
    mongoose.set("strictQuery", true);

    await mongoose.connect(uri);

    logger.info(`MongoDB connected: ${mongoose.connection.host}`);

    mongoose.connection.on("error", (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });
  } catch (error) {
    logger.error(`Failed to connect to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
