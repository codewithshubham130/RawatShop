import { Router } from 'express';
import { protect, allowRoles } from '../middleware/auth.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Store from '../models/Store.js';
const router = Router();
router.get('/summary', protect, allowRoles('admin'), async (_req, res, next) => {
  try {
    const [users, products, orders, stores, revenue] = await Promise.all([
      User.countDocuments(), Product.countDocuments(), Order.countDocuments(), Store.countDocuments(),
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }])
    ]);
    res.json({ users, products, orders, stores, revenue: revenue[0]?.total || 0 });
  } catch (e) { next(e); }
});
export default router;
