import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setFields({}); setBusy(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin/orders' : '/menu');
    } catch (err) {
      setError(err.message); setFields(err.fields);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit} noValidate>
      <h1>Log in</h1>
      {error && <div className="alert error">{error}</div>}
      <Field label="Email" type="email" value={form.email} onChange={set('email')} error={fields.email} autoComplete="email" />
      <Field label="Password" type="password" value={form.password} onChange={set('password')} error={fields.password} autoComplete="current-password" />
      <button className="btn" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      <p className="muted center">New here? <Link to="/signup">Create an account</Link></p>
    </form>
  );
}
