import { Router } from 'express';
import Product from '../models/Product.js';
const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const { search = '', category, featured, limit = 60 } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (search.trim()) filter.$text = { $search: search.trim() };
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(Math.min(Number(limit) || 60, 100));
    res.json({ products });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch (e) { next(e); }
});
export default router;
