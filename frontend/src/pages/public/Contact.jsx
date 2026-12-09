import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { DEFAULT_COMPANY } from '../../utils/constants.js';

export default function Contact() {
  const company = DEFAULT_COMPANY;
  return (
    <div className="container container-narrow page-section">
      <h1>Kontak</h1>
      <p className="lead">Pertanyaan seputar lowongan atau lamaran dapat dikirim ke tim HR kami.</p>
      <div className="panel">
        <dl className="facts facts-icons">
          <div><Mail size={18} aria-hidden="true" /><dt>Email</dt><dd>{company.email}</dd></div>
          <div><Phone size={18} aria-hidden="true" /><dt>Telepon</dt><dd>{company.phone}</dd></div>
          <div><MapPin size={18} aria-hidden="true" /><dt>Alamat</dt><dd>{company.address}</dd></div>
          <div><Clock size={18} aria-hidden="true" /><dt>Jam layanan</dt><dd>Senin - Jumat, 09:00 - 18:00 WIB</dd></div>
        </dl>
      </div>
    </div>
  );
}
