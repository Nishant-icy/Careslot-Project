const router = require('express').Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');
const { wrap, httpError } = require('../middleware/error');

router.use(protect);

router.get('/me', authorize('doctor'), wrap(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) throw httpError(404, 'Doctor profile not found');
  res.json(doctor);
}));

router.get('/', authorize('patient', 'admin'), wrap(async (req, res) => {
  const { q } = req.query;
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { specialization: new RegExp(q, 'i') }] } : {};
  if (req.user.role === 'patient') filter.approved = { $ne: false };
  res.json(await Doctor.find(filter).sort('name'));
}));

router.get('/:id', authorize('patient', 'admin'), wrap(async (req, res) => {
  const d = await Doctor.findById(req.params.id);
  if (!d || (req.user.role === 'patient' && d.approved === false)) throw httpError(404, 'Doctor not found');
  res.json(d);
}));

// Slots already taken for a doctor on a date
router.get('/:id/booked', authorize('patient'), wrap(async (req, res) => {
  const doctor = await Doctor.findOne({ _id: req.params.id, approved: { $ne: false } }).select('_id');
  if (!doctor) throw httpError(404, 'Doctor not found');
  const list = await Appointment.find({ doctor: req.params.id, date: req.query.date, status: { $ne: 'cancelled' } });
  res.json(list.map((a) => a.time));
}));

router.post('/', authorize('admin'), wrap(async (req, res) => res.status(201).json(await Doctor.create(req.body))));

router.patch('/:id/approve', authorize('admin'), wrap(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, { approved: true }, { new: true, runValidators: true });
  if (!doctor) throw httpError(404, 'Doctor not found');
  res.json(doctor);
}));

router.put('/:id', authorize('admin'), wrap(async (req, res) => {
  const d = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!d) throw httpError(404, 'Doctor not found');
  res.json(d);
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  if (await Appointment.exists({ doctor: req.params.id, status: { $in: ['pending', 'confirmed'] } }))
    throw httpError(400, 'Doctor has active appointments. Cancel or complete them first');
  const d = await Doctor.findByIdAndDelete(req.params.id);
  if (!d) throw httpError(404, 'Doctor not found');
  if (d.user) await User.findByIdAndDelete(d.user);
  res.json({ message: 'Doctor deleted' });
}));
module.exports = router;
