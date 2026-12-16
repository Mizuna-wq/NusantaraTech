import { useState, useEffect, useRef } from 'react';
import { Search, MapPin } from 'lucide-react';

const DEBOUNCE_MS = 300;

// Dipakai di beranda dan halaman karir. onSearch dipanggil secara otomatis (live search)
export default function SearchBar({ initialQ = '', initialLocation = '', showLocation = true, onSearch, large = false }) {
  const [q, setQ] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);
  const pendingRef = useRef(null);
  const isInitialMount = useRef(true);

  // Live search dengan debounce - hanya trigger saat user mengubah input
  useEffect(() => {
    // Bersihkan timeout sebelumnya
    if (pendingRef.current) clearTimeout(pendingRef.current);

    // Skip saat mount pertama (nilai dari props)
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Hanya panggil onSearch jika ada perubahan
    const hasInput = q.trim().length > 0 || (showLocation && location.trim().length > 0);

    if (hasInput || (!hasInput && q === '' && location === '')) {
      pendingRef.current = setTimeout(() => {
        onSearch({ q: q.trim(), location: showLocation ? location.trim() : initialLocation });
      }, DEBOUNCE_MS);
    }

    return () => {
      if (pendingRef.current) clearTimeout(pendingRef.current);
    };
  }, [q, location, onSearch, showLocation, initialLocation]);

  return (
    <form className={`searchbar ${large ? 'large' : ''}`} role="search">
      <label className="searchbar-field">
        <Search size={large ? 20 : 18} aria-hidden="true" />
        <span className="sr-only">Posisi atau skill</span>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Posisi atau skill"
        />
      </label>
      {showLocation && (
        <label className="searchbar-field">
          <MapPin size={large ? 20 : 18} aria-hidden="true" />
          <span className="sr-only">Lokasi</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Lokasi"
          />
        </label>
      )}
      <button type="button" className="btn btn-primary" onClick={() => onSearch({ q: q.trim(), location: showLocation ? location.trim() : initialLocation })}>
        Cari
      </button>
    </form>
  );
}
