require('dotenv').config({ path: './config.env' });

const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_super_securise';
const SALT_ROUNDS = 10;

module.exports = {
  JWT_SECRET,
  SALT_ROUNDS
}; 