const { Capture, Alert } = require('../models');
const { analyzeImage } = require('../services/mlService');

exports.createCapture = async (req, res) => {
  try {
    const { device_id, field_id, latitude, longitude, captured_at, image_url, sensors } = req.body;

    const capture = await Capture.create({
      device_id, field_id, latitude, longitude,
      captured_at: captured_at || new Date(),
      image_url: image_url || `https://picsum.photos/640/480?random=${Date.now()}`,
      sensors,
      is_analyzed: false
    });

    // analyze async
    const analysis = await analyzeImage(capture.image_url, capture._id);
    capture.analysis = analysis;
    capture.is_analyzed = true;
    await capture.save();

    // auto-alert if critical
    if (analysis.health_status === 'critical') {
      await Alert.create({
        field_id, capture_id: capture._id,
        severity: 'critical',
        issues: analysis.issues,
        latitude, longitude
      });
      // emit alert via socket
      const io = req.app.get('io');
      if (io) io.emit('new_alert', { field_id, issues: analysis.issues, latitude, longitude });
    }

    res.json({ success: true, data: { capture_id: capture._id, message: 'Capture received and analyzed' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFieldMap = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const { date_from, date_to, status } = req.query;

    const query = { field_id: fieldId };
    if (status) query['analysis.health_status'] = status;
    if (date_from || date_to) {
      query.captured_at = {};
      if (date_from) query.captured_at.$gte = new Date(date_from);
      if (date_to) query.captured_at.$lte = new Date(date_to);
    }

    const captures = await Capture.find(query)
      .select('latitude longitude analysis.health_status captured_at device_id')
      .sort({ captured_at: -1 })
      .limit(500);

    res.json({ success: true, data: { field_id: fieldId, total_points: captures.length, points: captures } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFieldCaptures = async (req, res) => {
  try {
    const captures = await Capture.find({ field_id: req.params.fieldId })
      .sort({ captured_at: -1 }).limit(100);
    res.json({ success: true, data: captures });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getCaptureById = async (req, res) => {
  try {
    const capture = await Capture.findById(req.params.id);
    if (!capture) return res.status(404).json({ success: false, error: 'Capture not found' });
    res.json({ success: true, data: capture });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getAllCaptures = async (req, res) => {
  try {
    const { device_id, field_id, status } = req.query;
    const query = {};
    if (device_id) query.device_id = device_id;
    if (field_id) query.field_id = field_id;
    if (status) query['analysis.health_status'] = status;

    const captures = await Capture.find(query).sort({ captured_at: -1 }).limit(100);
    res.json({ success: true, data: captures });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteCapture = async (req, res) => {
  try {
    const capture = await Capture.findByIdAndDelete(req.params.id);
    if (!capture) return res.status(404).json({ success: false, error: 'Capture not found' });
    res.json({ success: true, data: { message: 'Capture deleted' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getDeviceCaptures = async (req, res) => {
  try {
    const captures = await Capture.find({ device_id: req.params.deviceId })
      .sort({ captured_at: -1 }).limit(100);
    res.json({ success: true, data: captures });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
