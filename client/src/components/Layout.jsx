import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linksByRole = {
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
  ],
  doctor: [{ to: '/doctor', label: 'Dashboard' }],
  receptionist: [{ to: '/receptionist', label: 'Dashboard' }],
  patient: [{ to: '/patient', label: 'Dashboard' }],
};

const Layout = ({ children, title }) => {
  const { auth, logout } = useAuth();
  const location = useLocation();
  const links = linksByRole[auth?.role] || [];
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-transparent text-slate-800">
      <header className="sticky top-0 z-30 bg-gradient-to-b from-slate-100/90 to-transparent pt-3 backdrop-blur">
        <div className="mx-auto w-full max-w-7xl px-3 sm:px-4 lg:px-6">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 p-2 shadow-lg shadow-sky-100/70 backdrop-blur">
            <div className="pointer-events-none absolute -left-8 -top-8 h-16 w-16 rounded-full bg-sky-200/40 blur-xl" />
            <div className="pointer-events-none absolute -right-8 -bottom-8 h-16 w-16 rounded-full bg-indigo-200/40 blur-xl" />

            <div className="relative flex items-center justify-between gap-2">
              <Link to="/" className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200/70 bg-white/80 px-2.5 py-2">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white">CM</div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 sm:text-base">Clinic SaaS</p>
                  <p className="truncate text-[11px] text-slate-500">Smart clinic workflow</p>
                </div>
              </Link>

              <nav className="hidden items-center gap-1 rounded-xl border border-slate-200/80 bg-white/85 p-1.5 md:flex">
                {links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      location.pathname === link.to
                        ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="hidden items-center gap-2 md:flex">
                <span className="rounded-lg border border-slate-200 bg-white/85 px-2.5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {auth?.role}
                </span>
                <button onClick={logout} className="btn-danger btn-flare px-4 py-2 text-sm">
                  Logout
                </button>
              </div>

              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="btn-soft px-3 py-2 text-sm md:hidden"
                aria-label="Toggle menu"
              >
                Menu
              </button>
            </div>

            {menuOpen && (
              <div className="mt-2 space-y-2 rounded-xl border border-slate-200 bg-white/90 p-2 md:hidden">
                <div className="grid grid-cols-2 gap-2">
                  {links.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMenuOpen(false)}
                      className={`rounded-lg px-3 py-2 text-center text-sm font-semibold transition ${
                        location.pathname === link.to
                          ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-600">
                    {auth?.role}
                  </span>
                  <button onClick={logout} className="btn-danger btn-flare px-4 py-2 text-sm">
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-4 lg:px-6">
        <main className="min-w-0">
          <div className="mb-4 rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm backdrop-blur sm:p-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">Signed in as {auth?.name} ({auth?.role})</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
