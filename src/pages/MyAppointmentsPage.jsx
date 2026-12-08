import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { cancelAppointment, getMyAppointments } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getMyAppointments().then((list) => { if (active) setAppointments(list); }).catch((err) => {
      if (!active) return;
      if (err.status === 401) { logout(); navigate('/', { replace: true }); return; }
      setError('Unable to load your appointments. Please try again.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleCancel = async (appointmentNo) => {
    const appointment = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!appointment) return;
    try {
      const updated = await cancelAppointment(appointment._id);
      setAppointments((list) => list.map((a) => (a._id === updated._id ? updated : a)));
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/', { replace: true }); return; }
      setError(err.message);
    }
  };

  const filteredAppointments = appointments.filter((a) => (statusFilter === 'All' || a.status === statusFilter) && (visitTypeFilter === 'All' || a.visitType === visitTypeFilter));
  if (loading) return <p className="page-state loading-state">Loading your appointments…</p>;

  return (
    <section className="appointments-panel">
      <div className="page-heading appointments-heading"><span className="eyebrow">Your schedule</span><h1>Appointments, <span>at a glance.</span></h1><p>Filter your upcoming and past visits without leaving this page.</p></div>
      {error && <p className="error state-message">{error}</p>}
      <div className="filters" aria-label="Appointment filters">
        <label className="filter-control"><span>Status</span><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>{STATUS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
        <label className="filter-control"><span>Visit type</span><select value={visitTypeFilter} onChange={(e) => setVisitTypeFilter(e.target.value)}>{VISIT_TYPE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
      </div>
      {appointments.length === 0 && <p className="page-state empty-state">No appointments yet. Book a visit when you are ready.</p>}
      {appointments.length > 0 && filteredAppointments.length === 0 && <p className="page-state empty-state">No appointments match those filters.</p>}
      <div className="grid appointment-grid">{filteredAppointments.map((a) => <AppointmentCard key={a.appointmentNo} {...a} onCancel={handleCancel} />)}</div>
    </section>
  );
}
