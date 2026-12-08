import { useEffect, useState } from 'react';
import { bookAppointment, getDoctors } from '../api';
import { TIME_SLOTS, calculateFee } from '../utils/helpers';

const INITIAL_FORM = { doctorId: '', date: '', timeSlot: '', visitType: 'in-person' };
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const toDateKey = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
const formatSelectedDate = (value) => (value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Choose a date');

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [doctorMenuOpen, setDoctorMenuOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const initial = new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });

  useEffect(() => {
    getDoctors().then(setDoctors).catch((err) => setMessage(err.message)).finally(() => setLoading(false));
  }, []);

  const selectedDoctor = doctors.find((d) => d._id === form.doctorId);
  const payableFee = selectedDoctor ? calculateFee(selectedDoctor.consultationFee, form.visitType) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const calendarDays = Array.from({ length: 42 }, (_, index) => new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), index - monthStart.getDay() + 1));

  const selectDoctor = (doctorId) => {
    setForm({ ...form, doctorId });
    setDoctorMenuOpen(false);
  };

  const selectDate = (date) => {
    if (date < today || date.getMonth() !== calendarMonth.getMonth()) return;
    setForm({ ...form, date: toDateKey(date) });
    setCalendarOpen(false);
  };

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

  if (loading) return <p className="page-state loading-state">Loading available doctors…</p>;

  return (
    <section className="booking-panel panel-orbit">
      <div className="page-heading booking-heading">
        <span className="eyebrow">New appointment</span>
        <h1>Choose a time that <span>works for you.</span></h1>
        <p>Start with a doctor, then set the details of your visit.</p>
      </div>
      <form className="form booking-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field-label picker-field"><span>Choose a doctor</span><div className="doctor-picker"><button className="picker-control" type="button" aria-expanded={doctorMenuOpen} aria-haspopup="listbox" onClick={() => setDoctorMenuOpen((open) => !open)}><span className={selectedDoctor ? '' : 'placeholder'}>{selectedDoctor ? `${selectedDoctor.name} · ${selectedDoctor.specialization}` : 'Select a doctor'}</span><i aria-hidden="true" /></button>{doctorMenuOpen && <div className="doctor-menu" role="listbox" aria-label="Choose a doctor">{doctors.map((doctor) => <button className={`doctor-option ${form.doctorId === doctor._id ? 'is-selected' : ''}`} type="button" key={doctor._id} role="option" aria-selected={form.doctorId === doctor._id} disabled={!doctor.isAvailable} onClick={() => selectDoctor(doctor._id)}><span className="doctor-option-mark">+</span><span><strong>{doctor.name}</strong><small>{doctor.specialization} · ₹{doctor.consultationFee}</small></span>{!doctor.isAvailable && <em>Unavailable</em>}</button>)}</div>}</div></div>
          <div className="field-label picker-field"><span>Visit date</span><div className="date-picker"><button className="picker-control" type="button" aria-expanded={calendarOpen} aria-haspopup="dialog" onClick={() => setCalendarOpen((open) => !open)}><span className={form.date ? '' : 'placeholder'}>{formatSelectedDate(form.date)}</span><i className="calendar-icon" aria-hidden="true" /></button>{calendarOpen && <div className="calendar-popover" role="dialog" aria-label="Choose appointment date"><div className="calendar-head"><button type="button" aria-label="Previous month" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</button><strong>{calendarMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</strong><button type="button" aria-label="Next month" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</button></div><div className="calendar-weekdays">{WEEKDAYS.map((day) => <span key={day}>{day}</span>)}</div><div className="calendar-days">{calendarDays.map((date) => { const key = toDateKey(date); const isCurrentMonth = date.getMonth() === calendarMonth.getMonth(); const isPast = date < today; const isSelected = form.date === key; return <button className={`${!isCurrentMonth ? 'outside-month' : ''} ${isSelected ? 'is-selected' : ''}`} disabled={!isCurrentMonth || isPast} type="button" key={key} onClick={() => selectDate(date)}>{date.getDate()}</button>; })}</div><button className="calendar-today" type="button" onClick={() => { setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setForm({ ...form, date: toDateKey(today) }); setCalendarOpen(false); }}>Today</button></div>}</div></div>
        </div>
        <fieldset className="choice-field"><legend>Choose a time</legend><div className="pill-options time-options">{TIME_SLOTS.map((slot) => <label className="radio-pill" key={slot}><input name="timeSlot" type="radio" value={slot} checked={form.timeSlot === slot} onChange={handleChange} required /><span>{slot}</span></label>)}</div></fieldset>
        <fieldset className="choice-field"><legend>Visit type</legend><div className="pill-options visit-options"><label className="radio-pill"><input name="visitType" type="radio" value="in-person" checked={form.visitType === 'in-person'} onChange={handleChange} /><span>In-person</span></label><label className="radio-pill"><input name="visitType" type="radio" value="video" checked={form.visitType === 'video'} onChange={handleChange} /><span>Video visit</span></label></div></fieldset>
        <div className="fee-bar"><span>Payable fee</span><strong>₹{payableFee ?? '___'}</strong><button className="button button-primary" disabled={submitting}>{submitting ? 'Booking…' : <>Book visit <span aria-hidden="true">↗</span></>}</button></div>
        {message && <p className={`state-message ${message.startsWith('Booked successfully') ? 'success' : 'error'}`}>{message}</p>}
      </form>
    </section>
  );
}
