import 'dotenv/config';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
const products = [
  ['Modern table lamp','decoration','29','40','https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900','Warm minimalist lighting for your home.'],
  ['Smart speaker','speakers','49','69','https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900','Rich sound in a compact design.'],
  ['Smart watch','wearables','59','89','https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900','Everyday fitness and notifications.'],
  ['Wireless headphones','audio','79','119','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900','Comfortable sound for every day.'],
  ['Desk accessories set','home','24','35','https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900','A clean workspace starts here.'],
  ['Portable camera','electronics','99','139','https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900','Capture moments wherever you go.']
].map(([name,category,price,mrp,image,description]) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g,'-'), category, price: Number(price), mrp: Number(mrp), images: [image], description, stock: 25, featured: true }));
await connectDB();
for (const product of products) await Product.findOneAndUpdate({ slug: product.slug }, product, { upsert: true, new: true, setDefaultsOnInsert: true });
console.log(`Seeded ${products.length} RawatShop demo products`);
process.exit(0);
