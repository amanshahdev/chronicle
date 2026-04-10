import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Trash2, CheckCircle2 } from 'lucide-react';
import { aiAPI, tasksAPI } from '../utils/api';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const LIMIT = 10;

const PlanEntry = ({ plan, index, onDelete }) => {
  const [open, setOpen] = useState(false);
  const done  = plan.schedule?.filter(s => s.completed).length || 0;
  const total = plan.schedule?.length || 0;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{ borderBottom: '1.5px solid var(--rule)' }}
    >
      {/* Row header */}
      <div
        className="history-plan-row"
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'grid',
          gridTemplateColumns: '80px 1fr 80px 60px 32px',
          gap: '0 16px',
          alignItems: 'center',
          padding: '12px 0',
          cursor: 'pointer',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-dark)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        {/* Date */}
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.2 }}>
            {format(new Date(plan.planDate), 'd MMM')}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--ink-ghost)', letterSpacing: '0.05em', marginTop: 2 }}>
            {format(new Date(plan.planDate), 'yyyy')}
          </div>
        </div>

        {/* Title + type */}
        <div>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '0.88rem', color: 'var(--ink)', marginBottom: 3 }}>
            {plan.title}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--terracotta)',
              letterSpacing: '0.06em', textTransform: 'uppercase',
            }}>
              {plan.planType}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', letterSpacing: '0.04em' }}>
              {formatDistanceToNow(new Date(plan.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>

        {/* Progress */}
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1, color: pct >= 80 ? 'var(--sage)' : pct >= 50 ? 'var(--amber)' : 'var(--ink)' }}>
            {pct}<span style={{ fontSize: '0.7rem', fontWeight: 400, color: 'var(--ink-muted)' }}>%</span>
          </div>
          <div style={{ height: 2, background: 'var(--rule)', marginTop: 4 }}>
            <div style={{ height: '100%', width: `${pct}%`, background: pct >= 80 ? 'var(--sage)' : pct >= 50 ? 'var(--amber)' : 'var(--terracotta)', transition: 'width 0.5s' }} />
          </div>
        </div>

        {/* Delete */}
        <button
          onClick={e => { e.stopPropagation(); onDelete(plan._id); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-ghost)', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--terracotta)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-ghost)'}
        >
          <Trash2 size={13} />
        </button>

        {/* Toggle icon */}
        <div style={{ color: 'var(--ink-ghost)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {/* Expanded */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="history-plan-expanded" style={{ padding: '12px 0 20px 80px', display: 'flex', gap: 32, flexWrap: 'wrap' }}>
              {/* Stats */}
              <div style={{ display: 'flex', gap: 24 }}>
                {[
                  { l: 'Blocks', v: total },
                  { l: 'Done', v: done },
                  { l: 'Analyzed', v: plan.tasksAnalyzed },
                  { l: 'Est. Score', v: `${plan.estimatedProductivityScore}%` },
                ].map(s => (
                  <div key={s.l}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', lineHeight: 1 }}>{s.v}</div>
                    <div className="label-caps" style={{ marginTop: 3 }}>{s.l}</div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              {plan.summary && (
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink-muted)', lineHeight: 1.65, fontStyle: 'italic', maxWidth: 400, margin: 0 }}>
                  "{plan.summary}"
                </p>
              )}

              {/* Schedule preview */}
              {plan.schedule?.length > 0 && (
                <div style={{ width: '100%' }}>
                  <div className="label-caps" style={{ marginBottom: 8 }}>Schedule Preview</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 6 }}>
                    {plan.schedule.slice(0, 8).map((item, i) => (
                      <div key={i} style={{
                        display: 'flex', gap: 8, alignItems: 'center',
                        padding: '6px 10px', background: item.completed ? 'var(--sage-bg)' : 'var(--cream-dark)',
                        border: `1px solid ${item.completed ? 'rgba(74,123,94,0.2)' : 'var(--rule)'}`,
                      }}>
                        {item.completed
                          ? <CheckCircle2 size={12} color="var(--sage)" />
                          : <div style={{ width: 12, height: 12, border: '1.5px solid var(--rule-dark)', borderRadius: '50%', flexShrink: 0 }} />}
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', flexShrink: 0 }}>{item.time}</span>
                        <span style={{ fontSize: '0.72rem', color: item.completed ? 'var(--ink-muted)' : 'var(--ink-soft)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: item.completed ? 'line-through' : 'none' }}>
                          {item.taskTitle}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tips */}
              {plan.productivityTips?.length > 0 && (
                <div style={{ width: '100%' }}>
                  <div className="label-caps" style={{ marginBottom: 6 }}>Tips from this plan</div>
                  <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {plan.productivityTips.slice(0, 2).map((tip, i) => (
                      <li key={i} style={{
                        fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--ink-muted)',
                        padding: '6px 10px 6px 14px', borderLeft: '2px solid var(--amber)',
                        background: 'var(--amber-bg)', lineHeight: 1.55,
                      }}>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Rating */}
              {plan.feedback?.rating > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="label-caps">Your rating</span>
                  <div style={{ display: 'flex', gap: 3 }}>
                    {[1,2,3,4,5].map(s => (
                      <div key={s} style={{
                        width: 18, height: 18, border: `1px solid ${s <= plan.feedback.rating ? 'var(--amber)' : 'var(--rule)'}`,
                        background: s <= plan.feedback.rating ? 'var(--amber)' : 'transparent',
                      }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function HistoryPage() {
  const [plans, setPlans]                 = useState([]);
  const [completedTasks, setCompleted]    = useState([]);
  const [plansLoading, setPlansLoading]   = useState(true);
  const [tasksLoading, setTasksLoading]   = useState(true);
  const [tab, setTab]                     = useState('plans');
  const [page, setPage]                   = useState(1);
  const [totalPlans, setTotalPlans]       = useState(0);

  useEffect(() => { loadPlans(); loadCompleted(); }, [page]);

  const loadPlans = async () => {
    setPlansLoading(true);
    try {
      const r = await aiAPI.getPlans({ page, limit: LIMIT });
      setPlans(r.data.plans);
      setTotalPlans(r.data.total);
    } finally { setPlansLoading(false); }
  };

  const loadCompleted = async () => {
    setTasksLoading(true);
    try {
      const r = await tasksAPI.getAll({ status: 'Completed', limit: 50, sortBy: 'completedAt', order: 'desc' });
      setCompleted(r.data.tasks);
    } finally { setTasksLoading(false); }
  };

  const deletePlan = async id => {
    if (!window.confirm('Delete this plan?')) return;
    try {
      await aiAPI.deletePlan(id);
      setPlans(p => p.filter(x => x._id !== id));
      toast.success('Plan deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  const totalPages = Math.ceil(totalPlans / LIMIT);

  return (
    <div>
      {/* Header */}
      <div style={{ paddingBottom: 16, borderBottom: '2px solid var(--ink)', marginBottom: 24 }}>
        <div className="label-caps" style={{ color: 'var(--terracotta)', marginBottom: 4 }}>06 · Archive</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>
          History
        </h1>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-muted)', marginTop: 6, letterSpacing: '0.06em' }}>
          {totalPlans} AI PLANS · {completedTasks.length} COMPLETED TASKS
        </div>
      </div>

      {/* Tab bar */}
      <div className="history-tabbar" style={{ display: 'flex', gap: 0, marginBottom: 24, borderBottom: '1.5px solid var(--rule)' }}>
        {[
          { id: 'plans', label: `AI Plans (${totalPlans})` },
          { id: 'tasks', label: `Completed Tasks (${completedTasks.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '10px 24px', background: 'none',
            border: 'none', borderBottom: `2px solid ${tab === t.id ? 'var(--ink)' : 'transparent'}`,
            fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: tab === t.id ? 'var(--ink)' : 'var(--ink-muted)',
            cursor: 'pointer', transition: 'all 0.15s', marginBottom: -2,
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Plans tab */}
      {tab === 'plans' && (
        <div>
          {/* Ledger column headers */}
          <div className="history-plans-head hide-mobile" style={{
            display: 'grid', gridTemplateColumns: '80px 1fr 80px 60px 32px',
            gap: '0 16px', padding: '8px 0', borderBottom: '1.5px solid var(--ink)',
            background: 'var(--ink)',
          }}>
            {['DATE','PLAN','DONE','DEL',''].map((h, i) => (
              <div key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.1em', color: 'rgba(245,240,232,0.5)', padding: '0 0 0 4px' }}>
                {h}
              </div>
            ))}
          </div>

          {plansLoading ? (
            <div>{[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 56, marginBottom: 1 }} />)}</div>
          ) : plans.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center', border: '1px solid var(--rule)', marginTop: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.4rem', color: 'var(--ink-ghost)', fontStyle: 'italic', marginBottom: 8 }}>
                No plans yet
              </div>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-ghost)', letterSpacing: '0.06em' }}>
                GENERATE YOUR FIRST AI PLAN FROM THE PLANNER.
              </p>
            </div>
          ) : (
            plans.map((plan, i) => <PlanEntry key={plan._id} plan={plan} index={i} onDelete={deletePlan} />)
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', gap: 0, justifyContent: 'center', marginTop: 24 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
              <span style={{ padding: '6px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-muted)', border: '1.5px solid var(--rule)', borderLeft: 'none', borderRight: 'none', letterSpacing: '0.06em' }}>
                {page} / {totalPages}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next →</button>
            </div>
          )}
        </div>
      )}

      {/* Completed tasks tab */}
      {tab === 'tasks' && (
        <div>
          {/* Header row */}
          <div className="history-tasks-head hide-mobile" style={{
            display: 'grid', gridTemplateColumns: '1fr 100px 80px 80px',
            gap: '0 16px', padding: '8px 0', borderBottom: '1.5px solid var(--ink)',
            background: 'var(--ink)',
          }}>
            {['TASK','CATEGORY','PRIORITY','WHEN'].map((h, i) => (
              <div key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.1em', color: 'rgba(245,240,232,0.5)', padding: '0 0 0 4px' }}>
                {h}
              </div>
            ))}
          </div>

          {tasksLoading ? (
            <div>{[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 52, marginBottom: 1 }} />)}</div>
          ) : completedTasks.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.4rem', color: 'var(--ink-ghost)', fontStyle: 'italic' }}>No completed tasks</div>
            </div>
          ) : (
            completedTasks.map((task, i) => (
              <motion.div
                className="history-task-row"
                key={task._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 100px 80px 80px',
                  gap: '0 16px', padding: '11px 0',
                  borderBottom: '1px solid var(--rule)',
                  alignItems: 'center',
                  borderLeft: '3px solid var(--sage)',
                }}
              >
                {/* Task name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8 }}>
                  <CheckCircle2 size={13} color="var(--sage)" style={{ flexShrink: 0 }} />
                  <span style={{
                    fontFamily: 'var(--font-body)', fontWeight: 500,
                    fontSize: '0.875rem', color: 'var(--ink-muted)',
                    textDecoration: 'line-through',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {task.title}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-muted)', letterSpacing: '0.05em' }}>{task.category}</span>
                <span className={`badge badge-${task.priority?.toLowerCase()}`} style={{ justifySelf: 'start' }}>{task.priority}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', letterSpacing: '0.04em' }}>
                  {task.completedAt ? formatDistanceToNow(new Date(task.completedAt), { addSuffix: true }) : '—'}
                </span>
              </motion.div>
            ))
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .history-tabbar {
            overflow-x: auto;
          }

          .history-tabbar button {
            white-space: nowrap;
          }

          .history-plan-row {
            grid-template-columns: 72px 1fr 44px 28px !important;
            gap: 0 10px !important;
          }

          .history-plan-expanded {
            padding: 12px 0 16px 0 !important;
            gap: 18px !important;
          }
        }

        @media (max-width: 640px) {
          .history-plan-row {
            grid-template-columns: 1fr auto !important;
            row-gap: 8px;
            padding: 12px 0 !important;
          }

          .history-task-row {
            grid-template-columns: 1fr !important;
            gap: 8px 0 !important;
            padding: 10px 8px !important;
          }

          .history-task-row > span,
          .history-task-row .badge {
            margin-left: 21px;
          }
        }
      `}</style>
    </div>
  );
}
