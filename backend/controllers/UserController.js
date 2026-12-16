const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const {
  validatePassword,
  getPasswordExpiresAt,
  isPasswordExpired,
  needsPasswordChange,
} = require('../utils/passwordValidator');

const toPublicUser = (user) => {
  const passwordExpired = isPasswordExpired(user);
  const mustChangePassword = needsPasswordChange(user);
  const passwordExpiresAt = user.mustChangePassword ? null : getPasswordExpiresAt(user);

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    mustChangePassword,
    passwordExpired,
    passwordChangedAt: user.passwordChangedAt ? user.passwordChangedAt.toISOString() : null,
    passwordExpiresAt: passwordExpiresAt ? passwordExpiresAt.toISOString() : null,
  };
};

const signToken = (user) => {
  const pub = toPublicUser(user);
  return jwt.sign(
    {
      userId: pub.id,
      email: pub.email,
      role: pub.role,
      mustChangePassword: pub.mustChangePassword,
      passwordExpiresAt: pub.passwordExpiresAt,
    },
    process.env.SECRET_KEY,
    { expiresIn: '12h' }
  );
};

const UserController = {
  login: async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Введите email и пароль' });
    }

    try {
      const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Неверный email или пароль' });
      }

      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      res.json({ token: signToken(updated), user: toPublicUser(updated) });
    } catch (error) {
      console.error('login error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  changePassword: async (req, res) => {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Заполните все поля' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Пароли не совпадают' });
    }

    const errors = validatePassword(newPassword);
    if (errors.length) {
      return res.status(400).json({ error: errors.join('. '), errors });
    }

    try {
      const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
      if (!user) {
        return res.status(404).json({ error: 'Пользователь не найден' });
      }
      if (!(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ error: 'Текущий пароль указан неверно' });
      }
      if (await bcrypt.compare(newPassword, user.password)) {
        return res.status(400).json({ error: 'Новый пароль должен отличаться от текущего' });
      }

      const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
          password: await bcrypt.hash(newPassword, 10),
          mustChangePassword: false,
          passwordChangedAt: new Date(),
        },
      });

      res.json({ token: signToken(updated), user: toPublicUser(updated) });
    } catch (error) {
      console.error('changePassword error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  current: async (req, res) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
      if (!user) {
        return res.status(404).json({ error: 'Пользователь не найден' });
      }
      res.json(toPublicUser(user));
    } catch (error) {
      console.error('current user error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },
};

module.exports = UserController;
