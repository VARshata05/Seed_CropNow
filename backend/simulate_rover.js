const axios = require('axios');

const BASE_URL = 'http://localhost:5000';
const FIELD_ID = 'field_001';
const DEVICE_ID = 'rover_01';

// start position (Bangalore area field)
let lat = 13.0827;
let lng = 80.2707;

const images = [
  'https://picsum.photos/640/480?random=1',
  'https://picsum.photos/640/480?random=2',
  'https://picsum.photos/640/480?random=3',
  'https://picsum.photos/640/480?random=4',
  'https://picsum.photos/640/480?random=5',
];

let imgIndex = 0;

async function sendCapture() {
  lat += (Math.random() - 0.5) * 0.0005;
  lng += (Math.random() - 0.5) * 0.0005;

  try {
    const res = await axios.post(`${BASE_URL}/api/captures`, {
      device_id: DEVICE_ID,
      field_id: FIELD_ID,
      latitude: lat,
      longitude: lng,
      captured_at: new Date(),
      image_url: images[imgIndex % images.length],
      sensors: {
        soil_moisture: parseFloat((20 + Math.random() * 60).toFixed(1)),
        temperature: parseFloat((22 + Math.random() * 12).toFixed(1)),
        humidity: parseFloat((40 + Math.random() * 50).toFixed(1)),
        ph_level: parseFloat((5.5 + Math.random() * 2).toFixed(1))
      }
    });
    imgIndex++;
    console.log(`[CAPTURE] lat:${lat.toFixed(4)} lng:${lng.toFixed(4)} → ${res.data.data?.capture_id}`);
  } catch (err) {
    console.error('[CAPTURE ERROR]', err.message);
  }
}

async function updateLocation() {
  try {
    await axios.put(`${BASE_URL}/api/devices/${DEVICE_ID}/location`, {
      latitude: lat,
      longitude: lng,
      battery_percent: Math.max(10, Math.round(95 - (Date.now() % 10000) / 300)),
      status: 'active'
    });
  } catch (err) {}
}

console.log('🚀 SEED Rover Simulator started');
console.log(`   Device: ${DEVICE_ID} | Field: ${FIELD_ID}`);
console.log('   Sending captures every 5s, location every 2s\n');

// send capture every 5 seconds
setInterval(sendCapture, 5000);

// update location every 2 seconds
setInterval(updateLocation, 2000);

// initial
sendCapture();
updateLocation();
