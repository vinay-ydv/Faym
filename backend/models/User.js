import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  walletBalance: { type: Number, default: 0 },
  lastWithdrawalAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
