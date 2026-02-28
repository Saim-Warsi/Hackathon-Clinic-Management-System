import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    patientId: '',
    diagnosis: '',
    instructions: '',
    notes: '',
    medicinesText: '',
  });

  const load = async () => {
    const [s, p, a] = await Promise.all([
      axiosClient.get('/analytics/doctor'),
      axiosClient.get('/patients'),
      axiosClient.get('/appointments'),
    ]);
    setStats(s.data);
    setPatients(p.data);
    setAppointments(a.data);
  };

  useEffect(() => {
    load();
  }, []);

  const createPrescription = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const rawLines = form.medicinesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const medicines = rawLines.map((line) => {
      const [name, dosage, frequency, duration] = line.split('|').map((part) => part.trim());
      return { name, dosage, frequency: frequency || '', duration: duration || '' };
    });

    if (!form.patientId) {
      setError('Please select a patient.');
      return;
    }

    const invalidIndex = medicines.findIndex((medicine) => !medicine.name || !medicine.dosage);
    if (invalidIndex !== -1) {
      setError(`Medicine line ${invalidIndex + 1} is invalid. Use: name|dosage|frequency|duration`);
      return;
    }

    try {
      await axiosClient.post('/prescriptions', {
        patientId: form.patientId,
        diagnosis: form.diagnosis,
        medicines,
        instructions: form.instructions,
        notes: form.notes,
        riskLevel: 'low',
      });

      setForm({ patientId: '', diagnosis: '', instructions: '', notes: '', medicinesText: '' });
      setSuccess('Prescription created successfully.');
      load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to create prescription');
    }
  };

  return (
    <Layout title="Doctor Dashboard">
      {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {success && <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}

      {!stats ? (
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 text-sm text-slate-500">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Total Appointments" value={stats.appointmentsCount} />
            <StatCard label="Completed" value={stats.completedAppointments} />
            <StatCard label="Prescriptions" value={stats.prescriptionCount} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
              <h3 className="mb-3 text-lg font-semibold tracking-tight">Today Schedule</h3>
              <div className="space-y-2">
                {stats.dailyAppointments?.length ? (
                  stats.dailyAppointments.map((item) => (
                    <div key={item._id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
                      {new Date(item.date).toLocaleTimeString()} - {item.patientId?.name} ({item.status})
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No appointments for today.</p>
                )}
              </div>
            </div>

            <form onSubmit={createPrescription} className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
              <h3 className="mb-3 text-lg font-semibold tracking-tight">Create Prescription</h3>
              <select
                className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                required
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
              <input
                className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                placeholder="Diagnosis"
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              />
              <textarea
                className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                rows={4}
                placeholder="Medicines (one line each: name|dosage|frequency|duration)"
                value={form.medicinesText}
                onChange={(e) => setForm({ ...form, medicinesText: e.target.value })}
                required
              />
              <textarea
                className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                rows={2}
                placeholder="Instructions"
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              />
              <textarea
                className="mb-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                rows={2}
                placeholder="Notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <button className="btn-primary btn-flare px-4 py-2.5">Save Prescription</button>
            </form>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
            <h3 className="mb-3 text-lg font-semibold tracking-tight">Appointments</h3>
            <div className="space-y-2">
              {appointments.map((item) => (
                <div key={item._id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm lg:flex-row lg:items-center lg:justify-between">
                  <span className="text-slate-700">
                    {new Date(item.date).toLocaleString()} - {item.patientId?.name}
                  </span>
                  <select
                    value={item.status}
                    onChange={(e) => axiosClient.patch(`/appointments/${item._id}/status`, { status: e.target.value }).then(load)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 sm:w-auto"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default DoctorDashboard;
