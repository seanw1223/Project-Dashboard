const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

// Hash a password before storing
async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Compare login password with stored hash (used later)
async function comparePasswords(password, hash) {
  return await bcrypt.compare(password, hash);
}

module.exports = {
  hashPassword,
  comparePasswords,
};
