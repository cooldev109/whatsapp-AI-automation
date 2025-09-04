'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create an admin user for testing
    await queryInterface.bulkInsert('users', [
      {
        id: '550e8400-e29b-41d4-a716-446655440000', // Fixed UUID for admin
        phone_number: '+5511999999999',
        name: 'Admin User',
        email: 'admin@blzplan.com',
        language: 'pt-BR',
        subscription_status: 'pro',
        role: 'admin',
        is_verified: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the admin user
    await queryInterface.bulkDelete('users', {
      phone_number: '+5511999999999'
    }, {});
  }
}; 