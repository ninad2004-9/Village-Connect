import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import ServiceDetailPage from './pages/ServiceDetailPage'
import ForumPage from './pages/ForumPage'
import ComplaintsPage from './pages/ComplaintsPage'
import AdminDashboard from './pages/AdminDashboard'

function AppRoutes() {
  const { user, isAdmin } = useAuth()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route
            path="/login"
            element={
              user
                ? <Navigate to={isAdmin ? '/admin' : '/complaints'} replace />
                : <LoginPage />
            }
          />

          {/* Protected: users */}
          <Route path="/complaints" element={
            <ProtectedRoute><ComplaintsPage /></ProtectedRoute>
          } />

          {/* Protected: admin only */}
          <Route path="/admin" element={
            <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
          } />

          {/* Shared — accessible when logged in */}
          <Route path="/" element={<HomePage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          <Route path="/forum" element={<ForumPage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to={user ? (isAdmin ? '/admin' : '/complaints') : '/login'} replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
