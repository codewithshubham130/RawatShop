import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
if (!email) throw new Error('Set ADMIN_EMAIL to the email of an already registered RawatShop account.');
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
await mongoose.connect(process.env.MONGODB_URI);
const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
if (!user) {
  console.error('No account found for ADMIN_EMAIL. Register through the website first, then run this script.');
  await mongoose.disconnect();
  process.exit(1);
}
console.log(`Admin role enabled for ${user.email}. Sign out and sign in again to refresh your session.`);
await mongoose.disconnect();
