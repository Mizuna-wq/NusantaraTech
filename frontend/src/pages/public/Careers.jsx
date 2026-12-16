import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX, X } from 'lucide-react';
import SearchBar from '../../components/SearchBar.jsx';
import JobListItem from '../../components/JobListItem.jsx';
import Pagination from '../../components/Pagination.jsx';
import { Loading, EmptyState, ErrorMessage } from '../../components/States.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { EMPLOYMENT_LABELS } from '../../utils/format.js';

const PAGE_SIZE = 8;
const DEBOUNCE_MS = 300;

export default function Careers() {
  const [params, setParams] = useSearchParams();

  const q = params.get('q') || '';
  const type = params.get('type') || '';
  const location = params.get('location') || '';
  const department = params.get('department') || '';
  const page = Number(params.get('page')) || 1;

  const filters = useFetch('/jobs/filters');

  // Live search state - untuk pencarian cepat tanpa immediate URL change
  const [liveQuery, setLiveQuery] = useState(q);
  const [liveLocation, setLiveLocation] = useState('');

  // Apply debounced search ke URL params
  useEffect(() => {
    // Skip jika nilai live state sama dengan params URL (sudah sinkron)
    if (!liveQuery && !liveLocation) return;

    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (liveQuery.trim()) {
        next.set('q', liveQuery.trim());
      } else {
        next.delete('q');
      }
      if (liveLocation.trim()) {
        next.set('location', liveLocation.trim());
      } else {
        next.delete('location');
      }
      // Reset ke halaman pertama
      next.delete('page');
      setParams(next);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [liveQuery, liveLocation]);

  const query = useMemo(() => {
    const searchParams = new URLSearchParams({ page, limit: PAGE_SIZE });
    if (q) searchParams.set('q', q);
    if (type) searchParams.set('type', type);
    if (location) searchParams.set('location', location);
    if (department) searchParams.set('department', department);
    return searchParams;
  }, [page, q, type, location, department]);

  const { data, loading, error, reload } = useFetch(`/jobs?${query}`);

  // Handler untuk filter dropdown
  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next);
  }

  // Live search handler - untuk SearchBar
  function handleLiveSearch({ q: newQ, location: newLoc }) {
    setLiveQuery(newQ);
    setLiveLocation(newLoc || '');
  }

  // Reset semua filter
  function resetFilters() {
    setParams(new URLSearchParams());
    setLiveQuery('');
    setLiveLocation('');
  }

  // Lokasi dari pencarian di beranda bisa berupa teks bebas, jadi tetap dimasukkan ke pilihan
  const locations = [...new Set([...(filters.data?.locations || []), ...(location ? [location] : [])])];
  const hasFilter = q || type || location || department;

  return (
    <div className="container page-section">
      <h1>Lowongan Talentry</h1>
      <p className="muted page-intro">Cari posisi yang sesuai dengan keahlian dan minat Anda.</p>

      <SearchBar
        initialQ={q}
        initialLocation={location}
        showLocation={false}
        onSearch={handleLiveSearch}
      />

      <div className="filters">
        <label className="field">
          <span>Jenis pekerjaan</span>
          <select value={type} onChange={(e) => updateFilter('type', e.target.value)}>
            <option value="">Semua jenis</option>
            {Object.entries(EMPLOYMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Lokasi</span>
          <select value={location} onChange={(e) => updateFilter('location', e.target.value)}>
            <option value="">Semua lokasi</option>
            {locations.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Department</span>
          <select value={department} onChange={(e) => updateFilter('department', e.target.value)}>
            <option value="">Semua department</option>
            {(filters.data?.departments || []).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        {hasFilter && (
          <button className="btn btn-ghost btn-sm filters-reset" onClick={resetFilters}>
            <X size={16} aria-hidden="true" /> Hapus filter
          </button>
        )}
      </div>

      {loading && <Loading label="Memuat lowongan..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {data && data.jobs.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="Tidak ada lowongan yang cocok"
          text={hasFilter ? 'Coba kata kunci lain atau hapus filter yang aktif.' : 'Belum ada lowongan yang dibuka saat ini.'}
        >
          {hasFilter && (
            <button className="btn btn-outline btn-sm" onClick={resetFilters}>Hapus filter</button>
          )}
        </EmptyState>
      )}

      {data && data.jobs.length > 0 && (
        <>
          <p className="muted result-count">{data.pagination.total} lowongan ditemukan</p>
          <div className="job-list">
            {data.jobs.map((job) => <JobListItem key={job.id} job={job} />)}
          </div>
          <Pagination
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onChange={(n) => {
              const next = new URLSearchParams(params);
              if (n > 1) next.set('page', String(n));
              else next.delete('page');
              setParams(next);
              window.scrollTo({ top: 0 });
            }}
          />
        </>
      )}
    </div>
  );
}