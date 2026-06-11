const { Field, Device, Capture, Alert } = require('../models');

exports.getAllFields = async (req, res) => {
  try {
    const fields = await Field.find();
    res.json({ success: true, data: fields });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createField = async (req, res) => {
  try {
    const field = await Field.create({ ...req.body, field_id: `field_${Date.now()}` });
    res.json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFieldById = async (req, res) => {
  try {
    const field = await Field.findById(req.params.id);
    if (!field) return res.status(404).json({ success: false, error: 'Field not found' });
    res.json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateField = async (req, res) => {
  try {
    const field = await Field.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!field) return res.status(404).json({ success: false, error: 'Field not found' });
    res.json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteField = async (req, res) => {
  try {
    const field = await Field.findById(req.params.id);
    if (!field) return res.status(404).json({ success: false, error: 'Field not found' });
    
    // Cascade delete
    const fieldIdStr = field.field_id;
    await Promise.all([
      Device.deleteMany({ field_id: fieldIdStr }),
      Capture.deleteMany({ field_id: fieldIdStr }),
      Alert.deleteMany({ field_id: fieldIdStr })
    ]);
    
    await field.deleteOne();
    res.json({ success: true, data: { message: 'Field and associated data deleted' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
