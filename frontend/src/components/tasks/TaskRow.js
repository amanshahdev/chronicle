/**
 * TaskRow.js — Editorial task display
 * Looks like a classified ad entry: priority marker | title | meta | actions
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Trash2, Edit2, CheckCircle2, Clock, Circle } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { format, isPast, isToday, isTomorrow } from 'date-fns';

const PRIORITY_DOT = {
  Urgent: '#C4533A', High: '#C48B2A', Medium: '#4A6070', Low: '#4A7B5E',
};

const fmtDeadline = d => {
  if (!d) return null;
  const dt = new Date(d);
  if (isPast(dt) && !isToday(dt)) return { txt: `OVERDUE · ${format(dt,'d MMM')}`, color: '#C4533A' };
  if (isToday(dt))     return { txt: 'DUE TODAY',    color: '#C48B2A' };
  if (isTomorrow(dt))  return { txt: 'DUE TOMORROW', color: '#C48B2A' };
  return { txt: format(dt, 'd MMM yyyy'), color: 'var(--ink-muted)' };
};

export default function TaskRow({ task, onEdit }) {
  const { updateStatus, deleteTask } = useTasks();
  const [expanded, setExpanded] = useState(false);
  const dl = task.deadline ? fmtDeadline(task.deadline) : null;
  const done = task.status === 'Completed';
  const dotColor = PRIORITY_DOT[task.priority] || '#4A6070';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, height: 0 }}
      style={{
        borderBottom: '1.5px solid var(--rule)',
        opacity: done ? 0.55 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      {/* Main row */}
      <div className="task-row-main" style={{
        display: 'grid',
        gridTemplateColumns: '6px 1fr auto',
        gap: 0,
        alignItems: 'stretch',
        minHeight: 54,
      }}>
        {/* Priority stripe */}
        <div style={{ background: dotColor, flexShrink: 0 }} />

        {/* Content */}
        <div className="task-row-content" style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Checkbox */}
            <button
              onClick={() => updateStatus(task._id, done ? 'Todo' : 'Completed')}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: done ? '#4A7B5E' : 'var(--rule-dark)', flexShrink: 0, display: 'flex', alignItems: 'center' }}
            >
              {done ? <CheckCircle2 size={17} color="#4A7B5E" /> : <Circle size={17} />}
            </button>

            {/* Title */}
            <span style={{
              fontFamily: 'var(--font-display)',
              fontWeight: done ? 400 : 600,
              fontSize: '0.95rem',
              color: done ? 'var(--ink-muted)' : 'var(--ink)',
              textDecoration: done ? 'line-through' : 'none',
              lineHeight: 1.25,
            }}>
              {task.title}
            </span>

            {/* Category badge */}
            <span className={`badge badge-${task.category?.toLowerCase()}`}>
              {task.category}
            </span>

            {/* Priority badge */}
            <span className={`badge badge-${task.priority?.toLowerCase()}`}>
              {task.priority}
            </span>

            {/* Status if not Todo */}
            {task.status === 'In Progress' && (
              <span className="badge badge-medium">In Progress</span>
            )}
          </div>

          {/* Meta row */}
          <div className="task-row-meta" style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 27, flexWrap: 'wrap' }}>
            {dl && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: dl.color, letterSpacing: '0.07em' }}>
                {dl.txt}
              </span>
            )}
            {task.estimatedTime && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-ghost)', display: 'flex', alignItems: 'center', gap: 3, letterSpacing: '0.05em' }}>
                <Clock size={9} /> {task.estimatedTime}m
              </span>
            )}
            {task.subtasks?.length > 0 && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-ghost)', letterSpacing: '0.05em' }}>
                {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} SUBTASKS
              </span>
            )}
            {task.tags?.length > 0 && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-ghost)' }}>
                #{task.tags.slice(0, 2).join(' #')}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="task-row-actions" style={{
          display: 'flex', alignItems: 'center', gap: 0,
          borderLeft: '1.5px solid var(--rule)',
        }}>
          {(task.description || task.subtasks?.length > 0 || task.notes) && (
            <button onClick={() => setExpanded(v => !v)} style={{
              background: 'none', border: 'none', borderRight: '1.5px solid var(--rule)',
              padding: '0 12px', height: '100%', cursor: 'pointer', color: 'var(--ink-muted)',
              display: 'flex', alignItems: 'center',
            }}>
              <ChevronDown size={14} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
            </button>
          )}
          <button onClick={() => onEdit(task)} style={{
            background: 'none', border: 'none', borderRight: '1.5px solid var(--rule)',
            padding: '0 12px', height: '100%', cursor: 'pointer', color: 'var(--ink-muted)',
            display: 'flex', alignItems: 'center',
            transition: 'background var(--t-fast)',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-dark)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Edit2 size={13} />
          </button>
          <button onClick={() => deleteTask(task._id)} style={{
            background: 'none', border: 'none',
            padding: '0 13px', height: '100%', cursor: 'pointer', color: 'var(--ink-ghost)',
            display: 'flex', alignItems: 'center',
            transition: 'all var(--t-fast)',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F5EAE6'; e.currentTarget.style.color = '#C4533A'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--ink-ghost)'; }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', borderTop: '1px dashed var(--rule)' }}
          >
            <div className="task-row-expanded" style={{ padding: '14px 22px 14px 28px', background: 'var(--cream-dark)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {task.description && (
                <p style={{ fontSize: '0.83rem', color: 'var(--ink-soft)', lineHeight: 1.65, fontStyle: 'italic' }}>
                  {task.description}
                </p>
              )}
              {task.subtasks?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {task.subtasks.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {s.completed
                        ? <CheckCircle2 size={13} color="#4A7B5E" />
                        : <Circle size={13} color="var(--ink-ghost)" />}
                      <span style={{ fontSize: '0.8rem', color: s.completed ? 'var(--ink-muted)' : 'var(--ink-soft)', textDecoration: s.completed ? 'line-through' : 'none' }}>
                        {s.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {task.notes && (
                <div style={{ display: 'flex', gap: 8, padding: '8px 12px', background: 'var(--cream)', border: '1px solid var(--rule)' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--ink-muted)', letterSpacing: '0.06em', marginTop: 1, flexShrink: 0 }}>NOTE</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>{task.notes}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .task-row-main {
            grid-template-columns: 6px 1fr !important;
          }

          .task-row-content {
            padding: 10px 12px !important;
          }

          .task-row-meta {
            margin-left: 0 !important;
            gap: 10px !important;
          }

          .task-row-actions {
            grid-column: 2;
            border-left: none !important;
            border-top: 1px solid var(--rule);
            justify-content: flex-end;
          }

          .task-row-expanded {
            padding: 12px !important;
          }
        }
      `}</style>
    </motion.div>
  );
}
