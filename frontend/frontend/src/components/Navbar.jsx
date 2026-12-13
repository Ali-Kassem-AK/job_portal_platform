import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, isSeeker, isEmployer, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">Job<span>Portal</span></Link>
        <nav className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/jobs">Jobs</NavLink>
          {isSeeker && <NavLink to="/applications">My applications</NavLink>}
          {isSeeker && <NavLink to="/saved">Saved</NavLink>}
          {isEmployer && <NavLink to="/employer" end>Dashboard</NavLink>}
          {isEmployer && <NavLink to="/employer/jobs/new">Post a job</NavLink>}
        </nav>
        <div className="nav-right">
          {user ? (
            <>
              <span className="who">
                {user.firstName} <small>{isEmployer ? 'Employer' : isSeeker ? 'Job seeker' : 'User'}</small>
              </span>
              <button className="btn btn-outline" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Log in</Link>
              <Link to="/register" className="btn">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
