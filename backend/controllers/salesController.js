import Sale from '../models/Sale.js';
import User from '../models/User.js';


export const getSales = async (req, res) => {
  try {
    const { userId } = req.query;
    const filter = userId ? { userId } : {};
    const sales = await Sale.find(filter).sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const createSale = async (req, res) => {
  try {
    const { userId, brand, earning } = req.body;
    if (!userId || !brand || !earning) {
      return res.status(400).json({ error: 'userId, brand, and earning are required' });
    }
   
    await User.findOneAndUpdate(
      { userId },
      { userId },
      { upsert: true, new: true }
    );
    const sale = await Sale.create({ userId, brand, earning, status: 'pending' });
    res.status(201).json(sale);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
