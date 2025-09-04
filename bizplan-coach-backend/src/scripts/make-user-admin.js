const { User } = require('../models');
const { sequelize } = require('../config/database');

// Script to make a user admin
async function makeUserAdmin(phoneNumber) {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Find user by phone number
    const user = await User.findOne({
      where: { phoneNumber }
    });

    if (!user) {
      console.log(`User with phone number ${phoneNumber} not found.`);
      return;
    }

    console.log('Current user data:', {
      id: user.id,
      phoneNumber: user.phoneNumber,
      name: user.name,
      role: user.role,
      subscriptionStatus: user.subscriptionStatus
    });

    // Update user role to admin
    await user.update({ role: 'admin' });

    console.log(`✅ User ${user.name || user.phoneNumber} is now an admin!`);
    console.log('Updated user data:', {
      id: user.id,
      phoneNumber: user.phoneNumber,
      name: user.name,
      role: user.role,
      subscriptionStatus: user.subscriptionStatus
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

// Get phone number from command line argument
const phoneNumber = process.argv[2];

if (!phoneNumber) {
  console.log('Usage: node make-user-admin.js <phone_number>');
  console.log('Example: node make-user-admin.js +5511999999999');
  process.exit(1);
}

makeUserAdmin(phoneNumber); 