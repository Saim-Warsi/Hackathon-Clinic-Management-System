import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';

const PatientDashboard = () => {
  const { auth } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [patient, setPatient] = useState(null);
  const [timeline, setTimeline] = useState([]);

  const load = async () => {
    const pRes = await axiosClient.get('/prescriptions');
    setPrescriptions(pRes.data);

    if (auth?.patientProfile?.linkedPatientId) {
      const [patRes, timelineRes] = await Promise.all([
        axiosClient.get(`/patients/${auth.patientProfile.linkedPatientId}`),
        axiosClient.get(`/patients/${auth.patientProfile.linkedPatientId}/timeline`),
      ]);
      setPatient(patRes.data);
      setTimeline(timelineRes.data);
    }
  };

  useEffect(() => {
    load();
  }, [auth?.patientProfile?.linkedPatientId]);

  const downloadPdf = async (id) => {
    const response = await axiosClient.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `prescription-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout title="Patient Dashboard">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
          <h3 className="mb-3 text-lg font-semibold tracking-tight">Profile</h3>
          {patient ? (
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p className="rounded-xl bg-slate-50 px-3 py-2"><span className="font-semibold">Name:</span> {patient.name}</p>
              <p className="rounded-xl bg-slate-50 px-3 py-2"><span className="font-semibold">Age:</span> {patient.age}</p>
              <p className="rounded-xl bg-slate-50 px-3 py-2"><span className="font-semibold">Gender:</span> {patient.gender}</p>
              <p className="rounded-xl bg-slate-50 px-3 py-2"><span className="font-semibold">Contact:</span> {patient.contact}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Profile data unavailable.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
          <h3 className="mb-3 text-lg font-semibold tracking-tight">Prescriptions</h3>
          <div className="space-y-2">
            {prescriptions.map((item) => (
              <div key={item._id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span className="text-slate-700">{item.diagnosis || 'General Prescription'} - {new Date(item.createdAt).toLocaleDateString()}</span>
                <button className="btn-primary btn-flare px-3 py-2" onClick={() => downloadPdf(item._id)}>
                  Download PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
        <h3 className="mb-3 text-lg font-semibold tracking-tight">Medical History Timeline</h3>
        <div className="space-y-2">
          {timeline.map((entry) => (
            <div key={`${entry.type}-${entry.data._id}`} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
              <p className="font-semibold capitalize text-slate-800">{entry.type}</p>
              <p className="text-slate-600">{new Date(entry.timestamp).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default PatientDashboard;
