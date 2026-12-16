const MIN_PASSWORD_LENGTH = 12;
const PASSWORD_MAX_AGE_MONTHS = 2;

function validatePassword(password) {
  const errors = [];
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Пароль должен содержать минимум ${MIN_PASSWORD_LENGTH} символов`);
  }
  if (typeof password !== 'string' || !/[A-Z]/.test(password)) {
    errors.push('Пароль должен содержать заглавную латинскую букву (A-Z)');
  }
  if (typeof password !== 'string' || !/[a-z]/.test(password)) {
    errors.push('Пароль должен содержать строчную латинскую букву (a-z)');
  }
  if (typeof password !== 'string' || !/[0-9]/.test(password)) {
    errors.push('Пароль должен содержать цифру (0-9)');
  }
  return errors;
}

function addMonths(date, months) {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) {
    d.setDate(0);
  }
  return d;
}

function getPasswordExpiresAt(user) {
  const baseDate = user.passwordChangedAt || user.createdAt;
  if (!baseDate) return null;
  return addMonths(baseDate, PASSWORD_MAX_AGE_MONTHS);
}

function isPasswordExpired(user, now = new Date()) {
  if (user.mustChangePassword) return false;
  const expiresAt = getPasswordExpiresAt(user);
  if (!expiresAt) return false;
  return now >= expiresAt;
}

function needsPasswordChange(user, now = new Date()) {
  return Boolean(user.mustChangePassword) || isPasswordExpired(user, now);
}

module.exports = {
  MIN_PASSWORD_LENGTH,
  PASSWORD_MAX_AGE_MONTHS,
  validatePassword,
  getPasswordExpiresAt,
  isPasswordExpired,
  needsPasswordChange,
};
