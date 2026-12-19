import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../CartContext.jsx';
import { PICKUP_SLOTS, pkr } from '../utils.js';

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart();
  const navigate = useNavigate();
  const [pickupTime, setPickupTime] = useState('');
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  const placeOrder = async () => {
    setError(''); setFields({});
    if (!pickupTime) { setFields({ pickupTime: 'Choose a pickup time' }); return; }
    setBusy(true);
    try {
      // We send only ids + quantities. The server looks up the real prices.
      const order = await api('/orders', {
        method: 'POST',
        body: { pickupTime, items: items.map((i) => ({ menuItemId: i.id, quantity: i.qty })) },
      });
      clear();
      navigate('/orders', { state: { placed: order.orderNumber } });
    } catch (err) {
      setError(err.message); setFields(err.fields);
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="card center">
        <h1>Your cart is empty</h1>
        <p className="muted">Add something tasty from the menu.</p>
        <Link className="btn" to="/menu">Browse menu</Link>
      </div>
    );
  }

  return (
    <>
      <h1>Your cart</h1>
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        {items.map((i) => (
          <div className="cart-row" key={i.id}>
            <img src={i.imageUrl} alt="" />
            <div className="grow">
              <strong>{i.name}</strong>
              <div className="muted small mono">{pkr(i.price)} each</div>
            </div>
            <div className="stepper">
              <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="less">−</button>
              <span>{i.qty}</span>
              <button onClick={() => setQty(i.id, i.qty + 1)} aria-label="more">+</button>
            </div>
            <strong className="line-total mono">{pkr(i.price * i.qty)}</strong>
            <button className="icon-btn" onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`}>✕</button>
          </div>
        ))}
        <div className="total-row"><span>Total</span><strong className="mono">{pkr(total)}</strong></div>
      </div>

      <div className="card">
        <label className="field">
          <span>Pickup time (12:00 PM – 3:00 PM)</span>
          <select className={fields.pickupTime ? 'invalid' : ''} value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}>
            <option value="">Select a time</option>
            {PICKUP_SLOTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          {fields.pickupTime && <small className="error-text">{fields.pickupTime}</small>}
        </label>
        <button className="btn block accent" onClick={placeOrder} disabled={busy || items.length === 0}>
          {busy ? 'Placing order...' : `Place order · ${pkr(total)}`}
        </button>
      </div>
    </>
  );
}
