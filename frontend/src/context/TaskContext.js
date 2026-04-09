import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { tasksAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Ctx = createContext(null);

const reducer = (s, a) => {
  switch (a.type) {
    case 'LOADING':  return { ...s, loading: true };
    case 'SET':      return { ...s, tasks: a.tasks, total: a.total, loading: false };
    case 'ADD':      return { ...s, tasks: [a.task, ...s.tasks], total: s.total + 1 };
    case 'UPD':      return { ...s, tasks: s.tasks.map(t => t._id === a.task._id ? a.task : t) };
    case 'DEL':      return { ...s, tasks: s.tasks.filter(t => t._id !== a.id), total: Math.max(0, s.total - 1) };
    case 'ERROR':    return { ...s, loading: false, error: a.error };
    default:         return s;
  }
};

export const TaskProvider = ({ children }) => {
  const [s, dispatch] = useReducer(reducer, { tasks: [], total: 0, loading: false, error: null });

  const fetchTasks = useCallback(async (p = {}) => {
    dispatch({ type: 'LOADING' });
    try {
      const r = await tasksAPI.getAll(p);
      dispatch({ type: 'SET', tasks: r.data.tasks, total: r.data.total });
    } catch (e) {
      dispatch({ type: 'ERROR', error: e.message });
    }
  }, []);

  const createTask = useCallback(async d => {
    const r = await tasksAPI.create(d);
    dispatch({ type: 'ADD', task: r.data.task });
    toast.success('Task added.');
    return r.data.task;
  }, []);

  const updateTask = useCallback(async (id, d) => {
    const r = await tasksAPI.update(id, d);
    dispatch({ type: 'UPD', task: r.data.task });
    toast.success('Task updated.');
    return r.data.task;
  }, []);

  const updateStatus = useCallback(async (id, status) => {
    const r = await tasksAPI.updateStatus(id, status);
    dispatch({ type: 'UPD', task: r.data.task });
    if (status === 'Completed') toast.success('Task complete ✓');
    return r.data.task;
  }, []);

  const deleteTask = useCallback(async id => {
    await tasksAPI.delete(id);
    dispatch({ type: 'DEL', id });
    toast.success('Task removed.');
  }, []);

  return (
    <Ctx.Provider value={{ ...s, fetchTasks, createTask, updateTask, updateStatus, deleteTask }}>
      {children}
    </Ctx.Provider>
  );
};

export const useTasks = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTasks outside TaskProvider');
  return c;
};
