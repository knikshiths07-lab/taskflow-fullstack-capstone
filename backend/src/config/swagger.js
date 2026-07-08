const swaggerJsdoc = require("swagger-jsdoc");

/**
 * Swagger/OpenAPI definition. JSDoc comments in the route files
 * (marked with @swagger) are scanned and merged into this spec.
 * The resulting UI is served at GET /api-docs.
 */
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Capstone Task Management API",
      version: "1.0.0",
      description:
        "REST API for the Full-Stack Capstone Project: user authentication " +
        "(JWT + bcrypt) and full CRUD for Tasks, with pagination, validation, " +
        "and centralized error handling.",
    },
    servers: [
      {
        url: "/api/v1",
        description: "Base API path (version 1)",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Task: {
          type: "object",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            description: { type: "string" },
            status: {
              type: "string",
              enum: ["todo", "in-progress", "done"],
            },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
            },
            owner: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
