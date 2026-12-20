import { describe, it, expect } from "vitest";

const request = require("supertest");
const bcrypt = require("bcryptjs");

// Configure the test environment before loading the application.
process.env.NODE_ENV = "test";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.SESSION_SECRET = "test-session-secret";

// Use a temporary password only for automated tests.
const testPassword = "LeadDeskTest@123";

process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync(testPassword, 12);

// Load the application after configuring environment variables.
const app = require("../src/app");

describe("Admin Authentication API", () => {
  it("should reject access to admin routes without authentication", async () => {
    const response = await request(app)
      .get("/api/admin/leads");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should reject login with an incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        password: "WrongPassword123",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should reject login when the password is missing", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should allow login with the correct password", async () => {
    const agent = request.agent(app);

    const loginResponse = await agent
      .post("/api/auth/login")
      .send({
        password: testPassword,
      });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.success).toBe(true);

    const sessionResponse = await agent
      .get("/api/auth/me");

    expect(sessionResponse.status).toBe(200);
    expect(sessionResponse.body.authenticated).toBe(true);
  });

  it("should destroy the session after logout", async () => {
    const agent = request.agent(app);

    // Login first.
    const loginResponse = await agent
      .post("/api/auth/login")
      .send({
        password: testPassword,
      });

    expect(loginResponse.status).toBe(200);

    // Confirm authenticated session.
    const beforeLogout = await agent
      .get("/api/auth/me");

    expect(beforeLogout.body.authenticated).toBe(true);

    // Logout.
    const logoutResponse = await agent
      .post("/api/auth/logout");

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.success).toBe(true);

    // Confirm the session is no longer authenticated.
    const afterLogout = await agent
      .get("/api/auth/me");

    expect(afterLogout.status).toBe(200);
    expect(afterLogout.body.authenticated).toBe(false);
  });
});