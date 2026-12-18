// Создаёт администратора по умолчанию, если пользователей ещё нет.
// Пароль из .env — временный: при первом входе его нужно сменить.
const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');
const { generateAvatar } = require('../utils/avatar');

async function initializeDb() {
  const email = (process.env.INITIAL_ADMIN_EMAIL || 'admin@skzi.local').trim().toLowerCase();
  const username = (process.env.INITIAL_ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'admin123';

  const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
  if (adminCount > 0) {
    const adminsWithoutAvatar = await prisma.user.findMany({
      where: { avatarUrl: null },
    });
    for (const u of adminsWithoutAvatar) {
      await prisma.user.update({
        where: { id: u.id },
        data: { avatarUrl: generateAvatar(u.username || u.email || u.id) },
      });
    }
    console.log('Администратор уже существует, начальный администратор не создаётся');
    return;
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        role: 'ADMIN',
        avatarUrl: existing.avatarUrl || generateAvatar(existing.username || email),
      },
    });
    console.log(`Пользователю ${existing.username} назначена роль администратора`);
    return;
  }

  await prisma.user.create({
    data: {
      username,
      email,
      password: await bcrypt.hash(password, 10),
      avatarUrl: generateAvatar(username),
      role: 'ADMIN',
      mustChangePassword: true,
    },
  });
  console.log(`Создан администратор по умолчанию ${username} (${email}) — нужно сменить пароль при первом входе`);
}

initializeDb()
  .catch((error) => {
    console.error('Ошибка инициализации БД:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
