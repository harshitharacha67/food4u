import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginUser } from './api.js';
import './login.css';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await loginUser({ email: event.currentTarget.email.value, password: event.currentTarget.password.value });
      onLogin(user);
      toast.success('Welcome back!');
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-heading"><span>FOOD4U</span><h1>Welcome Back!</h1><p>Sign in to continue your food journey.</p></div>
      <form className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email Address</label>
        <input id="login-email" type="email" name="email" placeholder="Enter your email" autoComplete="email" required />
        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" name="password" placeholder="Enter your password" autoComplete="current-password" required />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Login'}</button>
        <p className="signup-text">New User? <Link to="/signup">Sign Up</Link></p>
      </form>
    </section>
  );
}
