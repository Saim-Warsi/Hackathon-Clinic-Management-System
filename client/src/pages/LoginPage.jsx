import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PublicNavbar from '../components/PublicNavbar';

const roleRoute = {
  admin: '/admin',
  doctor: '/doctor',
  receptionist: '/receptionist',
  patient: '/patient',
};

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const result = await login(form.email, form.password);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    navigate(roleRoute[result.data?.role] || '/');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-transparent">
      <PublicNavbar />
      <div className="flex items-center justify-center p-4 py-10">
        <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-slate-200/70 bg-white/95 p-6 shadow-xl backdrop-blur sm:p-8">
          <p className="mb-2 inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-700">Welcome back</p>
          <h1 className="mb-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Clinic Management Login</h1>
          <p className="mb-6 text-sm text-slate-500">Secure role-based access for your clinic team</p>

        <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="mb-4 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
        />

        <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="mb-4 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
        />

        {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary btn-flare w-full px-4 py-2.5 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>

          <p className="mt-5 text-sm text-slate-600">
            New patient? <Link to="/register" className="font-semibold text-sky-700 hover:text-sky-800">Create account</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
