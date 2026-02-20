const express = require('express');
const router = express.Router();
const machineController = require('../controllers/machineController');

router.get('/stats', machineController.getStats);
router.get('/', machineController.getAll);
router.get('/:id', machineController.getById);
router.post('/', machineController.create);
router.put('/:id', machineController.update);
router.patch('/:id/status', machineController.updateStatus);
router.delete('/:id', machineController.delete);

module.exports = router;
