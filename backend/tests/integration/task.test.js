const request = require("supertest");
const app = require("../../src/app");

const demoUser = {
  name: "Task Tester",
  email: "tasktester@test.com",
  password: "Password123!",
};

let accessToken;

const registerAndLogin = async () => {
  const res = await request(app).post("/api/v1/auth/register").send(demoUser);
  return res.body.data.accessToken;
};

beforeEach(async () => {
  accessToken = await registerAndLogin();
});

const authHeader = () => ({ Authorization: `Bearer ${accessToken}` });

describe("Task API", () => {
  describe("POST /api/v1/tasks", () => {
    it("creates a new task for the authenticated user", async () => {
      const res = await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ title: "Write tests", priority: "high" });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe("Write tests");
      expect(res.body.data.status).toBe("todo"); // default
    });

    it("rejects task creation without a title", async () => {
      const res = await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ description: "no title here" });

      expect(res.status).toBe(400);
    });

    it("rejects task creation without authentication", async () => {
      const res = await request(app).post("/api/v1/tasks").send({ title: "No auth" });
      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/v1/tasks", () => {
    it("returns a paginated list of the user's tasks", async () => {
      for (let i = 1; i <= 15; i += 1) {
        await request(app)
          .post("/api/v1/tasks")
          .set(authHeader())
          .send({ title: `Task ${i}` });
      }

      const res = await request(app)
        .get("/api/v1/tasks?page=2&limit=10")
        .set(authHeader());

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(5);
      expect(res.body.pagination.total).toBe(15);
      expect(res.body.pagination.page).toBe(2);
      expect(res.body.pagination.hasPrevPage).toBe(true);
    });

    it("filters tasks by status", async () => {
      await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ title: "Done task", status: "done" });
      await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ title: "Todo task" });

      const res = await request(app)
        .get("/api/v1/tasks?status=done")
        .set(authHeader());

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].status).toBe("done");
    });

    it("only returns tasks belonging to the requesting user", async () => {
      await request(app).post("/api/v1/tasks").set(authHeader()).send({ title: "Mine" });

      const otherUserRes = await request(app).post("/api/v1/auth/register").send({
        name: "Other User",
        email: "otheruser@test.com",
        password: "Password123!",
      });
      const otherToken = otherUserRes.body.data.accessToken;

      const res = await request(app)
        .get("/api/v1/tasks")
        .set({ Authorization: `Bearer ${otherToken}` });

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
    });
  });

  describe("GET /api/v1/tasks/:id", () => {
    it("returns a single task by id", async () => {
      const createRes = await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ title: "Find me" });

      const res = await request(app)
        .get(`/api/v1/tasks/${createRes.body.data.id}`)
        .set(authHeader());

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Find me");
    });

    it("returns 404 for a non-existent task", async () => {
      const res = await request(app)
        .get("/api/v1/tasks/60f7c2b5c9e77c001c8e4f3a")
        .set(authHeader());

      expect(res.status).toBe(404);
    });

    it("returns 400 for a malformed task id", async () => {
      const res = await request(app)
        .get("/api/v1/tasks/not-a-valid-id")
        .set(authHeader());

      expect(res.status).toBe(400);
    });
  });

  describe("PUT /api/v1/tasks/:id", () => {
    it("updates an existing task", async () => {
      const createRes = await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ title: "Old title" });

      const res = await request(app)
        .put(`/api/v1/tasks/${createRes.body.data.id}`)
        .set(authHeader())
        .send({ title: "New title", status: "in-progress" });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("New title");
      expect(res.body.data.status).toBe("in-progress");
    });

    it("returns 404 when updating a non-existent task", async () => {
      const res = await request(app)
        .put("/api/v1/tasks/60f7c2b5c9e77c001c8e4f3a")
        .set(authHeader())
        .send({ title: "Nope" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/v1/tasks/:id", () => {
    it("deletes an existing task", async () => {
      const createRes = await request(app)
        .post("/api/v1/tasks")
        .set(authHeader())
        .send({ title: "To be deleted" });

      const res = await request(app)
        .delete(`/api/v1/tasks/${createRes.body.data.id}`)
        .set(authHeader());

      expect(res.status).toBe(200);

      const getRes = await request(app)
        .get(`/api/v1/tasks/${createRes.body.data.id}`)
        .set(authHeader());

      expect(getRes.status).toBe(404);
    });

    it("returns 404 when deleting a non-existent task", async () => {
      const res = await request(app)
        .delete("/api/v1/tasks/60f7c2b5c9e77c001c8e4f3a")
        .set(authHeader());

      expect(res.status).toBe(404);
    });
  });
});
