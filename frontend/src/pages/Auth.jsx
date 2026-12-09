import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth';
import { errMsg } from '../api';

const loginRoles = ['patient', 'doctor', 'admin'];
const registrationRoles = ['patient', 'doctor'];

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  const allowedRoles = isLogin ? loginRoles : registrationRoles;
  const [role, setRole] = useState(allowedRoles.includes(requestedRole) ? requestedRole : 'patient');
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', specialization: '', phone: '', experience: 0, fee: 0, bio: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((prev) => ({ ...prev, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const body = isLogin
        ? { email: f.email, password: f.password, role }
        : { ...f, role, experience: Number(f.experience), fee: Number(f.fee) };
      const u = await (isLogin ? login(body) : register(body));
      nav(u.role === 'admin' ? '/admin' : u.role === 'doctor' ? '/doctor' : '/doctors');
    } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>{isLogin ? 'Log in' : 'Create your account'}</h1>
      <p className="muted">{isLogin ? 'Choose your account type to continue.' : 'Book visits with doctors in a few taps.'}</p>
      <div className="tabs auth-roles" role="group" aria-label="Account type">
        {allowedRoles.map((accountRole) => (
          <button key={accountRole} type="button" className={role === accountRole ? 'on' : ''} aria-pressed={role === accountRole} onClick={() => { setRole(accountRole); setErr(''); }}>
            {accountRole === 'admin' ? 'Admin' : accountRole[0].toUpperCase() + accountRole.slice(1)}
          </button>
        ))}
      </div>
      {!isLogin && <label>Full name<input value={f.name} onChange={set('name')} autoComplete="name" required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></label>
      <label>Password<input type="password" minLength={6} value={f.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} required /></label>
      {!isLogin && role === 'doctor' && <>
        <label>Specialization<input value={f.specialization} onChange={set('specialization')} required /></label>
        <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} /></label>
        <label>Experience (years)<input type="number" min="0" value={f.experience} onChange={set('experience')} /></label>
        <label>Consultation fee (₹)<input type="number" min="0" value={f.fee} onChange={set('fee')} /></label>
        <label>About you<textarea rows="3" value={f.bio} onChange={set('bio')} /></label>
        <p className="muted">Doctor profiles are reviewed by an admin before appearing in the directory.</p>
      </>}
      {err && <p className="error" role="alert">{err}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : role === 'doctor' ? 'Register as doctor' : 'Create account'}</button>
      <p className="muted">
        {isLogin
          ? role === 'admin'
            ? 'Admin accounts are created by the system administrator.'
            : <>New here? <Link to={`/register?role=${role}`}>Register as {role}</Link></>
          : <>Already registered? <Link to={`/login?role=${role}`}>Log in as {role}</Link></>}
      </p>
    </form>
  );
}
