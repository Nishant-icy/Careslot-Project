const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { wrap, httpError } = require('../middleware/error');

const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// Public signup always creates a patient; admins come from seed.js
router.post('/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (await User.findOne({ email: email.toLowerCase() })) throw httpError(409, 'Email is already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'patient' });
  res.status(201).json({ token: sign(user), user: out(user) });
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw httpError(401, 'Incorrect email or password');
  res.json({ token: sign(user), user: out(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: out(req.user) }));
module.exports = router;
