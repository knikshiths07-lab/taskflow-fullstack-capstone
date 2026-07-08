/**
 * Seed script - populates the database with a demo user and demo tasks
 * so the app is never empty on first run.
 *
 * Usage: npm run seed   (from the backend/ directory, with .env configured)
 */
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");
const Task = require("../src/models/Task");
const logger = require("../src/config/logger");

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Password123!";

const demoTasks = [
  {
    title: "Set up project repository",
    description: "Initialize backend and frontend, configure environment variables.",
    status: "done",
    priority: "high",
  },
  {
    title: "Design database schema",
    description: "Model User and Task collections with Mongoose.",
    status: "done",
    priority: "high",
  },
  {
    title: "Build authentication API",
    description: "Implement register/login with JWT and bcrypt password hashing.",
    status: "in-progress",
    priority: "high",
  },
  {
    title: "Build Task CRUD API",
    description: "Create, read, update, delete endpoints with pagination.",
    status: "in-progress",
    priority: "medium",
  },
  {
    title: "Write unit and integration tests",
    description: "Cover controllers, middlewares, and API endpoints with Jest + Supertest.",
    status: "todo",
    priority: "medium",
  },
  {
    title: "Build React frontend",
    description: "Login, register, dashboard, and CRUD pages with Tailwind CSS.",
    status: "todo",
    priority: "medium",
  },
  {
    title: "Containerize with Docker",
    description: "Write Dockerfiles for backend and frontend, and a docker-compose file.",
    status: "todo",
    priority: "low",
  },
  {
    title: "Set up CI/CD pipeline",
    description: "GitHub Actions workflow: lint, test, build, and deploy.",
    status: "todo",
    priority: "low",
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    logger.info("Connected to MongoDB for seeding.");

    let demoUser = await User.findOne({ email: DEMO_EMAIL }).select("+password");

    if (!demoUser) {
      demoUser = await User.create({
        name: "Demo User",
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      });
      logger.info(`Created demo user: ${DEMO_EMAIL}`);
    } else {
      logger.info(`Demo user already exists: ${DEMO_EMAIL}`);
    }

    await Task.deleteMany({ owner: demoUser._id });

    const tasksToInsert = demoTasks.map((t) => ({ ...t, owner: demoUser._id }));
    await Task.insertMany(tasksToInsert);

    logger.info(`Seeded ${tasksToInsert.length} demo tasks for ${DEMO_EMAIL}.`);
    logger.info("---------------------------------------------------");
    logger.info("Demo login credentials:");
    logger.info(`  email:    ${DEMO_EMAIL}`);
    logger.info(`  password: ${DEMO_PASSWORD}`);
    logger.info("---------------------------------------------------");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seed();
