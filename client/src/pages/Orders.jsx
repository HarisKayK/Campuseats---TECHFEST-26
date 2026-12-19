import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { fmtDate, fmtTime, pkr, STATUSES } from '../utils.js';

function OrderCard({ order }) {
  const step = STATUSES.indexOf(order.status);
  return (
    <article className="card order">
      <div className="order-head">
        <h3 className="mono">{order.orderNumber}</h3>
        <span className={`status ${order.status}`}>{order.status}</span>
      </div>

      {/* progress: Pending -> Preparing -> Ready -> Collected */}
      <ol className="steps">
        {STATUSES.map((s, i) => (
          <li key={s} className={i <= step ? 'done' : ''}>{s}</li>
        ))}
      </ol>

      <ul className="lines">
        {order.items.map((it, i) => (
          <li key={i}><span>{it.quantity} × {it.name}</span><span className="mono">{pkr(it.price * it.quantity)}</span></li>
        ))}
      </ul>
      <div className="order-foot">
        <span className="muted small">Ordered {fmtDate(order.createdAt)} · Pickup {fmtTime(order.pickupTime)}</span>
        <strong className="mono">{pkr(order.total)}</strong>
      </div>
    </article>
  );
}

export default function Orders() {
  const location = useLocation();
  const placed = location.state?.placed;
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/orders').then((d) => { setOrders(d); setError(''); }).catch((e) => setError(e.message));
  }, []);

  // S4 - ask the server again every 5 seconds so the status updates by itself
  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const active = (orders || []).filter((o) => o.status !== 'Collected');
  const past = (orders || []).filter((o) => o.status === 'Collected');

  return (
    <>
      <div className="row-between">
        <h1>My orders</h1>
        <button className="btn small ghost" onClick={load}>Refresh</button>
      </div>

      {placed && <div className="alert success">Order placed! Your order number is <strong className="mono">{placed}</strong>.</div>}
      {error && <div className="alert error">{error}</div>}
      {orders === null && !error && <p className="muted">Loading...</p>}
      {orders && orders.length === 0 && <p className="muted">You have not ordered anything yet.</p>}

      {active.length > 0 && <h2>Active</h2>}
      {active.map((o) => <OrderCard key={o.id} order={o} />)}

      {past.length > 0 && <h2>Past orders</h2>}
      {past.map((o) => <OrderCard key={o.id} order={o} />)}
    </>
  );
}
