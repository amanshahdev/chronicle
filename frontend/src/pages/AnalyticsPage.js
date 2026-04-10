import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from 'recharts';
import { analyticsAPI } from '../utils/api';

const CAT_COLORS = ['#C4533A','#C48B2A','#4A7B5E','#4A6070','#5A4A8B','#7A6E62'];

const StatBlock = ({ label, value, unit, note, accent }) => (
  <div style={{ padding: '20px 0', borderBottom: '1px solid var(--rule)' }}>
    <div className="label-caps" style={{ marginBottom: 6 }}>{label}</div>
    <div style={{
      fontFamily: 'var(--font-display)', fontWeight: 900,
      fontSize: '3rem', lineHeight: 1, letterSpacing: '-0.03em',
      color: accent || 'var(--ink)',
    }}>
      {value}<span style={{ fontSize: '1.2rem', fontWeight: 400, color: 'var(--ink-muted)' }}>{unit}</span>
    </div>
    {note && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', marginTop: 5, letterSpacing: '0.06em' }}>{note}</div>}
  </div>
);

const ChartWrap = ({ title, note, children, span }) => (
  <div style={{
    gridColumn: span ? `span ${span}` : undefined,
    paddingTop: 20,
    borderTop: '2px solid var(--ink)',
  }}>
    <div style={{ marginBottom: 14 }}>
      <div className="label-caps" style={{ marginBottom: 3 }}>{title}</div>
      {note && <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', letterSpacing: '0.04em' }}>{note}</p>}
    </div>
    {children}
  </div>
);

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--ink)', border: 'none', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--cream)' }}>
      <div style={{ color: 'rgba(245,240,232,0.5)', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ color: p.color || 'var(--cream)' }}>{p.name}: {p.value}</div>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const [ov, setOv] = useState(null);
  const [trends, setTrends] = useState([]);
  const [byCat, setByCat] = useState([]);
  const [byPri, setByPri] = useState([]);
  const [prodHist, setProdHist] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [days]);

  const load = async () => {
    setLoading(true);
    try {
      const [a, b, c, d, e] = await Promise.allSettled([
        analyticsAPI.getOverview(), analyticsAPI.getTrends(days),
        analyticsAPI.getByCategory(), analyticsAPI.getByPriority(),
        analyticsAPI.getProductivity(),
      ]);
      if (a.status === 'fulfilled') setOv(a.value.data.data);
      if (b.status === 'fulfilled') setTrends(b.value.data.data);
      if (c.status === 'fulfilled') setByCat(c.value.data.data);
      if (d.status === 'fulfilled') setByPri(d.value.data.data);
      if (e.status === 'fulfilled') setProdHist(e.value.data.data);
    } finally { setLoading(false); }
  };

  const statusData = ov ? [
    { name: 'Done',   value: ov.completedTasks,  color: 'var(--sage)' },
    { name: 'Active', value: ov.inProgressTasks,  color: 'var(--slate)' },
    { name: 'Todo',   value: ov.pendingTasks,     color: 'var(--amber)' },
    { name: 'Cancel', value: ov.cancelledTasks,   color: 'var(--rule-dark)' },
  ].filter(d => d.value > 0) : [];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 100 }} />)}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ paddingBottom: 16, borderBottom: '2px solid var(--ink)', marginBottom: 24 }}>
        <div className="label-caps" style={{ color: 'var(--terracotta)', marginBottom: 4 }}>04 · Analytics</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>
            Data Report
          </h1>
          {/* Day range selector */}
          <div style={{ display: 'flex', gap: 0, border: '1.5px solid var(--rule-dark)' }}>
            {[7, 14, 30].map(d => (
              <button key={d} onClick={() => setDays(d)} style={{
                padding: '6px 14px', background: days === d ? 'var(--ink)' : 'transparent',
                color: days === d ? 'var(--cream)' : 'var(--ink-muted)',
                border: 'none', fontFamily: 'var(--font-mono)', fontSize: '0.62rem',
                letterSpacing: '0.06em', cursor: 'pointer', transition: 'all var(--t-fast)',
              }}>{d}D</button>
            ))}
          </div>
        </div>
      </div>

      {/* Top stat strip */}
      <div className="analytics-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0 32px', marginBottom: 32, borderBottom: '1.5px solid var(--rule)' }}>
        <StatBlock label="Total Tasks"     value={ov?.totalTasks ?? '—'}        unit="" />
        <StatBlock label="Completion Rate" value={ov?.completionRate ?? 0}      unit="%" accent="var(--terracotta)" />
        <StatBlock label="Productivity"    value={ov?.productivityScore ?? 0}   unit="%" />
        <StatBlock label="This Week"       value={ov?.weekCompleted ?? 0}       unit=""  note="TASKS COMPLETED" />
        <StatBlock label="Overdue"         value={ov?.overdueCount ?? 0}        unit=""  accent={ov?.overdueCount > 0 ? 'var(--terracotta)' : undefined} />
      </div>

      {/* Charts — 2-column grid */}
      <div className="analytics-charts-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '32px 40px' }}>

        {/* Trend area */}
        <ChartWrap title="Completion Trend" note={`LAST ${days} DAYS — COMPLETED VS CREATED`}>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 4, right: 0, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#C4533A" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#C4533A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="var(--rule)" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} interval={Math.floor(days / 7)} />
                <YAxis tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} />
                <Tooltip content={<TT />} />
                <Area type="monotone" dataKey="completed" stroke="#C4533A" strokeWidth={1.5} fill="url(#g1)" name="Completed" dot={false} />
                <Area type="monotone" dataKey="created"   stroke="var(--ink-ghost)" strokeWidth={1} fill="none" name="Created" dot={false} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartWrap>

        {/* Status donut */}
        <ChartWrap title="Status Distribution" note="CURRENT STATE OF ALL TASKS">
          <div style={{ height: 180, display: 'flex', alignItems: 'center', gap: 20 }}>
            <PieChart width={130} height={130}>
              <Pie data={statusData} dataKey="value" cx="50%" cy="50%" outerRadius={58} innerRadius={36} paddingAngle={3}>
                {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
            </PieChart>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {statusData.map(d => (
                <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 7, borderBottom: '1px solid var(--rule)' }}>
                  <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                    <div style={{ width: 7, height: 7, background: d.color, flexShrink: 0 }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-soft)', letterSpacing: '0.04em' }}>{d.name}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--ink)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartWrap>

        {/* Category horizontal bars */}
        <ChartWrap title="By Category" note="TOTAL AND COMPLETION PER CATEGORY">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {byCat.map((c, i) => (
              <div key={c.category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <div style={{ width: 8, height: 8, background: CAT_COLORS[i % CAT_COLORS.length] }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-soft)', letterSpacing: '0.04em' }}>{c.category}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-muted)' }}>
                    {c.completed}/{c.total} <span style={{ color: CAT_COLORS[i % CAT_COLORS.length], fontWeight: 600 }}>({c.completionRate}%)</span>
                  </div>
                </div>
                <div style={{ height: 4, background: 'var(--rule)' }}>
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${c.completionRate}%` }}
                    transition={{ duration: 0.7, delay: i * 0.08 }}
                    style={{ height: '100%', background: CAT_COLORS[i % CAT_COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartWrap>

        {/* Priority bars */}
        <ChartWrap title="By Priority" note="TASK COUNT AND COMPLETION RATE">
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPri} margin={{ top: 4, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="priority" tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} />
                <Tooltip content={<TT />} />
                <Bar dataKey="total"     name="Total"     fill="var(--rule-dark)" radius={0} barSize={20} />
                <Bar dataKey="completed" name="Completed" fill="var(--terracotta)" radius={0} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartWrap>

        {/* Weekly productivity line — full width */}
        <ChartWrap title="Weekly Productivity Score" note="% OF TASKS COMPLETED PER WEEK" span={2}>
          <div style={{ height: 160 }}>
            {prodHist.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={prodHist} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="var(--rule)" />
                  <XAxis dataKey="week" tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono', fill: 'var(--ink-ghost)' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<TT />} />
                  <Line type="monotone" dataKey="score" name="Score %" stroke="var(--ink)" strokeWidth={2} dot={{ fill: 'var(--terracotta)', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-ghost)', letterSpacing: '0.06em' }}>COMPLETE MORE TASKS TO SEE TRENDS</span>
              </div>
            )}
          </div>
        </ChartWrap>
      </div>

      <style>{`
        @media(max-width:900px) {
          .analytics-charts-grid { grid-template-columns: 1fr !important; gap: 22px 0 !important; }
          .analytics-stat-grid { grid-template-columns: repeat(2,1fr) !important; gap: 0 16px !important; }
        }

        @media(max-width:640px) {
          .analytics-stat-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
