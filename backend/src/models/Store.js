import mongoose from 'mongoose';
const storeSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, default: '' },
  email: { type: String, required: true, lowercase: true },
  contact: { type: String, required: true },
  address: { type: String, required: true },
  logo: { type: String, default: '' },
  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' }
}, { timestamps: true });
export default mongoose.model('Store', storeSchema);
