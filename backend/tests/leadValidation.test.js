import { describe, it, expect } from "vitest";

const { validateLead } = require("../src/utils/validateLead");

const validLead = {
  name: "Test User",
  email: "test@example.com",
  phone: "9876543210",
  company: "Test Technologies",
  budget: "₹1,00,000 - ₹5,00,000",
  message: "We need a website for our company.",
};

describe("Lead Validation", () => {
  it("should accept a valid lead", () => {
    expect(validateLead(validLead)).toHaveLength(0);
  });

  it("should reject an invalid email", () => {
    const errors = validateLead({
      ...validLead,
      email: "invalid-email",
    });

    expect(errors).toContain("Please provide a valid email address.");
  });

  it("should reject an invalid Indian mobile number", () => {
    const errors = validateLead({
      ...validLead,
      phone: "12345",
    });

    expect(errors).toContain(
      "Please provide a valid 10-digit Indian mobile number."
    );
  });

  it("should reject a name shorter than 2 characters", () => {
    const errors = validateLead({
      ...validLead,
      name: "A",
    });

    expect(errors).toContain(
      "Name must be between 2 and 80 characters."
    );
  });

  it("should reject an unsupported budget", () => {
    const errors = validateLead({
      ...validLead,
      budget: "Unlimited",
    });

    expect(errors).toContain("Please select a valid budget.");
  });

  it("should reject a message shorter than 10 characters", () => {
    const errors = validateLead({
      ...validLead,
      message: "Hello",
    });

    expect(errors).toContain(
      "Message must be between 10 and 2000 characters."
    );
  });

  it("should reject a missing request body", () => {
    const errors = validateLead(null);

    expect(errors).toContain("Invalid request body.");
  });
});