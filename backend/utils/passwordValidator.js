function validatePassword(password) {
  const errors = [];
  if (typeof password !== 'string' || password.length < 8) {
    errors.push('Пароль должен содержать минимум 8 символов');
  }
  if (!/[A-Z]/.test(password)) errors.push('Пароль должен содержать заглавную латинскую букву (A-Z)');
  if (!/[a-z]/.test(password)) errors.push('Пароль должен содержать строчную латинскую букву (a-z)');
  if (!/[0-9]/.test(password)) errors.push('Пароль должен содержать цифру (0-9)');
  return errors;
}

module.exports = { validatePassword };
