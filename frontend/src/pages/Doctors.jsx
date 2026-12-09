import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function Doctors() {
  const [docs, setDocs] = useState([]); const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true); const [err, setErr] = useState('');
  const [sel, setSel] = useState(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true); setErr('');
      try { setDocs((await api.get('/doctors', { params: { q } })).data); }
      catch (e) { setErr(errMsg(e)); } finally { setLoading(false); }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <div className="head"><h1>Find a doctor</h1>
        <input className="search" placeholder="Search by name or specialty" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {err && <p className="error" role="alert">{err}</p>}
      {loading ? <p className="muted">Loading doctors…</p> : !docs.length ? <p className="muted">No doctors match “{q}”. Try another name or specialty.</p> : (
        <div className="grid">{docs.map((d) => (
          <article className="card" key={d._id}>
            <h3>{d.name}</h3><p className="spec">{d.specialization}</p>
            <p className="muted">{d.experience} yrs experience · ₹{d.fee} per visit</p>
            {d.bio && <p>{d.bio}</p>}
            <button onClick={() => setSel(d)}>Book appointment</button>
          </article>))}</div>)}
      {sel && <BookModal doctor={sel} onClose={() => setSel(null)} />}
    </>
  );
}

function BookModal({ doctor, onClose }) {
  const nav = useNavigate();
  const [date, setDate] = useState(today()); const [time, setTime] = useState('');
  const [reason, setReason] = useState(''); const [booked, setBooked] = useState([]);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [loadingSlots, setLS] = useState(false);

  useEffect(() => {
    setTime(''); setLS(true);
    api.get(`/doctors/${doctor._id}/booked`, { params: { date } })
      .then((r) => setBooked(r.data)).catch((e) => setErr(errMsg(e))).finally(() => setLS(false));
  }, [date, doctor._id]);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await api.post('/appointments', { doctor: doctor._id, date, time, reason }); nav('/my-appointments'); }
    catch (x) { setErr(errMsg(x)); setBusy(false); }
  };
  return (
    <div className="overlay" onClick={onClose}>
      <form className="panel modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Book {doctor.name}</h2><p className="muted">{doctor.specialization} · ₹{doctor.fee}</p>
        <label>Date<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <div><span className="lbl">Time</span>
          {loadingSlots ? <p className="muted">Checking availability…</p> : (
            <div className="slots">{doctor.slots.map((s) => (
              <button type="button" key={s} disabled={booked.includes(s)} className={'slot' + (time === s ? ' on' : '')} onClick={() => setTime(s)}>{s}</button>))}</div>)}
        </div>
        <label>Reason for visit<textarea rows="2" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
        {err && <p className="error" role="alert">{err}</p>}
        <div className="row"><button type="button" className="ghost" onClick={onClose}>Close</button><button disabled={!time || busy}>{busy ? 'Booking…' : 'Confirm booking'}</button></div>
      </form>
    </div>
  );
}
