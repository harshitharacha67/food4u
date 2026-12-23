import React, { useState } from 'react';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from './home.jsx';
import Veg from './Veg.jsx';
import NonVeg from './Nonveg.jsx';
import AboutUs from './Aboutus.jsx';
import Cart from './Cart.jsx';
import Desserts from './desserts.jsx';
import Drinks from './drinks.jsx';
import Signin from './signin.jsx';
import Login from './login.jsx';
import { apiRequest, getCurrentUser, logoutUser } from './api.js';
import './App.css';

function Contact() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setLoading(true);
    try {
      const result = await apiRequest('/contact', { method: 'POST', body: JSON.stringify({ name: form.name.value, email: form.email.value, message: form.message.value }) });
      setSent(true);
      form.reset();
      toast.success(result.message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="simple-page">
      <div className="page-heading"><span className="eyebrow">FOOD4U</span><h1>Let's talk food</h1><p>Questions, feedback or just want to say hello? We'd love to hear from you.</p></div>
      <form className="form-card" onSubmit={submit}>
        <label>Your name<input name="name" required minLength="2" placeholder="Your name" /></label>
        <label>Email address<input name="email" required type="email" placeholder="you@example.com" /></label>
        <label>Message<textarea name="message" required minLength="5" rows="5" /></label>
        <button className="primary-btn" type="submit" disabled={loading}>{loading ? 'Sending…' : 'Send message'}</button>
        {sent && <p className="form-note">Your message has been received.</p>}
      </form>
    </section>
  );
}

function AppContent() {
  const cartItems = useSelector((state) => state.cart);
  const [user, setUser] = useState(getCurrentUser);
  const navigate = useNavigate();
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const links = [['/home', 'Home'], ['/aboutus', 'About Us'], ['/veg', 'Veg'], ['/nonveg', 'Non-Veg'], ['/desserts', 'Desserts'], ['/drinks', 'Drinks'], ['/cart', 'Cart']];

  function handleLogout() {
    logoutUser();
    setUser(null);
    toast.info('You have been logged out.');
    navigate('/home');
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink to="/home" className="brand"><span className="brand-mark">F</span><span>Food4U<small>FOOD, MADE EASY</small></span></NavLink>
        <nav className="nav-menu" aria-label="Main navigation">
          {links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{label}{label === 'Cart' && <span className="cart-count">{cartCount}</span>}</NavLink>)}
          {user ? <><span className="nav-link welcome-user">Welcome, {user.name}</span><button type="button" className="logout-btn" onClick={handleLogout}>Logout</button></> : <><NavLink to="/login" className="nav-link">Login</NavLink><NavLink to="/signup" className="nav-link">Sign Up</NavLink></>}
          <NavLink to="/contact" className="nav-link">Contact Us</NavLink>
        </nav>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/veg" element={<Veg />} />
          <Route path="/nonveg" element={<NonVeg />} />
          <Route path="/desserts" element={<Desserts />} />
          <Route path="/drinks" element={<Drinks />} />
          <Route path="/cart" element={<Cart user={user} />} />
          <Route path="/signup" element={<Signin onLogin={setUser} />} />
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </main>
      <footer className="site-footer"><div><strong>Food4U</strong><p>Your cravings, delivered.</p></div><span>© 2026 Food4U. Made for food lovers.</span></footer>
    </div>
  );
}

export default function App() {
  return <BrowserRouter><ToastContainer position="top-right" autoClose={2400} newestOnTop /><AppContent /></BrowserRouter>;
}
