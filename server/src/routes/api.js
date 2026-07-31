import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import Razorpay from 'razorpay';
import { Contact, Ingredient, Order, Pizza, User } from '../models/index.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const jwtSecret = () => process.env.JWT_SECRET || 'crustcraft-local-development-secret-change-in-production';
const tokenFor = (id) => jwt.sign({ id }, jwtSecret(), { expiresIn: '7d' });
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar, role: user.role, isVerified: user.isVerified });
const requireFields = (body, fields) => fields.filter((field) => !String(body[field] || '').trim());
const validStatuses = ['confirmed', 'preparing', 'baked', 'out-for-delivery', 'delivered', 'cancelled'];

router.get('/health', (req, res) => res.json({
  status: 'ok',
  service: 'CrustCraft API',
  database: req.app.get('databaseReady') ? 'connected' : 'disconnected',
  timestamp: new Date().toISOString(),
}));

router.post('/auth/register', asyncRoute(async (req, res) => {
  const missing = requireFields(req.body, ['name', 'email', 'phone', 'password']);
  if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(', ')}` });
  if (req.body.password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  const email = req.body.email.trim().toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ message: 'Email already registered' });
  const user = await User.create({ name: req.body.name.trim(), email, phone: req.body.phone.trim(), password: await bcrypt.hash(req.body.password, 12) });
  return res.status(201).json({ token: tokenFor(user.id), user: publicUser(user) });
}));

router.post('/auth/login', asyncRoute(async (req, res) => {
  const missing = requireFields(req.body, ['email', 'password']);
  if (missing.length) return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: req.body.email.trim().toLowerCase() }).select('+password');
  if (!user || !await bcrypt.compare(req.body.password, user.password)) return res.status(401).json({ message: 'Invalid email or password' });
  return res.json({ token: tokenFor(user.id), user: publicUser(user) });
}));

router.get('/auth/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));
router.patch('/auth/profile', protect, asyncRoute(async (req, res) => {
  const allowed = ['name', 'phone', 'avatar', 'addresses'];
  allowed.forEach((field) => { if (req.body[field] !== undefined) req.user[field] = req.body[field]; });
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}));
router.patch('/auth/password', protect, asyncRoute(async (req, res) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!await bcrypt.compare(req.body.currentPassword || '', user.password)) return res.status(400).json({ message: 'Current password is incorrect' });
  if (!req.body.newPassword || req.body.newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  return res.json({ message: 'Password updated' });
}));

router.get('/pizzas', asyncRoute(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
  const pizzas = await Pizza.find(filter).sort({ featured: -1, createdAt: -1 });
  return res.json(pizzas);
}));
router.get('/pizzas/:id', asyncRoute(async (req, res) => {
  const pizza = await Pizza.findById(req.params.id);
  return pizza ? res.json(pizza) : res.status(404).json({ message: 'Pizza not found' });
}));
router.post('/pizzas', protect, authorize('admin'), asyncRoute(async (req, res) => res.status(201).json(await Pizza.create(req.body))));
router.patch('/pizzas/:id', protect, authorize('admin'), asyncRoute(async (req, res) => {
  const pizza = await Pizza.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  return pizza ? res.json(pizza) : res.status(404).json({ message: 'Pizza not found' });
}));
router.delete('/pizzas/:id', protect, authorize('admin'), asyncRoute(async (req, res) => {
  const pizza = await Pizza.findByIdAndDelete(req.params.id);
  return pizza ? res.status(204).end() : res.status(404).json({ message: 'Pizza not found' });
}));

router.get('/ingredients', asyncRoute(async (req, res) => res.json(await Ingredient.find().sort({ category: 1, name: 1 }))));
router.get('/inventory', protect, authorize('admin'), asyncRoute(async (req, res) => res.json(await Ingredient.find().sort({ stock: 1 }))));
router.post('/inventory', protect, authorize('admin'), asyncRoute(async (req, res) => res.status(201).json(await Ingredient.create(req.body))));
router.patch('/inventory/:id', protect, authorize('admin'), asyncRoute(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  return ingredient ? res.json(ingredient) : res.status(404).json({ message: 'Ingredient not found' });
}));
router.delete('/inventory/:id', protect, authorize('admin'), asyncRoute(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndDelete(req.params.id);
  return ingredient ? res.status(204).end() : res.status(404).json({ message: 'Ingredient not found' });
}));

router.post('/orders', protect, asyncRoute(async (req, res) => {
  if (!Array.isArray(req.body.items) || !req.body.items.length) return res.status(400).json({ message: 'Order must contain at least one item' });
  const order = await Order.create({ ...req.body, user: req.user.id, status: 'confirmed', timeline: [{ status: 'confirmed', at: new Date() }] });
  req.app.get('io').to(`user:${req.user.id}`).emit('order:updated', order);
  return res.status(201).json(order);
}));
router.get('/orders/my', protect, asyncRoute(async (req, res) => res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }))));
router.get('/orders', protect, authorize('admin'), asyncRoute(async (req, res) => res.json(await Order.find().populate('user', 'name email phone').sort({ createdAt: -1 }))));
router.get('/orders/:id', protect, asyncRoute(async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user.id };
  const order = await Order.findOne(filter);
  return order ? res.json(order) : res.status(404).json({ message: 'Order not found' });
}));
router.patch('/orders/:id/status', protect, authorize('admin'), asyncRoute(async (req, res) => {
  if (!validStatuses.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status' });
  const order = await Order.findByIdAndUpdate(req.params.id, { $set: { status: req.body.status }, $push: { timeline: { status: req.body.status, at: new Date() } } }, { new: true });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  req.app.get('io').to(`user:${order.user}`).emit('order:updated', order);
  return res.json(order);
}));
router.patch('/orders/:id/cancel', protect, asyncRoute(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user.id, status: { $in: ['confirmed', 'preparing'] } });
  if (!order) return res.status(409).json({ message: 'Order cannot be cancelled' });
  order.status = 'cancelled';
  order.timeline.push({ status: 'cancelled', at: new Date() });
  await order.save();
  req.app.get('io').to(`user:${req.user.id}`).emit('order:updated', order);
  return res.json(order);
}));

router.post('/payments/razorpay/order', protect, asyncRoute(async (req, res) => {
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'A valid payment amount is required' });
  const mockMode = process.env.RAZORPAY_MOCK_MODE !== 'false' || !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET;
  if (mockMode) return res.json({ id: `order_mock_${Date.now()}`, amount: Math.round(amount * 100), currency: 'INR', status: 'created', mock: true, key: 'rzp_test_mock' });
  const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  return res.json(await razorpay.orders.create({ amount: Math.round(amount * 100), currency: 'INR', receipt: `cc_${Date.now()}` }));
}));
router.post('/payments/razorpay/verify', protect, (req, res) => {
  if (req.body.mock === true && String(req.body.razorpay_order_id || '').startsWith('order_mock_')) return res.json({ verified: true, mock: true });
  if (!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({ message: 'Razorpay credentials are not configured' });
  const message = `${req.body.razorpay_order_id}|${req.body.razorpay_payment_id}`;
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(message).digest('hex');
  const supplied = String(req.body.razorpay_signature || '');
  const verified = supplied.length === expected.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(supplied));
  return res.status(verified ? 200 : 400).json({ verified });
});

router.post('/contact', asyncRoute(async (req, res) => {
  const missing = requireFields(req.body, ['name', 'email', 'message']);
  if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(', ')}` });
  return res.status(201).json(await Contact.create(req.body));
}));

router.get('/admin/stats', protect, authorize('admin'), asyncRoute(async (req, res) => {
  const [orders, users, pizzas, lowStock, revenue] = await Promise.all([
    Order.countDocuments(), User.countDocuments({ role: 'user' }), Pizza.countDocuments(),
    Ingredient.find({ $expr: { $lte: ['$stock', '$reorderLevel'] } }),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
  ]);
  return res.json({ orders, users, pizzas, lowStock, revenue: revenue[0]?.total || 0 });
}));
router.get('/admin/users', protect, authorize('admin'), asyncRoute(async (req, res) => res.json(await User.find().sort({ createdAt: -1 }))));

export default router;
