import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

async function createAdmin() {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'venkatesh';
  const email = (process.env.ADMIN_EMAIL || 'sirisettyvenkatesh@gmail.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'VKRoyal18172';

  if (!email || !password) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD are required environment variables.');
    process.exit(1);
  }

  try {
    const existingAdmin = await User.findOne({ email });

    const hashedPassword = await bcrypt.hash(password, 10);

    if (existingAdmin) {
      console.log(`Email ${email} already exists. Elevating permissions to ADMIN and resetting password...`);
      existingAdmin.role = 'ADMIN';
      existingAdmin.password = hashedPassword;
      existingAdmin.name = name;
      existingAdmin.isBanned = false; // ensure admin is never banned
      await existingAdmin.save();
      console.log('[OK] Existing user successfully elevated to ADMIN and credentials updated.');
    } else {
      console.log(`Writing new administrator account: ${name} (${email})...`);
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'ADMIN',
        isBanned: false
      });
      console.log('[OK] Administrator account created successfully.');
    }

    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (err: any) {
    console.error('Seeding administrator account failed:', err.message);
    process.exit(1);
  }
}

createAdmin();
