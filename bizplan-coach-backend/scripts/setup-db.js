const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

const runCommand = async (command, description) => {
  try {
    console.log(`Running: ${description}`);
    const { stdout, stderr } = await execAsync(command);
    if (stdout) console.log(stdout);
    if (stderr) console.log(stderr);
    console.log(`✅ ${description} completed successfully`);
    return true;
  } catch (error) {
    console.log(`❌ ${description} failed:`, error.message);
    return false;
  }
};

const setupDatabase = async () => {
  console.log('🚀 Starting database setup...');

  // Step 1: Create database
  const dbCreated = await runCommand(
    'npx sequelize-cli db:create',
    'Database creation'
  );

  if (!dbCreated) {
    console.log('Database might already exist, continuing with migrations...');
  }

  // Step 2: Run migrations
  const migrationsRun = await runCommand(
    'npx sequelize-cli db:migrate',
    'Database migrations'
  );

  if (!migrationsRun) {
    console.log('❌ Migrations failed. Please check your database connection.');
    process.exit(1);
  }

  // Step 3: Run seeders
  const seedersRun = await runCommand(
    'npx sequelize-cli db:seed:all',
    'Database seeding'
  );

  if (!seedersRun) {
    console.log('⚠️  Seeding failed, but continuing...');
  }

  console.log('🎉 Database setup completed successfully!');
};

// Run the setup
setupDatabase().catch(error => {
  console.log('❌ Database setup failed:', error);
  process.exit(1);
}); 