import { Link, NavLink, useNavigate } from 'react-router-dom';
import { auth } from '../api.js';

export default function Navbar() {
  const nav = useNavigate();
  const link = ({ isActive }) =>
    `text-sm font-medium ${isActive ? 'text-seal' : 'text-ink/70 hover:text-ink'}`;
  const logout = () => { auth.clear(); nav('/'); };

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">
          Doc<span className="text-seal">Verify</span>
        </Link>
        <nav className="flex items-center gap-5">
          <NavLink to="/verify" className={link}>Verify a document</NavLink>
          {auth.token ? (
            <>
              <NavLink to="/dashboard" className={link}>Issuer dashboard</NavLink>
              <button onClick={logout} className="btn-ghost">Log out</button>
            </>
          ) : (
            <NavLink to="/login" className={link}>Issuer login</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
