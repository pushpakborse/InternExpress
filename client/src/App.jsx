import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { GuestRoutes, ProtectedRoutes } from './components/AccessRoutes.jsx';
import Layout from './components/Layout.jsx';
import AuthProvider from './context/AuthProvider.jsx';
import ApplicationDetailsPage from './pages/ApplicationDetailsPage.jsx';
import ApplicationsPage from './pages/ApplicationsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EditApplicationPage from './pages/EditApplicationPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NewApplicationPage from './pages/NewApplicationPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoutes />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<ProtectedRoutes />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/applications" element={<ApplicationsPage />} />
              <Route path="/applications/new" element={<NewApplicationPage />} />
              <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
              <Route path="/applications/:id/edit" element={<EditApplicationPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
