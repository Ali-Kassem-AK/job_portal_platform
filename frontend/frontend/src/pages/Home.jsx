import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import JobCard from '../components/JobCard.jsx';

export default function Home() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/jobs?limit=6').then(setData).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <section className="hero">
        <h1>{user ? `Welcome back, ${user.firstName}` : 'Find your next opportunity'}</h1>
        <p>Browse open positions from verified companies, or post a job and find your next hire.</p>
        {!user && (
          <div className="hero-actions">
            <Link to="/register" className="btn">Create an account</Link>
            <Link to="/login" className="btn btn-outline">Log in</Link>
          </div>
        )}
      </section>

      <h2>Latest jobs {data && <small className="muted">({data.total} open)</small>}</h2>
      {error && <p className="error">Could not load jobs: {error}</p>}
      {!data && !error && <p className="muted">Loading…</p>}
      <div className="grid">
        {data?.jobs.map((j) => <JobCard key={j.job_id} job={j} />)}
      </div>
      <p><Link to="/jobs" className="btn btn-outline">Browse all jobs →</Link></p>
    </>
  );
}
