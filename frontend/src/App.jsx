import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import Auth from './pages/Auth';
import Doctors from './pages/Doctors';
import MyAppointments from './pages/MyAppointments';
import Admin from './pages/Admin';
import DoctorPortal from './pages/DoctorPortal';

function Guard({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const home = user?.role === 'admin' ? '/admin' : user?.role === 'doctor' ? '/doctor' : '/doctors';
  return (
    <>
      <header className="bar">
        <NavLink to={home} className="brand">CareSlot</NavLink>
        {user && (
          <nav>
            {user.role === 'patient' && <><NavLink to="/doctors">Find a doctor</NavLink><NavLink to="/my-appointments">My appointments</NavLink></>}
            {user.role === 'doctor' && <NavLink to="/doctor">Doctor portal</NavLink>}
            {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
            <span className="who">{user.name}</span>
            <button className="ghost" onClick={() => { logout(); nav('/login'); }}>Log out</button>
          </nav>
        )}
      </header>
      <main>
        <Routes>
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/doctors" element={<Guard role="patient"><Doctors /></Guard>} />
          <Route path="/my-appointments" element={<Guard role="patient"><MyAppointments /></Guard>} />
          <Route path="/doctor" element={<Guard role="doctor"><DoctorPortal /></Guard>} />
          <Route path="/admin" element={<Guard role="admin"><Admin /></Guard>} />
          <Route path="*" element={<Navigate to={user ? home : '/login'} replace />} />
        </Routes>
      </main>
    </>
  );
}
