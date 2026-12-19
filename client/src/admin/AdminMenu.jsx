import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Field from '../components/Field.jsx';
import { pkr } from '../utils.js';

const EMPTY = { name: '', category: '', price: '', imageUrl: '', available: true };

export default function AdminMenu() {
  const [menu, setMenu] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  const load = () => api('/menu').then(setMenu).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const reset = () => { setForm(EMPTY); setEditingId(null); setFields({}); setError(''); };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ name: item.name, category: item.category, price: String(item.price), imageUrl: item.imageUrl, available: item.available });
    setFields({}); setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // A2 - add (POST) or edit (PUT)
  const submit = async (e) => {
    e.preventDefault();
    setError(''); setFields({}); setBusy(true);
    try {
      await api(editingId ? `/admin/menu/${editingId}` : '/admin/menu', {
        method: editingId ? 'PUT' : 'POST',
        body: form,
      });
      reset();
      load();
    } catch (err) {
      setError(err.message); setFields(err.fields);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (item) => {
    try {
      await api(`/admin/menu/${item.id}/availability`, { method: 'PATCH', body: { available: !item.available } });
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await api(`/admin/menu/${item.id}`, { method: 'DELETE' });
      if (editingId === item.id) reset();
      load();
    } catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>Manage menu</h1>

      <form className="card form-grid" onSubmit={submit} noValidate>
        <h2 className="span-all">{editingId ? 'Edit item' : 'Add new item'}</h2>
        {error && <div className="alert error span-all">{error}</div>}
        <Field label="Name" value={form.name} onChange={set('name')} error={fields.name} />
        <Field label="Category" value={form.category} onChange={set('category')} error={fields.category} placeholder="e.g. Drinks" />
        <Field label="Price (PKR)" type="number" min="1" value={form.price} onChange={set('price')} error={fields.price} />
        <Field label="Image link (optional)" value={form.imageUrl} onChange={set('imageUrl')} error={fields.imageUrl} placeholder="/images/chai.webp or https://..." />
        <label className="check span-all">
          <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} />
          Available (untick = sold out)
        </label>
        <div className="span-all actions">
          <button className="btn" disabled={busy}>{editingId ? 'Save changes' : 'Add item'}</button>
          {editingId && <button type="button" className="btn ghost" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {menu.map((m) => (
              <tr key={m.id}>
                <td><img className="thumb" src={m.imageUrl} alt="" /></td>
                <td>{m.name}</td>
                <td>{m.category}</td>
                <td className="mono">{pkr(m.price)}</td>
                <td><span className={`status ${m.available ? 'Ready' : 'Soldout'}`}>{m.available ? 'Available' : 'Sold out'}</span></td>
                <td className="actions">
                  <button className="btn small ghost" onClick={() => toggle(m)}>{m.available ? 'Mark sold out' : 'Mark available'}</button>
                  <button className="btn small ghost" onClick={() => startEdit(m)}>Edit</button>
                  <button className="btn small danger" onClick={() => remove(m)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
