import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TopicDetailsPage from './pages/TopicDetailsPage';
import TopicsPage from './pages/TopicsPage';
import { useAccessToken } from './utils/auth';

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const token = useAccessToken();

  if (token) {
    return <Navigate to="/topics" replace />;
  }

  return <>{children}</>;
}

function RootRedirect() {
  const token = useAccessToken();

  return <Navigate to={token ? '/topics' : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/topics" element={<TopicsPage />} />
        <Route path="/topics/:id" element={<TopicDetailsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
