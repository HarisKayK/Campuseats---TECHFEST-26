import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { fmtDate, fmtTime, pkr, STATUSES } from '../utils.js';

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  // A3 - filter is sent to the backend as ?status=...
  const load = useCallback(() => {
    const q = filter === 'All' ? '' : `?status=${filter}`;
    api(`/admin/orders${q}`).then((d) => { setOrders(d); setError(''); }).catch((e) => setError(e.message));
  }, [filter]);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000); // new orders appear by themselves
    return () => clearInterval(t);
  }, [load]);

  // A4 - one click moves the order to the next status
  const advance = async (order) => {
    const next = STATUSES[STATUSES.indexOf(order.status) + 1];
    setBusyId(order.id);
    try {
      await api(`/admin/orders/${order.id}/status`, { method: 'PATCH', body: { status: next } });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="row-between">
        <h1>Live orders</h1>
        <button className="btn small ghost" onClick={load}>Refresh</button>
      </div>

      <div className="chips">
        {['All', ...STATUSES].map((s) => (
          <button key={s} className={`chip ${s === filter ? 'active' : ''}`} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      {error && <div className="alert error">{error}</div>}
      {orders === null && !error && <p className="muted">Loading...</p>}
      {orders && orders.length === 0 && <p className="muted">No orders here.</p>}

      {orders && orders.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Student</th><th>Items</th><th>Total</th><th>Pickup</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const next = STATUSES[STATUSES.indexOf(o.status) + 1];
                return (
                  <tr key={o.id}>
                    <td><strong className="mono">{o.orderNumber}</strong><div className="muted small">{fmtDate(o.createdAt)}</div></td>
                    <td>{o.studentName}<div className="muted small">{o.rollNumber}</div></td>
                    <td>{o.items.map((i, k) => <div key={k}>{i.quantity} × {i.name}</div>)}</td>
                    <td className="mono">{pkr(o.total)}</td>
                    <td className="mono">{fmtTime(o.pickupTime)}</td>
                    <td><span className={`status ${o.status}`}>{o.status}</span></td>
                    <td>
                      {next ? (
                        <button className="btn small" disabled={busyId === o.id} onClick={() => advance(o)}>Mark {next}</button>
                      ) : (
                        <span className="muted small">Done</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
