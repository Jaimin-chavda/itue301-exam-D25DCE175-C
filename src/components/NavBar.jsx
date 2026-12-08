import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">+</span>
          <span>MediSlot</span>
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <div className={`nav-cluster ${menuOpen ? 'is-open' : ''}`}>
          <div className="nav-links">
            {!token && <Link to="/" onClick={closeMenu}>Login</Link>}
            {token && role !== 'doctor' && <Link to="/book" onClick={closeMenu}>Book visit</Link>}
            {token && role !== 'doctor' && <Link to="/my-appointments" onClick={closeMenu}>My appointments</Link>}
            {token && role === 'doctor' && <Link to="/doctor" onClick={closeMenu}>Doctor panel</Link>}
          </div>

          {token && (
            <div className="nav-user">
              <span className="user-avatar" aria-hidden="true">{user?.name?.slice(0, 1) || 'U'}</span>
              <span className="user-copy"><strong>{user?.name}</strong><small>{role}</small></span>
              <button className="button button-quiet logout-button" type="button" onClick={handleLogout}>
                Log out <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
