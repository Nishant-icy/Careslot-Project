import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { errMsg } from '../api';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const u = await (isLogin ? login(f) : register(f));
      nav(u.role === 'admin' ? '/admin' : '/doctors');
    } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>{isLogin ? 'Log in' : 'Create your account'}</h1>
      <p className="muted">{isLogin ? 'See your appointments and book new ones.' : 'Book visits with doctors in a few taps.'}</p>
      {!isLogin && <label>Full name<input value={f.name} onChange={set('name')} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
      <label>Password<input type="password" minLength={6} value={f.password} onChange={set('password')} required /></label>
      {err && <p className="error" role="alert">{err}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}</button>
      <p className="muted">{isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Already registered? <Link to="/login">Log in</Link></>}</p>
    </form>
  );
}
