import 'dotenv/config';
import dns from 'dns';
import mongoose from 'mongoose';

dns.setServers(['8.8.8.8', '8.8.4.4']);
import Sale from './models/Sale.js';
import User from './models/User.js';
import Payout from './models/Payout.js';

const MONGO_URI = process.env.MONGO_URI;

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB from seeds');


  await Sale.deleteMany({});
  await User.deleteMany({});
  await Payout.deleteMany({});
  console.log('Cleared existing data');

  
  await User.create({ userId: 'vinay', walletBalance: 0 });
  console.log('Created user: vinay');

  const sales = [
    { userId: 'vinay', brand: 'brand_1', status: 'pending', earning: 50 }
  ];
  await Sale.insertMany(sales);
  console.log('Created pending sales');

  console.log('\nSeed complete! Database is ready.');
  console.log('Total pending earnings: Rs.50');
  console.log('Expected advance payout: Rs.5 (10%)');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
