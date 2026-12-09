// Создаёт первого пользователя, если таблица пользователей пуста.
// Пароль из .env — временный: при первом входе его нужно сменить.
const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');

async function initializeDb() {
  const count = await prisma.user.count();
  if (count > 0) {
    console.log('Пользователи уже есть, начальный пользователь не создаётся');
    return;
  }

  const email = (process.env.INITIAL_ADMIN_EMAIL || 'admin@skzi.local').trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'admin';

  await prisma.user.create({
    data: { email, password: await bcrypt.hash(password, 10), mustChangePassword: true },
  });
  console.log(`Создан начальный пользователь ${email} (нужно сменить пароль при первом входе)`);
}

initializeDb()
  .catch((error) => {
    console.error('Ошибка инициализации БД:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
