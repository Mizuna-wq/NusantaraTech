import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, ChevronRight, Clock, FileText, Plus, Users, TrendingUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';
import { api } from '../../services/api.js';

export default function HRMonitorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api('/dashboard')
      .then((res) => {
        if (isMounted) {
          setData(res.data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Dashboard error:', err);
          setError(err.message || 'Gagal memuat dashboard');
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>Memuat dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#dc2626' }}>
        <h3>Terjadi Kesalahan</h3>
        <p>{error}</p>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '8px' }}>
          Pastikan backend berjalan di http://localhost:3000 dan user HR sudah login dengan company_id yang valid
        </p>
        <button onClick={() => window.location.reload()} style={{ marginTop: '12px', padding: '8px 16px' }}>
          Coba Lagi
        </button>
      </div>
    );
  }

  const stats = data?.stats || { total: 0, pending: 0, accepted: 0, rejected: 0 };
  const jobs = data?.jobs || [];
  const activities = data?.activities || [];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      {/* Header */}
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '24px',
        border: '1px solid #e5e7eb',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 4px 0', color: '#111827' }}>
            Dashboard HRD
          </h1>
          <p style={{ color: '#6b7280', margin: 0, fontSize: '0.9rem' }}>
            Kelola lowongan dan pelamar untuk perusahaan Anda
          </p>
        </div>
        <Link to="/hr/jobs/new" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 16px',
          backgroundColor: '#2563eb',
          color: '#fff',
          borderRadius: '6px',
          textDecoration: 'none',
          fontSize: '0.875rem',
          fontWeight: 600
        }}>
          <Plus size={16} /> Buat Lowongan
        </Link>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <StatCard icon={Users} color="#2563eb" value={stats.total} label="Total Lamaran" />
        <StatCard icon={Clock} color="#d97706" value={stats.pending} label="Dalam Proses" />
        <StatCard icon={CheckCircle2} color="#059669" value={stats.accepted} label="Diterima" />
        <StatCard icon={TrendingUp} color="#7c3aed" value={jobs.length} label="Lowongan Aktif" />
      </div>

      {/* Lowongan */}
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        marginBottom: '24px',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0, color: '#111827' }}>Lowongan Perusahaan</h2>
        </div>
        <div style={{ padding: '16px 20px' }}>
          {jobs.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', margin: '20px 0' }}>Belum ada lowongan aktif.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {jobs.map(job => (
                <Link key={job.id} to={`/hr/jobs/${job.id}`} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: 'inherit',
                  background: '#f9fafb'
                }}>
                  <div>
                    <strong style={{ fontSize: '1rem', color: '#111827' }}>{job.title}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '4px' }}>
                      {job.department} · {job.location} · {job.employment_type}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      background: '#dbeafe',
                      color: '#1d4ed8'
                    }}>
                      {job.applicant_count || 0} pelamar
                    </span>
                    <ChevronRight size={18} style={{ color: '#9ca3af' }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pelamar Terbaru */}
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0, color: '#111827' }}>Pelamar Terbaru</h2>
          {activities.length > 0 && (
            <Link to="/hr/applicants" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none', fontSize: '0.875rem' }}>
              Lihat Semua
            </Link>
          )}
        </div>
        <div style={{ padding: '16px 20px' }}>
          {activities.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', margin: '20px 0' }}>Belum ada pelamar.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {activities.map(item => (
                <Link key={item.id} to={`/hr/applicants/${item.id}`} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: 'inherit',
                  background: '#f9fafb'
                }}>
                  <div>
                    <strong style={{ fontSize: '1rem', color: '#111827' }}>{item.full_name}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '4px' }}>
                      {item.job_title} · {item.department}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      background: item.status === 'accepted' ? '#d1fae5' : item.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                      color: item.status === 'accepted' ? '#059669' : item.status === 'rejected' ? '#dc2626' : '#d97706'
                    }}>
                      {item.status}
                    </span>
                    <ChevronRight size={18} style={{ color: '#9ca3af' }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, color, value, label }) {
  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    }}>
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '10px',
        background: `${color}15`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none'
      }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
          {value.toLocaleString()}
        </div>
        <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '2px' }}>
          {label}
        </div>
      </div>
    </div>
  );
}