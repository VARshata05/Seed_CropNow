require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Field, Device, Capture, Alert } = require('./src/models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/seed_db';

// ── Issue pool (matches mlService.js) ──────────────────────────────
const ISSUES_POOL = [
  'nitrogen deficiency', 'dry soil', 'root rot',
  'phosphorus deficiency', 'waterlogging', 'fungal infection',
  'pest damage', 'soil compaction', 'potassium deficiency'
];

// ── Helper: random number in range ─────────────────────────────────
const rand = (min, max) => +(min + Math.random() * (max - min)).toFixed(2);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const pickN = (arr, n) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
};

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB:', MONGO_URI);

    // ── Clear existing data ──────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Field.deleteMany({}),
      Device.deleteMany({}),
      Capture.deleteMany({}),
      Alert.deleteMany({})
    ]);
    console.log('✓ Cleared existing collections');

    // ── 1. Create demo user ──────────────────────────────────────
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await User.create({
      name: 'Demo Farmer',
      email: 'demo@seed.farm',
      password: hashedPassword,
      role: 'admin'
    });
    console.log(`✓ Created user: ${user.email} / password123`);

    // ── 2. Create fields ─────────────────────────────────────────
    const fields = await Field.insertMany([
      {
        name: 'North Paddy Field',
        field_id: 'field_001',
        owner_id: user._id.toString(),
        location: { latitude: 13.0827, longitude: 80.2707 },
        area_acres: 12.5,
        crop_type: 'Rice'
      },
      {
        name: 'East Vegetable Plot',
        field_id: 'field_002',
        owner_id: user._id.toString(),
        location: { latitude: 13.0900, longitude: 80.2800 },
        area_acres: 5.2,
        crop_type: 'Mixed Vegetables'
      },
      {
        name: 'South Sugarcane Block',
        field_id: 'field_003',
        owner_id: user._id.toString(),
        location: { latitude: 13.0750, longitude: 80.2650 },
        area_acres: 8.0,
        crop_type: 'Sugarcane'
      }
    ]);
    console.log(`✓ Created ${fields.length} fields`);

    // ── 3. Create devices (rovers) ───────────────────────────────
    const devices = await Device.insertMany([
      {
        device_id: 'rover_01',
        field_id: 'field_001',
        status: 'active',
        battery_percent: 87,
        last_latitude: 13.0827,
        last_longitude: 80.2707,
        last_seen: new Date()
      },
      {
        device_id: 'rover_02',
        field_id: 'field_002',
        status: 'inactive',
        battery_percent: 23,
        last_latitude: 13.0900,
        last_longitude: 80.2800,
        last_seen: new Date(Date.now() - 3600000)
      },
      {
        device_id: 'rover_03',
        field_id: 'field_003',
        status: 'active',
        battery_percent: 64,
        last_latitude: 13.0750,
        last_longitude: 80.2650,
        last_seen: new Date(Date.now() - 600000)
      }
    ]);
    console.log(`✓ Created ${devices.length} devices`);

    // ── 4. Generate captures across the last 14 days ─────────────
    const captures = [];
    const now = Date.now();
    const statuses = ['healthy', 'healthy', 'healthy', 'moderate', 'moderate', 'critical'];

    // field_001 — 200 captures
    for (let i = 0; i < 200; i++) {
      const health_status = pick(statuses);
      const issues = health_status === 'healthy' ? [] :
        health_status === 'moderate' ? pickN(ISSUES_POOL, Math.floor(Math.random() * 2) + 1) :
        pickN(ISSUES_POOL, Math.floor(Math.random() * 3) + 2);

      captures.push({
        device_id: 'rover_01',
        field_id: 'field_001',
        image_url: `https://picsum.photos/640/480?random=${i}`,
        latitude: 13.0827 + (Math.random() - 0.5) * 0.012,
        longitude: 80.2707 + (Math.random() - 0.5) * 0.012,
        captured_at: new Date(now - Math.random() * 14 * 86400000),
        sensors: {
          soil_moisture: rand(15, 85),
          temperature: rand(22, 38),
          humidity: rand(35, 95),
          ph_level: rand(5.0, 8.0)
        },
        analysis: {
          health_status,
          confidence: rand(0.75, 0.99),
          issues,
          affected_area_percent: health_status === 'healthy' ? rand(0, 10) :
            health_status === 'moderate' ? rand(20, 50) : rand(55, 95)
        },
        is_analyzed: true
      });
    }

    // field_002 — 80 captures
    for (let i = 0; i < 80; i++) {
      const health_status = pick(statuses);
      const issues = health_status === 'healthy' ? [] :
        health_status === 'moderate' ? pickN(ISSUES_POOL, 1) :
        pickN(ISSUES_POOL, Math.floor(Math.random() * 2) + 2);

      captures.push({
        device_id: 'rover_02',
        field_id: 'field_002',
        image_url: `https://picsum.photos/640/480?random=${200 + i}`,
        latitude: 13.0900 + (Math.random() - 0.5) * 0.008,
        longitude: 80.2800 + (Math.random() - 0.5) * 0.008,
        captured_at: new Date(now - Math.random() * 14 * 86400000),
        sensors: {
          soil_moisture: rand(20, 75),
          temperature: rand(24, 36),
          humidity: rand(40, 90),
          ph_level: rand(5.5, 7.5)
        },
        analysis: {
          health_status,
          confidence: rand(0.78, 0.98),
          issues,
          affected_area_percent: health_status === 'healthy' ? rand(0, 8) :
            health_status === 'moderate' ? rand(15, 45) : rand(50, 90)
        },
        is_analyzed: true
      });
    }

    // field_003 — 60 captures
    for (let i = 0; i < 60; i++) {
      const health_status = pick(statuses);
      const issues = health_status === 'healthy' ? [] :
        health_status === 'moderate' ? pickN(ISSUES_POOL, 1) :
        pickN(ISSUES_POOL, Math.floor(Math.random() * 2) + 1);

      captures.push({
        device_id: 'rover_03',
        field_id: 'field_003',
        image_url: `https://picsum.photos/640/480?random=${280 + i}`,
        latitude: 13.0750 + (Math.random() - 0.5) * 0.010,
        longitude: 80.2650 + (Math.random() - 0.5) * 0.010,
        captured_at: new Date(now - Math.random() * 14 * 86400000),
        sensors: {
          soil_moisture: rand(18, 70),
          temperature: rand(23, 35),
          humidity: rand(38, 88),
          ph_level: rand(5.2, 7.8)
        },
        analysis: {
          health_status,
          confidence: rand(0.76, 0.97),
          issues,
          affected_area_percent: health_status === 'healthy' ? rand(0, 12) :
            health_status === 'moderate' ? rand(18, 48) : rand(52, 88)
        },
        is_analyzed: true
      });
    }

    const insertedCaptures = await Capture.insertMany(captures);
    console.log(`✓ Created ${insertedCaptures.length} captures across 3 fields`);

    // ── 5. Generate alerts from critical captures ────────────────
    const criticalCaptures = insertedCaptures.filter(c => c.analysis.health_status === 'critical');
    const alertDocs = criticalCaptures.slice(0, 15).map(c => ({
      field_id: c.field_id,
      capture_id: c._id,
      severity: Math.random() > 0.4 ? 'critical' : 'warning',
      issues: c.analysis.issues,
      latitude: c.latitude,
      longitude: c.longitude,
      is_dismissed: Math.random() > 0.7,
      dismissed_by: Math.random() > 0.7 ? user._id.toString() : null
    }));

    const insertedAlerts = await Alert.insertMany(alertDocs);
    console.log(`✓ Created ${insertedAlerts.length} alerts`);

    // ── Summary ──────────────────────────────────────────────────
    console.log('\n══════════════════════════════════════════════');
    console.log('  SEED Database Seeded Successfully!');
    console.log('══════════════════════════════════════════════');
    console.log(`  User:     demo@seed.farm / password123`);
    console.log(`  Fields:   ${fields.length} (field_001, field_002, field_003)`);
    console.log(`  Devices:  ${devices.length} (rover_01, rover_02, rover_03)`);
    console.log(`  Captures: ${insertedCaptures.length}`);
    console.log(`  Alerts:   ${insertedAlerts.length}`);
    console.log('══════════════════════════════════════════════\n');

    await mongoose.disconnect();
    console.log('✓ Disconnected from MongoDB');
    process.exit(0);
  } catch (err) {
    console.error('✗ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
