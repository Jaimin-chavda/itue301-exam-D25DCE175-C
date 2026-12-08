import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../api';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      login(await loginUser(form));
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <section className="login-hero panel-orbit">
      <div className="login-copy">
        <span className="eyebrow">Patient portal</span>
        <h1>Book your doctor,<br /><span>skip the queue.</span></h1>
        <p>One calm place to choose a visit, keep track of appointments, and arrive prepared.</p>

        <div className="medical-illustration" aria-hidden="true">
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <span className="orbit-dot orbit-dot-one" />
          <span className="orbit-dot orbit-dot-two" />
          <div className="medical-core">
            <svg viewBox="0 0 160 160" role="presentation">
              <path d="M80 26c12 0 21 9 21 21v12h12c12 0 21 9 21 21s-9 21-21 21h-12v12c0 12-9 21-21 21s-21-9-21-21v-12H47c-12 0-21-9-21-21s9-21 21-21h12V47c0-12 9-21 21-21Z" />
              <circle cx="80" cy="80" r="17" />
            </svg>
          </div>
          <div className="floating-note note-top"><span>+</span> Secure booking</div>
          <div className="floating-note note-bottom"><i /> Visit details, in one view</div>
        </div>
      </div>

      <form className="form login-card" onSubmit={handleSubmit}>
        <span className="eyebrow">Welcome back</span>
        <h2>Sign in <span>to continue.</span></h2>
        <p className="hint">Use a demo account to explore the patient or doctor experience.</p>
        <label className="field-label"><span>Email address</span><input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required /></label>
        <label className="field-label"><span>Password</span><input name="password" type="password" placeholder="Your password" value={form.password} onChange={handleChange} minLength={6} required /></label>
        <button className="button button-primary button-wide" disabled={loading}>{loading ? 'Signing in…' : <>Continue <span aria-hidden="true">↗</span></>}</button>
        {error && <p className="error state-message">{error}</p>}
        <p className="demo-details"><strong>Demo access</strong><span>doctor@medislot.com / doctor123</span><span>patient@medislot.com / patient123</span></p>
      </form>
    </section>
  );
}
