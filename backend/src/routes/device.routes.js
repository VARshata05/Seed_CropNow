const router = require('express').Router();
const deviceController = require('../controllers/device.controller');
const auth = require('../middleware/auth');

router.get('/', auth, deviceController.getAllDevices);
router.post('/', deviceController.createDevice);
router.put('/:deviceId/location', deviceController.updateLocation);

router.get('/:id', auth, deviceController.getDeviceById);
router.put('/:id', auth, deviceController.updateDevice);
router.delete('/:id', auth, deviceController.deleteDevice);
router.get('/:id/history', auth, deviceController.getDeviceHistory);

module.exports = router;
