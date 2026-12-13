import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { shortDate } from '../format.js';

// Allowed publication transitions (Appendix D) -> button label
const ACTIONS = {
  DRAFT: [['PUBLISHED', 'Publish'], ['ARCHIVED', 'Archive']],
  PUBLISHED: [['CLOSED', 'Close'], ['ARCHIVED', 'Archive']],
  CLOSED: [['PUBLISHED', 'Reopen'], ['ARCHIVED', 'Archive']],
  ARCHIVED: [],
};

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/employer/jobs').then(setJobs).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function changeStatus(job, status) {
    setError('');
    try {
      await api(`/jobs/${job.job_id}/status`, { method: 'PATCH', body: { publication_status: status } });
      load();
    } catch (e) { setError(e.message); }
  }

  return (
    <>
      <div className="page-head">
        <h2>Employer dashboard</h2>
        <Link to="/employer/jobs/new" className="btn">+ Post a job</Link>
      </div>
      {error && <p className="error">{error}</p>}
      {!jobs && !error && <p className="muted">Loading…</p>}
      {jobs?.length === 0 && <p className="muted">No jobs yet. Post your first one.</p>}
      <div className="list">
        {jobs?.map((j) => (
          <div key={j.job_id} className="card row-card">
            <div>
              <h3><Link to={`/jobs/${j.job_id}`}>{j.job_title}</Link></h3>
              <p className="company">{j.company_name}</p>
              <p className="muted small">
                <span className={`badge pub-${j.publication_status.toLowerCase()}`}>{j.publication_status}</span>{' '}
                {j.posted_at ? `Posted ${shortDate(j.posted_at)}` : 'Not published yet'}
                {j.application_deadline ? ` · deadline ${shortDate(j.application_deadline)}` : ''}
              </p>
            </div>
            <div className="right">
              <Link to={`/employer/jobs/${j.job_id}/applications`} className="btn btn-outline">
                Applicants ({j.applications})
              </Link>
              {ACTIONS[j.publication_status].map(([status, label]) => (
                <button key={status} className="btn btn-outline" onClick={() => changeStatus(j, status)}>{label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
