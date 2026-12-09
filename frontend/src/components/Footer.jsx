import { Mail, MapPin, Phone, Linkedin, Twitter, Github, Shield, Globe, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../utils/constants.js';

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* Brand Column */}
            <div className="footer-brand">
              <Link to="/" className="footer-logo" aria-label="Talentry - Beranda">
                <span className="logo-mark" aria-hidden="true">T</span>
                <span className="logo-text">Talentry</span>
              </Link>
              <p className="brand-tagline">Platform rekrutmen modern yang menghubungkan talenta Indonesia dengan perusahaan terkemuka. Cepat, cerdas, dan transparan.</p>
              <div className="social-links" role="list" aria-label="Media sosial">
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                  <Linkedin size={20} aria-hidden="true" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Twitter (X)">
                  <Twitter size={20} aria-hidden="true" />
                </a>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="GitHub">
                  <Github size={20} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Navigation: Untuk Pelamar */}
            <nav className="footer-nav" aria-label="Navigasi Pelamar">
              <h3>Untuk Pelamar</h3>
              <ul>
                <li><Link to="/karir">Lowongan Kerja</Link></li>
                <li><Link to="/karir?type=internship">Program Internship</Link></li>
                <li><Link to="/register">Buat Akun Gratis</Link></li>
                <li><Link to="/login">Masuk ke Dashboard</Link></li>
                <li><Link to="/candidate/profile">Kelola Profil</Link></li>
                <li><Link to="/candidate/cv">Upload & Kelola CV</Link></li>
                <li><Link to="/candidate/applications">Lacak Lamaran</Link></li>
              </ul>
            </nav>

            {/* Navigation: Untuk Perusahaan */}
            <nav className="footer-nav" aria-label="Navigasi Perusahaan">
              <h3>Untuk Perusahaan</h3>
              <ul>
                <li><Link to="/register?role=hr">Daftar Perusahaan</Link></li>
                <li><Link to="/hr/dashboard">Dashboard HR</Link></li>
                <li><Link to="/hr/jobs/new">Buat Lowongan Baru</Link></li>
                <li><Link to="/hr/applicants">Kelola Pelamar</Link></li>
                <li><Link to="/hr/company">Profil Perusahaan</Link></li>
                <li><Link to="/hr/jobs">Kelola Lowongan</Link></li>
              </ul>
            </nav>

            {/* Navigation: Tentang Kami */}
            <nav className="footer-nav" aria-label="Tentang Kami">
              <h3>Tentang Talentry</h3>
              <ul>
                <li><Link to="/tentang-kami">Tentang Kami</Link></li>
                <li><Link to="/blog">Blog & Tips Karir</Link></li>
                <li><Link to="/kontak">Hubungi Kami</Link></li>
                <li><Link to="#faq">Pertanyaan Umum (FAQ)</Link></li>
                <li><Link to="#mitra">Menjadi Mitra</Link></li>
                <li><Link to="#karir-kami">Karir di Talentry</Link></li>
                <li><Link to="#press">Pers & Media</Link></li>
              </ul>
            </nav>

            {/* Contact & Newsletter */}
            <div className="footer-contact" aria-labelledby="contact-title">
              <h3 id="contact-title">Hubungi Kami</h3>
              <address className="contact-info">
                <div className="contact-item">
                  <MapPin size={18} aria-hidden="true" />
                  <span>Jl. Merdeka No. 45, Jakarta Pusat, DKI Jakarta 10111</span>
                </div>
                <div className="contact-item">
                  <Mail size={18} aria-hidden="true" />
                  <a href="mailto:hello@talentry.id">hello@talentry.id</a>
                </div>
                <div className="contact-item">
                  <Phone size={18} aria-hidden="true" />
                  <a href="tel:+622112345678">+62 21 1234 5678</a>
                </div>
              </address>
              <div className="newsletter">
                <h4>Newsletter Karir Mingguan</h4>
                <p>Dapatkan lowongan terbaru, tips karir, & insight industri langsung di inbox Anda.</p>
                <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); alert('Fitur newsletter coming soon! Terima kasih untuk minatnya.'); }}>
                  <label htmlFor="newsletter-email" className="sr-only">Email Anda</label>
                  <input type="email" id="newsletter-email" placeholder="Masukkan email Anda" required autoComplete="email" />
                  <button type="submit" className="btn btn-primary" aria-label="Berlangganan newsletter">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </button>
                </form>
                <p className="privacy-note">Dengan berlangganan, Anda setuju dengan <a href="#privacy">Kebijakan Privasi</a> kami. No spam, unsubscribe kapan saja.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom - Legal & Certifications */}
      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-content">
            <p className="copyright">&copy; {new Date().getFullYear()} Talentry. Seluruh hak cipta dilindungi.</p>

            <nav className="footer-legal" aria-label="Tautan hukum & kebijakan">
              <ul>
                <li><Link to="#privacy">Kebijakan Privasi</Link></li>
                <li><Link to="#terms">Syarat & Ketentuan</Link></li>
                <li><Link to="#cookies">Kebijakan Cookie</Link></li>
                <li><Link to="#security">Keamanan Data</Link></li>
                <li><Link to="#accessibility">Aksesibilitas</Link></li>
              </ul>
            </nav>

            <div className="footer-badges" aria-label="Sertifikasi keamanan & standar">
              <span className="badge-item" title="ISO 27001 Certified">
                <Shield size={14} aria-hidden="true" /> ISO 27001
              </span>
              <span className="badge-item" title="PDPA Compliant">
                <Globe size={14} aria-hidden="true" /> PDPA Compliant
              </span>
              <span className="badge-item" title="SSL/TLS Encrypted">
                <CheckCircle2 size={14} aria-hidden="true" /> SSL Secured
              </span>
              <span className="badge-item" title="GDPR Ready">
                <CheckCircle2 size={14} aria-hidden="true" /> GDPR Ready
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Made with love indicator */}
      <div className="footer-credit">
        <div className="container">
          <p>Dibangun dengan <span className="heart" aria-hidden="true">♥</span> untuk talenta Indonesia</p>
        </div>
      </div>
    </footer>
  );
}