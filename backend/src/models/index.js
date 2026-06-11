const mongoose = require('mongoose');

const captureSchema = new mongoose.Schema({
  device_id: { type: String, required: true },
  field_id: { type: String, required: true },
  image_url: { type: String, default: 'https://picsum.photos/640/480?random=' + Math.random() },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  captured_at: { type: Date, default: Date.now },
  sensors: {
    soil_moisture: Number,
    temperature: Number,
    humidity: Number,
    ph_level: Number
  },
  analysis: {
    health_status: { type: String, enum: ['healthy', 'moderate', 'critical'], default: 'healthy' },
    confidence: Number,
    issues: [String],
    affected_area_percent: Number
  },
  is_analyzed: { type: Boolean, default: false }
}, { timestamps: true });

const fieldSchema = new mongoose.Schema({
  name: { type: String, required: true },
  owner_id: String,
  location: { latitude: Number, longitude: Number },
  area_acres: Number,
  crop_type: { type: String, default: 'Mixed' },
  field_id: { type: String, unique: true }
}, { timestamps: true });

const deviceSchema = new mongoose.Schema({
  device_id: { type: String, unique: true, required: true },
  field_id: String,
  status: { type: String, enum: ['active', 'inactive', 'error'], default: 'inactive' },
  last_latitude: Number,
  last_longitude: Number,
  last_seen: Date,
  battery_percent: { type: Number, default: 100 }
}, { timestamps: true });

const alertSchema = new mongoose.Schema({
  field_id: String,
  capture_id: mongoose.Schema.Types.ObjectId,
  severity: { type: String, enum: ['warning', 'critical'], default: 'warning' },
  issues: [String],
  latitude: Number,
  longitude: Number,
  is_dismissed: { type: Boolean, default: false },
  dismissed_by: String
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['farmer', 'admin'], default: 'farmer' }
}, { timestamps: true });

module.exports = {
  Capture: mongoose.model('Capture', captureSchema),
  Field: mongoose.model('Field', fieldSchema),
  Device: mongoose.model('Device', deviceSchema),
  Alert: mongoose.model('Alert', alertSchema),
  User: mongoose.model('User', userSchema)
};
