// Set environment variables for testing at the very top
process.env.NODE_ENV = "test";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/taskflowpro_test";
process.env.ACCESS_TOKEN_SECRET = "test_access_token_secret_999";
process.env.REFRESH_TOKEN_SECRET = "test_refresh_token_secret_999";

// Increase Jest timeout to 30s
jest.setTimeout(30000);

const request = require("supertest");
const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");
const Project = require("../models/Project");
const app = require("../app_test_instance");

describe("TaskFlow Pro API Endpoints Integration Tests", () => {
  let tempUserToken = "";
  let tempRefreshToken = "";
  let tempUserId = "";
  let createdTaskId = "";

  const testUser = {
    name: "QA Tester",
    email: `qa.tester.${Date.now()}@example.com`,
    password: "Password123!",
    phone: "+15555555555"
  };

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }
    // Clean test database
    await User.deleteMany({ email: /qa.tester/ });
    await Task.deleteMany({ title: /QA Task/ });
  });

  afterAll(async () => {
    // Cleanup and close connection
    await User.deleteMany({ email: /qa.tester/ });
    await Task.deleteMany({ title: /QA Task/ });
    await mongoose.connection.close();
  });

  // 1. Health Check
  test("GET /health should return 200 and status healthy", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("healthy");
  });

  // 2. Auth - Register
  test("POST /api/auth/register should create a new user", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send(testUser);
    
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toContain("verification email has been sent");
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.email).toBe(testUser.email.toLowerCase());
    
    tempUserId = res.body.data.user.id;

    // Manually verify user so they can login
    await User.findByIdAndUpdate(tempUserId, { isVerified: true });
  });

  // 3. Auth - Login
  test("POST /api/auth/login should return access & refresh tokens", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    
    tempUserToken = res.body.data.accessToken;
    tempRefreshToken = res.body.data.refreshToken;
  });

  // 4. User Profile
  test("GET /users/profile should fetch current user details", async () => {
    const res = await request(app)
      .get("/users/profile")
      .set("Authorization", `Bearer ${tempUserToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.email).toBe(testUser.email.toLowerCase());
  });

  // 5. Auth - Refresh Token
  test("POST /auth/refresh should issue a new access token", async () => {
    const res = await request(app)
      .post("/auth/refresh")
      .send({ refreshToken: tempRefreshToken });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    tempUserToken = res.body.data.accessToken; // update access token
  });

  // 6. Tasks - Create Task
  test("POST /tasks should create a task board item", async () => {
    const res = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${tempUserToken}`)
      .send({
        title: "QA Task Item",
        description: "This is a testing task description",
        priority: "HIGH",
        status: "TODO"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe("QA Task Item");
    createdTaskId = res.body.data.id;
  });

  // 7. Tasks - Get Tasks List
  test("GET /tasks should retrieve task lists with query filters", async () => {
    const res = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${tempUserToken}`)
      .query({ search: "QA Task", priority: "HIGH" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.tasks).toBeDefined();
    expect(res.body.data.tasks.length).toBeGreaterThan(0);
    expect(res.body.data.tasks[0].id).toBe(createdTaskId);
  });

  // 8. Tasks - Update Task Status
  test("PATCH /tasks/:id should modify task attributes", async () => {
    const res = await request(app)
      .patch(`/tasks/${createdTaskId}`)
      .set("Authorization", `Bearer ${tempUserToken}`)
      .send({
        status: "IN_PROGRESS"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe("IN_PROGRESS");
  });

  // 9. Tasks - Soft Delete Task
  test("DELETE /tasks/:id should mark task as isDeleted", async () => {
    const res = await request(app)
      .delete(`/tasks/${createdTaskId}`)
      .set("Authorization", `Bearer ${tempUserToken}`);

    expect(res.statusCode).toBe(200);

    const task = await Task.findById(createdTaskId);
    expect(task.isDeleted).toBe(true);
  });

  // 10. Tasks - Restore Task
  test("POST /tasks/:id/restore should restore soft deleted task", async () => {
    const res = await request(app)
      .post(`/tasks/${createdTaskId}/restore`)
      .set("Authorization", `Bearer ${tempUserToken}`);

    expect(res.statusCode).toBe(200);

    const task = await Task.findById(createdTaskId);
    expect(task.isDeleted).toBe(false);
  });
});
