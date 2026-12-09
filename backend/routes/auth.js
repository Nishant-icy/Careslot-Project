const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { protect } = require('../middleware/auth');
const { wrap, httpError } = require('../middleware/error');

const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// Admin accounts are provisioned separately; public signup is limited to patients and doctors.
router.post('/register', wrap(async (req, res) => {
  const { name, email, password, role = 'patient', specialization, phone, experience, fee, bio } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (!['patient', 'doctor'].includes(role)) throw httpError(403, 'Public registration is limited to patients and doctors');
  if (typeof password !== 'string' || password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (role === 'doctor' && !String(specialization || '').trim()) throw httpError(400, 'Specialization is required for doctor registration');
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) throw httpError(409, 'Email is already registered');

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
    role,
  });
  try {
    if (role === 'doctor') {
      await Doctor.create({
        user: user._id,
        name: user.name,
        specialization: specialization.trim(),
        email: user.email,
        phone,
        experience,
        fee,
        bio,
        approved: false,
      });
    }
    res.status(201).json({ token: sign(user), user: out(user) });
  } catch (error) {
    if (role === 'doctor') await Doctor.deleteOne({ user: user._id });
    await User.deleteOne({ _id: user._id });
    throw error;
  }
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');
  if (role && !['patient', 'doctor', 'admin'].includes(role)) throw httpError(400, 'Invalid account type');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password)) || (role && user.role !== role))
    throw httpError(401, 'Incorrect email or password for this account type');
  res.json({ token: sign(user), user: out(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: out(req.user) }));
module.exports = router;
