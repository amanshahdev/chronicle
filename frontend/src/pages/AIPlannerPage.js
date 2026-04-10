import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { aiAPI } from "../utils/api";
import toast from "react-hot-toast";
import { format } from "date-fns";

const TYPE_MARKS = {
  task: "◈",
  break: "○",
  meal: "◉",
  exercise: "△",
  review: "◇",
  focus: "◆",
};
const TYPE_LABEL_COLOR = {
  task: "var(--ink)",
  break: "var(--sage)",
  meal: "var(--amber)",
  exercise: "var(--terracotta)",
  review: "#5A4A8B",
  focus: "#3A6090",
};

const PlanItem = ({ item, onToggle }) => {
  const mark = TYPE_MARKS[item.type] || "◈";
  const col = TYPE_LABEL_COLOR[item.type] || "var(--ink)";

  return (
    <div
      className="plan-item-row"
      style={{
        display: "grid",
        gridTemplateColumns: "48px 16px 1fr auto auto",
        gap: "0 12px",
        padding: "11px 0",
        borderBottom: "1px solid var(--rule)",
        alignItems: "center",
        opacity: item.completed ? 0.5 : 1,
        transition: "opacity 0.2s",
      }}
    >
      {/* Time */}
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.78rem",
          color: "var(--ink-muted)",
          letterSpacing: "0.04em",
          textAlign: "right",
        }}
      >
        {item.time}
      </span>

      {/* Type mark */}
      <span style={{ color: col, fontSize: "0.86rem", textAlign: "center" }}>
        {mark}
      </span>

      {/* Title */}
      <div>
        <div
          style={{
            fontFamily:
              item.type === "task" ? "var(--font-display)" : "var(--font-body)",
            fontWeight: item.type === "task" ? 600 : 400,
            fontSize: item.type === "task" ? "1.06rem" : "0.98rem",
            color: item.completed ? "var(--ink-muted)" : "var(--ink)",
            textDecoration: item.completed ? "line-through" : "none",
            lineHeight: 1.3,
          }}
        >
          {item.taskTitle}
        </div>
        {item.notes && (
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.67rem",
              color: "var(--ink-ghost)",
              marginTop: 3,
              letterSpacing: "0.04em",
            }}
          >
            {item.notes}
          </div>
        )}
      </div>

      {/* Duration */}
      <span
        className="plan-item-duration"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.69rem",
          color: "var(--ink-ghost)",
          whiteSpace: "nowrap",
        }}
      >
        {item.duration}m
      </span>

      {/* Toggle */}
      <button
        onClick={() => onToggle(item._id)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: item.completed ? "var(--sage)" : "var(--rule-dark)",
          display: "flex",
          alignItems: "center",
          padding: 2,
        }}
      >
        {item.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
      </button>
    </div>
  );
};

