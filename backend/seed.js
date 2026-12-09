require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL || 'admin@clinic.com';
  if (!(await User.findOne({ email }))) {
    await User.create({ name: 'Admin', email, role: 'admin', password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10) });
    console.log('Admin created:', email);
  }
  if (!(await Doctor.countDocuments())) {
    await Doctor.insertMany([
      { name: 'Dr. Asha Rao', specialization: 'Cardiology', email: 'asha@clinic.com', phone: '9000000001', experience: 12, fee: 800, bio: 'Heart health and preventive care.' },
      { name: 'Dr. Vikram Shah', specialization: 'Dermatology', email: 'vikram@clinic.com', phone: '9000000002', experience: 8, fee: 600, bio: 'Skin, hair and allergy care.' },
      { name: 'Dr. Meera Iyer', specialization: 'Pediatrics', email: 'meera@clinic.com', phone: '9000000003', experience: 10, fee: 500, bio: 'Child health from newborn to teen.' }]);
    console.log('Sample doctors added');
  }
  process.exit(0);
})();
