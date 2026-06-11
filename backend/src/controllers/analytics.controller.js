const { Capture, Field, Device, Alert } = require('../models');

exports.getFieldTrends = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const { range = '7d' } = req.query;

    const days = range === '30d' ? 30 : range === '14d' ? 14 : 7;
    const from = new Date();
    from.setDate(from.getDate() - days);

    const captures = await Capture.find({
      field_id: fieldId,
      captured_at: { $gte: from }
    }).select('captured_at analysis.health_status');

    // group by day
    const grouped = {};
    captures.forEach(c => {
      const day = c.captured_at.toISOString().split('T')[0];
      if (!grouped[day]) grouped[day] = { date: day, healthy: 0, moderate: 0, critical: 0 };
      const status = c.analysis?.health_status || 'healthy';
      grouped[day][status]++;
    });

    const trends = Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
    res.json({ success: true, data: { field_id: fieldId, range, trends } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFieldSummary = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const total = await Capture.countDocuments({ field_id: fieldId });
    const healthy = await Capture.countDocuments({ field_id: fieldId, 'analysis.health_status': 'healthy' });
    const moderate = await Capture.countDocuments({ field_id: fieldId, 'analysis.health_status': 'moderate' });
    const critical = await Capture.countDocuments({ field_id: fieldId, 'analysis.health_status': 'critical' });

    // top issues
    const captures = await Capture.find({ field_id: fieldId }).select('analysis.issues');
    const issueCounts = {};
    captures.forEach(c => {
      (c.analysis?.issues || []).forEach(issue => {
        issueCounts[issue] = (issueCounts[issue] || 0) + 1;
      });
    });
    const top_issues = Object.entries(issueCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([issue, count]) => ({ issue, count }));

    res.json({
      success: true,
      data: {
        total_captures: total,
        healthy, moderate, critical,
        health_score: total ? Math.round((healthy / total) * 100) : 0,
        top_issues
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFieldIssues = async (req, res) => {
  try {
    const captures = await Capture.find({ field_id: req.params.fieldId }).select('analysis.issues');
    const issueCounts = {};
    captures.forEach(c => {
      (c.analysis?.issues || []).forEach(issue => {
        issueCounts[issue] = (issueCounts[issue] || 0) + 1;
      });
    });
    const issues = Object.entries(issueCounts)
      .map(([issue, count]) => ({ issue, count }))
      .sort((a, b) => b.count - a.count);
    res.json({ success: true, data: issues });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFieldSensors = async (req, res) => {
  try {
    const captures = await Capture.find({ field_id: req.params.fieldId })
      .select('captured_at sensors')
      .sort({ captured_at: 1 });
    
    const grouped = {};
    captures.forEach(c => {
      const day = c.captured_at.toISOString().split('T')[0];
      if (!grouped[day]) {
        grouped[day] = { date: day, moistureSum: 0, tempSum: 0, phSum: 0, count: 0 };
      }
      if (c.sensors) {
        grouped[day].moistureSum += (c.sensors.soil_moisture || 0);
        grouped[day].tempSum += (c.sensors.temperature || 0);
        grouped[day].phSum += (c.sensors.ph_level || 0);
        grouped[day].count++;
      }
    });

    const averages = Object.values(grouped).map(g => ({
      date: g.date,
      avg_soil_moisture: g.count ? +(g.moistureSum / g.count).toFixed(2) : null,
      avg_temperature: g.count ? +(g.tempSum / g.count).toFixed(2) : null,
      avg_ph_level: g.count ? +(g.phSum / g.count).toFixed(2) : null
    }));

    res.json({ success: true, data: averages });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getOverview = async (req, res) => {
  try {
    const [fields, rovers, activeAlerts, totalCaptures, healthyCaptures] = await Promise.all([
      Field.countDocuments({ owner_id: req.user.id }),
      Device.countDocuments({ status: 'active' }),
      Alert.countDocuments({ is_dismissed: false }),
      Capture.countDocuments(),
      Capture.countDocuments({ 'analysis.health_status': 'healthy' })
    ]);

    const health_score = totalCaptures ? Math.round((healthyCaptures / totalCaptures) * 100) : 0;

    res.json({
      success: true,
      data: {
        total_fields: fields,
        active_rovers: rovers,
        active_alerts: activeAlerts,
        overall_health_score: health_score
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
