import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../CartContext.jsx';
import { pkr } from '../utils.js';
import DishCard from '../components/DishCard.jsx';
import Dots from '../components/Dots.jsx';

const PER_PAGE = 6; // 3 x 2 like the design

export default function Menu() {
  const { items: cart, add, setQty, count, total } = useCart();
  const [menu, setMenu] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const searchRef = useRef(null);

  useEffect(() => {
    api('/menu').then(setMenu).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  // the search icon in the navbar links here with ?focus=search
  useEffect(() => {
    if (params.get('focus') === 'search') searchRef.current?.focus();
  }, [params]);

  const categories = useMemo(() => ['All', ...new Set(menu.map((m) => m.category))], [menu]);

  // S2 - category filter + search, done in the browser on the list we already have
  const shown = menu.filter(
    (m) => (category === 'All' || m.category === category) && m.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  useEffect(() => setPage(0), [category, search]);

  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const visible = shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const qtyOf = (id) => cart.find((c) => c.id === id)?.qty || 0;

  return (
    <>
      <div className="section-head">
        <h1 className="section-title">Our regular food</h1>
        <p>This is our daily food list. Here you will find all kinds of food, choose your favorite food and order.</p>
      </div>

      <input ref={searchRef} className="search" type="search" placeholder="Search food..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="chips">
        {categories.map((c) => (
          <button key={c} className={`chip ${c === category ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>

      {error && <div className="alert error">{error}</div>}
      {loading && <p className="muted center">Loading menu...</p>}
      {!loading && !error && shown.length === 0 && <p className="muted center">No items found.</p>}

      <div className="dish-grid cols-3">
        {visible.map((m) => (
          <DishCard key={m.id} item={m}>
            {!m.available ? (
              <button className="btn small" disabled>Unavailable</button>
            ) : qtyOf(m.id) === 0 ? (
              <button className="btn small" onClick={() => add(m)}>Add</button>
            ) : (
              <div className="stepper">
                <button onClick={() => setQty(m.id, qtyOf(m.id) - 1)} aria-label="less">−</button>
                <span>{qtyOf(m.id)}</span>
                <button onClick={() => setQty(m.id, qtyOf(m.id) + 1)} aria-label="more">+</button>
              </div>
            )}
          </DishCard>
        ))}
      </div>
      <Dots count={pages} index={page} onChange={setPage} />

      {count > 0 && (
        <Link to="/cart" className="cart-bar mono">
          <span>{count} item{count > 1 ? 's' : ''}</span>
          <span>View cart · {pkr(total)}</span>
        </Link>
      )}
    </>
  );
}
