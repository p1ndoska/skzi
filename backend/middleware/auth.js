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
  const expired =
    req.user?.passwordExpiresAt && Date.now() >= new Date(req.user.passwordExpiresAt).getTime();

  if (req.user?.mustChangePassword || expired) {
    return res.status(403).json({
      error: expired
        ? 'Срок действия пароля (2 месяца) истёк. Необходимо сменить пароль'
        : 'Необходимо сменить пароль',
      mustChangePassword: true,
      passwordExpired: Boolean(expired),
    });
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Доступ разрешён только администратору' });
  }
  next();
};

module.exports = { authenticateToken, requirePasswordChanged, requireAdmin };
