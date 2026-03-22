import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { loginUser, registerUser } from '../api/auth';
import { getApiErrorMessage } from '../api/client';
import authStyles from '../styles/AuthPage.module.css';
import ui from '../styles/ui.module.css';
import { setAccessToken } from '../utils/auth';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const registerMutation = useMutation({
    mutationFn: registerUser,
  });

  const loginMutation = useMutation({
    mutationFn: loginUser,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !username.trim() || !password.trim()) {
      setError('Заполните все поля формы.');
      return;
    }

    try {
      await registerMutation.mutateAsync({
        email: email.trim(),
        username: username.trim(),
        password,
      });

      const token = await loginMutation.mutateAsync({
        email: email.trim(),
        password,
      });

      queryClient.clear();
      setAccessToken(token.access_token);
      navigate('/topics', { replace: true });
    } catch (requestError) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 400) {
        setError('Пользователь с таким email уже существует.');
        return;
      }

      setError(getApiErrorMessage(requestError, 'Не удалось зарегистрировать пользователя.'));
    }
  };

  const isSubmitting = registerMutation.isPending || loginMutation.isPending;

  return (
    <main className={authStyles.shell}>
      <section className={`${ui.panel} ${authStyles.card}`}>
        <div className={authStyles.header}>
          <p className={ui.eyebrow}>Interview Prep Tracker</p>
          <h1 className={ui.pageTitle}>Регистрация</h1>
          <p className={ui.bodyText}>
            Создайте аккаунт и сразу переходите к списку тем и интервью-вопросов.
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
            <span className={ui.fieldLabel}>Username</span>
            <input
              className={ui.input}
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Минимум 3 символа"
              autoComplete="username"
            />
          </label>

          <label className={ui.field}>
            <span className={ui.fieldLabel}>Пароль</span>
            <input
              className={ui.input}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Минимум 8 символов"
              autoComplete="new-password"
            />
          </label>

          {error && <p className={ui.error}>{error}</p>}

          <button type="submit" className={ui.primaryButton} disabled={isSubmitting}>
            {isSubmitting ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </button>
        </form>

        <p className={authStyles.footer}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </section>
    </main>
  );
}
