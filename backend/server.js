require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { notFound, errorHandler, logger } = require('./middleware/error');

const app = express();
app.use(cors({ origin: (process.env.CLIENT_URL || '*').split(',').map((origin) => origin.trim()) }));
app.use(express.json());
app.use(logger);

app.get('/', (req, res) => res.json({ status: 'ok', service: 'clinic-api' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on ${PORT}`)))
  .catch((e) => { console.error('DB connection failed:', e.message); process.exit(1); });
