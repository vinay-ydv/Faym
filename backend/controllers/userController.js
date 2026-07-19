import User from '../models/User.js';

export const getUser = async (req, res) => {
  try {
    const { userId } = req.params;
    let user = await User.findOne({ userId });
    if (!user) {
      user = await User.create({ userId });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ userId: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
