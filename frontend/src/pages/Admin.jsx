import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function Admin() {
  const [tab, setTab] = useState('appointments');
  return (<>
    <h1>Admin</h1>
    <div className="tabs"><button className={tab === 'appointments' ? 'on' : ''} onClick={() => setTab('appointments')}>Appointments</button>
      <button className={tab === 'doctors' ? 'on' : ''} onClick={() => setTab('doctors')}>Doctors</button></div>
    {tab === 'appointments' ? <Appointments /> : <DoctorsAdmin />}
  </>);
}

function Appointments() {
  const [list, setList] = useState([]); const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true); const [err, setErr] = useState('');
  const load = () => { setLoading(true); api.get('/appointments', { params: { status } }).then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false)); };
  useEffect(load, [status]);

  const change = async (id, s) => { try { await api.patch(`/appointments/${id}/status`, { status: s }); load(); } catch (e) { setErr(errMsg(e)); } };
  const del = async (id) => { if (window.confirm('Delete this appointment permanently?')) try { await api.delete(`/appointments/${id}`); load(); } catch (e) { setErr(errMsg(e)); } };
  const resched = async (a) => {
    const date = window.prompt('New date (YYYY-MM-DD)', a.date); if (!date) return;
    const time = window.prompt('New time (HH:mm)', a.time); if (!time) return;
    try { await api.put(`/appointments/${a._id}`, { date, time }); load(); } catch (e) { setErr(errMsg(e)); }
  };
  return (<>
    <label className="inline">Show <select value={status} onChange={(e) => setStatus(e.target.value)}>
      <option value="">all</option>{['pending', 'confirmed', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></label>
    {err && <p className="error" role="alert">{err}</p>}
    {loading ? <p className="muted">Loading appointments…</p> : !list.length ? <p className="muted">No appointments found for this filter.</p> : (
      <div className="scroll"><table><thead><tr><th>Patient</th><th>Doctor</th><th>When</th><th>Reason</th><th>Status</th><th></th></tr></thead>
        <tbody>{list.map((a) => (<tr key={a._id}>
          <td>{a.patient?.name}<br /><span className="muted">{a.patient?.email}</span></td>
          <td>{a.doctor?.name || '—'}</td><td>{a.date}<br />{a.time}</td><td>{a.reason}</td>
          <td><select className={`tag ${a.status}`} value={a.status} disabled={a.status === 'cancelled'} onChange={(e) => change(a._id, e.target.value)}>
            {['pending', 'confirmed', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></td>
          <td className="acts"><button className="ghost" onClick={() => resched(a)}>Reschedule</button><button className="ghost danger" onClick={() => del(a._id)}>Delete</button></td>
        </tr>))}</tbody></table></div>)}
  </>);
}

const empty = { name: '', specialization: '', email: '', phone: '', experience: 0, fee: 0, bio: '', slots: '09:00, 10:00, 11:00, 14:00, 15:00, 16:00' };

function DoctorsAdmin() {
  const [docs, setDocs] = useState([]); const [f, setF] = useState(empty); const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const load = () => api.get('/doctors').then((r) => setDocs(r.data)).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const body = { ...f, experience: +f.experience, fee: +f.fee, slots: f.slots.split(',').map((s) => s.trim()).filter(Boolean) };
    try { editing ? await api.put(`/doctors/${editing}`, body) : await api.post('/doctors', body); setF(empty); setEditing(null); load(); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  const edit = (d) => { setEditing(d._id); setF({ ...d, slots: d.slots.join(', ') }); window.scrollTo(0, 0); };
  const del = async (d) => {
    const accountWarning = d.user ? ' This will also remove their doctor login account.' : '';
    if (window.confirm(`Delete ${d.name}?${accountWarning}`)) try { await api.delete(`/doctors/${d._id}`); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const approve = async (d) => {
    setErr('');
    try { await api.patch(`/doctors/${d._id}/approve`); load(); }
    catch (x) { setErr(errMsg(x)); }
  };
  const visibleDocs = docs.filter((d) => filter === 'all' || (filter === 'pending' ? d.approved === false : d.approved !== false));

  return (<>
    <form className="panel formgrid" onSubmit={submit}>
      <h2>{editing ? 'Edit doctor' : 'Add a doctor'}</h2>
      <label>Name<input value={f.name} onChange={set('name')} required /></label>
      <label>Specialization<input value={f.specialization} onChange={set('specialization')} required /></label>
      <label>Email<input type="email" value={f.email || ''} onChange={set('email')} /></label>
      <label>Phone<input value={f.phone || ''} onChange={set('phone')} /></label>
      <label>Experience (years)<input type="number" min="0" value={f.experience} onChange={set('experience')} /></label>
      <label>Fee (₹)<input type="number" min="0" value={f.fee} onChange={set('fee')} /></label>
      <label className="wide">Time slots (comma separated, HH:mm)<input value={f.slots} onChange={set('slots')} /></label>
      <label className="wide">Bio<textarea rows="2" value={f.bio} onChange={set('bio')} /></label>
      {err && <p className="error wide" role="alert">{err}</p>}
      <div className="row wide"><button disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add doctor'}</button>
        {editing && <button type="button" className="ghost" onClick={() => { setEditing(null); setF(empty); }}>Cancel edit</button>}</div>
    </form>
    <label className="inline">Show <select value={filter} onChange={(e) => setFilter(e.target.value)}>
      <option value="all">all doctors</option><option value="pending">pending approval</option><option value="approved">approved</option></select></label>
    {err && <p className="error" role="alert">{err}</p>}
    {loading ? <p className="muted">Loading doctors…</p> : (
      <div className="scroll"><table><thead><tr><th>Name</th><th>Specialty</th><th>Experience</th><th>Fee</th><th>Review status</th><th></th></tr></thead>
        <tbody>{visibleDocs.map((d) => (<tr key={d._id}><td>{d.name}</td><td>{d.specialization}</td><td>{d.experience} yrs</td><td>₹{d.fee}</td>
          <td><span className={`tag ${d.approved === false ? 'pending' : 'completed'}`}>{d.approved === false ? 'Pending' : 'Approved'}</span></td>
          <td className="acts">{d.approved === false && <button onClick={() => approve(d)}>Approve</button>}<button className="ghost" onClick={() => edit(d)}>Edit</button><button className="ghost danger" onClick={() => del(d)}>Delete</button></td></tr>))}</tbody></table></div>)}
  </>);
}
