import { describe, it, expect, beforeEach, vi } from "vitest";

const request = require("supertest");

process.env.NODE_ENV = "test";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.SESSION_SECRET = "test-session-secret";

const Lead = require("../src/models/Lead");
const leadRateLimiter = require("../src/middleware/leadRateLimiter");
const app = require("../src/app");

const validLead = {
  name: "Test User",
  email: "test@example.com",
  phone: "9876543210",
  company: "Test Technologies",
  budget: "₹1,00,000 - ₹5,00,000",
  message: "We need a website for our company.",
};

describe("Lead Submission API", () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    // Replace database operations with test doubles.
    vi.spyOn(Lead, "findOne");
    vi.spyOn(Lead, "findByIdAndUpdate");
    vi.spyOn(Lead, "create");

    // Reset rate-limit counters between tests.
    leadRateLimiter.resetKey("::ffff:127.0.0.1");
    leadRateLimiter.resetKey("127.0.0.1");
    leadRateLimiter.resetKey("::1");
  });

  it("should create a new lead", async () => {
    Lead.findOne.mockResolvedValue(null);
    Lead.create.mockResolvedValue({
      ...validLead,
      status: "new",
    });

    const response = await request(app)
      .post("/api/leads")
      .send(validLead);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(Lead.create).toHaveBeenCalledTimes(1);
  });

  it("should update an existing lead with the same email", async () => {
    Lead.findOne.mockResolvedValue({
      _id: "existing-lead-id",
      email: validLead.email,
    });

    Lead.findByIdAndUpdate.mockResolvedValue({
      ...validLead,
      _id: "existing-lead-id",
    });

    const response = await request(app)
      .post("/api/leads")
      .send(validLead);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Lead.findByIdAndUpdate).toHaveBeenCalledTimes(1);
    expect(Lead.create).not.toHaveBeenCalled();
  });

  it("should update an existing lead with the same phone", async () => {
    Lead.findOne.mockResolvedValue({
      _id: "existing-lead-id",
      phone: validLead.phone,
    });

    Lead.findByIdAndUpdate.mockResolvedValue({
      ...validLead,
      _id: "existing-lead-id",
    });

    const response = await request(app)
      .post("/api/leads")
      .send({
        ...validLead,
        email: "another@example.com",
      });

    expect(response.status).toBe(200);
    expect(Lead.findByIdAndUpdate).toHaveBeenCalledTimes(1);
    expect(Lead.create).not.toHaveBeenCalled();
  });

  it("should silently accept honeypot submissions without storing them", async () => {
    const response = await request(app)
      .post("/api/leads")
      .send({
        ...validLead,
        website: "https://spam.example.com",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(Lead.findOne).not.toHaveBeenCalled();
    expect(Lead.create).not.toHaveBeenCalled();
  });

  it("should reject the sixth submission from the same IP", async () => {
    Lead.findOne.mockResolvedValue(null);
    Lead.create.mockResolvedValue({
      ...validLead,
      status: "new",
    });

    const agent = request(app);

    for (let i = 0; i < 5; i++) {
      const response = await agent
        .post("/api/leads")
        .send({
          ...validLead,
          email: `test${i}@example.com`,
          phone: `987654321${i}`,
        });

      expect(response.status).toBe(201);
    }

    const sixthResponse = await agent
      .post("/api/leads")
      .send({
        ...validLead,
        email: "sixth@example.com",
        phone: "9876543215",
      });

    expect(sixthResponse.status).toBe(429);
  });
});