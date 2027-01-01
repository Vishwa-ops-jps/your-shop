const { table } = require('../config/db');
const db = table('admins');
const findByEmail = async (email) => {
  const a = await db.one({ email: String(email) });
  return a && { id: a.id, name: a.name, email: a.email, password_hash: a.passwordHash, role: 'admin' };
};
async function createAdmin({ name, email, passwordHash }) {
  const a = await db.insert({ name, email, passwordHash });
  return { id: a.id, name, email, role: 'admin' };
}
module.exports = { findByEmail, createAdmin };
