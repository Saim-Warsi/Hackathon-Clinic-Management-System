import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PublicNavbar from '../components/PublicNavbar';

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'other',
    contact: '',
  });
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const result = await register({ ...form, role: 'patient', age: Number(form.age) || 0 });
    if (!result.ok) {
      setError(result.message);
      return;
    }

    navigate('/patient');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-transparent">
      <PublicNavbar />
      <div className="flex items-center justify-center p-4 py-10">
        <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-slate-200/70 bg-white/95 p-6 shadow-xl backdrop-blur sm:p-8">
          <p className="mb-2 inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-700">New patient</p>
          <h1 className="mb-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Patient Registration</h1>

        {['name', 'email', 'password', 'age', 'contact'].map((field) => (
          <div key={field}>
            <label className="mb-2 block text-sm font-semibold capitalize text-slate-700">{field}</label>
            <input
              required
              type={field === 'password' ? 'password' : field === 'age' ? 'number' : 'text'}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="mb-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
            />
          </div>
        ))}

        <label className="mb-2 block text-sm font-semibold text-slate-700">Gender</label>
        <select
          className="mb-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

          <button className="btn-primary btn-flare w-full px-4 py-2.5" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </button>

          <p className="mt-5 text-sm text-slate-600">
            Already have account? <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-800">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
