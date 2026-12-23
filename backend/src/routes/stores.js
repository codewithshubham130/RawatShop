import { Router } from 'express';
import { z } from 'zod';
import Store from '../models/Store.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/', protect, async (req, res, next) => {
  try {
    const schema = z.object({ name: z.string().min(2), username: z.string().min(3).regex(/^[a-z0-9-]+$/), description: z.string().max(1000).optional(), email: z.string().email(), contact: z.string().min(7), address: z.string().min(5) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Please complete all required store details.' });
    if (await Store.exists({ owner: req.user._id })) return res.status(409).json({ message: 'You have already submitted a store.' });
    const store = await Store.create({ ...parsed.data, owner: req.user._id });
    res.status(201).json({ store });
  } catch (e) { next(e); }
});
router.get('/me', protect, async (req, res, next) => {
  try { res.json({ store: await Store.findOne({ owner: req.user._id }) }); }
  catch (e) { next(e); }
});
export default router;
