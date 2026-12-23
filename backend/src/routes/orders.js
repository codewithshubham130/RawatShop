import { Router } from 'express';
import { z } from 'zod';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
const addressSchema = z.object({
  fullName: z.string().trim().min(2), phone: z.string().trim().min(7),
  street: z.string().trim().min(3), city: z.string().trim().min(2),
  state: z.string().trim().min(2), postalCode: z.string().trim().min(4), country: z.string().optional()
});
router.post('/', async (req, res, next) => {
  const reserved = [];
  try {
    const parsed = z.object({
      items: z.array(z.object({ productId: z.string().regex(/^[a-f\\d]{24}$/i), quantity: z.number().int().min(1).max(20) })).min(1),
      shippingAddress: addressSchema
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Check your cart and shipping address.' });
    const items = [];
    for (const line of parsed.data.items) {
      const product = await Product.findOneAndUpdate(
        { _id: line.productId, stock: { $gte: line.quantity } },
        { $inc: { stock: -line.quantity } },
        { new: true }
      );
      if (!product) {
        for (const r of reserved) await Product.updateOne({ _id: r.product }, { $inc: { stock: r.quantity } });
        return res.status(400).json({ message: 'A product is unavailable or does not have enough stock. Refresh your cart.' });
      }
      reserved.push({ product: product._id, quantity: line.quantity });
      items.push({ product: product._id, name: product.name, image: product.images[0] || '', price: product.price, quantity: line.quantity });
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({
      user: req.user._id, items, shippingAddress: parsed.data.shippingAddress,
      subtotal, shipping: subtotal >= 999 ? 0 : 60,
      total: subtotal + (subtotal >= 999 ? 0 : 60)
    });
    res.status(201).json({ order });
  } catch (e) {
    for (const r of reserved) await Product.updateOne({ _id: r.product }, { $inc: { stock: r.quantity } }).catch(() => {});
    next(e);
  }
});
router.get('/my', async (req, res, next) => {
  try { res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
export default router;
