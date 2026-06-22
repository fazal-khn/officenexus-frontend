import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { SocketProvider } from './contexts/SocketContext'
import DashboardLayout from './layouts/DashboardLayout'
import EditorLayout from './layouts/EditorLayout'
import AuthLayout from './layouts/AuthLayout'
import LoadingScreen from './components/common/LoadingScreen'

// Lazy-loaded pages (code splitting for performance)
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Files = lazy(() => import('./pages/Files'))
const Trash = lazy(() => import('./pages/Trash'))
const SharedWithMe = lazy(() => import('./pages/SharedWithMe'))
const Profile = lazy(() => import('./pages/Profile'))
const AdminPanel = lazy(() => import('./pages/AdminPanel'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'))
const TwoFactorSetup = lazy(() => import('./pages/auth/TwoFactorSetup'))
const DocumentEditor = lazy(() => import('./pages/editors/DocumentEditor'))
const SpreadsheetEditor = lazy(() => import('./pages/editors/SpreadsheetEditor'))
const PresentationEditor = lazy(() => import('./pages/editors/PresentationEditor'))

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (user) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <Suspense fallback={<LoadingScreen />}>
              <Routes>
                {/* Auth Routes */}
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                  <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                  <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
                  <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />
                </Route>

                {/* 2FA (requires partial auth) */}
                <Route path="/2fa-setup" element={<TwoFactorSetup />} />

                {/* Editor Routes (full-screen, no sidebar) */}
                <Route path="/doc/:id" element={
                  <ProtectedRoute>
                    <EditorLayout><DocumentEditor /></EditorLayout>
                  </ProtectedRoute>
                } />
                <Route path="/sheet/:id" element={
                  <ProtectedRoute>
                    <EditorLayout><SpreadsheetEditor /></EditorLayout>
                  </ProtectedRoute>
                } />
                <Route path="/ppt/:id" element={
                  <ProtectedRoute>
                    <EditorLayout><PresentationEditor /></EditorLayout>
                  </ProtectedRoute>
                } />

                {/* Dashboard Routes */}
                <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                  <Route index element={<Dashboard />} />
                  <Route path="files" element={<Files />} />
                  <Route path="files/:folderId" element={<Files />} />
                  <Route path="trash" element={<Trash />} />
                  <Route path="shared" element={<SharedWithMe />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin" element={
                  <AdminRoute>
                    <DashboardLayout><AdminPanel /></DashboardLayout>
                  </AdminRoute>
                } />

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                boxShadow: 'var(--shadow-lg)',
                fontSize: '14px',
              },
            }}
          />
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
