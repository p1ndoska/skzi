const fs = require('fs');
const path = require('path');
const jdenticon = require('jdenticon');

const uploadsDir = path.join(__dirname, '..', 'uploads');

function generateAvatar(seed) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  const fileName = `avatar-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
  const filePath = path.join(uploadsDir, fileName);
  const png = jdenticon.toPng(String(seed), 200);
  fs.writeFileSync(filePath, png);
  return `/uploads/${fileName}`;
}

module.exports = { generateAvatar };
