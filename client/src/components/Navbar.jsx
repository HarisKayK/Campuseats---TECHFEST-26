import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useCart } from '../CartContext.jsx';
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from './Icons.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, clear } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);      // mobile menu
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const handleLogout = () => {
    clear(); // so the next person on this device does not see your cart
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';
  const links = isAdmin ? (
    <>
      <NavLink to="/admin/orders">Live Orders</NavLink>
      <NavLink to="/admin/menu">Manage Menu</NavLink>
    </>
  ) : (
    <>
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/menu">Menu</NavLink>
      {user && <NavLink to="/orders">My Orders</NavLink>}
      <Link to="/#why">About Us</Link>
      <Link to="/#contact">Contact</Link>
    </>
  );

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="brand">Campus<span>Eats</span></Link>
        <nav className={`nav-links ${open ? 'show' : ''}`}>{links}</nav>

        <div className="nav-actions">
          {!isAdmin && (
            <>
              <Link to="/menu?focus=search" className="icon-circle" aria-label="Search the menu"><SearchIcon width={17} height={17} /></Link>
              <Link to="/cart" className="icon-circle" aria-label={`Cart, ${count} items`}>
                <BagIcon width={17} height={17} />
                {count > 0 && <span className="badge">{count}</span>}
              </Link>
            </>
          )}
          {user ? (
            <button className="nav-pill" onClick={handleLogout}>Log out<span className="nav-name"> ({user.name.split(' ')[0]})</span></button>
          ) : (
            <>
              <Link to="/login" className="nav-pill ghost-pill">Log in</Link>
              <Link to="/signup" className="nav-pill">Sign Up</Link>
            </>
          )}
          <button className="icon-circle burger" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <CloseIcon width={18} height={18} /> : <MenuIcon width={18} height={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
