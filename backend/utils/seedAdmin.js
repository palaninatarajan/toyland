require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * Seeds initial Admin, Staff, and User accounts if they do not already exist.
 * Run with: npm run seed:admin
 */
const seedAccounts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const accounts = [
      {
        name: 'ToyLand Admin',
        email: 'admin@toyland.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '+91 90000 00001',
      },
      {
        name: 'ToyLand Staff',
        email: 'staff@toyland.com',
        password: 'Staff@123',
        role: 'staff',
        phone: '+91 90000 00002',
      },
      {
        name: 'ToyLand User',
        email: 'user@toyland.com',
        password: 'User@123',
        role: 'user',
        phone: '+91 90000 00003',
      },
    ];

    for (const acc of accounts) {
      const existing = await User.findOne({ email: acc.email });
      if (existing) {
        console.log(`ℹ️  ${acc.role.toUpperCase()} already exists: ${acc.email}`);
        continue;
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(acc.password, salt);

      await User.create({
        name: acc.name,
        email: acc.email,
        phone: acc.phone,
        passwordHash,
        role: acc.role,
        status: 'active',
      });

      console.log(`✅ ${acc.role.toUpperCase()} created: ${acc.email} / ${acc.password}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding accounts:', error.message);
    process.exit(1);
  }
};

seedAccounts();
