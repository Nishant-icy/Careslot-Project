require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

(async function seed() {
  const email = (process.env.ADMIN_EMAIL || 'admin@clinic.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI must be set in backend/.env');
  if (!password || password.length < 12) {
    throw new Error('Set ADMIN_PASSWORD to a unique password with at least 12 characters in backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  const existingAdmin = await User.findOne({ email });
  if (existingAdmin && existingAdmin.role !== 'admin') {
    throw new Error('ADMIN_EMAIL is already used by a non-admin account');
  }
  if (!existingAdmin) {
    await User.create({ name: 'Admin', email, role: 'admin', password: await bcrypt.hash(password, 12) });
    console.log('Admin created:', email);
  } else {
    console.log('Admin already exists:', email);
  }

  if (!(await Doctor.countDocuments())) {
    await Doctor.insertMany([
      { name: 'Dr. Asha Rao', specialization: 'Cardiology', email: 'asha@clinic.com', phone: '9000000001', experience: 12, fee: 800, bio: 'Heart health and preventive care.' },
      { name: 'Dr. Vikram Shah', specialization: 'Dermatology', email: 'vikram@clinic.com', phone: '9000000002', experience: 8, fee: 600, bio: 'Skin, hair and allergy care.' },
      { name: 'Dr. Meera Iyer', specialization: 'Pediatrics', email: 'meera@clinic.com', phone: '9000000003', experience: 10, fee: 500, bio: 'Child health from newborn to teen.' },
    ]);
    console.log('Sample doctors added');
  }
})()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
