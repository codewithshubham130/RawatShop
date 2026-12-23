import { Router } from 'express';
import { z } from 'zod';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
const addressSchema = z.object({
  fullName: z.string().min(2), phone: z.string().min(7),
  street: z.string().min(3), city: z.string().min(2),
  state: z.string().min(2), postalCode: z.string().min(4), country: z.string().optional()
});
router.post('/', async (req, res, next) => {
  try {
    const parsed = z.object({ items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(20) })).min(1), shippingAddress: addressSchema }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Check your cart and shipping address.' });
    const items = [];
    for (const line of parsed.data.items) {
      const product = await Product.findById(line.productId);
      if (!product || product.stock < line.quantity) return res.status(400).json({ message: `Insufficient stock for ${product?.name || 'a product'}.` });
      items.push({ product: product._id, name: product.name, image: product.images[0] || '', price: product.price, quantity: line.quantity });
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ user: req.user._id, items, shippingAddress: parsed.data.shippingAddress, subtotal, shipping: subtotal >= 999 ? 0 : 60, total: subtotal + (subtotal >= 999 ? 0 : 60) });
    for (const line of items) await Product.updateOne({ _id: line.product, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } });
    res.status(201).json({ order });
  } catch (e) { next(e); }
});
router.get('/my', async (req, res, next) => {
  try { res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
export default router;
