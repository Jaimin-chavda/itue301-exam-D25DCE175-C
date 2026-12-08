import { formatDate } from '../utils/helpers';

const STATUS_COLORS = { booked: '#2563eb', 'checked-in': '#0d9488', 'in-consultation': '#ea580c', completed: '#16a34a', cancelled: '#6b7280' };

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article className="card appointment-card">
      <header className="card-header"><div><span className="card-kicker">Appointment</span><h3>{appointmentNo}</h3></div><span className="pill" style={{ backgroundColor: STATUS_COLORS[status] }}>{status}</span></header>
      <div className="appointment-doctor"><span className="doctor-monogram" aria-hidden="true">+</span><div><span className="card-kicker">Your doctor</span><strong>{doctorName || 'Clinic doctor'}</strong></div></div>
      <dl className="appointment-details"><div><dt>Date</dt><dd>{formatDate(date)}</dd></div><div><dt>Time</dt><dd>{timeSlot}</dd></div><div><dt>Visit</dt><dd>{visitType} {visitType === 'video' && <span className="tag">VIDEO</span>}</dd></div><div><dt>Fee</dt><dd>₹{fee}</dd></div></dl>
      {status === 'booked' && onCancel && <button className="button button-outline cancel-button" type="button" onClick={() => onCancel(appointmentNo)}>Cancel appointment</button>}
    </article>
  );
}
