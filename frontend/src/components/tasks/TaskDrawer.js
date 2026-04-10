/**
 * TaskDrawer.js — Bottom-up task creation/edit drawer
 * Aesthetic: newspaper classified ad form — ruled lines, mono labels, ink buttons
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2 } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import DatePicker from 'react-datepicker';

const DEFAULTS = {
  title: '', description: '', category: 'Personal', priority: 'Medium',
  status: 'Todo', estimatedTime: 30, deadline: null, tags: '', notes: '', subtasks: [],
};

const Field = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
    <span className="label-caps">{label}</span>
    {children}
  </div>
);

export default function TaskDrawer({ isOpen, onClose, editTask = null }) {
  const { createTask, updateTask } = useTasks();
  const [form, setForm] = useState(DEFAULTS);
  const [newSub, setNewSub] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editTask) {
      setForm({
        title: editTask.title || '',
        description: editTask.description || '',
        category: editTask.category || 'Personal',
        priority: editTask.priority || 'Medium',
        status: editTask.status || 'Todo',
        estimatedTime: editTask.estimatedTime || 30,
        deadline: editTask.deadline ? new Date(editTask.deadline) : null,
        tags: editTask.tags?.join(', ') || '',
        notes: editTask.notes || '',
        subtasks: editTask.subtasks || [],
      });
    } else {
      setForm(DEFAULTS);
    }
  }, [editTask, isOpen]);

  const set = f => v => setForm(p => ({ ...p, [f]: v?.target ? v.target.value : v }));

  const addSub = () => {
    if (!newSub.trim()) return;
    setForm(p => ({ ...p, subtasks: [...p.subtasks, { title: newSub.trim(), completed: false }] }));
    setNewSub('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      editTask ? await updateTask(editTask._id, payload) : await createTask(payload);
      onClose();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const inputSt = {
    width: '100%', padding: '9px 12px',
    background: 'var(--cream)', border: '1.5px solid var(--rule-dark)',
    color: 'var(--ink)', fontFamily: 'var(--font-body)', fontSize: '0.875rem',
    outline: 'none',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(26,22,18,0.5)', zIndex: 200, backdropFilter: 'blur(2px)' }}
          />

          {/* Drawer */}
          <motion.div
            className="task-drawer-panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            style={{
              position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 201,
              background: 'var(--cream)',
              borderTop: '2.5px solid var(--ink)',
              maxHeight: 'min(88vh, calc(100dvh - 8px))',
              display: 'flex', flexDirection: 'column',
              boxShadow: '0 -6px 40px rgba(26,22,18,0.2)',
            }}
          >
            {/* Drawer header */}
            <div className="task-drawer-header" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '16px 28px',
              borderBottom: '1.5px solid var(--rule)',
              background: 'var(--cream-dark)',
            }}>
              <div style={{ display: 'flex', align: 'center', gap: 16 }}>
                <span className="label-caps" style={{ color: 'var(--terracotta)' }}>Chronicle</span>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', marginLeft: 12 }}>
                  {editTask ? 'Edit Task' : 'New Task'}
                </span>
              </div>
              <button onClick={onClose} style={{
                background: 'none', border: '1.5px solid var(--rule-dark)',
                padding: '5px 8px', cursor: 'pointer', color: 'var(--ink-muted)',
                display: 'flex', alignItems: 'center',
              }}>
                <X size={15} />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="task-drawer-form" style={{ overflowY: 'auto', flex: 1, padding: '24px 28px' }}>
              <div className="task-drawer-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px 28px' }}>

                {/* Title — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label="Task Title *">
                    <input
                      className="input" value={form.title} onChange={set('title')}
                      placeholder="Describe what needs to be done…" required
                      style={{ ...inputSt, fontSize: '1.05rem', fontFamily: 'var(--font-display)', fontWeight: 600 }}
                      onFocus={e => e.target.style.borderColor = 'var(--ink)'}
                      onBlur={e => e.target.style.borderColor = 'var(--rule-dark)'}
                    />
                  </Field>
                </div>

                {/* Category */}
                <Field label="Category">
                  <select className="input select" value={form.category} onChange={set('category')} style={inputSt}>
                    {['Work','Study','Personal','Health','Finance','Other'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </Field>

                {/* Priority */}
                <Field label="Priority">
                  <select className="input select" value={form.priority} onChange={set('priority')} style={inputSt}>
                    {['Low','Medium','High','Urgent'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </Field>

                {/* Status */}
                <Field label="Status">
                  <select className="input select" value={form.status} onChange={set('status')} style={inputSt}>
                    {['Todo','In Progress','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </Field>

                {/* Deadline */}
                <Field label="Deadline">
                  <DatePicker
                    selected={form.deadline}
                    onChange={d => setForm(p => ({ ...p, deadline: d }))}
                    showTimeSelect dateFormat="dd MMM yyyy, HH:mm"
                    placeholderText="Set deadline…" isClearable minDate={new Date()}
                    customInput={<input className="input" style={inputSt} />}
                  />
                </Field>

                {/* Est time */}
                <Field label="Est. Time (min)">
                  <input type="number" className="input" style={inputSt}
                    value={form.estimatedTime} onChange={set('estimatedTime')} min={1} max={480} />
                </Field>

                {/* Tags */}
                <Field label="Tags (comma-separated)">
                  <input className="input" style={inputSt}
                    value={form.tags} onChange={set('tags')} placeholder="e.g. urgent, client" />
                </Field>

                {/* Description — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label="Description">
                    <textarea className="input" style={{ ...inputSt, minHeight: 72, resize: 'vertical' }}
                      value={form.description} onChange={set('description')}
                      placeholder="Optional context or details…" />
                  </Field>
                </div>

                {/* Subtasks — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label="Subtasks">
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input className="input" style={{ ...inputSt, flex: 1 }}
                        value={newSub} onChange={e => setNewSub(e.target.value)}
                        placeholder="Add subtask…"
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSub())} />
                      <button type="button" onClick={addSub}
                        style={{ background: 'var(--ink)', border: 'none', padding: '0 14px', color: 'var(--cream)', cursor: 'pointer' }}>
                        <Plus size={15} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {form.subtasks.map((s, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          padding: '7px 10px', background: 'var(--cream-dark)',
                          border: '1px solid var(--rule)',
                        }}>
                          <span style={{ flex: 1, fontSize: '0.83rem', color: 'var(--ink-soft)' }}>{s.title}</span>
                          <button type="button" onClick={() => setForm(p => ({ ...p, subtasks: p.subtasks.filter((_, j) => j !== i) }))}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', padding: 2 }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </Field>
                </div>

                {/* Notes — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label="Notes">
                    <textarea className="input" style={{ ...inputSt, minHeight: 56, resize: 'vertical' }}
                      value={form.notes} onChange={set('notes')} placeholder="Any additional notes…" />
                  </Field>
                </div>
              </div>

              {/* Actions */}
              <div className="task-drawer-actions" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24, paddingTop: 20, borderTop: '1.5px solid var(--rule)' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>

            <style>{`
              @media (max-width: 900px) {
                .task-drawer-form {
                  padding: 16px 14px !important;
                }

                .task-drawer-grid {
                  grid-template-columns: 1fr 1fr !important;
                  gap: 14px !important;
                }
              }

              @media (max-width: 640px) {
                .task-drawer-header {
                  padding: 12px 14px !important;
                }

                .task-drawer-grid {
                  grid-template-columns: 1fr !important;
                }

                .task-drawer-actions {
                  flex-direction: column-reverse;
                }

                .task-drawer-actions .btn {
                  width: 100%;
                  justify-content: center;
                }
              }
            `}</style>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
