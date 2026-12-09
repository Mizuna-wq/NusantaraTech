import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';
import { getHomePath } from '../../utils/navigation.js';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const from = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={getHomePath(user, from)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="container auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" width="48" height="48">
              <rect width="32" height="32" rx="8" fill="url(#grad)"/>
              <path d="M16 10L22 16L16 22" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2563eb"/>
                  <stop offset="100%" stopColor="#7c3aed"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1>Masuk ke Talentry</h1>
          <p className="muted">Masuk untuk melanjutkan ke dashboard Anda</p>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field field-icon">
            <span className="field-label">Email</span>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" aria-hidden="true" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="nama@email.com"
                required
              />
            </div>
          </label>

          <label className="field field-icon">
            <span className="field-label">Password</span>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" aria-hidden="true" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                required
              />
            </div>
          </label>

          {error && <p className="alert alert-error" role="alert">{error}</p>}

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={submitting}>
            <LogIn size={18} aria-hidden="true" /> {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="auth-switch">
          Belum punya akun? <Link className="text-link" to="/register" state={{ from }}>Daftar gratis</Link>
        </p>
      </div>
    </div>
  );
}