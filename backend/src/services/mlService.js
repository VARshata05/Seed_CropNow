const axios = require('axios');

const ISSUES_POOL = [
  'nitrogen deficiency', 'dry soil', 'root rot',
  'phosphorus deficiency', 'waterlogging', 'fungal infection',
  'pest damage', 'soil compaction', 'potassium deficiency'
];

function mockAnalysis() {
  const rand = Math.random();
  let health_status, issues, affected_area_percent;

  if (rand < 0.5) {
    health_status = 'healthy';
    issues = [];
    affected_area_percent = Math.round(Math.random() * 10);
  } else if (rand < 0.8) {
    health_status = 'moderate';
    issues = ISSUES_POOL.slice(0, Math.floor(Math.random() * 2) + 1);
    affected_area_percent = Math.round(20 + Math.random() * 40);
  } else {
    health_status = 'critical';
    issues = ISSUES_POOL.slice(0, Math.floor(Math.random() * 3) + 2);
    affected_area_percent = Math.round(60 + Math.random() * 35);
  }

  return {
    health_status,
    confidence: parseFloat((0.75 + Math.random() * 0.24).toFixed(2)),
    issues,
    affected_area_percent
  };
}

async function analyzeImage(image_url, capture_id) {
  // if real ML_API_URL is set, call it
  if (process.env.ML_API_URL && process.env.ML_API_URL !== 'http://localhost:8000') {
    try {
      const res = await axios.post(`${process.env.ML_API_URL}/analyze`, { image_url, capture_id });
      return res.data;
    } catch (err) {
      console.log('ML API unavailable, using mock');
    }
  }
  // mock response
  return mockAnalysis();
}

module.exports = { analyzeImage };
