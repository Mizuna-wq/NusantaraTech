import { useState, useMemo } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { UserPlus, Check, X, Mail, Phone, Lock, User, Building2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';
import { getHomePath } from '../../utils/navigation.js';
import { COMPANIES } from '../../utils/constants.js';

const PASSWORD_RULES = [
  { label: 'Minimal 8 karakter', test: (p) => p.length >= 8 },
  { label: 'Huruf besar (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'Huruf kecil (a-z)', test: (p) => /[a-z]/.test(p) },
  { label: 'Angka (0-9)', test: (p) => /[0-9]/.test(p) },
];

export default function Register() {
  const { user, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    role: 'candidate',
    company_id: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const passwordChecks = useMemo(() =>
    PASSWORD_RULES.map(rule => ({ ...rule, passed: rule.test(form.password) }))
  , [form.password]);

  const allPassed = passwordChecks.every(r => r.passed);
  const passwordsMatch = form.password === form.confirm_password && form.password.length > 0;
  const canSubmit = allPassed && passwordsMatch && form.full_name && form.email && form.phone && (form.role !== 'hr' || form.company_id);

  if (user) return <Navigate to={getHomePath(user, from)} replace />;

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await register(form);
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
          <h1>Buat Akun Baru</h1>
          <p className="muted">Daftar untuk melamar, kelola CV, atau buat lowongan</p>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="field field-icon" style={{ flex: 1 }}>
              <span className="field-label">Nama lengkap</span>
              <div className="input-wrapper">
                <User size={18} className="input-icon" aria-hidden="true" />
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  autoComplete="name"
                  placeholder="Nama lengkap"
                  required
                />
              </div>
            </label>
            <label className="field field-icon" style={{ flex: 1 }}>
              <span className="field-label">Email</span>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  placeholder="nama@email.com"
                  required
                />
              </div>
            </label>
          </div>

          <label className="field field-icon">
            <span className="field-label">Nomor HP</span>
            <div className="input-wrapper">
              <Phone size={18} className="input-icon" aria-hidden="true" />
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="081234567890"
                autoComplete="tel"
                required
              />
            </div>
          </label>

          <div className="form-row">
            <label className="field field-icon" style={{ flex: 1 }}>
              <span className="field-label">Password</span>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" aria-hidden="true" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  required
                />
              </div>
              {passwordFocused && form.password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    {PASSWORD_RULES.map((_, i) => (
                      <div
                        key={i}
                        className={`strength-segment ${passwordChecks[i].passed ? 'passed' : ''}`}
                      />
                    ))}
                  </div>
                  <ul className="strength-rules">
                    {passwordChecks.map((rule, i) => (
                      <li key={i} className={rule.passed ? 'passed' : ''}>
                        <span className="rule-icon">{rule.passed ? <Check size={14} /> : <X size={14} />}</span>
                        <span className="rule-text">{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </label>
            <label className="field field-icon" style={{ flex: 1 }}>
              <span className="field-label">Konfirmasi Password</span>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" aria-hidden="true" />
                <input
                  type="password"
                  name="confirm_password"
                  value={form.confirm_password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  placeholder="Ulangi password"
                  required
                />
                {form.confirm_password && (
                  <span className={`match-indicator ${passwordsMatch ? 'match' : 'mismatch'}`}>
                    {passwordsMatch ? <Check size={16} /> : <X size={16} />}
                  </span>
                )}
              </div>
            </label>
          </div>

          <label className="field field-icon">
            <span className="field-label">Daftar sebagai</span>
            <div className="input-wrapper select-wrapper">
              <User size={18} className="input-icon" aria-hidden="true" />
              <select name="role" value={form.role} onChange={handleChange} required>
                <option value="">Pilih peran...</option>
                <option value="candidate">Pelamar / Kandidat</option>
                <option value="hr">HRD (pegawai HR perusahaan)</option>
              </select>
            </div>
          </label>

          {form.role === 'hr' && (
            <label className="field field-icon">
              <span className="field-label">Perusahaan</span>
              <div className="input-wrapper select-wrapper">
                <Building2 size={18} className="input-icon" aria-hidden="true" />
                <select name="company_id" value={form.company_id} onChange={handleChange} required>
                  <option value="">Pilih perusahaan...</option>
                  {COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </label>
          )}

          {error && <p className="alert alert-error" role="alert">{error}</p>}

          <button
            className="btn btn-primary btn-block btn-lg"
            type="submit"
            disabled={submitting || !canSubmit}
            aria-disabled={submitting || !canSubmit}
          >
            <UserPlus size={18} aria-hidden="true" /> {submitting ? 'Memproses...' : 'Buat Akun'}
          </button>
        </form>

        <p className="auth-switch">
          Sudah punya akun? <Link className="text-link" to="/login" state={{ from }}>Masuk</Link>
        </p>
      </div>
    </div>
  );
}