import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Clock, TrendingUp, CheckCircle2, Shield, Users, Target, Zap, ArrowRight, Star, SearchX } from 'lucide-react';
import SearchBar from '../../components/SearchBar.jsx';
import JobListItem from '../../components/JobListItem.jsx';
import { Loading, EmptyState, ErrorMessage } from '../../components/States.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { COMPANY } from '../../utils/constants.js';

const DEBOUNCE_MS = 300;

export default function Home() {
  const navigate = useNavigate();
  const latest = useFetch('/jobs?limit=6');
  const popular = useFetch('/jobs?sort=popular&limit=5');

  // Live search state
  const [searchTerm, setSearchTerm] = useState('');
  const pendingRef = useRef(null);

  // Fetch search results dengan debounce
  const [searchQuery, setSearchQuery] = useState(null);

  useEffect(() => {
    if (pendingRef.current) clearTimeout(pendingRef.current);

    if (!searchTerm.trim()) {
      setSearchQuery(null);
      return;
    }

    pendingRef.current = setTimeout(() => {
      setSearchQuery(new URLSearchParams({ q: searchTerm.trim(), limit: 10 }).toString());
    }, DEBOUNCE_MS);

    return () => clearTimeout(pendingRef.current);
  }, [searchTerm]);

  const searchResults = useFetch(searchQuery ? `/jobs?${searchQuery}` : null);

  // Handler untuk redirect ke karir (gunakan untuk tombol "Lihat semua" atau di mobile)
  function goToKarir() {
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    navigate(`/karir?${params}`);
  }

  const popularJobs = popular.data?.jobs || [];

  const features = [
    {
      icon: Zap,
      title: 'Lamaran Cepat',
      description: 'Kirim lamaran hanya dalam hitungan detik. Upload CV sekali, gunakan untuk banyak lowongan.'
    },
    {
      icon: Target,
      title: 'Rekomendasi Cerdas',
      description: 'AI menganalisis CV & skill Anda untuk merekomendasikan lowongan paling relevan.'
    },
    {
      icon: Shield,
      title: 'Data Terlindungi',
      description: 'Enkripsi end-to-end, CV hanya terlihat HR yang Anda lamar. GDPR & PDPA compliant.'
    },
    {
      icon: Users,
      title: 'Jaringan Luas',
      description: 'Akses ribuan lowongan dari perusahaan terkemuka di berbagai industri.'
    }
  ];

  const stats = [
    { value: '1,240+', label: 'Lowongan Aktif' },
    { value: '85%', label: 'Tingkat Keberhasilan' },
    { value: '500+', label: 'Perusahaan Mitra' },
    { value: '50K+', label: 'Kandidat Terdaftar' }
  ];

  const howItWorks = [
    { step: '01', title: 'Buat Profil', description: 'Daftar gratis, lengkapi profil, dan upload CV Anda sekali saja.' },
    { step: '02', title: 'Temukan Lowongan', description: 'Cari posisi impian dengan filter cerdas atau biarkan AI yang merekomendasikan.' },
    { step: '03', title: 'Lamar & Pantau', description: 'Kirim lamaran satu klik, pantau status real-time dari dashboard pribadi.' }
  ];

  const testimonials = [
    {
      name: 'Ahmad Rizky',
      role: 'Data Scientist di DataVision',
      quote: 'Proses lamaran sangat cepat. CV saya dibaca AI dan direkomendasikan ke lowongan yang benar-benar cocok. Diterima dalam 2 minggu!',
      avatar: 'AR'
    },
    {
      name: 'Siti Nurhaliza',
      role: 'Financial Analyst di FinTech Synergy',
      quote: 'Dashboard pelamar sangat informatif. Saya bisa lihat status lamaran real-time tanpa perlu nunggu email. Sangat user-friendly.',
      avatar: 'SN'
    },
    {
      name: 'Budi Santoso',
      role: 'Business Analyst di Innovate Labs',
      quote: 'Fitur rekomendasi lowongan berbasis skill dari CV sangat membantu. Menemukan posisi yang tidak saya sadar cocok dengan background saya.',
      avatar: 'BS'
    }
  ];

  return (
    <>
      {/* ========== HERO SECTION ========== */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <div className="hero-card">
            <div className="hero-content">
              <span className="hero-badge">Platform Rekrutmen Modern untuk Talenta Indonesia</span>
              <h1 id="hero-title">Temukan Karir Impianmu di <span className="highlight">Talentry</span></h1>
              <p className="hero-text">
                Ribuan lowongan kerja & internship dari perusahaan terkemuka.
                Lamaran satu klik, rekomendasi AI, dan tracking status real-time.
              </p>
              <SearchBar onSearch={({ q }) => setSearchTerm(q)} large />
              <div className="hero-trust">
                <div className="trust-logos">
                  <span className="muted small">Dipercaya oleh tim HR di:</span>
                  <div className="logo-row">
                    <span className="partner-badge">DataVision Solutions</span>
                    <span className="partner-badge">FinTech Synergy</span>
                    <span className="partner-badge">Innovate Labs</span>
                    <span className="partner-badge">+500 lainnya</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="dashboard-preview">
                <div className="preview-header">
                  <div className="preview-dots"><span></span><span></span><span></span></div>
                  <span className="preview-url">talentry.id/dashboard</span>
                </div>
                <div className="preview-content">
                  <div className="preview-stats">
                    <div className="stat"><span className="stat-value">24</span><span className="stat-label">Lamaran</span></div>
                    <div className="stat"><span className="stat-value">8</span><span className="stat-label">Wawancara</span></div>
                    <div className="stat"><span className="stat-value">3</span><span className="stat-label">Diterima</span></div>
                  </div>
                  <div className="preview-chart" aria-label="Progress chart">
                    <svg viewBox="0 0 200 100" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="grad" x1="0%" y1="100%" x2="0%" y2="0%">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.3"/>
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0"/>
                        </linearGradient>
                      </defs>
                      <path d="M10,90 L30,60 L50,70 L70,40 L90,50 L110,25 L130,35 L150,15 L170,20 L190,10" stroke="#2563eb" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M10,90 L30,60 L50,70 L70,40 L90,50 L110,25 L130,35 L150,15 L170,20 L190,10 L190,90 L10,90 Z" fill="url(#grad)"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-shape" aria-hidden="true"></div>
      </section>

      {/* ========== STATS BAR ========== */}
      <section className="stats-bar" aria-label="Statistik platform">
        <div className="container">
          <div className="stats-grid">
            {stats.map((item, i) => (
              <div key={i} className="stat-item">
                <div className="stat-number">{item.value}</div>
                <div className="stat-label">{item.label}</div>
                {i < stats.length - 1 && <div className="stat-divider" aria-hidden="true" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FEATURES ========== */}
      <section className="section features-section" aria-labelledby="features-title">
        <div className="container">
          <header className="section-header">
            <h2 id="features-title">Kenapa Ribuan Talenta Memilih Talentry?</h2>
            <p className="section-subtitle">Platform rekrutmen yang dirancang untuk memudahkan perjalanan karir Anda</p>
          </header>
          <div className="features-grid">
            {features.map((feature, i) => (
              <article key={i} className="feature-card">
                <div className="feature-icon">
                  <feature.icon size={24} aria-hidden="true" />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section className="section how-it-works" aria-labelledby="how-title">
        <div className="container">
          <header className="section-header">
            <h2 id="how-title">Cara Kerja Talentry</h2>
            <p className="section-subtitle">Tiga langkah sederhana menuju karir impian Anda</p>
          </header>
          <div className="steps-wrapper">
            {howItWorks.map((step, i) => (
              <div key={i} className="step-card">
                <div className="step-number">{step.step}</div>
                <div className="step-content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                {i < howItWorks.length - 1 && <ArrowRight className="step-arrow" size={24} aria-hidden="true" />}
              </div>
            ))}
          </div>
          <div className="cta-center">
            <Link to="/register" className="btn btn-primary btn-lg">
              Mulai Sekarang <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========== POPULAR JOBS ========== */}
      {popularJobs.length > 0 && (
        <section className="section popular-jobs" aria-labelledby="popular-title">
          <div className="container">
            <header className="section-header">
              <h2 id="popular-title" className="heading-icon"><TrendingUp size={20} aria-hidden="true" /> Posisi Populer Saat Ini</h2>
              <Link to="/karir" className="text-link">Lihat semua lowongan <ArrowRight size={16} aria-hidden="true" /></Link>
            </header>
            <div className="chips-carousel">
              {popularJobs.map((job) => (
                <Link key={job.id} to={`/karir/${job.id}`} className="chip-chip">
                  <span className="chip-title">{job.title}</span>
                  <span className="chip-meta">{job.company} · {job.location}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========== LATEST JOBS ========== */}
      <section className="section latest-jobs" aria-labelledby="latest-title">
        <div className="container">
          <header className="section-header">
            <h2 id="latest-title" className="heading-icon"><Clock size={20} aria-hidden="true" /> Lowongan Terbaru</h2>
            <Link to="/karir" className="text-link">Lihat semua lowongan <ArrowRight size={16} aria-hidden="true" /></Link>
          </header>

          {latest.loading && <Loading label="Memuat lowongan..." />}
          {latest.error && <ErrorMessage message={latest.error} onRetry={latest.reload} />}
          {latest.data && latest.data.jobs.length === 0 && (
            <EmptyState
              icon={Briefcase}
              title="Belum ada lowongan yang dibuka"
              text="Lowongan baru akan tampil di sini setelah dipublikasikan oleh tim HR."
            />
          )}
          {latest.data && latest.data.jobs.length > 0 && (
            <div className="job-list">
              {latest.data.jobs.map((job) => <JobListItem key={job.id} job={job} />)}
            </div>
          )}
        </div>
      </section>

      {/* ========== TESTIMONIALS ========== */}
      <section className="section testimonials" aria-labelledby="testimonials-title">
        <div className="container">
          <header className="section-header">
            <h2 id="testimonials-title">Kata Para Talenta</h2>
            <p className="section-subtitle">Pengalaman nyata dari kandidat yang menemukan karir mereka di Talentry</p>
          </header>
          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <article key={i} className="testimonial-card">
                <div className="testimonial-rating">
                  {[...Array(5)].map((_, j) => <Star key={j} size={16} fill="currentColor" className="star-filled" aria-hidden="true" />)}
                </div>
                <blockquote className="testimonial-quote">"{t.quote}"</blockquote>
                <footer className="testimonial-author">
                  <div className="author-avatar">{t.avatar}</div>
                  <div className="author-info">
                    <cite>{t.name}</cite>
                    <span>{t.role}</span>
                  </div>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CTA SECTION ========== */}
      <section className="cta-section" aria-labelledby="cta-title">
        <div className="container">
          <div className="cta-card">
            <h2 id="cta-title">Siap Memulai Perjalanan Karir Baru?</h2>
            <p>Bergabunglah dengan 50.000+ talenta yang telah menemukan posisi impian mereka di Talentry. Gratis selamanya untuk pelamar.</p>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-light btn-lg">
                Daftar Gratis <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/karir" className="btn btn-outline-light btn-lg">
                Lihat Lowongan
              </Link>
            </div>
            <p className="cta-note">Tidak perlu kartu kredit · Daftar dalam 60 detik · Batalkan kapan saja</p>
          </div>
        </div>
      </section>

      {/* ========== SEARCH RESULTS (Live Search) ========== */}
      {searchTerm.trim() && (
        <section className="section search-results section-last" aria-labelledby="search-results-title">
          <div className="container">
            <header className="section-header">
              <h2 id="search-results-title">Hasil Pencarian untuk "{searchTerm}"</h2>
              {searchResults.loading ? (
                <span className="muted">Mencari...</span>
              ) : (
                <Link to="/karir" className="text-link" onClick={goToKarir}>
                  Lihat semua hasil <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </header>

            {searchResults.error && (
              <ErrorMessage message={searchResults.error} onRetry={searchResults.reload} />
            )}

            {searchResults.data && searchResults.data.jobs.length === 0 && (
              <EmptyState
                icon={SearchX}
                title="Tidak ada hasil yang cocok"
                text="Coba kata kunci lain atau kata yang lebih umum."
              />
            )}

            {searchResults.data && searchResults.data.jobs.length > 0 && (
              <>
                <div className="job-list">
                  {searchResults.data.jobs.map((job) => (
                    <JobListItem key={job.id} job={job} />
                  ))}
                </div>
                <p className="muted result-count">{searchResults.data.pagination?.total || searchResults.data.jobs.length} hasil ditemukan</p>
              </>
            )}
          </div>
        </section>
      )}
    </>
  );
}