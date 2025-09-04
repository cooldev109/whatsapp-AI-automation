const { cleanupExpiredCodes } = require('../services/verificationService');

// Clean up expired verification codes every hour
const startCleanupJob = () => {
  setInterval(async () => {
    try {
      await cleanupExpiredCodes();
    } catch (error) {
      console.log('Cleanup job failed:', error);
    }
  }, 60 * 60 * 1000); // Run every hour

  console.log('Cleanup job started - will run every hour');
};

module.exports = {
  startCleanupJob
}; 