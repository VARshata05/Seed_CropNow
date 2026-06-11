require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// make io accessible in routes
app.set('io', io);

// routes
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/captures', require('./src/routes/capture.routes'));
app.use('/api/analytics', require('./src/routes/analytics.routes'));
app.use('/api/alerts', require('./src/routes/alert.routes'));
app.use('/api/devices', require('./src/routes/device.routes'));
app.use('/api/fields', require('./src/routes/field.routes'));

// socket
require('./src/socket/roverTracking')(io);

// health check
app.get('/', (req, res) => res.json({ status: 'SEED Backend Running', version: '1.0.0' }));

// error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: err.message });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('MongoDB connected');
      server.listen(PORT, () => console.log(`SEED Backend running on port ${PORT}`));
    })
    .catch(err => {
      console.error('MongoDB connection failed:', err.message);
      // run without DB for demo
      server.listen(PORT, () => console.log(`SEED Backend running on port ${PORT} (no DB)`));
    });
}

module.exports = { app, server, io };
