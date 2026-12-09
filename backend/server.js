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
let connectionPromise;
const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
};
mongoose.connection.on('disconnected', () => { connectionPromise = null; });

app.use((req, res, next) => {
  connectDB().then(() => next()).catch(next);
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`API running on ${PORT}`)))
    .catch((error) => { console.error('DB connection failed:', error.message); process.exit(1); });
}

module.exports = app;
