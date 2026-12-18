const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const {
  validatePassword,
  getPasswordExpiresAt,
  isPasswordExpired,
  needsPasswordChange,
} = require('../utils/passwordValidator');
const { generateAvatar } = require('../utils/avatar');

const toPublicUser = (user) => {
  const passwordExpired = isPasswordExpired(user);
  const mustChangePassword = needsPasswordChange(user);
  const passwordExpiresAt = user.mustChangePassword ? null : getPasswordExpiresAt(user);

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    mustChangePassword,
    passwordExpired,
    passwordChangedAt: user.passwordChangedAt ? user.passwordChangedAt.toISOString() : null,
    passwordExpiresAt: passwordExpiresAt ? passwordExpiresAt.toISOString() : null,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    createdAt: user.createdAt ? user.createdAt.toISOString() : null,
  };
};

const signToken = (user) => {
  const pub = toPublicUser(user);
  return jwt.sign(
    {
      userId: pub.id,
      username: pub.username,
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
    const { username, email, password } = req.body || {};
    const loginId = (username || email || '').trim().toLowerCase();

    if (!loginId || !password) {
      return res.status(400).json({ error: 'Введите имя пользователя и пароль' });
    }

    try {
      const user = await prisma.user.findFirst({
        where: { OR: [{ username: loginId }, { email: loginId }] },
      });
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Неверное имя пользователя или пароль' });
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

  listUsers: async (req, res) => {
    try {
      const users = await prisma.user.findMany({ orderBy: { id: 'asc' } });
      res.json(users.map(toPublicUser));
    } catch (error) {
      console.error('listUsers error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  createUser: async (req, res) => {
    const { username, password, role } = req.body || {};
    const normalizedUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';
    const normalizedRole = role === 'ADMIN' ? 'ADMIN' : role === 'USER' || !role ? 'USER' : null;

    if (!normalizedUsername || normalizedUsername.length < 2) {
      return res.status(400).json({ error: 'Имя пользователя должно содержать минимум 2 символа' });
    }
    if (!normalizedRole) {
      return res.status(400).json({ error: 'Некорректная роль (допустимы USER или ADMIN)' });
    }

    const passwordErrors = validatePassword(password);
    if (passwordErrors.length) {
      return res.status(400).json({ error: passwordErrors.join('. '), errors: passwordErrors });
    }

    try {
      const existing = await prisma.user.findUnique({ where: { username: normalizedUsername } });
      if (existing) {
        return res.status(409).json({ error: 'Пользователь с таким именем уже существует' });
      }

      const avatarUrl = generateAvatar(normalizedUsername);
      const created = await prisma.user.create({
        data: {
          username: normalizedUsername,
          password: await bcrypt.hash(password, 10),
          avatarUrl,
          role: normalizedRole,
          mustChangePassword: true,
        },
      });

      res.status(201).json(toPublicUser(created));
    } catch (error) {
      console.error('createUser error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  deleteUser: async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный идентификатор пользователя' });
    }
    if (id === req.user.userId) {
      return res.status(400).json({ error: 'Нельзя удалить самого себя' });
    }

    try {
      const existing = await prisma.user.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: 'Пользователь не найден' });
      }
      await prisma.user.delete({ where: { id } });
      res.json({ ok: true });
    } catch (error) {
      console.error('deleteUser error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },
};

module.exports = UserController;
