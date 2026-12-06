import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailsPage } from './pages/JobDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { CandidateDashboardPage } from './pages/CandidateDashboardPage';
import { CandidateProfilePage } from './pages/CandidateProfilePage';
import { CandidateApplicationsPage } from './pages/CandidateApplicationsPage';
import { EmployerDashboardPage } from './pages/EmployerDashboardPage';
import { EmployerCompanyPage } from './pages/EmployerCompanyPage';
import { EmployerJobFormPage } from './pages/EmployerJobFormPage';
import { EmployerApplicantsPage } from './pages/EmployerApplicantsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <div className="flex min-h-screen flex-col bg-slate-50">
              <Navbar />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/jobs" element={<JobsPage />} />
                  <Route path="/jobs/:id" element={<JobDetailsPage />} />

                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                  <Route
                    path="/candidate/dashboard"
                    element={
                      <ProtectedRoute roles={['candidate']}>
                        <CandidateDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/candidate/profile"
                    element={
                      <ProtectedRoute roles={['candidate']}>
                        <CandidateProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/candidate/applications"
                    element={
                      <ProtectedRoute roles={['candidate']}>
                        <CandidateApplicationsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/employer/dashboard"
                    element={
                      <ProtectedRoute roles={['employer']}>
                        <EmployerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/company"
                    element={
                      <ProtectedRoute roles={['employer']}>
                        <EmployerCompanyPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/jobs/new"
                    element={
                      <ProtectedRoute roles={['employer']}>
                        <EmployerJobFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/jobs/:id/edit"
                    element={
                      <ProtectedRoute roles={['employer']}>
                        <EmployerJobFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/jobs/:id/applicants"
                    element={
                      <ProtectedRoute roles={['employer', 'admin']}>
                        <EmployerApplicantsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/notifications"
                    element={
                      <ProtectedRoute>
                        <NotificationsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </div>
              <Footer />
            </div>
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
