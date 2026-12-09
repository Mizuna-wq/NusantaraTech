import { Link } from 'react-router-dom';
import { Briefcase, Building2, ChevronRight, MapPin, Calendar } from 'lucide-react';
import { EMPLOYMENT_LABELS, formatDate, formatSalary } from '../utils/format.js';

export default function JobListItem({ job }) {
  const salary = formatSalary(job.salary_min, job.salary_max);

  return (
    <Link to={`/karir/${job.id}`} className="job-item">
      <div className="job-item-header">
        <h3 className="job-item-title">{job.title}</h3>
        <span className="job-item-company">
          <Building2 size={15} aria-hidden="true" />
          {job.company || job.department}
        </span>
      </div>
      <ul className="job-item-meta">
        <li className="job-item-meta-item">
          <MapPin size={15} aria-hidden="true" />
          {job.location}
        </li>
        <li className="job-item-meta-item">
          <Briefcase size={15} aria-hidden="true" />
          {EMPLOYMENT_LABELS[job.employment_type] || job.employment_type}
        </li>
        <li className="job-item-meta-item">
          <Calendar size={15} aria-hidden="true" />
          Diposting {formatDate(job.created_at)}
        </li>
      </ul>
      <div className="job-item-footer">
        {salary && (
          <span className="job-item-type">
            <Briefcase size={12} aria-hidden="true" />
            {salary}
          </span>
        )}
        <span className="job-item-arrow">
          <ChevronRight size={18} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}