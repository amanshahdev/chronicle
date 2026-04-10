import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  isSameDay,
} from "date-fns";
import { analyticsAPI } from "../utils/api";

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const PRIORITY_STROKE = {
  Urgent: "#C4533A",
  High: "#C48B2A",
  Medium: "#4A6070",
  Low: "#4A7B5E",
};

export default function CalendarPage() {
  const [current, setCurrent] = useState(new Date());
  const [byDate, setByDate] = useState({});
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await analyticsAPI.getCalendar(
        current.getFullYear(),
        current.getMonth(),
      );
      setByDate(r.data.data);
    } catch (error) {
      console.error("Failed to load calendar data:", error);
    } finally {
      setLoading(false);
    }
  }, [current]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load();
    }, 300); // Debounce rapid month changes

    return () => clearTimeout(timer);
  }, [load]);

  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const days = eachDayOfInterval({
    start: startOfWeek(monthStart),
    end: endOfWeek(monthEnd),
  });
  const totalThisMonth = Object.values(byDate).reduce(
    (s, a) => s + a.length,
    0,
  );

  const prev = () =>
    setCurrent((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const next = () =>
    setCurrent((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const selectedKey = selected ? format(selected, "yyyy-MM-dd") : null;
  const selectedTasks = selectedKey ? byDate[selectedKey] || [] : [];

  return (
    <div>
      {/* Header */}
      <div
        className="calendar-header"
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
            05 · Calendar
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "2.2rem",
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: "-0.02em",
            }}
          >
            {format(current, "MMMM yyyy").toUpperCase()}
          </h1>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              color: "var(--ink-muted)",
              marginTop: 6,
              letterSpacing: "0.06em",
            }}
          >
            {totalThisMonth} TASKS SCHEDULED THIS MONTH
          </div>
        </div>
        <div className="calendar-nav" style={{ display: "flex", gap: 0 }}>
          <button onClick={prev} style={{ ...navBtn }}>
            ← PREV
          </button>
          <button
            onClick={() => setCurrent(new Date())}
            style={{
              ...navBtn,
              borderLeft: "none",
              borderRight: "none",
              background: "var(--ink)",
              color: "var(--cream)",
            }}
          >
            TODAY
          </button>
          <button onClick={next} style={{ ...navBtn }}>
            NEXT →
          </button>
        </div>
      </div>

      <div
        className="calendar-layout"
        style={{
          display: "grid",
          gridTemplateColumns: selected ? "1fr 280px" : "1fr",
          gap: 0,
        }}
      >
        {/* Calendar grid */}
        <div className="calendar-main">
          <div className="calendar-grid-scroll" style={{ overflowX: "auto" }}>
            <div className="calendar-grid-inner" style={{ minWidth: 700 }}>
              {/* Weekday header */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  borderBottom: "1.5px solid var(--ink)",
                }}
              >
                {WEEKDAYS.map((d) => (
                  <div
                    key={d}
                    style={{
                      padding: "10px 8px",
                      textAlign: "center",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      letterSpacing: "0.1em",
                      color: "var(--ink-muted)",
                      borderRight: "1px solid var(--rule)",
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Days */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                }}
              >
                {days.map((day, idx) => {
                  const key = format(day, "yyyy-MM-dd");
                  const dayTasks = byDate[key] || [];
                  const inMonth = isSameMonth(day, current);
                  const todayDay = isToday(day);
                  const isSel = selected && isSameDay(day, selected);
                  const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                  const maxShow = 3;

                  return (
                    <div
                      key={key}
                      onClick={() => inMonth && setSelected(isSel ? null : day)}
                      style={{
                        minHeight: 110,
                        padding: "8px",
                        borderRight:
                          (idx + 1) % 7 !== 0
                            ? "1px solid var(--rule)"
                            : "none",
                        borderBottom: "1px solid var(--rule)",
                        cursor: inMonth ? "pointer" : "default",
                        opacity: inMonth ? 1 : 0.3,
                        background: isSel
                          ? "var(--cream-dark)"
                          : isWeekend && inMonth
                            ? "rgba(26,22,18,0.02)"
                            : "transparent",
                        transition: "background 0.15s",
                        position: "relative",
                      }}
                      onMouseEnter={(e) => {
                        if (inMonth && !isSel)
                          e.currentTarget.style.background =
                            "var(--cream-dark)";
                      }}
                      onMouseLeave={(e) => {
                        if (!isSel)
                          e.currentTarget.style.background =
                            isWeekend && inMonth
                              ? "rgba(26,22,18,0.02)"
                              : "transparent";
                      }}
                    >
                      {/* Day number */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: 6,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--font-display)",
                            fontWeight: todayDay ? 900 : 400,
                            fontSize: todayDay ? "1rem" : "0.9rem",
                            color: todayDay
                              ? "var(--terracotta)"
                              : isSel
                                ? "var(--ink)"
                                : inMonth
                                  ? "var(--ink)"
                                  : "var(--ink-ghost)",
                            lineHeight: 1,
                          }}
                        >
                          {format(day, "d")}
                        </span>
                        {todayDay && (
                          <div
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: "50%",
                              background: "var(--terracotta)",
                              marginTop: 2,
                            }}
                          />
                        )}
                      </div>

                      {/* Task indicators */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 2,
                        }}
                      >
                        {dayTasks.slice(0, maxShow).map((task, i) => {
                          const col =
                            PRIORITY_STROKE[task.priority] || "#4A6070";
                          return (
                            <div
                              key={i}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              <div
                                style={{
                                  width: 3,
                                  height: 3,
                                  borderRadius: "50%",
                                  background: col,
                                  flexShrink: 0,
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "var(--font-body)",
                                  fontSize: "0.65rem",
                                  color:
                                    task.status === "Completed"
                                      ? "var(--ink-ghost)"
                                      : "var(--ink-soft)",
                                  textDecoration:
                                    task.status === "Completed"
                                      ? "line-through"
                                      : "none",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  lineHeight: 1.2,
                                }}
                              >
                                {task.title}
                              </span>
                            </div>
                          );
                        })}
                        {dayTasks.length > maxShow && (
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.55rem",
                              color: "var(--ink-ghost)",
                              letterSpacing: "0.04em",
                            }}
                          >
                            +{dayTasks.length - maxShow} MORE
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Day detail panel */}
        <AnimatePresence>
          {selected && (
            <motion.div
              className="calendar-detail-panel"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              style={{
                borderLeft: "2px solid var(--ink)",
                paddingLeft: 24,
                position: "sticky",
                top: 100,
                alignSelf: "start",
              }}
            >
              {/* Day header */}
              <div
                style={{
                  paddingBottom: 14,
                  borderBottom: "1.5px solid var(--ink)",
                  marginBottom: 0,
                }}
              >
                <div className="label-caps" style={{ marginBottom: 4 }}>
                  {format(selected, "EEEE").toUpperCase()}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: "2rem",
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {format(selected, "d MMM")}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.58rem",
                    color: "var(--ink-muted)",
                    marginTop: 4,
                    letterSpacing: "0.06em",
                  }}
                >
                  {selectedTasks.length} TASK
                  {selectedTasks.length !== 1 ? "S" : ""}
                </div>
              </div>

              {selectedTasks.length === 0 ? (
                <div style={{ padding: "32px 0", textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1.6rem",
                      color: "var(--ink-ghost)",
                      fontStyle: "italic",
                      marginBottom: 6,
                    }}
                  >
                    Clear
                  </div>
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      color: "var(--ink-ghost)",
                      letterSpacing: "0.06em",
                    }}
                  >
                    NO TASKS SCHEDULED
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {selectedTasks.map((task, i) => {
                    const col = PRIORITY_STROKE[task.priority] || "#4A6070";
                    return (
                      <motion.div
                        key={task._id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        style={{
                          padding: "12px 0",
                          borderBottom: "1px solid var(--rule)",
                          borderLeft: `3px solid ${col}`,
                          paddingLeft: 12,
                          opacity: task.status === "Completed" ? 0.55 : 1,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "var(--font-display)",
                            fontWeight: 600,
                            fontSize: "0.9rem",
                            color: "var(--ink)",
                            textDecoration:
                              task.status === "Completed"
                                ? "line-through"
                                : "none",
                            marginBottom: 4,
                            lineHeight: 1.25,
                          }}
                        >
                          {task.title}
                        </div>
                        <div
                          style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
                        >
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.58rem",
                              color: col,
                              letterSpacing: "0.06em",
                            }}
                          >
                            {task.priority.toUpperCase()}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.58rem",
                              color: "var(--ink-muted)",
                              letterSpacing: "0.04em",
                            }}
                          >
                            {task.category}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.58rem",
                              color:
                                task.status === "Completed"
                                  ? "var(--sage)"
                                  : "var(--ink-ghost)",
                              letterSpacing: "0.04em",
                            }}
                          >
                            {task.status.toUpperCase()}
                          </span>
                        </div>
                        {task.estimatedTime && (
                          <div
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.55rem",
                              color: "var(--ink-ghost)",
                              marginTop: 4,
                              letterSpacing: "0.04em",
                            }}
                          >
                            ⏱ {task.estimatedTime}m
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Close */}
              <button
                onClick={() => setSelected(null)}
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 20, width: "100%" }}
              >
                Close
              </button>

              {/* Priority legend */}
              <div
                style={{
                  marginTop: 20,
                  paddingTop: 16,
                  borderTop: "1px solid var(--rule)",
                }}
              >
                <div className="label-caps" style={{ marginBottom: 8 }}>
                  Priority Key
                </div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 5 }}
                >
                  {Object.entries(PRIORITY_STROKE).map(([p, c]) => (
                    <div
                      key={p}
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <div
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          background: c,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.6rem",
                          color: "var(--ink-muted)",
                          letterSpacing: "0.05em",
                        }}
                      >
                        {p.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .calendar-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 12px;
          }

          .calendar-nav {
            width: 100%;
          }

          .calendar-nav button {
            flex: 1;
          }

          .calendar-layout {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 768px) {
          .calendar-grid-inner {
            min-width: 640px !important;
          }

          .calendar-detail-panel {
            position: static !important;
            top: auto !important;
            border-left: none !important;
            border-top: 2px solid var(--ink);
            padding-left: 0 !important;
            margin-top: 14px;
            padding-top: 12px;
          }
        }
      `}</style>
    </div>
  );
}

const navBtn = {
  background: "transparent",
  border: "1.5px solid var(--ink)",
  padding: "7px 16px",
  fontFamily: "var(--font-mono)",
  fontSize: "0.6rem",
  letterSpacing: "0.08em",
  cursor: "pointer",
  color: "var(--ink)",
  transition: "all 0.15s",
};
