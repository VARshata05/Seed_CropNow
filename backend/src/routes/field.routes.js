const router = require('express').Router();
const fieldController = require('../controllers/field.controller');
const auth = require('../middleware/auth');

router.get('/', auth, fieldController.getAllFields);
router.post('/', auth, fieldController.createField);
router.get('/:id', auth, fieldController.getFieldById);
router.put('/:id', auth, fieldController.updateField);
router.delete('/:id', auth, fieldController.deleteField);

module.exports = router;
