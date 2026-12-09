import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function DoctorPortal() {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const doctor = (await api.get('/doctors/me')).data;
        setProfile(doctor);
        if (doctor.approved) setAppointments((await api.get('/appointments')).data);
      } catch (e) { setErr(errMsg(e)); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <>
      <h1>Doctor portal</h1>
      {err && <p className="error" role="alert">{err}</p>}
      {loading ? <p className="muted">Loading your profile…</p> : profile && <>
        <section className="panel">
          <h2>{profile.name}</h2>
          <p className="spec">{profile.specialization}</p>
          {profile.approved
            ? <p className="muted">Your profile is approved and visible in the doctor directory.</p>
            : <p className="muted">Your profile is awaiting admin approval. It won’t appear in the public directory until approved.</p>}
        </section>
        {profile.approved && <>
          <h2>Appointments</h2>
          {!appointments.length ? <p className="muted">You have no appointments yet.</p> : (
            <div className="list">{appointments.map((appointment) => (
              <article className="card row between" key={appointment._id}>
                <div>
                  <h3>{appointment.patient?.name || 'Patient'}</h3>
                  <p className="muted">{appointment.patient?.email}</p>
                  <p>{appointment.date} at {appointment.time}</p>
                  {appointment.reason && <p className="muted">{appointment.reason}</p>}
                </div>
                <span className={`tag ${appointment.status}`}>{appointment.status}</span>
              </article>
            ))}</div>
          )}
        </>}
      </>}
    </>
  );
}
