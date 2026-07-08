const request = require("supertest");
const app = require("../../src/app");

describe("GET /health", () => {
  it("returns 200 and a status of ok", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body).toHaveProperty("uptime");
    expect(res.body).toHaveProperty("database");
  });
});

describe("GET /unknown-route", () => {
  it("returns 404 for an unknown route", async () => {
    const res = await request(app).get("/this-route-does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
