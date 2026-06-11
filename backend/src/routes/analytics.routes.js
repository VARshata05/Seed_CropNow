const router = require('express').Router();
const analyticsController = require('../controllers/analytics.controller');
const auth = require('../middleware/auth');

router.get('/field/:fieldId/trends', auth, analyticsController.getFieldTrends);
router.get('/field/:fieldId/summary', auth, analyticsController.getFieldSummary);
router.get('/field/:fieldId/issues', auth, analyticsController.getFieldIssues);
router.get('/field/:fieldId/sensors', auth, analyticsController.getFieldSensors);
router.get('/overview', auth, analyticsController.getOverview);

module.exports = router;
