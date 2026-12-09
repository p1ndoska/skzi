const express = require('express');
const { HealthController, UserController } = require('../controllers');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/health', HealthController.check);

router.post('/auth/login', UserController.login);
router.post('/auth/change-password', authenticateToken, UserController.changePassword);
router.get('/auth/me', authenticateToken, UserController.current);

module.exports = router;
