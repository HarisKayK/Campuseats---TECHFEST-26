import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', rollNumber: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setFields({}); setBusy(true);
    try {
      await signup(form);
      navigate('/menu');
    } catch (err) {
      setError(err.message); setFields(err.fields);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit} noValidate>
      <h1>Create account</h1>
      {error && <div className="alert error">{error}</div>}
      <Field label="Full name" value={form.name} onChange={set('name')} error={fields.name} autoComplete="name" />
      <Field label="Roll number" value={form.rollNumber} onChange={set('rollNumber')} error={fields.rollNumber} placeholder="e.g. 24PWCSE1234" />
      <Field label="Email" type="email" value={form.email} onChange={set('email')} error={fields.email} autoComplete="email" />
      <Field label="Password (min 6 characters)" type="password" value={form.password} onChange={set('password')} error={fields.password} autoComplete="new-password" />
      <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Sign up'}</button>
      <p className="muted center">Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
