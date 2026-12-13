import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { shortDate } from '../format.js';

// Moves an employer may make (Appendix D). The database re-checks every one of them.
const NEXT = {
  Submitted: ['Under Review'],
  'Under Review': ['Shortlisted', 'Rejected'],
  Shortlisted: ['Interview', 'Rejected'],
  Interview: ['Offered', 'Rejected'],
  Offered: ['Hired', 'Rejected'],
};
const dateTime = (d) => (d ? new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '');

export default function ApplicationReview() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api(`/applications/${id}`).then((x) => { setD(x); setError(''); }).catch((e) => setError(e.message));
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function move(status) {
    setBusy(true);
    setError('');
    try {
      await api(`/applications/${id}/status`, { method: 'PATCH', body: { status, note: note.trim() || null } });
      setNote('');
      load();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  if (!d) return error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>;
  const { application: a, candidate: c } = d;
  const actions = NEXT[a.status] || [];

  return (
    <div className="detail">
      <div className="detail-main">
        <Link to={`/employer/jobs/${a.job_id}/applications`} className="muted">← Applicants</Link>
        <h1>{c?.first_name} {c?.last_name}</h1>
        <p className="company big">Applied for {a.job_title}</p>
        <p className="muted">{c?.current_job_title || 'No title'} · {c?.years_of_experience ?? 0} yrs · {c?.email}</p>
        {c?.professional_summary && <p className="prewrap">{c.professional_summary}</p>}

        {d.resume && <p>Résumé: <a href={d.resume.file_url} target="_blank" rel="noreferrer">{d.resume.file_name}</a></p>}
        {a.cover_letter && (<><h3>Cover letter</h3><p className="prewrap">{a.cover_letter}</p></>)}

        {d.answers.length > 0 && (
          <>
            <h3>Screening answers</h3>
            {d.answers.map((x, i) => (
              <div key={i} className="qa"><p className="muted small">{x.question_text}</p><p>{x.answer_text}</p></div>
            ))}
          </>
        )}

        <h3>Timeline</h3>
        <ul className="timeline">
          {d.history.map((h, i) => (
            <li key={i}>
              <StatusBadge status={h.status} /> <span className="muted small">{dateTime(h.changed_at)} · {h.first_name} {h.last_name}</span>
              {h.change_note && <div className="small">{h.change_note}</div>}
            </li>
          ))}
        </ul>

        {d.interviews.length > 0 && (
          <>
            <h3>Interviews</h3>
            <ul>{d.interviews.map((i) => <li key={i.interview_id}>{i.type_name} · {dateTime(i.scheduled_start)} · {i.interview_mode.replace('_', ' ').toLowerCase()} · {i.interview_status.toLowerCase()}</li>)}</ul>
          </>
        )}
        {d.offers.length > 0 && (
          <>
            <h3>Offers</h3>
            <ul>{d.offers.map((o) => <li key={o.offer_id}>{o.offered_salary ? `${o.currency_code} ${o.offered_salary.toLocaleString()}` : 'No salary'} · {o.employment_type.replace('_', ' ').toLowerCase()} · {o.offer_status.toLowerCase()} (issued {shortDate(o.offer_date)})</li>)}</ul>
          </>
        )}
      </div>

      <aside className="detail-side">
        <div className="card">
          <p className="muted small">Current status</p>
          <p><StatusBadge status={a.status} /></p>
          {actions.length === 0 ? (
            <p className="muted small">{['Hired', 'Rejected', 'Withdrawn'].includes(a.status) ? 'This application is closed.' : 'No further actions.'}</p>
          ) : (
            <>
              <label>Note (optional)
                <textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Visible in the timeline" />
              </label>
              {actions.map((s) => (
                <button key={s} className={`btn btn-block ${s === 'Rejected' ? 'btn-danger' : ''}`} disabled={busy} onClick={() => move(s)} style={{ marginBottom: 8 }}>
                  {s === 'Under Review' ? 'Start review' : s === 'Rejected' ? 'Reject' : `Move to ${s}`}
                </button>
              ))}
            </>
          )}
          {error && <p className="error">{error}</p>}
        </div>
      </aside>
    </div>
  );
}
