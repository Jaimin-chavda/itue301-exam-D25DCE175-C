import { formatDate } from '../utils/helpers';

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="card">
      <header className="card-header">
        <h3>{appointmentNo}</h3>
        <span className="pill" style={{ backgroundColor: STATUS_COLORS[status] }}>{status}</span>
      </header>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)}</p>
      <p>Time: {timeSlot}</p>
      <p>
        Visit: {visitType} {visitType === 'video' && <span className="tag">VIDEO</span>}
      </p>
      <p>Fee: ₹{fee}</p>
      {status === 'booked' && onCancel && (
        <button onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </article>
  );
}