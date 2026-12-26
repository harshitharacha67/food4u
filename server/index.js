import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDb, writeDb } from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-change-before-deploy';
const UPI_ID = process.env.VITE_UPI_ID || '';
const PLATFORM_FEE = 5;
const COUPONS = {
  FOOD10: (subtotal) => subtotal * 0.1,
  WELCOME50: (subtotal) => Math.min(50, subtotal)
};
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: CLIENT_ORIGIN.split(',').map((x) => x.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));

const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const safeUser = ({ id, name, email, createdAt }) => ({ id, name, email, createdAt });

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session expired. Please log in again.' });
  }
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Food4U API' }));

app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (name.length < 2) return res.status(400).json({ message: 'Please enter your full name.' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
  const db = readDb();
  if (db.users.some((user) => user.email === email)) return res.status(409).json({ message: 'This email is already registered. Please log in.' });
  const user = { id: crypto.randomUUID(), name, email, passwordHash: await bcrypt.hash(password, 12), createdAt: new Date().toISOString() };
  db.users.push(user);
  writeDb(db);
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: safeUser(user) });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = readDb().users.find((item) => item.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Incorrect email or password.' });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: safeUser(user) });
}));

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = readDb().users.find((item) => item.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'Account not found.' });
  res.json({ user: safeUser(user) });
});

app.post('/api/orders', requireAuth, (req, res) => {
  const { items, address, phone, paymentMethod } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Your cart is empty.' });
  if (!String(address || '').trim() || String(address).trim().length < 8) return res.status(400).json({ message: 'Please enter a complete delivery address.' });
  if (!/^[0-9+()\-\s]{10,16}$/.test(String(phone || '').trim())) return res.status(400).json({ message: 'Please enter a valid phone number.' });
  if (!['cod', 'upi'].includes(paymentMethod) || (paymentMethod === 'upi' && !UPI_ID)) return res.status(400).json({ message: 'Please choose a supported payment method.' });
  const cleanUpiReference = String(req.body.upiReference || '').trim();
  if (paymentMethod === 'upi' && (cleanUpiReference.length < 6 || cleanUpiReference.length > 50)) {
    return res.status(400).json({ message: 'Enter a valid UPI transaction reference number after paying.' });
  }
  const menuPrices = {
    'veg:1': 149, 'veg:2': 229, 'veg:3': 249, 'veg:4': 219, 'veg:5': 129, 'veg:6': 199, 'veg:7': 189, 'veg:8': 139,
    'nonveg:101': 289, 'nonveg:102': 279, 'nonveg:103': 319, 'nonveg:104': 259, 'nonveg:105': 249, 'nonveg:106': 329,
    'desserts:101': 149, 'desserts:102': 199, 'desserts:103': 99, 'desserts:104': 119, 'desserts:105': 179, 'desserts:106': 89, 'desserts:107': 159, 'desserts:108': 129,
    'drinks:201': 99, 'drinks:202': 149, 'drinks:203': 129, 'drinks:204': 139, 'drinks:205': 89, 'drinks:206': 79, 'drinks:207': 159, 'drinks:208': 99
  };
  const cleanItems = items.map((item) => ({
    id: String(item.id), category: String(item.category || ''), name: String(item.name || '').slice(0, 100),
    price: Number(item.price), quantity: Number(item.quantity), image: String(item.image || '')
  }));
  if (cleanItems.some((item) => !item.name || menuPrices[`${item.category}:${item.id}`] !== item.price || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50)) {
    return res.status(400).json({ message: 'One or more cart items are invalid. Please refresh your menu and try again.' });
  }
  const couponCode = String(req.body.couponCode || '').trim().toUpperCase();
  if (couponCode && !Object.hasOwn(COUPONS, couponCode)) return res.status(400).json({ message: 'Invalid coupon code.' });
  const subtotal = cleanItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponCode ? Number(COUPONS[couponCode](subtotal).toFixed(2)) : 0;
  const total = Number((subtotal + PLATFORM_FEE - discount).toFixed(2));
  const order = { id: `F4U-${Date.now().toString(36).toUpperCase()}`, userId: req.user.id, items: cleanItems, subtotal, platformFee: PLATFORM_FEE, couponCode: couponCode || null, discount, total, address: String(address).trim(), phone: String(phone).trim(), paymentMethod, upiId: paymentMethod === 'upi' ? UPI_ID : null, upiReference: paymentMethod === 'upi' ? cleanUpiReference : null, paymentStatus: paymentMethod === 'upi' ? 'Pending manual verification' : 'Cash on Delivery', status: 'Placed', createdAt: new Date().toISOString() };
  const db = readDb();
  db.orders.push(order);
  writeDb(db);
  res.status(201).json({ message: 'Your order has been placed!', order });
});

app.get('/api/orders/mine', requireAuth, (req, res) => {
  const orders = readDb().orders.filter((order) => order.userId === req.user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ orders });
});

app.post('/api/contact', (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const message = String(req.body.message || '').trim();
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || message.length < 5) return res.status(400).json({ message: 'Please complete all contact fields.' });
  const db = readDb();
  const contact = { id: crypto.randomUUID(), name, email, message, createdAt: new Date().toISOString() };
  db.contacts.push(contact);
  writeDb(db);
  res.status(201).json({ message: 'Thank you! Your message has been received.' });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (error) => { if (error) next(); });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

app.listen(PORT, () => console.log(`Food4U API running at http://localhost:${PORT}`));
