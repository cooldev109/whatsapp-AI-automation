'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('business_plans', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      idea_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      idea_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      market_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      market_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      finance_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      finance_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      marketing_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      marketing_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      hr_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      hr_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      legal_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      legal_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {}
      },
      status: {
        type: Sequelize.ENUM('draft', 'in_progress', 'completed'),
        defaultValue: 'draft',
        allowNull: false
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add indexes
    await queryInterface.addIndex('business_plans', ['user_id']);
    await queryInterface.addIndex('business_plans', ['status']);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('business_plans');
  }
};
