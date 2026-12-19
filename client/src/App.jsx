import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Menu from './pages/Menu.jsx';
import Cart from './pages/Cart.jsx';
import Orders from './pages/Orders.jsx';
import AdminOrders from './admin/AdminOrders.jsx';
import AdminMenu from './admin/AdminMenu.jsx';

// New page -> scroll to top. Links like /#why -> scroll to that section.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return; }
    const t = setTimeout(() => {
      try { document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }); } catch { /* bad hash */ }
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return (
    <>
      <ScrollManager />
      <Navbar />
      <main className={isHome ? 'page-home' : 'container page'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/menu" element={<ProtectedRoute role="student"><Menu /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute role="student"><Cart /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute role="student"><Orders /></ProtectedRoute>} />

          <Route path="/admin/orders" element={<ProtectedRoute role="admin"><AdminOrders /></ProtectedRoute>} />
          <Route path="/admin/menu" element={<ProtectedRoute role="admin"><AdminMenu /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
