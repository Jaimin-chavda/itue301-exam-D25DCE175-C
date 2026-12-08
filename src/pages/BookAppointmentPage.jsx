import { useEffect, useState } from 'react';
import { bookAppointment, getDoctors } from '../api';
import { TIME_SLOTS, calculateFee } from '../utils/helpers';

const INITIAL_FORM = { doctorId: '', date: '', timeSlot: '', visitType: 'in-person' };

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getDoctors()
      .then(setDoctors)
      .catch((err) => setMessage(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Derived during render, not stored in state
  const selectedDoctor = doctors.find((d) => d._id === form.doctorId);
  const payableFee = selectedDoctor ? calculateFee(selectedDoctor.consultationFee, form.visitType) : null;
  const today = new Date().toLocaleDateString('en-CA');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const { appointmentNo } = await bookAppointment(form);
      setMessage(`Booked successfully: ${appointmentNo}`);
      setForm(INITIAL_FORM);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading doctors...</p>;

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>Book Appointment</h2>

      <select name="doctorId" value={form.doctorId} onChange={handleChange} required>
        <option value="">Select doctor</option>
        {doctors.map((d) => (
          <option key={d._id} value={d._id}>
            {d.name} - {d.specialization} (₹{d.consultationFee}){!d.isAvailable ? ' (Unavailable)' : ''}
          </option>
        ))}
      </select>

      <input name="date" type="date" min={today} value={form.date} onChange={handleChange} required />

      <select name="timeSlot" value={form.timeSlot} onChange={handleChange} required>
        <option value="">Select time slot</option>
        {TIME_SLOTS.map((slot) => (
          <option key={slot} value={slot}>{slot}</option>
        ))}
      </select>

      <select name="visitType" value={form.visitType} onChange={handleChange}>
        <option value="in-person">In-person</option>
        <option value="video">Video</option>
      </select>

      <p><strong>Payable fee: ₹{payableFee ?? '___'}</strong></p>
      <button disabled={submitting}>{submitting ? 'Booking...' : 'Book'}</button>
      {message && <p>{message}</p>}
    </form>
  );
}
