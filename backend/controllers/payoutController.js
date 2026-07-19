import Sale from '../models/Sale.js';
import User from '../models/User.js';
import Payout from '../models/Payout.js';


export const runAdvancePayout = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const eligibleSales = await Sale.find({ userId, status: 'pending', advanceDone: false });

    if (eligibleSales.length === 0) {
      return res.json({ message: 'No eligible sales for advance payout', totalAdvance: 0, salesProcessed: 0 });
    }

    let totalAdvance = 0;

    for (const sale of eligibleSales) {
      const advance = sale.earning * 0.10;
      sale.advancePaid = advance;
      sale.advanceDone = true;
      await sale.save();
      totalAdvance += advance;
    }

    await User.findOneAndUpdate(
      { userId },
      { $inc: { walletBalance: totalAdvance } },
      { upsert: true, new: true }
    );

    await Payout.create({
      userId,
      amount: totalAdvance,
      type: 'advance',
      status: 'completed',
      description: `Advance payout for ${eligibleSales.length} pending sales`
    });

    res.json({
      message: 'Advance payout processed successfully',
      totalAdvance,
      salesProcessed: eligibleSales.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const reconcileSales = async (req, res) => {
  try {
    const { userId, reconciliations } = req.body;
    if (!userId || !reconciliations || !Array.isArray(reconciliations)) {
      return res.status(400).json({ error: 'userId and reconciliations array are required' });
    }

    let totalFinalPayout = 0;
    const breakdown = [];

    for (const { saleId, newStatus } of reconciliations) {
      if (!['approved', 'rejected'].includes(newStatus)) {
        return res.status(400).json({ error: `Invalid status: ${newStatus}` });
      }

      const sale = await Sale.findById(saleId);
      if (!sale) {
        return res.status(404).json({ error: `Sale not found: ${saleId}` });
      }
      if (sale.status !== 'pending') {
        breakdown.push({
          saleId,
          status: sale.status,
          earning: sale.earning,
          advancePaid: sale.advancePaid,
          adjustment: 0,
          note: 'Already reconciled, skipped'
        });
        continue;
      }

      let adjustment = 0;
      if (newStatus === 'approved') {
        adjustment = sale.earning - sale.advancePaid;
      } else {
        adjustment = -sale.advancePaid;
      }

      sale.status = newStatus;
      await sale.save();

      totalFinalPayout += adjustment;
      breakdown.push({
        saleId: sale._id,
        status: newStatus,
        earning: sale.earning,
        advancePaid: sale.advancePaid,
        adjustment
      });
    }

    if (totalFinalPayout !== 0) {
      await User.findOneAndUpdate(
        { userId },
        { $inc: { walletBalance: totalFinalPayout } },
        { new: true }
      );
    }

    await Payout.create({
      userId,
      amount: totalFinalPayout,
      type: 'reconciliation',
      status: 'completed',
      description: `Reconciliation: ${reconciliations.length} sales processed`
    });

    res.json({
      message: 'Reconciliation completed',
      totalFinalPayout,
      breakdown
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const withdrawPayout = async (req, res) => {
  try {
    const { userId, amount } = req.body;
    if (!userId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'userId and a positive amount are required' });
    }

    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.lastWithdrawalAt) {
      const hoursSinceLast = (Date.now() - new Date(user.lastWithdrawalAt).getTime()) / (1000 * 60 * 60);
      if (hoursSinceLast < 24) {
        const nextAllowed = new Date(new Date(user.lastWithdrawalAt).getTime() + 24 * 60 * 60 * 1000);
        return res.status(429).json({
          error: 'Withdrawal allowed only once every 24 hours',
          nextAllowedAt: nextAllowed
        });
      }
    }

    if (user.walletBalance < amount) {
      return res.status(400).json({
        error: 'Insufficient balance',
        walletBalance: user.walletBalance
      });
    }

    user.walletBalance -= amount;
    user.lastWithdrawalAt = new Date();
    await user.save();

    const payout = await Payout.create({
      userId,
      amount,
      type: 'withdrawal',
      status: 'initiated',
      description: `Withdrawal of ₹${amount}`
    });

    res.json({
      message: 'Withdrawal initiated successfully',
      payout,
      remainingBalance: user.walletBalance
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const updatePayoutStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['completed', 'cancelled', 'rejected', 'failed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const payout = await Payout.findById(id);
    if (!payout) return res.status(404).json({ error: 'Payout not found' });

    if (payout.status !== 'initiated') {
      return res.status(400).json({ error: 'Can only update initiated payouts' });
    }

    payout.status = status;
    await payout.save();

    if (['cancelled', 'rejected', 'failed'].includes(status)) {
      await User.findOneAndUpdate(
        { userId: payout.userId },
        { $inc: { walletBalance: payout.amount } },
        { new: true }
      );

      return res.json({
        message: `Payout ${status}. ₹${payout.amount} credited back to wallet.`,
        payout
      });
    }

    res.json({ message: `Payout marked as ${status}`, payout });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getPayouts = async (req, res) => {
  try {
    const { userId } = req.query;
    const filter = userId ? { userId } : {};
    const payouts = await Payout.find(filter).sort({ createdAt: -1 });
    res.json(payouts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
