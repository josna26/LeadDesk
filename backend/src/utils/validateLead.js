const VALID_BUDGETS = [
  "Below ₹25,000",
  "₹25,000 - ₹1,00,000",
  "₹1,00,000 - ₹5,00,000",
  "₹5,00,000 - ₹10,00,000",
  "Above ₹10,00,000",
];

const validateLead = (data) => {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Invalid request body."];
  }

  const { name, email, phone, company, budget, message } = data;

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    errors.push("Name must be between 2 and 80 characters.");
  }

  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    errors.push("Please provide a valid email address.");
  }

  if (
    typeof phone !== "string" ||
    !/^[6-9]\d{9}$/.test(phone.trim())
  ) {
    errors.push("Please provide a valid 10-digit Indian mobile number.");
  }

  if (
    typeof company !== "string" ||
    company.trim().length < 2 ||
    company.trim().length > 100
  ) {
    errors.push("Company name must be between 2 and 100 characters.");
  }

  if (!VALID_BUDGETS.includes(budget)) {
    errors.push("Please select a valid budget.");
  }

  if (
    typeof message !== "string" ||
    message.trim().length < 10 ||
    message.trim().length > 2000
  ) {
    errors.push("Message must be between 10 and 2000 characters.");
  }

  return errors;
};

module.exports = { validateLead, VALID_BUDGETS };