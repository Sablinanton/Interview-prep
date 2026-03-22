import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router-dom';

import { getCurrentUser } from '../api/auth';
import ui from '../styles/ui.module.css';
import { useAccessToken } from '../utils/auth';
import type { User } from '../types/auth';

interface ProtectedOutletContext {
  currentUser: User;
}

export const useCurrentUser = () => useOutletContext<ProtectedOutletContext>();

export default function ProtectedRoute() {
  const token = useAccessToken();
  const location = useLocation();

  const { data: currentUser, isLoading, isError } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isLoading) {
    return (
      <main className={ui.stateShell}>
        <section className={`${ui.panel} ${ui.loadingPanel}`}>
          <div className={ui.spinner} />
          <p className={ui.bodyText}>Проверяем сессию...</p>
        </section>
      </main>
    );
  }

  if (isError || !currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet context={{ currentUser }} />;
}
