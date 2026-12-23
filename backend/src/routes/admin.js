import { Router } from 'express';
import { z } from 'zod';
import { protect, allowRoles } from '../middleware/auth.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Store from '../models/Store.js';

const router = Router();
router.use(protect, allowRoles('admin'));

router.get('/summary', async (_req, res, next) => {
  try {
    const [users, products, orders, stores, revenue, pendingStores] = await Promise.all([
      User.countDocuments(), Product.countDocuments(), Order.countDocuments(), Store.countDocuments(),
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Store.countDocuments({ status: 'pending' })
    ]);
    res.json({ users, products, orders, stores, pendingStores, revenue: revenue[0]?.total || 0 });
  } catch (e) { next(e); }
});

router.get('/products', async (_req, res, next) => {
  try { res.json({ products: await Product.find().sort({ createdAt: -1 }).limit(200) }); }
  catch (e) { next(e); }
});
const productSchema = z.object({
  name: z.string().trim().min(2).max(140), slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  description: z.string().max(4000).optional().default(''), category: z.string().trim().min(2).max(80),
  price: z.coerce.number().min(0), mrp: z.coerce.number().min(0).optional().default(0),
  images: z.array(z.string().url()).max(8).optional().default([]),
  stock: z.coerce.number().int().min(0).optional().default(0), featured: z.boolean().optional().default(false)
});
router.post('/products', async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Check product details, image URLs, price and stock.' });
    const product = await Product.create(parsed.data);
    res.status(201).json({ product });
  } catch (e) { next(e); }
});
router.patch('/products/:id', async (req, res, next) => {
  try {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid product details.' });
    const product = await Product.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch (e) { next(e); }
});
router.delete('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/orders', async (_req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(300);
    res.json({ orders });
  } catch (e) { next(e); }
});
router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(['placed','processing','shipped','delivered','cancelled']) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid order status.' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: parsed.data.status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (e) { next(e); }
});

router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(500);
    res.json({ users });
  } catch (e) { next(e); }
});
router.get('/stores', async (_req, res, next) => {
  try {
    const stores = await Store.find().populate('owner', 'name email').sort({ createdAt: -1 });
    res.json({ stores });
  } catch (e) { next(e); }
});
router.patch('/stores/:id/status', async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(['approved','rejected','pending']) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid store status.' });
    const store = await Store.findByIdAndUpdate(req.params.id, { status: parsed.data.status }, { new: true, runValidators: true });
    if (!store) return res.status(404).json({ message: 'Store not found.' });
    if (parsed.data.status === 'approved') await User.findByIdAndUpdate(store.owner, { role: 'seller' });
    res.json({ store });
  } catch (e) { next(e); }
});

export default router;
