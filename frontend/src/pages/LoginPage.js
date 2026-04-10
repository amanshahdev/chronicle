/**
 * LoginPage.js — Editorial broadsheet aesthetic
 * Left: giant display type / editorial illustration
 * Right: clean login form with ruled lines
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();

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
      {/* ── LEFT: Editorial ─────────────────────────────────────── */}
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
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 60,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.58rem",
              color: "rgba(245,240,232,0.3)",
              letterSpacing: "0.08em",
            }}
          >
            EST. {now.getFullYear()}
          </span>
        </div>

        {/* Big editorial type */}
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
              textTransform: "uppercase",
            }}
          >
            The Intelligent Daily Ledger
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(3rem, 5vw, 5.5rem)",
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              color: "var(--cream)",
              marginBottom: 32,
            }}
          >
            Your Work.
            <br />
            <em style={{ color: "rgba(245,240,232,0.4)" }}>Your Time.</em>
            <br />
            Your Plan.
          </h1>

          {/* Rule */}
          <div
            style={{
              borderTop: "1.5px solid rgba(245,240,232,0.15)",
              marginBottom: 28,
            }}
          />

          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "0.9rem",
              color: "rgba(245,240,232,0.55)",
              lineHeight: 1.75,
              maxWidth: 400,
            }}
          >
            Chronicle is a precision productivity system that combines editorial
            clarity with AI-powered planning — designed for people who take
            their time seriously.
          </p>

          {/* Decorative columns */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 20,
              marginTop: 48,
            }}
          >
            {[
              { n: "AI", label: "Smart Planner" },
              { n: "∞", label: "Task System" },
              { n: "◎", label: "Analytics" },
            ].map((item) => (
              <div
                key={item.n}
                style={{
                  borderTop: "1px solid rgba(245,240,232,0.12)",
                  paddingTop: 14,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: "1.4rem",
                    color: "rgba(245,240,232,0.8)",
                  }}
                >
                  {item.n}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.58rem",
                    color: "rgba(245,240,232,0.35)",
                    letterSpacing: "0.08em",
                    marginTop: 4,
                  }}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.55rem",
            color: "rgba(245,240,232,0.2)",
            letterSpacing: "0.06em",
          }}
        >
          FREE TO USE · NO CREDIT CARD REQUIRED
        </div>

        {/* Decorative background number */}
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
          01
        </div>
      </div>

      {/* ── RIGHT: Form ─────────────────────────────────────────── */}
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
          background: "var(--cream)",
          borderLeft: "2px solid var(--rule)",
        }}
      >
        {/* Mobile logo */}
        <div
          style={{
            display: "none",
            alignItems: "center",
            gap: 8,
            marginBottom: 40,
          }}
          className="show-mobile"
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--terracotta)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "1.2rem",
            }}
          >
            Chronicle
          </span>
        </div>

        <div style={{ maxWidth: 400 }}>
          {/* Section header */}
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
              Sign In
            </span>
          </div>

          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "2rem",
              marginBottom: 8,
              lineHeight: 1.1,
            }}
          >
            Welcome back
          </h2>
          <p
            style={{
              color: "var(--ink-muted)",
              fontSize: "0.875rem",
              marginBottom: 36,
              lineHeight: 1.6,
            }}
          >
            Sign in to access your Chronicle workspace.
          </p>

          <form
            onSubmit={submit}
            style={{ display: "flex", flexDirection: "column", gap: 0 }}
          >
            {/* Email field */}
            <div
              style={{
                borderTop: "1.5px solid var(--rule)",
                paddingTop: 16,
                paddingBottom: 16,
                borderBottom: "1px solid var(--rule)",
              }}
            >
              <label
                className="label-caps"
                style={{ display: "block", marginBottom: 8 }}
              >
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
                required
                style={{
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  fontFamily: "var(--font-body)",
                  fontSize: "1rem",
                  color: "var(--ink)",
                  outline: "none",
                }}
              />
            </div>

            {/* Password field */}
            <div
              style={{
                paddingTop: 16,
                paddingBottom: 16,
                borderBottom: "1.5px solid var(--ink)",
                position: "relative",
              }}
            >
              <label
                className="label-caps"
                style={{ display: "block", marginBottom: 8 }}
              >
                Password
              </label>
              <input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={set("password")}
                placeholder="Your password"
                required
                style={{
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  fontFamily: "var(--font-body)",
                  fontSize: "1rem",
                  color: "var(--ink)",
                  outline: "none",
                  paddingRight: 60,
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: 18,
                  background: "none",
                  border: "1px solid var(--rule)",
                  padding: "2px 8px",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.58rem",
                  cursor: "pointer",
                  color: "var(--ink-muted)",
                  letterSpacing: "0.06em",
                }}
              >
                {showPass ? "HIDE" : "SHOW"}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 24,
                background: loading ? "var(--rule-dark)" : "var(--ink)",
                color: "var(--cream)",
                border: "1.5px solid var(--ink)",
                padding: "14px 28px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "var(--shadow-sm)",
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
                  Authenticating…
                </>
              ) : (
                "Sign In →"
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
              No account yet?{" "}
              <Link
                to="/signup"
                style={{
                  color: "var(--terracotta)",
                  textDecoration: "none",
                  fontWeight: 600,
                  borderBottom: "1px solid var(--terracotta)",
                }}
              >
                Create one free →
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
