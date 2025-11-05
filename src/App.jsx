import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './components/layouts/DashboardLayout'
import RequireAuth from './roles/RequireAuth'
import RequireRole from './roles/RequireRole'
import Events from './pages/Events'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import CreateEvent from './pages/CreateEvent'
import MyBookings from './pages/MyBookings'
import Dashboard from './pages/Dashboard'
import Expos from './pages/Expos'
import CreateExpo from './pages/CreateExpo'
import ExpoDetail from './pages/ExpoDetail'
import ExhibitorApply from './pages/ExhibitorApply'
import Messages from './pages/Messages'
import Feedback from './pages/Feedback'
import OrganizerDashboard from './pages/OrganizerDashboard'
import ManageExpo from './pages/ManageExpo'
import ExhibitorProfile from './pages/ExhibitorProfile'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

export default function App() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/reset" element={<ResetPassword />} />

      {/* Protected Routes with Dashboard Layout */}
      <Route element={
        <RequireAuth>
          <DashboardLayout />
        </RequireAuth>
      }>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/new" element={<CreateEvent />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/expos" element={<Expos />} />
        <Route path="/expos/new" element={
          <RequireRole roles={['organizer', 'admin']}>
            <CreateExpo />
          </RequireRole>
        } />
        <Route path="/expos/:id" element={<ExpoDetail />} />
        <Route path="/exhibitors/apply" element={
          <RequireRole roles={['exhibitor', 'admin']}>
            <ExhibitorApply />
          </RequireRole>
        } />
        <Route path="/messages" element={<Messages />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/organizer" element={
          <RequireRole roles={['organizer', 'admin']}>
            <OrganizerDashboard />
          </RequireRole>
        } />
        <Route path="/organizer/expos/:id/manage" element={
          <RequireRole roles={['organizer', 'admin']}>
            <ManageExpo />
          </RequireRole>
        } />
        <Route path="/exhibitor/profile" element={
          <RequireRole roles={['exhibitor', 'admin']}>
            <ExhibitorProfile />
          </RequireRole>
        } />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
