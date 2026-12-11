import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { StudyFlowProvider } from './context/StudyFlowContext.jsx';
import { TimerProvider } from './pages/FocusTimer/FocusTimer.js';
import AppLayout from './components/AppLayout/AppLayout.jsx';
import Auth from './pages/Auth/Auth.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import Tasks from './pages/Tasks/Tasks.jsx';
import Schedule from './pages/Schedule/Schedule.jsx';
import Calendar from './pages/Calendar/Calendar.jsx';
import FocusTimer from './pages/FocusTimer/FocusTimer.jsx';
import GPA from './pages/GPA/GPA.jsx';
import Settings from './pages/Settings/Settings.jsx';

function Gate() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Keyed by user id so every account gets its own isolated data.
  return (
    <StudyFlowProvider key={user.id} userId={user.id}>
      <TimerProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="focus" element={<FocusTimer />} />
            <Route path="gpa" element={<GPA />} />
            <Route path="settings" element={<Settings />} />
            <Route path="login" element={<Navigate to="/" replace />} />
            <Route path="register" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </TimerProvider>
    </StudyFlowProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
