import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { registerUser } from './api.js';
import './signin.css';

export default function Signin({ onLogin }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = form.password.value;
    if (password !== form.confirmPassword.value) return setError('Passwords do not match.');
    if (password.length < 8) return setError('Password must contain at least 8 characters.');
    setLoading(true);
    setError('');
    try {
      const user = await registerUser({ name: form.name.value, email: form.email.value, password });
      onLogin(user);
      toast.success('Your Food4U account has been created.');
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="signin-page">
      <div className="signin-heading"><span>FOOD4U</span><h1>Create your account</h1><p>Join Food4U and make every meal memorable.</p></div>
      <form className="signin-form" onSubmit={handleSubmit}>
        <label htmlFor="signup-name">Full Name</label>
        <input id="signup-name" type="text" name="name" placeholder="Enter your full name" minLength="2" required />
        <label htmlFor="signup-email">Email Address</label>
        <input id="signup-email" type="email" name="email" placeholder="Enter your email" autoComplete="email" required />
        <label htmlFor="signup-password">Password</label>
        <input id="signup-password" type="password" name="password" placeholder="At least 8 characters" minLength="8" autoComplete="new-password" required />
        <label htmlFor="signup-confirm">Confirm Password</label>
        <input id="signup-confirm" type="password" name="confirmPassword" placeholder="Confirm your password" minLength="8" autoComplete="new-password" required />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create Account'}</button>
        <p className="signin-note">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </section>
  );
}
