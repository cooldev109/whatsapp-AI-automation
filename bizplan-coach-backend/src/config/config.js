require('dotenv').config();

const { URL } = require('url');

function parseDatabaseUrl(databaseUrl) {
  const url = new URL(databaseUrl);
  return {
    username: url.username,
    password: url.password,
    database: url.pathname.replace(/^\//, ''),
    host: url.hostname,
    port: url.port,
    dialect: 'postgres',
    dialectOptions: {
      ssl: process.env.NODE_ENV === 'production'
        ? { require: true, rejectUnauthorized: false }
        : false
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false
  };
}

const config = {};
['development', 'test', 'production'].forEach(env => {
  if (process.env.DATABASE_URL) {
    config[env] = parseDatabaseUrl(process.env.DATABASE_URL);
  }
});

module.exports = config; 