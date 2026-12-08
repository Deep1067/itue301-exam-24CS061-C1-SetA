import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-parcels' : '/'}>SwiftParcel</Link>
      </div>
      <div className="navbar-links">
        {!token && <Link to="/">Login</Link>}
        {token && role === 'customer' && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}
        {token && role === 'agent' && (
          <>
            <Link to="/agent">Agent Panel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}
        {token && (
          <div className="navbar-user">
            <span className="user-badge">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
