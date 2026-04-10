/**
 * AppShell.js
 * STRUCTURE: Three-row layout
 *   Row 1 (fixed): Brand mark + user info + date — the "masthead"
 *   Row 2 (fixed): Horizontal navigation tabs + quick actions
 *   Row 3 (scroll): Page content with vertical ruled panels
 */

import React, { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import TaskDrawer from "../tasks/TaskDrawer";

const NAV = [
  { path: "/dashboard", label: "Overview", code: "01" },
  { path: "/tasks", label: "Tasks", code: "02" },
  { path: "/ai-planner", label: "Planner", code: "03" },
  { path: "/analytics", label: "Analytics", code: "04" },
  { path: "/calendar", label: "Calendar", code: "05" },
  { path: "/history", label: "Archive", code: "06" },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const now = new Date();
  const dateStr = now
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();
  const timeStr = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const currentNav = NAV.find((n) => location.pathname.startsWith(n.path));

  return (
    <div
      className="app-shell"
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "var(--cream)",
      }}
    >
      <header
        className="app-shell-header"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "var(--ink)",
          color: "var(--cream)",
          borderBottom: "2px solid var(--ink)",
          display: "flex",
          alignItems: "stretch",
          height: 52,
        }}
      >
        <div
          className="app-shell-brand"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 24px",
            borderRight: "1.5px solid rgba(245,240,232,0.12)",
            minWidth: 170,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              background: "var(--terracotta)",
              borderRadius: "50%",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "1.05rem",
              letterSpacing: "-0.01em",
              color: "var(--cream)",
            }}
          >
            Chronicle
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            borderRight: "1.5px solid rgba(245,240,232,0.12)",
            gap: 12,
          }}
          className="hide-mobile"
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.62rem",
              color: "rgba(245,240,232,0.5)",
              letterSpacing: "0.1em",
            }}
          >
            {dateStr}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.62rem",
              color: "rgba(245,240,232,0.3)",
            }}
          >
            {timeStr}
          </span>
        </div>

        {currentNav && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "0 20px",
              gap: 8,
            }}
            className="hide-mobile"
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6rem",
                color: "rgba(245,240,232,0.35)",
                letterSpacing: "0.1em",
              }}
            >
              {currentNav.code}
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.65rem",
                color: "rgba(245,240,232,0.6)",
                letterSpacing: "0.05em",
              }}
            >
              / {currentNav.label.toUpperCase()}
            </span>
          </div>
        )}

        <div style={{ flex: 1 }} />

        {user?.streak?.current > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "0 18px",
              borderLeft: "1.5px solid rgba(245,240,232,0.12)",
            }}
            className="hide-mobile"
          >
            <span style={{ fontSize: "0.7rem" }}>🔥</span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.62rem",
                color: "#C48B2A",
                letterSpacing: "0.05em",
              }}
            >
              {user.streak.current}d
            </span>
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 20px",
            borderLeft: "1.5px solid rgba(245,240,232,0.12)",
          }}
        >
          <img
            src={
              user?.avatar ||
              `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}&backgroundColor=C4533A&textColor=F5F0E8`
            }
            alt=""
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              border: "1px solid rgba(245,240,232,0.2)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.62rem",
              color: "rgba(245,240,232,0.65)",
              letterSpacing: "0.03em",
            }}
            className="hide-mobile"
          >
            {user?.name?.split(" ")[0]?.toUpperCase()}
          </span>
        </div>

        <button
          onClick={() => setDrawerOpen(true)}
          className="app-shell-new-btn"
          style={{
            background: "var(--terracotta)",
            border: "none",
            borderLeft: "1.5px solid rgba(245,240,232,0.12)",
            color: "var(--cream)",
            padding: "0 22px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.65rem",
            fontWeight: 500,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
            transition: "background var(--t-fast)",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#A8422B")}
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "var(--terracotta)")
          }
        >
          <span className="hide-mobile">+ New</span>
          <span className="show-mobile">+</span>
        </button>

        <button
          onClick={logout}
          style={{
            background: "none",
            border: "none",
            borderLeft: "1.5px solid rgba(245,240,232,0.12)",
            color: "rgba(245,240,232,0.35)",
            padding: "0 18px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.6rem",
            cursor: "pointer",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            transition: "color var(--t-fast)",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "rgba(245,240,232,0.8)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "rgba(245,240,232,0.35)")
          }
          className="hide-mobile"
        >
          Exit
        </button>

        <button
          onClick={() => setMobileNavOpen((v) => !v)}
          className="show-mobile"
          style={{
            background: "none",
            border: "none",
            borderLeft: "1.5px solid rgba(245,240,232,0.12)",
            color: "var(--cream)",
            padding: "0 18px",
            cursor: "pointer",
            fontSize: "1.1rem",
          }}
        >
          ☰
        </button>
      </header>

      <nav
        style={{
          position: "fixed",
          top: 52,
          left: 0,
          right: 0,
          zIndex: 99,
          background: "var(--cream-dark)",
          borderBottom: "1.5px solid var(--rule-dark)",
          display: "flex",
          alignItems: "stretch",
          height: 44,
          overflowX: "auto",
        }}
        className="hide-mobile"
      >
        {NAV.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              style={{
                textDecoration: "none",
                display: "flex",
                alignItems: "stretch",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 22px",
                  borderRight: "1.5px solid var(--rule)",
                  background: active ? "var(--cream)" : "transparent",
                  borderBottom: active
                    ? "2px solid var(--terracotta)"
                    : "2px solid transparent",
                  cursor: "pointer",
                  transition: "all var(--t-fast)",
                  position: "relative",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.58rem",
                    color: active ? "var(--terracotta)" : "var(--ink-ghost)",
                    letterSpacing: "0.05em",
                  }}
                >
                  {item.code}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.68rem",
                    fontWeight: active ? 600 : 400,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: active ? "var(--ink)" : "var(--ink-muted)",
                  }}
                >
                  {item.label}
                </span>
              </div>
            </NavLink>
          );
        })}

        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.58rem",
              color: "var(--ink-ghost)",
              letterSpacing: "0.06em",
            }}
          >
            SCORE
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              fontWeight: 600,
              color: "var(--ink)",
              background: "var(--cream)",
              border: "1px solid var(--rule-dark)",
              padding: "2px 8px",
            }}
          >
            {user?.productivityScore ?? 0}%
          </span>
        </div>
      </nav>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: "fixed",
              top: 52,
              left: 0,
              right: 0,
              zIndex: 98,
              background: "var(--ink)",
              borderBottom: "2px solid var(--rule-dark)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {NAV.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileNavOpen(false)}
                style={{ textDecoration: "none" }}
              >
                <div
                  style={{
                    padding: "14px 24px",
                    borderBottom: "1px solid rgba(245,240,232,0.08)",
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      color: "var(--terracotta)",
                    }}
                  >
                    {item.code}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.75rem",
                      color: "var(--cream)",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    {item.label}
                  </span>
                </div>
              </NavLink>
            ))}
            <button
              onClick={logout}
              style={{
                background: "none",
                border: "none",
                padding: "14px 24px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                color: "rgba(245,240,232,0.4)",
                cursor: "pointer",
                textAlign: "left",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Sign Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main
        className="app-shell-main"
        style={{
          flex: 1,
          marginTop: 96,
          padding: "32px 28px",
          maxWidth: 1440,
          width: "100%",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </motion.div>
      </main>

      <TaskDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <style>{`
        @media (max-width: 900px) {
          .app-shell-main {
            padding: 20px 14px !important;
          }
        }

        @media (max-width: 768px) {
          .app-shell-header {
            height: 56px !important;
          }

          .app-shell-brand {
            min-width: 0 !important;
            padding: 0 12px !important;
            gap: 8px !important;
            border-right: none !important;
          }

          .app-shell-new-btn {
            padding: 0 14px !important;
          }

          .app-shell-main {
            margin-top: 56px !important;
            padding: 14px 10px 20px !important;
          }
        }
      `}</style>
    </div>
  );
}
