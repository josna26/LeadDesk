import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, Layers3, LockKeyhole, LoaderCircle } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/login.css";

function LoginPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!password.trim()) {
      toast.error("Please enter your admin password.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/login", { password });
      toast.success("Welcome back! Login successful.");
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <Link to="/" className="login-brand">
        <span className="brand-icon">
          <Layers3 size={21} />
        </span>
        <span>LeadDesk</span>
      </Link>

      <section className="login-card">
        <div className="login-icon">
          <LockKeyhole size={24} />
        </div>

        <span className="login-eyebrow">ADMINISTRATION</span>
        <h1>Welcome back.</h1>
        <p className="login-description">
          Sign in to access your enquiry management dashboard.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="password">Admin password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? (
              <>
                <LoaderCircle className="spin" size={18} />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <p className="login-footer">
          Protected admin access · LeadDesk
        </p>
      </section>

      <span className="login-copyright">
        © {new Date().getFullYear()} LeadDesk
      </span>
    </main>
  );
}

export default LoginPage;