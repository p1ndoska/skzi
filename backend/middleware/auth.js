const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  jwt.verify(token, process.env.SECRET_KEY, (err, payload) => {
    if (err) {
      return res.status(401).json({ error: 'Недействительный токен' });
    }
    req.user = payload;
    next();
  });
};

// Для всех защищённых маршрутов, кроме смены пароля
const requirePasswordChanged = (req, res, next) => {
  if (req.user?.mustChangePassword) {
    return res.status(403).json({ error: 'Необходимо сменить пароль', mustChangePassword: true });
  }
  next();
};

module.exports = { authenticateToken, requirePasswordChanged };
