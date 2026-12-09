const router = require('express').Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');
const { wrap, httpError } = require('../middleware/error');

router.use(protect);

router.get('/', wrap(async (req, res) => {
  const { q } = req.query;
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { specialization: new RegExp(q, 'i') }] } : {};
  res.json(await Doctor.find(filter).sort('name'));
}));

router.get('/:id', wrap(async (req, res) => {
  const d = await Doctor.findById(req.params.id);
  if (!d) throw httpError(404, 'Doctor not found');
  res.json(d);
}));

// Slots already taken for a doctor on a date
router.get('/:id/booked', wrap(async (req, res) => {
  const list = await Appointment.find({ doctor: req.params.id, date: req.query.date, status: { $ne: 'cancelled' } });
  res.json(list.map((a) => a.time));
}));

router.post('/', authorize('admin'), wrap(async (req, res) => res.status(201).json(await Doctor.create(req.body))));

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
  res.json({ message: 'Doctor deleted' });
}));
module.exports = router;
