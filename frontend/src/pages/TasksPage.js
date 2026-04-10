import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, Plus } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import TaskRow from '../components/tasks/TaskRow';
import TaskDrawer from '../components/tasks/TaskDrawer';

const STATUSES   = ['All','Todo','In Progress','Completed','Cancelled'];
const CATEGORIES = ['All','Work','Study','Personal','Health','Finance','Other'];
const PRIORITIES = ['All','Urgent','High','Medium','Low'];

const Pill = ({ active, onClick, children }) => (
  <button onClick={onClick} style={{
    padding: '4px 12px',
    fontFamily: 'var(--font-mono)', fontSize: '0.62rem',
    letterSpacing: '0.06em', textTransform: 'uppercase',
    border: '1.5px solid',
    borderColor: active ? 'var(--ink)' : 'var(--rule)',
    background: active ? 'var(--ink)' : 'transparent',
    color: active ? 'var(--cream)' : 'var(--ink-muted)',
    cursor: 'pointer', transition: 'all var(--t-fast)', whiteSpace: 'nowrap',
  }}>
    {children}
  </button>
);

export default function TasksPage() {
  const { tasks, fetchTasks, loading, total } = useTasks();
  const [search, setSearch]     = useState('');
  const [status, setStatus]     = useState('All');
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sortBy, setSortBy]     = useState('createdAt');
  const [order, setOrder]       = useState('desc');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editTask, setEditTask]     = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const load = useCallback(() => {
    const p = { sortBy, order, limit: 100 };
    if (status !== 'All')   p.status   = status;
    if (category !== 'All') p.category = category;
    if (priority !== 'All') p.priority = priority;
    if (search.trim())      p.search   = search.trim();
    fetchTasks(p);
  }, [status, category, priority, search, sortBy, order, fetchTasks]);

  useEffect(() => {
    const t = setTimeout(load, 280);
    return () => clearTimeout(t);
  }, [load]);

  const completed = tasks.filter(t => t.status === 'Completed').length;
  const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div>
      {/* Page header */}
      <div className="tasks-page-header" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24, paddingBottom: 16, borderBottom: '2px solid var(--ink)' }}>
        <div>
          <div className="label-caps" style={{ marginBottom: 4, color: 'var(--terracotta)' }}>02 · Task Ledger</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>
            All Tasks
          </h1>
          <div style={{ marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--ink-muted)', letterSpacing: '0.06em' }}>
            {total} TOTAL · {completed} DONE · {pct}% COMPLETE
          </div>
        </div>
        <div className="tasks-page-actions" style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setFiltersOpen(v => !v)}>
            <SlidersHorizontal size={13} /> {filtersOpen ? 'Hide Filters' : 'Filters'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setDrawerOpen(true); }}>
            <Plus size={13} /> New Task
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ height: 3, background: 'var(--rule)' }}>
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ height: '100%', background: 'var(--terracotta)' }}
            />
          </div>
        </div>
      )}

      {/* Search bar */}
      <div className="tasks-searchbar" style={{ display: 'flex', gap: 0, marginBottom: filtersOpen ? 0 : 20, border: '1.5px solid var(--rule-dark)' }}>
        <div style={{ padding: '10px 14px', borderRight: '1.5px solid var(--rule)', color: 'var(--ink-ghost)', display: 'flex', alignItems: 'center' }}>
          <Search size={15} />
        </div>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search tasks, tags, descriptions…"
          style={{
            flex: 1, border: 'none', background: 'transparent',
            padding: '10px 14px', fontFamily: 'var(--font-body)',
            fontSize: '0.9rem', color: 'var(--ink)', outline: 'none',
          }}
        />
        {/* Sort */}
        <select
          className="tasks-search-select"
          value={sortBy} onChange={e => setSortBy(e.target.value)}
          style={{
            border: 'none', borderLeft: '1.5px solid var(--rule)', background: 'var(--cream-dark)',
            padding: '0 14px', fontFamily: 'var(--font-mono)', fontSize: '0.62rem',
            color: 'var(--ink-muted)', letterSpacing: '0.04em', cursor: 'pointer', outline: 'none',
          }}
        >
          <option value="createdAt">DATE</option>
          <option value="deadline">DEADLINE</option>
          <option value="priority">PRIORITY</option>
          <option value="title">TITLE</option>
        </select>
        <button className="tasks-search-order" onClick={() => setOrder(p => p === 'desc' ? 'asc' : 'desc')} style={{
          background: 'var(--cream-dark)', border: 'none', borderLeft: '1.5px solid var(--rule)',
          padding: '0 14px', fontFamily: 'var(--font-mono)', fontSize: '0.62rem',
          color: 'var(--ink-muted)', cursor: 'pointer', letterSpacing: '0.04em',
        }}>
          {order === 'desc' ? '↓' : '↑'}
        </button>
      </div>

      {/* Filter panel */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', marginBottom: 20 }}
          >
            <div style={{
              padding: '16px 20px', background: 'var(--cream-dark)',
              border: '1.5px solid var(--rule-dark)', borderTop: 'none',
              display: 'flex', flexDirection: 'column', gap: 14,
            }}>
              {[
                { label: 'Status', items: STATUSES, value: status, set: setStatus },
                { label: 'Category', items: CATEGORIES, value: category, set: setCategory },
                { label: 'Priority', items: PRIORITIES, value: priority, set: setPriority },
              ].map(({ label, items, value, set }) => (
                <div key={label} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="label-caps" style={{ minWidth: 64 }}>{label}</span>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    {items.map(item => <Pill key={item} active={value === item} onClick={() => set(item)}>{item}</Pill>)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task ledger */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 54, marginBottom: 1 }} />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div style={{ padding: '60px 0', textAlign: 'center', border: '1.5px solid var(--rule)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem', color: 'var(--ink-ghost)', marginBottom: 8, fontStyle: 'italic' }}>
            Nothing here yet
          </div>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-ghost)', marginBottom: 20, letterSpacing: '0.06em' }}>
            {search || status !== 'All' ? 'NO RESULTS MATCH YOUR FILTERS.' : 'START BY CREATING YOUR FIRST TASK.'}
          </p>
          {!search && status === 'All' && (
            <button className="btn btn-primary" onClick={() => setDrawerOpen(true)}>+ Create Task</button>
          )}
        </div>
      ) : (
        <div style={{ border: '1.5px solid var(--rule)', borderBottom: 'none' }}>
          {/* Ledger header */}
          <div className="tasks-ledger-header hide-mobile" style={{
            display: 'grid', gridTemplateColumns: '6px 1fr auto',
            background: 'var(--ink)', color: 'var(--cream)',
            padding: '0', borderBottom: '1.5px solid var(--ink)',
          }}>
            <div />
            <div style={{ padding: '8px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.58rem', letterSpacing: '0.1em', display: 'flex', gap: 20 }}>
              <span>TASK</span>
              <span style={{ color: 'rgba(245,240,232,0.4)' }}>CATEGORY · PRIORITY · DEADLINE</span>
            </div>
            <div style={{ padding: '8px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.58rem', letterSpacing: '0.08em', color: 'rgba(245,240,232,0.4)', borderLeft: '1.5px solid rgba(245,240,232,0.1)' }}>
              ACTIONS
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {tasks.map((task, i) => (
              <motion.div key={task._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.02 }}>
                <TaskRow task={task} onEdit={t => { setEditTask(t); setDrawerOpen(true); }} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {tasks.length > 0 && (
        <div className="tasks-records-count" style={{ marginTop: 12, fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)', letterSpacing: '0.06em', textAlign: 'right' }}>
          SHOWING {tasks.length} OF {total} RECORDS
        </div>
      )}

      <TaskDrawer isOpen={drawerOpen} onClose={() => { setDrawerOpen(false); setEditTask(null); }} editTask={editTask} />

      <style>{`
        @media (max-width: 900px) {
          .tasks-page-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 12px;
          }

          .tasks-page-actions {
            width: 100%;
          }

          .tasks-page-actions .btn {
            flex: 1;
            justify-content: center;
          }

          .tasks-searchbar {
            flex-wrap: wrap;
          }

          .tasks-search-select,
          .tasks-search-order {
            min-height: 40px;
          }
        }

        @media (max-width: 640px) {
          .tasks-page-actions {
            flex-direction: column;
          }

          .tasks-searchbar > div:first-child {
            border-right: none !important;
            border-bottom: 1.5px solid var(--rule);
            width: 40px;
            justify-content: center;
          }

          .tasks-searchbar input {
            min-width: 0;
            width: calc(100% - 40px);
            border-bottom: 1.5px solid var(--rule);
          }

          .tasks-search-select,
          .tasks-search-order {
            flex: 1;
            border-left: none !important;
            border-top: 1.5px solid var(--rule) !important;
            padding: 10px 12px !important;
          }

          .tasks-records-count {
            text-align: left !important;
          }
        }
      `}</style>
    </div>
  );
}
