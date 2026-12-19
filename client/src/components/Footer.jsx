import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

// Edit these to your real canteen details.
const CONTACT = {
  phone: '+92 000 0000000',
  email: 'info@campuseats.example',
  address: 'CUSIT Canteen, Peshawar, Pakistan',
};

function Subscribe() {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState(null); // { ok: boolean, text: string }
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setNote(null); setBusy(true);
    try {
      await api('/newsletter', { method: 'POST', body: { email } });
      setEmail('');
      setNote({ ok: true, text: 'Thanks for subscribing!' });
    } catch (err) {
      setNote({ ok: false, text: err.fields?.email || err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="subscribe">
        <input type="email" placeholder="Enter Your Email" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button disabled={busy}>{busy ? '...' : 'Subscribe'}</button>
      </div>
      {note && <p className={`subscribe-note ${note.ok ? 'ok' : 'bad'}`}>{note.text}</p>}
    </form>
  );
}

export default function Footer() {
  const { user } = useAuth();
  if (user?.role === 'admin') return null; // staff screens do not need the customer footer
  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div>
          <h4>Menu</h4>
          <Link to="/">Home</Link>
          <Link to="/#why">Why Choose Us</Link>
          <Link to="/#special">Special Menu</Link>
          <Link to="/menu">Regular Food</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/#why">How It Works</Link>
          <span>Pickup 12:00 – 3:00 PM</span>
          {user?.role === 'student' ? <Link to="/orders">My Orders</Link> : !user && <Link to="/login">Log In</Link>}
        </div>
        <div>
          <h4>Contact</h4>
          <span>{CONTACT.phone}</span>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <span>{CONTACT.address}</span>
        </div>
        <div>
          <h4>Subscribe Our Newsletter</h4>
          <Subscribe />
        </div>
      </div>
    </footer>
  );
}
