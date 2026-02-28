import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';

const UnauthorizedPage = () => (
  <div className="min-h-screen bg-transparent">
    <PublicNavbar />
    <div className="flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/70 bg-white/95 p-8 text-center shadow-xl backdrop-blur">
        <p className="mx-auto mb-3 w-fit rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-rose-700">Access denied</p>
        <h1 className="text-3xl font-bold tracking-tight text-rose-700">Unauthorized</h1>
        <p className="mt-2 text-slate-600">You do not have access to this page.</p>
        <Link to="/login" className="btn-primary btn-flare mt-5 inline-block px-5 py-2.5">
          Go to Login
        </Link>
      </div>
    </div>
  </div>
);

export default UnauthorizedPage;
