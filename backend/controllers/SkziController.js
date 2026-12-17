const prisma = require('../prisma/client');

const parseDate = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  return d;
};

const normalizeBody = (body = {}) => {
  const employeeName = typeof body.employeeName === 'string' ? body.employeeName.trim() : '';
  const certExpirationDate = parseDate(body.certExpirationDate);

  return {
    employeeName,
    positionDepartment: typeof body.positionDepartment === 'string' ? body.positionDepartment.trim() : '',
    carrierType: typeof body.carrierType === 'string' ? body.carrierType.trim() : '',
    carrierNumber: typeof body.carrierNumber === 'string' ? body.carrierNumber.trim() : '',
    softwareVersion: typeof body.softwareVersion === 'string' ? body.softwareVersion.trim() : '',
    certExpirationDate,
    purpose: typeof body.purpose === 'string' ? body.purpose.trim() : '',
    note: typeof body.note === 'string' ? body.note.trim() : '',
  };
};

const SkziController = {
  list: async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    try {
      const total = await prisma.skziRecord.count();
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);

      const items = await prisma.skziRecord.findMany({
        orderBy: { id: 'asc' },
        skip: (safePage - 1) * limit,
        take: limit,
      });

      res.json({ items, total, page: safePage, limit, totalPages });
    } catch (error) {
      console.error('skzi list error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  create: async (req, res) => {
    const data = normalizeBody(req.body);
    if (!data.employeeName) {
      return res.status(400).json({ error: 'Укажите Ф.И.О. работника' });
    }
    if (data.certExpirationDate === undefined) {
      return res.status(400).json({ error: 'Некорректная дата окончания сертификата' });
    }

    try {
      const created = await prisma.skziRecord.create({ data });
      res.status(201).json(created);
    } catch (error) {
      console.error('skzi create error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  update: async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный идентификатор записи' });
    }

    const data = normalizeBody(req.body);
    if (!data.employeeName) {
      return res.status(400).json({ error: 'Укажите Ф.И.О. работника' });
    }
    if (data.certExpirationDate === undefined) {
      return res.status(400).json({ error: 'Некорректная дата окончания сертификата' });
    }

    try {
      const existing = await prisma.skziRecord.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: 'Запись не найдена' });
      }
      const updated = await prisma.skziRecord.update({ where: { id }, data });
      res.json(updated);
    } catch (error) {
      console.error('skzi update error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },

  remove: async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный идентификатор записи' });
    }

    try {
      const existing = await prisma.skziRecord.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: 'Запись не найдена' });
      }
      await prisma.skziRecord.delete({ where: { id } });
      res.json({ ok: true });
    } catch (error) {
      console.error('skzi delete error', error);
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  },
};

module.exports = SkziController;
