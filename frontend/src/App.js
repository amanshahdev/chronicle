import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppShell from './components/layout/AppShell';

const LoginPage     = lazy(() => import('./pages/LoginPage'));
const SignupPage     = lazy(() => import('./pages/SignupPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TasksPage     = lazy(() => import('./pages/TasksPage'));
const AIPlannerPage = lazy(() => import('./pages/AIPlannerPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const CalendarPage  = lazy(() => import('./pages/CalendarPage'));
const HistoryPage   = lazy(() => import('./pages/HistoryPage'));

const Spinner = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--cream)' }}>
    <div style={{ width: 24, height: 24, border: '2px solid var(--rule-dark)', borderTopColor: 'var(--ink)', borderRadius: '50%' }} className="anim-spin" />
  </div>
);

const Guard = ({ children, requireAuth }) => {
  const { authed, loading } = useAuth();
  if (loading) return <Spinner />;
  if (requireAuth && !authed) return <Navigate to="/login" replace />;
  if (!requireAuth && authed) return <Navigate to="/dashboard" replace />;
  return children;
};

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/login"  element={<Guard><LoginPage /></Guard>} />
        <Route path="/signup" element={<Guard><SignupPage /></Guard>} />
        <Route path="/" element={<Guard requireAuth><AppShell /></Guard>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"  element={<DashboardPage />} />
          <Route path="tasks"      element={<TasksPage />} />
          <Route path="ai-planner" element={<AIPlannerPage />} />
          <Route path="analytics"  element={<AnalyticsPage />} />
          <Route path="calendar"   element={<CalendarPage />} />
          <Route path="history"    element={<HistoryPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
