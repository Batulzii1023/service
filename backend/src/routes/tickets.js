const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/ticketController');

router.use(auth(true));
router.post('/', ctrl.create);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.post('/:id/comments', ctrl.comment);

module.exports = router;
