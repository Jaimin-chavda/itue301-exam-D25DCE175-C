import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { getAppointments, updateStatus } from '../api';

const NEXT_STATUS = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };

export default function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { getAppointments().then(setAppointments).catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);

  const advance = async (appointmentNo, status) => {
    try {
      await updateStatus(appointmentNo, status);
      setAppointments((list) => list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status } : a)));
    } catch (err) { setError(err.message); }
  };

  if (loading) return <p className="page-state loading-state">Loading the day’s schedule…</p>;

  return (
    <section className="doctor-panel">
      <div className="page-heading doctor-heading"><span className="eyebrow">Doctor workspace</span><h1>Today’s patient <span>flow.</span></h1><p>Move each visit forward when the next step is complete.</p></div>
      {error && <p className="error state-message">{error}</p>}
      {appointments.length === 0 && <p className="page-state empty-state">No appointments are scheduled right now.</p>}
      <div className="grid appointment-grid doctor-grid">{appointments.map((a) => <div className="doctor-card" key={a.appointmentNo}><AppointmentCard {...a} />{NEXT_STATUS[a.status] && <button className="button button-primary status-button" type="button" onClick={() => advance(a.appointmentNo, NEXT_STATUS[a.status])}>Mark {NEXT_STATUS[a.status]} <span aria-hidden="true">→</span></button>}</div>)}</div>
    </section>
  );
}
