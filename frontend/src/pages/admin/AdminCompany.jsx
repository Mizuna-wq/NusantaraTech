import { Clock, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { DEFAULT_COMPANY as PLATFORM_COMPANY } from '../../utils/constants.js';

// Talentry adalah platform multi-tenant, admin mengelola semua perusahaan.
export default function AdminCompany() {
  return (
    <>
      <div className="page-head"><h1>Tentang Platform Talentry</h1></div>
      <section className="panel panel-narrow">
        <h2>Platform Rekrutmen Talentry</h2>
        <p className="muted">
          Talentry adalah platform lowongan kerja pihak ketiga yang menghubungkan kandidat dengan
          perusahaan partner. Platform ini mendukung tiga peran utama: Admin, HR, dan Kandidat.
        </p>

        <h3>Fitur Utama</h3>
        <ul className="bullet-list" style={{ marginBottom: '24px' }}>
          <li>Multi-tenant: Setiap perusahaan memiliki workspace terpisah</li>
          <li>Upload CV dengan ekstraksi otomatis skill, ijazah, dan sertifikat</li>
          <li>Rekomendasi lowongan berbasis skill matching</li>
          <li>Tracking status lamaran lengkap dengan timeline</li>
        </ul>

        <h3>Kontak Platform</h3>
        <dl className="facts facts-icons">
          <div><Mail size={18} aria-hidden="true" /><dt>Email</dt><dd>{PLATFORM_COMPANY.email}</dd></div>
          <div><Phone size={18} aria-hidden="true" /><dt>Telepon</dt><dd>{PLATFORM_COMPANY.phone}</dd></div>
          <div><MapPin size={18} aria-hidden="true" /><dt>Alamat</dt><dd>{PLATFORM_COMPANY.address}</dd></div>
          <div><Clock size={18} aria-hidden="true" /><dt>Jam layanan</dt><dd>Senin-Minggu: 24 jam</dd></div>
        </dl>

        <h3 style={{ marginTop: '24px' }}>Pengelolaan Perusahaan</h3>
        <p className="muted small">
          Untuk mengelola data perusahaan yang terdaftar, lihat <a href="/admin/dashboard" className="text-link">Dashboard Admin</a>.
        </p>
        <p className="muted small">Untuk mengubah informasi kontak platform, edit file <code>frontend/src/utils/constants.js</code>.</p>
      </section>
    </>
  );
}