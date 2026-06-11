const { Device, Capture } = require('../models');

exports.getAllDevices = async (req, res) => {
  try {
    const devices = await Device.find().sort({ last_seen: -1 });
    res.json({ success: true, data: devices });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createDevice = async (req, res) => {
  try {
    const device = await Device.create(req.body);
    res.json({ success: true, data: device });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, battery_percent, status } = req.body;
    const device = await Device.findOneAndUpdate(
      { device_id: req.params.deviceId },
      { last_latitude: latitude, last_longitude: longitude, battery_percent, status: status || 'active', last_seen: new Date() },
      { new: true, upsert: true }
    );

    // emit to frontend via socket
    const io = req.app.get('io');
    if (io) {
      io.emit('rover_location_update', {
        device_id: req.params.deviceId,
        latitude, longitude,
        battery_percent,
        timestamp: new Date()
      });
    }

    res.json({ success: true, data: device });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getDeviceById = async (req, res) => {
  try {
    const device = await Device.findOne({ device_id: req.params.id });
    if (!device) return res.status(404).json({ success: false, error: 'Device not found' });
    res.json({ success: true, data: device });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateDevice = async (req, res) => {
  try {
    const device = await Device.findOneAndUpdate(
      { device_id: req.params.id },
      req.body,
      { new: true }
    );
    if (!device) return res.status(404).json({ success: false, error: 'Device not found' });
    res.json({ success: true, data: device });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteDevice = async (req, res) => {
  try {
    const device = await Device.findOneAndDelete({ device_id: req.params.id });
    if (!device) return res.status(404).json({ success: false, error: 'Device not found' });
    res.json({ success: true, data: { message: 'Device deleted' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getDeviceHistory = async (req, res) => {
  try {
    const captures = await Capture.find({ device_id: req.params.id })
      .select('latitude longitude captured_at')
      .sort({ captured_at: 1 });
    res.json({ success: true, data: captures });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
