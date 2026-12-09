const prisma = require('../prisma/client');

const HealthController = {
  check: async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', database: 'ok' });
    } catch (error) {
      console.error('Health check error:', error.message);
      res.status(500).json({ status: 'error', database: 'unavailable' });
    }
  },
};

module.exports = HealthController;
