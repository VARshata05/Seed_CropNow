const { Alert } = require('../models');

exports.getFieldAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ field_id: req.params.fieldId, is_dismissed: false })
      .sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: { total: alerts.length, alerts } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ is_dismissed: false }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: { total: alerts.length, alerts } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) return res.status(404).json({ success: false, error: 'Alert not found' });
    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.dismissAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.alertId,
      { is_dismissed: true, dismissed_by: req.user?.id },
      { new: true }
    );
    if (!alert) return res.status(404).json({ success: false, error: 'Alert not found' });
    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);
    if (!alert) return res.status(404).json({ success: false, error: 'Alert not found' });
    res.json({ success: true, data: { message: 'Alert deleted' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
