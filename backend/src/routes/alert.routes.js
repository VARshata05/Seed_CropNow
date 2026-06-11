const router = require('express').Router();
const alertController = require('../controllers/alert.controller');
const auth = require('../middleware/auth');

router.get('/field/:fieldId', auth, alertController.getFieldAlerts);
router.get('/', auth, alertController.getAllAlerts);
router.get('/:id', auth, alertController.getAlertById);
router.put('/:alertId/dismiss', auth, alertController.dismissAlert);
router.delete('/:id', auth, alertController.deleteAlert);

module.exports = router;
