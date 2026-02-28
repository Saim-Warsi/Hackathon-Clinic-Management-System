import { Link, useLocation } from 'react-router-dom';

const PublicNavbar = () => {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-b from-slate-100/90 to-transparent pt-3 backdrop-blur">
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 p-2 shadow-lg shadow-sky-100/70 backdrop-blur">
          <div className="pointer-events-none absolute -left-8 -top-8 h-16 w-16 rounded-full bg-sky-200/40 blur-xl" />
          <div className="pointer-events-none absolute -right-8 -bottom-8 h-16 w-16 rounded-full bg-indigo-200/40 blur-xl" />

          <div className="relative flex items-center justify-between gap-2">
            <Link to="/login" className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200/70 bg-white/80 px-2.5 py-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white">CM</div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 sm:text-base">Clinic SaaS</p>
                <p className="truncate text-[11px] text-slate-500">Clinic management platform</p>
              </div>
            </Link>

            <nav className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/85 p-1.5">
              <Link
                to="/login"
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  location.pathname === '/login'
                    ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Login
              </Link>
              <Link
                to="/register"
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  location.pathname === '/register'
                    ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Register
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default PublicNavbar;
