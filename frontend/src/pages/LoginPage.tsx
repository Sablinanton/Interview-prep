import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { loginUser } from '../api/auth';
import { getApiErrorMessage } from '../api/client';
import authStyles from '../styles/AuthPage.module.css';
import ui from '../styles/ui.module.css';
import { setAccessToken } from '../utils/auth';

interface LoginLocationState {
  from?: {
    pathname?: string;
  };
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: loginUser,
  });

  const fromPath = (location.state as LoginLocationState | null)?.from?.pathname ?? '/topics';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Заполните email и пароль.');
      return;
    }

    try {
      const token = await loginMutation.mutateAsync({
        email: email.trim(),
        password,
      });

      queryClient.clear();
      setAccessToken(token.access_token);
      navigate(fromPath, { replace: true });
    } catch (requestError) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 400) {
        setError('Неверный email или пароль.');
        return;
      }

      setError(getApiErrorMessage(requestError, 'Не удалось выполнить вход.'));
    }
  };

  return (
    <main className={authStyles.shell}>
      <section className={`${ui.panel} ${authStyles.card}`}>
        <div className={authStyles.header}>
          <p className={ui.eyebrow}>Interview Prep Tracker</p>
          <h1 className={ui.pageTitle}>Вход в аккаунт</h1>
          <p className={ui.bodyText}>
            Храните темы подготовки, вопросы и прогресс по ним в одном месте.
          </p>
        </div>

        <form className={authStyles.form} onSubmit={handleSubmit}>
          <label className={ui.field}>
            <span className={ui.fieldLabel}>Email</span>
            <input
              className={ui.input}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label className={ui.field}>
            <span className={ui.fieldLabel}>Пароль</span>
            <input
              className={ui.input}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Не менее 8 символов"
              autoComplete="current-password"
            />
          </label>

          {error && <p className={ui.error}>{error}</p>}

          <button type="submit" className={ui.primaryButton} disabled={loginMutation.isPending}>
            {loginMutation.isPending ? 'Входим...' : 'Войти'}
          </button>
        </form>

        <p className={authStyles.footer}>
          Нет аккаунта? <Link to="/register">Создать</Link>
        </p>
      </section>
    </main>
  );
}
