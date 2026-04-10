/**
 * DashboardPage.js
 * Layout: Newspaper front page — masthead strip, then 3-column editorial grid
 * Col 1 (wide): Headline metrics + trend chart
 * Col 2 (medium): Recent tasks as news items
 * Col 3 (narrow): AI plan preview + mini stats
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsAPI, aiAPI } from '../utils/api';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import TaskRow from '../components/tasks/TaskRow';
import TaskDrawer from '../components/tasks/TaskDrawer';
import { format } from 'date-fns';

const Metric = ({ label, value, sub, accent }) => (
  <div style={{ padding: '18px 0', borderBottom: '1px solid var(--rule)' }}>
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', letterSpacing: '0.1em', marginBottom: 4 }}>
      {label}
    </div>
    <div style={{
      fontFamily: 'var(--font-display)', fontWeight: 900,
      fontSize: '2.8rem', lineHeight: 1, color: accent || 'var(--ink)',
      letterSpacing: '-0.03em',
    }}>
      {value}
    </div>
    {sub && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-muted)', marginTop: 5, letterSpacing: '0.06em' }}>{sub}</div>}
  </div>
);

const SectionHead = ({ label, action }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 0, paddingBottom: 8, borderBottom: '2px solid var(--ink)' }}>
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.1em', color: 'var(--ink)', textTransform: 'uppercase', fontWeight: 600 }}>
      {label}
    </span>
    {action}
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const { tasks, fetchTasks } = useTasks();
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [catData, setCatData] = useState([]);
  const [latestPlan, setLatestPlan] = useState(null);
  const [editTask, setEditTask] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const [ov, tr, cat, plan] = await Promise.allSettled([
        analyticsAPI.getOverview(),
        analyticsAPI.getTrends(14),
        analyticsAPI.getByCategory(),
        aiAPI.getLatest(),
      ]);
      if (ov.status === 'fulfilled')   setOverview(ov.value.data.data);
      if (tr.status === 'fulfilled')   setTrends(tr.value.data.data);
      if (cat.status === 'fulfilled')  setCatData(cat.value.data.data);
      if (plan.status === 'fulfilled') setLatestPlan(plan.value.data.plan);
      fetchTasks({ limit: 8, status: 'Todo', sortBy: 'deadline', order: 'asc' });
    })();
  }, []);

  const todayStr = format(new Date(), 'EEEE, d MMMM yyyy').toUpperCase();
  const incomplete = tasks.filter(t => t.status !== 'Completed').slice(0, 6);

  const CAT_COLORS = ['#C4533A','#C48B2A','#4A7B5E','#4A6070','#5A4A8B','#7A6E62'];

  return (
    <div>
      {/* Masthead date strip */}
      <div className="dashboard-masthead" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 14, marginBottom: 0,
        borderBottom: '3px double var(--ink)',
      }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', letterSpacing: '0.1em', color: 'var(--ink-muted)' }}>
          {todayStr}
        </span>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.4rem', letterSpacing: '-0.02em' }}>
          DAILY BRIEF
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-muted)', letterSpacing: '0.1em' }}>
          VOL. 1 · PERSONAL EDITION
        </span>
      </div>

      {/* 3-column grid */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1.3fr 1fr', gap: 0, borderBottom: '1.5px solid var(--rule)' }}>

        {/* ── COL 1: Metrics + Chart ─────────────────────────── */}
        <div className="dashboard-col dashboard-col-1" style={{ borderRight: '1.5px solid var(--rule)', paddingRight: 28, paddingTop: 24 }}>
          <SectionHead label="Performance Summary" />

          {/* Metrics 2x2 */}
          <div className="dashboard-metrics-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Metric label="Total Tasks" value={overview?.totalTasks ?? '—'} sub="All time" />
            <Metric label="Completed" value={overview?.completedTasks ?? '—'} sub={`${overview?.weekCompleted ?? 0} this week`} accent="var(--sage)" />
            <Metric label="Pending" value={overview?.pendingTasks ?? '—'} sub="Awaiting action" />
            <Metric label="Overdue" value={overview?.overdueCount ?? '—'} sub="Needs attention" accent={overview?.overdueCount > 0 ? 'var(--terracotta)' : undefined} />
          </div>

          {/* Completion rate headline */}
          <div style={{
            marginTop: 20, padding: '16px 0',
            borderTop: '2px solid var(--ink)', borderBottom: '2px solid var(--ink)',
          }}>
            <div className="label-caps" style={{ marginBottom: 6 }}>14-Day Completion Rate</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '3.5rem', lineHeight: 1, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                {overview?.completionRate ?? 0}
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem', color: 'var(--ink-muted)' }}>%</span>
            </div>
          </div>

          {/* Trend chart */}
          <div style={{ marginTop: 20 }}>
            <div className="label-caps" style={{ marginBottom: 10 }}>Completion Trend (14d)</div>
            <div style={{ height: 110 }}>
              {trends.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends.slice(-14)} margin={{ top: 4, right: 0, left: -30, bottom: 0 }}>
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="var(--terracotta)" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="var(--terracotta)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" tick={{ fontSize: 9, fontFamily: 'var(--font-mono)', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} interval={2} />
                    <Tooltip
                      contentStyle={{ background: 'var(--ink)', border: 'none', borderRadius: 0, fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--cream)' }}
                      labelStyle={{ color: 'var(--ink-ghost)' }}
                    />
                    <Area type="monotone" dataKey="completed" stroke="var(--terracotta)" strokeWidth={1.5} fill="url(#g1)" name="Done" dot={false} />
                    <Area type="monotone" dataKey="created" stroke="var(--ink-ghost)" strokeWidth={1} fill="none" name="Created" dot={false} strokeDasharray="3 3" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-ghost)' }}>No data yet — create tasks to begin.</span>
                </div>
              )}
            </div>
          </div>

          {/* Category pie */}
          {catData.length > 0 && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1.5px solid var(--rule)' }}>
              <div className="label-caps" style={{ marginBottom: 10 }}>By Category</div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ flexShrink: 0 }}>
                  <PieChart width={80} height={80}>
                    <Pie data={catData} dataKey="total" cx="50%" cy="50%" outerRadius={36} innerRadius={20} paddingAngle={2}>
                      {catData.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {catData.slice(0, 4).map((c, i) => (
                    <div key={c.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 6, height: 6, background: CAT_COLORS[i % CAT_COLORS.length], flexShrink: 0 }} />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-soft)', letterSpacing: '0.05em' }}>{c.category}</span>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-muted)' }}>{c.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── COL 2: Upcoming Tasks ────────────────────────────── */}
        <div className="dashboard-col dashboard-col-2" style={{ borderRight: '1.5px solid var(--rule)', paddingLeft: 28, paddingRight: 28, paddingTop: 24 }}>
          <SectionHead label="Upcoming Tasks" action={
            <Link to="/tasks" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--terracotta)', letterSpacing: '0.06em', textDecoration: 'none', borderBottom: '1px solid var(--terracotta)' }}>
              ALL →
            </Link>
          } />

          <div style={{ marginTop: 0 }}>
            {incomplete.length === 0 ? (
              <div style={{ padding: '32px 0', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--ink-ghost)', marginBottom: 8 }}>✓</div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-ghost)', letterSpacing: '0.06em' }}>NO PENDING TASKS</p>
              </div>
            ) : (
              incomplete.map((task, i) => (
                <motion.div key={task._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                  <TaskRow task={task} onEdit={t => { setEditTask(t); setDrawerOpen(true); }} />
                </motion.div>
              ))
            )}
          </div>

          {/* Urgents alert */}
          {overview?.urgentTasks > 0 && (
            <div style={{
              marginTop: 16, padding: '12px 14px',
              border: '1.5px solid var(--terracotta)',
              background: 'var(--terracotta-bg)',
            }}>
              <div className="label-caps" style={{ color: 'var(--terracotta)', marginBottom: 4 }}>⚠ Urgent Attention</div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                {overview.urgentTasks} task{overview.urgentTasks > 1 ? 's' : ''} marked urgent. Address before end of day.
              </p>
            </div>
          )}
        </div>

        {/* ── COL 3: AI Plan + Quick Stats ─────────────────────── */}
        <div className="dashboard-col dashboard-col-3" style={{ paddingLeft: 28, paddingTop: 24 }}>
          <SectionHead label="Today's AI Plan" action={
            <Link to="/ai-planner" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--terracotta)', letterSpacing: '0.06em', textDecoration: 'none', borderBottom: '1px solid var(--terracotta)' }}>
              OPEN →
            </Link>
          } />

          {latestPlan ? (
            <div style={{ marginTop: 0 }}>
              {/* Plan header */}
              <div style={{ padding: '12px 0', borderBottom: '1px solid var(--rule)' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-muted)', letterSpacing: '0.06em', marginBottom: 3 }}>
                  {format(new Date(latestPlan.planDate), 'd MMM yyyy').toUpperCase()}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>
                  {latestPlan.completionRate}% completed
                </div>
                <div style={{ height: 3, background: 'var(--rule)', marginTop: 8 }}>
                  <div style={{ height: '100%', width: `${latestPlan.completionRate}%`, background: 'var(--terracotta)', transition: 'width 0.6s ease' }} />
                </div>
              </div>

              {/* Schedule items */}
              {latestPlan.schedule?.slice(0, 7).map((item, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, padding: '9px 0',
                  borderBottom: '1px solid var(--rule)',
                  opacity: item.completed ? 0.5 : 1,
                }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-ghost)', flexShrink: 0, marginTop: 1 }}>
                    {item.time}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 500,
                      color: item.completed ? 'var(--ink-muted)' : 'var(--ink)',
                      textDecoration: item.completed ? 'line-through' : 'none',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {item.taskTitle}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', marginTop: 1 }}>
                      {item.duration}m · {item.type}
                    </div>
                  </div>
                  {item.completed && <span style={{ fontSize: '0.7rem', color: 'var(--sage)', flexShrink: 0 }}>✓</span>}
                </div>
              ))}

              {latestPlan.schedule?.length > 7 && (
                <div style={{ paddingTop: 8, fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', letterSpacing: '0.06em' }}>
                  +{latestPlan.schedule.length - 7} MORE ITEMS
                </div>
              )}
            </div>
          ) : (
            <div style={{ paddingTop: 20, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--ink-ghost)', marginBottom: 10, fontStyle: 'italic' }}>
                No plan yet
              </div>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-ghost)', lineHeight: 1.8, letterSpacing: '0.04em', marginBottom: 16 }}>
                Generate your first AI-powered daily schedule.
              </p>
              <Link to="/ai-planner" className="btn btn-primary btn-sm">
                Generate Plan
              </Link>
            </div>
          )}

          {/* Productivity score */}
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: '2px solid var(--ink)' }}>
            <div className="label-caps" style={{ marginBottom: 8 }}>Productivity Score</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '3rem', lineHeight: 1, letterSpacing: '-0.03em' }}>
              {overview?.productivityScore ?? 0}
              <span style={{ fontSize: '1.2rem', color: 'var(--ink-muted)', fontWeight: 400 }}>%</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', marginTop: 4, letterSpacing: '0.06em' }}>
              BASED ON LAST 7 DAYS
            </div>

            {/* Streak */}
            <div style={{ marginTop: 16, display: 'flex', gap: 20 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.6rem', lineHeight: 1 }}>
                  {overview?.streak?.current ?? 0}
                </div>
                <div className="label-caps" style={{ marginTop: 4 }}>Streak</div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.6rem', lineHeight: 1, color: 'var(--ink-muted)' }}>
                  {overview?.streak?.longest ?? 0}
                </div>
                <div className="label-caps" style={{ marginTop: 4 }}>Best</div>
              </div>
            </div>
          </div>

          {/* AI tip */}
          {latestPlan?.productivityTips?.[0] && (
            <div style={{ marginTop: 16, padding: '12px 14px', background: 'var(--cream-dark)', border: '1px solid var(--rule)', borderLeft: '3px solid var(--amber)' }}>
              <div className="label-caps" style={{ color: 'var(--amber)', marginBottom: 5 }}>AI Tip</div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--ink-soft)', lineHeight: 1.65, fontStyle: 'italic' }}>
                "{latestPlan.productivityTips[0]}"
              </p>
            </div>
          )}
        </div>
      </div>

      <TaskDrawer isOpen={drawerOpen} onClose={() => { setDrawerOpen(false); setEditTask(null); }} editTask={editTask} />

      <style>{`
        @media(max-width:900px){
          .dashboard-masthead {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 8px;
            padding-bottom: 12px;
          }

          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }

          .dashboard-col {
            border-right: none !important;
            border-bottom: 1px solid var(--rule);
            padding: 18px 0 !important;
          }

          .dashboard-metrics-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }

        @media(max-width:640px){
          .dashboard-metrics-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