export default function AIPlannerPage() {
  const [plan, setPlan] = useState(null);
  const [planType, setPlanType] = useState("daily");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [aiUsed, setAiUsed] = useState(false);
  const [rating, setRating] = useState(0);
  const [loadingArchiveId, setLoadingArchiveId] = useState(null);

  useEffect(() => {
    loadLatest();
    loadHistory();
  }, []);

  const loadLatest = async () => {
    try {
      const r = await aiAPI.getLatest();
      if (r.data.plan) setPlan(r.data.plan);
    } catch {}
  };

  const loadHistory = async () => {
    try {
      const r = await aiAPI.getPlans({ limit: 6 });
      setHistory(r.data.plans);
    } catch {}
  };

  const generate = async () => {
    setLoading(true);
    try {
      const r = await aiAPI.generatePlan({
        planType,
        date: new Date().toISOString(),
      });
      setPlan(r.data.plan);
      setAiUsed(r.data.aiEnabled);
      setRating(0);
      toast.success("Plan generated.");
      loadHistory();
    } catch (e) {
      toast.error(e.response?.data?.message || "Generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = async (itemId) => {
    if (!plan) return;
    try {
      const r = await aiAPI.toggleItem(plan._id, itemId);
      setPlan(r.data.plan);
    } catch {}
  };

  const submitRating = async (stars) => {
    setRating(stars);
    try {
      await aiAPI.feedback(plan._id, { rating: stars });
      toast.success("Feedback saved.");
    } catch {}
  };

  const done = plan?.schedule?.filter((i) => i.completed).length || 0;
  const total = plan?.schedule?.length || 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div
      className="planner-layout"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 300px",
        gap: 0,
        minHeight: "60vh",
      }}
    >
      {/* ── Main schedule column ────────────────────────────────── */}
      <div className="planner-main" style={{ borderRight: "1.5px solid var(--rule)", paddingRight: 32 }}>
        {/* Header */}
        <div
          className="planner-header"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            paddingBottom: 16,
            borderBottom: "2px solid var(--ink)",
            marginBottom: 0,
          }}
        >
          <div>
            <div
              className="label-caps"
              style={{ color: "var(--terracotta)", marginBottom: 4 }}
            >
              03 · AI Planner
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "2.5rem",
                fontWeight: 900,
                lineHeight: 1,
                letterSpacing: "-0.02em",
              }}
            >
              Daily Schedule
            </h1>
            {plan && (
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.69rem",
                  color: "var(--ink-muted)",
                  marginTop: 6,
                  letterSpacing: "0.06em",
                }}
              >
                {format(new Date(plan.planDate), "d MMM yyyy").toUpperCase()} ·{" "}
                {total} BLOCKS · {pct}% DONE
              </div>
            )}
          </div>

          <div className="planner-header-actions" style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {/* Plan type toggle */}
            <div
              style={{
                border: "1.5px solid var(--rule-dark)",
                display: "flex",
              }}
            >
              {["daily", "weekly"].map((t) => (
                <button
                  key={t}
                  onClick={() => setPlanType(t)}
                  style={{
                    padding: "7px 16px",
                    background: planType === t ? "var(--ink)" : "transparent",
                    color: planType === t ? "var(--cream)" : "var(--ink-muted)",
                    border: "none",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.71rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                    transition: "all var(--t-fast)",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              className="btn btn-primary btn-sm"
              onClick={generate}
              disabled={loading}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              {loading ? (
                <>
                  <div
                    style={{
                      width: 11,
                      height: 11,
                      border: "1.5px solid rgba(245,240,232,0.3)",
                      borderTopColor: "var(--cream)",
                      borderRadius: "50%",
                    }}
                    className="anim-spin"
                  />{" "}
                  Generating…
                </>
              ) : (
                <>
                  <RefreshCw size={12} />{" "}
                  {plan ? "Regenerate" : "Generate Plan"}
                </>
              )}
            </button>
          </div>
        </div>

        {!plan ? (
          <div style={{ paddingTop: 60, textAlign: "center" }}>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "4.6rem",
                lineHeight: 1,
                color: "var(--ink-ghost)",
                opacity: 0.25,
                marginBottom: 20,
              }}
            >
              AI
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "1.75rem",
                marginBottom: 10,
                color: "var(--ink)",
              }}
            >
              No schedule yet
            </h2>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "1rem",
                color: "var(--ink-muted)",
                lineHeight: 1.7,
                maxWidth: 400,
                margin: "0 auto 24px",
              }}
            >
              Generate a personalized time-blocked schedule based on your tasks,
              priorities, and work hours.
            </p>
            <button
              className="btn btn-primary"
              onClick={generate}
              disabled={loading}
            >
              {loading ? "Generating…" : "→ Generate My Plan"}
            </button>
            <div
              style={{
                marginTop: 16,
                fontFamily: "var(--font-mono)",
                fontSize: "0.67rem",
                color: "var(--ink-ghost)",
                letterSpacing: "0.08em",
              }}
            >
              {aiUsed ? "POWERED BY MISTRAL-7B" : "SMART LOCAL ALGORITHM"}
            </div>
          </div>
        ) : (
          <>
            {/* Plan summary bar */}
            <div
              style={{
                padding: "14px 0",
                borderBottom: "1.5px solid var(--rule)",
                display: "flex",
                gap: 28,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <div>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: "2.3rem",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {pct}%
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.69rem",
                    color: "var(--ink-muted)",
                    marginLeft: 6,
                    letterSpacing: "0.06em",
                  }}
                >
                  COMPLETED
                </span>
              </div>
              <div>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: "1.6rem",
                  }}
                >
                  {done}/{total}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.69rem",
                    color: "var(--ink-muted)",
                    marginLeft: 6,
                    letterSpacing: "0.06em",
                  }}
                >
                  BLOCKS
                </span>
              </div>
              <div>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: "1.6rem",
                  }}
                >
                  {plan.estimatedProductivityScore}%
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.69rem",
                    color: "var(--ink-muted)",
                    marginLeft: 6,
                    letterSpacing: "0.06em",
                  }}
                >
                  EST. SCORE
                </span>
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.67rem",
                  color: "var(--ink-ghost)",
                  letterSpacing: "0.06em",
                  marginLeft: "auto",
                }}
              >
                {aiUsed || plan.model?.includes("mistral")
                  ? "🤖 MISTRAL-7B"
                  : "⚡ SMART AI"}
              </div>
            </div>

            {/* Progress bar */}
            <div
              style={{ height: 3, background: "var(--rule)", marginBottom: 0 }}
            >
              <motion.div
                animate={{ width: `${pct}%` }}
                style={{
                  height: "100%",
                  background: "var(--terracotta)",
                  transition: "width 0.6s",
                }}
              />
            </div>

            {/* Legend */}
            <div
              style={{
                display: "flex",
                gap: 20,
                padding: "10px 0",
                borderBottom: "1.5px solid var(--rule)",
                flexWrap: "wrap",
              }}
            >
              {Object.entries(TYPE_MARKS).map(([type, mark]) => (
                <div
                  key={type}
                  style={{ display: "flex", gap: 5, alignItems: "center" }}
                >
                  <span
                    style={{
                      color: TYPE_LABEL_COLOR[type],
                      fontSize: "0.81rem",
                    }}
                  >
                    {mark}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.67rem",
                      color: "var(--ink-ghost)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                    }}
                  >
                    {type}
                  </span>
                </div>
              ))}
            </div>

            {/* Schedule */}
            <div>
              {plan.schedule?.map((item, i) => (
                <motion.div
                  key={item._id || i}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <PlanItem item={item} onToggle={toggle} />
                </motion.div>
              ))}
            </div>

            {/* Rating */}
            <div
              style={{
                marginTop: 24,
                paddingTop: 16,
                borderTop: "1.5px solid var(--rule)",
                display: "flex",
                alignItems: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <span className="label-caps">Rate this plan</span>
              <div style={{ display: "flex", gap: 4 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    onClick={() => submitRating(s)}
                    style={{
                      background: "none",
                      border: "1px solid",
                      borderColor:
                        s <= (rating || plan.feedback?.rating || 0)
                          ? "var(--amber)"
                          : "var(--rule)",
                      color:
                        s <= (rating || plan.feedback?.rating || 0)
                          ? "var(--amber)"
                          : "var(--ink-ghost)",
                      width: 28,
                      height: 28,
                      cursor: "pointer",
                      fontSize: "0.75rem",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 600,
                      transition: "all var(--t-fast)",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Right sidebar: tips + history ──────────────────────── */}
      <div
        className="planner-sidebar"
        style={{
          paddingLeft: 28,
          display: "flex",
          flexDirection: "column",
          gap: 0,
        }}
      >
        <div
          style={{ paddingBottom: 16, borderBottom: "2px solid var(--ink)" }}
        >
          <div
            className="label-caps"
            style={{ color: "var(--terracotta)", marginBottom: 8 }}
          >
            AI Insights
          </div>
        </div>

        {plan?.productivityTips?.length > 0 && (
          <div style={{ paddingTop: 16 }}>
            <div className="label-caps" style={{ marginBottom: 12 }}>
              Tips
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {plan.productivityTips.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    display: "flex",
                    gap: 10,
                    paddingBottom: 12,
                    borderBottom: "1px solid var(--rule)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.69rem",
                      color: "var(--terracotta)",
                      flexShrink: 0,
                      marginTop: 2,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "0.92rem",
                      color: "var(--ink-soft)",
                      lineHeight: 1.65,
                      margin: 0,
                    }}
                  >
                    {tip}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {plan?.focusAreas?.length > 0 && (
          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: "1.5px solid var(--rule)",
            }}
          >
            <div className="label-caps" style={{ marginBottom: 10 }}>
              Focus Areas
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {plan.focusAreas.map((a, i) => (
                <div
                  key={i}
                  style={{
                    padding: "8px 12px",
                    background: "var(--cream-dark)",
                    border: "1px solid var(--rule)",
                    fontFamily: "var(--font-body)",
                    fontSize: "0.9rem",
                    color: "var(--ink-soft)",
                  }}
                >
                  {a}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Plan history */}
        {history.length > 0 && (
          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: "1.5px solid var(--rule)",
            }}
          >
            <div className="label-caps" style={{ marginBottom: 10 }}>
              Plan Archive
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {history.slice(0, 5).map((h) => (
                <button
                  key={h._id}
                  onClick={async () => {
                    if (loadingArchiveId || h._id === plan?._id) return; // Prevent concurrent requests
                    setLoadingArchiveId(h._id);
                    try {
                      const r = await aiAPI.getPlan(h._id);
                      setPlan(r.data.plan);
                    } catch (error) {
                      console.error("Failed to load plan:", error);
                    } finally {
                      setLoadingArchiveId(null);
                    }
                  }}
                  disabled={loadingArchiveId === h._id}
                  style={{
                    background:
                      h._id === plan?._id ? "var(--cream-dark)" : "none",
                    border: "none",
                    borderBottom: "1px solid var(--rule)",
                    padding: "10px 0",
                    cursor: loadingArchiveId === h._id ? "wait" : "pointer",
                    textAlign: "left",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "background var(--t-fast)",
                    opacity: loadingArchiveId === h._id ? 0.6 : 1,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--cream-dark)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background =
                      h._id === plan?._id ? "var(--cream-dark)" : "none")
                  }
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.75rem",
                        color: "var(--ink)",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {format(new Date(h.planDate), "d MMM").toUpperCase()}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.67rem",
                        color: "var(--ink-ghost)",
                        letterSpacing: "0.04em",
                        marginTop: 2,
                      }}
                    >
                      {h.planType.toUpperCase()} · {h.completionRate}% done
                    </div>
                  </div>
                  {h._id === plan?._id && (
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.63rem",
                        color: "var(--terracotta)",
                        letterSpacing: "0.06em",
                      }}
                    >
                      CURRENT
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .planner-layout {
            grid-template-columns: 1fr !important;
          }

          .planner-main {
            border-right: none !important;
            padding-right: 0 !important;
          }

          .planner-sidebar {
            padding-left: 0 !important;
            margin-top: 18px;
            border-top: 1px solid var(--rule);
            padding-top: 12px;
          }
        }

        @media (max-width: 768px) {
          .planner-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 10px;
          }

          .planner-header-actions {
            width: 100%;
            flex-wrap: wrap;
          }

          .planner-header-actions > div {
            width: 100%;
          }

          .planner-header-actions > div > button {
            flex: 1;
          }

          .plan-item-row {
            grid-template-columns: 42px 14px 1fr auto !important;
            gap: 0 8px !important;
          }

          .plan-item-duration {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
