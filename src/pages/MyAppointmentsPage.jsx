import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { getAppointments, updateStatus } from '../api';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAppointments()
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (appointmentNo) => {
    try {
      await updateStatus(appointmentNo, 'cancelled');
      setAppointments((list) =>
        list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status: 'cancelled' } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading appointments...</p>;

  return (
    <section>
      <h2>My Appointments</h2>
      {error && <p className="error">{error}</p>}
      {appointments.length === 0 && <p>No appointments yet.</p>}
      <div className="grid">
        {appointments.map((a) => (
          <AppointmentCard key={a.appointmentNo} {...a} onCancel={handleCancel} />
        ))}
      </div>
    </section>
  );
}   