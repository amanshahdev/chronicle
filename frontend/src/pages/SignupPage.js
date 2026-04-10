import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Field = ({ label, children }) => (
  <div
    style={{
      borderTop: "1px solid var(--rule)",
      paddingTop: 16,
      paddingBottom: 16,
    }}
  >
    <label className="label-caps" style={{ display: "block", marginBottom: 8 }}>
      {label}
    </label>
    {children}
  </div>
);

const bareInput = {
  width: "100%",
  border: "none",
  background: "transparent",
  fontFamily: "var(--font-body)",
  fontSize: "1rem",
  color: "var(--ink)",
  outline: "none",
};

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password needs 6+ characters.");
      return;
    }
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-grid"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        minHeight: "100vh",
        background: "var(--cream)",
      }}
    >
      {/* Left branding */}
      <div
        style={{
          background: "var(--ink)",
          color: "var(--cream)",
          display: "flex",
          flexDirection: "column",
          padding: "48px",
          position: "relative",
          overflow: "hidden",
        }}
        className="hide-mobile"
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 60,
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--terracotta)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.65rem",
              letterSpacing: "0.12em",
              color: "rgba(245,240,232,0.6)",
            }}
          >
            CHRONICLE
          </span>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              letterSpacing: "0.14em",
              color: "var(--terracotta)",
              marginBottom: 24,
            }}
          >
            New Account
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "clamp(2.5rem, 4.5vw, 5rem)",
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              color: "var(--cream)",
              marginBottom: 32,
            }}
          >
            Begin Your
            <br />
            <em style={{ color: "rgba(245,240,232,0.35)" }}>Chronicle</em>
          </h1>
          <div
            style={{
              borderTop: "1.5px solid rgba(245,240,232,0.15)",
              marginBottom: 28,
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              ["01", "AI-powered daily planning"],
              ["02", "Priority task management"],
              ["03", "Productivity analytics"],
              ["04", "Calendar & history tracking"],
            ].map(([n, t]) => (
              <div
                key={n}
                style={{ display: "flex", gap: 14, alignItems: "flex-start" }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.58rem",
                    color: "var(--terracotta)",
                    letterSpacing: "0.06em",
                    marginTop: 3,
                    flexShrink: 0,
                  }}
                >
                  {n}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "0.88rem",
                    color: "rgba(245,240,232,0.6)",
                    lineHeight: 1.5,
                  }}
                >
                  {t}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.55rem",
            color: "rgba(245,240,232,0.2)",
            letterSpacing: "0.06em",
          }}
        >
          FREE · NO CREDIT CARD · ALWAYS
        </div>

        <div
          style={{
            position: "absolute",
            right: -20,
            bottom: 40,
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: "18rem",
            lineHeight: 1,
            color: "rgba(245,240,232,0.03)",
            userSelect: "none",
            pointerEvents: "none",
          }}
        >
          02
        </div>
      </div>

      {/* Right form */}
      <motion.div
        className="auth-form-panel"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "clamp(32px, 6vw, 80px)",
          borderLeft: "2px solid var(--rule)",
        }}
      >
        <div style={{ maxWidth: 400 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 8,
            }}
          >
            <div
              style={{
                height: 1.5,
                width: 32,
                background: "var(--terracotta)",
              }}
            />
            <span className="label-caps" style={{ color: "var(--terracotta)" }}>
              Create Account
            </span>
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "2rem",
              marginBottom: 36,
              lineHeight: 1.1,
            }}
          >
            Start for free
          </h2>

          <form onSubmit={submit}>
            <Field label="Full Name">
              <input
                type="text"
                value={form.name}
                onChange={set("name")}
                placeholder="Alex Johnson"
                required
                style={bareInput}
              />
            </Field>
            <Field label="Email Address">
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
                required
                style={bareInput}
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={form.password}
                onChange={set("password")}
                placeholder="Min. 6 characters"
                required
                style={bareInput}
              />
            </Field>
            <div
              style={{
                borderTop: "1px solid var(--rule)",
                paddingTop: 16,
                paddingBottom: 16,
                borderBottom: "1.5px solid var(--ink)",
              }}
            >
              <label
                className="label-caps"
                style={{ display: "block", marginBottom: 8 }}
              >
                Confirm Password
              </label>
              <input
                type="password"
                value={form.confirm}
                onChange={set("confirm")}
                placeholder="Repeat password"
                required
                style={bareInput}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 24,
                width: "100%",
                background: loading ? "var(--rule-dark)" : "var(--terracotta)",
                color: "var(--cream)",
                border: `1.5px solid ${loading ? "var(--rule-dark)" : "var(--terracotta)"}`,
                padding: "14px 28px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "var(--shadow-sm)",
                transition: "all var(--t-fast)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {loading ? (
                <>
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      border: "2px solid rgba(245,240,232,0.3)",
                      borderTopColor: "var(--cream)",
                      borderRadius: "50%",
                    }}
                    className="anim-spin"
                  />
                  Creating account…
                </>
              ) : (
                "Create My Chronicle →"
              )}
            </button>
          </form>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: "1px solid var(--rule)",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.65rem",
                color: "var(--ink-muted)",
                letterSpacing: "0.04em",
              }}
            >
              Already have an account?{" "}
              <Link
                to="/login"
                style={{
                  color: "var(--terracotta)",
                  textDecoration: "none",
                  fontWeight: 600,
                  borderBottom: "1px solid var(--terracotta)",
                }}
              >
                Sign in →
              </Link>
            </p>
          </div>
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 768px) {
          .auth-grid {
            grid-template-columns: 1fr !important;
          }

          .auth-form-panel {
            border-left: none !important;
            padding: 24px 14px 28px !important;
            justify-content: flex-start !important;
          }
        }
      `}</style>
    </div>
  );
}
