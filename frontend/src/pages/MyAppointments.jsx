import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function MyAppointments() {
  const [list, setList] = useState([]); const [loading, setLoading] = useState(true); const [err, setErr] = useState('');
  const load = () => api.get('/appointments').then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try { await api.patch(`/appointments/${id}/cancel`); load(); } catch (e) { setErr(errMsg(e)); }
  };
  return (
    <>
      <h1>My appointments</h1>
      {err && <p className="error" role="alert">{err}</p>}
      {loading ? <p className="muted">Loading your appointments…</p> : !list.length ? <p className="muted">You have no appointments yet. <Link to="/doctors">Find a doctor</Link> to book one.</p> : (
        <div className="list">{list.map((a) => (
          <div className="card row between" key={a._id}>
            <div><h3>{a.doctor?.name || 'Doctor removed'}</h3><p className="muted">{a.doctor?.specialization}</p>
              <p>{a.date} at {a.time}</p>{a.reason && <p className="muted">{a.reason}</p>}</div>
            <div className="right"><span className={`tag ${a.status}`}>{a.status}</span>
              {['pending', 'confirmed'].includes(a.status) && <button className="ghost" onClick={() => cancel(a._id)}>Cancel</button>}</div>
          </div>))}</div>)}
    </>
  );
}
