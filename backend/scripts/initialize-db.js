// Создаёт администратора по умолчанию, если пользователей ещё нет.
// Пароль из .env — временный: при первом входе его нужно сменить.
const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');

async function initializeDb() {
  const email = (process.env.INITIAL_ADMIN_EMAIL || 'admin@skzi.local').trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'admin123';

  const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
  if (adminCount > 0) {
    console.log('Администратор уже существует, начальный администратор не создаётся');
    return;
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { role: 'ADMIN' },
    });
    console.log(`Пользователю ${email} назначена роль администратора`);
    return;
  }

  await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash(password, 10),
      role: 'ADMIN',
      mustChangePassword: true,
    },
  });
  console.log(`Создан администратор по умолчанию ${email} (нужно сменить пароль при первом входе)`);
}

initializeDb()
  .catch((error) => {
    console.error('Ошибка инициализации БД:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
