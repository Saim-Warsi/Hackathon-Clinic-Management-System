import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import Layout from '../../components/Layout';

const emptyAppointment = { patientId: '', doctorId: '', date: '', reason: '' };

const ReceptionistDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [appointmentForm, setAppointmentForm] = useState(emptyAppointment);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const [p, d, a] = await Promise.all([
        axiosClient.get('/patients'),
        axiosClient.get('/users?role=doctor'),
        axiosClient.get('/appointments'),
      ]);
      setPatients(p.data);
      setDoctors(d.data);
      setAppointments(a.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load receptionist dashboard data');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addAppointment = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await axiosClient.post('/appointments', appointmentForm);
      setAppointmentForm(emptyAppointment);
      load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to add appointment');
    }
  };

  return (
    <Layout title="Receptionist Dashboard">
      {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-6">
        <form onSubmit={addAppointment} className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
          <h3 className="mb-3 text-lg font-semibold tracking-tight">Book Appointment</h3>
          <select className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5" value={appointmentForm.patientId} onChange={(e) => setAppointmentForm({ ...appointmentForm, patientId: e.target.value })} required>
            <option value="">Select patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <select className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5" value={appointmentForm.doctorId} onChange={(e) => setAppointmentForm({ ...appointmentForm, doctorId: e.target.value })} required>
            <option value="">Select doctor</option>
            {doctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <input className="mb-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5" type="datetime-local" value={appointmentForm.date} onChange={(e) => setAppointmentForm({ ...appointmentForm, date: e.target.value })} required />
          <input className="mb-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5" placeholder="Reason" value={appointmentForm.reason} onChange={(e) => setAppointmentForm({ ...appointmentForm, reason: e.target.value })} />
          <button className="btn-primary btn-flare px-4 py-2.5">Book Appointment</button>
        </form>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
        <h3 className="mb-3 text-lg font-semibold tracking-tight">Daily Schedule</h3>
        <div className="space-y-2">
          {appointments.map((item) => (
            <div key={item._id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm xl:flex-row xl:items-center xl:justify-between">
              <span className="text-slate-700">
                {new Date(item.date).toLocaleString()} - {item.patientId?.name} with Dr. {item.doctorId?.name}
              </span>
              <div className="flex flex-col gap-2 sm:flex-row">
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
                <button
                  type="button"
                  className="btn-danger btn-flare px-3 py-2"
                  onClick={() => axiosClient.patch(`/appointments/${item._id}/cancel`).then(load)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default ReceptionistDashboard;
