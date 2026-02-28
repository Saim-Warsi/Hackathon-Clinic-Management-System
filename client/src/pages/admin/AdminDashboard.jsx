import { useEffect, useState } from 'react';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import axiosClient from '../../api/axiosClient';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'doctor',
    specialization: '',
  });

  const load = async () => {
    setError('');
    try {
      const [a, u] = await Promise.all([
        axiosClient.get('/analytics/admin'),
        axiosClient.get('/users'),
      ]);
      setAnalytics(a.data);
      setUsers(u.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load admin dashboard data');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createStaff = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await axiosClient.post('/users/staff', staffForm);
      setStaffForm({ name: '', email: '', password: '', role: 'doctor', specialization: '' });
      load();
    } catch (requestError) {
      const message = requestError.response?.data?.message || 'Failed to create staff';
      if (requestError.response?.status === 403) {
        setError(`${message}. Please log out and log in again as admin.`);
      } else {
        setError(message);
      }
    }
  };

  return (
    <Layout title="Admin Dashboard">
      {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {!analytics ? (
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 text-sm text-slate-500">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total Patients" value={analytics.totalPatients} />
            <StatCard label="Total Doctors" value={analytics.totalDoctors} />
            <StatCard label="Receptionists" value={analytics.totalReceptionists} />
            <StatCard label="Appointments" value={analytics.totalAppointments} />
            <StatCard label="Revenue (PKR)" value={analytics.simulatedRevenue} />
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
            <h3 className="mb-3 text-lg font-semibold tracking-tight">Monthly Appointments</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyAppointments.map((i) => ({ month: i._id, appointments: i.count }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="appointments" fill="#0284c7" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <form onSubmit={createStaff} className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
              <h3 className="mb-4 text-lg font-semibold tracking-tight">Add Doctor / Receptionist</h3>
              {['name', 'email', 'password'].map((field) => (
                <input
                  key={field}
                  className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                  placeholder={field}
                  type={field === 'password' ? 'password' : 'text'}
                  value={staffForm[field]}
                  onChange={(e) => setStaffForm({ ...staffForm, [field]: e.target.value })}
                  required
                />
              ))}
              <select
                className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                value={staffForm.role}
                onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              >
                <option value="doctor">Doctor</option>
                <option value="receptionist">Receptionist</option>
              </select>
              {staffForm.role === 'doctor' && (
                <input
                  className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                  placeholder="specialization"
                  value={staffForm.specialization}
                  onChange={(e) => setStaffForm({ ...staffForm, specialization: e.target.value })}
                />
              )}
              <button className="btn-primary btn-flare px-4 py-2.5">Create Staff</button>
            </form>

            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
              <h3 className="mb-3 text-lg font-semibold tracking-tight">Users</h3>
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user._id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">{user.name} ({user.role})</p>
                      <p className="text-slate-500">{user.email}</p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default AdminDashboard;
