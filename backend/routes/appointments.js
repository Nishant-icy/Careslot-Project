const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, authorize } = require('../middleware/auth');
const { wrap, httpError } = require('../middleware/error');

const populate = (q) => q.populate('doctor', 'name specialization fee').populate('patient', 'name email');
router.use(protect);

// Patient books
router.post('/', authorize('patient'), wrap(async (req, res) => {
  const { doctor, date, time, reason } = req.body;
  if (!doctor || !date || !time) throw httpError(400, 'Doctor, date and time are required');
  if (date < new Date().toISOString().slice(0, 10)) throw httpError(400, 'Choose today or a future date');
  const doc = await Doctor.findOne({ _id: doctor, approved: { $ne: false } });
  if (!doc) throw httpError(404, 'Doctor not found');
  if (!doc.slots.includes(time)) throw httpError(400, 'This doctor does not offer that time');
  if (await Appointment.exists({ doctor, date, time, status: { $ne: 'cancelled' } }))
    throw httpError(409, 'That slot was just taken. Pick another time');
  const a = await Appointment.create({ patient: req.user._id, doctor, date, time, reason });
  res.status(201).json(await populate(Appointment.findById(a._id)));
}));

// Patient: own list. Admin: everything (optional ?status=)
router.get('/', wrap(async (req, res) => {
  let filter;
  if (req.user.role === 'admin') filter = {};
  else if (req.user.role === 'patient') filter = { patient: req.user._id };
  else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id, approved: true }).select('_id');
    if (!doctor) throw httpError(404, 'Doctor profile not found');
    filter = { doctor: doctor._id };
  } else throw httpError(403, 'You do not have permission to view appointments');
  if (req.query.status) filter.status = req.query.status;
  res.json(await populate(Appointment.find(filter).sort('-date -time')));
}));

router.get('/:id', wrap(async (req, res) => {
  const a = await populate(Appointment.findById(req.params.id));
  if (!a) throw httpError(404, 'Appointment not found');
  if (req.user.role === 'patient' && String(a.patient._id) !== String(req.user._id)) throw httpError(403, 'Not your appointment');
  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id, approved: true }).select('_id');
    if (!doctor || !a.doctor || String(a.doctor._id) !== String(doctor._id)) throw httpError(403, 'Not your appointment');
  }
  if (!['admin', 'patient', 'doctor'].includes(req.user.role)) throw httpError(403, 'You do not have permission to view appointments');
  res.json(a);
}));

// Patient cancels own pending/confirmed appointment
router.patch('/:id/cancel', authorize('patient'), wrap(async (req, res) => {
  const a = await Appointment.findOne({ _id: req.params.id, patient: req.user._id });
  if (!a) throw httpError(404, 'Appointment not found');
  if (!['pending', 'confirmed'].includes(a.status)) throw httpError(400, `Cannot cancel a ${a.status} appointment`);
  a.status = 'cancelled'; await a.save();
  res.json(await populate(Appointment.findById(a._id)));
}));

// Admin updates status
router.patch('/:id/status', authorize('admin'), wrap(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) throw httpError(400, 'Invalid status');
  const filter = { _id: req.params.id };
  if (status !== 'cancelled') filter.status = { $ne: 'cancelled' };
  const a = await Appointment.findOneAndUpdate(filter, { status }, { new: true });
  if (!a) {
    if (await Appointment.exists({ _id: req.params.id })) throw httpError(400, 'A cancelled appointment cannot be reopened');
    throw httpError(404, 'Appointment not found');
  }
  res.json(await populate(Appointment.findById(a._id)));
}));

// Admin edits date/time/reason
router.put('/:id', authorize('admin'), wrap(async (req, res) => {
  const { date, time, reason } = req.body;
  const a = await Appointment.findById(req.params.id);
  if (!a) throw httpError(404, 'Appointment not found');
  const nd = date || a.date, nt = time || a.time;
  if (await Appointment.exists({ _id: { $ne: a._id }, doctor: a.doctor, date: nd, time: nt, status: { $ne: 'cancelled' } }))
    throw httpError(409, 'That slot is already booked');
  Object.assign(a, { date: nd, time: nt, reason: reason ?? a.reason }); await a.save();
  res.json(await populate(Appointment.findById(a._id)));
}));

router.delete('/:id', authorize('admin'), wrap(async (req, res) => {
  const a = await Appointment.findByIdAndDelete(req.params.id);
  if (!a) throw httpError(404, 'Appointment not found');
  res.json({ message: 'Appointment deleted' });
}));
module.exports = router;
