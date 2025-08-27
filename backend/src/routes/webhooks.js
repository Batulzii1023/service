const router = require('express').Router();
const ctrl = require('../controllers/webhookController');

// This route should be protected via secret or IP allowlist in production.
// For demo purposes it's open.
router.post('/email-inbound', ctrl.emailInbound);

module.exports = router;
