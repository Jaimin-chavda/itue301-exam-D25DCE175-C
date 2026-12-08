import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { getAppointments, updateStatus } from '../api';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAppointments()
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const advance = async (appointmentNo, status) => {
    try {
      await updateStatus(appointmentNo, status);
      setAppointments((list) =>
        list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading appointments...</p>;

  return (
    <section>
      <h2>Doctor Panel</h2>
      {error && <p className="error">{error}</p>}
      {appointments.length === 0 && <p>No appointments yet.</p>}
      <div className="grid">
        {appointments.map((a) => (
          <div key={a.appointmentNo}>
            <AppointmentCard {...a} />
            {NEXT_STATUS[a.status] && (
              <button onClick={() => advance(a.appointmentNo, NEXT_STATUS[a.status])}>
                Mark {NEXT_STATUS[a.status]}
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}