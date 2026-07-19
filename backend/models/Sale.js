import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  brand: { type: String, required: true, enum: ['brand_1', 'brand_2', 'brand_3'] },
  status: { type: String, default: 'pending', enum: ['pending', 'approved', 'rejected'] },
  earning: { type: Number, required: true },
  advancePaid: { type: Number, default: 0 },
  advanceDone: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Sale', saleSchema);
