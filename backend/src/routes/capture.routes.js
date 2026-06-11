const router = require('express').Router();
const captureController = require('../controllers/capture.controller');
const auth = require('../middleware/auth');

router.post('/', captureController.createCapture);
router.get('/field/:fieldId/map', auth, captureController.getFieldMap);
router.get('/field/:fieldId', auth, captureController.getFieldCaptures);
router.get('/', auth, captureController.getAllCaptures);
router.get('/:id', auth, captureController.getCaptureById);
router.delete('/:id', auth, captureController.deleteCapture);
router.get('/device/:deviceId', auth, captureController.getDeviceCaptures);

module.exports = router;
