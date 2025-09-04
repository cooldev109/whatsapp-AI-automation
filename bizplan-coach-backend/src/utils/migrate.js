const { sequelize } = require('../config/database');

const runMigrations = async () => {
  try {
    console.log('Running database migrations...');
    
    // Import and run migrations manually
    const fs = require('fs');
    const path = require('path');
    const migrationsPath = path.join(__dirname, '../migrations');
    
    // Get all migration files
    const migrationFiles = fs.readdirSync(migrationsPath)
      .filter(file => file.endsWith('.js'))
      .sort(); // Ensure they run in order
    
    for (const file of migrationFiles) {
      const migration = require(path.join(migrationsPath, file));
      
      try {
        // Check if migration has already been run
        const [results] = await sequelize.query(
          "SELECT name FROM SequelizeMeta WHERE name = ?",
          {
            replacements: [file],
            type: sequelize.QueryTypes.SELECT
          }
        );
        
        if (results.length === 0) {
          console.log(`Running migration: ${file}`);
          await migration.up(sequelize.getQueryInterface(), sequelize.Sequelize);
          
          // Mark migration as completed
          await sequelize.query(
            "INSERT INTO SequelizeMeta (name) VALUES (?)",
            {
              replacements: [file],
              type: sequelize.QueryTypes.INSERT
            }
          );
          
          console.log(`Migration completed: ${file}`);
        } else {
          console.log(`Migration already run: ${file}`);
        }
      } catch (error) {
        console.log(`Migration failed: ${file}`, error);
        throw error;
      }
    }
    
    console.log('All migrations completed successfully');
  } catch (error) {
    console.log('Migration process failed:', error);
    throw error;
  }
};

const createSequelizeMetaTable = async () => {
  try {
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS "SequelizeMeta" (
        "name" VARCHAR(255) NOT NULL PRIMARY KEY
      );
    `);
    console.log('SequelizeMeta table created/verified');
  } catch (error) {
    console.log('Failed to create SequelizeMeta table:', error);
    throw error;
  }
};

module.exports = {
  runMigrations,
  createSequelizeMetaTable
}; 