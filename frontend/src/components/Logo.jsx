import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Talentry, ke beranda">
      <span className="logo-mark" aria-hidden="true">T</span>
      <span className="logo-text">Talentry</span>
    </Link>
  );
}
