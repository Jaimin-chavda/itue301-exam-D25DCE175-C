import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <strong>MediSlot</strong>
      {!token && <Link to="/">Login</Link>}
      {token && (
        <>
          {role !== 'doctor' && <Link to="/book">Book Appointment</Link>}
          {role !== 'doctor' && <Link to="/my-appointments">My Appointments</Link>}
          {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
          <span className="spacer">{user?.name} ({role})</span>
          <button onClick={handleLogout}>Logout</button>
        </>
      )}
    </nav>
  );
}
