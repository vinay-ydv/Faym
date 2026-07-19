import mongoose from 'mongoose';

const payoutSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['advance', 'reconciliation', 'withdrawal'], required: true },
  status: { type: String, default: 'initiated', enum: ['initiated', 'completed', 'cancelled', 'rejected', 'failed'] },
  description: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Payout', payoutSchema);
