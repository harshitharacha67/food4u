import React from "react";
import Desserts from "./desserts";
import Drinks from "./drinks";
import { BrowserRouter, NavLink, Route, Routes, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Home from "./home.jsx";
import Veg from "./Veg";
import NonVeg from "./Nonveg.jsx";
import AboutUs from "./Aboutus.jsx";
import Cart from "./Cart";
import "./App.css";

function SimplePage({ title, subtitle, children }) {
  return <section className="simple-page"><div className="page-heading"><span className="eyebrow">FOOD4U</span><h1>{title}</h1><p>{subtitle}</p></div>{children}</section>;
}

function AuthPage({ signup = false }) {
  return <SimplePage title={signup ? "Create your account" : "Welcome back"} subtitle={signup ? "Join Food4U and make every meal memorable." : "Sign in to continue your food journey."}>
    <form className="form-card" onSubmit={e => { e.preventDefault(); alert("This is a frontend demo. Connect an authentication service to enable accounts."); }}>
      {signup && <label>Full name<input required placeholder="Your name" /></label>}
      <label>Email address<input required type="email" placeholder="you@example.com" /></label>
      <label>Password<input required type="password" placeholder="Enter your password" /></label>
      {signup && <label>Confirm password<input required type="password" placeholder="Re-enter your password" /></label>}
      <button className="primary-btn" type="submit">{signup ? "Create account" : "Sign in"}</button>
      <p className="form-note">Demo interface — authentication is not connected yet.</p>
    </form>
  </SimplePage>;
}

function Contact() {
  return <SimplePage title="Let's talk food" subtitle="Questions, feedback or just want to say hello? We'd love to hear from you.">
    <form className="form-card" onSubmit={e => { e.preventDefault(); alert("Thanks for reaching out! Connect a backend to receive messages."); }}>
      <label>Your name<input required placeholder="Your name" /></label>
      <label>Email address<input required type="email" placeholder="you@example.com" /></label>
      <label>Message<textarea required rows="5" placeholder="How can we help?" /></label>
      <button className="primary-btn" type="submit">Send message</button>
      <p className="form-note">Frontend demo form — messages are not sent to a server.</p>
    </form>
  </SimplePage>;
}

function App() {
  const cartItems = useSelector(state => state.cart);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const links = [
  ["/home", "Home"],
  ["/aboutus", "About Us"],
  ["/veg", "Veg"],
  ["/nonveg", "Non-Veg"],
  ["/desserts", "Desserts"],
  ["/drinks", "Drinks"],
  ["/cart", "Cart"],
  ["/login", "Login"],
  ["/signup", "Sign Up"],
  ["/contact", "Contact Us"]
];
  return <BrowserRouter>
    <div className="app-shell">
      <header className="site-header">
        <NavLink to="/home" className="brand"><span className="brand-mark">F</span><span>Food4U<small>FOOD, MADE EASY</small></span></NavLink>
        <nav className="nav-menu" aria-label="Main navigation">
          {links.map(([to, label]) => <NavLink key={to} to={to} className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}>
            {label}{label === "Cart" && <span className="cart-count">{cartCount}</span>}
          </NavLink>)}
        </nav>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/veg" element={<Veg />} />
          <Route path="/nonveg" element={<NonVeg />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage signup />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
          <Route path="/desserts" element={<Desserts />} />
          <Route path="/drinks" element={<Drinks />} />
        </Routes>
      </main>
      <footer className="site-footer"><div><strong>Food4U</strong><p>Your cravings, delivered.</p></div><span>© 2026 Food4U. Made for food lovers.</span></footer>
    </div>
  </BrowserRouter>;
}
export default App;
