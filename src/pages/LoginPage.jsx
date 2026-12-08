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
    <form className="form" onSubmit={handleSubmit}>
      <h2>Login</h2>
      <p className="hint">
        Demo doctor: doctor@medislot.com / doctor123
        <br />
        Demo patient: patient@medislot.com / patient123
      </p>
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} minLength={6} required />
      <button disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}