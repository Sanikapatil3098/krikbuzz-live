
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Activity,
  LockKeyhole,
  Mail,
  User,
  ArrowRight
} from "lucide-react";

import useAuth from "../hooks/useAuth";

export default function Auth({ mode = "login" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, signup } = useAuth();

  const isSignup = mode === "signup";

  // Restore the originally requested protected page.
  const from = location.state?.from;

  const redirectTo =
    from?.pathname &&
    from.pathname !== "/login" &&
    from.pathname !== "/signup"
      ? `${from.pathname}${from.search || ""}${from.hash || ""}`
      : "/";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        await signup({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password
        });
      } else {
        await login({
          email: form.email.trim(),
          password: form.password
        });
      }

      // AuthContext handles token and user persistence.
      // Signup goes to Home; Login returns to requested page.
      navigate(isSignup ? "/" : redirectTo, {
        replace: true
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#080d18",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "Inter, sans-serif"
    },
    card: {
      width: "100%",
      maxWidth: "430px",
      padding: "36px",
      border: "1px solid #263247",
      borderRadius: "18px",
      background: "#101a2a",
      boxShadow: "0 20px 60px #00000055"
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      color: "#a5f34c",
      fontSize: "22px",
      fontWeight: "800",
      marginBottom: "28px"
    },
    heading: {
      fontSize: "29px",
      margin: "0 0 10px"
    },
    description: {
      color: "#9aa8bb",
      marginBottom: "28px",
      lineHeight: "1.6"
    },
    field: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      background: "#0b1321",
      border: "1px solid #344258",
      borderRadius: "9px",
      padding: "0 14px",
      marginBottom: "16px",
      color: "#a5f34c"
    },
    input: {
      width: "100%",
      padding: "15px 0",
      background: "transparent",
      border: "none",
      outline: "none",
      color: "#ffffff",
      fontSize: "14px"
    },
    submit: {
      width: "100%",
      padding: "15px",
      marginTop: "10px",
      background: "#a5f34c",
      color: "#101a2a",
      border: "none",
      borderRadius: "9px",
      fontWeight: "800",
      fontSize: "15px",
      cursor: "pointer"
    },
    link: {
      color: "#a5f34c",
      cursor: "pointer",
      background: "none",
      border: "none",
      fontWeight: "700"
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <div style={styles.logo}>
          <Activity size={27} />
          <span>KRiKBUZZ</span>
        </div>

        <h1 style={styles.heading}>
          {isSignup ? "Join the Fan Zone" : "Welcome Back!"}
        </h1>

        <p style={styles.description}>
          {isSignup
            ? "Create your account and experience every moment of cricket."
            : "Sign in to continue your cricket experience."}
        </p>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <label style={styles.field}>
              <User size={18} />

              <input
                style={styles.input}
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>
          )}

          <label style={styles.field}>
            <Mail size={18} />

            <input
              style={styles.input}
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label style={styles.field}>
            <LockKeyhole size={18} />

            <input
              style={styles.input}
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </label>

          {error && (
            <p
              role="alert"
              style={{
                color: "#ff7777",
                fontSize: "14px"
              }}
            >
              {error}
            </p>
          )}

          <button
            style={{
              ...styles.submit,
              opacity: loading ? 0.7 : 1
            }}
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isSignup
                ? "Create Account"
                : "Sign In"}

            {!loading && (
              <ArrowRight
                size={17}
                style={{
                  marginLeft: "8px",
                  verticalAlign: "middle"
                }}
              />
            )}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            color: "#9aa8bb",
            marginTop: "25px"
          }}
        >
          {isSignup
            ? "Already have an account?"
            : "New to Krikbuzz?"}{" "}

          <button
            type="button"
            style={styles.link}
            onClick={() =>
              navigate(isSignup ? "/login" : "/signup")
            }
          >
            {isSignup ? "Sign In" : "Create Account"}
          </button>
        </p>

        <p
          style={{
            textAlign: "center",
            marginTop: "20px"
          }}
        >
          <button
            type="button"
            style={{
              ...styles.link,
              color: "#ffffff"
            }}
            onClick={() => navigate("/")}
          >
            Back to Home
          </button>
        </p>
      </section>
    </main>
  );
}
