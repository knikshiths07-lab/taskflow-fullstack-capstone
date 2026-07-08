const request = require("supertest");
const app = require("../../src/app");

const demoUser = {
  name: "Demo Test",
  email: "demo@test.com",
  password: "Password123!",
};

describe("Auth API", () => {
  describe("POST /api/v1/auth/register", () => {
    it("registers a new user and returns tokens", async () => {
      const res = await request(app).post("/api/v1/auth/register").send(demoUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(demoUser.email);
      expect(res.body.data).toHaveProperty("accessToken");
      expect(res.body.data).toHaveProperty("refreshToken");
      expect(res.body.data.user.password).toBeUndefined();
    });

    it("rejects registration with an invalid email", async () => {
      const res = await request(app)
        .post("/api/v1/auth/register")
        .send({ ...demoUser, email: "not-an-email" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("rejects a duplicate email with 409", async () => {
      await request(app).post("/api/v1/auth/register").send(demoUser);

      const res = await request(app).post("/api/v1/auth/register").send(demoUser);

      expect(res.status).toBe(409);
    });

    it("rejects a password shorter than 8 characters", async () => {
      const res = await request(app)
        .post("/api/v1/auth/register")
        .send({ ...demoUser, email: "short@test.com", password: "123" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/v1/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/v1/auth/register").send(demoUser);
    });

    it("returns tokens for valid credentials", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: demoUser.email, password: demoUser.password });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("data.accessToken");
    });

    it("rejects invalid credentials with 401", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: demoUser.email, password: "wrong-password" });

      expect(res.status).toBe(401);
    });

    it("rejects login for a non-existent user with 401", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "nobody@test.com", password: "whatever123" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/v1/auth/me", () => {
    it("returns 401 without a token", async () => {
      const res = await request(app).get("/api/v1/auth/me");
      expect(res.status).toBe(401);
    });

    it("returns the current user profile with a valid token", async () => {
      const registerRes = await request(app)
        .post("/api/v1/auth/register")
        .send(demoUser);
      const { accessToken } = registerRes.body.data;

      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe(demoUser.email);
    });
  });

  describe("POST /api/v1/auth/refresh", () => {
    it("issues a new access token given a valid refresh token", async () => {
      const registerRes = await request(app)
        .post("/api/v1/auth/register")
        .send(demoUser);
      const { refreshToken } = registerRes.body.data;

      const res = await request(app)
        .post("/api/v1/auth/refresh")
        .send({ refreshToken });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("accessToken");
    });

    it("rejects a missing refresh token with 400", async () => {
      const res = await request(app).post("/api/v1/auth/refresh").send({});
      expect(res.status).toBe(400);
    });

    it("rejects an invalid refresh token with 401", async () => {
      const res = await request(app)
        .post("/api/v1/auth/refresh")
        .send({ refreshToken: "invalid.token.here" });
      expect(res.status).toBe(401);
    });
  });
});
