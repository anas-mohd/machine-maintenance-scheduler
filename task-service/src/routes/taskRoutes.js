const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

router.get('/stats', taskController.getStats);
router.get('/upcoming', taskController.getUpcoming);
router.get('/overdue', taskController.getOverdue);
router.get('/', taskController.getAll);
router.get('/:id', taskController.getById);
router.post('/', taskController.create);
router.put('/:id', taskController.update);
router.patch('/:id/complete', taskController.complete);
router.delete('/:id', taskController.delete);

module.exports = router;
