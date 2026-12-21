import { toast } from "react-toastify";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axios";
import "../styles/enquiry.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  budget: "",
  message: "",
  website: "",
};

const budgetOptions = [
  "Below ₹25,000",
  "₹25,000 - ₹1,00,000",
  "₹1,00,000 - ₹5,00,000",
  "₹5,00,000 - ₹10,00,000",
  "Above ₹10,00,000",
];

function EnquiryPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const validate = () => {
    const nextErrors = {};

    if (form.name.trim().length < 2 || form.name.trim().length > 80) {
      nextErrors.name = "Name must contain 2–80 characters.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (
      form.company.trim().length < 2 ||
      form.company.trim().length > 100
    ) {
      nextErrors.company = "Company must contain 2–100 characters.";
    }

    if (!budgetOptions.includes(form.budget)) {
      nextErrors.budget = "Please select a budget.";
    }

    if (
      form.message.trim().length < 10 ||
      form.message.trim().length > 2000
    ) {
      nextErrors.message = "Message must contain 10–2000 characters.";
    }

    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);
    setFeedback(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/leads", form);

      toast.success(
        response.data.message || "Your enquiry was submitted successfully!"
      );

      setForm(initialForm);
      setErrors({});
    } catch (error) {
      const serverErrors = error.response?.data?.errors;

      if (Array.isArray(serverErrors)) {
        const mappedErrors = {};

        serverErrors.forEach((message) => {
          if (message.startsWith("Name")) mappedErrors.name = message;
          else if (message.includes("email")) mappedErrors.email = message;
          else if (message.includes("phone")) mappedErrors.phone = message;
          else if (message.includes("Company")) mappedErrors.company = message;
          else if (message.includes("budget")) mappedErrors.budget = message;
          else if (message.includes("Message")) mappedErrors.message = message;
        });

        setErrors(mappedErrors);
      }

      toast.error(
        error.response?.data?.message ||
        "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="enquiry-page">
      <Navbar />

      <main className="enquiry-layout">
        <section className="hero-section">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            LET'S BUILD SOMETHING
          </span>

          <h1>
            Great ideas
            <br />
            deserve <span>great execution.</span>
          </h1>

          <p className="hero-description">
            Tell us what you're planning. Share your vision with us,
            and let's explore how we can bring it to life.
          </p>

          <div className="trust-note">
            <ShieldCheck size={19} />
            Your information is handled securely.
          </div>

          <div className="hero-decoration">
            <div className="decoration-circle circle-one" />
            <div className="decoration-circle circle-two" />
            <div className="decoration-grid" />
          </div>
        </section>

        <section className="form-section" id="enquiry">
          <div className="form-heading">
            <span className="form-step">01 / START A CONVERSATION</span>
            <h2>Tell us about your project.</h2>
            <p>Fill in the details below and we'll take it from there.</p>
          </div>

          {feedback && (
            <div className={`feedback ${feedback.type}`} role="status">
              {feedback.type === "success" && <CheckCircle2 size={19} />}
              <span>{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="field-group">
                <label htmlFor="name">Full name *</label>
                <input
                  id="name"
                  name="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={80}
                  required
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="field-group">
                <label htmlFor="email">Email address *</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={254}
                  required
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="field-group">
                <label htmlFor="phone">Phone number *</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={10}
                  required
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="field-group">
                <label htmlFor="company">Company name *</label>
                <input
                  id="company"
                  name="company"
                  placeholder="Your company"
                  value={form.company}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
                {errors.company && <span className="field-error">{errors.company}</span>}
              </div>

              <div className="field-group full-width">
                <label htmlFor="budget">Project budget *</label>
                <select
                  id="budget"
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select your estimated budget</option>
                  {budgetOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.budget && <span className="field-error">{errors.budget}</span>}
              </div>

              <div className="field-group full-width">
                <label htmlFor="message">Tell us about your project *</label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="What are you looking to build? Tell us a little about your goals..."
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  maxLength={2000}
                  required
                />
                <div className="message-footer">
                  {errors.message ? (
                    <span className="field-error">{errors.message}</span>
                  ) : (
                    <span>Minimum 10 characters</span>
                  )}
                  <span>{form.message.length}/2000</span>
                </div>
              </div>
            </div>

            <div className="honeypot" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                tabIndex="-1"
                autoComplete="off"
                value={form.website}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="submit-button"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle className="spin" size={19} />
                  Submitting...
                </>
              ) : (
                <>
                  Submit enquiry
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <p className="form-disclaimer">
              By submitting this form, you agree to be contacted regarding your enquiry.
            </p>
          </form>
        </section>
      </main>

      <footer className="page-footer">
        <span>© {new Date().getFullYear()} LeadDesk</span>
        <span>Every great project starts with a conversation.</span>
      </footer>
    </div>
  );
}

export default EnquiryPage;