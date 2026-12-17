const express = require('express');
const { HealthController, UserController, SkziController } = require('../controllers');
const { authenticateToken, requirePasswordChanged } = require('../middleware/auth');

const router = express.Router();

router.get('/health', HealthController.check);

router.post('/auth/login', UserController.login);
router.post('/auth/change-password', authenticateToken, UserController.changePassword);
router.get('/auth/me', authenticateToken, UserController.current);

router.get('/skzi', authenticateToken, requirePasswordChanged, SkziController.list);
router.post('/skzi', authenticateToken, requirePasswordChanged, SkziController.create);
router.put('/skzi/:id', authenticateToken, requirePasswordChanged, SkziController.update);
router.delete('/skzi/:id', authenticateToken, requirePasswordChanged, SkziController.remove);

module.exports = router;
