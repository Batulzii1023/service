const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/ticketController');

router.use(auth(true), requireRole('operator','admin','agent'));
router.patch('/tickets/:id/assign', ctrl.assign);
router.patch('/tickets/:id/status', ctrl.status);

module.exports = router;
