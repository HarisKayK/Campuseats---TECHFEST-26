import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useCart } from '../CartContext.jsx';
import { pkr } from '../utils.js';
import DishCard from '../components/DishCard.jsx';
import Dots from '../components/Dots.jsx';
import { ArrowIcon, BagIcon, CheckIcon, ClockIcon, FlameIcon, PlusIcon } from '../components/Icons.jsx';

const WHY = [
  { icon: <ClockIcon width={44} height={44} strokeWidth={1.6} />, title: 'Skip the Queue', text: 'Order from your seat and collect it on your break. No standing in line.' },
  { icon: <FlameIcon width={44} height={44} strokeWidth={1.6} />, title: 'Cooked Fresh', text: 'The kitchen starts cooking after you order, so it reaches you hot.' },
  { icon: <BagIcon width={44} height={44} strokeWidth={1.6} />, title: 'Quick Pickup', text: 'Pick a 15-minute slot between 12:00 and 3:00 PM and follow your order live.' },
];
const SPECIAL_PER_PAGE = 3;

const Leaf = ({ className }) => <span className={`leaf ${className}`} aria-hidden="true" />;

export default function Home() {
  const { user, loading } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(null);
  const [menuError, setMenuError] = useState('');
  const [page, setPage] = useState(0);
  const [flash, setFlash] = useState(null);

  const loadMenu = () => {
    setMenu(null); setMenuError('');
    api('/menu').then(setMenu).catch((e) => { setMenu([]); setMenuError(e.message); });
  };
  useEffect(() => { loadMenu(); }, []);

  const pool = useMemo(() => (menu || []).filter((m) => m.available), [menu]);
  const heroMain = pool.find((m) => /biryani/i.test(m.name)) || pool[0];
  const floaters = pool.filter((m) => m !== heroMain).slice(0, 4);
  const featured = pool.slice(0, 4);
  const special = pool.slice(4);
  const pages = Math.ceil(special.length / SPECIAL_PER_PAGE);
  const shownSpecial = special.slice(page * SPECIAL_PER_PAGE, (page + 1) * SPECIAL_PER_PAGE);

  if (loading) return null;
  if (user?.role === 'admin') return <Navigate to="/admin/orders" replace />;

  const isStudent = user?.role === 'student';
  // "Buy Now" = put it in the cart and go straight to checkout. Visitors are sent to log in first.
  const buyNow = (m) => {
    if (!isStudent) return navigate('/login');
    add(m);
    navigate('/cart');
  };
  const quickAdd = (m) => {
    if (!isStudent) return navigate('/login');
    add(m);
    setFlash(m.id);
    setTimeout(() => setFlash((f) => (f === m.id ? null : f)), 1200);
  };
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="hero">
        <Leaf className="l1" />
        <div className="hero-shape" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="hungry">Hungry?</span>
            <h1>Just come to CampusEats &amp; order</h1>
            <p>Order online, the kitchen cooks it fresh, and you collect it the moment it is ready. Canteen pickup 12:00 – 3:00 PM.</p>
            <div className="hero-btns">
              <button className="btn" onClick={() => navigate('/menu')}>Order Now</button>
              <button className="btn outline" onClick={() => scrollTo('featured')}>Explore More <ArrowIcon width={16} height={16} /></button>
            </div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-plate">{heroMain && <img src={heroMain.imageUrl} alt="" />}</div>
          {floaters.map((m, i) => (
            <span key={m.id} className={`float f${i + 1}`}><img src={m.imageUrl} alt="" /></span>
          ))}
          <span className="blob b1" /><span className="blob b2" /><span className="blob b3" /><span className="blob b4" />
        </div>
      </section>

      {/* ---------- featured dishes ---------- */}
      <section className="section" id="featured">
        <div className="container">
          <div className="dish-grid cols-4">
            {menu === null && Array.from({ length: 4 }, (_, i) => <div key={i} className="dish skeleton" />)}
            {featured.map((m) => (
              <DishCard key={m.id} item={m}>
                <button className="btn small" onClick={() => buyNow(m)}>Buy Now</button>
              </DishCard>
            ))}
          </div>
          {menuError && (
            <div className="alert error center">
              {menuError} <button className="btn small" onClick={loadMenu}>Try again</button>
            </div>
          )}
          {menu && menu.length === 0 && !menuError && <p className="muted center">The menu is empty right now. Please check back soon.</p>}
        </div>
      </section>

      {/* ---------- why choose us ---------- */}
      <section className="section has-leaf" id="why">
        <Leaf className="l2" />
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Why choose us?</h2>
            <p>Good food, no waiting. Here is what makes ordering from the canteen easier.</p>
          </div>
          <div className="why-grid">
            {WHY.map((w) => (
              <div className="why-card" key={w.title}>
                <div className="why-icon">{w.icon}</div>
                <h3>{w.title}</h3>
                <p className="muted small">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- special menu ---------- */}
      {special.length > 0 && (
        <section className="section has-leaf" id="special">
          <Leaf className="l3" />
          <div className="container">
            <div className="section-head">
              <h2 className="section-title">Special menu</h2>
              <p>Some of our special food menu is given here. These are what people order more.</p>
            </div>
            <div className="special-grid">
              {shownSpecial.map((m) => (
                <article className="special" key={m.id}>
                  <div className="dish-img"><img src={m.imageUrl} alt={m.name} width="256" height="256" loading="lazy" /></div>
                  <h3>{m.name}</h3>
                  <p className="muted small">{m.category}</p>
                  <strong className="special-price mono">{pkr(m.price)}</strong>
                  <button className="special-add" onClick={() => quickAdd(m)} aria-label={`Add ${m.name} to cart`}>
                    {flash === m.id ? <CheckIcon width={26} height={26} /> : <PlusIcon width={26} height={26} />}
                  </button>
                </article>
              ))}
            </div>
            <Dots count={pages} index={Math.min(page, pages - 1)} onChange={setPage} />
          </div>
        </section>
      )}
    </>
  );
}
